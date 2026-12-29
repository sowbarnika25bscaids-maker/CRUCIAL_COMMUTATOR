import type { PointerState } from '../core/InputManager.ts';
import { MenuButton } from './MenuButton.ts';

export interface HudData {
  level: number;
  levelName: string;
  objective: string;
  score: number;
  timeRemaining: number | null;
  stability: number;
}

export class GameHud {
  private pauseBtn: MenuButton;
  private restartBtn: MenuButton;
  private lastWidth = 960;

  constructor(
    onPause: () => void,
    onRestart: () => void,
    canvasWidth = 960
  ) {
    this.lastWidth = canvasWidth;
    this.restartBtn = new MenuButton('RESTART', canvasWidth - 210, 12, 92, 32, onRestart);
    this.pauseBtn = new MenuButton('PAUSE', canvasWidth - 108, 12, 92, 32, onPause);
  }

  getButtonPositions(canvasWidth: number): { restartX: number; pauseX: number } {
    return {
      restartX: canvasWidth - 210,
      pauseX: canvasWidth - 108
    };
  }

  update(dt: number, pointer: PointerState, canvasWidth = this.lastWidth): void {
    this.lastWidth = canvasWidth;
    this.restartBtn.update(dt, pointer);
    this.pauseBtn.update(dt, pointer);
  }

  render(ctx: CanvasRenderingContext2D, data: HudData): void {
    const { width } = ctx.canvas;

    // Top HUD bar background
    ctx.fillStyle = 'rgba(11, 14, 20, 0.85)';
    ctx.fillRect(0, 0, width, 56);
    ctx.strokeStyle = '#263044';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.lineTo(width, 56);
    ctx.stroke();

    // Level & Objective
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ff9e3d';
    ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(data.levelName, 16, 18);

    ctx.fillStyle = '#8b949e';
    ctx.font = '11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(data.objective, 16, 38);

    // Score & Timer
    const timeText = data.timeRemaining !== null ? `${Math.ceil(data.timeRemaining)}s` : 'UNTIMED';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e6edf3';
    ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`SCORE: ${data.score}   |   TIME: ${timeText}`, width / 2, 18);

    // Electrical Stability bar
    const barW = 160;
    const barH = 10;
    const barX = width / 2 - barW / 2;
    const barY = 33;
    ctx.fillStyle = '#181c24';
    ctx.fillRect(barX, barY, barW, barH);
    const ratio = Math.max(0, Math.min(1, data.stability / 100));
    ctx.fillStyle = ratio > 0.5 ? '#38bdf8' : ratio > 0.25 ? '#ff9e3d' : '#ef4444';
    ctx.fillRect(barX, barY, barW * ratio, barH);

    // Pause & Restart buttons
    this.restartBtn.render(ctx);
    this.pauseBtn.render(ctx);
  }
}
