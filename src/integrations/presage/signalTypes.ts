/**
 * Verified Presage SmartSpectra SDK signal types and BioQuest gameplay mapping contracts.
 *
 * Notice: Only metrics documented for @smartspectra/node-sdk (cardioMetrics, breathingMetrics,
 * faceMetrics) are modeled here. No fabricated medical, emotional, or clinical fields are included.
 */

export type SignalSourceKind = 'live-sdk' | 'practice-input' | 'unavailable';

export type SignalChannelId = 'pulse' | 'breath' | 'hrv' | 'expression';

export type SignalQualityLevel = 'good' | 'fair' | 'poor' | 'unavailable';

export type ScreenId =
  | 'intro'
  | 'consent'
  | 'calibration'
  | 'control-center'
  | 'bioverse'
  | 'completion'
  | 'privacy';

export type RealmId = 'crystal-forest' | 'sky-kingdom' | 'shadow-vault' | 'unknown-realm';

export type InputMode = 'live-sdk' | 'practice-mode' | 'keyboard-fallback';

/**
 * Decoded raw metrics payload structure returned by @smartspectra/node-sdk decodeMetrics().
 * All fields are optional because signal availability depends on lighting, framing,
 * SDK bundle configuration, and camera readiness.
 */
export interface SmartSpectraDecodedPayload {
  cardio?: {
    pulseRate?: number;
    hrv?: number;
    confidence?: number;
    waveform?: number[];
  };
  breathing?: {
    rate?: number;
    confidence?: number;
    waveform?: number[];
  };
  face?: {
    detected?: boolean;
    blinkDetected?: boolean;
    talkingDetected?: boolean;
    expressionActive?: string | null;
    confidence?: number;
  };
  timestampMs?: number;
}

export interface SmartSpectraProcessingStatus {
  code?: string;
  message: string;
  quality?: SignalQualityLevel;
  faceDetected?: boolean;
  timestampMs: number;
}

/**
 * Normalized raw sample kept strictly separate from mapped gameplay state.
 */
export interface RawSignalSample {
  id: SignalChannelId;
  source: SignalSourceKind;
  value: number | null;
  unit: string;
  label: string;
  confidence: number; // 0..1
  quality: SignalQualityLevel;
  expressionTag: string | null;
  waveformValue: number | null;
  timestampMs: number;
  unavailableReason: string | null;
}

/**
 * Smoothed, validated gameplay parameters consumed by Three.js environments.
 * Never carries clinical or emotional interpretations.
 */
export interface MappedGameplaySignals {
  /** Normalized 0..1 pulse-driven resonance level */
  pulsePower: number;
  /** True on debounced pulse resonance peak event */
  pulseBurstActive: boolean;
  /** Normalized 0..1 breathing-driven lift/wind level */
  breathLevel: number;
  /** Signed breathing phase wave (-1..1) for wind sway */
  breathPhase: number;
  /** Normalized 0..1 HRV-driven shield harmonic level */
  shieldHarmony: number;
  /** Whether the energy shield harmonic gate is currently engaged */
  shieldActive: boolean;
  /** True while a supported expression or fallback trigger is opening the portal */
  expressionTriggerActive: boolean;
  /** Active expression label if exposed by live SDK */
  expressionLabel: string | null;
  /** Overall active source label for honest UI disclosure */
  activeSource: SignalSourceKind;
}

export interface BridgeStatusResponse {
  available: boolean;
  sdkInstalled: boolean;
  apiKeyConfigured: boolean;
  telemetryEnabled: boolean;
  sessionActive: boolean;
  reason: string;
  supportedBundles: string[];
  platform: string;
}

export interface SignalThresholdsConfig {
  pulseMinBpm: number;
  pulseMaxBpm: number;
  pulseBurstThreshold: number;
  breathMinRpm: number;
  breathMaxRpm: number;
  hrvMinMs: number;
  hrvMaxMs: number;
  minConfidence: number;
  smoothingAlpha: number;
  triggerCooldownMs: number;
}

export const DEFAULT_SIGNAL_THRESHOLDS: SignalThresholdsConfig = {
  pulseMinBpm: 45,
  pulseMaxBpm: 165,
  pulseBurstThreshold: 0.42,
  breathMinRpm: 5,
  breathMaxRpm: 35,
  hrvMinMs: 12,
  hrvMaxMs: 140,
  minConfidence: 0.35,
  smoothingAlpha: 0.14,
  triggerCooldownMs: 650,
};

export interface RealmMeta {
  id: RealmId;
  index: string;
  name: string;
  subtitle: string;
  primarySignal: SignalChannelId | 'all';
  abilityName: string;
  challengeGoal: string;
  fallbackHint: string;
  accentHex: string;
  crystalTarget: number;
}

export const REALMS: RealmMeta[] = [
  {
    id: 'crystal-forest',
    index: '01',
    name: 'The Crystal Forest',
    subtitle: 'Bioluminescent Canopy',
    primarySignal: 'pulse',
    abilityName: 'Pulse Power',
    challengeGoal: 'Gather 4 energy crystals and charge the ancient Pulse Gate.',
    fallbackHint: 'Hold [E] or click Pulse to resonate the gate.',
    accentHex: '#22d3ee',
    crystalTarget: 4,
  },
  {
    id: 'sky-kingdom',
    index: '02',
    name: 'The Sky Kingdom',
    subtitle: 'Drifting Wind Isles',
    primarySignal: 'breath',
    abilityName: 'Breath Control',
    challengeGoal: 'Lift the wind bridges with Breath Control and gather 4 sky crystals.',
    fallbackHint: 'Hold [Q] or click Breath to raise wind platforms.',
    accentHex: '#38bdf8',
    crystalTarget: 4,
  },
  {
    id: 'shadow-vault',
    index: '03',
    name: 'The Shadow Vault',
    subtitle: 'Harmonic Obsidian Chamber',
    primarySignal: 'hrv',
    abilityName: 'HRV Energy Shield',
    challengeGoal: 'Tune your Energy Shield to unlock 3 vault seals and reach the exit gate.',
    fallbackHint: 'Toggle [F] or click Shield while crossing barriers.',
    accentHex: '#a78bfa',
    crystalTarget: 4,
  },
  {
    id: 'unknown-realm',
    index: '04',
    name: 'The Unknown Realm',
    subtitle: 'Sanctum of Discovery',
    primarySignal: 'all',
    abilityName: 'Signal Convergence',
    challengeGoal: 'Test all four signal mechanics to reveal hidden monoliths and awaken the final portal.',
    fallbackHint: 'Use [E], [Q], [F], and [R] (or live signals) near veiled echoes.',
    accentHex: '#34d399',
    crystalTarget: 4,
  },
];
