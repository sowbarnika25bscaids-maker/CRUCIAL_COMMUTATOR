import { describe, expect, it } from 'vitest';
import { MirrorPanel, MirrorSystem } from './MirrorSystem.ts';

describe('MirrorSystem reflection mechanics', () => {
  it('rotates mirror panels by 45 degrees', () => {
    const mirror = new MirrorPanel(200, 200, 45);
    expect(mirror.angleDeg).toBe(45);

    mirror.rotate();
    expect(mirror.angleDeg).toBe(90);

    mirror.rotate();
    expect(mirror.angleDeg).toBe(135);
  });

  it('accurately reflects a horizontal beam 90 degrees off a 45-degree mirror', () => {
    const mirror = new MirrorPanel(300, 200, 45, 80);
    const system = new MirrorSystem([mirror]);

    const segments = system.traceBeam(100, 200, 1, 0, 4, 500);
    expect(segments).toHaveLength(2);

    // First segment hits mirror at (300, 200)
    expect(segments[0].x2).toBeCloseTo(300);
    expect(segments[0].y2).toBeCloseTo(200);

    // Reflected segment goes straight down (+y)
    expect(segments[1].x2).toBeCloseTo(300);
    expect(segments[1].y2).toBeCloseTo(700);
  });
});
