import type { BeamSegment } from './MirrorSystem.ts';

export interface ElectricalState {
  voltage: number;
  resistance: number;
  current: number;
  stability: number;
  interrupted: boolean;
  energyDelivered: number;
}

export class ElectricitySystem {
  private stability = 100;
  private energyDelivered = 0;
  private interrupted = false;
  private flowOffset = 0;

  constructor(
    private readonly voltage = 24,
    private readonly resistance = 4
  ) {}

  getCurrent(circuitClosed: boolean): number {
    if (!circuitClosed || this.resistance <= 0) return 0;
    return this.voltage / this.resistance;
  }

  getState(circuitClosed: boolean): ElectricalState {
    return {
      voltage: this.voltage,
      resistance: this.resistance,
      current: this.getCurrent(circuitClosed),
      stability: Math.round(this.stability),
      interrupted: this.interrupted,
      energyDelivered: Math.floor(this.energyDelivered)
    };
  }

  update(dt: number, circuitClosed: boolean, hasMismatch: boolean): void {
    if (hasMismatch) {
      this.interrupted = true;
      this.stability = Math.max(0, this.stability - 25 * dt);
      return;
    }

    if (circuitClosed) {
      this.interrupted = false;
      const current = this.getCurrent(true);
      this.energyDelivered += this.voltage * current * dt * 0.1;
      this.stability = Math.min(100, this.stability + 10 * dt);
      this.flowOffset = (this.flowOffset + current * 24 * dt) % 32;
    } else {
      this.interrupted = true;
      this.stability = Math.max(0, this.stability - 6 * dt);
    }
  }

  renderFlow(ctx: CanvasRenderingContext2D, segments: BeamSegment[], circuitClosed: boolean): void {
    if (!circuitClosed || this.interrupted) return;

    ctx.save();
    ctx.fillStyle = '#ffd166';
    for (const seg of segments) {
      const dx = seg.x2 - seg.x1;
      const dy = seg.y2 - seg.y1;
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;

      const ux = dx / len;
      const uy = dy / len;
      for (let d = this.flowOffset; d < len; d += 32) {
        ctx.beginPath();
        ctx.arc(seg.x1 + ux * d, seg.y1 + uy * d, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
