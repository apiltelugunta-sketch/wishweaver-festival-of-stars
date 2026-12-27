import type { LevelConfig, Vec2 } from './types';

const BACK_STARS = 130;
const BACK_STAR_MAX = 1.6;

interface BackStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  drift: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export class SkyRenderer {
  private backStars: BackStar[] = [];
  private shooting: ShootingStar[] = [];
  private nextShoot = 6;

  constructor(private w: number, private h: number) {
    this.regenerate(w, h);
  }

  regenerate(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.backStars = Array.from({ length: BACK_STARS }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.92,
      r: 0.4 + Math.random() * BACK_STAR_MAX,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.2,
      drift: 0.02 + Math.random() * 0.06,
    }));
  }

  private drawMilkyWay(ctx: CanvasRenderingContext2D, time: number) {
    const { w, h } = this;
    const band = ctx.createLinearGradient(0, h * 0.1, w, h * 0.9);
    band.addColorStop(0, 'rgba(120,140,220,0)');
    band.addColorStop(0.35, 'rgba(130,150,230,0.10)');
    band.addColorStop(0.5, 'rgba(180,190,255,0.14)');
    band.addColorStop(0.65, 'rgba(130,150,230,0.10)');
    band.addColorStop(1, 'rgba(120,140,220,0)');
    ctx.save();
    ctx.translate(Math.sin(time * 0.05) * 8, 0);
    ctx.fillStyle = band;
    ctx.fillRect(-20, 0, w + 40, h);
    // dense faint star dust along the band
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 220; i++) {
      const t = i / 220;
      const px = t * w;
      const py =
        h * 0.5 +
        Math.sin(t * 6.2 + 1.4) * h * 0.22 +
        (Math.random() - 0.5) * h * 0.18;
      const a = 0.05 + Math.random() * 0.08;
      ctx.fillStyle = `rgba(210,220,255,${a})`;
      ctx.fillRect(px, py, 1.4, 1.4);
    }
    ctx.restore();
  }

  private updateShooting(dt: number) {
    this.nextShoot -= dt;
    if (this.nextShoot <= 0) {
      this.nextShoot = 7 + Math.random() * 10;
      const fromLeft = Math.random() < 0.5;
      this.shooting.push({
        x: fromLeft ? -30 : this.w + 30,
        y: 30 + Math.random() * this.h * 0.35,
        vx: (fromLeft ? 1 : -1) * (7 + Math.random() * 5),
        vy: 2 + Math.random() * 1.5,
        life: 80,
        maxLife: 80,
      });
    }
    for (let i = this.shooting.length - 1; i >= 0; i--) {
      const s = this.shooting[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.shooting.splice(i, 1);
    }
  }

  drawBackground(
    ctx: CanvasRenderingContext2D,
    time: number,
    dt: number,
    level: LevelConfig,
  ) {
    const { w, h } = this;
    // night gradient — deep indigo sky falling to warm festival horizon
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#050816');
    sky.addColorStop(0.45, '#0a1030');
    sky.addColorStop(0.78, '#18234e');
    sky.addColorStop(1, '#2c2a4e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    this.drawMilkyWay(ctx, time);
    this.updateShooting(dt);

    // background stars twinkle
    for (const s of this.backStars) {
      s.y += s.drift * dt * 0.1;
      if (s.y > h) s.y = 0;
      const tw = 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
      ctx.fillStyle = `rgba(215,225,255,${0.35 + tw * 0.5})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * (0.7 + tw * 0.4), 0, Math.PI * 2);
      ctx.fill();
      if (s.r > 1.3) {
        ctx.strokeStyle = `rgba(190,205,255,${0.18 * tw})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s.x - s.r * 2.4, s.y);
        ctx.lineTo(s.x + s.r * 2.4, s.y);
        ctx.moveTo(s.x, s.y - s.r * 2.4);
        ctx.lineTo(s.x, s.y + s.r * 2.4);
        ctx.stroke();
      }
    }

    // shooting stars
    for (const s of this.shooting) {
      const t = s.life / s.maxLife;
      const grad = ctx.createLinearGradient(
        s.x,
        s.y,
        s.x - s.vx * 6,
        s.y - s.vy * 6,
      );
      grad.addColorStop(0, `rgba(255,250,220,${0.9 * t})`);
      grad.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 6, s.y - s.vy * 6);
      ctx.stroke();
    }

    this.drawSkyRiver(ctx, time);
    this.drawHorizon(ctx, level, time);
  }

  private drawSkyRiver(ctx: CanvasRenderingContext2D, time: number) {
    const { w, h } = this;
    ctx.save();
    ctx.globalAlpha = 0.5;
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      const baseY = h * (0.62 + layer * 0.05);
      const amp = 14 + layer * 8;
      ctx.moveTo(-10, baseY);
      for (let x = -10; x <= w + 10; x += 24) {
        const y =
          baseY +
          Math.sin(x * 0.008 + time * (0.6 + layer * 0.25) + layer * 2) * amp;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${120 + layer * 20},${150 + layer * 15},255,${0.10 - layer * 0.025})`;
      ctx.lineWidth = 26 - layer * 6;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawHorizon(
    ctx: CanvasRenderingContext2D,
    level: LevelConfig,
    time: number,
  ) {
    const { w, h } = this;
    const baseY = h * 0.9;
    // distant mountains
    ctx.save();
    for (let layer = 0; layer < 2; layer++) {
      ctx.beginPath();
      ctx.moveTo(0, baseY);
      const step = 60 + layer * 30;
      const seed = level.id * 7 + layer * 13;
      for (let x = 0, i = 0; x <= w + step; x += step, i++) {
        const noise =
          Math.sin(i * 1.7 + seed) * 0.5 + Math.sin(i * 0.8 + seed * 0.5) * 0.5;
        const peak = baseY - (30 + layer * 18) - Math.abs(noise) * (60 - layer * 20);
        ctx.lineTo(x, peak);
      }
      ctx.lineTo(w, baseY);
      ctx.closePath();
      ctx.fillStyle = layer === 0 ? '#141b3c' : '#0d1330';
      ctx.fill();
    }
    ctx.restore();

    // festival town silhouette with warm windows
    ctx.save();
    const rnd = mulberry(level.id * 999 + 17);
    const houses: { x: number; w: number; h: number }[] = [];
    let hx = -10;
    while (hx < w) {
      const bw = 26 + rnd() * 40;
      houses.push({ x: hx, w: bw, h: 18 + rnd() * 34 });
      hx += bw + 4 + rnd() * 14;
    }
    for (const hs of houses) {
      ctx.fillStyle = '#0a0e26';
      ctx.fillRect(hs.x, baseY - hs.h, hs.w, hs.h);
      // roof
      ctx.beginPath();
      ctx.moveTo(hs.x - 3, baseY - hs.h);
      ctx.lineTo(hs.x + hs.w / 2, baseY - hs.h - 7 - rnd() * 8);
      ctx.lineTo(hs.x + hs.w + 3, baseY - hs.h);
      ctx.closePath();
      ctx.fillStyle = '#070a1e';
      ctx.fill();
      // windows
      const lit = rnd();
      if (lit > 0.35) {
        const wx = hs.x + hs.w * 0.3;
        const wy = baseY - hs.h * 0.55;
        const flick = 0.7 + 0.3 * Math.sin(time * 2 + hs.x);
        ctx.fillStyle = `rgba(255,190,110,${0.55 * flick})`;
        ctx.fillRect(wx, wy, Math.max(3, hs.w * 0.16), Math.max(3, hs.h * 0.2));
      }
    }
    ctx.restore();

    // river reflection strip
    const river = ctx.createLinearGradient(0, baseY, 0, h);
    river.addColorStop(0, 'rgba(50,70,140,0.55)');
    river.addColorStop(1, 'rgba(20,30,70,0.9)');
    ctx.fillStyle = river;
    ctx.fillRect(0, baseY, w, h - baseY);

    // shimmering reflections
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) {
      const rx = (i / 40) * w + Math.sin(time * 1.2 + i) * 6;
      const ry = baseY + 6 + Math.random() * (h - baseY - 10);
      const a = 0.05 + Math.random() * 0.1;
      ctx.fillStyle = `rgba(150,180,255,${a})`;
      ctx.fillRect(rx, ry, 8 + Math.random() * 14, 1.2);
    }
    ctx.restore();

    // torii gate silhouette on one side
    ctx.save();
    const tx = level.id % 2 === 0 ? w * 0.14 : w * 0.86;
    const ts = Math.min(w, h) * 0.045;
    ctx.strokeStyle = '#1a1030';
    ctx.fillStyle = '#1a1030';
    ctx.lineWidth = ts * 0.22;
    const ty = baseY - ts * 1.6;
    ctx.beginPath();
    ctx.moveTo(tx - ts, ty);
    ctx.lineTo(tx + ts, ty);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tx - ts * 1.25, ty - ts * 0.3);
    ctx.lineTo(tx + ts * 1.25, ty - ts * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tx - ts * 0.75, ty);
    ctx.lineTo(tx - ts * 0.75, baseY);
    ctx.moveTo(tx + ts * 0.75, ty);
    ctx.lineTo(tx + ts * 0.75, baseY);
    ctx.stroke();
    ctx.restore();
  }
}

function mulberry(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draw a glowing star node. */
export function drawStarNode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  time: number,
  active: boolean,
  hot: boolean,
  dim = false,
) {
  ctx.save();
  const pulse = 1 + Math.sin(time * 2.2 + x * 0.05) * 0.08;
  const core = r * 0.42 * pulse;

  if (!dim) {
    // outer glow
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4 * pulse);
    glow.addColorStop(0, active ? 'rgba(255,236,170,0.5)' : 'rgba(150,180,255,0.35)');
    glow.addColorStop(0.5, active ? 'rgba(255,220,130,0.16)' : 'rgba(120,150,240,0.12)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.4 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // four-point sparkle
  if (!dim) {
    const len = r * (hot ? 2.6 : 1.9) * pulse;
    ctx.strokeStyle = hot
      ? 'rgba(255,250,220,0.95)'
      : 'rgba(210,225,255,0.75)';
    ctx.lineWidth = hot ? 2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(x - len, y);
    ctx.lineTo(x + len, y);
    ctx.moveTo(x, y - len);
    ctx.lineTo(x, y + len);
    ctx.stroke();
    const diag = len * 0.35;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(x - diag, y - diag);
    ctx.lineTo(x + diag, y + diag);
    ctx.moveTo(x + diag, y - diag);
    ctx.lineTo(x - diag, y + diag);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // core
  const coreGrad = ctx.createRadialGradient(x - core * 0.3, y - core * 0.3, 0, x, y, core);
  coreGrad.addColorStop(0, '#ffffff');
  coreGrad.addColorStop(
    0.6,
    dim ? '#8fa3d9' : active ? '#ffe9a0' : '#cfd8ff',
  );
  coreGrad.addColorStop(1, dim ? '#5a6ca0' : active ? '#f5c76a' : '#93a3dd');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(x, y, core, 0, Math.PI * 2);
  ctx.fill();

  if (hot) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, core + 5 + Math.sin(time * 6) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw a thread line between two points. */
export function drawThread(
  ctx: CanvasRenderingContext2D,
  a: Vec2,
  b: Vec2,
  time: number,
  style: 'fixed' | 'woven' | 'ghost' | 'target',
  progress = 1,
) {
  ctx.save();
  if (style === 'target') {
    ctx.setLineDash([3, 9]);
    ctx.lineDashOffset = -time * 14;
    ctx.strokeStyle = 'rgba(140,160,220,0.28)';
    ctx.lineWidth = 1.5;
  } else if (style === 'ghost') {
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(255,225,150,0.75)';
    ctx.lineWidth = 2.5;
  } else {
    ctx.setLineDash([]);
    const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    if (style === 'fixed') {
      grad.addColorStop(0, 'rgba(150,190,255,0.9)');
      grad.addColorStop(1, 'rgba(190,160,255,0.9)');
    } else {
      grad.addColorStop(0, 'rgba(255,220,140,0.95)');
      grad.addColorStop(1, 'rgba(255,170,120,0.95)');
    }
    ctx.strokeStyle = grad;
    ctx.lineWidth = style === 'woven' ? 3 : 2.5;
    ctx.shadowColor = style === 'woven' ? 'rgba(255,210,120,0.8)' : 'rgba(140,170,255,0.6)';
    ctx.shadowBlur = 10;
  }

  // slight catenary sag for organic feel
  ctx.beginPath();
  const steps = 14;
  for (let i = 0; i <= steps * progress; i++) {
    const t = i / steps;
    const px = a.x + (b.x - a.x) * t;
    const py = a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * 3;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

/** Draw a wish paper (tanzaku). */
export function drawWishPaper(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  collected: boolean,
  near: boolean,
) {
  if (collected) return;
  ctx.save();
  const bob = Math.sin(time * 1.6 + x * 0.1) * 4;
  const sway = Math.sin(time * 1.1 + x * 0.07) * 0.12;
  ctx.translate(x, y + bob);
  ctx.rotate(sway);

  // soft glow when near
  if (near) {
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 34);
    glow.addColorStop(0, 'rgba(255,240,200,0.35)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  const w = 14;
  const h = 22;
  // string
  ctx.strokeStyle = 'rgba(220,220,240,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -h / 2 - 8 + -bob);
  ctx.lineTo(0, -h / 2);
  ctx.stroke();
  // paper
  ctx.fillStyle = near ? '#fff8e6' : '#f4ead0';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#e8b84b';
  ctx.fillRect(-w / 2, -h / 2, w, 3.4);
  // writing lines
  ctx.strokeStyle = 'rgba(120,90,60,0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 3, -h / 2 + 8 + i * 5);
    ctx.lineTo(w / 2 - 3, -h / 2 + 8 + i * 5);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw a paper lantern. */
export function drawLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  scale = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(time * 1.3 + x * 0.05) * 0.08;
  ctx.rotate(sway);
  ctx.scale(scale, scale);
  const glow = ctx.createRadialGradient(0, 2, 0, 0, 2, 40);
  glow.addColorStop(0, 'rgba(255,170,90,0.4)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 2, 40, 0, Math.PI * 2);
  ctx.fill();

  // string
  ctx.strokeStyle = 'rgba(230,230,240,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(0, -14);
  ctx.stroke();
  // body
  const body = ctx.createLinearGradient(-10, 0, 10, 0);
  body.addColorStop(0, '#d95f2b');
  body.addColorStop(0.5, '#ffb054');
  body.addColorStop(1, '#d95f2b');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // ribs
  ctx.strokeStyle = 'rgba(140,50,20,0.5)';
  ctx.lineWidth = 0.8;
  for (const rx of [-6, -2, 2, 6]) {
    ctx.beginPath();
    ctx.ellipse(rx * 0.7, 0, 2.2, 12.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // caps
  ctx.fillStyle = '#3d2b1f';
  ctx.fillRect(-5, -15.5, 10, 3);
  ctx.fillRect(-5, 12.5, 10, 3);
  // tassel
  ctx.strokeStyle = '#ffd27f';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 15.5);
  ctx.lineTo(Math.sin(time * 2 + x) * 2, 21);
  ctx.stroke();
  ctx.restore();
}
