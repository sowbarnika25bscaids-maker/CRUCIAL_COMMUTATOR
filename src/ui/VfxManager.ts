interface VfxParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface Shockwave {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

export class VfxManager {
  private particles: VfxParticle[] = [];
  private shockwaves: Shockwave[] = [];

  constructor(private readonly maxParticles = 120) {
    for (let i = 0; i < maxParticles; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        gravity: 0,
        size: 2,
        color: '#ffd166',
        life: 0,
        maxLife: 1
      });
    }
    for (let i = 0; i < 8; i++) {
      this.shockwaves.push({
        active: false,
        x: 0,
        y: 0,
        radius: 0,
        maxRadius: 60,
        life: 0,
        maxLife: 0.4
      });
    }
  }

  getActiveParticleCount(): number {
    let count = 0;
    for (const p of this.particles) {
      if (p.active) count++;
    }
    return count;
  }

  getPoolSize(): number {
    return this.maxParticles;
  }

  spawnElectricArc(x: number, y: number, count = 6): void {
    this.spawnBurst(x, y, count, '#38bdf8', 140, 0, 0.35);
  }

  spawnMoltenSplash(x: number, y: number, count = 8): void {
    this.spawnBurst(x, y, count, '#ff8c2a', 110, 180, 0.65);
  }

  spawnExplosion(x: number, y: number): void {
    this.spawnBurst(x, y, 20, '#ffd166', 180, 120, 0.7);
    for (const sw of this.shockwaves) {
      if (!sw.active) {
        sw.active = true;
        sw.x = x;
        sw.y = y;
        sw.radius = 6;
        sw.maxRadius = 72;
        sw.life = 0;
        sw.maxLife = 0.4;
        break;
      }
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    count: number,
    color: string,
    speed: number,
    gravity: number,
    maxLife: number
  ): void {
    let spawned = 0;
    for (const p of this.particles) {
      if (p.active) continue;
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.4 + Math.random() * 0.6) * speed;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * mag;
      p.vy = Math.sin(angle) * mag;
      p.gravity = gravity;
      p.size = 1.5 + Math.random() * 2.5;
      p.color = color;
      p.life = 0;
      p.maxLife = maxLife * (0.7 + Math.random() * 0.5);
      spawned++;
      if (spawned >= count) break;
    }
  }

  update(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (const sw of this.shockwaves) {
      if (!sw.active) continue;
      sw.life += dt;
      if (sw.life >= sw.maxLife) {
        sw.active = false;
        continue;
      }
      sw.radius = 6 + (sw.maxRadius - 6) * (sw.life / sw.maxLife);
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const sw of this.shockwaves) {
      if (!sw.active) continue;
      const alpha = 1 - sw.life / sw.maxLife;
      ctx.strokeStyle = `rgba(255, 190, 90, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const p of this.particles) {
      if (!p.active) continue;
      ctx.globalAlpha = 1 - p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
