import type { InputManager } from '../core/InputManager.ts';
import type { Scene } from './Scene.ts';
import { LevelManager } from '../systems/LevelManager.ts';
import { LogoRenderer } from '../ui/LogoRenderer.ts';
import { MenuButton } from '../ui/MenuButton.ts';
import { MoltenBackground } from '../ui/MoltenBackground.ts';

export type DashboardPanel = 'main' | 'levels' | 'settings' | 'instructions' | 'credits';

export interface DashboardCallbacks {
  onStartGame?: (level: number) => void;
}

export class DashboardScene implements Scene {
  private background: MoltenBackground | null = null;
  private logo = new LogoRenderer();
  private activePanel: DashboardPanel = 'main';
  private selectedLevel = 1;
  private sfxEnabled = true;
  private musicEnabled = true;

  private mainButtons: MenuButton[] = [];
  private levelButtons: MenuButton[] = [];
  private backButton: MenuButton | null = null;

  constructor(
    private readonly input: InputManager,
    private readonly callbacks: DashboardCallbacks = {},
    private readonly levelManager: LevelManager = new LevelManager()
  ) {}

  init(): void {
    this.activePanel = 'main';
    const centerX = 480;
    const btnW = 240;
    const btnH = 40;
    const startY = 235;
    const gap = 50;

    this.mainButtons = [
      new MenuButton('START GAME', centerX - btnW / 2, startY, btnW, btnH, () => {
        this.callbacks.onStartGame?.(this.selectedLevel);
      }, true),
      new MenuButton('SELECT LEVEL', centerX - btnW / 2, startY + gap, btnW, btnH, () => {
        this.setPanel('levels');
      }),
      new MenuButton('SETTINGS', centerX - btnW / 2, startY + gap * 2, btnW, btnH, () => {
        this.setPanel('settings');
      }),
      new MenuButton('INSTRUCTIONS', centerX - btnW / 2, startY + gap * 3, btnW, btnH, () => {
        this.setPanel('instructions');
      }),
      new MenuButton('CREDITS', centerX - btnW / 2, startY + gap * 4, btnW, btnH, () => {
        this.setPanel('credits');
      })
    ];

    this.levelButtons = this.levelManager.getLevels().map(
      (lvl, idx) =>
        new MenuButton(
          `${lvl.id}. ${lvl.difficulty.toUpperCase()}`,
          centerX - 210 + idx * 145,
          300,
          130,
          42,
          () => {
            if (this.levelManager.isUnlocked(lvl.id)) {
              this.selectLevel(lvl.id);
            }
          }
        )
    );

    this.backButton = new MenuButton('BACK', centerX - 90, 440, 180, 38, () => {
      this.setPanel('main');
    });
  }

  getActivePanel(): DashboardPanel {
    return this.activePanel;
  }

  setPanel(panel: DashboardPanel): void {
    this.activePanel = panel;
  }

  getSelectedLevel(): number {
    return this.selectedLevel;
  }

  selectLevel(level: number): void {
    this.selectedLevel = level;
  }

  toggleSfx(): boolean {
    this.sfxEnabled = !this.sfxEnabled;
    return this.sfxEnabled;
  }

  toggleMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;
    return this.musicEnabled;
  }

  update(dt: number): void {
    this.background?.update(dt);
    this.logo.update(dt);

    const pointer = this.input.getPointer();

    if (this.activePanel === 'main') {
      for (const btn of this.mainButtons) {
        btn.update(dt, pointer);
      }
    } else {
      if (this.input.wasPressed('Escape')) {
        this.setPanel('main');
        return;
      }
      if (this.activePanel === 'levels') {
        for (const btn of this.levelButtons) {
          btn.update(dt, pointer);
        }
      }
      this.backButton?.update(dt, pointer);
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { width, height } = ctx.canvas;
    if (!this.background) {
      this.background = new MoltenBackground(width, height);
    }

    this.background.render(ctx);
    this.logo.render(ctx, width / 2, 118);

    if (this.activePanel === 'main') {
      for (const btn of this.mainButtons) {
        btn.render(ctx);
      }
      ctx.fillStyle = '#8b949e';
      ctx.font = '12px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Selected Sector: ${this.selectedLevel}`, width / 2, 505);
    } else {
      this.renderSubPanel(ctx, width, height);
      if (this.activePanel === 'levels') {
        for (const btn of this.levelButtons) {
          btn.render(ctx);
        }
      }
      this.backButton?.render(ctx);
    }
  }

  private renderSubPanel(ctx: CanvasRenderingContext2D, width: number, _height: number): void {
    const boxW = 540;
    const boxH = 220;
    const boxX = (width - boxW) / 2;
    const boxY = 200;

    ctx.fillStyle = 'rgba(17, 22, 34, 0.92)';
    ctx.strokeStyle = '#ff8c2a';
    ctx.lineWidth = 1.5;
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9e3d';
    ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';

    const titleMap: Record<Exclude<DashboardPanel, 'main'>, string> = {
      levels: 'SELECT LEVEL',
      settings: 'SETTINGS',
      instructions: 'INSTRUCTIONS',
      credits: 'CREDITS'
    };

    const panelKey = this.activePanel as Exclude<DashboardPanel, 'main'>;
    ctx.fillText(titleMap[panelKey], width / 2, boxY + 34);

    ctx.fillStyle = '#c9d1d9';
    ctx.font = '14px "Segoe UI", system-ui, sans-serif';

    if (this.activePanel === 'levels') {
      const lvl = this.levelManager.getLevel(this.selectedLevel);
      const prog = this.levelManager.getProgress(this.selectedLevel);
      const status = prog.completed ? `COMPLETED (Best: ${prog.bestScore})` : 'UNLOCKED';
      ctx.fillText(
        `${lvl?.name ?? `SECTOR ${this.selectedLevel}`} — ${lvl?.difficulty ?? ''} [${status}]`,
        width / 2,
        boxY + 75
      );
      ctx.fillText('Complete a sector to unlock the next.', width / 2, boxY + 175);
    } else if (this.activePanel === 'settings') {
      ctx.fillText(`SFX: ${this.sfxEnabled ? 'ON' : 'OFF'}   |   MUSIC: ${this.musicEnabled ? 'ON' : 'OFF'}`, width / 2, boxY + 100);
      ctx.fillText('Audio & display preferences are active.', width / 2, boxY + 135);
    } else if (this.activePanel === 'instructions') {
      ctx.fillText('WASD / Arrow Keys: Move   |   Space: Commutate Core', width / 2, boxY + 95);
      ctx.fillText('Stabilize the molten conduits before thermal overload.', width / 2, boxY + 130);
    } else if (this.activePanel === 'credits') {
      ctx.fillText('CRUCIAL COMMUTATOR — Built with TypeScript & HTML5 Canvas', width / 2, boxY + 95);
      ctx.fillText('Developed by sowbarnika25bscaids-maker', width / 2, boxY + 130);
    }
  }
}
