import { describe, expect, it } from 'vitest';
import { LoadingScene } from './LoadingScene.ts';

describe('LoadingScene', () => {
  it('starts at 0% progress and not completed', () => {
    const scene = new LoadingScene(2.0);
    scene.init();
    expect(scene.getProgress()).toBe(0);
    expect(scene.isComplete()).toBe(false);
    expect(scene.getStatusText()).toBe('IGNITING FURNACE CORE...');
  });

  it('advances progress and completes at 100%', () => {
    const scene = new LoadingScene(2.0);
    scene.init();

    scene.update(1.0);
    expect(scene.getProgress()).toBeCloseTo(0.5);
    expect(scene.isComplete()).toBe(false);
    expect(scene.getStatusText()).toBe('CALIBRATING COMMUTATOR COILS...');

    scene.update(1.5);
    expect(scene.getProgress()).toBe(1);
    expect(scene.isComplete()).toBe(true);
    expect(scene.getStatusText()).toBe('SYSTEMS ONLINE — READY');
  });
});
