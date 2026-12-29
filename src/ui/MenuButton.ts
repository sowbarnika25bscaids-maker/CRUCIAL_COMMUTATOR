import type { PointerState } from '../core/InputManager.ts';

export class MenuButton {
  private hoverProgress = 0;

  constructor(
    public readonly label: string,
    public readonly x: number,
    public readonly y: number,
    public readonly width: number,
    public readonly height: number,
    public readonly onClick: () => void,
    public readonly primary = false
  ) {}

  contains(px: number, py: number): boolean {
    return (
      px >= this.x &&
      px <= this.x + this.width &&
      py >= this.y &&
      py <= this.y + this.height
    );
  }

  update(dt: number, pointer: PointerState): void {
    const hovered = this.contains(pointer.x, pointer.y);
    const target = hovered ? 1 : 0;
    this.hoverProgress += (target - this.hoverProgress) * Math.min(1, dt * 12);

    if (hovered && pointer.clicked) {
      this.onClick();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { x, y, width, height, label, primary, hoverProgress } = this;
    const lift = hoverProgress * 2;

    ctx.save();
    ctx.translate(x, y - lift);

    // Glow on hover
    if (hoverProgress > 0.02) {
      ctx.shadowColor = primary
        ? `rgba(255, 140, 30, ${(0.6 * hoverProgress).toFixed(2)})`
        : `rgba(88, 166, 255, ${(0.45 * hoverProgress).toFixed(2)})`;
      ctx.shadowBlur = 16 * hoverProgress;
    }

    // Button background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    if (primary) {
      bgGrad.addColorStop(0, '#d95d16');
      bgGrad.addColorStop(1, '#8c2f00');
    } else {
      bgGrad.addColorStop(0, '#1f2633');
      bgGrad.addColorStop(1, '#141922');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Border
    ctx.shadowBlur = 0;
    ctx.strokeStyle = primary
      ? `rgba(255, 190, 90, ${(0.6 + 0.4 * hoverProgress).toFixed(2)})`
      : `rgba(120, 150, 190, ${(0.35 + 0.55 * hoverProgress).toFixed(2)})`;
    ctx.lineWidth = primary ? 2 : 1.5;
    ctx.strokeRect(0, 0, width, height);

    // Label
    ctx.fillStyle = primary ? '#fff8eb' : '#e6edf3';
    ctx.font = primary
      ? 'bold 16px "Segoe UI", system-ui, sans-serif'
      : '600 14px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, width / 2, height / 2);

    ctx.restore();
  }
}
