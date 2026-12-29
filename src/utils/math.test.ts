import { describe, expect, it } from 'vitest';
import { clamp, lerp } from './math.ts';

describe('math utilities', () => {
  it('clamps values within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });

  it('linearly interpolates between start and end', () => {
    expect(lerp(0, 100, 0.25)).toBe(25);
    expect(lerp(10, 20, 0.5)).toBe(15);
  });
});
