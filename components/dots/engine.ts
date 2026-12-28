import { FACE, FACE_COLS } from "./face";
import type { ProofId } from "@/lib/proof";

// Draws the home page numbers as dots on one canvas. The same 25,100 dots make every picture:
// for a smaller number, many dots land on the same spot and all but one shrink to nothing,
// so the count on screen is always the real count. No library, no work while nothing moves.

export type Rect = { x: number; y: number; w: number; h: number };
type Dot = [x: number, y: number, r: number];

export const TOTAL = FACE.length;
const ROWS = Math.ceil(TOTAL / FACE_COLS);
const MOVE_MS = 850;
const LAND_MS = 1500;
const REACH = 74;

// Exactly n dots on a honeycomb inside a shape: search for the spacing, then trim the last few.
export function honeycomb(n: number, w: number, h: number, inside: (x: number, y: number) => boolean, size: number): Dot[] {
  const at = (p: number) => {
    const out: Dot[] = [];
    for (let y = p / 2, row = 0; y < h; y += p * 0.866, row++)
      for (let x = row % 2 ? p : p / 2; x < w; x += p) if (inside(x, y)) out.push([x, y, p * size]);
    return out;
  };
  let lo = 0.5, hi = 120, best: Dot[] = [];
  for (let i = 0; i < 30; i++) {
    const p = (lo + hi) / 2;
    const dots = p * p * n < w * h * 0.03 ? null : at(p); // far too tight: skip building millions of dots
    if (!dots || dots.length >= n) { if (dots) best = dots; lo = p; } else hi = p;
  }
  return best.slice(0, n);
}

export function portrait(w: number, h: number): Dot[] {
  const cell = Math.min(w / FACE_COLS, h / ROWS);
  const left = (w - cell * FACE_COLS) / 2, top = h - cell * ROWS;
  const face: Dot[] = [];
  for (let i = 0; i < TOTAL; i++) {
    if (FACE[i] === "0") continue;
    face.push([left + ((i % FACE_COLS) + 0.5) * cell, top + (Math.floor(i / FACE_COLS) + 0.5) * cell, (parseInt(FACE[i], 36) / 35) * 0.66 * cell]);
  }
  // The rest of the count fills the space around the portrait, small.
  const outside = (x: number, y: number) => {
    const c = Math.floor((x - left) / cell), r = Math.floor((y - top) / cell);
    if (c < 0 || r < 0 || c >= FACE_COLS || r >= ROWS) return true;
    const ch = FACE[r * FACE_COLS + c];
    return ch === undefined || ch === "0";
  };
  return face.concat(honeycomb(TOTAL - face.length, w, h, outside, 0.13));
}

const POINTER = [[0, 0], [0, 350], [80, 276], [130, 398], [184, 376], [134, 256], [244, 248]];
export function pointer(n: number, w: number, h: number): Dot[] {
  const s = Math.min((w - 48) / 244, (h - 32) / 398), left = (w - 244 * s) / 2, top = (h - 398 * s) / 2;
  const inside = (x: number, y: number) => {
    const px = (x - left) / s, py = (y - top) / s;
    let hit = false;
    for (let i = 0, j = POINTER.length - 1; i < POINTER.length; j = i++) {
      const [xi, yi] = POINTER[i], [xj, yj] = POINTER[j];
      if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  return honeycomb(n, w, h, inside, 0.4);
}

export function around(n: number, w: number, h: number, holes: Rect[]): Dot[] {
  const pad = 7;
  return honeycomb(n, w, h, (x, y) => !holes.some((o) => x > o.x - pad && x < o.x + o.w + pad && y > o.y - pad && y < o.y + o.h + pad), 0.34);
}

export class Dots {
  private ctx: CanvasRenderingContext2D | null;
  private now: Float32Array = new Float32Array(TOTAL * 3);
  private from: Float32Array = new Float32Array(TOTAL * 3);
  private to: Float32Array = new Float32Array(TOTAL * 3);
  private w = 0; private h = 0; private dpr = 1; private raf = 0; private timer = 0; private start = 0;
  private moving = false; private down = false; private push = 0; private px = 0; private py = 0;
  private color = "#17110f"; private first = true;

  constructor(private el: HTMLCanvasElement, private holes: () => Rect[], private count: Record<ProofId, number>) {
    this.ctx = el.getContext("2d");
  }

  private build(id: ProofId): Float32Array {
    const { w, h } = this;
    const dots = id === "ai" ? portrait(w, h) : id === "google" ? pointer(this.count.google, w, h) : around(this.count.code, w, h, this.holes());
    const t = new Float32Array(TOTAL * 3), n = dots.length;
    let last = -1;
    for (let i = 0; i < TOTAL && n; i++) {
      const k = Math.floor((i * n) / TOTAL), d = dots[k];
      t[i * 3] = d[0]; t[i * 3 + 1] = d[1]; t[i * 3 + 2] = k === last ? 0 : d[2];
      last = k;
    }
    return t;
  }

  // Match the canvas to its box. Returns false when nothing changed.
  resize(): boolean {
    const w = this.el.clientWidth, h = this.el.clientHeight, dpr = Math.min(3, window.devicePixelRatio || 1);
    if (!w || !h || (w === this.w && h === this.h && dpr === this.dpr)) return false;
    this.w = w; this.h = h; this.dpr = dpr;
    this.el.width = Math.round(w * dpr); this.el.height = Math.round(h * dpr);
    return true;
  }

  show(id: ProofId, color: string, jump = false) {
    if (!this.w) return;
    this.color = color;
    this.to = this.build(id);
    const calm = jump || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (this.first) {
      // First view: the dots start scattered and gather into the picture.
      for (let i = 0; i < TOTAL; i++) {
        const a = i * 2.39996, r = 60 + ((i * 7919) % 1000) * 0.42;
        this.now[i * 3] = this.w / 2 + Math.cos(a) * r; this.now[i * 3 + 1] = this.h / 2 + Math.sin(a) * r; this.now[i * 3 + 2] = this.to[i * 3 + 2] * 0.5;
      }
      this.first = false;
    }
    window.clearTimeout(this.timer);
    if (calm) { this.land(); return; }
    this.from = Float32Array.from(this.now);
    this.start = performance.now(); this.moving = true;
    this.timer = window.setTimeout(() => this.land(), 2600); // a paused tab still ends on the finished picture
    this.tick();
  }

  touch(clientX: number, clientY: number, down: boolean) {
    const b = this.el.getBoundingClientRect();
    this.px = clientX - b.left; this.py = clientY - b.top; this.down = down;
    this.tick();
  }
  release() { if (this.down) { this.down = false; this.tick(); } }
  stop() { cancelAnimationFrame(this.raf); window.clearTimeout(this.timer); }

  private land() { this.now.set(this.to); this.moving = false; this.draw(); }
  private tick() { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => this.frame()); }

  private frame() {
    let again = false;
    if (this.moving) {
      const t = performance.now() - this.start;
      if (t > LAND_MS) this.land();
      else {
        const { from: a, to: b, now: o, h } = this;
        for (let i = 0, j = 0; i < TOTAL; i++, j += 3) {
          const u = Math.min(1, Math.max(0, (t - (b[j + 1] / h) * 450 - ((i * 7919) % 100) * 2) / MOVE_MS));
          const s = 1 - (1 - u) ** 4;
          o[j] = a[j] + (b[j] - a[j]) * s; o[j + 1] = a[j + 1] + (b[j + 1] - a[j + 1]) * s; o[j + 2] = a[j + 2] + (b[j + 2] - a[j + 2]) * s;
        }
        again = true;
      }
    }
    const gap = (this.down ? 1 : 0) - this.push;
    if (Math.abs(gap) > 0.01) { this.push += gap * 0.16; again = true; } else this.push = this.down ? 1 : 0;
    this.draw();
    if (again) this.tick();
  }

  private draw() {
    const c = this.ctx;
    if (!c) return;
    const { now: o, push: k, px, py } = this, quick = this.moving || k > 0.02, edge = REACH * 1.6;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.w, this.h);
    c.fillStyle = this.color;
    c.beginPath();
    for (let j = 0; j < TOTAL * 3; j += 3) {
      const r = o[j + 2];
      if (r < 0.04) continue;
      let x = o[j], y = o[j + 1];
      if (k > 0.01) {
        const dx = x - px, dy = y - py, q = Math.hypot(dx, dy) || 1;
        if (q < edge) { const f = (k * REACH * (1 - q / edge) ** 1.4) / q; x += dx * f; y += dy * f; }
      }
      if (quick && r < 2) c.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76); // squares while moving: much cheaper, looks the same
      else { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.2832); }
    }
    c.fill();
  }
}
