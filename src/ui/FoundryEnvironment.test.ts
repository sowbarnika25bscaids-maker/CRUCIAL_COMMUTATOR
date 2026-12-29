import { describe, expect, it } from 'vitest';
import { FoundryEnvironment } from './FoundryEnvironment.ts';

describe('FoundryEnvironment', () => {
  it('maintains a fixed-size particle pool across updates', () => {
    const env = new FoundryEnvironment(960, 540, 40);
    expect(env.getParticleCount()).toBe(40);
    expect(env.platforms).toHaveLength(3);

    for (let i = 0; i < 120; i++) {
      env.update(0.05);
    }
    expect(env.getParticleCount()).toBe(40);
  });
});
