import { describe, expect, it, vi } from 'vitest';
import type { Scene } from './Scene.ts';
import { SceneManager } from './SceneManager.ts';

function createStubScene(): Scene {
  return {
    init: vi.fn(),
    update: vi.fn(),
    render: vi.fn(),
    destroy: vi.fn()
  };
}

describe('SceneManager transitions', () => {
  it('fades out and back in when switching scenes', async () => {
    const manager = new SceneManager();
    const first = createStubScene();
    const second = createStubScene();

    await manager.switchTo(first);
    expect(manager.isTransitioning()).toBe(false);

    await manager.switchTo(second);
    expect(manager.isTransitioning()).toBe(true);

    // Advance enough to complete fade-out
    manager.update(0.5);
    expect(first.destroy).toHaveBeenCalledTimes(1);
    expect(second.init).toHaveBeenCalledTimes(1);

    // Advance enough to complete fade-in
    manager.update(0.5);
    expect(manager.getFadeAlpha()).toBe(0);
    expect(manager.isTransitioning()).toBe(false);
  });
});
