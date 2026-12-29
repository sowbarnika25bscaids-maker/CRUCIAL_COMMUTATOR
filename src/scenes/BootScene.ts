import type { Scene } from './Scene.ts';

export class BootScene implements Scene {
  private elapsed = 0;

  init(): void {
    this.elapsed = 0;
  }

  update(dt: number): void {
    this.elapsed += dt;
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { width, height } = ctx.canvas;
    ctx.fillStyle = '#111622';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#58a6ff';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText('CRUCIAL COMMUTATOR', width / 2, height / 2 - 20);

    const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 3);
    ctx.fillStyle = `rgba(230, 237, 243, ${pulse.toFixed(2)})`;
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Phase 1 Baseline Ready', width / 2, height / 2 + 28);
  }
}
