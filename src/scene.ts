/* A scene: a drawing written as parts and one behaviour, instead of a hand-written engine.
   Parts are blocks, cylinders, flat faces and lines in world units (z up). A behaviour turns the pointer
   into one value per unit (0..1, or degrees for aim); each part reads its unit's value to lift, slide,
   turn about a hinge, or light. The scene sorts the parts back to front every frame, fits itself to the
   frame and plays with Hairline's tour. */
import { Cam, proj, fit, unproj, clamp, hull, poly, open, rrect, circ, mk, register, pointer, disposer, spring, stepS, define, type Els, type Vec3, type Vec2, type Ring, type Spring } from "./kit";

export type V3 = Vec3;
export type Axis = "x" | "y" | "z";
/** Where a part goes for its unit's value: turned about `at` on `axis` by `deg`, then moved by `t`. */
export type Pose = { t?: V3; axis?: Axis; deg?: number; at?: V3 };
type Common = { u?: number; pose?: (v: number) => Pose; hi?: (v: number) => boolean; cls?: string; bias?: number; side?: Axis | "-x" | "-y" | "-z" };
/* side: a detail drawn on a face that looks toward +side (see scenes/_kit.ts). It is hidden while that face turns away,
   and it is drawn after anything wholly behind its face and before anything wholly in front of it. */
export type Part =
  | (Common & { k: "box"; a: V3; b: V3; r?: number })
  | (Common & { k: "cyl"; c: V3; r: number; h: number; axis?: Axis; n?: number })
  | (Common & { k: "face"; pts: V3[] })
  | (Common & { k: "line"; pts: V3[] });

export type Behaviour =
  | { k: "field"; at: V3[]; R?: number; z?: number }          // value per unit: nearness of the pointer on the ground plane
  | { k: "near"; c: V3; r0?: number; r1?: number }           // one unit: how near the pointer is to c on screen
  | { k: "side"; c: V3; span?: number }                     // one unit, -1..1: the pointer left or right of c on screen
  | { k: "sweep"; from: V3; to: V3; n: number }             // units 0..n-1: on up to the pointer's place along from..to
  | { k: "pick"; from: V3; to: V3; n: number }              // units 0..n-1: the one nearest the pointer along from..to is on
  | { k: "aim"; c: V3 };                                     // one unit, degrees: the pointer's bearing about c on the ground

export type Spec = { id: string; label: string; parts: Part[]; act: Behaviour; rest?: number[]; units?: number; stiff?: number };

const ZF = Math.sqrt(1 - 0.25);
const rot = (p: V3, axis: Axis, deg: number, at: V3): V3 => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const x = p[0] - at[0], y = p[1] - at[1], z = p[2] - at[2];
  const q: V3 = axis === "z" ? [x * c - y * s, x * s + y * c, z] : axis === "x" ? [x, y * c - z * s, y * s + z * c] : [x * c + z * s, y, -x * s + z * c];
  return [q[0] + at[0], q[1] + at[1], q[2] + at[2]];
};
const place = (p: V3, ps: Pose | null): V3 => {
  if (!ps) return p;
  let q = ps.deg && ps.axis ? rot(p, ps.axis, ps.deg, ps.at ?? [0, 0, 0]) : p;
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
    const ax = p.axis ?? "z", n = p.n ?? 40, V = viewIn(ps);
    const along = ax === "z" ? V[2] : ax === "x" ? V[0] : V[1], h = along >= 0 ? p.h : 0;
    const lo = circle(p.c, p.r, ax, 0, n), hi = circle(p.c, p.r, ax, p.h, n);
    const rim = circle(p.c, p.r, ax, h, n), cap = circle(p.c, Math.max(0.3, p.r - Math.min(1, p.r * 0.25)), ax, h, n);
    const edges = Math.abs(along) > 0.02 ? [rim.concat([rim[0]]).map((q) => place(q, ps))] : [];
    return { sil: lo.concat(hi).map((q) => place(q, ps)), edges, crease: p.r >= 1.6 ? cap.concat([cap[0]]).map((q) => place(q, ps)) : null, closed: true, solid: true };
  }
  return { sil: p.pts.map((q) => place(q, ps)), edges: [], crease: null, closed: p.k === "face", solid: false };
}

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

    const els = s.parts.map((p) => {
      const g = mk("g", {}, svg);
      const solid = p.k === "box" || p.k === "cyl";
      const main = mk("path", { class: p.cls ?? (p.k === "line" ? "nf" : "sil") }, g);
      const faint = /\blo\b/.test(p.cls ?? "");
      const ed = solid ? mk("path", { class: faint ? "nf lo" : "nf" }, g) : null;
      const cr = solid ? mk("path", { class: "nf lo" }, g) : null;
      return { p, g, main, ed, cr, base: p.cls ?? (p.k === "line" ? "nf" : "sil"), lit: false };
    });
    let order = "";
    type Box6 = [number, number, number, number, number, number];
    const E = 0.05;
    /** a is wholly behind b: on the far side along x or y, or under it. */
    const behind = (a: Box6, b: Box6) => a[3] <= b[0] + E || a[4] <= b[1] + E || a[5] <= b[2] + E;
    const draw = () => {
      const vals = sp.map((x) => x.x), n = els.length;
      const wb: Box6[] = [], sb: number[][] = [], dep: number[] = [], sl: V3[][] = [], nm: (V3 | null)[] = [], p0: V3[] = [];
      els.forEach((e, i) => {
        const ps = poseOf(e.p, vals), g = geom(e.p, ps);
        const sc = g.sil.map(PV);
        e.main.setAttribute("d", g.solid ? poly(hull(sc)) : g.closed ? poly(sc) : open(sc));
        if (e.ed) e.ed.setAttribute("d", g.edges.map((l) => open(l.map(PV))).join(""));
        if (e.cr) e.cr.setAttribute("d", g.crease && g.crease.length > 1 ? open(g.crease.map(PV)) : "");
        const lit = e.p.hi ? e.p.hi(sp[e.p.u ?? 0]?.t ?? 0) : false;
        // a faint line that lights loses its faintness, or the lit colour would not show
        if (lit !== e.lit) { e.lit = lit; e.main.classList.toggle("hi", lit); e.ed?.classList.toggle("hi", lit); if (/\blo\b/.test(e.base)) e.main.classList.toggle("lo", !lit); }
        sl[i] = g.sil; nm[i] = null;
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
      // a part is drawn after every part it overlaps on screen that is wholly behind it; ties go by depth
      const after: number[][] = Array.from({ length: n }, () => []), need = new Array(n).fill(0);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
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
        if (ij && !ji) { after[i].push(j); need[j]++; } else if (ji && !ij) { after[j].push(i); need[i]++; }
      }
      const done = new Array(n).fill(false), idx: number[] = [];
      for (let k = 0; k < n; k++) {
        let pick = -1;
        for (let i = 0; i < n; i++) if (!done[i] && need[i] === 0 && (pick < 0 || dep[i] < dep[pick])) pick = i;
        if (pick < 0) for (let i = 0; i < n; i++) if (!done[i] && (pick < 0 || dep[i] < dep[pick])) pick = i; // a cycle: break it by depth
        done[pick] = true; idx.push(pick);
        for (const j of after[pick]) need[j]--;
      }
      const key = idx.join(",");
      if (key !== order) { order = key; for (const i of idx) svg.appendChild(els[i].g); }
    };

    const loop = register(stage, (dt) => { let m = false; for (const x of sp) m = stepS(x, dt) || m; draw(); return m; });
    bag.add(loop.unregister);
    const A = s.act;
    const aimUnwrap = (deg: number) => { const cur = sp[0].t; let d = deg - cur; d = ((d + 540) % 360) - 180; return cur + d; };
    const move = (q: Vec2) => {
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
    bag.add(pointer(stage, { move, leave: () => { sp.forEach((x, i) => { x.t = s.act.k === "aim" ? x.t : rest[i]; }); loop.wake(); } }));
    draw();
    bag.add(() => svg.replaceChildren());
    return bag.dispose;
  };
  return define(id, label, engine);
}

/* Helpers for writing parts */
export const box = (a: V3, b: V3, o: Partial<Common> & { r?: number } = {}): Part => ({ k: "box", a, b, ...o });
export const cyl = (c: V3, r: number, h: number, o: Partial<Common> & { axis?: Axis; n?: number } = {}): Part => ({ k: "cyl", c, r, h, ...o });
export const face = (pts: V3[], o: Partial<Common> = {}): Part => ({ k: "face", pts, ...o });
export const line = (pts: V3[], o: Partial<Common> = {}): Part => ({ k: "line", cls: "nf", ...o, pts });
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
