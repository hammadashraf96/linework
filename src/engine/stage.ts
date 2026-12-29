/* What a drawing stands on: its SVG elements, its frames, the pointer over it, and the hand that plays it when nobody
   is there. One clock runs every drawing on the page, and only those in view that have something left to do. */
import { calm, onCalmChange } from "./motion";
import type { P2 } from "./space";

export const PAGE = { width: 400, height: 320 };
const SVG = "http://www.w3.org/2000/svg";

/** Makes an SVG element with these attributes, inside `into` if given. */
export function mk<T extends keyof SVGElementTagNameMap>(tag: T, attrs: Record<string, string | number> = {}, into?: Element): SVGElementTagNameMap[T] {
  const el = (into?.ownerDocument ?? document).createElementNS(SVG, tag);
  for (const name in attrs) el.setAttribute(name, String(attrs[name]));
  into?.appendChild(el);
  return el;
}

/** Things to undo when a drawing goes, undone last first. */
export function undoList() {
  let list: (() => void)[] = [];
  return {
    add(undo: () => void) { list.push(undo); },
    run() { const all = list.reverse(); list = []; for (const undo of all) undo(); },
  };
}

/* ---------- frames ---------- */

/** A drawing's frame: seconds since its last one, and the page's clock in milliseconds. Return true to be called again. */
export type Frame = (seconds: number, now: number) => boolean | void;
type Player = { box: Element; frame: Frame; awake: boolean; seen: boolean; last: number };

const players = new Set<Player>();
let ticking = 0;
let watcher: IntersectionObserver | null = null;

function tick(now: number) {
  ticking = 0;
  for (const p of players) {
    if (!p.awake || !p.seen) continue;
    // after a rest the first step is one ordinary frame; a slow page never makes a drawing leap
    const seconds = p.last ? Math.min(0.05, Math.max(0.001, (now - p.last) / 1000)) : 1 / 60;
    p.last = now;
    if (!p.frame(seconds, now)) { p.awake = false; p.last = 0; }
  }
  start();
}
function start() {
  if (ticking) return;
  for (const p of players) if (p.awake && p.seen) { ticking = requestAnimationFrame(tick); return; }
}
function watch(p: Player) {
  if (typeof IntersectionObserver !== "function") { p.seen = true; return; }
  watcher ??= new IntersectionObserver((entries) => {
    for (const e of entries) for (const q of players) if (q.box === e.target) {
      if (e.isIntersecting && !q.seen) { q.awake = true; q.last = 0; }
      q.seen = e.isIntersecting;
    }
    start();
  }, { rootMargin: "80px" });
  // a box already watched is not reported on again, so ask the player that shares it
  for (const q of players) if (q !== p && q.box === p.box) { p.seen = q.seen; return; }
  watcher.observe(p.box);
}

/** Runs `frame` for a drawing while its box is in view, until it says it has settled; `wake` starts it again. */
export function animate(box: Element, frame: Frame) {
  const p: Player = { box, frame, awake: true, seen: false, last: 0 };
  players.add(p);
  watch(p);
  start();
  return {
    wake() { if (!p.awake) { p.awake = true; p.last = 0; } start(); },
    stop() {
      players.delete(p);
      for (const q of players) if (q.box === box) return; // the hand that plays it may still be watching this box
      watcher?.unobserve(box);
    },
  };
}

/* ---------- the pointer ---------- */

export type Answers = { move(at: P2): void; press?(at: P2): void; leave(): void };
/** Who is at each box: the drawing's answers, and whether a visitor's own pointer is there. */
type Seat = { answers: Set<Answers>; visitor: boolean; heard: Set<() => void> };
const seats = new WeakMap<Element, Seat>();
const seatOf = (box: Element): Seat => {
  let s = seats.get(box);
  if (!s) seats.set(box, (s = { answers: new Set(), visitor: false, heard: new Set() }));
  return s;
};

/** Where an event is on the drawing's page. The drawing keeps its shape in any box, so it may have room to spare. */
function place(box: Element, e: PointerEvent): P2 {
  const r = (box.querySelector("svg") ?? box).getBoundingClientRect(), size = Math.min(r.width / PAGE.width, r.height / PAGE.height) || 1;
  return [
    (e.clientX - (r.left + r.width / 2)) / size + PAGE.width / 2,
    (e.clientY - (r.top + r.height / 2)) / size + PAGE.height / 2,
  ];
}

/** Seconds a drawing stays as it is after a finger lifts, so that a tap shows more than a flicker. */
const HOLD = 1.6;

/** Tells a drawing where the pointer is while it is over the box, when it presses and when it goes. */
export function listen(box: HTMLElement, answers: Answers): () => void {
  const seat = seatOf(box);
  let later = 0;
  const here = () => { clearTimeout(later); if (!seat.visitor) { seat.visitor = true; seat.heard.forEach((f) => f()); } };
  const move = (e: PointerEvent) => { here(); answers.move(place(box, e)); };
  const press = (e: PointerEvent) => { here(); const at = place(box, e); if (answers.press) answers.press(at); else answers.move(at); };
  const leave = (e: PointerEvent) => { clearTimeout(later); if (e.pointerType === "touch") later = window.setTimeout(gone, HOLD * 1000); else gone(); };
  const gone = () => { if (!seat.visitor) return; seat.visitor = false; answers.leave(); seat.heard.forEach((f) => f()); };
  seat.answers.add(answers);
  box.addEventListener("pointermove", move);
  box.addEventListener("pointerdown", press);
  box.addEventListener("pointerleave", leave);
  box.addEventListener("pointercancel", leave);
  return () => {
    clearTimeout(later);
    seat.answers.delete(answers);
    if (!seat.answers.size) seat.visitor = false; // nobody is listening for them to leave
    box.removeEventListener("pointermove", move);
    box.removeEventListener("pointerdown", press);
    box.removeEventListener("pointerleave", leave);
    box.removeEventListener("pointercancel", leave);
  };
}

/* ---------- play ---------- */

/** Where the unseen hand goes, stop after stop, round and round; null: it leaves for a while. */
export type Route = readonly (P2 | null)[];
export const ROUND: Route = [[132, 152], [204, 116], [268, 154], [198, 204], null];
/** Seconds: before it first comes, at each stop, away, and after a visitor has gone. */
const FIRST = 0.8, STAY = 1, AWAY = 1, AFTER = 1.2;

/** Plays a drawing while no visitor is at it: an unseen hand goes round the route in easy arcs. */
export function play(box: HTMLElement, route: Route): () => void {
  const seat = seatOf(box);
  let next = 0, wait = FIRST, from: P2 | null = null, to: P2 | null = null, gone = 0, takes = 1;
  const tell = (at: P2 | null) => { for (const a of seat.answers) if (at) a.move(at); else a.leave(); };
  const clock = animate(box, (seconds) => {
    if (calm() || seat.visitor || !route.length) return false;
    if (wait > 0) { wait -= seconds; return true; }
    if (!to) {
      const stop = route[next];
      next = (next + 1) % route.length;
      if (!stop) { if (from) tell(null); from = null; wait = AWAY; return true; }
      if (!from) { from = stop; tell(stop); wait = STAY; return true; }
      to = stop; gone = 0;
      takes = Math.min(1.1, Math.max(0.45, 0.35 + Math.hypot(to[0] - from[0], to[1] - from[1]) / 220));
    }
    gone = Math.min(1, gone + seconds / takes);
    const t = gone * gone * gone * (gone * (gone * 6 - 15) + 10), bow = Math.sin(Math.PI * t) * 0.08, dx = to[0] - from![0], dy = to[1] - from![1];
    tell([from![0] + dx * t + dy * bow, from![1] + dy * t - dx * bow]);
    if (gone === 1) { from = to; to = null; wait = STAY; }
    return true;
  });
  const visitor = () => {
    to = from = null; next = 0; wait = AFTER;
    if (!seat.visitor) clock.wake();
  };
  seat.heard.add(visitor);
  const unheard = onCalmChange(() => { if (calm()) { to = from = null; next = 0; wait = AFTER; tell(null); } else clock.wake(); });
  return () => {
    clock.stop(); unheard(); seat.heard.delete(visitor);
    if (from && !seat.visitor) tell(null);
  };
}
