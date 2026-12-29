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

  it('configures Level 1 Beginner with 1 mirror and guided hints', () => {
    const input = new InputManager(createMockWindow());
    const level1 = new GameScene(1, input);
    level1.init();

    expect(level1.getMirrorCount()).toBe(1);
    expect(level1.getHintText()).toContain('Mirror Panel');
  });

  it('configures Level 2 Medium with 3 mirrors and no beginner hints', () => {
    const input = new InputManager(createMockWindow());
    const level2 = new GameScene(2, input);
    level2.init();

    expect(level2.getMirrorCount()).toBe(3);
    expect(level2.getHintText()).toBeNull();
  });

  it('configures Level 3 Hard with 4 mirrors', () => {
    const input = new InputManager(createMockWindow());
    const level3 = new GameScene(3, input);
    level3.init();

    expect(level3.getMirrorCount()).toBe(4);
    expect(level3.getHintText()).toBeNull();
  });
});
