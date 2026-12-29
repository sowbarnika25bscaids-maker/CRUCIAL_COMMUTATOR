import { describe, expect, it, vi } from 'vitest';
import { InputManager } from '../core/InputManager.ts';
import { GameScene } from './GameScene.ts';

function createMockWindow(): Window {
  return {
    addEventListener: vi.fn(),
    removeEventListener: vi.fn()
  } as unknown as Window;
}

describe('GameScene pause and navigation', () => {
  it('pauses and resumes cleanly', () => {
    const input = new InputManager(createMockWindow());
    const scene = new GameScene(2, input);
    scene.init();

    expect(scene.isPaused()).toBe(false);
    scene.pause();
    expect(scene.isPaused()).toBe(true);
    scene.resume();
    expect(scene.isPaused()).toBe(false);
    scene.togglePause();
    expect(scene.isPaused()).toBe(true);
  });
});
