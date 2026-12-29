import type { PointerState } from '../core/InputManager.ts';

export interface BeamSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export class MirrorPanel {
  constructor(
    public readonly x: number,
    public readonly y: number,
    public angleDeg = 45,
    public readonly length = 64
  ) {}

  rotate(): void {
    this.angleDeg = (this.angleDeg + 45) % 360;
  }

  getEndpoints(): { x1: number; y1: number; x2: number; y2: number } {
    const rad = (this.angleDeg * Math.PI) / 180;
    const half = this.length / 2;
    const dx = Math.cos(rad) * half;
    const dy = Math.sin(rad) * half;
    return {
      x1: this.x - dx,
      y1: this.y - dy,
      x2: this.x + dx,
      y2: this.y + dy
    };
  }

  getNormal(): { nx: number; ny: number } {
    const rad = (this.angleDeg * Math.PI) / 180;
    return {
      nx: -Math.sin(rad),
      ny: Math.cos(rad)
    };
  }

  contains(px: number, py: number, hitRadius = 26): boolean {
    const dx = px - this.x;
    const dy = py - this.y;
    return dx * dx + dy * dy <= hitRadius * hitRadius;
  }

  render(ctx: CanvasRenderingContext2D, hovered = false): void {
    const { x1, y1, x2, y2 } = this.getEndpoints();

    ctx.save();
    ctx.strokeStyle = hovered ? '#ffd166' : '#8b949e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Reflective inner edge
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Center pivot
    ctx.fillStyle = hovered ? '#ff9e3d' : '#2b3240';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class MirrorSystem {
  public readonly mirrors: MirrorPanel[] = [];

  constructor(initialMirrors: MirrorPanel[] = []) {
    this.mirrors = initialMirrors;
  }

  update(pointer: PointerState): void {
    if (!pointer.clicked) return;
    for (const mirror of this.mirrors) {
      if (mirror.contains(pointer.x, pointer.y)) {
        mirror.rotate();
        break;
      }
    }
  }

  traceBeam(
    startX: number,
    startY: number,
    dirX: number,
    dirY: number,
    maxBounces = 6,
    maxDist = 1200
  ): BeamSegment[] {
    const segments: BeamSegment[] = [];
    let ox = startX;
    let oy = startY;
    const len = Math.hypot(dirX, dirY) || 1;
    let dx = dirX / len;
    let dy = dirY / len;
    let lastMirror: MirrorPanel | null = null;

    for (let bounce = 0; bounce < maxBounces; bounce++) {
      let closestT = maxDist;
      let hitMirror: MirrorPanel | null = null;

      for (const mirror of this.mirrors) {
        if (mirror === lastMirror) continue;
        const { x1, y1, x2, y2 } = mirror.getEndpoints();
        const t = this.intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2);
        if (t !== null && t > 0.001 && t < closestT) {
          closestT = t;
          hitMirror = mirror;
        }
      }

      const hx = ox + dx * closestT;
      const hy = oy + dy * closestT;
      segments.push({ x1: ox, y1: oy, x2: hx, y2: hy });

      if (!hitMirror) break;

      const { nx, ny } = hitMirror.getNormal();
      const dot = dx * nx + dy * ny;
      dx = dx - 2 * dot * nx;
      dy = dy - 2 * dot * ny;
      ox = hx;
      oy = hy;
      lastMirror = hitMirror;
    }

    return segments;
  }

  private intersectRaySegment(
    ox: number,
    oy: number,
    dx: number,
    dy: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): number | null {
    const sx = x2 - x1;
    const sy = y2 - y1;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-6) return null;

    const qpx = x1 - ox;
    const qpy = y1 - oy;
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * dy - qpy * dx) / denom;

    if (t >= 0 && u >= 0 && u <= 1) {
      return t;
    }
    return null;
  }

  render(ctx: CanvasRenderingContext2D, pointer: PointerState, segments: BeamSegment[]): void {
    // Visible energy pathways
    ctx.save();
    ctx.shadowColor = 'rgba(56, 189, 248, 0.85)';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    for (const seg of segments) {
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }
    ctx.restore();

    for (const mirror of this.mirrors) {
      mirror.render(ctx, mirror.contains(pointer.x, pointer.y));
    }
  }
}
