interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export class MoltenBackground {
  private embers: Ember[] = [];
  private elapsed = 0;

  constructor(
    private readonly width: number,
    private readonly height: number,
    emberCount = 45
  ) {
    for (let i = 0; i < emberCount; i++) {
      this.embers.push(this.spawnEmber(true));
    }
  }

  private spawnEmber(randomY = false): Ember {
    const maxLife = 2.5 + Math.random() * 3.5;
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : this.height + 10,
      vx: (Math.random() - 0.5) * 24,
      vy: -(25 + Math.random() * 55),
      size: 1.5 + Math.random() * 3,
      alpha: 0.4 + Math.random() * 0.6,
      life: randomY ? Math.random() * maxLife : 0,
      maxLife
    };
  }

  update(dt: number): void {
    this.elapsed += dt;
    for (let i = 0; i < this.embers.length; i++) {
      const e = this.embers[i];
      e.life += dt;
      e.x += e.vx * dt + Math.sin(this.elapsed * 2 + i) * 6 * dt;
      e.y += e.vy * dt;
      if (e.life >= e.maxLife || e.y < -12) {
        this.embers[i] = this.spawnEmber(false);
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { width, height } = this;

    // Deep forged-steel base
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#0a0c10');
    bgGrad.addColorStop(0.6, '#12151c');
    bgGrad.addColorStop(1, '#1f110b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle industrial steel plate grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    const gridSize = 48;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Molten furnace glow from bottom
    const pulse = 0.85 + 0.15 * Math.sin(this.elapsed * 2.2);
    const furnaceGrad = ctx.createRadialGradient(
      width / 2,
      height * 1.05,
      20,
      width / 2,
      height * 0.95,
      width * 0.65
    );
    furnaceGrad.addColorStop(0, `rgba(255, 110, 20, ${(0.35 * pulse).toFixed(3)})`);
    furnaceGrad.addColorStop(0.45, `rgba(200, 55, 10, ${(0.16 * pulse).toFixed(3)})`);
    furnaceGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = furnaceGrad;
    ctx.fillRect(0, 0, width, height);

    // Rising glowing embers
    for (const e of this.embers) {
      const fade = 1 - e.life / e.maxLife;
      const a = e.alpha * fade;
      ctx.fillStyle = `rgba(255, ${Math.floor(140 + 90 * fade)}, 40, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
