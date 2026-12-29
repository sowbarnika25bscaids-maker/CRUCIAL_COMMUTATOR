import { describe, expect, it } from 'vitest';
import { ElectricitySystem } from './ElectricitySystem.ts';

describe('ElectricitySystem DC simulation', () => {
  it('calculates direct current using Ohm law (I = V / R)', () => {
    const elec = new ElectricitySystem(24, 4);
    expect(elec.getCurrent(true)).toBe(6);
    expect(elec.getCurrent(false)).toBe(0);
  });

  it('tracks stability and detects circuit interruptions', () => {
    const elec = new ElectricitySystem(24, 4);

    elec.update(1.0, false, true);
    const interruptedState = elec.getState(false);
    expect(interruptedState.interrupted).toBe(true);
    expect(interruptedState.stability).toBeLessThan(100);
    expect(interruptedState.current).toBe(0);

    elec.update(1.0, true, false);
    const activeState = elec.getState(true);
    expect(activeState.interrupted).toBe(false);
    expect(activeState.current).toBe(6);
    expect(activeState.energyDelivered).toBeGreaterThan(0);
  });
});
