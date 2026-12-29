import { describe, expect, it } from 'vitest';
import { SlagObstacle, SlagSystem } from './SlagSystem.ts';

describe('SlagSystem obstacle behaviour', () => {
  it('detects collision with a beam segment', () => {
    const obs = new SlagObstacle(200, 200, 24);
    expect(obs.intersectsSegment({ x1: 100, y1: 200, x2: 300, y2: 200 })).toBe(true);
    expect(obs.intersectsSegment({ x1: 100, y1: 100, x2: 300, y2: 100 })).toBe(false);
  });

  it('heats up when hit by beam, cools when unheated, and clears at 100%', () => {
    const obs = new SlagObstacle(200, 200, 24);
    const system = new SlagSystem([obs]);
    const hitBeam = [{ x1: 100, y1: 200, x2: 300, y2: 200 }];

    system.update(1.0, hitBeam);
    expect(obs.temperature).toBeCloseTo(45);
    expect(obs.active).toBe(true);

    // Unheated cools down
    system.update(1.0, []);
    expect(obs.temperature).toBeCloseTo(37);

    // Heat until cleared
    system.update(2.0, hitBeam);
    expect(obs.active).toBe(false);
    expect(system.getClearedCount()).toBe(1);
    expect(system.getActiveCount()).toBe(0);
  });
});
