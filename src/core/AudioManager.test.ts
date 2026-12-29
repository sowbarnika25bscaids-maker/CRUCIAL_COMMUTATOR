import { describe, expect, it } from 'vitest';
import { AudioManager } from './AudioManager.ts';

describe('AudioManager', () => {
  it('clamps master volume between 0 and 1', () => {
    const audio = new AudioManager();
    audio.setMasterVolume(1.5);
    expect(audio.getMasterVolume()).toBe(1);

    audio.setMasterVolume(-0.4);
    expect(audio.getMasterVolume()).toBe(0);
  });

  it('toggles music and SFX and safely triggers sounds without AudioContext', () => {
    const audio = new AudioManager();
    audio.setMusicEnabled(false);
    expect(audio.isMusicEnabled()).toBe(false);

    audio.setSfxEnabled(false);
    expect(audio.isSfxEnabled()).toBe(false);

    // Should not throw in headless test environment
    expect(() => {
      audio.startMusic();
      audio.playButtonClick();
      audio.playRotorHum();
      audio.playSuccess();
      audio.playFailure();
      audio.stopMusic();
    }).not.toThrow();
  });
});
