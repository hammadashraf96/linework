/* The kit for Linework's play kinds: creatures, living type, dot fields and strings. Each is a flat drawing
   (no projection) that runs every frame from the pointer's place, speed and stillness. They share the
   isometric drawings' frame loop, pointer, tour and stylesheet, so they mix on one page with them. */
import { define, mk, register, pointer, disposer, type Els, type Figure, type Options, type Tour } from "../kit";
import { reducedMotion } from "../core/motion";
export { mk, type Figure, type Options, type Tour };
/** A fresh id for a clip path or filter, unique on the page. */
let uid = 0;
export const id = (p: string) => `lw-${p}-${++uid}`;

/** The pointer, in viewBox units (400 × 320). */
export type Ptr = {
  x: number; y: number;
  /** Over the drawing (or the tour is). */
  on: boolean;
  /** Speed in units per second, smoothed. */
  vx: number; vy: number; speed: number;
  /** Seconds since it last moved, or since it left. */
  still: number;
  /** Seconds it has been over the drawing; 0 off it. */
  over: number;
  /** Counts presses. */
  taps: number;
};
export type Ctx = Els & { P: Ptr; g: SVGGElement };
/** A play drawing's frame: return true while it still wants frames. `rm`: reduced motion, settle at once. */
export type Tick = (dt: number, now: number, rm: boolean) => boolean;
export type Make = (c: Ctx) => Tick | { tick: Tick; down?: (x: number, y: number) => void; done?: () => void };

/** A play drawing: draw(el, options) gives { update, destroy }, like every Linework drawing. */
/** `stops`: where the unseen pointer of play mode goes, if not the usual lap. */
export function toy(id: string, label: string, make: Make, stops?: Tour) {
  return define(id, label, (els) => {
    els.stage.setAttribute("data-lw-play", id);
    const P: Ptr = { x: 200, y: 160, on: false, vx: 0, vy: 0, speed: 0, still: 99, over: 0, taps: 0 };
    const g = mk("g", {}, els.svg);
    const bag = disposer();
    const m = make({ ...els, P, g });
    const t = typeof m === "function" ? { tick: m } : m;
    let lt = 0;
    const L = register(els.stage, (dt, now) => {
      P.still += dt;
      P.over = P.on ? P.over + dt : 0;
      const k = Math.min(1, dt * 6);
      P.vx *= 1 - k; P.vy *= 1 - k; P.speed = Math.hypot(P.vx, P.vy);
      return t.tick(dt, now, reducedMotion()) !== false || P.speed > 1;
    });
    bag.add(L.unregister);
    const at = (p: [number, number]) => {
      const now = performance.now(), dt = Math.max(0.008, (now - lt) / 1000);
      if (P.on && dt < 0.25) { P.vx = P.vx * 0.5 + ((p[0] - P.x) / dt) * 0.5; P.vy = P.vy * 0.5 + ((p[1] - P.y) / dt) * 0.5; }
      lt = now; P.x = p[0]; P.y = p[1]; P.on = true; P.still = 0; L.wake();
    };
    bag.add(pointer(els.stage, {
      move: (p) => at(p),
      down: (p) => { at(p); P.taps++; t.down?.(p[0], p[1]); },
      leave: () => { P.on = false; P.still = 0; P.vx = P.vy = 0; L.wake(); },
    }));
    bag.add(() => { t.done?.(); g.remove(); els.stage.removeAttribute("data-lw-play"); });
    return bag.dispose;
  }, stops);
}

/* ---------- small helpers ---------- */

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ss = (t: number) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/** The share of the way to close this frame, for a smooth follow at `rate` per second; 1 under reduced motion. */
export const ease = (rate: number, dt: number, rm: boolean) => (rm ? 1 : 1 - Math.exp(-rate * dt));
export const r2 = (n: number) => Math.round(n * 100) / 100;
/** Sets attributes, rounding numbers. */
export function at(el: Element, a: Record<string, number | string>) {
  for (const k in a) { const v = a[k]; el.setAttribute(k, typeof v === "number" ? String(r2(v)) : v); }
}
/** An open path through points. */
export const pl = (pts: readonly (readonly [number, number])[]) => (pts.length ? "M" + pts.map((p) => r2(p[0]) + " " + r2(p[1])).join("L") : "");
/** A smooth path through points (Catmull-Rom as cubic Béziers). */
export function smooth(pts: readonly (readonly [number, number])[], closed = false): string {
  const n = pts.length;
  if (n < 3) return pl(pts);
  const P = (i: number) => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)];
  let d = "M" + r2(pts[0][0]) + " " + r2(pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2);
    d += "C" + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(r2).join(" ");
  }
  return closed ? d + "Z" : d;
}
/** A seeded random in 0..1, so a drawing looks the same every load. */
export function rnd(seed: number) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/** A spring toward a target: x, v; step it each frame. */
export type Sp = { x: number; v: number };
export function spr(sp: Sp, to: number, dt: number, rm: boolean, k = 170, c = 16) {
  if (rm) { sp.x = to; sp.v = 0; return false; }
  const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
  for (let i = 0; i < n; i++) { const a = -k * (sp.x - to) - c * sp.v; sp.v += a * h; sp.x += sp.v * h; }
  return Math.abs(sp.x - to) > 0.01 || Math.abs(sp.v) > 0.01;
}

/** A rope of points (Verlet), pinned at its first point unless `free`. */
export type Rope = { p: [number, number][]; o: [number, number][]; len: number };
export function rope(x: number, y: number, dx: number, dy: number, n: number): Rope {
  const p: [number, number][] = [], len = Math.hypot(dx, dy) / (n - 1);
  for (let i = 0; i < n; i++) p.push([x + (dx * i) / (n - 1), y + (dy * i) / (n - 1)]);
  return { p, o: p.map((q) => [q[0], q[1]] as [number, number]), len };
}
/** Steps a rope: gravity g, damping, then `iters` passes of keeping each link its length. Pins: indexes held in place. Returns its motion. */
export function stepRope(R: Rope, dt: number, g = 900, pins: number[] = [0], iters = 8, damp = 0.985): number {
  let moved = 0;
  const h = Math.min(dt, 1 / 30);
  for (let i = 0; i < R.p.length; i++) {
    if (pins.includes(i)) continue;
    const q = R.p[i], o = R.o[i], vx = (q[0] - o[0]) * damp, vy = (q[1] - o[1]) * damp;
    o[0] = q[0]; o[1] = q[1];
    q[0] += vx; q[1] += vy + g * h * h;
    moved += Math.abs(vx) + Math.abs(vy);
  }
  for (let k = 0; k < iters; k++) for (let i = 0; i < R.p.length - 1; i++) {
    const a = R.p[i], b = R.p[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6, f = (d - R.len) / d;
    const pa = pins.includes(i), pb = pins.includes(i + 1);
    if (pa && pb) continue;
    const wa = pa ? 0 : pb ? 1 : 0.5, wb = 1 - wa;
    a[0] += dx * f * wa; a[1] += dy * f * wa; b[0] -= dx * f * wb; b[1] -= dy * f * wb;
  }
  return moved;
}
/** Pushes rope points out of a circle at (x, y), radius r. */
export function push(R: Rope, x: number, y: number, r: number) {
  for (const q of R.p) { const dx = q[0] - x, dy = q[1] - y, d = Math.hypot(dx, dy); if (d < r && d > 0.01) { q[0] = x + (dx / d) * r; q[1] = y + (dy / d) * r; } }
}
/** Lays a rope straight again, for reduced motion. */
export function rest(R: Rope, x: number, y: number) { R.p.forEach((q, i) => { q[0] = x; q[1] = y + i * R.len; R.o[i][0] = q[0]; R.o[i][1] = q[1]; }); }
