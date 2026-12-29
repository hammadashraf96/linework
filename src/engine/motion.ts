/* How things move: springs, worked out exactly rather than step by step, so a drawing moves the same at 30, 60 or
   120 frames a second. For people who ask their system for less motion, a spring goes straight to where it is headed. */

const asks = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
/** Whether this visitor asked for less motion. Read afresh each time, as they may change it while the page is open. */
export const calm = () => !!asks?.matches;
/** Calls back when that changes; returns how to stop listening. */
export function onCalmChange(tell: () => void): () => void {
  asks?.addEventListener?.("change", tell);
  return () => asks?.removeEventListener?.("change", tell);
}

/** A value on a spring: where it is, how fast it moves, and where it is headed. */
export type Spring = { now: number; speed: number; goal: number; pull: number; drag: number; near: number };

/** `pull`: how hard it is drawn to its goal. `drag`: what slows it. `near`: how close counts as there. */
export const spring = (value: number, { pull = 105, drag = 18.5, near = 0.01 }: { pull?: number; drag?: number; near?: number } = {}): Spring =>
  ({ now: value, speed: 0, goal: value, pull, drag, near });

/** Moves a spring on by some seconds. Returns whether it is still moving. */
export function advance(s: Spring, seconds: number): boolean {
  const off = s.now - s.goal;
  if (calm() || (Math.abs(off) < s.near && Math.abs(s.speed) < s.near * 10)) {
    s.now = s.goal; s.speed = 0;
    return false;
  }
  // off(t) = e^(-half t) (off c(t) + (speed + half off) w(t)), where c and w are cos and sin/rate below
  // critical drag, cosh and sinh/rate above it, and 1 and t at it
  const half = s.drag / 2, d = s.pull - half * half, rate = Math.sqrt(Math.abs(d)), a = rate * seconds;
  const c = d > 1e-6 ? Math.cos(a) : d < -1e-6 ? Math.cosh(a) : 1;
  const w = d > 1e-6 ? Math.sin(a) / rate : d < -1e-6 ? Math.sinh(a) / rate : seconds;
  const fade = Math.exp(-half * seconds), lean = s.speed + half * off;
  s.now = s.goal + fade * (off * c + lean * w);
  s.speed = fade * (s.speed * c - (half * s.speed + s.pull * off) * w);
  return true;
}
