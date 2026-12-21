import { box, cyl, face, line, lift, slide, hinge, on, shell, type Spec, type V3, type Part, type Pose } from "../scene";

const all = (parts: Part[], o: Partial<Part>): Part[] => parts.map((p) => ({ ...p, ...o }) as Part);
const spinY = (c: V3, k = 1) => (v: number): Pose => ({ axis: "y", at: c, deg: v * k });
const turnZ = (c: V3, k = 1) => (v: number): Pose => ({ axis: "z", at: c, deg: v * k });

/* Windmill: the sails turn to follow the pointer around the hub. */
const hub: V3 = [20, 40, 62];
export const windmill = (): Spec => ({
  id: "windmill", label: "A windmill whose four sails turn to follow the pointer around the hub.",
  act: { k: "aim", c: [20, 20, 0] }, rest: [20],
  parts: [
    box([0, 0, 0], [40, 40, 4], { r: 2 }),
    face([[6, 34, 4], [34, 34, 4], [28, 28, 56], [12, 28, 56]]), face([[34, 6, 4], [34, 34, 4], [28, 28, 56], [28, 12, 56]]),
    face([[12, 28, 56], [28, 28, 56], [20, 20, 70]]), face([[28, 12, 56], [28, 28, 56], [20, 20, 70]]),
    face([[15, 33.5, 4], [25, 33.5, 4], [25, 33.5, 18], [15, 33.5, 18]], { cls: "nf lo" }),
    box([18, 30, 60], [22, 38, 64], { r: 0.5 }), cyl([20, 38, 62], 2.5, 3, { axis: "y" }),
    ...[0, 90, 180, 270].map((a): Part => face([[23, 39, 60.5], [52, 39, 58], [52, 39, 66], [23, 39, 63.5]],
      { pose: (v) => ({ axis: "y", at: hub, deg: a - v * 2 }) })),
  ],
});

/* Lighthouse: the lamp's beam swings to the pointer. */
export const lighthouse = (): Spec => ({
  id: "lighthouse", label: "A lighthouse whose beam swings round to wherever the pointer is.",
  act: { k: "aim", c: [20, 20, 70] }, rest: [-40],
  parts: [
    cyl([20, 20, 0], 18, 3), cyl([20, 20, 3], 12, 56, { n: 44 }),
    ...[16, 32, 48].map((z): Part => line(Array.from({ length: 13 }, (_, i): V3 => { const t = (Math.PI * (0.25 + i / 12)); return [20 + 12.1 * Math.cos(t), 20 + 12.1 * Math.sin(t), z]; }), { cls: "nf lo" })),
    cyl([20, 20, 59], 14, 2), cyl([20, 20, 61], 7, 10, { n: 24 }), cyl([20, 20, 71], 8.5, 2),
    face([[20, 20, 78], [11.5, 20, 73], [28.5, 20, 73]]),
    face([[27, 20, 64], [70, 6, 60], [70, 34, 72]], { cls: "nf hi", pose: turnZ([20, 20, 0]) }),
  ],
});

/* Crane: the tower crane's jib turns to the pointer, its hook hanging below. */
export const crane = (): Spec => ({
  id: "crane", label: "A tower crane whose jib turns to point where the pointer is, the hook hanging below.",
  act: { k: "aim", c: [20, 20, 70] }, rest: [-30],
  parts: [
    box([8, 8, 0], [32, 32, 4], { r: 1 }),
    box([16, 16, 4], [24, 24, 70], { r: 0.5 }),
    ...Array.from({ length: 6 }, (_, i): Part => line([[16, 24.05, 6 + i * 11], [24, 24.05, 16 + i * 11]], { cls: "nf lo" })),
    ...all([
      box([14, 14, 70], [26, 26, 74], { r: 0.5 }),
      box([-10, 18, 74], [90, 22, 78], { r: 0.5 }),
      box([-14, 15, 66], [-2, 25, 74], { r: 0.5 }),
      line([[20, 20, 86], [86, 20, 78]], { cls: "nf lo" }), line([[20, 20, 86], [-10, 20, 78]], { cls: "nf lo" }),
      box([18.5, 18.5, 78], [21.5, 21.5, 86], { r: 0.5 }),
      line([[70, 20, 74], [70, 20, 40]], { cls: "nf" }),
      box([67, 18, 34], [73, 22, 40], { r: 1 }),
    ], { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Drawbridge: its two leaves rise as the pointer nears. */
export const drawbridge = (): Spec => ({
  id: "drawbridge", label: "A drawbridge whose two leaves rise as the pointer nears.",
  act: { k: "near", c: [50, 15, 16] },
  parts: [
    box([0, 0, 0], [22, 30, 16], { r: 1 }), box([78, 0, 0], [100, 30, 16], { r: 1 }),
    box([18, -2, 16], [22, 2, 40], { r: 0.5 }), box([78, -2, 16], [82, 2, 40], { r: 0.5 }),
    box([18, 28, 16], [22, 32, 40], { r: 0.5 }), box([78, 28, 16], [82, 32, 40], { r: 0.5 }),
    box([22, 2, 13], [50, 28, 16], { r: 0.5, pose: hinge("y", [22, 15, 16], -62), hi: on }),
    box([50, 2, 13], [78, 28, 16], { r: 0.5, pose: hinge("y", [78, 15, 16], 62), hi: on }),
    line([[22, 15, 16.1], [50, 15, 16.1]], { cls: "nf lo", pose: hinge("y", [22, 15, 16], -62) }),
    line([[50, 15, 16.1], [78, 15, 16.1]], { cls: "nf lo", pose: hinge("y", [78, 15, 16], 62) }),
  ],
});

/* Tent: the door flap rolls back as the pointer nears. */
export const tent = (): Spec => ({
  id: "tent", label: "A tent whose door flap folds back as the pointer nears.",
  act: { k: "near", c: [56, 20, 14] },
  parts: [
    face([[-4, -6, 0], [64, -6, 0], [64, 46, 0], [-4, 46, 0]], { cls: "nf lo" }),
    face([[0, 0, 0], [56, 0, 0], [56, 20, 30], [0, 20, 30]]),
    face([[0, 40, 0], [56, 40, 0], [56, 20, 30], [0, 20, 30]]),
    face([[56, 0, 0], [56, 40, 0], [56, 20, 30]], { cls: "nf lo" }),
    face([[56, 20, 0], [56, 40, 0], [56, 20, 30]], { pose: hinge("z", [56, 40, 0], -150), hi: on, bias: 2 }),
    face([[56, 0, 0], [56, 20, 0], [56, 20, 30]], { bias: 2 }),
    line([[56, 20, 30], [62, 20, 38]], { cls: "nf" }),
  ],
});

/* Sailboat: it heels over toward the side the pointer is on. */
const heel = (v: number): Pose => ({ axis: "x", at: [0, 12, 0], deg: 18 * v });
export const sailboat = (): Spec => ({
  id: "sailboat", label: "A sailboat that heels over toward the side the pointer is on.",
  act: { k: "side", c: [30, 12, 20] },
  parts: [
    face([[-10, -10, 0], [80, -10, 0], [80, 34, 0], [-10, 34, 0]], { cls: "nf lo" }),
    ...all([
      face([[0, 12, 8], [10, 4, 8], [56, 4, 8], [66, 12, 8], [56, 20, 8], [10, 20, 8]]),
      face([[10, 4, 8], [56, 4, 8], [52, 8, 0], [14, 8, 0]]), face([[10, 20, 8], [56, 20, 8], [52, 16, 0], [14, 16, 0]]),
      box([30, 11, 8], [32, 13, 70], { r: 0.5 }),
      face([[33, 12, 14], [33, 12, 68], [62, 12, 14]]), face([[29, 12, 18], [29, 12, 62], [6, 12, 16]], { cls: "nf lo" }),
    ], { pose: heel, hi: (v) => Math.abs(v) > 0.6 }),
  ],
});

/* Seesaw: it tips toward the side the pointer is on. */
const tilt = (v: number): Pose => ({ axis: "y", at: [40, 10, 14], deg: -14 * v });
export const seesaw = (): Spec => ({
  id: "seesaw", label: "A seesaw that tips down toward the side the pointer is on.",
  act: { k: "side", c: [40, 10, 14] },
  parts: [
    face([[36, 4, 0], [44, 4, 0], [40, 4, 14]]), face([[36, 16, 0], [44, 16, 0], [40, 16, 14]]),
    ...all([box([0, 6, 14], [80, 14, 16.5], { r: 1 }), box([6, 7, 16.5], [8, 13, 24], { r: 0.5 }), box([72, 7, 16.5], [74, 13, 24], { r: 0.5 }),
      box([4, 6, 24], [10, 14, 25.5], { r: 0.5 }), box([70, 6, 24], [76, 14, 25.5], { r: 0.5 })], { pose: tilt, hi: (v) => Math.abs(v) > 0.6 }),
    cyl([40, 4, 14], 2, 12, { axis: "y" }),
  ],
});

/* Xylophone: the bar under the pointer lights and dips, as if struck. */
export const xylophone = (): Spec => ({
  id: "xylophone", label: "A xylophone: the bar under the pointer dips and lights, as if struck.",
  act: { k: "pick", from: [4, 20, 10], to: [92, 20, 10], n: 8 },
  parts: [
    box([0, 6, 0], [96, 9, 6], { r: 0.5 }), face([[0, 36, 0], [96, 30, 0], [96, 33, 6], [0, 39, 6]]),
    ...Array.from({ length: 8 }, (_, i): Part => box([3 + i * 11.6, 4, 6], [12 + i * 11.6, 40 - i * 1.4, 9], { r: 1, u: i, pose: slide(0, 0, -1.5), hi: on })),
    box([62, 44, 10], [92, 46, 12], { r: 1 }), cyl([60, 45, 11], 3, 3, { axis: "x", n: 20 }),
  ],
});

/* Dominoes: they fall in a row as far as the pointer. */
export const dominoes = (): Spec => ({
  id: "dominoes", label: "A row of dominoes that topple, one into the next, as far as the pointer.",
  act: { k: "sweep", from: [0, 10, 10], to: [96, 10, 10], n: 9 },
  parts: [
    face([[-6, -2, 0], [104, -2, 0], [104, 22, 0], [-6, 22, 0]], { cls: "nf lo" }),
    ...Array.from({ length: 9 }, (_, i): Part => { const x = 4 + i * 11;
      return box([x, 4, 0], [x + 3.5, 16, 22], { r: 0.6, u: i, pose: hinge("y", [x + 3.5, 10, 0], 58), hi: on }); }),
  ],
});

/* Telescope: on its tripod, it turns to look at the pointer. */
export const telescope = (): Spec => ({
  id: "telescope", label: "A telescope on a tripod that turns to look toward the pointer.",
  act: { k: "aim", c: [20, 20, 40] }, rest: [-20],
  parts: [
    line([[20, 20, 38], [4, 10, 0]]), line([[20, 20, 38], [34, 8, 0]]), line([[20, 20, 38], [22, 38, 0]]),
    cyl([20, 20, 36], 3, 4),
    ...all([cyl([6, 20, 44], 4, 34, { axis: "x", n: 28 }), cyl([40, 20, 44], 6, 10, { axis: "x", n: 28 }), cyl([-2, 20, 44], 2.2, 8, { axis: "x", n: 16 })],
      { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Fan: a desk fan that turns its head toward the pointer. */
export const fan = (): Spec => ({
  id: "fan", label: "A desk fan that turns its head to blow toward the pointer.",
  act: { k: "aim", c: [20, 20, 0] }, rest: [45],
  parts: [
    cyl([20, 20, 0], 13, 3), cyl([20, 20, 3], 2, 34, { n: 16 }),
    ...all([cyl([16, 20, 44], 6, 6, { axis: "x", n: 24 }), cyl([24, 20, 44], 18, 6, { axis: "x", n: 56 }),
      ...[0, 120, 240].map((a): Part => face([[25, 20, 44], [25, 20 + 15 * Math.cos(((a + 20) * Math.PI) / 180), 44 + 15 * Math.sin(((a + 20) * Math.PI) / 180)], [25, 20 + 15 * Math.cos(((a - 20) * Math.PI) / 180), 44 + 15 * Math.sin(((a - 20) * Math.PI) / 180)]], { cls: "nf lo" })),
      cyl([30, 20, 44], 3, 1, { axis: "x", n: 16 })], { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Weathervane: the arrow swings into the pointer's direction. */
export const vane = (): Spec => ({
  id: "vane", label: "A weathervane on a roof ridge whose arrow swings round to the pointer.",
  act: { k: "aim", c: [20, 20, 40] }, rest: [10],
  parts: [
    box([0, 0, -24], [40, 40, 0], { r: 0.5 }),
    face([[-2, -2, 0], [42, -2, 0], [42, 20, 9], [-2, 20, 9]]), face([[-2, 42, 0], [42, 42, 0], [42, 20, 9], [-2, 20, 9]]),
    cyl([20, 20, 9], 0.8, 38, { n: 10 }),
    ...[[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]): Part => line([[20, 20, 36], [20 + a * 8, 20 + b * 8, 36]], { cls: "nf lo" })),
    ...all([line([[2, 20, 46], [40, 20, 46]]), face([[40, 20, 46], [32, 20, 50], [32, 20, 42]]), face([[2, 20, 46], [-4, 20, 52], [8, 20, 52], [12, 20, 46], [8, 20, 40], [-4, 20, 40]])],
      { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Compass: the needle swings to point at the pointer. */
export const compass = (): Spec => ({
  id: "compass", label: "A pocket compass whose needle swings to point at the pointer.",
  act: { k: "aim", c: [20, 20, 4] }, rest: [-45],
  parts: [
    cyl([20, 20, 0], 20, 4, { n: 56 }), cyl([20, 20, 4], 16, 0.3, { cls: "sil", n: 48 }),
    cyl([20, -1, 2], 3, 3, { axis: "y", n: 16 }),
    ...[0, 90, 180, 270].map((a): Part => { const t = (a * Math.PI) / 180; return line([[20 + 14 * Math.cos(t), 20 + 14 * Math.sin(t), 4.5], [20 + 11 * Math.cos(t), 20 + 11 * Math.sin(t), 4.5]], { cls: "nf" }); }),
    face([[20, 18, 5], [34, 20, 5], [20, 22, 5]], { cls: "nf hi", pose: turnZ([20, 20, 0]) }),
    face([[20, 18, 5], [6, 20, 5], [20, 22, 5]], { cls: "nf", pose: turnZ([20, 20, 0]) }),
    cyl([20, 20, 5], 1.2, 0.8, { n: 12 }),
  ],
});

/* Hourglass: it turns over toward the side the pointer is on. */
const flip = (v: number): Pose => ({ axis: "y", at: [20, 20, 28], deg: 180 * v });
export const hourglass = (): Spec => ({
  id: "hourglass", label: "An hourglass in its frame that turns over toward the side the pointer is on.",
  act: { k: "side", c: [20, 20, 28], span: 140 },
  parts: all([
    cyl([20, 20, 0], 16, 3, { n: 40 }), cyl([20, 20, 53], 16, 3, { n: 40 }),
    ...[[6, 6], [34, 6], [6, 34], [34, 34]].map(([x, y]): Part => cyl([x, y, 3], 1.2, 50, { n: 10 })),
    face([[8, 20, 3], [32, 20, 3], [21, 20, 28], [32, 20, 53], [8, 20, 53], [19, 20, 28]]),
    face([[12, 20.1, 3], [28, 20.1, 3], [20, 20.1, 12]], { cls: "nf hi" }),
  ], { pose: flip }),
});

/* Abacus: beads slide across as far as the pointer. */
export const abacus = (): Spec => ({
  id: "abacus", label: "An abacus whose beads slide across, row by row, as far as the pointer.",
  act: { k: "sweep", from: [8, 4, 54], to: [8, 4, 6], n: 5 },
  parts: [
    box([0, 2, 0], [4, 6, 60], { r: 0.8 }), box([84, 2, 0], [88, 6, 60], { r: 0.8 }), box([0, 2, 56], [88, 6, 60], { r: 0.8 }), box([0, 2, 0], [88, 6, 4], { r: 0.8 }),
    ...[0, 1, 2, 3, 4].flatMap((r): Part[] => { const z = 49 - r * 10.5;
      return [line([[4, 4, z], [84, 4, z]], { cls: "nf lo" }),
        ...[0, 1, 2, 3, 4].map((b): Part => cyl([6 + b * 7, 4, z], 3.4, 6, { axis: "x", n: 18, u: r, pose: slide(40, 0), hi: on }))]; }),
  ],
});

/* Forklift: its forks lift a crate as the pointer nears. */
const up = lift(22);
export const forklift = (): Spec => ({
  id: "forklift", label: "A forklift whose forks lift a crate as the pointer nears.",
  act: { k: "near", c: [40, 20, 20] },
  parts: [
    box([0, 4, 6], [30, 32, 20], { r: 2 }), box([4, 6, 20], [22, 30, 40], { r: 1 }), box([4, 6, 40], [24, 30, 42], { r: 0.5 }),
    ...[[8, 2], [24, 2], [8, 34], [24, 34]].map(([x, y]): Part => cyl([x, y, 6], 5.5, 2.5, { axis: "y", n: 24 })),
    box([30, 6, 2], [33, 9, 48], { r: 0.5 }), box([30, 27, 2], [33, 30, 48], { r: 0.5 }),
    box([33, 8, 2], [52, 12, 4], { r: 0.5, pose: up }), box([33, 24, 2], [52, 28, 4], { r: 0.5, pose: up }),
    box([34, 4, 4], [56, 32, 24], { r: 1, pose: up, hi: on }),
  ],
});

/* Conveyor: parcels light up along the belt as far as the pointer. */
export const conveyor = (): Spec => ({
  id: "conveyor", label: "A conveyor belt carrying six parcels that light up along it as far as the pointer.",
  act: { k: "sweep", from: [0, 10, 18], to: [100, 10, 18], n: 6 },
  parts: [
    ...[0, 50, 96].flatMap((x): Part[] => [box([x, 2, 0], [x + 3, 4, 14], { r: 0.5 }), box([x, 16, 0], [x + 3, 18, 14], { r: 0.5 })]),
    box([-2, 0, 14], [101, 20, 18], { r: 2 }),
    ...Array.from({ length: 6 }, (_, i): Part => box([4 + i * 16, 4, 18], [14 + i * 16, 16, 18 + 6 + (i % 3) * 3], { r: 0.8, u: i, pose: lift(3), hi: on })),
  ],
});

/* Solar panels: a row of three that tilt to face the pointer. */
export const solar = (): Spec => ({
  id: "solar", label: "Three solar panels on posts that turn together to face the pointer.",
  act: { k: "aim", c: [50, 16, 14] }, rest: [90],
  parts: [0, 1, 2].flatMap((i): Part[] => { const c: V3 = [16 + i * 34, 16, 0];
    return [box([c[0] - 1.5, c[1] - 1.5, 0], [c[0] + 1.5, c[1] + 1.5, 14], { r: 0.5 }),
      ...all([face([[c[0] - 13, c[1] - 9, 18], [c[0] + 13, c[1] - 9, 18], [c[0] + 13, c[1] + 9, 10], [c[0] - 13, c[1] + 9, 10]]),
        ...[-4.5, 4.5].map((d): Part => line([[c[0] + d * 2.9 - 0, c[1] - 9, 18], [c[0] + d * 2.9, c[1] + 9, 10]], { cls: "nf lo" })),
        line([[c[0] - 13, c[1], 14], [c[0] + 13, c[1], 14]], { cls: "nf lo" })], { pose: (v: number): Pose => ({ axis: "z", at: c, deg: v - 90 }) })]; }),
});

/* Chimes: wind chimes; the tube under the pointer swings out. */
export const chimes = (): Spec => ({
  id: "chimes", label: "Wind chimes: the tube under the pointer swings out and rings.",
  act: { k: "pick", from: [0, 10, 40], to: [60, 10, 40], n: 6 },
  parts: [
    cyl([30, 10, 72], 26, 2.5, { n: 48 }), line([[30, 10, 74.5], [30, 10, 88]]),
    ...Array.from({ length: 6 }, (_, i): Part[] => { const x = 8 + i * 8.8, top = 70, len = 26 + ((i * 7) % 4) * 6, sw = (v: number): Pose => ({ axis: "y", at: [x, 10, top], deg: -24 * v });
      return [line([[x, 10, top], [x, 10, top - 6]], { cls: "nf lo", u: i, pose: sw }), cyl([x, 10, top - 6 - len], 2, len, { n: 14, u: i, pose: sw, hi: on })]; }).flat(),
  ],
});
