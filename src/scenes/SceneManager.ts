import type { Scene } from './Scene.ts';

export class SceneManager {
  private current: Scene | null = null;

  async switchTo(scene: Scene): Promise<void> {
    this.current?.destroy?.();
    this.current = scene;
    await this.current.init();
  }

  update(dt: number): void {
    this.current?.update(dt);
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.current?.render(ctx);
  }
}
