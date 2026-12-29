import { describe, expect, it } from 'vitest';
import { VfxManager } from './VfxManager.ts';

describe('VfxManager', () => {
  it('enforces a fixed-size particle pool and expires particles over time', () => {
    const vfx = new VfxManager(30);
    expect(vfx.getPoolSize()).toBe(30);

    vfx.spawnExplosion(200, 200);
    vfx.spawnElectricArc(100, 100, 20);
    expect(vfx.getActiveParticleCount()).toBeLessThanOrEqual(30);
    expect(vfx.getActiveParticleCount()).toBeGreaterThan(0);

    vfx.update(2.0);
    expect(vfx.getActiveParticleCount()).toBe(0);
  });
});
