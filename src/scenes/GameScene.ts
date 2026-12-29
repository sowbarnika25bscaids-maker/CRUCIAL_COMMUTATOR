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
  private commutator: Commutator;
  private secondaryCommutator: Commutator | null = null;
  private electricity = new ElectricitySystem(24, 4);
  private mirrorSystem: MirrorSystem;
  private slagSystem: SlagSystem;
  private paused = false;
  private elapsed = 0;
  private timeRemaining: number | null = null;

  private pauseButton: MenuButton | null = null;
  private resumeButton: MenuButton | null = null;
  private restartButton: MenuButton | null = null;
  private homeButton: MenuButton | null = null;

  constructor(
    public readonly level: number,
    private readonly input: InputManager,
    private readonly callbacks: GameSceneCallbacks = {}
  ) {
    if (level === 1) {
      // Level 1: Beginner — slower rotor, 1 simple mirror challenge, 1 slag obstacle
      this.commutator = new Commutator(480, 265, 78, 1.2);
      this.mirrorSystem = new MirrorSystem([new MirrorPanel(240, 265, 90)]);
      this.slagSystem = new SlagSystem([new SlagObstacle(240, 160, 24)]);
    } else if (level === 2) {
      // Level 2: Medium — dual rotating mechanisms, 3 mirrors, 3 slag obstacles, 90s timer
      this.commutator = new Commutator(400, 265, 72, 1.9);
      this.secondaryCommutator = new Commutator(740, 265, 56, -2.3);
      this.timeRemaining = 90;
      this.mirrorSystem = new MirrorSystem([
        new MirrorPanel(200, 265, 45),
        new MirrorPanel(200, 140, 135),
        new MirrorPanel(600, 140, 45)
      ]);
      this.slagSystem = new SlagSystem([
        new SlagObstacle(200, 200, 22),
        new SlagObstacle(400, 140, 24),
        new SlagObstacle(600, 220, 22)
      ]);
    } else {
      // Level 3: Hard — overdrive environment, faster dual rotors, 4 mirrors, 4 slag obstacles, 60s timer
      this.commutator = new Commutator(380, 265, 72, 2.6);
      this.secondaryCommutator = new Commutator(760, 265, 58, -3.0);
      this.timeRemaining = 60;
      this.mirrorSystem = new MirrorSystem([
        new MirrorPanel(180, 265, 45),
        new MirrorPanel(180, 130, 135),
        new MirrorPanel(560, 130, 45),
        new MirrorPanel(560, 390, 135)
      ]);
      this.slagSystem = new SlagSystem([
        new SlagObstacle(180, 200, 22),
        new SlagObstacle(370, 130, 24),
        new SlagObstacle(560, 260, 22),
        new SlagObstacle(700, 390, 22)
      ]);
    }
  }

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

  getMirrorCount(): number {
    return this.mirrorSystem.mirrors.length;
  }

  getHintText(): string | null {
    if (this.level !== 1) return null;
    if (this.slagSystem.getActiveCount() > 0) {
      return 'HINT: Click the Mirror Panel to rotate it 45° and melt the Slag!';
    }
    return 'HINT: Hold [A/Left] or [D/Right] when + / - segments align!';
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
    if (this.timeRemaining !== null) {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    }
    this.environment?.update(dt);

    const engageBoth = this.input.isDown('Space');
    const leftBrush = engageBoth || this.input.isDown('KeyA') || this.input.isDown('ArrowLeft');
    const rightBrush = engageBoth || this.input.isDown('KeyD') || this.input.isDown('ArrowRight');
    this.commutator.setBrushState(leftBrush, rightBrush);
    this.commutator.update(dt, 1 + (this.level - 1) * 0.45);
    if (this.secondaryCommutator) {
      this.secondaryCommutator.setBrushState(leftBrush, rightBrush);
      this.secondaryCommutator.update(dt, 1 + (this.level - 1) * 0.45);
    }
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
      const theme =
        this.level === 2 ? 'conduction' : this.level === 3 ? 'overdrive' : 'foundry';
      this.environment = new FoundryEnvironment(width, height, 50, theme);
    }

    this.environment.render(ctx);

    const beamSegments = this.mirrorSystem.traceBeam(80, 265, 1, 0);
    this.mirrorSystem.render(ctx, this.input.getPointer(), beamSegments);
    this.slagSystem.render(ctx);

    const commState = this.commutator.getState();
    const circuitClosed = commState.lastContact === 'match';
    this.electricity.renderFlow(ctx, beamSegments, circuitClosed);

    this.commutator.render(ctx);
    this.secondaryCommutator?.render(ctx);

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

    const hint = this.getHintText();
    if (hint) {
      ctx.fillStyle = '#ffd166';
      ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(hint, width / 2, 68);
    }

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
