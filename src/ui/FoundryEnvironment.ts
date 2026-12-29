interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
}

export interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class FoundryEnvironment {
  private elapsed = 0;
  private particles: SparkParticle[] = [];
  private staticCache: HTMLCanvasElement | null = null;

  public readonly platforms: readonly Platform[] = [
    { x: 110, y: 370, width: 220, height: 18 },
    { x: 380, y: 295, width: 200, height: 18 },
    { x: 630, y: 370, width: 220, height: 18 }
  ];

  constructor(
    private readonly width: number,
    private readonly height: number,
    particleCount = 50,
    private readonly theme: 'foundry' | 'conduction' | 'overdrive' = 'foundry'
  ) {
    for (let i = 0; i < particleCount; i++) {
      this.particles.push(this.createParticle(true));
    }
  }

  private createParticle(randomY = false): SparkParticle {
    const maxLife = 1.8 + Math.random() * 2.4;
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : this.height - 32,
      vx: (Math.random() - 0.5) * 36,
      vy: -(40 + Math.random() * 75),
      size: 1.2 + Math.random() * 2.4,
      life: randomY ? Math.random() * maxLife : 0,
      maxLife
    };
  }

  private recycleParticle(p: SparkParticle): void {
    p.x = Math.random() * this.width;
    p.y = this.height - 32;
    p.vx = (Math.random() - 0.5) * 36;
    p.vy = -(40 + Math.random() * 75);
    p.size = 1.2 + Math.random() * 2.4;
    p.life = 0;
    p.maxLife = 1.8 + Math.random() * 2.4;
  }

  getParticleCount(): number {
    return this.particles.length;
  }

  update(dt: number): void {
    this.elapsed += dt;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife || p.y < -10) {
        this.recycleParticle(p);
      }
    }
  }

  private ensureStaticCache(): HTMLCanvasElement | null {
    if (this.staticCache) return this.staticCache;
    if (typeof document === 'undefined') return null;

    const offscreen = document.createElement('canvas');
    offscreen.width = this.width;
    offscreen.height = this.height;
    const octx = offscreen.getContext('2d');
    if (!octx) return null;

    // Dark industrial wall
    const wallGrad = octx.createLinearGradient(0, 0, 0, this.height);
    wallGrad.addColorStop(0, '#0a0c10');
    wallGrad.addColorStop(0.7, '#141821');
    wallGrad.addColorStop(1, '#261209');
    octx.fillStyle = wallGrad;
    octx.fillRect(0, 0, this.width, this.height);

    // Vertical steel columns
    octx.fillStyle = '#181d26';
    for (const colX of [60, 310, 620, 870]) {
      octx.fillRect(colX, 0, 28, this.height);
      octx.strokeStyle = '#252c38';
      octx.strokeRect(colX, 0, 28, this.height);
    }

    // Overhead I-beam truss
    octx.fillStyle = '#1c222d';
    octx.fillRect(0, 56, this.width, 16);

    this.staticCache = offscreen;
    return this.staticCache;
  }

  render(ctx: CanvasRenderingContext2D): void {
    const cache = this.ensureStaticCache();
    if (cache) {
      ctx.drawImage(cache, 0, 0);
    } else {
      ctx.fillStyle = '#111622';
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Rotating background machinery gears
    this.renderGear(ctx, 180, 190, 48, 10, this.elapsed * 0.5);
    this.renderGear(ctx, 780, 175, 56, 12, -this.elapsed * 0.4);

    // Molten-metal or high-voltage conduction trough at bottom
    const moltenY = this.height - 36;
    const pulse = 0.85 + 0.15 * Math.sin(this.elapsed * 3);
    const moltenGrad = ctx.createLinearGradient(0, moltenY, 0, this.height);
    if (this.theme === 'conduction') {
      moltenGrad.addColorStop(0, `rgba(56, 189, 248, ${pulse.toFixed(2)})`);
      moltenGrad.addColorStop(0.4, '#0284c7');
      moltenGrad.addColorStop(1, '#082f49');
    } else if (this.theme === 'overdrive') {
      moltenGrad.addColorStop(0, `rgba(255, 100, 100, ${pulse.toFixed(2)})`);
      moltenGrad.addColorStop(0.4, '#dc2626');
      moltenGrad.addColorStop(1, '#450a0a');
    } else {
      moltenGrad.addColorStop(0, `rgba(255, 190, 60, ${pulse.toFixed(2)})`);
      moltenGrad.addColorStop(0.4, '#ff6a00');
      moltenGrad.addColorStop(1, '#7a1c00');
    }
    ctx.fillStyle = moltenGrad;
    ctx.fillRect(0, moltenY, this.width, 36);

    // Volumetric furnace glow
    const glow = ctx.createRadialGradient(
      this.width / 2,
      this.height,
      30,
      this.width / 2,
      this.height - 40,
      this.width * 0.6
    );
    glow.addColorStop(0, `rgba(255, 120, 20, ${(0.28 * pulse).toFixed(2)})`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.width, this.height);

    // Platforms with cast shadows and hazard trim
    for (const plat of this.platforms) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(plat.x + 4, plat.y + 6, plat.width, plat.height);

      ctx.fillStyle = '#2b3240';
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

      ctx.fillStyle = '#ff9e3d';
      ctx.fillRect(plat.x, plat.y, plat.width, 3);
    }

    // Pooled spark particles
    for (const p of this.particles) {
      const alpha = 1 - p.life / p.maxLife;
      ctx.fillStyle = `rgba(255, 185, 70, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private renderGear(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    teeth: number,
    angle: number
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = '#1f2530';
    ctx.strokeStyle = '#343d4d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.4) / teeth) * Math.PI * 2;
      const a2 = ((i + 0.6) / teeth) * Math.PI * 2;
      const rIn = radius * 0.82;
      if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      else ctx.lineTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      ctx.lineTo(Math.cos(a1) * radius, Math.sin(a1) * radius);
      ctx.lineTo(Math.cos(a2) * radius, Math.sin(a2) * radius);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
