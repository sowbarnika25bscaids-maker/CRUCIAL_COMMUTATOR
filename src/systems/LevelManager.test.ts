import { describe, expect, it } from 'vitest';
import { LevelManager } from './LevelManager.ts';

describe('LevelManager', () => {
  it('defines three levels with Beginner, Medium, and Hard difficulties', () => {
    const manager = new LevelManager();
    const levels = manager.getLevels();

    expect(levels).toHaveLength(3);
    expect(levels[0].difficulty).toBe('Beginner');
    expect(levels[1].difficulty).toBe('Medium');
    expect(levels[2].difficulty).toBe('Hard');
  });

  it('unlocks only Level 1 initially and unlocks next levels on completion', () => {
    const manager = new LevelManager();
    manager.reset();

    expect(manager.isUnlocked(1)).toBe(true);
    expect(manager.isUnlocked(2)).toBe(false);
    expect(manager.isUnlocked(3)).toBe(false);

    manager.completeLevel(1, 120);
    expect(manager.getProgress(1).completed).toBe(true);
    expect(manager.getProgress(1).bestScore).toBe(120);
    expect(manager.isUnlocked(2)).toBe(true);
    expect(manager.isUnlocked(3)).toBe(false);

    manager.completeLevel(2, 240);
    expect(manager.isUnlocked(3)).toBe(true);
  });

  it('validates progressive objectives and unlocking conditions', () => {
    const manager = new LevelManager();
    const levels = manager.getLevels();

    expect(levels[0].targetScore).toBeLessThan(levels[1].targetScore);
    expect(levels[1].targetScore).toBeLessThan(levels[2].targetScore);
    expect(levels[0].thermalRate).toBeLessThan(levels[1].thermalRate);
    expect(levels[1].thermalRate).toBeLessThan(levels[2].thermalRate);

    expect(manager.meetsUnlockCondition(1, 50, 1)).toBe(false);
    expect(manager.meetsUnlockCondition(1, 100, 1)).toBe(true);
  });

  it('saves and restores unlocked levels and best scores after reloading', () => {
    const store = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      }
    };

    const session1 = new LevelManager(mockStorage);
    session1.completeLevel(1, 180);
    session1.completeLevel(1, 140); // lower score should not overwrite bestScore

    // Simulate page reload with a new LevelManager instance
    const session2 = new LevelManager(mockStorage);
    expect(session2.isUnlocked(2)).toBe(true);
    expect(session2.getProgress(1).completed).toBe(true);
    expect(session2.getProgress(1).bestScore).toBe(180);
  });
});
