export type Polarity = 'positive' | 'negative';

export interface CommutatorState {
  angle: number;
  score: number;
  heat: number;
  leftBrushEngaged: boolean;
  rightBrushEngaged: boolean;
  lastContact: 'match' | 'mismatch' | 'none';
}

export class Commutator {
  private angle = 0;
  private score = 0;
  private heat = 0;
  private leftBrushEngaged = false;
  private rightBrushEngaged = false;
  private lastContact: 'match' | 'mismatch' | 'none' = 'none';

  constructor(
    public readonly x: number,
    public readonly y: number,
    public readonly radius = 78,
    private readonly angularSpeed = 1.8
  ) {}

  setBrushState(leftEngaged: boolean, rightEngaged: boolean): void {
    this.leftBrushEngaged = leftEngaged;
    this.rightBrushEngaged = rightEngaged;
  }

  getState(): CommutatorState {
    return {
      angle: this.angle,
      score: Math.floor(this.score),
      heat: Math.min(100, Math.max(0, this.heat)),
      leftBrushEngaged: this.leftBrushEngaged,
      rightBrushEngaged: this.rightBrushEngaged,
      lastContact: this.lastContact
    };
  }

  /**
   * Returns the polarity of the rotor segment at a given world angle.
   * 4 segments: [0..PI/2)=positive, [PI/2..PI)=negative, [PI..3PI/2)=positive, [3PI/2..2PI)=negative
   */
  getPolarityAt(worldAngle: number): Polarity {
    const twoPi = Math.PI * 2;
    const rel = (((worldAngle - this.angle) % twoPi) + twoPi) % twoPi;
    const quadrant = Math.floor(rel / (Math.PI / 2)) % 4;
    return quadrant % 2 === 0 ? 'positive' : 'negative';
  }

  update(dt: number, thermalRate = 1.0): void {
    this.angle = (this.angle + this.angularSpeed * thermalRate * dt) % (Math.PI * 2);

    const leftPolarity = this.getPolarityAt(Math.PI); // Left contact at 180 deg
    const rightPolarity = this.getPolarityAt(0); // Right contact at 0 deg

    let matched = false;
    let mismatched = false;

    if (this.leftBrushEngaged) {
      if (leftPolarity === 'positive') matched = true;
      else mismatched = true;
    }

    if (this.rightBrushEngaged) {
      if (rightPolarity === 'negative') matched = true;
      else mismatched = true;
    }

    if (mismatched) {
      this.heat = Math.min(100, this.heat + 28 * thermalRate * dt);
      this.lastContact = 'mismatch';
    } else if (matched) {
      this.score += 35 * dt;
      this.heat = Math.max(0, this.heat - 8 * dt);
      this.lastContact = 'match';
    } else {
      this.heat = Math.max(0, this.heat - 12 * dt);
      this.lastContact = 'none';
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { x, y, radius } = this;

    ctx.save();
    ctx.translate(x, y);

    // Outer stator ring
    ctx.strokeStyle = '#3b4351';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 14, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating 4-segment commutator rotor
    ctx.save();
    ctx.rotate(this.angle);
    for (let i = 0; i < 4; i++) {
      const start = i * (Math.PI / 2) + 0.06;
      const end = (i + 1) * (Math.PI / 2) - 0.06;
      const isPositive = i % 2 === 0;

      ctx.fillStyle = isPositive ? '#ff8c2a' : '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, start, end);
      ctx.closePath();
      ctx.fill();

      // Polarity symbol
      const mid = (start + end) / 2;
      const sx = Math.cos(mid) * (radius * 0.62);
      const sy = Math.sin(mid) * (radius * 0.62);
      ctx.fillStyle = '#0b0e14';
      ctx.font = 'bold 18px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isPositive ? '+' : '−', sx, sy);
    }

    // Center steel hub
    ctx.fillStyle = '#1f2530';
    ctx.strokeStyle = '#8b949e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Left Brush (+ Positive)
    this.renderBrush(ctx, -radius - 26, 0, this.leftBrushEngaged, '#ff8c2a', '+');
    // Right Brush (- Negative)
    this.renderBrush(ctx, radius + 6, 0, this.rightBrushEngaged, '#38bdf8', '−');

    ctx.restore();
  }

  private renderBrush(
    ctx: CanvasRenderingContext2D,
    bx: number,
    by: number,
    engaged: boolean,
    color: string,
    symbol: string
  ): void {
    const offset = engaged ? (bx < 0 ? 12 : -12) : 0;
    ctx.fillStyle = engaged ? color : '#2b3240';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.fillRect(bx + offset, by - 14, 20, 28);
    ctx.strokeRect(bx + offset, by - 14, 20, 28);

    ctx.fillStyle = engaged ? '#0b0e14' : color;
    ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, bx + offset + 10, by);
  }
}
