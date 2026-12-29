import type { InputManager } from '../core/InputManager.ts';
import type { Scene } from './Scene.ts';
import { MenuButton } from '../ui/MenuButton.ts';
import { MoltenBackground } from '../ui/MoltenBackground.ts';

export type ResultMode = 'victory' | 'gameover';

export interface ResultData {
  mode: ResultMode;
  level: number;
  finalScore: number;
  mistakes: number;
  reason?: string;
}

export interface ResultCallbacks {
  onRetry?: (level: number) => void;
  onNextLevel?: (nextLevel: number) => void;
  onHome?: () => void;
}

export class ResultScene implements Scene {
  private background: MoltenBackground | null = null;
  private buttons: MenuButton[] = [];

  constructor(
    public readonly data: ResultData,
    private readonly input: InputManager,
    private readonly callbacks: ResultCallbacks = {}
  ) {}

  init(): void {
    const cx = 480 - 110;
    this.buttons = [];

    if (this.data.mode === 'victory' && this.data.level < 3) {
      this.buttons.push(
        new MenuButton('NEXT LEVEL', cx, 310, 220, 42, () => {
          this.callbacks.onNextLevel?.(this.data.level + 1);
        }, true)
      );
    }

    this.buttons.push(
      new MenuButton('RETRY', cx, 364, 220, 42, () => {
        this.callbacks.onRetry?.(this.data.level);
      }, this.data.mode === 'gameover')
    );

    this.buttons.push(
      new MenuButton('HOME', cx, 418, 220, 42, () => {
        this.callbacks.onHome?.();
      })
    );
  }

  hasNextLevelButton(): boolean {
    return this.buttons.some((b) => b.label === 'NEXT LEVEL');
  }

  update(dt: number): void {
    this.background?.update(dt);
    const pointer = this.input.getPointer();
    for (const btn of this.buttons) {
      btn.update(dt, pointer);
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { width, height } = ctx.canvas;
    if (!this.background) {
      this.background = new MoltenBackground(width, height, 35);
    }

    this.background.render(ctx);

    const isVictory = this.data.mode === 'victory';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = isVictory ? '#ffd166' : '#ef4444';
    ctx.font = '900 36px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      isVictory ? `SECTOR ${this.data.level} COMPLETE` : 'SYSTEM OVERLOAD — GAME OVER',
      width / 2,
      130
    );

    ctx.fillStyle = '#e6edf3';
    ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`FINAL SCORE: ${this.data.finalScore}`, width / 2, 195);

    ctx.fillStyle = '#8b949e';
    ctx.font = '15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`Mistakes: ${this.data.mistakes}`, width / 2, 230);

    if (this.data.reason) {
      ctx.fillStyle = '#ff9e3d';
      ctx.fillText(this.data.reason, width / 2, 260);
    }

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }
}
