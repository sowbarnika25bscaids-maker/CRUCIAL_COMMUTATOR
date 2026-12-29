import { describe, expect, it, vi } from 'vitest';
import { GameHud } from './GameHud.ts';

describe('GameHud responsiveness', () => {
  it('positions pause and restart buttons relative to canvas width', () => {
    const hud = new GameHud(vi.fn(), vi.fn(), 960);
    const pos960 = hud.getButtonPositions(960);
    const pos1280 = hud.getButtonPositions(1280);

    expect(pos960.pauseX).toBe(852);
    expect(pos960.restartX).toBe(750);
    expect(pos1280.pauseX).toBe(1172);
    expect(pos1280.restartX).toBe(1070);
  });
});
