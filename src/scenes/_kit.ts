/* Small details drawn on a flat face: rims, panels, screws, slots, vents and handles.
   A face is named by its plane and where it sits: "x" is the plane x = c (seen from +x), "y" the plane y = c
   (seen from +y), "z" the plane z = c (seen from above). Points on it are given as (a, b): (y, z) on "x",
   (x, z) on "y" and (x, y) on "z". Details sit a hair in front of the face, so they are drawn after it. */
import { box, cyl, face, line, mesh, smooth, type Part, type Pose, type V3 } from "../scene";

export type Plane = "x" | "y" | "z";
export type O = { u?: number; pose?: (v: number) => Pose; hi?: (v: number) => boolean; cls?: string; paint?: string; glow?: string; on?: boolean; bias?: number; side?: Plane | "-x" | "-y" | "-z" };
const LIFT = 0.12;

/** A point on a face. */
export const pt = (pl: Plane, c: number, a: number, b: number): V3 => (pl === "x" ? [c + LIFT, a, b] : pl === "y" ? [a, c + LIFT, b] : [a, b, c + LIFT]);
/** A closed outline through points on a face. */
export const loop = (pl: Plane, c: number, pts: [number, number][], o: O = {}): Part => face(pts.map(([a, b]) => pt(pl, c, a, b)), { cls: "wire", side: pl, ...o });
/** An open line through points on a face. */
export const trace = (pl: Plane, c: number, pts: [number, number][], o: O = {}): Part => line(pts.map(([a, b]) => pt(pl, c, a, b)), { cls: "wire", side: pl, ...o });
/** A rectangle on a face, from (a0, b0) to (a1, b1), optionally with rounded corners. */
export const panel = (pl: Plane, c: number, a0: number, b0: number, a1: number, b1: number, o: O & { r?: number } = {}): Part => {
  const r = Math.min(o.r ?? 0, (a1 - a0) / 2, (b1 - b0) / 2);
  if (r <= 0) return loop(pl, c, [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], o);
  const pts: [number, number][] = [];
  for (const [ca, cb, d0] of [[a1 - r, b0 + r, -90], [a1 - r, b1 - r, 0], [a0 + r, b1 - r, 90], [a0 + r, b0 + r, 180]] as const)
    for (let k = 0; k <= 3; k++) { const t = ((d0 + k * 30) * Math.PI) / 180; pts.push([ca + r * Math.cos(t), cb + r * Math.sin(t)]); }
  return loop(pl, c, pts, o);
};
/** A circle on a face. */
export const disc = (pl: Plane, c: number, a: number, b: number, r: number, o: O & { n?: number } = {}): Part => {
  const n = smooth(o.n ?? Math.max(10, Math.round(r * 6)), r);
  return loop(pl, c, Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [a + r * Math.cos(t), b + r * Math.sin(t)] as [number, number]; }), o);
};
/** An arc on a face, from d0 to d1 degrees. */
export const arcOn = (pl: Plane, c: number, a: number, b: number, r: number, d0: number, d1: number, o: O & { n?: number } = {}): Part =>
  trace(pl, c, Array.from({ length: (o.n ?? 16) + 1 }, (_, i) => { const t = ((d0 + ((d1 - d0) * i) / (o.n ?? 16)) * Math.PI) / 180; return [a + r * Math.cos(t), b + r * Math.sin(t)] as [number, number]; }), o);
/** n parallel strokes across a rectangle: vents, slats, grooves. Along "a" (rows stacked in b) or "b". */
export const strokes = (pl: Plane, c: number, a0: number, b0: number, a1: number, b1: number, n: number, dir: "a" | "b" = "a", o: O = {}): Part[] =>
  Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    return dir === "a" ? trace(pl, c, [[a0, b0 + (b1 - b0) * t], [a1, b0 + (b1 - b0) * t]], { cls: "wire faint", ...o }) : trace(pl, c, [[a0 + (a1 - a0) * t, b0], [a0 + (a1 - a0) * t, b1]], { cls: "wire faint", ...o });
  });
/** A screw head: a small ring with a slot. */
export const screw = (pl: Plane, c: number, a: number, b: number, r = 0.8, o: O = {}): Part[] => [
  disc(pl, c, a, b, r, { cls: "wire faint", n: 10, ...o }),
  trace(pl, c, [[a - r * 0.6, b - r * 0.3], [a + r * 0.6, b + r * 0.3]], { cls: "wire faint", ...o }),
];
/** Screws at the four corners of a rectangle, inset by d. */
export const corners = (pl: Plane, c: number, a0: number, b0: number, a1: number, b1: number, d = 2, r = 0.7, o: O = {}): Part[] =>
  [[a0 + d, b0 + d], [a1 - d, b0 + d], [a1 - d, b1 - d], [a0 + d, b1 - d]].flatMap(([a, b]) => screw(pl, c, a, b, r, o));

/** A bar handle standing off a face on two posts, along "a" from a0 to a1 at height b. */
export const handle = (pl: Plane, c: number, a0: number, a1: number, b: number, o: O & { out?: number; t?: number } = {}): Part[] => {
  const out = o.out ?? 2.2, t = o.t ?? 1.1, d = (x: number, y: number, z: number): V3 => (pl === "x" ? [c + z, x, y] : pl === "y" ? [x, c + z, y] : [x, y, c + z]);
  const blk = (p: V3, q: V3) => box([Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.min(p[2], q[2])], [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.max(p[2], q[2])], { r: 0.4, ...o, cls: o.cls ?? "rim" });
  return [
    blk(d(a0, b - t / 2, 0), d(a0 + t, b + t / 2, out)),
    blk(d(a1 - t, b - t / 2, 0), d(a1, b + t / 2, out)),
    blk(d(a0, b - t / 2, out - t), d(a1, b + t / 2, out)),
  ];
};
/** A round rod between any two points: a leg, an arm, a stay. A real solid, so what is behind it stays hidden. Give it a paint: its box is too big to pick one by size. */
export const rod = (a: V3, b: V3, r: number, paint: string, o: O = {}, n = 10): Part => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), w = d.map((k) => k / l), h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
  const cross = (p: number[], q: number[]) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cross(w, h), ul = Math.hypot(...u0), u = u0.map((k) => k / ul), q = cross(w, u), v: number[] = [], f: number[] = [];
  for (const c of [a, b]) for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; for (let k = 0; k < 3; k++) v.push(c[k] + r * (Math.cos(t) * u[k] + Math.sin(t) * q[k])); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(i, j, n + j, i, n + j, n + i); if (i > 0 && i < n - 1) f.push(0, i + 1, i, n, n + i, n + i + 1); }
  return mesh({ v, f }, { crease: 60, paint, ...o });
};
/** A knob: a short cylinder out of a face. */
export const knob = (pl: Plane, c: number, a: number, b: number, r: number, h: number, o: O & { n?: number } = {}): Part =>
  cyl(pt(pl, c - LIFT, a, b), r, h, { axis: pl, n: o.n ?? 18, ...o });
/** A hinge knuckle along a vertical edge: a thin upright cylinder at (x, y) from z0 to z1. */
export const knuckle = (x: number, y: number, z0: number, z1: number, r = 0.9, o: O = {}): Part => cyl([x, y, z0], r, z1 - z0, { n: 10, ...o });
/** Points of an arc in a vertical or flat plane through c: "xz", "yz" or "xy". */
export const arc = (c: V3, r: number, a0: number, a1: number, plane: "xz" | "yz" | "xy", n = 16): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180, a = r * Math.cos(t), b = r * Math.sin(t);
    return plane === "xz" ? [c[0] + a, c[1], c[2] + b] : plane === "yz" ? [c[0], c[1] + a, c[2] + b] : [c[0] + a, c[1] + b, c[2]];
  });
/** A window or band on an upright cylinder about c: arcs at z0 and z1 between a0 and a1 degrees, and the uprights between them. */
export const band = (c: V3, r: number, a0: number, a1: number, z0: number, z1: number, o: O = {}): Part[] => {
  const at = (a: number, z: number): V3 => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180), z];
  return [line(arc([c[0], c[1], z0], r, a0, a1, "xy", 8), { cls: "wire", ...o }), line(arc([c[0], c[1], z1], r, a0, a1, "xy", 8), { cls: "wire", ...o }),
    line([at(a0, z0), at(a0, z1)], { cls: "wire", ...o }), line([at(a1, z0), at(a1, z1)], { cls: "wire", ...o })];
};
/** A C-shaped loop in the plane y = y0: a ring segment about (cx, cz) between radii r0 and r1, from a0 to a1 degrees. */
export const crook = (cx: number, y0: number, cz: number, r0: number, r1: number, a0: number, a1: number, o: O = {}): Part =>
  face([...arc([cx, y0, cz], r1, a0, a1, "xz", 14), ...arc([cx, y0, cz], r0, a1, a0, "xz", 14)], o);
