export interface PointerState {
  x: number;
  y: number;
  clicked: boolean;
}

export class InputManager {
  private keysDown = new Set<string>();
  private keysPressed = new Set<string>();
  private pointerX = -1;
  private pointerY = -1;
  private pointerClicked = false;
  private lastClickTime = 0;
  private readonly clickCooldownMs = 120;

  constructor(
    private readonly target: Window = window,
    private readonly canvas?: HTMLCanvasElement
  ) {
    this.target.addEventListener('keydown', this.handleKeyDown);
    this.target.addEventListener('keyup', this.handleKeyUp);
    if (this.canvas) {
      this.canvas.addEventListener('mousemove', this.handleMouseMove);
      this.canvas.addEventListener('click', this.handleClick);
    }
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat) return;
    if (!this.keysDown.has(e.code)) {
      this.keysPressed.add(e.code);
    }
    this.keysDown.add(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keysDown.delete(e.code);
  };

  private handleMouseMove = (e: MouseEvent): void => {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    this.pointerX = (e.clientX - rect.left) * scaleX;
    this.pointerY = (e.clientY - rect.top) * scaleY;
  };

  private handleClick = (e: MouseEvent): void => {
    const now = performance.now();
    if (now - this.lastClickTime < this.clickCooldownMs) return;
    this.lastClickTime = now;
    this.handleMouseMove(e);
    this.pointerClicked = true;
  };

  isDown(code: string): boolean {
    return this.keysDown.has(code);
  }

  wasPressed(code: string): boolean {
    return this.keysPressed.has(code);
  }

  anyKeyPressed(): boolean {
    return this.keysPressed.size > 0;
  }

  getPointer(): PointerState {
    return {
      x: this.pointerX,
      y: this.pointerY,
      clicked: this.pointerClicked
    };
  }

  endFrame(): void {
    this.keysPressed.clear();
    this.pointerClicked = false;
  }

  destroy(): void {
    this.target.removeEventListener('keydown', this.handleKeyDown);
    this.target.removeEventListener('keyup', this.handleKeyUp);
    if (this.canvas) {
      this.canvas.removeEventListener('mousemove', this.handleMouseMove);
      this.canvas.removeEventListener('click', this.handleClick);
    }
  }
}
