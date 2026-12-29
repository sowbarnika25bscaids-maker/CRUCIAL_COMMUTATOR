export interface ViewportFit {
  width: number;
  height: number;
  scale: number;
}

export class ViewportManager {
  constructor(
    public readonly logicalWidth = 960,
    public readonly logicalHeight = 540
  ) {}

  computeFit(containerWidth: number, containerHeight: number): ViewportFit {
    const scaleX = containerWidth / this.logicalWidth;
    const scaleY = containerHeight / this.logicalHeight;
    const scale = Math.max(0.1, Math.min(scaleX, scaleY));
    return {
      width: Math.floor(this.logicalWidth * scale),
      height: Math.floor(this.logicalHeight * scale),
      scale
    };
  }

  applyToCanvas(canvas: HTMLCanvasElement, containerWidth: number, containerHeight: number): ViewportFit {
    const fit = this.computeFit(containerWidth, containerHeight);
    canvas.style.width = `${fit.width}px`;
    canvas.style.height = `${fit.height}px`;
    return fit;
  }
}
