import type { EdgeDef, LevelConfig, LevelResult, Vec2 } from './types';
import { audio } from './audio';
import { ParticleSystem } from './particles';
import {
  SkyRenderer,
  drawLantern,
  drawStarNode,
  drawThread,
  drawWishPaper,
} from './renderer';
import { computeScore, computeStars } from './storage';

export interface EngineCallbacks {
  onFinish: (result: LevelResult) => void;
  onPauseRequest: () => void;
  onHudUpdate: (hud: HudState) => void;
}

export interface HudState {
  timeLeft: number;
  threadsWoven: number;
  threadsTotal: number;
  wishesCollected: number;
  wishesTotal: number;
  score: number;
}

const CLICK_RADIUS = 34;

interface WishState extends Vec2 {
  collected: boolean;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  life: number;
  maxLife: number;
  color: string;
}

export class GameEngine {
  private ctx: CanvasRenderingContext2D;
  private sky: SkyRenderer;
  private particles = new ParticleSystem();
  private raf = 0;
  private lastTime = 0;
  private time = 0;
  private running = false;
  private paused = false;
  private finished = false;

  private level: LevelConfig;
  private woven: Set<string> = new Set();
  private prewovenKeys: Set<string> = new Set();
  private targets: Set<string> = new Set();
  private starPos: Map<string, Vec2> = new Map();
  private starR: Map<string, number> = new Map();
  private wishes: WishState[] = [];
  private lanterns: Vec2[] = [];
  private spawnAnims: Map<string, number> = new Map();

  private dragFrom: string | null = null;
  private pointer: Vec2 = { x: -100, y: -100 };
  private hoverStar: string | null = null;
  private mistakes = 0;
  private timeLeft = 0;
  private wishesCollected = 0;
  private floating: FloatingText[] = [];
  private lastTickSecond = -1;

  // scaled layout
  private scale = 1;
  private offX = 0;
  private offY = 0;
  private w = 0;
  private h = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    level: LevelConfig,
    private callbacks: EngineCallbacks,
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');
    this.ctx = ctx;
    this.level = level;
    this.sky = new SkyRenderer(canvas.width, canvas.height);
    this.initLevelState();
  }

  private initLevelState() {
    const lv = this.level;
    this.starPos.clear();
    this.starR.clear();
    for (const s of lv.stars) {
      this.starPos.set(s.id, { x: s.x, y: s.y });
      this.starR.set(s.id, s.r);
    }
    this.targets = new Set(lv.solution.map(edgeKey));
    this.prewovenKeys = new Set(lv.prewoven.map(edgeKey));
    this.woven = new Set(this.prewovenKeys);
    this.wishes = lv.wishes.map((w) => ({ ...w, collected: false }));
    this.wishesCollected = 0;
    this.mistakes = 0;
    this.timeLeft = lv.time;
    this.lastTickSecond = -1;
    this.spawnAnims.clear();
    this.floating = [];
    this.particles.clear();
    this.finished = false;
    // lanterns along the bottom
    this.lanterns = [];
    const count = 5 + lv.id;
    for (let i = 0; i < count; i++) {
      this.lanterns.push({
        x: ((i + 0.5) / count) * 1 + (i % 2 ? 0.06 : -0.04),
        y: 0.965 - (i % 3) * 0.004,
      });
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const wCss = rect.width;
    const hCss = rect.height;
    this.canvas.width = Math.round(wCss * dpr);
    this.canvas.height = Math.round(hCss * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = wCss;
    this.h = hCss;
    this.sky.regenerate(wCss, hCss);
    this.updateLayout();
  }

  /** Map normalized level coords (0..1) to canvas pixels, preserving aspect. */
  private updateLayout() {
    const pad = Math.min(this.w, this.h) * 0.02;
    const scale = Math.min(
      (this.w - pad * 2),
      (this.h - pad * 2),
    );
    this.scale = scale / 100;
    const lw = 100 * this.scale;
    const lh = 100 * this.scale;
    this.offX = (this.w - lw) / 2;
    this.offY = (this.h - lh) / 2;
  }

  private toCanvas(p: Vec2): Vec2 {
    return { x: this.offX + p.x * this.scale, y: this.offY + p.y * this.scale };
  }

  private fromCanvas(p: Vec2): Vec2 {
    return {
      x: (p.x - this.offX) / this.scale,
      y: (p.y - this.offY) / this.scale,
    };
  }

  start() {
    this.running = true;
    this.lastTime = performance.now();
    this.emitHud();
    this.loop(this.lastTime);
  }

  setPaused(p: boolean) {
    this.paused = p;
    if (!p) this.lastTime = performance.now();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private loop = (now: number) => {
    if (!this.running) return;
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);
    if (!this.paused && !this.finished) {
      this.time += dt;
      this.timeLeft -= dt;
      this.update(dt);
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.finish(false, 'time-up');
        this.emitHud();
        return;
      }
      const sec = Math.ceil(this.timeLeft);
      if (sec <= 10 && sec !== this.lastTickSecond) {
        this.lastTickSecond = sec;
        audio.sfx('tick');
      }
    }
    this.draw();
    this.raf = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    this.particles.update();
    const dtFrames = dt * 60;
    // spawn anims advance toward 1
    for (const [k, v] of this.spawnAnims) {
      if (v < 1) this.spawnAnims.set(k, Math.min(1, v + dtFrames / 14));
    }
    for (let i = this.floating.length - 1; i >= 0; i--) {
      const f = this.floating[i];
      f.y -= dtFrames * 0.5;
      f.life -= dtFrames;
      if (f.life <= 0) this.floating.splice(i, 1);
    }
  }

  private edgeKey(a: string, b: string) {
    return a < b ? `${a}|${b}` : `${b}|${a}`;
  }

  private pickStar(p: Vec2): string | null {
    let best: string | null = null;
    let bestD = CLICK_RADIUS;
    for (const s of this.level.stars) {
      const c = this.toCanvas(s);
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < Math.max(this.starR.get(s.id)!, CLICK_RADIUS * 0.6) + 12) {
        if (d < bestD) {
          bestD = d;
          best = s.id;
        }
      }
    }
    return best;
  }

  onPointerDown(p: Vec2) {
    if (this.paused || this.finished) return;
    const star = this.pickStar(p);
    if (star) {
      this.dragFrom = star;
      audio.sfx('select');
    }
  }

  onPointerMove(p: Vec2) {
    this.pointer = p;
    if (this.dragFrom) {
      const over = this.pickStar(p);
      this.hoverStar = over && over !== this.dragFrom ? over : null;
    } else {
      this.hoverStar = this.pickStar(p);
    }
  }

  onPointerUp(p: Vec2) {
    if (this.paused || this.finished) return;
    if (!this.dragFrom) return;
    const from = this.dragFrom;
    this.dragFrom = null;
    const to = this.pickStar(p);
    this.hoverStar = null;
    if (!to || to === from) return;

    const key = this.edgeKey(from, to);
    if (this.woven.has(key)) {
      if (this.prewovenKeys.has(key)) {
        this.addFloating(p, 'Fixed by the kami', '#aab4d8');
        audio.sfx('unweave');
        return;
      }
      this.woven.delete(key);
      this.mistakes++;
      audio.sfx('unweave');
      this.emitHud();
      return;
    }
    if (!this.targets.has(key)) {
      this.mistakes++;
      audio.sfx('fail');
      this.addFloating(p, 'Not a sky-thread\u2026', '#ff9a8a');
      const a = this.toCanvas(this.starPos.get(from)!);
      this.particles.spawn(a.x, a.y, {
        count: 10,
        color: '#ff8a7a',
        speed: 2,
        life: 40,
      });
      this.emitHud();
      return;
    }
    // correct thread
    this.woven.add(key);
    this.spawnAnims.set(key, 0);
    audio.sfx('weave');
    const a = this.toCanvas(this.starPos.get(from)!);
    const b = this.toCanvas(this.starPos.get(to)!);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    this.particles.spawn(mx, my, {
      count: 18,
      color: ['#ffe9a8', '#ffd27f', '#fff6d8'],
      speed: 2.6,
      life: 50,
    });
    this.collectWishesAlong(a, b);
    this.emitHud();
    if (this.woven.size === this.targets.size) {
      this.complete();
    }
  }

  private collectWishesAlong(a: Vec2, b: Vec2) {
    for (const w of this.wishes) {
      if (w.collected) continue;
      const c = this.toCanvas(w);
      if (distToSegment(c, a, b) < 26) {
        w.collected = true;
        this.wishesCollected++;
        audio.sfx('wish');
        this.particles.burst(c.x, c.y, ['#fff2c8', '#ffd88a', '#ffffff']);
        this.addFloating(c, '+150', '#ffe9a8');
      }
    }
  }

  private complete() {
    audio.sfx('complete');
    for (const s of this.level.stars) {
      const c = this.toCanvas(s);
      this.particles.burst(c.x, c.y, ['#ffe9a8', '#ffd27f', '#b0c8ff']);
    }
    window.setTimeout(() => this.finish(true, 'complete'), 900);
  }

  private finish(won: boolean, reason: LevelResult['reason']) {
    if (this.finished) return;
    this.finished = true;
    const secondsLeft = Math.max(0, Math.ceil(this.timeLeft));
    const score = won ? computeScore(secondsLeft, this.wishesCollected, this.mistakes) : 0;
    const starsAwarded = won
      ? computeStars(score, this.wishesCollected, this.level.wishes.length, this.level.par)
      : 0;
    this.stop();
    this.callbacks.onFinish({
      levelId: this.level.id,
      won,
      reason,
      score,
      wishesCollected: this.wishesCollected,
      wishesTotal: this.level.wishes.length,
      starsAwarded,
      timeLeft: secondsLeft,
    });
  }

  quit() {
    this.finish(false, 'quit');
  }

  private addFloating(p: Vec2, text: string, color: string) {
    this.floating.push({
      x: p.x,
      y: p.y,
      text,
      life: 70,
      maxLife: 70,
      color,
    });
  }

  private emitHud() {
    this.callbacks.onHudUpdate({
      timeLeft: Math.max(0, Math.ceil(this.timeLeft)),
      threadsWoven: this.woven.size,
      threadsTotal: this.targets.size,
      wishesCollected: this.wishesCollected,
      wishesTotal: this.level.wishes.length,
      score: computeScore(Math.max(0, this.timeLeft), this.wishesCollected, this.mistakes),
    });
  }

  // ---------- drawing ----------

  private draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    this.sky.drawBackground(ctx, this.time, 1 / 60, this.level);

    // ---- threads (target hints, prewoven, woven) ----
    for (const t of this.targets) {
      if (this.woven.has(t)) continue;
      const [aId, bId] = t.split('|');
      drawThread(
        ctx,
        this.toCanvas(this.starPos.get(aId)!),
        this.toCanvas(this.starPos.get(bId)!),
        this.time,
        'target',
      );
    }
    for (const k of this.prewovenKeys) {
      const [aId, bId] = k.split('|');
      drawThread(
        ctx,
        this.toCanvas(this.starPos.get(aId)!),
        this.toCanvas(this.starPos.get(bId)!),
        this.time,
        'fixed',
      );
    }
    for (const k of this.woven) {
      if (this.prewovenKeys.has(k)) continue;
      const [aId, bId] = k.split('|');
      const prog = this.spawnAnims.get(k) ?? 1;
      drawThread(
        ctx,
        this.toCanvas(this.starPos.get(aId)!),
        this.toCanvas(this.starPos.get(bId)!),
        this.time,
        'woven',
        prog,
      );
    }

    // ---- drag preview ----
    if (this.dragFrom) {
      const a = this.toCanvas(this.starPos.get(this.dragFrom)!);
      drawThread(ctx, a, this.pointer, this.time, 'ghost');
    }

    // ---- wish papers ----
    for (const w of this.wishes) {
      const c = this.toCanvas(w);
      const near =
        !w.collected &&
        this.woven.size > 0 &&
        this.nearAnyThread(c);
      drawWishPaper(ctx, c.x, c.y, this.time, w.collected, near);
    }

    // ---- stars ----
    for (const s of this.level.stars) {
      const c = this.toCanvas(s);
      const isActive = this.woven.size > this.prewovenKeys.size;
      const hot = this.hoverStar === s.id || this.dragFrom === s.id;
      drawStarNode(ctx, c.x, c.y, s.r * this.scale / 6 + 4, this.time, isActive, hot);
      // label
      ctx.save();
      ctx.font = `${Math.max(10, Math.round(this.scale * 1.4))}px "Zen Maru Gothic", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(220,228,255,0.85)';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 4;
      const label = s.name.trim();
      ctx.fillText(label, c.x, c.y + s.r * this.scale / 6 + 18);
      ctx.restore();
    }

    this.particles.draw(ctx);

    // ---- floating texts ----
    ctx.save();
    ctx.textAlign = 'center';
    for (const f of this.floating) {
      const t = f.life / f.maxLife;
      ctx.globalAlpha = Math.min(1, t * 1.4);
      ctx.font = `bold ${Math.max(12, Math.round(this.scale * 1.7))}px system-ui, sans-serif`;
      ctx.fillStyle = f.color;
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 6;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();

    // ---- lanterns along the horizon ----
    for (const l of this.lanterns) {
      drawLantern(
        ctx,
        this.offX + l.x * 100 * this.scale,
        this.offY + l.y * 100 * this.scale,
        this.time,
        Math.max(0.7, Math.min(1.15, this.scale / 5)),
      );
    }
  }

  private nearAnyThread(c: Vec2): boolean {
    for (const k of this.woven) {
      const [aId, bId] = k.split('|');
      const a = this.toCanvas(this.starPos.get(aId)!);
      const b = this.toCanvas(this.starPos.get(bId)!);
      if (distToSegment(c, a, b) < 26) return true;
    }
    return false;
  }
}

function edgeKey(e: EdgeDef) {
  return e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
}

function distToSegment(p: Vec2, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}
