export type GraphicsQuality = 'low' | 'medium' | 'high';

export const CONTROL_INSTRUCTIONS: readonly string[] = [
  'A / Left Arrow: Engage + Brush',
  'D / Right Arrow: Engage - Brush',
  'Space: Engage Both Brushes',
  'Mouse Click: Rotate Mirror Panel (45°)',
  'Esc / P: Pause / Resume'
];

export class SettingsManager {
  private musicEnabled = true;
  private sfxEnabled = true;
  private graphicsQuality: GraphicsQuality = 'high';

  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  toggleMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;
    return this.musicEnabled;
  }

  isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  toggleSfx(): boolean {
    this.sfxEnabled = !this.sfxEnabled;
    return this.sfxEnabled;
  }

  getGraphicsQuality(): GraphicsQuality {
    return this.graphicsQuality;
  }

  cycleGraphicsQuality(): GraphicsQuality {
    const order: GraphicsQuality[] = ['low', 'medium', 'high'];
    const nextIdx = (order.indexOf(this.graphicsQuality) + 1) % order.length;
    this.graphicsQuality = order[nextIdx];
    return this.graphicsQuality;
  }

  async toggleFullscreen(element?: HTMLElement | null): Promise<boolean> {
    if (typeof document === 'undefined') return false;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return false;
      }
      const target = element ?? document.documentElement;
      if (target?.requestFullscreen) {
        await target.requestFullscreen();
        return true;
      }
    } catch {
      // Ignore fullscreen permission errors
    }
    return false;
  }
}
