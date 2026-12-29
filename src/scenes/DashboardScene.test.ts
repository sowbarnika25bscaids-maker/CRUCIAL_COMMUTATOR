import { describe, expect, it, vi } from 'vitest';
import { InputManager } from '../core/InputManager.ts';
import { DashboardScene } from './DashboardScene.ts';

function createMockWindow(): Window {
  return {
    addEventListener: vi.fn(),
    removeEventListener: vi.fn()
  } as unknown as Window;
}

describe('DashboardScene navigation', () => {
  it('starts on main panel and switches between sub-panels', () => {
    const input = new InputManager(createMockWindow());
    const scene = new DashboardScene(input);
    scene.init();

    expect(scene.getActivePanel()).toBe('main');

    scene.setPanel('levels');
    expect(scene.getActivePanel()).toBe('levels');

    scene.setPanel('settings');
    expect(scene.getActivePanel()).toBe('settings');

    scene.setPanel('instructions');
    expect(scene.getActivePanel()).toBe('instructions');

    scene.setPanel('credits');
    expect(scene.getActivePanel()).toBe('credits');

    scene.setPanel('main');
    expect(scene.getActivePanel()).toBe('main');
  });

  it('tracks selected level and settings toggles', () => {
    const input = new InputManager(createMockWindow());
    const scene = new DashboardScene(input);
    scene.init();

    expect(scene.getSelectedLevel()).toBe(1);
    scene.selectLevel(3);
    expect(scene.getSelectedLevel()).toBe(3);

    expect(scene.toggleSfx()).toBe(false);
    expect(scene.toggleMusic()).toBe(false);
  });
});
