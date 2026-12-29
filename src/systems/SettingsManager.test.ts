import { describe, expect, it } from 'vitest';
import { CONTROL_INSTRUCTIONS, SettingsManager } from './SettingsManager.ts';

describe('SettingsManager', () => {
  it('toggles music and SFX settings', () => {
    const settings = new SettingsManager();
    expect(settings.isMusicEnabled()).toBe(true);
    expect(settings.toggleMusic()).toBe(false);

    expect(settings.isSfxEnabled()).toBe(true);
    expect(settings.toggleSfx()).toBe(false);
  });

  it('cycles graphics quality and provides keyboard control instructions', () => {
    const settings = new SettingsManager();
    expect(settings.getGraphicsQuality()).toBe('high');
    expect(settings.cycleGraphicsQuality()).toBe('low');
    expect(settings.cycleGraphicsQuality()).toBe('medium');
    expect(settings.cycleGraphicsQuality()).toBe('high');

    expect(CONTROL_INSTRUCTIONS.length).toBeGreaterThanOrEqual(4);
  });

  it('handles fullscreen toggle safely in headless environments', async () => {
    const settings = new SettingsManager();
    await expect(settings.toggleFullscreen()).resolves.toBe(false);
  });
});
