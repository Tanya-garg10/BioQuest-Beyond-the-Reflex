import type { RealmId } from '../integrations/presage/signalTypes';

/**
 * Pure procedural Web Audio API sound engine. Zero external audio files.
 * Synthesizes ambient sci-fi realm drones and responsive interaction effects.
 */
class BioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientOscA: OscillatorNode | null = null;
  private ambientOscB: OscillatorNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;
  private muted = false;
  private started = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.42;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.08);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  startAmbient(realm: RealmId = 'crystal-forest'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (!this.started) {
      this.started = true;
      this.ambientFilter = ctx.createBiquadFilter();
      this.ambientFilter.type = 'lowpass';
      this.ambientFilter.frequency.value = 320;
      this.ambientFilter.Q.value = 1.6;

      this.ambientGain = ctx.createGain();
      this.ambientGain.gain.value = 0.0001;

      this.ambientOscA = ctx.createOscillator();
      this.ambientOscA.type = 'sine';

      this.ambientOscB = ctx.createOscillator();
      this.ambientOscB.type = 'triangle';

      this.ambientOscA.connect(this.ambientFilter);
      this.ambientOscB.connect(this.ambientFilter);
      this.ambientFilter.connect(this.ambientGain);
      this.ambientGain.connect(this.masterGain);

      this.ambientOscA.start();
      this.ambientOscB.start();
      this.ambientGain.gain.setTargetAtTime(0.11, ctx.currentTime, 1.2);
    }
    this.setRealmTone(realm);
  }

  setRealmTone(realm: RealmId): void {
    if (!this.ctx || !this.ambientOscA || !this.ambientOscB || !this.ambientFilter) return;
    const now = this.ctx.currentTime;
    const map: Record<RealmId, [number, number, number]> = {
      'crystal-forest': [65.41, 98.0, 360], // C2 + G2
      'sky-kingdom': [73.42, 110.0, 540], // D2 + A2
      'shadow-vault': [55.0, 82.41, 230], // A1 + E2
      'unknown-realm': [61.74, 92.5, 420], // B1 + F#2
    };
    const [f1, f2, cutoff] = map[realm];
    this.ambientOscA.frequency.setTargetAtTime(f1, now, 0.8);
    this.ambientOscB.frequency.setTargetAtTime(f2, now, 0.8);
    this.ambientFilter.frequency.setTargetAtTime(cutoff, now, 0.8);
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.16
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playCrystalPickup(): void {
    this.playTone(587.33, 880, 0.28, 'sine', 0.18);
    window.setTimeout(() => this.playTone(1174.66, 1567.98, 0.32, 'triangle', 0.1), 60);
  }

  playPulseResonance(): void {
    this.playTone(110, 220, 0.24, 'sine', 0.18);
  }

  playBreathLift(): void {
    this.playTone(220, 392, 0.35, 'triangle', 0.09);
  }

  playShieldToggle(active: boolean): void {
    this.playTone(active ? 196 : 330, active ? 392 : 165, 0.24, 'sine', 0.13);
  }

  playExpressionPulse(): void {
    this.playTone(329.63, 659.25, 0.38, 'sine', 0.15);
    window.setTimeout(() => this.playTone(493.88, 987.77, 0.32, 'triangle', 0.09), 80);
  }

  playPortalOpen(): void {
    [261.63, 329.63, 392.0, 523.25].forEach((freq, idx) => {
      window.setTimeout(() => this.playTone(freq, freq * 1.5, 0.75, 'sine', 0.14), idx * 95);
    });
  }

  playRealmComplete(): void {
    [261.63, 392.0, 493.88, 659.25, 783.99].forEach((freq, idx) => {
      window.setTimeout(() => this.playTone(freq, freq, 0.9, 'triangle', 0.13), idx * 110);
    });
  }

  playUiClick(): void {
    this.playTone(520, 620, 0.08, 'sine', 0.07);
  }

  dispose(): void {
    try {
      this.ambientOscA?.stop();
      this.ambientOscB?.stop();
      this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
    this.started = false;
  }
}

export const bioAudio = new BioAudioEngine();
