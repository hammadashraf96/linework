import { box, cyl, face, line, rect, lift, slide, hinge, on, type Spec, type V3, type Part } from "../scene";

const arc = (c: V3, r: number, a0: number, a1: number, plane: "xz" | "yz" | "xy", n = 16): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => { const t = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180, a = r * Math.cos(t), b = r * Math.sin(t);
    return plane === "xz" ? [c[0] + a, c[1], c[2] + b] : plane === "yz" ? [c[0], c[1] + a, c[2] + b] : [c[0] + a, c[1] + b, c[2]]; });

/* Clock: a desk clock whose hands turn to point at the pointer. */
const clockC: V3 = [20, 8, 34];
export const clock = (): Spec => ({
  id: "clock", label: "A desk clock whose hands turn to point at the pointer.",
  act: { k: "aim", c: clockC }, rest: [60],
  parts: [
    box([2, 0, 0], [38, 14, 4], { r: 3 }),
    cyl([20, 2, 34], 22, 6, { axis: "y", n: 56 }),
    ...Array.from({ length: 12 }, (_, i): Part => { const t = (i * 30 * Math.PI) / 180, a = Math.cos(t), b = Math.sin(t);
      return line([[20 + 17 * a, 8.2, 34 + 17 * b], [20 + (i % 3 ? 15.5 : 13.5) * a, 8.2, 34 + (i % 3 ? 15.5 : 13.5) * b]], { cls: "nf lo" }); }),
    line([[20, 8.4, 34], [20 + 15, 8.4, 34]], { cls: "nf hi", pose: (v) => ({ axis: "y", at: clockC, deg: -v }) }),
    line([[20, 8.5, 34], [20 + 9, 8.5, 34]], { cls: "nf", pose: (v) => ({ axis: "y", at: clockC, deg: -v / 12 - 60 }) }),
    cyl([20, 8, 34], 1.4, 0.8, { axis: "y", n: 12 }),
  ],
});

/* Greenhouse: four roof vents open in turn as the pointer moves along it. */
export const greenhouse = (): Spec => ({
  id: "greenhouse", label: "A greenhouse whose roof vents open one after another as the pointer moves along it.",
  act: { k: "sweep", from: [0, 30, 40], to: [96, 30, 40], n: 4 },
  parts: [
    box([-4, -4, 0], [100, 48, 3], { r: 3 }),
    face([[0, 0, 3], [0, 0, 30], [0, 22, 44], [0, 44, 30], [0, 44, 3]]),
    face([[96, 0, 3], [96, 0, 30], [96, 22, 44], [96, 44, 30], [96, 44, 3]]),
    ...[0, 1, 2, 3].flatMap((i): Part[] => { const x0 = i * 24, x1 = x0 + 24;
      return [
        face([[x0, 0, 30], [x1, 0, 30], [x1, 22, 44], [x0, 22, 44]], { bias: -2 }),
        face([[x0, 44, 3], [x1, 44, 3], [x1, 44, 30], [x0, 44, 30]]),
        line([[x0 + 12, 44.2, 3], [x0 + 12, 44.2, 30]], { cls: "nf lo" }),
        line([[x0, 44.2, 17], [x1, 44.2, 17]], { cls: "nf lo" }),
        face([[x0 + 1, 44, 30], [x1 - 1, 44, 30], [x1 - 1, 22, 44], [x0 + 1, 22, 44]], { u: i, pose: hinge("x", [0, 22, 44], 38), hi: on, bias: 3 }),
      ]; }),
  ],
});

/* Lever: a signal lever in its quadrant; it swings toward the side the pointer is on. */
export const lever = (): Spec => ({
  id: "lever", label: "A signal lever in its quadrant that swings toward the side the pointer is on.",
  act: { k: "side", c: [30, 20, 30] },
  parts: [
    box([0, 6, 0], [60, 34, 6], { r: 3 }),
    box([22, 14, 6], [38, 26, 12], { r: 2 }),
    line(arc([30, 15, 12], 34, 50, 130, "xz", 20), { cls: "nf lo" }),
    line(arc([30, 15, 12], 30, 50, 130, "xz", 20), { cls: "nf lo" }),
    box([28.5, 18, 10], [31.5, 22, 60], { r: 1, pose: (v) => ({ axis: "y", at: [30, 20, 12], deg: -38 * v }), hi: (v) => Math.abs(v) > 0.6 }),
    cyl([30, 20, 60], 3.4, 9, { pose: (v) => ({ axis: "y", at: [30, 20, 12], deg: -38 * v }) }),
  ],
});

/* Ladder: rungs light from the bottom up as the pointer climbs. */
export const ladder = (): Spec => ({
  id: "ladder", label: "A ladder against a wall whose rungs light from the bottom up as the pointer climbs.",
  act: { k: "sweep", from: [10, 25, 4], to: [10, 25, 84], n: 7 },
  parts: [
    box([-10, -6, 0], [40, 56, 3], { r: 3 }),
    box([-6, 0, 3], [2, 50, 92], { r: 1 }),
    box([2, 9, 3], [6, 13, 88], { r: 1 }),
    box([2, 37, 3], [6, 41, 88], { r: 1 }),
    ...Array.from({ length: 7 }, (_, i): Part => box([2.5, 13, 12 + i * 11], [5.5, 37, 14.5 + i * 11], { r: 0.8, u: i, hi: on, pose: slide(2, 0) })),
  ],
});

/* Monitor: a monitor on its stand that turns toward the side the pointer is on. */
const turn = (deg: number) => (v: number) => ({ axis: "z" as const, at: [30, 20, 0] as V3, deg: deg * v });
export const monitor = (): Spec => ({
  id: "monitor", label: "A monitor on its stand that turns toward the side the pointer is on, one long page on its screen.",
  act: { k: "side", c: [30, 20, 30] },
  parts: [
    box([18, 12, 0], [42, 28, 2], { r: 3, pose: turn(-22) }),
    box([28, 18, 2], [32, 22, 18], { r: 1, pose: turn(-22) }),
    box([0, 22, 16], [60, 26, 52], { r: 1.5, pose: turn(-22) }),
    face([[3, 26.1, 19], [57, 26.1, 19], [57, 26.1, 49], [3, 26.1, 49]], { cls: "nf lo", pose: turn(-22) }),
    ...[0, 1, 2, 3, 4, 5].map((i): Part => line([[6, 26.2, 47 - i * 5], [i % 2 ? 40 : 52, 26.2, 47 - i * 5]], { cls: i === 0 ? "nf" : "nf lo", pose: turn(-22) })),
  ],
});

/* Toolbox: the two lids fold open as the pointer nears, and the tools rise. */
export const toolbox = (): Spec => ({
  id: "toolbox", label: "A toolbox whose two lids fold open as the pointer nears, and the tools inside rise.",
  act: { k: "near", c: [35, 17, 20] },
  parts: [
    box([0, 0, 0], [70, 34, 24], { r: 2 }),
    box([8, 6, 14], [12, 10, 26], { r: 2, pose: lift(10) }),
    box([20, 8, 16], [44, 12, 22], { r: 1, pose: lift(9) }),
    cyl([54, 10, 16], 2.5, 8, { pose: lift(11) }),
    box([14, 20, 16], [50, 24, 21], { r: 1, pose: lift(8) }),
    cyl([60, 24, 14], 3, 9, { pose: lift(10) }),
    box([0, 0, 24], [70, 17, 27], { r: 1, pose: hinge("x", [0, 0, 27], -115), hi: on }),
    box([0, 17, 24], [70, 34, 27], { r: 1, pose: hinge("x", [0, 34, 27], 115), hi: on }),
  ],
});

/* Barrier: a boom barrier whose arm lifts as the pointer nears. */
const boom = (v: number) => ({ axis: "y" as const, at: [4, 5, 26] as V3, deg: -78 * v });
export const barrier = (): Spec => ({
  id: "barrier", label: "A boom barrier whose striped arm lifts as the pointer nears.",
  act: { k: "near", c: [40, 5, 26] },
  parts: [
    box([-6, -6, 0], [16, 16, 3], { r: 2 }),
    box([0, 1, 3], [9, 9, 30], { r: 1.5 }),
    box([9, 3, 23], [96, 7, 29], { r: 1, pose: boom, hi: on }),
    ...[0, 1, 2, 3, 4, 5].map((i): Part => line([[20 + i * 13, 7.1, 23], [26 + i * 13, 7.1, 29]], { cls: "nf lo", pose: boom })),
    box([88, 2, 0], [94, 8, 20], { r: 1 }),
  ],
});

/* Magnet: paper clips near the pointer rise toward the magnet it carries. */
const clips: V3[] = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) clips.push([8 + c * 14 + (r % 2) * 5, 8 + r * 14, 3]);
export const magnet = (): Spec => ({
  id: "magnet", label: "A tray of paper clips: the ones near the pointer jump up, as if a magnet passed over them.",
  act: { k: "field", at: clips, R: 26, z: 3 },
  parts: [
    box([0, 0, 0], [80, 44, 3], { r: 3 }),
    ...clips.flatMap((p, i): Part[] => [
      face([[p[0] - 4, p[1] - 1.5, 3.1], [p[0] + 4, p[1] - 1.5, 3.1], [p[0] + 4, p[1] + 1.5, 3.1], [p[0] - 4, p[1] + 1.5, 3.1]], { u: i, pose: (v) => ({ axis: "x", at: p, deg: 70 * v, t: [0, 0, 12 * v] }), hi: on }),
      line([[p[0] - 2.6, p[1], 3.2], [p[0] + 2.6, p[1], 3.2]], { cls: "nf lo", u: i, pose: (v) => ({ axis: "x", at: p, deg: 70 * v, t: [0, 0, 12 * v] }), bias: 0.2 }),
    ]),
  ],
});

/* Traffic light: the pointer's height picks the lamp that is lit; at rest, red. */
export const traffic = (): Spec => ({
  id: "traffic", label: "A traffic light: the pointer's height picks which lamp is lit, and at rest it waits on red.",
  act: { k: "pick", from: [10, 10, 74], to: [10, 10, 34], n: 3 }, rest: [1, 0, 0],
  parts: [
    box([-2, -2, 0], [22, 22, 3], { r: 2 }),
    cyl([10, 10, 3], 2.4, 28),
    box([2, 4, 30], [18, 16, 78], { r: 2 }),
    ...[0, 1, 2].flatMap((i): Part[] => [
      cyl([10, 16, 70 - i * 15], 5, 1.5, { axis: "y", u: i, hi: on }),
      face([[4, 16, 76 - i * 15], [16, 16, 76 - i * 15], [16, 21, 76 - i * 15]], { cls: "nf lo", bias: 1 }),
    ]),
  ],
});

/* Archive: five boxes on a shelf; the one under the pointer slides out. */
export const archive = (): Spec => ({
  id: "archive", label: "Five archive boxes on a shelf: the one under the pointer slides out toward you.",
  act: { k: "pick", from: [0, 20, 20], to: [100, 20, 20], n: 5 }, rest: [0, 0, 1, 0, 0],
  parts: [
    box([-4, -2, 0], [104, 34, 4], { r: 2 }),
    box([-4, -2, 4], [-1, 34, 40], { r: 1 }),
    ...[0, 1, 2, 3, 4].flatMap((i): Part[] => { const x0 = i * 20 + 1, x1 = x0 + 18, mv = slide(0, 16);
      return [
        box([x0, 2, 4], [x1, 32, 34], { r: 1, u: i, pose: mv, hi: on }),
        face([[x0 + 4, 32.1, 22], [x1 - 4, 32.1, 22], [x1 - 4, 32.1, 29], [x0 + 4, 32.1, 29]], { cls: "nf", u: i, pose: mv }),
        line([[x0 + 7, 32.2, 12], [x1 - 7, 32.2, 12]], { cls: "nf lo", u: i, pose: mv }),
      ]; }),
  ],
});

/* Calendar: a month on a stand; the days light up to the pointer. */
const days: [number, number][] = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) days.push([c, r]);
export const calendar = (): Spec => ({
  id: "calendar", label: "A month on a stand: the days light up, one after another, as far as the pointer.",
  act: { k: "sweep", from: [4, 14, 54], to: [76, 14, 8], n: 24 },
  parts: [
    box([-4, 0, 0], [84, 24, 3], { r: 3 }),
    box([0, 8, 3], [80, 12, 64], { r: 1.5 }),
    ...[18, 62].map((x): Part => cyl([x, 6, 64], 2.2, 8, { axis: "y" })),
    line([[6, 12.1, 58], [40, 12.1, 58]], { cls: "nf" }),
    ...days.map(([c, r], i): Part => { const x0 = 5 + c * 12.2, z1 = 50 - r * 11;
      return face([[x0, 12.1, z1], [x0 + 10, 12.1, z1], [x0 + 10, 12.1, z1 - 9], [x0, 12.1, z1 - 9]], { cls: "nf lo", u: i, hi: on }); }),
  ],
});

/* Card reader: a key card slides into the reader as the pointer nears, and its light comes on. */
export const reader = (): Spec => ({
  id: "reader", label: "A card reader on a post: the key card slides in as the pointer nears, and the light comes on.",
  act: { k: "near", c: [24, 12, 40] },
  parts: [
    box([0, 0, 0], [24, 24, 3], { r: 2 }),
    box([9, 9, 3], [15, 15, 30], { r: 1 }),
    box([4, 6, 30], [20, 18, 54], { r: 2 }),
    line([[6, 18.1, 46], [18, 18.1, 46]], { cls: "nf" }),
    cyl([12, 18, 38], 2.2, 1, { axis: "y", hi: (v) => v > 0.85 }),
    box([24, 10.5, 44], [50, 13.5, 47], { r: 0.8, pose: slide(-16, 0), hi: (v) => v > 0.85 }),
  ],
});
