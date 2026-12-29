import { describe, expect, it } from 'vitest';
import { Commutator } from './Commutator.ts';

describe('Commutator core mechanics', () => {
  it('rotates the rotor over time', () => {
    const comm = new Commutator(480, 270, 78, 2.0);
    const initialAngle = comm.getState().angle;

    comm.update(0.5);
    expect(comm.getState().angle).toBeCloseTo(initialAngle + 1.0);
  });

  it('scores on matching polarity contact and heats up on mismatch', () => {
    const comm = new Commutator(480, 270, 78, 0); // stationary for deterministic test
    // At angle=0: right (0 rad) is positive, left (PI rad) is positive
    // Engaging left brush (+) on positive segment = match
    comm.setBrushState(true, false);
    comm.update(1.0);
    expect(comm.getState().lastContact).toBe('match');
    expect(comm.getState().score).toBeGreaterThan(0);

    // Engaging right brush (-) on positive segment = mismatch
    comm.setBrushState(false, true);
    comm.update(1.0);
    expect(comm.getState().lastContact).toBe('mismatch');
    expect(comm.getState().heat).toBeGreaterThan(0);
  });
});
