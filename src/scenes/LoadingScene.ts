import type { Scene } from './Scene.ts';
import { LogoRenderer } from '../ui/LogoRenderer.ts';
import { MoltenBackground } from '../ui/MoltenBackground.ts';
import { clamp } from '../utils/math.ts';

const LOADING_STAGES = [
  'IGNITING FURNACE CORE...',
  'CALIBRATING COMMUTATOR COILS...',
  'FORGING INDUSTRIAL ASSETS...',
  'SYSTEMS ONLINE — READY'
];

export class LoadingScene implements Scene {
  private background: MoltenBackground | null = null;
  private logo = new LogoRenderer();
  private progress = 0;
  private elapsed = 0;
  private completed = false;

  constructor(private readonly loadDurationSeconds = 2.8) {}

  init(): void {
    this.progress = 0;
    this.elapsed = 0;
    this.completed = false;
  }

  getProgress(): number {
    return this.progress;
  }

  isComplete(): boolean {
    return this.completed;
  }

  getStatusText(): string {
    if (this.progress >= 1) return LOADING_STAGES[3];
    if (this.progress >= 0.66) return LOADING_STAGES[2];
    if (this.progress >= 0.33) return LOADING_STAGES[1];
    return LOADING_STAGES[0];
  }

  update(dt: number): void {
    this.elapsed += dt;
    this.background?.update(dt);
    this.logo.update(dt);

    if (!this.completed) {
      const rate = this.loadDurationSeconds > 0 ? dt / this.loadDurationSeconds : 1;
      this.progress = clamp(this.progress + rate, 0, 1);
      if (this.progress >= 1) {
        this.completed = true;
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { width, height } = ctx.canvas;
    if (!this.background) {
      this.background = new MoltenBackground(width, height);
    }

    this.background.render(ctx);
    this.logo.render(ctx, width / 2, height / 2 - 42);

    // Molten-metal progress bar
    const barWidth = 440;
    const barHeight = 18;
    const barX = (width - barWidth) / 2;
    const barY = height / 2 + 56;

    // Steel housing
    ctx.fillStyle = '#181c24';
    ctx.strokeStyle = '#3b4351';
    ctx.lineWidth = 2;
    ctx.fillRect(barX, barY, barWidth, barHeight);
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    // Molten fill
    const fillWidth = Math.max(0, (barWidth - 4) * this.progress);
    if (fillWidth > 0) {
      const fillGrad = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
      fillGrad.addColorStop(0, '#c83e00');
      fillGrad.addColorStop(0.5, '#ff7b00');
      fillGrad.addColorStop(1, '#ffd166');
      ctx.fillStyle = fillGrad;
      ctx.fillRect(barX + 2, barY + 2, fillWidth, barHeight - 4);
    }

    // Percentage & status text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#c9d1d9';
    ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
    const pct = Math.round(this.progress * 100);
    ctx.fillText(`${this.getStatusText()}  ${pct}%`, width / 2, barY + barHeight + 22);

    if (this.completed) {
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 4);
      ctx.fillStyle = `rgba(255, 190, 90, ${pulse.toFixed(2)})`;
      ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('PRESS ANY KEY OR CLICK TO CONTINUE', width / 2, barY + barHeight + 52);
    }
  }
}
