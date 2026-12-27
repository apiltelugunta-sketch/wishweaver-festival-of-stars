export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
}

export class ParticleSystem {
  private particles: Particle[] = [];

  get count() {
    return this.particles.length;
  }

  spawn(
    x: number,
    y: number,
    opts: {
      count?: number;
      color?: string | string[];
      speed?: number;
      life?: number;
      size?: number;
      gravity?: number;
      spread?: number;
      direction?: number;
    } = {},
  ) {
    const {
      count = 12,
      color = '#ffe9a8',
      speed = 2.4,
      life = 60,
      size = 3,
      gravity = 0.02,
      spread = Math.PI * 2,
      direction = 0,
    } = opts;
    const colors = Array.isArray(color) ? color : [color];
    for (let i = 0; i < count; i++) {
      const angle =
        direction + (Math.random() - 0.5) * spread;
      const v = speed * (0.4 + Math.random() * 0.9);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        life,
        maxLife: life,
        size: size * (0.5 + Math.random()),
        color: colors[Math.floor(Math.random() * colors.length)],
        gravity,
      });
    }
  }

  burst(x: number, y: number, color: string | string[]) {
    this.spawn(x, y, {
      count: 26,
      color,
      speed: 3.4,
      life: 70,
      size: 3.2,
      gravity: 0.05,
    });
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.life--;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      ctx.globalAlpha = Math.max(0, t);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * t + 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  clear() {
    this.particles.length = 0;
  }
}
