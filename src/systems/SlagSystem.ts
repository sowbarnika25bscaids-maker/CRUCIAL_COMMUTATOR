import type { BeamSegment } from './MirrorSystem.ts';

export class SlagObstacle {
  public temperature = 0;
  public active = true;

  constructor(
    public readonly x: number,
    public readonly y: number,
    public readonly radius = 24
  ) {}

  intersectsSegment(seg: BeamSegment): boolean {
    if (!this.active) return false;
    const dx = seg.x2 - seg.x1;
    const dy = seg.y2 - seg.y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) {
      return Math.hypot(this.x - seg.x1, this.y - seg.y1) <= this.radius;
    }

    const t = Math.max(
      0,
      Math.min(1, ((this.x - seg.x1) * dx + (this.y - seg.y1) * dy) / lenSq)
    );
    const closestX = seg.x1 + t * dx;
    const closestY = seg.y1 + t * dy;
    return Math.hypot(this.x - closestX, this.y - closestY) <= this.radius;
  }

  update(dt: number, isHeated: boolean): boolean {
    if (!this.active) return false;

    if (isHeated) {
      this.temperature = Math.min(100, this.temperature + 45 * dt);
      if (this.temperature >= 100) {
        this.active = false;
        return true; // cleared this frame
      }
    } else {
      this.temperature = Math.max(0, this.temperature - 8 * dt);
    }
    return false;
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;

    const heatRatio = this.temperature / 100;
    ctx.save();
    ctx.translate(this.x, this.y);

    // Outer cooled slag crust
    ctx.fillStyle = '#2b2d34';
    ctx.strokeStyle = `rgba(255, 130, 30, ${(0.25 + 0.75 * heatRatio).toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner heating molten core
    if (heatRatio > 0.02) {
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, this.radius * 0.85);
      glow.addColorStop(0, `rgba(255, 220, 100, ${heatRatio.toFixed(2)})`);
      glow.addColorStop(1, `rgba(255, 80, 0, ${(heatRatio * 0.6).toFixed(2)})`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

export class SlagSystem {
  public readonly obstacles: SlagObstacle[];
  private clearedCount = 0;

  constructor(obstacles: SlagObstacle[] = []) {
    this.obstacles = obstacles;
  }

  getClearedCount(): number {
    return this.clearedCount;
  }

  getActiveCount(): number {
    return this.obstacles.filter((o) => o.active).length;
  }

  update(dt: number, segments: BeamSegment[]): void {
    for (const obs of this.obstacles) {
      if (!obs.active) continue;
      const isHeated = segments.some((seg) => obs.intersectsSegment(seg));
      if (obs.update(dt, isHeated)) {
        this.clearedCount += 1;
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    for (const obs of this.obstacles) {
      obs.render(ctx);
    }
  }
}
