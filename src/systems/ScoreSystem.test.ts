import { describe, expect, it } from 'vitest';
import { ScoreSystem } from './ScoreSystem.ts';

describe('ScoreSystem timer and scoring', () => {
  it('tracks level-specific countdown timer', () => {
    const timed = new ScoreSystem(60);
    expect(timed.getTimeRemaining()).toBe(60);
    expect(timed.isTimeExpired()).toBe(false);

    timed.updateTimer(65);
    expect(timed.getTimeRemaining()).toBe(0);
    expect(timed.isTimeExpired()).toBe(true);
  });

  it('rewards electrical connections, tracks mistakes, and adds time bonus', () => {
    const scoring = new ScoreSystem(50);
    scoring.addConnectionReward(1.0, 6); // +60
    scoring.addSlagClearBonus(); // +50
    expect(scoring.getScore()).toBe(110);

    scoring.recordMistake(); // -15
    expect(scoring.getMistakes()).toBe(1);
    expect(scoring.getScore()).toBe(95);

    // Final score includes 50 * 2 = 100 time bonus
    expect(scoring.getFinalScore()).toBe(195);
  });
});
