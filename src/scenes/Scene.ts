export interface Scene {
  init(): void | Promise<void>;
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D): void;
  destroy?(): void;
}
