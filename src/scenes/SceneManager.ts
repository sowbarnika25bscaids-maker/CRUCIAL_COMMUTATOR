import type { Scene } from './Scene.ts';

export class SceneManager {
  private current: Scene | null = null;
  private pending: Scene | null = null;
  private fadeAlpha = 0;
  private fadingOut = false;
  private readonly fadeSpeed = 3.5;

  async switchTo(scene: Scene, immediate = false): Promise<void> {
    if (immediate || !this.current) {
      this.current?.destroy?.();
      this.current = scene;
      await this.current.init();
      this.fadeAlpha = 0;
      this.fadingOut = false;
      this.pending = null;
      return;
    }

    this.pending = scene;
    this.fadingOut = true;
  }

  isTransitioning(): boolean {
    return this.fadingOut || this.fadeAlpha > 0;
  }

  getFadeAlpha(): number {
    return this.fadeAlpha;
  }

  update(dt: number): void {
    if (this.fadingOut) {
      this.fadeAlpha = Math.min(1, this.fadeAlpha + dt * this.fadeSpeed);
      if (this.fadeAlpha >= 1 && this.pending) {
        this.current?.destroy?.();
        this.current = this.pending;
        this.pending = null;
        void this.current.init();
        this.fadingOut = false;
      }
      return;
    }

    if (this.fadeAlpha > 0) {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * this.fadeSpeed);
    }

    this.current?.update(dt);
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.current?.render(ctx);

    if (this.fadeAlpha > 0) {
      ctx.fillStyle = `rgba(10, 12, 16, ${this.fadeAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  }
}
