import type {
  MappedGameplaySignals,
  RawSignalSample,
  SignalChannelId,
  SignalThresholdsConfig,
} from '../../integrations/presage/signalTypes';
import { DEFAULT_SIGNAL_THRESHOLDS } from '../../integrations/presage/signalTypes';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function normalize(val: number, min: number, max: number): number {
  if (max <= min) return 0;
  return clamp01((val - min) / (max - min));
}

/**
 * Centralized Living World Signal Engine.
 *
 * Flow:
 *   Presage SmartSpectra SDK -> Signal Adapter -> Signal Validation ->
 *   Exponential Smoothing -> Gameplay Mapping -> Three.js Environment
 *
 * Keeps raw physiological measurements completely isolated from smoothed gameplay outputs
 * and prevents sudden jumps or accidental repeated triggers with configurable cooldowns.
 */
export class SignalEngine {
  private config: SignalThresholdsConfig;
  private smoothedPulse = 0;
  private smoothedBreath = 0;
  private smoothedShield = 0;
  private lastPulseBurstMs = 0;
  private lastExpressionBurstMs = 0;
  private breathWaveAccumulator = 0;

  constructor(config: Partial<SignalThresholdsConfig> = {}) {
    this.config = { ...DEFAULT_SIGNAL_THRESHOLDS, ...config };
  }

  updateConfig(partial: Partial<SignalThresholdsConfig>): void {
    this.config = { ...this.config, ...partial };
  }

  reset(): void {
    this.smoothedPulse = 0;
    this.smoothedBreath = 0;
    this.smoothedShield = 0;
    this.lastPulseBurstMs = 0;
    this.lastExpressionBurstMs = 0;
    this.breathWaveAccumulator = 0;
  }

  /**
   * Computes a frame-rate-independent gameplay signal snapshot from:
   *  - actual live SDK samples (when valid and above confidence threshold)
   *  - explicit user keyboard/practice manual inputs (never mixed into raw SDK samples)
   */
  step(
    dt: number,
    raw: Record<SignalChannelId, RawSignalSample>,
    manualInput: {
      pulseHold: boolean;
      breathHold: boolean;
      shieldActive: boolean;
      expressionPulse: boolean;
    },
    allowLiveSdk: boolean
  ): MappedGameplaySignals {
    const now = performance.now();
    const alpha = 1 - Math.exp(-Math.max(dt, 0.001) * (this.config.smoothingAlpha * 42));

    let usingLive = false;

    // --- 1. PULSE POWER ---
    let targetPulse = 0;
    const pulseSample = raw.pulse;
    if (
      allowLiveSdk &&
      pulseSample.source === 'live-sdk' &&
      pulseSample.value !== null &&
      pulseSample.confidence >= this.config.minConfidence
    ) {
      targetPulse = normalize(
        pulseSample.value,
        this.config.pulseMinBpm,
        this.config.pulseMaxBpm
      );
      usingLive = true;
    } else if (manualInput.pulseHold) {
      targetPulse = 0.92;
    }

    this.smoothedPulse += (targetPulse - this.smoothedPulse) * alpha;

    let pulseBurstActive = false;
    if (
      (manualInput.pulseHold || this.smoothedPulse >= this.config.pulseBurstThreshold) &&
      now - this.lastPulseBurstMs > this.config.triggerCooldownMs
    ) {
      pulseBurstActive = true;
      this.lastPulseBurstMs = now;
    } else if (manualInput.pulseHold) {
      pulseBurstActive = true;
    }

    // --- 2. BREATH CONTROL ---
    let targetBreath = 0;
    const breathSample = raw.breath;
    if (
      allowLiveSdk &&
      breathSample.source === 'live-sdk' &&
      breathSample.value !== null &&
      breathSample.confidence >= this.config.minConfidence
    ) {
      targetBreath = normalize(
        breathSample.value,
        this.config.breathMinRpm,
        this.config.breathMaxRpm
      );
      usingLive = true;
    } else if (manualInput.breathHold) {
      targetBreath = 0.95;
    }

    this.smoothedBreath += (targetBreath - this.smoothedBreath) * alpha;
    const breathSpeed = 1.1 + this.smoothedBreath * 2.4;
    this.breathWaveAccumulator += dt * breathSpeed;
    const breathPhase =
      allowLiveSdk &&
      breathSample.source === 'live-sdk' &&
      typeof breathSample.waveformValue === 'number'
        ? Math.max(-1, Math.min(1, breathSample.waveformValue))
        : Math.sin(this.breathWaveAccumulator);

    // --- 3. HRV ENERGY SHIELD ---
    let targetShield = 0;
    let shieldEngaged = manualInput.shieldActive;
    const hrvSample = raw.hrv;
    if (
      allowLiveSdk &&
      hrvSample.source === 'live-sdk' &&
      hrvSample.value !== null &&
      hrvSample.confidence >= this.config.minConfidence
    ) {
      targetShield = normalize(hrvSample.value, this.config.hrvMinMs, this.config.hrvMaxMs);
      shieldEngaged = shieldEngaged || targetShield >= 0.35;
      usingLive = true;
    } else if (manualInput.shieldActive) {
      targetShield = 0.88;
    }

    this.smoothedShield += (targetShield - this.smoothedShield) * alpha;

    // --- 4. EXPRESSION PORTAL ---
    const exprSample = raw.expression;
    let expressionTriggerActive = manualInput.expressionPulse;
    let expressionLabel: string | null = null;
    if (
      allowLiveSdk &&
      exprSample.source === 'live-sdk' &&
      exprSample.confidence >= this.config.minConfidence
    ) {
      if (exprSample.expressionTag) {
        expressionLabel = exprSample.expressionTag;
        if (now - this.lastExpressionBurstMs > this.config.triggerCooldownMs) {
          expressionTriggerActive = true;
          this.lastExpressionBurstMs = now;
        }
      }
      usingLive = true;
    } else if (manualInput.expressionPulse) {
      expressionLabel = 'manual-trigger';
    }

    const activeSource = usingLive
      ? 'live-sdk'
      : manualInput.pulseHold ||
          manualInput.breathHold ||
          manualInput.shieldActive ||
          manualInput.expressionPulse
        ? 'practice-input'
        : 'unavailable';

    return {
      pulsePower: clamp01(this.smoothedPulse),
      pulseBurstActive,
      breathLevel: clamp01(this.smoothedBreath),
      breathPhase,
      shieldHarmony: clamp01(this.smoothedShield),
      shieldActive: shieldEngaged,
      expressionTriggerActive,
      expressionLabel,
      activeSource,
    };
  }
}

export const sharedSignalEngine = new SignalEngine();
