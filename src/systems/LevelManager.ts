export type Difficulty = 'Beginner' | 'Medium' | 'Hard';

export interface LevelConfig {
  id: number;
  name: string;
  difficulty: Difficulty;
  targetScore: number;
  thermalRate: number;
}

export interface LevelProgress {
  unlocked: boolean;
  completed: boolean;
  bestScore: number;
}

export const LEVELS: readonly LevelConfig[] = [
  {
    id: 1,
    name: 'SECTOR 1 — IGNITION',
    difficulty: 'Beginner',
    targetScore: 100,
    thermalRate: 1.0
  },
  {
    id: 2,
    name: 'SECTOR 2 — CONDUCTION',
    difficulty: 'Medium',
    targetScore: 200,
    thermalRate: 1.45
  },
  {
    id: 3,
    name: 'SECTOR 3 — OVERDRIVE',
    difficulty: 'Hard',
    targetScore: 350,
    thermalRate: 2.0
  }
];

const STORAGE_KEY = 'crucial_commutator_progress_v1';

export class LevelManager {
  private progress = new Map<number, LevelProgress>();

  constructor() {
    this.reset();
    this.load();
  }

  reset(): void {
    this.progress.clear();
    for (const lvl of LEVELS) {
      this.progress.set(lvl.id, {
        unlocked: lvl.id === 1,
        completed: false,
        bestScore: 0
      });
    }
  }

  getLevels(): readonly LevelConfig[] {
    return LEVELS;
  }

  getLevel(id: number): LevelConfig | undefined {
    return LEVELS.find((l) => l.id === id);
  }

  getProgress(id: number): LevelProgress {
    return (
      this.progress.get(id) ?? {
        unlocked: false,
        completed: false,
        bestScore: 0
      }
    );
  }

  isUnlocked(id: number): boolean {
    return this.getProgress(id).unlocked;
  }

  completeLevel(id: number, score: number): void {
    const current = this.getProgress(id);
    this.progress.set(id, {
      unlocked: true,
      completed: true,
      bestScore: Math.max(current.bestScore, score)
    });

    const next = this.getProgress(id + 1);
    if (this.getLevel(id + 1)) {
      this.progress.set(id + 1, {
        ...next,
        unlocked: true
      });
    }

    this.save();
  }

  private save(): void {
    try {
      if (typeof localStorage === 'undefined') return;
      const data: Record<string, LevelProgress> = {};
      for (const [id, prog] of this.progress.entries()) {
        data[String(id)] = prog;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  private load(): void {
    try {
      if (typeof localStorage === 'undefined') return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, LevelProgress>;
      for (const lvl of LEVELS) {
        const saved = parsed[String(lvl.id)];
        if (saved) {
          this.progress.set(lvl.id, {
            unlocked: lvl.id === 1 ? true : Boolean(saved.unlocked),
            completed: Boolean(saved.completed),
            bestScore: Number(saved.bestScore) || 0
          });
        }
      }
    } catch {
      // Ignore malformed storage
    }
  }
}
