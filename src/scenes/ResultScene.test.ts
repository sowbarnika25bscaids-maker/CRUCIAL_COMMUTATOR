import { describe, expect, it, vi } from 'vitest';
import { InputManager } from '../core/InputManager.ts';
import { ResultScene } from './ResultScene.ts';

function createMockWindow(): Window {
  return {
    addEventListener: vi.fn(),
    removeEventListener: vi.fn()
  } as unknown as Window;
}

describe('ResultScene win and lose conditions', () => {
  it('shows NEXT LEVEL on victory for levels 1 and 2, but not level 3', () => {
    const input = new InputManager(createMockWindow());

    const win1 = new ResultScene({ mode: 'victory', level: 1, finalScore: 220, mistakes: 0 }, input);
    win1.init();
    expect(win1.hasNextLevelButton()).toBe(true);

    const win3 = new ResultScene({ mode: 'victory', level: 3, finalScore: 450, mistakes: 1 }, input);
    win3.init();
    expect(win3.hasNextLevelButton()).toBe(false);
  });

  it('omits NEXT LEVEL on game over', () => {
    const input = new InputManager(createMockWindow());
    const lose = new ResultScene(
      { mode: 'gameover', level: 2, finalScore: 80, mistakes: 3, reason: 'Time Expired' },
      input
    );
    lose.init();
    expect(lose.hasNextLevelButton()).toBe(false);
  });
});
