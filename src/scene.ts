import { COLOURS } from "./colours";
/* A scene: a drawing written as parts and one behaviour, instead of a hand-written engine.
   Parts are blocks, cylinders, flat faces and lines in world units (z up). A behaviour turns the pointer
   into one value per unit (0..1, or degrees for aim); each part reads its unit's value to lift, slide,
   turn about a hinge, or light. The scene sorts the parts back to front every frame, fits itself to the
   frame and plays with Hairline's tour. */
import { Cam, proj, fit, unproj, clamp, hull, poly, open, rrect, circ, mk, register, pointer, disposer, spring, stepS, define, type Els, type Vec3, type Vec2, type Ring, type Spring } from "./kit";

export type V3 = Vec3;
export type Axis = "x" | "y" | "z";
/** Where a part goes for its unit's value (an axis is x, y, z or any direction): turned about `pre.at` on `pre.axis` (a spin inside the turn), then about `at` on
    `axis` by `deg`, then moved by `t`. `zlo` and `zhi`: only what lies between these heights is drawn (see `above`); `ylo`: only what lies past this y, for a
    part sliding out of a slot (each point is moved to it; meshes are cut for real at zlo and zhi). */
export type Pose = { t?: V3; axis?: Axis | V3; deg?: number; at?: V3; pre?: { axis: Axis; at: V3; deg: number }; zlo?: number; zhi?: number; ylo?: number };
type Common = { paint?: string; lamp?: boolean; glow?: string; u?: number; pose?: (v: number) => Pose; hi?: (v: number) => boolean; cls?: string; bias?: number; side?: Axis | "-x" | "-y" | "-z"; above?: number; on?: boolean; clip?: V3[] };
/* side: a detail drawn on a face that looks toward +side (see scenes/_kit.ts). It is hidden while that face turns away,
   and it is drawn after anything wholly behind its face and before anything wholly in front of it.
   on: printed on the part listed before it (after any other `on` parts), so always drawn straight after that part.
   clip: only what falls inside this loop on screen is drawn, for a part that stands in an open cup or jar.
   above: only what is above this height is drawn (each point is raised to it), for a part that rises out of a slot or a hole. */
export type Part =
  | (Common & { k: "box"; a: V3; b: V3; r?: number })
  | (Common & { k: "cyl"; c: V3; r: number; h: number; axis?: Axis; n?: number })
  | (Common & { k: "face"; pts: V3[] })
  | (Common & { k: "line"; pts: V3[] })
  | (Common & { k: "mesh"; v: V3[]; f: number[]; crease?: number; adj?: MeshAdj });
/* mesh: a triangle mesh built with Sculta (src/meshes). It is drawn as one filled shape with its outline and its sharp
   creases on top, each line cut where a nearer part of the same mesh hides it, so a smooth surface shows no facets. */
type MeshAdj = { e: [number, number, number, number, boolean][]; flip: boolean }; // a, b, tri 1, tri 2 (-1 at a border), sharp; wound inward

export type Behaviour =
  | { k: "field"; at: V3[]; R?: number; z?: number }          // value per unit: nearness of the pointer on the ground plane
  | { k: "near"; c: V3; r0?: number; r1?: number }           // one unit: how near the pointer is to c on screen
  | { k: "side"; c: V3; span?: number }                     // one unit, -1..1: the pointer left or right of c on screen
  | { k: "sweep"; from: V3; to: V3; n: number }             // units 0..n-1: on up to the pointer's place along from..to
  | { k: "pick"; from: V3; to: V3; n: number }              // units 0..n-1: the one nearest the pointer along from..to is on
  | { k: "aim"; c: V3 };                                     // one unit, degrees: the pointer's bearing about c on the ground

export type Spec = { id: string; label: string; parts: Part[]; act: Behaviour; rest?: number[]; units?: number; stiff?: number };

const ZF = Math.sqrt(1 - 0.25);
const rot = (p: V3, axis: Axis | V3, deg: number, at: V3): V3 => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const x = p[0] - at[0], y = p[1] - at[1], z = p[2] - at[2];
  if (typeof axis !== "string") { // any line through `at`: Rodrigues' turn
    const n = Math.hypot(...axis), [u, v, w] = axis.map((k) => k / n), d = (u * x + v * y + w * z) * (1 - c);
    return [at[0] + x * c + (v * z - w * y) * s + u * d, at[1] + y * c + (w * x - u * z) * s + v * d, at[2] + z * c + (u * y - v * x) * s + w * d];
  }
  const q: V3 = axis === "z" ? [x * c - y * s, x * s + y * c, z] : axis === "x" ? [x, y * c - z * s, y * s + z * c] : [x * c + z * s, y, -x * s + z * c];
  return [q[0] + at[0], q[1] + at[1], q[2] + at[2]];
};
const place = (p: V3, ps: Pose | null): V3 => {
  if (!ps) return p;
  let q = ps.pre && ps.pre.deg ? rot(p, ps.pre.axis, ps.pre.deg, ps.pre.at) : p;
  q = ps.deg && ps.axis ? rot(q, ps.axis, ps.deg, ps.at ?? [0, 0, 0]) : q;
  if (ps.t) q = [q[0] + ps.t[0], q[1] + ps.t[1], q[2] + ps.t[2]];
  return q;
};
const ringPts = (ring: Ring, z: number): V3[] => ring.map((q) => [q.u, q.v, z]);
/** Points of a circle of radius r about c, in the plane across `axis`, at offset h along it. */
const circle = (c: V3, r: number, axis: Axis, h: number, n: number): V3[] => {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, a = r * Math.cos(t), b = r * Math.sin(t);
    out.push(axis === "z" ? [c[0] + a, c[1] + b, c[2] + h] : axis === "x" ? [c[0] + h, c[1] + a, c[2] + b] : [c[0] + a, c[1] + h, c[2] + b]);
  }
  return out;
};
const depth = (p: V3) => 0.866 * (p[0] + p[1]) * Math.SQRT1_2 + 0.5 * p[2];
const mean = (ps: V3[]): V3 => { const s: V3 = [0, 0, 0]; for (const p of ps) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; } return [s[0] / ps.length, s[1] / ps.length, s[2] / ps.length]; };

/* The camera looks along -VIEW: a face whose normal has a positive dot with VIEW is seen. */
const VIEW: V3 = [0.866 * Math.SQRT1_2, 0.866 * Math.SQRT1_2, 0.5];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** VIEW in the part's own frame, so that tipped and turned parts find their own seen faces. */
const viewIn = (ps: Pose | null): V3 => (ps?.deg && ps.axis ? rot(VIEW, ps.axis, -ps.deg, [0, 0, 0]) : VIEW);
/** The longest circular run of indexes where ok holds, in order. */
const runOf = (ok: boolean[]): number[] => {
  const n = ok.length, out: number[] = [];
  if (ok.every(Boolean)) return ok.map((_, i) => i);
  let s = -1; for (let i = 0; i < n; i++) if (ok[i] && !ok[(i + n - 1) % n]) { s = i; break; }
  if (s < 0) return out;
  for (let k = 0; k < n && ok[(s + k) % n]; k++) out.push((s + k) % n);
  return out;
};
type Geom = { sil: V3[]; edges: V3[][]; crease: V3[] | null; closed: boolean; solid: boolean };

/** The world points of a part (for its outline and its depth), its inner edges and its bevel crease, at a pose.
    Inner edges are where two faces the camera sees meet: the front run of the lid and the near upright corners. */
function geom(p: Part, ps: Pose | null): Geom {
  const g = geom0(p, ps), z = ps?.zlo ?? p.above ?? -1e9, z1 = ps?.zhi ?? 1e9, y0 = ps?.ylo ?? -1e9;
  if (z === -1e9 && z1 === 1e9 && y0 === -1e9) return g;
  const c = (q: V3): V3 => [q[0], Math.max(q[1], y0), Math.min(Math.max(q[2], z), z1)];
  return { ...g, sil: g.sil.map(c), edges: g.edges.map((l) => l.map(c)), crease: g.crease ? g.crease.map(c) : null };
}
function geom0(p: Part, ps: Pose | null): Geom {
  if (p.k === "box") {
    const r = p.r ?? 1.5, [x0, y0, z0] = p.a, [x1, y1, z1] = p.b, b = Math.min(1.2, (x1 - x0) / 4, (y1 - y0) / 4, (z1 - z0) / 2);
    const ring = rrect(x0, y0, x1, y1, r), inner = rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(0.3, r - b));
    const sil = ringPts(ring, z0).concat(ringPts(ring, z1)).map((q) => place(q, ps));
    const V = viewIn(ps), lid = V[2] >= 0 ? z1 : z0, E = 0.02;
    const seen = (nu: number, nv: number) => nu * V[0] + nv * V[1] > E;
    const edges: V3[][] = [];
    if (Math.abs(V[2]) > E) {
      const run = runOf(ring.map((q) => seen(q.nu, q.nv)));
      if (run.length > 1) edges.push(run.map((i) => place([ring[i].u, ring[i].v, lid], ps)));
    }
    const rr = Math.max(0, Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2)), k = rr * (1 - Math.SQRT1_2);
    for (const [su, sv] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
      if (!seen(su, 0) || !seen(0, sv)) continue;
      const u = su > 0 ? x1 - k : x0 + k, v = sv > 0 ? y1 - k : y0 + k;
      edges.push([place([u, v, z0], ps), place([u, v, z1], ps)]);
    }
    let crease: V3[] | null = null;
    if (b >= 0.5 && Math.abs(V[2]) > 0.2) {
      const run = runOf(inner.map((q) => seen(q.nu, q.nv)));
      if (run.length > 1) crease = run.map((i) => place([inner[i].u, inner[i].v, lid], ps));
    }
    return { sil, edges, crease, closed: true, solid: true };
  }
  if (p.k === "cyl") {
    const ax = p.axis ?? "z", n = smooth(p.n ?? 40, p.r), V = viewIn(ps);
    const along = ax === "z" ? V[2] : ax === "x" ? V[0] : V[1], h = along >= 0 ? p.h : 0;
    const lo = circle(p.c, p.r, ax, 0, n), hi = circle(p.c, p.r, ax, p.h, n);
    const rim = circle(p.c, p.r, ax, h, n), cap = circle(p.c, Math.max(0.3, p.r - Math.min(1, p.r * 0.25)), ax, h, n);
    const edges = Math.abs(along) > 0.02 ? [rim.concat([rim[0]]).map((q) => place(q, ps))] : [];
    return { sil: lo.concat(hi).map((q) => place(q, ps)), edges, crease: p.r >= 1.6 ? cap.concat([cap[0]]).map((q) => place(q, ps)) : null, closed: true, solid: true };
  }
  if (p.k === "mesh") return { sil: p.v.map((q) => place(q, ps)), edges: [], crease: null, closed: true, solid: false };
  return { sil: p.pts.map((q) => place(q, ps)), edges: [], crease: null, closed: p.k === "face", solid: false };
}

/** Which edges of a mesh join which triangles, and which are sharp: worked out once per mesh. */
function adjOf(p: Extract<Part, { k: "mesh" }>): MeshAdj {
  return p.adj ?? (p.adj = adjFrom(p.v, p.f, p.crease));
}
function adjFrom(v: V3[], f: number[], creaseDeg?: number): MeshAdj {
  const nT = f.length / 3, nrm: V3[] = [], map = new Map<string, number>(), e: MeshAdj["e"] = [];
  for (let t = 0; t < nT; t++) {
    const a = v[f[3 * t]], b = v[f[3 * t + 1]], c = v[f[3 * t + 2]];
    const u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w: V3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n: V3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1;
    nrm.push([n[0] / l, n[1] / l, n[2] / l]);
    for (let k = 0; k < 3; k++) {
      const i = f[3 * t + k], j = f[3 * t + ((k + 1) % 3)], key = i < j ? i + "," + j : j + "," + i, at = map.get(key);
      if (at === undefined) { map.set(key, e.length); e.push([i, j, t, -1, false]); } else e[at][3] = t;
    }
  }
  const lim = Math.cos(((creaseDeg ?? 38) * Math.PI) / 180);
  for (const x of e) x[4] = x[3] < 0 || dot(nrm[x[2]], nrm[x[3]]) < lim;
  // a closed mesh wound inward has a negative volume: its seen faces are then the ones that turn away on screen
  let vol = 0;
  for (let t = 0; t < nT; t++) { const a = v[f[3 * t]], b = v[f[3 * t + 1]], c = v[f[3 * t + 2]]; vol += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
  return { e, flip: vol < 0 };
}

/** A placed mesh cut by the level plane z = h, keeping the side below it (keep = -1) or above it (keep = 1), and closed
    with a flat cap where it was cut. Points made on a cut edge are shared, so the cut mesh stays whole. */
export function cutMesh(v: V3[], f: number[], h: number, keep: 1 | -1, flip: boolean): { v: V3[]; f: number[] } {
  while (v.some((q) => Math.abs(q[2] - h) < 1e-6)) h += 1e-4; // a level through a point would leave the cut ragged
  const ins = v.map((q) => (q[2] - h) * keep >= 0), V = v.slice(), F: number[] = [], mid = new Map<string, number>(), seg: [number, number][] = [];
  const at = (i: number, j: number) => {
    const key = i < j ? i + "," + j : j + "," + i, got = mid.get(key);
    if (got !== undefined) return got;
    const a = v[i], b = v[j], u = (h - a[2]) / (b[2] - a[2] || 1e-9);
    V.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, h]); mid.set(key, V.length - 1); return V.length - 1;
  };
  for (let t = 0; t < f.length; t += 3) {
    const tri = [f[t], f[t + 1], f[t + 2]], n = tri.filter((i) => ins[i]).length;
    if (n === 3) { F.push(...tri); continue; }
    if (n === 0) continue;
    const r = tri.findIndex((i, k) => (n === 1 ? ins[i] : !ins[i])), a = tri[r], b = tri[(r + 1) % 3], c = tri[(r + 2) % 3];
    const ab = at(a, b), ca = at(c, a);
    if (n === 1) { F.push(a, ab, ca); seg.push([ab, ca]); }
    else { F.push(ab, b, c, ab, c, ca); seg.push([ca, ab]); }
  }
  // close each loop of cut edges with a fan about its middle, wound to face out of the kept side
  const next = new Map<number, number>(); for (const [a, b] of seg) next.set(a, b);
  const done = new Set<number>();
  for (const [s0] of seg) {
    if (done.has(s0)) continue;
    const loop: number[] = []; let k: number | undefined = s0;
    while (k !== undefined && !done.has(k)) { done.add(k); loop.push(k); k = next.get(k); }
    if (loop.length < 3) continue;
    const c: V3 = [0, 0, h]; for (const i of loop) { c[0] += V[i][0] / loop.length; c[1] += V[i][1] / loop.length; }
    V.push(c); const ci = V.length - 1;
    for (let i = 0; i < loop.length; i++) {
      const a = loop[i], b = loop[(i + 1) % loop.length], A = V[a], B = V[b];
      const up = (A[0] - c[0]) * (B[1] - c[1]) - (A[1] - c[1]) * (B[0] - c[0]) > 0;
      F.push(...(up === (keep < 0) !== flip ? [ci, a, b] : [ci, b, a]));
    }
  }
  return { v: V, f: F };
}

/** What was worked out about which triangles hide which, for parts that never move. */
const layersOf = new WeakMap<Part, number[]>();
let clips = 0;
/** The outline and the sharp creases of a mesh at a pose, as path data, with every hidden stretch left out; and its fill. */
function meshPaths(p: Extract<Part, { k: "mesh" }>, ps: Pose | null, PV: (q: V3) => Vec2, L?: V3): { fill: string; line: string; crease: string; shade?: Map<number, string> } {
  let A = adjOf(p), f = p.f;
  const z0 = p.above ?? -1e9;
  let w = p.v.map((q) => { const r = place(q, ps); return r[2] < z0 ? ([r[0], r[1], z0] as V3) : r; });
  if (ps?.zhi !== undefined || ps?.zlo !== undefined) { // a pose's levels cut the mesh for real, and cap it
    let m = { v: w, f };
    if (ps.zhi !== undefined) m = cutMesh(m.v, m.f, ps.zhi, -1, A.flip);
    if (ps.zlo !== undefined) m = cutMesh(m.v, m.f, ps.zlo, 1, A.flip);
    w = m.v; f = m.f; A = { ...adjFrom(w, f, p.crease), flip: A.flip };
  }
  const nT = f.length / 3, s = w.map(PV), dz = w.map(depth);
  const front: boolean[] = new Array(nT), tones: number[] = [], shade = L ? new Map<number, string>() : undefined;
  let fill = "";
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const q of s) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  const G = 24, gw = (x1 - x0) / G || 1, gh = (y1 - y0) / G || 1, grid: number[][] = Array.from({ length: G * G }, () => []);
  const cell = (x: number, y: number) => Math.min(G - 1, Math.max(0, Math.floor((x - x0) / gw))) + G * Math.min(G - 1, Math.max(0, Math.floor((y - y0) / gh)));
  for (let t = 0; t < nT; t++) {
    const a = s[f[3 * t]], b = s[f[3 * t + 1]], c = s[f[3 * t + 2]];
    const ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    front[t] = A.flip ? ar < 0 : ar > 0;
    if (!front[t]) continue;
    fill += poly([a, b, c]);
    if (shade) {
      const A3 = w[f[3 * t]], B3 = w[f[3 * t + 1]], C3 = w[f[3 * t + 2]], u: V3 = [B3[0] - A3[0], B3[1] - A3[1], B3[2] - A3[2]], v: V3 = [C3[0] - A3[0], C3[1] - A3[1], C3[2] - A3[2]];
      let nn: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...nn) || 1; nn = [nn[0] / l, nn[1] / l, nn[2] / l];
      if (dot(nn, VIEW) < 0) nn = [-nn[0], -nn[1], -nn[2]];
      tones[t] = tone(nn, L!);
    }
    const cx0 = cell(Math.min(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1])), cx1 = cell(Math.max(a[0], b[0], c[0]), Math.max(a[1], b[1], c[1]));
    const i0 = cx0 % G, j0 = Math.floor(cx0 / G), i1 = cx1 % G, j1 = Math.floor(cx1 / G);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) grid[i + G * j].push(t);
  }
  // is the point q (depth d) behind a seen triangle other than t1 and t2?
  const hid = (q: Vec2, d: number, t1: number, t2: number) => {
    for (const t of grid[cell(q[0], q[1])]) {
      if (t === t1 || t === t2) continue;
      const ia = f[3 * t], ib = f[3 * t + 1], ic = f[3 * t + 2], a = s[ia], b = s[ib], c = s[ic];
      const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (Math.abs(den) < 1e-9) continue;
      const l1 = ((b[1] - c[1]) * (q[0] - c[0]) + (c[0] - b[0]) * (q[1] - c[1])) / den, l2 = ((c[1] - a[1]) * (q[0] - c[0]) + (a[0] - c[0]) * (q[1] - c[1])) / den, l3 = 1 - l1 - l2;
      if (l1 < 0.002 || l2 < 0.002 || l3 < 0.002) continue;
      if (l1 * dz[ia] + l2 * dz[ib] + l3 * dz[ic] > d + 0.02) return true;
    }
    return false;
  };
  // a hollow shape overlaps itself on screen: paint what is hidden first, then what is partly hidden, then what is in full view
  const still = !ps && layersOf.get(p), layers: number[] = still || [];
  if (shade) for (let t = 0; t < nT; t++) {
    if (!front[t]) continue;
    const i3 = [f[3 * t], f[3 * t + 1], f[3 * t + 2]], pt = i3.map((i) => s[i]);
    const sees = (u: number, v: number) => { const r = 1 - u - v; return !hid([pt[0][0] * u + pt[1][0] * v + pt[2][0] * r, pt[0][1] * u + pt[1][1] * v + pt[2][1] * r], dz[i3[0]] * u + dz[i3[1]] * v + dz[i3[2]] * r, t, t); };
    const big = () => Math.abs((pt[1][0] - pt[0][0]) * (pt[2][1] - pt[0][1]) - (pt[1][1] - pt[0][1]) * (pt[2][0] - pt[0][0])) > 60; // the sides matter only on big ones
    layers[t] ??= !sees(1 / 3, 1 / 3) ? 0 : sees(0.9, 0.05) && sees(0.05, 0.9) && sees(0.05, 0.05) && (!big() || (sees(0.47, 0.47) && sees(0.47, 0.06) && sees(0.06, 0.47))) ? 2 : 1;
    const k = layers[t] * 100 + tones[t];
    shade.set(k, (shade.get(k) ?? "") + poly(pt));
  }
  if (shade && !ps) layersOf.set(p, layers);
  let line = "", crease = "";
  for (const [i, j, t1, t2, sharp] of A.e) {
    const f1 = front[t1], f2 = t2 >= 0 && front[t2], outl = (f1 !== f2 && t2 >= 0) || (t2 < 0 && f1);
    if (!outl && !(sharp && f1 && f2)) continue;
    let out = "";
    const a = s[i], b = s[j], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.5));
    let run: Vec2[] = [];
    for (let k = 0; k <= n; k++) {
      const u = k / n, q: Vec2 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      if (!hid(q, dz[i] + (dz[j] - dz[i]) * u, t1, t2)) run.push(q);
      else { if (run.length > 1) out += open(run); run = []; }
    }
    if (run.length > 1) out += open(run);
    if (outl) line += out; else crease += out;
  }
  return { fill, line, crease, shade };
}

/* Colour (opt in with { color: true } or data-lw-color): every seen face of a part is filled with the part's material and shaded
   by a light the pointer carries, and the drawing casts a soft shadow on the ground. Materials come from one of eight palettes,
   picked by the drawing's id; --lw-m1..--lw-m4 on the box override them (m1 the biggest parts, m2 the middle ones, m3 small
   fittings, m4 flat panels). */
const PAL = [
  ["#6f8f74", "#c9a26f", "#aab2bb", "#efe7d6", "green"], ["#b65a43", "#eadfca", "#5d6875", "#dfe8e2", "red"],
  ["#34527d", "#e8e3d9", "#b3b9c1", "#de7546", "blue"], ["#dba844", "#7a5640", "#474b52", "#f1ebdf", "yellow"],
  ["#3f8088", "#e7d8bb", "#b9bec6", "#e46f55", "green"], ["#c96f4a", "#7d8450", "#a9a39a", "#f0e9dc", "orange"],
  ["#3d5fc4", "#f0d77c", "#585c66", "#f4f2ee", "blue"], ["#d98c8c", "#3f6b52", "#9aa0a8", "#f2ead9", "pink"],
  ["#b8875a", "#e9dcc3", "#5b5f66", "#f2ebdd", "brown"], ["#5d7a99", "#d9dde2", "#33373d", "#eef0f2", "grey"],
  ["#c49a45", "#6b2f2a", "#3c3f44", "#efe6d2", "yellow"],
];
/* What a drawing is made of decides its palette: the first rule whose words appear in its id or label wins; anything else gets one by its id. */
const KIND: [RegExp, number][] = [
  [/brick|greenhouse|chimney|kiln|oven|well\b|barn|post ?box|shed|house/, 1],
  [/sea\b|boat|sail|lighthouse|harbou?r|anchor|buoy|fish|wave|tide|periscope/, 2],
  [/clock|bell|brass|coin|trophy|compass|telescope|metronome|hourglass|horn|medal|gramophone/, 10],
  [/plant|garden|leaf|tree|hive|\bbee|flower|seed|cactus|fern|watering/, 0],
  [/wood|chair|ladder|shelf|desk|crate|barrel|stool|table|drawer|cabinet|easel|abacus|bench|rocking|xylophone|domino|pencil/, 8],
  [/machine|tool|vise|magnet|stapler|lever|meter|gauge|battery|engine|press|drill|server|monitor|camera|radio|speaker|projector|printer|reader|router|fan|faucet|mixer|microscope|dumbbell|crane|forklift/, 9],
  [/cake|candy|toy|balloon|gift|dice|swing|seesaw|kite|carousel|puzzle/, 7],
  [/car\b|bus|train|tram|rocket|scooter|bike|barrier|traffic|cone/, 6],
];
/** The four materials a drawing is painted with (big parts, middle parts, small fittings, flat panels), then the name of its colour family. */
export const materials = (id: string, label = ""): string[] => {
  if (COLOURS[id]) return COLOURS[id].m;
  const t = (id + " " + label).toLowerCase();
  for (const [re, k] of KIND) if (re.test(t)) return PAL[k];
  return PAL[[...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 8];
};
type Face = { pts: V3[]; n: V3 };
const turnN = (n: V3, ps: Pose | null): V3 => {
  const q = ps?.pre && ps.pre.deg ? rot(n, ps.pre.axis, ps.pre.deg, [0, 0, 0]) : n;
  return ps?.deg && ps.axis ? rot(q, ps.axis, ps.deg, [0, 0, 0]) : q;
};
/** The faces of a part at a pose, each with its outward normal, cut the same way as its outline (see geom). */
function facesOf(p: Part, ps: Pose | null): Face[] {
  const out: Face[] = [], z = ps?.zlo ?? p.above ?? -1e9, z1 = ps?.zhi ?? 1e9, y0 = ps?.ylo ?? -1e9;
  const c = (q: V3): V3 => [q[0], Math.max(q[1], y0), Math.min(Math.max(q[2], z), z1)];
  const add = (pts: V3[], n: V3) => out.push({ pts: pts.map((q) => c(place(q, ps))), n: turnN(n, ps) });
  if (p.k === "box") {
    const [x0, ya, za] = p.a, [x1, yb, zb] = p.b, ring = rrect(x0, ya, x1, yb, p.r ?? 1.5);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], nu = a.nu + b.nu, nv = a.nv + b.nv, l = Math.hypot(nu, nv) || 1;
      if (Math.hypot(b.u - a.u, b.v - a.v) > 1e-6) add([[a.u, a.v, za], [b.u, b.v, za], [b.u, b.v, zb], [a.u, a.v, zb]], [nu / l, nv / l, 0]);
    }
    add(ring.map((q): V3 => [q.u, q.v, zb]), [0, 0, 1]); add(ring.map((q): V3 => [q.u, q.v, za]), [0, 0, -1]);
  } else if (p.k === "cyl") {
    const ax = p.axis ?? "z", n = smooth(p.n ?? 40, p.r), lo = circle(p.c, p.r, ax, 0, n), hi = circle(p.c, p.r, ax, p.h, n);
    const k = ax === "z" ? 2 : ax === "x" ? 0 : 1, A: V3 = [0, 0, 0]; A[k] = p.h >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, d: V3 = [(lo[i][0] + lo[j][0]) / 2 - p.c[0], (lo[i][1] + lo[j][1]) / 2 - p.c[1], (lo[i][2] + lo[j][2]) / 2 - p.c[2]];
      d[k] = 0; const l = Math.hypot(...d) || 1;
      add([lo[i], lo[j], hi[j], hi[i]], [d[0] / l, d[1] / l, d[2] / l]);
    }
    add(hi, A); add(lo, [-A[0], -A[1], -A[2]]);
  } else if (p.k === "face") {
    const q = p.pts; let nx = 0, ny = 0, nz = 0; // Newell's normal
    for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }
    const l = Math.hypot(nx, ny, nz) || 1; add(q, [nx / l, ny / l, nz / l]);
  }
  return out;
}
/** How light a face is, as a step from -21 (deep shade) to 21 (catching the light). */
const tone = (n: V3, L: V3) => { const d = dot(n, L); return clamp(Math.round((0.5 + 0.5 * Math.max(0, d) + 0.12 * n[2] - 0.06 * Math.max(0, -d) - 0.78) / 0.02), -21, 21); };
const paint = (k: number) => (k === 0 ? "var(--m)" : k > 0 ? `color-mix(in oklab,var(--m),#fff ${k * 2.4}%)` : `color-mix(in oklab,var(--m),#0b0d12 ${-k * 1.9}%)`);

/** A drawing from a spec, built when first drawn: draw(el, { theme, label, play }). */
export function scene(id: string, label: string, make: () => Spec) {
  let made: Spec | null = null;
  const engine = ({ stage, svg }: Els) => {
    const s = (made ||= make());
    const bag = disposer();
    const nU = s.units ?? (s.act.k === "field" ? s.act.at.length : s.act.k === "sweep" || s.act.k === "pick" ? s.act.n : 1);
    const rest = s.rest ?? new Array(nU).fill(0);
    const sp: Spring[] = rest.map((v) => spring(v, { eps: s.act.k === "aim" ? 0.2 : 0.002, ...(s.stiff ? { k: s.stiff } : {}) }));
    const poseOf = (p: Part, vals: number[]) => (p.pose ? p.pose(vals[p.u ?? 0] ?? 0) : null);

    // Fit: the parts at rest and at the far ends of their motion, scaled into the frame
    const C = Cam(45, 0.5, 1);
    const samples = s.act.k === "aim" ? [0, 90, 180, 270] : s.act.k === "side" ? [-1, 0, 1] : [0, 1];
    const pts: V3[] = [];
    for (const v of samples) for (const p of s.parts) pts.push(...geom(p, poseOf(p, new Array(nU).fill(v))).sil);
    for (const p of s.parts) pts.push(...geom(p, poseOf(p, rest)).sil);
    const P1 = proj(C); let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of pts) { const r = P1(q[0], q[1], q[2]); a = Math.min(a, r[0]); b = Math.max(b, r[0]); c = Math.min(c, r[1]); d = Math.max(d, r[1]); }
    C.S = Math.min(300 / (b - a || 1), 236 / (d - c || 1));
    fit(C, pts, 200, 162);
    const P = proj(C), PV = (q: V3): Vec2 => P(q[0], q[1], q[2]);

    const colour = stage.hasAttribute("data-lw-color");
    const pal = materials(id, label);
    // the biggest solid at rest sets the scale for which material a part gets
    const vol = (p: Part) => { const w: Box6 = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const q of geom(p, poseOf(p, rest)).sil) for (let k = 0; k < 3; k++) { w[k] = Math.min(w[k], q[k]); w[k + 3] = Math.max(w[k + 3], q[k]); }
      return Math.max(0.5, w[3] - w[0]) * Math.max(0.5, w[4] - w[1]) * Math.max(0.5, w[5] - w[2]); };
    const vmax = Math.max(1, ...s.parts.filter((p) => p.k === "box" || p.k === "cyl" || (p.k === "mesh" && !p.paint)).map(vol));
    const matOf = (p: Part) => {
      if (p.k === "line" || /\b(nf|glass|glow)\b/.test(p.cls ?? "")) return 0;
      if (p.k === "face") return 4;
      const v = vol(p) / vmax; return v >= 0.25 ? 1 : v >= 0.03 ? 2 : 3;
    };
    let shadow: SVGPathElement | null = null, z0 = 0;
    if (colour) {
      const f = mk("filter", { id: "lw-sh-" + id, x: "-20%", y: "-20%", width: "140%", height: "140%" }, mk("defs", {}, svg));
      mk("feGaussianBlur", { stdDeviation: 5 }, f);
      shadow = mk("path", { class: "fo lw-shadow", filter: `url(#lw-sh-${id})` }, mk("g", {}, svg));
      z0 = Math.min(...s.parts.flatMap((p) => geom(p, poseOf(p, rest)).sil.map((q) => q[2])));
    }
    const own = COLOURS[id]; let nth = 0;
    const els = s.parts.map((p, i) => {
      const g = mk("g", { "data-i": i }, svg), m = colour ? (p.paint ? (p.k === "face" ? 4 : 2) : matOf(p)) : 0;
      const pick = p.paint ?? own?.p?.[i] ?? (m === 2 && own?.cyc ? own.cyc[nth++ % own.cyc.length] : m === 4 && own?.cf && own.cyc ? own.cyc[(p.u ?? 0) % own.cyc.length] : null);
      const base = !m ? "" : pick ? (p.lamp ? `color-mix(in oklab,${pick} 28%,#15171a)` : pick) : `var(--lw-m${m},${pal[m - 1]})`;
      if (m) g.style.setProperty("--m", base);
      if (p.clip) { const cid = "lw-cl-" + ++clips, c = mk("clipPath", { id: cid }, mk("defs", {}, g)); mk("path", { d: poly(p.clip.map(PV)) }, c); g.setAttribute("clip-path", `url(#${cid})`); }
      if (p.glow) g.style.setProperty("--hl-glow", p.glow); // a lamp that glows its own colour
      if (p.k === "mesh") {
        const lo = /\blo\b/.test(p.cls ?? ""), main = mk("path", { class: "fo" + (p.cls ? " " + p.cls.replace(/\b(lo|sil|nf)\b/g, "").trim() : "") }, g);
        const cr = mk("path", { class: "nf lo" }, g), ed = mk("path", { class: lo ? "nf lo" : "nf sil" }, g);
        return { p, g, main, ed, cr, base: p.cls ?? "", lit: false, m, mat: base, sh: new Map<number, SVGPathElement>() };
      }
      const solid = p.k === "box" || p.k === "cyl";
      const main = mk("path", { class: p.cls ?? (p.k === "line" ? "nf" : "sil") }, g);
      const faint = /\blo\b/.test(p.cls ?? "");
      const ed = solid ? mk("path", { class: faint ? "nf lo" : "nf" }, g) : null;
      const cr = solid ? mk("path", { class: "nf lo" }, g) : null;
      return { p, g, main, ed, cr, base: p.cls ?? (p.k === "line" ? "nf" : "sil"), lit: false, m, mat: base, sh: new Map<number, SVGPathElement>() };
    });
    for (const e of els) if (e.m) e.main.style.fill = "none"; // the shaded faces fill the part; its outline stays on top
    /** Writes a part's faces, by tone, into its shade paths (made as needed, just under its outline). */
    const shadeTo = (e: (typeof els)[number], by: Map<number, string>) => {
      for (const [k, d] of by) {
        let el = e.sh.get(k);
        if (!el) { el = mk("path", { class: "fo" }); el.style.fill = el.style.stroke = paint(k - 100 * Math.round(k / 100)); el.style.strokeWidth = "0.6";
          const layer = Math.round(k / 100), next = [...e.g.children].find((c) => c === e.main || Number((c as SVGElement).dataset.l) > layer)!;
          el.dataset.l = String(layer);
          e.g.insertBefore(el, next); e.sh.set(k, el); }
        el.setAttribute("d", d);
      }
      for (const [k, el] of e.sh) if (!by.has(k)) el.setAttribute("d", "");
    };
    // the light: a point on screen the pointer carries, springing back to the top left when it leaves
    const LREST: Vec2 = [70, 20], lx = spring(LREST[0], { eps: 0.5 }), ly = spring(LREST[1], { eps: 0.5 });
    let order = "";
    type Box6 = [number, number, number, number, number, number];
    const E = 0.05;
    /** a is wholly behind b: on the far side along x or y, or under it. */
    const behind = (a: Box6, b: Box6) => a[3] <= b[0] + E || a[4] <= b[1] + E || a[5] <= b[2] + E;
    const lightAt = (): V3 => {
      const [cx, cy] = unproj(C, 200, 162, z0), [wx, wy] = unproj(C, lx.x, ly.x, z0), az = Math.atan2(wy - cy, wx - cx);
      const el = 1.3 - 0.32 * clamp(Math.hypot(lx.x - 200, ly.x - 162) / 220, 0, 1);
      const L: V3 = [Math.cos(el) * Math.cos(az) + 0.3 * VIEW[0], Math.cos(el) * Math.sin(az) + 0.3 * VIEW[1], Math.sin(el) + 0.3 * VIEW[2]], l = Math.hypot(...L);
      return [L[0] / l, L[1] / l, L[2] / l];
    };
    const draw = () => {
      const vals = sp.map((x) => x.x), n = els.length, L = colour ? lightAt() : null, cast: Vec2[] = [];
      const wb: Box6[] = [], sb: number[][] = [], dep: number[] = [], sl: V3[][] = [], nm: (V3 | null)[] = [], p0: V3[] = [], turned: V3[][] = [];
      els.forEach((e, i) => {
        const ps = poseOf(e.p, vals), g = geom(e.p, ps);
        const sc = g.sil.map(PV);
        if (e.p.k === "mesh") { const m = meshPaths(e.p, ps, PV, e.m ? L! : undefined); e.main.setAttribute("d", m.fill); e.ed!.setAttribute("d", m.line); e.cr!.setAttribute("d", m.crease); if (m.shade) shadeTo(e, m.shade); }
        else {
        e.main.setAttribute("d", g.solid ? poly(hull(sc)) : g.closed ? poly(sc) : open(sc));
        if (e.ed) e.ed.setAttribute("d", g.edges.map((l) => open(l.map(PV))).join(""));
        if (e.m) {
          const by = new Map<number, string>();
          for (const f of facesOf(e.p, ps)) {
            let nn = f.n; const sees = dot(nn, VIEW);
            if (e.p.k === "face") { if (sees < 0) nn = [-nn[0], -nn[1], -nn[2]]; } else if (sees <= 0.01) continue;
            const k = e.p.k === "face" ? Math.max(-7, tone(nn, L!)) : tone(nn, L!); // a sheet (paper, a panel) never goes as dark as a solid
            by.set(k, (by.get(k) ?? "") + poly(f.pts.map(PV)));
          }
          shadeTo(e, by);
        }
        }
        // the shadow: every solid's outline, thrown down along the light onto the floor
        if (L && e.m && e.p.k !== "face") for (const q of g.sil) { const t = (q[2] - z0) / L[2]; cast.push(PV([q[0] - L[0] * t, q[1] - L[1] * t, z0])); }
        if (e.cr) e.cr.setAttribute("d", g.crease && g.crease.length > 1 ? open(g.crease.map(PV)) : "");
        const lit = e.p.hi ? e.p.hi(sp[e.p.u ?? 0]?.t ?? 0) : false;
        // a faint line that lights loses its faintness, or the lit colour would not show
        if (lit !== e.lit && e.m) e.g.style.setProperty("--m", lit ? (e.p.lamp ? e.p.paint! : e.p.paint ? `color-mix(in oklab,${e.mat},#fff 24%)` : `color-mix(in oklab,var(--hl-c1) 14%,color-mix(in oklab,${e.mat},#fff 24%))`) : e.mat);
        if (lit !== e.lit) { e.lit = lit; if (e.p.k !== "mesh" || /\bglow\b/.test(e.base)) e.main.classList.toggle("hi", lit); if (!(e.p.k === "mesh" && /\bglow\b/.test(e.base))) e.ed?.classList.toggle("hi", lit); if (/\blo\b/.test(e.base)) { e.main.classList.toggle("lo", !lit); if (e.p.k === "mesh") e.ed?.classList.toggle("lo", !lit); } }
        sl[i] = g.sil; nm[i] = null;
        turned[i] = (ps?.deg && ps.axis) || ps?.pre?.deg ? ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as V3[]).map((a) => turnN(a, ps)) : [];
        if (e.p.side) {
          const ax = e.p.side.slice(-1), sg = e.p.side[0] === "-" ? -1 : 1, n0: V3 = [ax === "x" ? sg : 0, ax === "y" ? sg : 0, ax === "z" ? sg : 0];
          const nv = ps?.deg && ps.axis ? rot(n0, ps.axis, ps.deg, [0, 0, 0]) : n0, away = dot(nv, VIEW) < 0.03;
          e.g.style.display = away ? "none" : "";
          if (!away) { nm[i] = nv; p0[i] = mean(g.sil); }
          else { wb[i] = [1e9, 1e9, 1e9, 1e9, 1e9, 1e9]; sb[i] = [1e9, 1e9, 1e9, 1e9]; dep[i] = 0; return; }
        }
        const w: Box6 = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
        for (const q of g.sil) for (let k = 0; k < 3; k++) { w[k] = Math.min(w[k], q[k]); w[k + 3] = Math.max(w[k + 3], q[k]); }
        wb[i] = w;
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of sc) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
        sb[i] = [x0, y0, x1, y1];
        dep[i] = depth(mean(g.sil)) + (e.p.bias ?? 0);
      });
      if (shadow) shadow.setAttribute("d", cast.length > 2 ? poly(hull(cast)) : "");
      // a part is drawn after every part it overlaps on screen that is wholly behind it; ties go by depth
      const spans = new Map<string, [number, number]>();
      const span = (i: number, a: V3): [number, number] => { const key = i + "|" + a.map((k) => k.toFixed(3)); let r = spans.get(key);
        if (!r) { r = [1e9, -1e9]; for (const q of sl[i]) { const t = dot(q, a); r[0] = Math.min(r[0], t); r[1] = Math.max(r[1], t); } spans.set(key, r); } return r; };
      /** For turned parts: is there a clear gap along one of their own axes? true: i is behind j; false: in front; null: no gap, or gaps that disagree. */
      const apart = (i: number, j: number): boolean | null => {
        let r: boolean | null = null;
        for (const a of turned[i].concat(turned[j])) {
          const d = dot(a, VIEW); if (Math.abs(d) < 0.02) continue;
          const [i0, i1] = span(i, a), [j0, j1] = span(j, a), low = i1 <= j0 + E, high = j1 <= i0 + E;
          if (low === high) continue;
          if (r !== null && r !== (low === d > 0)) return null;
          r = low === d > 0;
        }
        return r;
      };
      const after: number[][] = Array.from({ length: n }, () => []), need = new Array(n).fill(0);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        if (els[i].p.on || els[j].p.on) continue;
        const A = sb[i], B = sb[j];
        if (A[2] < B[0] || B[2] < A[0] || A[3] < B[1] || B[3] < A[1]) continue;
        // a detail and a part not on its face: which side of the face the part is on decides
        const pl = (d: number, o: number): number => { const n = nm[d]!, c = p0[d]; let lo = 1e9, hi = -1e9;
          for (const q of sl[o]) { const t = (q[0] - c[0]) * n[0] + (q[1] - c[1]) * n[1] + (q[2] - c[2]) * n[2]; lo = Math.min(lo, t); hi = Math.max(hi, t); }
          return hi <= 0.05 ? 1 : lo >= -0.05 ? -1 : 0; };
        const side = nm[i] && !nm[j] ? pl(i, j) : nm[j] && !nm[i] ? -pl(j, i) : 0; // 1: j is behind i's face (i after j)
        if (side === 1) { after[j].push(i); need[i]++; continue; }
        if (side === -1) { after[i].push(j); need[j]++; continue; }
        const ij = behind(wb[i], wb[j]), ji = behind(wb[j], wb[i]);
        const first = ij !== ji ? ij : ij ? null : apart(i, j);
        if (first === true) { after[i].push(j); need[j]++; } else if (first === false) { after[j].push(i); need[i]++; }
      }
      const done = els.map((e) => !!e.p.on), idx: number[] = [];
      for (let k = 0; k < n; k++) {
        let pick = -1;
        for (let i = 0; i < n; i++) if (!done[i] && need[i] === 0 && (pick < 0 || dep[i] < dep[pick])) pick = i;
        if (pick < 0) for (let i = 0; i < n; i++) if (!done[i] && (pick < 0 || dep[i] < dep[pick])) pick = i; // a cycle: break it by depth
        if (pick < 0) break; // only `on` parts are left, and they went in with theirs
        done[pick] = true; idx.push(pick);
        for (let j = pick + 1; j < n && els[j].p.on; j++) idx.push(j);
        for (const j of after[pick]) need[j]--;
      }
      const key = idx.join(",");
      if (key !== order) { order = key; for (const i of idx) svg.appendChild(els[i].g); }
    };

    const loop = register(stage, (dt) => { let m = false; for (const x of sp) m = stepS(x, dt) || m; if (colour) { m = stepS(lx, dt) || m; m = stepS(ly, dt) || m; } draw(); return m; });
    bag.add(loop.unregister);
    const A = s.act;
    const aimUnwrap = (deg: number) => { const cur = sp[0].t; let d = deg - cur; d = ((d + 540) % 360) - 180; return cur + d; };
    const move = (q: Vec2) => {
      lx.t = q[0]; ly.t = q[1];
      if (A.k === "field") {
        const [wx, wy] = unproj(C, q[0], q[1], A.z ?? 0), R = A.R ?? 30;
        A.at.forEach((p, i) => { sp[i].t = clamp(1 - Math.hypot(p[0] - wx, p[1] - wy) / R, 0, 1) ** 1.3; });
      } else if (A.k === "near") {
        const c = PV(A.c), r0 = A.r0 ?? 50, r1 = A.r1 ?? 190;
        sp[0].t = clamp((r1 - Math.hypot(q[0] - c[0], q[1] - c[1])) / (r1 - r0), 0, 1);
      } else if (A.k === "side") {
        const c = PV(A.c); sp[0].t = clamp((q[0] - c[0]) / (A.span ?? 110), -1, 1);
      } else if (A.k === "sweep" || A.k === "pick") {
        const f = PV(A.from), t = PV(A.to), dx = t[0] - f[0], dy = t[1] - f[1];
        const along = clamp(((q[0] - f[0]) * dx + (q[1] - f[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        if (A.k === "sweep") { const k = Math.round(along * A.n); sp.forEach((x, i) => { x.t = i < k ? 1 : 0; }); }
        else { const k = Math.min(A.n - 1, Math.floor(along * A.n)); sp.forEach((x, i) => { x.t = i === k ? 1 : 0; }); }
      } else if (A.k === "aim") {
        const c = PV(A.c), [wx, wy] = unproj(C, q[0], q[1], A.c[2]);
        if (Math.hypot(q[0] - c[0], q[1] - c[1]) > 8) sp[0].t = aimUnwrap((Math.atan2(wy - A.c[1], wx - A.c[0]) * 180) / Math.PI);
      }
      loop.wake();
    };
    bag.add(pointer(stage, { move, leave: () => { lx.t = LREST[0]; ly.t = LREST[1]; sp.forEach((x, i) => { x.t = s.act.k === "aim" ? x.t : rest[i]; }); loop.wake(); } }));
    draw();
    bag.add(() => svg.replaceChildren());
    return bag.dispose;
  };
  return define(id, label, Object.assign(engine, { paints: true }));
}

/* Helpers for writing parts */
export const box = (a: V3, b: V3, o: Partial<Common> & { r?: number } = {}): Part => ({ k: "box", a, b, ...o });
/** Enough sides for a round part to read as round at its size; fewer than 8 sides is a deliberate polygon (a hex nut) and is kept. */
export const smooth = (n: number, r: number): number => (n < 8 ? n : Math.max(n, Math.min(72, Math.round(10 + 4.5 * r))));
export const cyl = (c: V3, r: number, h: number, o: Partial<Common> & { axis?: Axis; n?: number } = {}): Part => ({ k: "cyl", c, r, h, ...o });
export const face = (pts: V3[], o: Partial<Common> = {}): Part => ({ k: "face", pts, ...o });
export const line = (pts: V3[], o: Partial<Common> = {}): Part => ({ k: "line", cls: "nf", ...o, pts });
/** A Sculta mesh (see src/meshes) placed at `at`, scaled by `s` and turned `rz` degrees about z, then posed like any part.
    `crease`: the angle in degrees between faces above which their shared edge is drawn (default 38). */
/** Unpacks a mesh as tools/meshes.mjs packs it (see there); a mesh given as { v, f } is used as it is. */
const unpacked = new WeakMap<object, { v: number[]; f: number[] }>();
const unpack = (m: { q: string } | { v: number[]; f: number[] }): { v: number[]; f: number[] } => {
  if ("v" in m) return m;
  const hit = unpacked.get(m);
  if (hit) return hit;
  const b = atob(m.q);
  let i = 0;
  const get = (): number => { let n = 0, s = 1, c: number; do { c = b.charCodeAt(i++); n += (c & 127) * s; s *= 128; } while (c & 128); return n % 2 ? -(n + 1) / 2 : n / 2; };
  const nv = get(), nt = get(), v: number[] = [], f: number[] = [], pv = [0, 0, 0];
  for (let j = 0; j < nv; j++) for (let k = 0; k < 3; k++) { pv[k] += get(); v.push(pv[k] / 100); }
  let pa = 0;
  for (let t = 0; t < nt; t++) { pa += get(); f.push(pa, pa + get(), pa + get()); }
  const r = { v, f };
  unpacked.set(m, r);
  return r;
};
export const mesh = (mm: { q: string } | { v: number[]; f: number[] }, o: Partial<Common> & { at?: V3; s?: number | V3; rz?: number; rx?: number; crease?: number } = {}): Part => {
  const m = unpack(mm);
  const at = o.at ?? [0, 0, 0], sc: V3 = typeof o.s === "object" ? o.s : [o.s ?? 1, o.s ?? 1, o.s ?? 1], v: V3[] = [];
  for (let i = 0; i < m.v.length; i += 3) {
    let q: V3 = [m.v[i] * sc[0], m.v[i + 1] * sc[1], m.v[i + 2] * sc[2]];
    if (o.rx) q = rot(q, "x", o.rx, [0, 0, 0]);
    if (o.rz) q = rot(q, "z", o.rz, [0, 0, 0]);
    v.push([q[0] + at[0], q[1] + at[1], q[2] + at[2]]);
  }
  const { at: _a, s: _s, rz: _r, rx: _x, ...rest } = o;
  return { k: "mesh", v, f: m.f, ...rest };
};
/** A flat rectangle at height z, or on a vertical plane when `on` is "x" (x fixed) or "y" (y fixed). */
export const rect = (x0: number, y0: number, x1: number, y1: number, z: number, o: Partial<Common> = {}): Part => face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], o);
export const lift = (h: number) => (v: number): Pose => ({ t: [0, 0, h * v] });
export const slide = (dx: number, dy: number, dz = 0) => (v: number): Pose => ({ t: [dx * v, dy * v, dz * v] });
export const hinge = (axis: Axis, at: V3, deg: number) => (v: number): Pose => ({ axis, at, deg: deg * v });
export const on = (v: number) => v > 0.5;
/** A hollow box: thin walls of thickness t, leaving out the sides named in `open` ("x-","x+","y-","y+","z-","z+"). */
export const shell = (a: V3, b: V3, t: number, open: string[], o: Partial<Common> & { r?: number } = {}): Part[] => {
  const [x0, y0, z0] = a, [x1, y1, z1] = b, r = o.r ?? 0.5, w: [string, V3, V3][] = [
    ["z-", [x0, y0, z0], [x1, y1, z0 + t]], ["z+", [x0, y0, z1 - t], [x1, y1, z1]],
    ["y-", [x0, y0, z0], [x1, y0 + t, z1]], ["y+", [x0, y1 - t, z0], [x1, y1, z1]],
    ["x-", [x0, y0, z0], [x0 + t, y1, z1]], ["x+", [x1 - t, y0, z0], [x1, y1, z1]]];
  return w.filter(([s]) => !open.includes(s)).map(([, p, q]) => box(p, q, { ...o, r }));
};
