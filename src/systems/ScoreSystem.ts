export class ScoreSystem {
  private score = 0;
  private mistakes = 0;
  constructor(private timeRemaining: number | null = null) {}

  getScore(): number {
    return Math.floor(this.score);
  }

  getMistakes(): number {
    return this.mistakes;
  }

  getTimeRemaining(): number | null {
    return this.timeRemaining;
  }

  isTimeExpired(): boolean {
    return this.timeRemaining !== null && this.timeRemaining <= 0;
  }

  updateTimer(dt: number): void {
    if (this.timeRemaining !== null) {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    }
  }

  addConnectionReward(dt: number, currentAmps: number): void {
    if (currentAmps <= 0) return;
    this.score += 10 * currentAmps * dt;
  }

  addSlagClearBonus(): void {
    this.score += 50;
  }

  recordMistake(): void {
    this.mistakes += 1;
    this.score = Math.max(0, this.score - 15);
  }

  getFinalScore(): number {
    const timeBonus = this.timeRemaining !== null ? Math.floor(this.timeRemaining * 2) : 0;
    return Math.floor(this.score) + timeBonus;
  }
}
