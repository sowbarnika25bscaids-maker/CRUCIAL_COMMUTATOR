import type { InputManager } from '../core/InputManager.ts';
import type { Scene } from './Scene.ts';
import { Commutator } from '../entities/Commutator.ts';
import { ElectricitySystem } from '../systems/ElectricitySystem.ts';
import { MirrorPanel, MirrorSystem } from '../systems/MirrorSystem.ts';
import { SlagObstacle, SlagSystem } from '../systems/SlagSystem.ts';
import { FoundryEnvironment } from '../ui/FoundryEnvironment.ts';
import { MenuButton } from '../ui/MenuButton.ts';

export interface GameSceneCallbacks {
  onRestart?: (level: number) => void;
  onHome?: () => void;
}

export class GameScene implements Scene {
  private environment: FoundryEnvironment | null = null;
  private commutator = new Commutator(480, 265);
  private electricity = new ElectricitySystem(24, 4);
  private mirrorSystem = new MirrorSystem([
    new MirrorPanel(220, 265, 45),
    new MirrorPanel(220, 140, 135),
    new MirrorPanel(740, 140, 45)
  ]);
  private slagSystem = new SlagSystem([
    new SlagObstacle(220, 200, 22),
    new SlagObstacle(480, 140, 24),
    new SlagObstacle(740, 260, 22)
  ]);
  private paused = false;
  private elapsed = 0;

  private pauseButton: MenuButton | null = null;
  private resumeButton: MenuButton | null = null;
  private restartButton: MenuButton | null = null;
  private homeButton: MenuButton | null = null;

  constructor(
    public readonly level: number,
    private readonly input: InputManager,
    private readonly callbacks: GameSceneCallbacks = {}
  ) {}

  init(): void {
    this.paused = false;
    this.elapsed = 0;

    this.pauseButton = new MenuButton('PAUSE', 840, 16, 100, 34, () => {
      this.pause();
    });

    const cx = 480 - 110;
    this.resumeButton = new MenuButton('RESUME', cx, 210, 220, 42, () => {
      this.resume();
    }, true);
    this.restartButton = new MenuButton('RESTART', cx, 266, 220, 42, () => {
      this.callbacks.onRestart?.(this.level);
    });
    this.homeButton = new MenuButton('HOME', cx, 322, 220, 42, () => {
      this.callbacks.onHome?.();
    });
  }

  isPaused(): boolean {
    return this.paused;
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  togglePause(): void {
    this.paused = !this.paused;
  }

  update(dt: number): void {
    if (this.input.wasPressed('Escape') || this.input.wasPressed('KeyP')) {
      this.togglePause();
    }

    const pointer = this.input.getPointer();

    if (this.paused) {
      this.resumeButton?.update(dt, pointer);
      this.restartButton?.update(dt, pointer);
      this.homeButton?.update(dt, pointer);
      return;
    }

    this.elapsed += dt;
    this.environment?.update(dt);

    const engageBoth = this.input.isDown('Space');
    const leftBrush = engageBoth || this.input.isDown('KeyA') || this.input.isDown('ArrowLeft');
    const rightBrush = engageBoth || this.input.isDown('KeyD') || this.input.isDown('ArrowRight');
    this.commutator.setBrushState(leftBrush, rightBrush);
    this.commutator.update(dt, 1 + (this.level - 1) * 0.45);
    const commState = this.commutator.getState();
    this.electricity.update(
      dt,
      commState.lastContact === 'match',
      commState.lastContact === 'mismatch'
    );
    this.mirrorSystem.update(pointer);
    const beamSegments = this.mirrorSystem.traceBeam(80, 265, 1, 0);
    this.slagSystem.update(dt, beamSegments);

    this.pauseButton?.update(dt, pointer);
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { width, height } = ctx.canvas;
    if (!this.environment) {
      this.environment = new FoundryEnvironment(width, height);
    }

    this.environment.render(ctx);

    const beamSegments = this.mirrorSystem.traceBeam(80, 265, 1, 0);
    this.mirrorSystem.render(ctx, this.input.getPointer(), beamSegments);
    this.slagSystem.render(ctx);

    const commState = this.commutator.getState();
    const circuitClosed = commState.lastContact === 'match';
    this.electricity.renderFlow(ctx, beamSegments, circuitClosed);

    this.commutator.render(ctx);

    const elecState = this.electricity.getState(circuitClosed);

    // Top HUD
    ctx.fillStyle = '#e6edf3';
    ctx.font = 'bold 16px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `SECTOR ${this.level}  |  SCORE: ${commState.score}  |  HEAT: ${Math.round(commState.heat)}%  |  ${elecState.current}A  |  STABILITY: ${elecState.stability}%`,
      20,
      33
    );

    ctx.fillStyle = '#8b949e';
    ctx.font = '12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Hold [A / Left] for + Brush  |  [D / Right] for - Brush  |  [Space] Both', width / 2, 475);

    this.pauseButton?.render(ctx);

    if (this.paused) {
      ctx.fillStyle = 'rgba(10, 12, 16, 0.78)';
      ctx.fillRect(0, 0, width, height);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff9e3d';
      ctx.font = 'bold 28px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('PAUSED', width / 2, 160);

      this.resumeButton?.render(ctx);
      this.restartButton?.render(ctx);
      this.homeButton?.render(ctx);
    }
  }
}
