import { box, cyl, face, line, lift, slide, hinge, on, type Spec, type V3, type Part, type Pose } from "../scene";
import { trace, panel, disc, strokes, screw, corners, knob, arc } from "./_kit";

const all = (parts: Part[], o: Partial<Part>): Part[] => parts.map((p) => ({ ...p, ...o }) as Part);
const turnZ = (c: V3, k = 1) => (v: number): Pose => ({ axis: "z", at: c, deg: v * k });
/** A point on a quad by its two fractions: corners in order a, b, c, d. */
const quadPt = (q: V3[], s: number, t: number): V3 => {
  const lerp = (p: V3, r: V3, k: number): V3 => [p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k, p[2] + (r[2] - p[2]) * k];
  return lerp(lerp(q[0], q[1], s), lerp(q[3], q[2], s), t);
};
/** Grid lines across a quad: nu lines one way and nv the other, lifted toward n. */
const grid = (q: V3[], nu: number, nv: number, o: Partial<Part> = {}, n: V3 = [0, 0, 0]): Part[] => {
  const L = (p: V3): V3 => [p[0] + n[0], p[1] + n[1], p[2] + n[2]], out: Part[] = [];
  for (let i = 1; i < nu; i++) out.push(line([L(quadPt(q, i / nu, 0)), L(quadPt(q, i / nu, 1))], { cls: "nf lo", ...o } as object));
  for (let j = 1; j < nv; j++) out.push(line([L(quadPt(q, 0, j / nv)), L(quadPt(q, 1, j / nv))], { cls: "nf lo", ...o } as object));
  return out;
};
/** A window or band on an upright cylinder: arcs at z0 and z1 between a0 and a1 degrees, and the uprights between them. */
const band = (c: V3, r: number, a0: number, a1: number, z0: number, z1: number, o: Partial<Part> = {}): Part[] => {
  const at = (a: number, z: number): V3 => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180), z];
  return [line(arc([c[0], c[1], z0], r, a0, a1, "xy", 8), { cls: "nf", ...o } as object), line(arc([c[0], c[1], z1], r, a0, a1, "xy", 8), { cls: "nf", ...o } as object),
    line([at(a0, z0), at(a0, z1)], { cls: "nf", ...o } as object), line([at(a1, z0), at(a1, z1)], { cls: "nf", ...o } as object)];
};

/* Windmill: a tapered smock mill with lattice sails that turn to follow the pointer around the hub. */
const hub: V3 = [20, 40, 62];
export const windmill = (): Spec => {
  const yF = (t: number) => 34 - 6 * t, xF = (t: number) => 34 - 6 * t;
  return {
    id: "windmill", label: "A smock windmill whose four lattice sails turn to follow the pointer around the hub.",
    act: { k: "aim", c: [20, 20, 0] }, rest: [20],
    parts: [
      box([-2, -2, 0], [42, 42, 4], { r: 1 }), ...strokes("y", 42, -2, 1.3, 42, 2.7, 1),
      face([[6, 34, 4], [34, 34, 4], [28, 28, 56], [12, 28, 56]]), face([[34, 6, 4], [34, 34, 4], [28, 28, 56], [28, 12, 56]]),
      ...[10, 16, 22, 28, 34, 40, 46, 52].flatMap((z): Part[] => { const t = (z - 4) / 52;
        return [line([[6 + 6 * t, yF(t) + 0.1, z], [34 - 6 * t, yF(t) + 0.1, z]], { cls: "nf lo" }), line([[xF(t) + 0.1, 6 + 6 * t, z], [xF(t) + 0.1, 34 - 6 * t, z]], { cls: "nf lo" })]; }),
      face([[15, 33.6, 4], [25, 33.6, 4], [25, 33.6, 14], ...arc([20, 33.6, 14], 5, 0, 180, "xz", 8).slice(1)], { cls: "nf" }),
      knob("y", 33.6, 23.5, 9, 0.5, 0.5, { n: 8 }),
      face([[17, 30.7, 36], [23, 30.7, 36], [23, 30.7, 43], [17, 30.7, 43]], { cls: "nf" }), line([[20, 30.8, 36], [20, 30.8, 43]], { cls: "nf lo" }),
      face([[31.8, 17, 24], [31.8, 23, 24], [31.8, 23, 30], [31.8, 17, 30]], { cls: "nf" }),
      box([10, 10, 56], [30, 30, 58], { r: 1 }),
      face([[12, 28, 58], [28, 28, 58], [24, 24, 68], [16, 24, 68]]), face([[28, 12, 58], [28, 28, 58], [24, 24, 68], [24, 16, 68]]),
      face([[16, 24, 68], [24, 24, 68], [20, 20, 72]]), face([[24, 16, 68], [24, 24, 68], [20, 20, 72]]),
      cyl([20, 20, 71], 1, 3, { n: 10 }),
      box([18, 30, 60], [22, 38, 64], { r: 0.5 }), cyl([20, 38, 62], 3, 2.5, { axis: "y", n: 18 }),
      ...[0, 90, 180, 270].flatMap((a): Part[] => { const o = { pose: (v: number): Pose => ({ axis: "y", at: hub, deg: a - v * 2 }) }, y = 39.5;
        return [
          box([22, 39.6, 61.3], [56, 40.6, 62.7], { r: 0.4, ...o }),
          face([[27, y, 62], [54, y, 62], [54, y, 69], [27, y, 67]], { cls: "nf", ...o }),
          ...[31.5, 36, 40.5, 45, 49.5].map((x): Part => line([[x, y + 0.05, 62], [x, y + 0.05, 67 + ((x - 27) / 27) * 2]], { cls: "nf lo", ...o })),
          line([[27, y + 0.05, 64.6], [54, y + 0.05, 65.6]], { cls: "nf lo", ...o }),
        ]; }),
      cyl([20, 40.6, 62], 1.6, 1.4, { axis: "y", n: 12 }),
    ],
  };
};

/* Lighthouse: a banded lighthouse with a gallery and lantern; the lamp's beam swings to the pointer. */
export const lighthouse = (): Spec => ({
  id: "lighthouse", label: "A lighthouse whose beam swings round to wherever the pointer is.",
  act: { k: "aim", c: [20, 20, 70] }, rest: [-40],
  parts: [
    cyl([20, 20, 0], 18, 3, { n: 48 }),
    ...Array.from({ length: 5 }, (_, i): Part => cyl([20, 20, 3 + i * 11.2], 13 - i * 0.8, 11.2, { n: 44, cls: i % 2 ? "sil" : "sil" })),
    ...band([20, 20, 0], 13.05, 30, 60, 3, 11, {}), line([[20 + 13.05 * Math.cos(0.785), 20 + 13.05 * Math.sin(0.785), 3], [20 + 13.05 * Math.cos(0.785), 20 + 13.05 * Math.sin(0.785), 11]], { cls: "nf lo" }),
    box([18, 32, 0], [32, 36, 1.5], { r: 0.4 }),
    ...[[20, 1], [32, 3], [44, 4]].flatMap(([z, k]): Part[] => band([20, 20, 0], 12.9 - k * 0.8 + 0.1, 35 + k * 6, 55 + k * 6, z, z + 4)),
    cyl([20, 20, 59], 14.5, 1.6, { n: 48 }),
    line(arc([20, 20, 64], 14.2, -60, 150, "xy", 24), { cls: "nf" }),
    ...Array.from({ length: 9 }, (_, i): Part => { const t = ((-60 + i * 26.25) * Math.PI) / 180; return line([[20 + 14.2 * Math.cos(t), 20 + 14.2 * Math.sin(t), 60.6], [20 + 14.2 * Math.cos(t), 20 + 14.2 * Math.sin(t), 64]], { cls: "nf lo" }); }),
    cyl([20, 20, 60.6], 8, 1.6, { n: 32 }), cyl([20, 20, 62.2], 7, 9, { n: 28 }),
    ...[-10, 30, 70, 110].map((a): Part => { const t = (a * Math.PI) / 180; return line([[20 + 7.05 * Math.cos(t), 20 + 7.05 * Math.sin(t), 62.2], [20 + 7.05 * Math.cos(t), 20 + 7.05 * Math.sin(t), 71.2]], { cls: "nf lo" }); }),
    cyl([20, 20, 71.2], 9, 1.4, { n: 32 }), cyl([20, 20, 72.6], 7, 2, { n: 28 }), cyl([20, 20, 74.6], 4.4, 1.8, { n: 22 }), cyl([20, 20, 76.4], 1.6, 1.4, { n: 12 }),
    line([[20, 20, 77.8], [20, 20, 83]]),
    face([[27, 20, 66], [70, 6, 61], [70, 34, 73]], { cls: "nf hi", pose: turnZ([20, 20, 0]) }),
  ],
});

/* Crane: a lattice tower crane whose jib turns to point where the pointer is, the hook hanging below. */
export const crane = (): Spec => {
  const zig = (a: V3, b: V3, n: number, off: V3, o: Partial<Part> = {}): Part => line(Array.from({ length: n + 1 }, (_, i): V3 => { const t = i / n, k = i % 2 ? 1 : 0; return [a[0] + (b[0] - a[0]) * t + off[0] * k, a[1] + (b[1] - a[1]) * t + off[1] * k, a[2] + (b[2] - a[2]) * t + off[2] * k]; }), { cls: "nf lo", ...o } as object);
  const T = { pose: turnZ([20, 20, 0]) };
  return {
    id: "crane", label: "A tower crane whose jib turns to point where the pointer is, the hook hanging below.",
    act: { k: "aim", c: [20, 20, 70] }, rest: [-30],
    parts: [
      box([6, 6, 0], [34, 34, 4], { r: 0.6 }), box([10, 10, 4], [16, 16, 7], { r: 0.4 }), box([24, 24, 4], [30, 30, 7], { r: 0.4 }),
      box([16, 16, 4], [24, 24, 70], { r: 0.3 }),
      ...Array.from({ length: 6 }, (_, i): Part[] => [
        line([[16.5, 24.1, 6 + i * 10.8], [23.5, 24.1, 16.8 + i * 10.8]], { cls: "nf lo" }), line([[24.1, 23.5, 6 + i * 10.8], [24.1, 16.5, 16.8 + i * 10.8]], { cls: "nf lo" }),
        line([[16.5, 24.1, 16.8 + i * 10.8], [23.5, 24.1, 16.8 + i * 10.8]], { cls: "nf lo" }), line([[24.1, 16.5, 16.8 + i * 10.8], [24.1, 23.5, 16.8 + i * 10.8]], { cls: "nf lo" }),
      ]).flat(),
      ...all([
        cyl([20, 20, 70], 6, 2.4, { n: 28 }),
        box([14, 14, 72.4], [26, 26, 75], { r: 0.5 }),
        box([24, 26, 72], [32, 33, 79], { r: 1 }), panel("y", 33, 25.5, 74.5, 30.5, 78, { r: 0.5 }), panel("x", 32, 27.5, 74.5, 31.5, 78, { r: 0.4, cls: "nf lo" }),
        box([-12, 18, 75], [90, 19, 76], { r: 0.2 }), box([-12, 21, 75], [90, 22, 76], { r: 0.2 }), box([22, 19.5, 80.5], [88, 20.5, 81.5], { r: 0.2 }),
        zig([22, 22, 76], [88, 22, 76], 16, [0, -2, 5]), zig([22, 18, 76], [88, 18, 76], 16, [0, 2, 5]),
        box([-14, 14, 68], [-2, 26, 75], { r: 0.5 }), ...[-11, -8, -5].map((x): Part => trace("y", 26, [[x, 68.5], [x, 74.5]], { cls: "nf lo" })),
        box([18.5, 18.5, 75], [21.5, 21.5, 90], { r: 0.4 }), cyl([20, 20, 90], 1.6, 1.4, { n: 10 }),
        line([[20, 20, 90], [86, 20, 81.5]], { cls: "nf" }), line([[20, 20, 90], [-10, 20, 76]], { cls: "nf" }),
        box([66, 17, 73], [74, 23, 75], { r: 0.5 }),
        line([[69, 20, 73], [69, 20, 44]], { cls: "nf lo" }), line([[71, 20, 73], [71, 20, 44]], { cls: "nf lo" }),
        box([66.5, 18, 38], [73.5, 22, 44], { r: 1 }), cyl([70, 22, 41], 1.2, 0.6, { axis: "y", n: 10 }),
        line([[70, 20, 38], [70, 20, 35], ...arc([68, 20, 33], 2, 0, -200, "xz", 8)]),
      ], T),
    ],
  };
};

/* Drawbridge: a bascule bridge between stone abutments; its two railed leaves rise as the pointer nears. */
export const drawbridge = (): Spec => {
  const leaf = (x0: number, x1: number, p: (v: number) => Pose): Part[] => {
    const o = { pose: p };
    return [
      box([x0, 2, 13], [x1, 28, 16], { r: 0.5, ...o, hi: on }),
      line([[x0 + 1, 15, 16.1], [x0 + 5, 15, 16.1]], { cls: "nf lo", ...o }), line([[x0 + 10, 15, 16.1], [x0 + 15, 15, 16.1]], { cls: "nf lo", ...o }), line([[x0 + 20, 15, 16.1], [x1 - 2, 15, 16.1]], { cls: "nf lo", ...o }),
      ...[3, 27].flatMap((y): Part[] => [
        line([[x0, y, 22], [x1, y, 22]], { cls: "nf", ...o }), line([[x0, y, 19], [x1, y, 19]], { cls: "nf lo", ...o }),
        ...Array.from({ length: 6 }, (_, i): Part => line([[x0 + 2 + i * 5, y, 16], [x0 + 2 + i * 5, y, 22]], { cls: "nf", ...o })),
      ]),
    ];
  };
  const Lp = hinge("y", [22, 15, 16], -62), Rp = hinge("y", [78, 15, 16], 62);
  return {
    id: "drawbridge", label: "A drawbridge whose two railed leaves rise as the pointer nears.",
    act: { k: "near", c: [50, 15, 16] },
    parts: [
      ...[0, 1, 2].map((i): Part => line(Array.from({ length: 13 }, (_, k): V3 => [24 + k * 4.4, 36 + i * 5, Math.sin(k * 1.4 + i) * 0.5]), { cls: "nf lo" })),
      ...[[0, 22], [78, 100]].flatMap(([x0, x1]): Part[] => [
        box([x0, 0, 0], [x1, 30, 16], { r: 0.6 }),
        ...strokes("y", 30, x0, 4, x1, 12, 3), ...strokes("x", x1, 0, 4, 30, 12, 3),
      ]),
      ...[[18, -2], [78, -2], [18, 28], [78, 28]].flatMap(([x, y]): Part[] => [box([x, y, 16], [x + 4, y + 4, 40], { r: 0.4 }), box([x - 0.6, y - 0.6, 40], [x + 4.6, y + 4.6, 42], { r: 0.4 }), cyl([x + 2, y + 2, 42], 1.2, 2.2, { n: 10 })]),
      box([18, -1, 36], [22, 31, 38], { r: 0.4 }), box([78, -1, 36], [82, 31, 38], { r: 0.4 }),
      ...leaf(22, 50, Lp), ...leaf(50, 78, Rp),
    ],
  };
};

/* Tent: a ridge tent with poles and guy lines; its door flap folds back as the pointer nears, a sleeping bag inside. */
export const tent = (): Spec => ({
  id: "tent", label: "A ridge tent whose door flap folds back as the pointer nears, a sleeping bag inside.",
  act: { k: "near", c: [56, 20, 14] },
  parts: [
    face([[-8, -8, 0], [72, -8, 0], [72, 48, 0], [-8, 48, 0]], { cls: "nf lo" }),
    box([20, 14, 0], [50, 26, 3], { r: 3 }), cyl([22, 20, 3], 3, 1.2, { n: 14 }),
    face([[0, 0, 0], [56, 0, 0], [56, 20, 30], [0, 20, 30]]),
    face([[0, 40, 0], [56, 40, 0], [56, 20, 30], [0, 20, 30]]),
    ...[14, 28, 42].map((x): Part => line([[x, 40, 0], [x, 20, 30]], { cls: "nf lo" })),
    line([[0, 39, 1.5], [56, 39, 1.5]], { cls: "nf lo" }),
    face([[56, 0, 0], [56, 40, 0], [56, 20, 30]], { cls: "nf lo" }),
    face([[56, 20, 0], [56, 40, 0], [56, 20, 30]], { pose: hinge("z", [56, 40, 0], -150), hi: on, bias: 2 }),
    line([[56.1, 34, 4], [56.1, 36, 4]], { cls: "nf lo", pose: hinge("z", [56, 40, 0], -150), bias: 2.1 }),
    face([[56, 0, 0], [56, 20, 0], [56, 20, 30]], { bias: 2 }),
    line([[56.1, 20, 0], [56.1, 20, 30]], { cls: "nf", bias: 2.2 }),
    cyl([56.5, 20, 0], 0.6, 32, { n: 8, bias: 2.3 }), cyl([-0.5, 20, 0], 0.6, 32, { n: 8 }),
    line([[56.5, 20, 31], [68, 20, 0]]), line([[-0.5, 20, 31], [-8, 20, 0]]),
    line([[28, 40, 14], [30, 50, 0]], { cls: "nf lo" }), line([[10, 40, 4], [8, 46, 0]], { cls: "nf lo" }), line([[46, 40, 4], [48, 46, 0]], { cls: "nf lo" }),
    ...[[68, 20], [30, 50], [8, 46], [48, 46]].map(([x, y]): Part => line([[x - 1, y, 1.5], [x, y, 0], [x, y, -0.5]], { cls: "nf" })),
  ],
});

/* Sailboat: a dinghy with mainsail, jib and rudder that heels over toward the side the pointer is on. */
const heel = (v: number): Pose => ({ axis: "x", at: [0, 12, 0], deg: 18 * v });
export const sailboat = (): Spec => ({
  id: "sailboat", label: "A sailing dinghy that heels over toward the side the pointer is on.",
  act: { k: "side", c: [30, 12, 20] },
  parts: [
    ...[0, 1, 2, 3].map((i): Part => line(Array.from({ length: 11 }, (_, k): V3 => [-10 + k * 9, -6 + i * 11, Math.sin(k * 1.3 + i) * 0.5]), { cls: "nf lo" })),
    ...all([
      face([[0, 12, 8], [10, 4, 8], [56, 4, 8], [66, 12, 8], [56, 20, 8], [10, 20, 8]]),
      face([[10, 4, 8], [56, 4, 8], [52, 8, 0], [14, 8, 0]]), face([[10, 20, 8], [56, 20, 8], [52, 16, 0], [14, 16, 0]]),
      face([[56, 4, 8], [66, 12, 8], [56, 20, 8], [52, 16, 0], [52, 8, 0]]),
      line([[2, 12, 8.1], [11, 5.5, 8.1], [55, 5.5, 8.1], [64, 12, 8.1], [55, 18.5, 8.1], [11, 18.5, 8.1], [2, 12, 8.1]], { cls: "nf lo" }),
      face([[14, 7, 8.1], [36, 7, 8.1], [36, 17, 8.1], [14, 17, 8.1]], { cls: "nf" }),
      box([64, 11.4, -6], [66, 12.6, 8], { r: 0.3 }), line([[64, 12, 9], [72, 12, 11]], { cls: "nf" }),
      box([28, 11.4, -8], [34, 12.6, 0], { r: 0.3 }),
      box([30, 11, 8], [32, 13, 72], { r: 0.5 }), box([31, 11.5, 17], [60, 12.5, 18.4], { r: 0.4 }),
      line([[31, 12, 72], [2, 12, 8.5]], { cls: "nf" }),
      face([[33, 12, 19], [33, 12, 70], [60, 12, 19]]),
      ...[30, 42, 54].map((z): Part => line([[33, 12.1, z], [33 + (60 - 33) * (70 - z) / 51, 12.1, z - 2]], { cls: "nf lo" })),
      disc("y", 12.1, 40, 58, 2.6, { cls: "nf lo", n: 16 }),
      face([[29, 12, 20], [29, 12, 64], [5, 12, 11]], { cls: "nf lo" }),
      line([[60, 12, 19], [62, 12, 8.5]], { cls: "nf lo" }),
    ], { pose: heel, hi: (v) => Math.abs(v) > 0.6 }),
  ],
});

/* Seesaw: a playground seesaw with seats and handles that tips down toward the side the pointer is on. */
const tilt = (v: number): Pose => ({ axis: "y", at: [40, 10, 14], deg: -14 * v });
export const seesaw = (): Spec => ({
  id: "seesaw", label: "A seesaw that tips down toward the side the pointer is on.",
  act: { k: "side", c: [40, 10, 14] },
  parts: [
    box([30, 0, -1], [50, 20, 0], { r: 1 }),
    ...[2, 17].flatMap((y): Part[] => [box([35, y, 0], [37, y + 1.6, 13], { r: 0.4 }), box([43, y, 0], [45, y + 1.6, 13], { r: 0.4 })]),
    ...[2, 17].flatMap((y): Part[] => [box([34, y - 0.4, 0], [38, y + 2, 1], { r: 0.4 }), box([42, y - 0.4, 0], [46, y + 2, 1], { r: 0.4 })]),
    ...all([
      box([0, 6.5, 14], [80, 13.5, 16.5], { r: 1 }),
      ...[[2, 14], [64, 78]].flatMap(([x0, x1]): Part[] => [box([x0, 5.5, 16.5], [x1, 14.5, 18], { r: 1.2 }), ...strokes("z", 18, x0 + 2, 7, x1 - 2, 13, 3)]),
      ...[16, 61].flatMap((x): Part[] => [box([x, 9, 16.5], [x + 2, 11, 27], { r: 0.4 }), box([x - 0.5, 5, 26], [x + 2.5, 15, 28], { r: 0.8 })]),
    ], { pose: tilt, hi: (v) => Math.abs(v) > 0.6 }),
    cyl([40, 1, 14], 2.2, 18, { axis: "y", n: 16 }),
    ...[5, 75].map((x): Part => cyl([x, 10, 0], 3.2, 3, { n: 16 })),
  ],
});

/* Xylophone: a xylophone with its bars pinned on a frame and a pair of mallets; the bar under the pointer dips and lights. */
export const xylophone = (): Spec => ({
  id: "xylophone", label: "A xylophone: the bar under the pointer dips and lights, as if struck.",
  act: { k: "pick", from: [4, 20, 10], to: [92, 20, 10], n: 8 },
  parts: [
    box([0, 6, 0], [96, 9, 6], { r: 0.5 }), face([[0, 36, 0], [96, 30, 0], [96, 33, 6], [0, 39, 6]]),
    line([[0, 7.5, 6.1], [96, 7.5, 6.1]], { cls: "nf lo" }), line([[0, 37.5, 6.1], [96, 31.5, 6.1]], { cls: "nf lo" }),
    ...Array.from({ length: 8 }, (_, i): Part[] => { const x0 = 3 + i * 11.6, x1 = x0 + 9, y1 = 40 - i * 1.4, o = { u: i, pose: slide(0, 0, -1.5) };
      return [
        box([x0, 4, 6], [x1, y1, 9], { r: 1, ...o, hi: on }),
        disc("z", 9, (x0 + x1) / 2, 7.5, 0.7, { cls: "nf lo", n: 8, ...o }), disc("z", 9, (x0 + x1) / 2, y1 - 3, 0.7, { cls: "nf lo", n: 8, ...o }),
        trace("y", y1, [[x0 + 2, 7.5], [x1 - 2, 7.5]], { cls: "nf lo", ...o }),
      ]; }).flat(),
    ...[[46, 46], [52, 50]].flatMap(([y, x]): Part[] => [box([x + 10, y - 0.7, 10.3], [x + 40, y + 0.7, 11.7], { r: 0.6 }), cyl([x + 6.5, y, 11], 3.4, 3.4, { axis: "x", n: 20 })]),
  ],
});

/* Dominoes: a row of spotted dominoes that topple, one into the next, as far as the pointer. */
const pips: [number, number][][] = [[[0, 0]], [[-1, 1], [1, -1]], [[-1, 1], [0, 0], [1, -1]], [[-1, 1], [1, 1], [-1, -1], [1, -1]], [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]]];
export const dominoes = (): Spec => ({
  id: "dominoes", label: "A row of dominoes that topple, one into the next, as far as the pointer.",
  act: { k: "sweep", from: [0, 10, 10], to: [96, 10, 10], n: 9 },
  parts: [
    face([[-6, -2, 0], [104, -2, 0], [104, 22, 0], [-6, 22, 0]], { cls: "nf lo" }),
    ...Array.from({ length: 9 }, (_, i): Part[] => { const x = 4 + i * 11, o = { u: i, pose: hinge("y", [x + 3.5, 10, 0], 58) };
      return [
        box([x, 4, 0], [x + 3.5, 16, 22], { r: 0.6, ...o, hi: on }),
        line([[x + 3.62, 5, 11], [x + 3.62, 15, 11]], { cls: "nf lo", ...o }),
        disc("x", x + 3.5, 10, 11, 0.5, { cls: "nf lo", n: 8, ...o }),
        ...[pips[i % 5], pips[(i * 3 + 2) % 5]].flatMap((set, h): Part[] => set.map(([a, b]) => disc("x", x + 3.5, 10 + a * 2.8, (h ? 5.5 : 16.5) + b * 2.6, 0.75, { cls: "nf", n: 8, ...o }))),
      ]; }).flat(),
  ],
});

/* Telescope: a refractor with dew shield, focuser and finder on a braced tripod; it turns to look toward the pointer. */
export const telescope = (): Spec => ({
  id: "telescope", label: "A telescope on a tripod that turns to look toward the pointer.",
  act: { k: "aim", c: [20, 20, 40] }, rest: [-20],
  parts: [
    ...[[4, 10], [34, 8], [22, 38]].flatMap(([x, y]): Part[] => [line([[20, 20, 36], [x, y, 0]], { cls: "nf sil" }), line([[20 + (x - 20) * 0.02, 20 + (y - 20) * 0.02, 36], [x + 1, y + 1, 0]], { cls: "nf" }), cyl([x, y, -0.5], 1.4, 1, { n: 10 })]),
    face([[14.4, 16.5, 16], [26.2, 15.6, 16], [20.8, 26.3, 16]], { cls: "nf" }), disc("z", 16, 20, 19.5, 1.6, { cls: "nf lo", n: 10 }),
    cyl([20, 20, 34], 3.2, 3, { n: 18 }), cyl([20, 20, 37], 2, 3, { n: 14 }),
    ...all([
      box([17, 18, 39], [23, 22, 42], { r: 0.6 }),
      cyl([4, 20, 44], 3.6, 36, { axis: "x", n: 28 }), cyl([28, 20, 44], 5, 16, { axis: "x", n: 28 }), cyl([40, 20, 44], 5.4, 0.8, { axis: "x", n: 28 }),
      cyl([-3, 20, 44], 2.4, 7, { axis: "x", n: 16 }), cyl([-6, 20, 44], 1.4, 3, { axis: "x", n: 12 }), cyl([-1, 17, 44], 1, 6, { axis: "y", n: 10 }),
      cyl([-5.5, 20, 46], 1.2, 5, { n: 10 }), cyl([-5.5, 20, 51], 1.6, 1.6, { n: 12 }),
      box([8, 19.3, 47.6], [9, 20.7, 50], { r: 0.2 }), box([20, 19.3, 47.6], [21, 20.7, 50], { r: 0.2 }), cyl([6, 20, 50.5], 1.3, 17, { axis: "x", n: 12 }),
      ...[12, 18].map((x): Part => cyl([x, 20, 44], 3.8, 1, { axis: "x", n: 28 })),
    ], { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Fan: a desk fan with a wire guard that turns its head to blow toward the pointer. */
export const fan = (): Spec => ({
  id: "fan", label: "A desk fan that turns its head to blow toward the pointer.",
  act: { k: "aim", c: [20, 20, 0] }, rest: [45],
  parts: [
    cyl([20, 20, 0], 14, 2.4, { n: 44 }), cyl([20, 20, 2.4], 12, 1.4, { n: 40 }),
    ...[0, 1, 2].map((i): Part => panel("z", 3.8, 13 + i * 5, 25, 16.6 + i * 5, 29, { r: 0.6, cls: "nf lo" })),
    cyl([20, 20, 3.8], 2.4, 28, { n: 16 }), cyl([20, 20, 30], 3, 2, { n: 16 }), cyl([20, 20, 32], 1.6, 8, { n: 12 }),
    ...all([
      cyl([10, 20, 44], 5, 10, { axis: "x", n: 24 }), cyl([8, 20, 44], 3, 2, { axis: "x", n: 18 }), box([18, 18.5, 38], [21, 21.5, 41], { r: 0.4 }),
      cyl([22, 20, 44], 18, 0.6, { axis: "x", n: 56 }),
      ...[0, 120, 240].map((a): Part => face([[25, 20, 44], [25, 20 + 15 * Math.cos(((a + 22) * Math.PI) / 180), 44 + 15 * Math.sin(((a + 22) * Math.PI) / 180)], [25, 20 + 15 * Math.cos(((a - 18) * Math.PI) / 180), 44 + 15 * Math.sin(((a - 18) * Math.PI) / 180)]], { cls: "nf lo" })),
      cyl([22, 20, 44], 3, 4, { axis: "x", n: 18 }),
      cyl([28, 20, 44], 18, 0.6, { axis: "x", n: 56 }),
      ...[6, 10, 14].map((r): Part => disc("x", 28.6, 20, 44, r, { cls: "nf lo", n: 40 })),
      ...Array.from({ length: 12 }, (_, i): Part => { const t = (i * 30 * Math.PI) / 180; return trace("x", 28.6, [[20 + 4 * Math.cos(t), 44 + 4 * Math.sin(t)], [20 + 17.6 * Math.cos(t), 44 + 17.6 * Math.sin(t)]], { cls: "nf lo" }); }),
      cyl([28.6, 20, 44], 4, 1, { axis: "x", n: 20 }),
    ], { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Weathervane: an arrow with a feathered tail over the four points of the compass, on a tiled roof ridge. */
const letters: [number, number, [number, number][][]][] = [
  [1, 0, [[[0, -1], [0, 1], [1, -1], [1, 1]]]],
  [0, 1, [[[1, 1], [0, 1], [0, -1], [1, -1]], [[0, 0], [0.8, 0]]]],
  [-1, 0, [[[1, 1], [0, 1], [0, 0], [1, 0], [1, -1], [0, -1]]]],
  [0, -1, [[[0, 1], [0.25, -1], [0.5, 0.2], [0.75, -1], [1, 1]]]],
];
export const vane = (): Spec => ({
  id: "vane", label: "A weathervane on a roof ridge whose arrow swings round to the pointer.",
  act: { k: "aim", c: [20, 20, 40] }, rest: [10],
  parts: [
    box([0, 0, -24], [40, 40, 0], { r: 0.5 }),
    face([[-2, -2, 0], [42, -2, 0], [42, 20, 9], [-2, 20, 9]]), face([[-2, 42, 0], [42, 42, 0], [42, 20, 9], [-2, 20, 9]]),
    ...[1, 2, 3].map((k): Part => line([[-2, 42 - k * 5.5, k * 2.25], [42, 42 - k * 5.5, k * 2.25]], { cls: "nf lo" })),
    ...[6, 14, 22, 30, 38].map((x): Part => line([[x, 42, 0], [x, 39.25, 1.12]], { cls: "nf lo" })),
    box([-2, 19, 8.5], [42, 21, 10], { r: 0.6 }),
    box([16, 16, 10], [24, 24, 12], { r: 1 }),
    cyl([20, 20, 12], 0.8, 36, { n: 10 }), cyl([20, 20, 28], 2.2, 2.2, { n: 14 }), cyl([20, 20, 40], 1.4, 1.4, { n: 12 }),
    ...letters.flatMap(([a, b, strokes]): Part[] => [
      line([[20, 20, 36], [20 + a * 9, 20 + b * 9, 36]], { cls: "nf" }),
      ...strokes.map((s): Part => line(s.map(([u, w]): V3 => [20 + a * 11.5 + (b ? (u - 0.5) * 2 : 0), 20 + b * 11.5 + (a ? -(u - 0.5) * 2 : 0), 36 + w * 1.6]), { cls: "nf lo" })),
    ]),
    ...all([
      line([[0, 20, 46], [40, 20, 46]], { cls: "nf sil" }),
      face([[42, 20, 46], [33, 20, 51], [35, 20, 46], [33, 20, 41]]),
      face([[0, 20, 46], [-5, 20, 53], [7, 20, 53], [12, 20, 46], [7, 20, 39], [-5, 20, 39]]),
      ...[0, 3, 6].map((d): Part => line([[d - 3, 20.1, 51], [d + 2, 20.1, 46], [d - 3, 20.1, 41]], { cls: "nf lo" })),
    ], { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Compass: a pocket compass with a graduated bezel and a sighting lid; its needle swings to point at the pointer. */
export const compass = (): Spec => ({
  id: "compass", label: "A pocket compass whose needle swings to point at the pointer.",
  act: { k: "aim", c: [20, 20, 4] }, rest: [-45],
  parts: [
    box([17, 40, 1], [23, 44, 5], { r: 0.8 }),
    ...all([cyl([20, 42, 24], 19, 2, { axis: "y", n: 56 }), disc("y", 44, 20, 24, 16, { cls: "nf lo", n: 48 }), line([[20, 44.2, 10], [20, 44.2, 38]], { cls: "nf" })], { pose: () => ({ axis: "x", at: [20, 42, 4], deg: -18 }) }),
    cyl([20, 20, 0], 20, 4, { n: 56 }), cyl([20, 20, 4], 18, 1.2, { n: 56 }),
    ...Array.from({ length: 36 }, (_, i): Part => { const t = (i * 10 * Math.PI) / 180, r0 = i % 9 === 0 ? 14.6 : 16.2;
      return line([[20 + 17.4 * Math.cos(t), 20 + 17.4 * Math.sin(t), 5.3], [20 + r0 * Math.cos(t), 20 + r0 * Math.sin(t), 5.3]], { cls: i % 9 === 0 ? "nf" : "nf lo" }); }),
    line([[30.8, 18.6, 5.3], [33, 18.6, 5.3], [30.8, 21.4, 5.3], [33, 21.4, 5.3]], { cls: "nf" }),
    cyl([20, -1.5, 2], 2.4, 3, { axis: "y", n: 16 }), cyl([20, -3.4, 2], 3.4, 0.8, { axis: "y", n: 18 }),
    face([[20, 18.4, 5.6], [34, 20, 5.6], [20, 21.6, 5.6]], { cls: "nf hi", pose: turnZ([20, 20, 0]) }),
    face([[20, 18.4, 5.6], [8, 20, 5.6], [20, 21.6, 5.6]], { cls: "nf", pose: turnZ([20, 20, 0]) }),
    cyl([20, 20, 5.6], 1.2, 0.8, { n: 12 }),
  ],
});

/* Hourglass: an hourglass in a turned wooden frame that turns over toward the side the pointer is on. */
const flip = (v: number): Pose => ({ axis: "y", at: [20, 20, 28], deg: 180 * v });
export const hourglass = (): Spec => {
  const bulb = (s: number): V3[] => Array.from({ length: 11 }, (_, i): V3 => { const t = i / 10, w = 1.4 + 10 * Math.sin(Math.PI * (0.55 - 0.5 * t)) ** 1.2; return [20 + s * w, 20, 4 + t * 24]; });
  const glass = (s: number): V3[] => [...bulb(s), ...bulb(s).reverse().map((p): V3 => [p[0], p[1], 56 - p[2]])];
  return {
    id: "hourglass", label: "An hourglass in its frame that turns over toward the side the pointer is on.",
    act: { k: "side", c: [20, 20, 28], span: 140 },
    parts: all([
      cyl([20, 20, 0], 16, 2, { n: 40 }), cyl([20, 20, 2], 14.5, 1.4, { n: 40 }), cyl([20, 20, 52.6], 14.5, 1.4, { n: 40 }), cyl([20, 20, 54], 16, 2, { n: 40 }),
      ...[[7, 7], [33, 7], [7, 33], [33, 33]].flatMap(([x, y]): Part[] => [cyl([x, y, 3.4], 1.1, 49.2, { n: 10 }), ...[9, 28, 47].map((z): Part => cyl([x, y, z - 1], 1.9, 2, { n: 12 })), ...[17, 39].map((z): Part => cyl([x, y, z - 0.6], 1.5, 1.2, { n: 12 }))]),
      face([...glass(-1), ...glass(1).reverse()]),
      face([[11, 20.1, 4], [29, 20.1, 4], [24, 20.1, 9], [20, 20.1, 11], [16, 20.1, 9]], { cls: "nf hi" }),
      face([[13.5, 20.1, 47], [26.5, 20.1, 47], [22.4, 20.1, 40], [20, 20.1, 30.5], [17.6, 20.1, 40]], { cls: "nf hi" }),
      line([[20, 20.1, 28.5], [20, 20.1, 10.5]], { cls: "nf lo" }),
    ], { pose: flip }),
  };
};

/* Abacus: an abacus on feet whose beads slide across, row by row, as far as the pointer. */
export const abacus = (): Spec => ({
  id: "abacus", label: "An abacus whose beads slide across, row by row, as far as the pointer.",
  act: { k: "sweep", from: [8, 4, 54], to: [8, 4, 6], n: 5 },
  parts: [
    box([-3, -4, 0], [7, 12, 2], { r: 0.6 }), box([81, -4, 0], [91, 12, 2], { r: 0.6 }),
    box([0, 2, 2], [4, 6, 62], { r: 0.8 }), box([84, 2, 2], [88, 6, 62], { r: 0.8 }), box([-1, 1.5, 58], [89, 6.5, 62], { r: 0.8 }), box([-1, 1.5, 2], [89, 6.5, 6], { r: 0.8 }),
    ...corners("y", 6.5, -1, 2, 89, 62, 2.5, 0.5),
    ...[0, 1, 2, 3, 4].flatMap((r): Part[] => { const z = 51 - r * 10.5, o = { u: r, pose: slide(40, 0) };
      return [line([[4, 4, z], [84, 4, z]], { cls: "nf lo" }),
        ...[0, 1, 2, 3, 4].flatMap((b): Part[] => { const x = 5.5 + b * 7.2;
          return [cyl([x, 4, z], 2.6, 1, { axis: "x", n: 16, ...o }), cyl([x + 1, 4, z], 3.5, 4.4, { axis: "x", n: 20, ...o, hi: on }), cyl([x + 5.4, 4, z], 2.6, 1, { axis: "x", n: 16, ...o })]; })]; }),
  ],
});

/* Forklift: a forklift with an overhead guard and a mast; its forks lift a pallet and crate as the pointer nears. */
const up = lift(22);
export const forklift = (): Spec => ({
  id: "forklift", label: "A forklift whose forks lift a crate on its pallet as the pointer nears.",
  act: { k: "near", c: [40, 20, 20] },
  parts: [
    box([-4, 5, 4], [6, 31, 20], { r: 4 }),
    box([0, 4, 6], [30, 32, 20], { r: 2 }), trace("y", 32, [[3, 16], [28, 16]], { cls: "nf lo" }),
    cyl([4, 10, 22], 4, 12, { axis: "y", n: 20 }),
    box([8, 10, 20], [18, 26, 25], { r: 1.5 }), box([8, 10, 25], [11, 26, 34], { r: 1.2 }),
    line([[22, 18, 20], [20, 18, 30]], { cls: "nf sil" }), cyl([19.6, 18, 30], 3.2, 0.8, { n: 18 }),
    ...[[2, 6], [26, 6], [2, 29], [26, 29]].map(([x, y]): Part => box([x, y, 20], [x + 1.6, y + 1.6, 46], { r: 0.4 })),
    box([1, 5, 46], [28.6, 31.6, 47.4], { r: 0.6 }), ...strokes("z", 47.4, 4, 7, 26, 30, 4, "b"),
    ...[[9, 2], [24, 2], [9, 34], [24, 34]].flatMap(([x, y]): Part[] => [cyl([x, y, 6], 6, 2.6, { axis: "y", n: 26 }), disc("y", y + 2.6, x, 6, 3, { cls: "nf lo", n: 16 })]),
    cyl([30, 14, 18], 1.6, 6, { axis: "y", n: 10 }),
    box([30, 6, 2], [33, 9, 52], { r: 0.4 }), box([30, 27, 2], [33, 30, 52], { r: 0.4 }), box([30, 9, 26], [33, 27, 28], { r: 0.3 }), box([30, 9, 50], [33, 27, 52], { r: 0.3 }),
    box([33, 6, 2], [35, 30, 16], { r: 0.4, pose: up }), ...strokes("x", 35, 8, 4, 28, 14, 4, "b", { pose: up }),
    box([35, 8, 2], [56, 12, 4], { r: 0.5, pose: up }), box([35, 24, 2], [56, 28, 4], { r: 0.5, pose: up }),
    ...[6, 17, 28].map((y): Part => box([36, y, 4], [56, y + 3, 6], { r: 0.3, pose: up })),
    box([36, 4, 6], [56, 32, 7.4], { r: 0.4, pose: up }),
    box([37, 5, 7.4], [55, 31, 25], { r: 1, pose: up, hi: on }),
    ...[11, 17].map((z): Part => trace("y", 31, [[37.5, z], [54.5, z]], { cls: "nf lo", pose: up })),
    trace("y", 31, [[38, 7.8], [54, 24.6]], { cls: "nf lo", pose: up }),
  ],
});

/* Conveyor: a roller-ended belt conveyor on braced legs carrying six taped parcels, which light up as far as the pointer. */
export const conveyor = (): Spec => ({
  id: "conveyor", label: "A conveyor belt carrying six parcels that light up along it as far as the pointer.",
  act: { k: "sweep", from: [0, 10, 18], to: [100, 10, 18], n: 6 },
  parts: [
    ...[0, 48, 96].flatMap((x): Part[] => [box([x, 1, 0], [x + 3, 3, 14], { r: 0.4 }), box([x, 17, 0], [x + 3, 19, 14], { r: 0.4 }), line([[x + 1.5, 19.1, 2], [x + 1.5, 19.1, 12]], { cls: "nf lo" }), box([x, 3, 4], [x + 3, 17, 5.4], { r: 0.3 })]),
    box([96, 19, 6], [104, 26, 13], { r: 1 }), ...strokes("y", 26, 97, 8, 103, 11, 3),
    box([-2, 0, 14], [101, 1.5, 19], { r: 0.4 }), box([-2, 18.5, 14], [101, 20, 19], { r: 0.4 }),
    cyl([-2, 1.5, 16], 2, 17, { axis: "y", n: 16 }), cyl([101, 1.5, 16], 2, 17, { axis: "y", n: 16 }),
    box([-2, 1.5, 14], [101, 18.5, 18], { r: 0.4 }),
    ...[10, 30, 50, 70, 90].flatMap((x): Part[] => screw("y", 20, x, 16.5, 0.6)),
    ...Array.from({ length: 6 }, (_, i): Part[] => { const x0 = 4 + i * 16, h = 18 + 6 + (i % 3) * 3, o = { u: i, pose: lift(3) };
      return [
        box([x0, 4, 18], [x0 + 10, 16, h], { r: 0.8, ...o, hi: on }),
        trace("z", h, [[x0 + 5, 4], [x0 + 5, 16]], { cls: "nf lo", ...o }), trace("y", 16, [[x0 + 5, h - 3], [x0 + 5, h]], { cls: "nf lo", ...o }),
        panel("x", x0 + 10, 7, 19.5, 12, 22, { cls: "nf lo", ...o }),
      ]; }).flat(),
  ],
});

/* Solar panels: three framed panels of cells on posts that turn together to face the pointer. */
export const solar = (): Spec => ({
  id: "solar", label: "Three solar panels on posts that turn together to face the pointer.",
  act: { k: "aim", c: [50, 16, 14] }, rest: [90],
  parts: [
    face([[-2, 0, 0], [102, 0, 0], [102, 32, 0], [-2, 32, 0]], { cls: "nf lo" }),
    ...[0, 1, 2].flatMap((i): Part[] => { const c: V3 = [16 + i * 34, 16, 0], q: V3[] = [[c[0] - 13, c[1] - 9, 18.6], [c[0] + 13, c[1] - 9, 18.6], [c[0] + 13, c[1] + 9, 10.6], [c[0] - 13, c[1] + 9, 10.6]];
      return [
        box([c[0] - 1.5, c[1] - 1.5, 0], [c[0] + 1.5, c[1] + 1.5, 13], { r: 0.4 }), box([c[0] - 3, c[1] - 3, 0], [c[0] + 3, c[1] + 3, 1], { r: 0.4 }),
        ...all([
          box([c[0] - 2, c[1] - 2, 13], [c[0] + 2, c[1] + 2, 15], { r: 0.4 }), line([[c[0] - 8, c[1], 14.6], [c[0] + 8, c[1], 14.6]], { cls: "nf" }),
          face([[c[0] - 13, c[1] - 9, 18], [c[0] + 13, c[1] - 9, 18], [c[0] + 13, c[1] + 9, 10], [c[0] - 13, c[1] + 9, 10]]),
          face(q.map((p, k): V3 => { const d = [[1, 1], [-1, 1], [-1, -1], [1, -1]][k]; return [p[0] + d[0] * 1, p[1] + d[1] * 1, p[2] - d[1] * 0.45]; }), { cls: "nf" }),
          ...grid(q.map((p, k): V3 => { const d = [[1, 1], [-1, 1], [-1, -1], [1, -1]][k]; return [p[0] + d[0] * 1, p[1] + d[1] * 1, p[2] - d[1] * 0.45]; }), 6, 4),
        ], { pose: (v: number): Pose => ({ axis: "z", at: c, deg: v - 90 }) }),
      ]; }),
    box([46, 34, 0], [56, 38, 8], { r: 0.8 }), panel("y", 38, 48, 4, 54, 6.5, { cls: "nf lo" }),
  ],
});

/* Chimes: wind chimes hanging from a hook: a top disc, six tubes on cords, a striker and a sail; the tube under the pointer swings out. */
export const chimes = (): Spec => ({
  id: "chimes", label: "Wind chimes: the tube under the pointer swings out and rings.",
  act: { k: "pick", from: [0, 10, 40], to: [60, 10, 40], n: 6 },
  parts: [
    line([[30, 10, 96], [30, 10, 92], ...arc([30, 10, 90], 2, 90, 400, "xz", 10)]),
    line([[30, 10, 88], [10, 10, 76]], { cls: "nf lo" }), line([[30, 10, 88], [50, 10, 76]], { cls: "nf lo" }), line([[30, 10, 88], [30, 30, 76]], { cls: "nf lo" }),
    cyl([30, 10, 72], 26, 1.4, { n: 48 }), cyl([30, 10, 73.4], 24.5, 1.6, { n: 48 }),
    ...Array.from({ length: 24 }, (_, k): Part => { const t = ((k * 15) * Math.PI) / 180; return disc("z", 75, 30 + 22 * Math.cos(t), 10 + 22 * Math.sin(t), 0.5, { cls: "nf lo", n: 6 }); }).filter((_, k) => k % 2 === 0),
    line([[30, 10, 72], [30, 10, 30]], { cls: "nf lo" }),
    cyl([30, 10, 44], 6, 1.4, { n: 26 }),
    face([[26, 10, 30], [34, 10, 30], [35, 10, 16], [30, 10, 12], [25, 10, 16]]), disc("y", 10.1, 30, 22, 2, { cls: "nf lo", n: 12 }),
    ...Array.from({ length: 6 }, (_, i): Part[] => { const x = 8 + i * 8.8, top = 72, len = 26 + ((i * 7) % 4) * 6, o = { u: i, pose: (v: number): Pose => ({ axis: "y", at: [x, 10, top], deg: -24 * v }) };
      return [
        line([[x, 10, top], [x - 1, 10, top - 3], [x, 10, top - 6], [x + 1, 10, top - 3], [x, 10, top]], { cls: "nf lo", ...o }),
        cyl([x, 10, top - 6 - len], 2, len, { n: 14, ...o, hi: on }), cyl([x, 10, top - 7.6], 2.2, 1.6, { n: 14, ...o }),
      ]; }).flat(),
  ],
});
