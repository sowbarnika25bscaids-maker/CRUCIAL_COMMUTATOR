import { clamp } from '../utils/math.ts';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterVolume = 0.7;
  private musicEnabled = true;
  private sfxEnabled = true;
  private musicOsc: OscillatorNode | null = null;
  private musicGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    return this.ctx;
  }

  setMasterVolume(volume: number): void {
    this.masterVolume = clamp(volume, 0, 1);
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(
        this.musicEnabled ? 0.08 * this.masterVolume : 0,
        this.ctx.currentTime
      );
    }
  }

  getMasterVolume(): number {
    return this.masterVolume;
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    }
  }

  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  startMusic(): void {
    if (!this.musicEnabled || this.musicOsc) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(55, ctx.currentTime); // Deep industrial A1 drone
    gain.gain.setValueAtTime(0.08 * this.masterVolume, ctx.currentTime);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    this.musicOsc = osc;
    this.musicGain = gain;
  }

  stopMusic(): void {
    if (this.musicOsc) {
      try {
        this.musicOsc.stop();
        this.musicOsc.disconnect();
      } catch {
        // Ignore if already stopped
      }
      this.musicOsc = null;
      this.musicGain = null;
    }
  }

  playButtonClick(): void {
    this.playTone(620, 0.06, 'triangle', 0.18);
  }

  playRotorHum(): void {
    this.playTone(110, 0.12, 'sawtooth', 0.1);
  }

  playSuccess(): void {
    this.playTone(523.25, 0.12, 'sine', 0.22); // C5
    this.playTone(659.25, 0.16, 'sine', 0.22, 0.08); // E5
    this.playTone(783.99, 0.22, 'sine', 0.24, 0.16); // G5
  }

  playFailure(): void {
    this.playTone(220, 0.16, 'sawtooth', 0.22);
    this.playTone(146.83, 0.24, 'sawtooth', 0.22, 0.12);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    if (!this.sfxEnabled || this.masterVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(volume * this.masterVolume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  }
}
