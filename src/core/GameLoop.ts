export type UpdateCallback = (dt: number) => void;
export type RenderCallback = () => void;

export class GameLoop {
  private rafId: number | null = null;
  private lastTime = 0;
  private readonly maxDelta = 0.1;

  constructor(
    private readonly onUpdate: UpdateCallback,
    private readonly onRender: RenderCallback
  ) {}

  start(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.lastTime) / 1000, this.maxDelta);
      this.lastTime = now;
      this.onUpdate(dt);
      this.onRender();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
