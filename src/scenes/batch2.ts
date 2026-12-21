import { box, cyl, face, line, rect, lift, slide, hinge, on, shell, type Spec, type V3, type Part, type Pose } from "../scene";

const with_ = (parts: Part[], o: Partial<Part>): Part[] => parts.map((p) => ({ ...p, ...o }) as Part);
const legs = (x0: number, y0: number, x1: number, y1: number, z: number, t = 3): Part[] =>
  [[x0, y0], [x1 - t, y0], [x0, y1 - t], [x1 - t, y1 - t]].map(([x, y]) => box([x, y, 0], [x + t, y + t, z], { r: 0.8 }));

/* Chair: it tips back on its rear legs as the pointer nears. */
const tip = (v: number): Pose => ({ axis: "x", at: [0, 0, 0], deg: -16 * v });
export const chair = (): Spec => ({
  id: "chair", label: "A chair that tips back on its rear legs as the pointer nears.",
  act: { k: "near", c: [15, 15, 20] },
  parts: with_([...legs(0, 0, 30, 30, 24), box([-1, -1, 24], [31, 31, 28], { r: 2 }), box([0, 0, 28], [30, 4, 62], { r: 2 }),
    line([[4, 4.1, 36], [26, 4.1, 36]], { cls: "nf lo" }), line([[4, 4.1, 46], [26, 4.1, 46]], { cls: "nf lo" })], { pose: tip, hi: on }),
});

/* Shutters: a window whose two shutters swing open toward you as the pointer nears. */
export const shutters = (): Spec => ({
  id: "shutters", label: "A window in a wall whose two shutters swing open toward you as the pointer nears.",
  act: { k: "near", c: [40, 10, 40] },
  parts: [
    box([0, 0, 0], [80, 8, 70], { r: 1 }),
    box([22, 8, 20], [58, 9, 58], { r: 0.5 }),
    line([[40, 9.1, 20], [40, 9.1, 58]], { cls: "nf lo" }), line([[22, 9.1, 39], [58, 9.1, 39]], { cls: "nf lo" }),
    box([18, 8, 16], [62, 11, 19], { r: 0.5 }),
    box([22, 9, 20], [40, 11, 58], { r: 0.5, pose: hinge("z", [22, 10, 0], 105), hi: on }),
    box([40, 9, 20], [58, 11, 58], { r: 0.5, pose: hinge("z", [58, 10, 0], -105), hi: on }),
    ...[0, 1, 2, 3, 4, 5].map((i): Part => line([[24, 11.1, 24 + i * 6], [38, 11.1, 24 + i * 6]], { cls: "nf lo", pose: hinge("z", [22, 10, 0], 105) })),
    ...[0, 1, 2, 3, 4, 5].map((i): Part => line([[42, 11.1, 24 + i * 6], [56, 11.1, 24 + i * 6]], { cls: "nf lo", pose: hinge("z", [58, 10, 0], -105) })),
  ],
});

/* Wardrobe: both doors open as the pointer nears, and the hanging clothes show. */
export const wardrobe = (): Spec => ({
  id: "wardrobe", label: "A wardrobe whose two doors open as the pointer nears, showing what hangs inside.",
  act: { k: "near", c: [30, 22, 40] },
  parts: [
    ...shell([0, 0, 0], [60, 24, 80], 2, ["y+"]),
    line([[3, 12, 72], [57, 12, 72]], { cls: "nf" }),
    ...[8, 16, 24, 32, 40, 48].map((x, i): Part => face([[x, 12, 72], [x + 5, 12, 72], [x + 5 + (i % 2), 12, 36 + (i % 3) * 6], [x - 1, 12, 36 + (i % 3) * 6]])),
    box([0, 24, 3], [30, 26, 80], { r: 0.5, pose: hinge("z", [0, 25, 0], 100), hi: on }),
    box([30, 24, 3], [60, 26, 80], { r: 0.5, pose: hinge("z", [60, 25, 0], -100), hi: on }),
    cyl([27, 26, 40], 1, 1.5, { axis: "y", pose: hinge("z", [0, 25, 0], 100) }),
    cyl([33, 26, 40], 1, 1.5, { axis: "y", pose: hinge("z", [60, 25, 0], -100) }),
  ],
});

/* Fridge: the door swings open as the pointer nears; shelves and jars inside. */
const fdoor = hinge("z", [40, 30, 0], -110);
export const fridge = (): Spec => ({
  id: "fridge", label: "A fridge whose door swings open as the pointer nears, with shelves and jars inside.",
  act: { k: "near", c: [20, 30, 45] },
  parts: [
    ...shell([0, 0, 0], [40, 30, 90], 2.5, ["y+"]),
    ...[24, 46, 66].map((z): Part => box([2.5, 2.5, z - 1], [37.5, 29, z], { r: 0.3 })),
    cyl([10, 20, 24], 3.5, 9), cyl([20, 22, 24], 3, 12), cyl([28, 18, 46], 4, 7), box([6, 16, 66], [16, 26, 72], { r: 1 }),
    box([0, 30, 0], [40, 34, 90], { r: 2, pose: fdoor, hi: on }),
    line([[6, 34.1, 52], [6, 34.1, 76]], { cls: "nf", pose: fdoor }),
  ],
});

/* Stove: the four rings light one after another as the pointer moves along the knobs. */
const rings: [number, number][] = [[14, 12], [36, 12], [14, 30], [36, 30]];
export const stove = (): Spec => ({
  id: "stove", label: "A stove whose four rings light one after another as the pointer moves along the knobs.",
  act: { k: "sweep", from: [4, 44, 30], to: [46, 44, 30], n: 4 },
  parts: [
    box([0, 0, 0], [50, 44, 34], { r: 2 }),
    face([[4, 44, 4], [46, 44, 4], [46, 44, 24], [4, 44, 24]], { cls: "nf lo" }),
    ...rings.flatMap(([x, y], i): Part[] => [cyl([x, y, 34], 7, 0.6, { u: i, hi: on }), cyl([x, y, 34.6], 3.5, 0.6, { u: i, hi: on })]),
    ...[0, 1, 2, 3].map((i): Part => cyl([8 + i * 11.3, 44, 28], 2.4, 2.5, { axis: "y", u: i, hi: on })),
  ],
});

/* Washer: the round door opens as the pointer nears. */
const wdoor = hinge("z", [6, 40, 0], 100);
export const washer = (): Spec => ({
  id: "washer", label: "A washing machine whose round door swings open as the pointer nears.",
  act: { k: "near", c: [20, 40, 30] },
  parts: [
    box([0, 0, 0], [44, 40, 52], { r: 2 }),
    line([[3, 40.1, 44], [41, 40.1, 44]], { cls: "nf lo" }),
    cyl([34, 40, 48], 1.8, 1.2, { axis: "y" }), face([[5, 40.1, 46], [16, 40.1, 46], [16, 40.1, 50], [5, 40.1, 50]], { cls: "nf lo" }),
    cyl([22, 40, 22], 13, 0.4, { axis: "y", cls: "nf lo" }),
    cyl([22, 40, 22], 14, 2.5, { axis: "y", pose: wdoor, hi: on }),
  ],
});

/* Mailbox: the flag rises and the door drops open as the pointer nears. */
export const mailbox = (): Spec => ({
  id: "mailbox", label: "A mailbox on a post: as the pointer nears, the flag goes up and the door drops open.",
  act: { k: "near", c: [20, 10, 40] },
  parts: [
    box([14, 6, 0], [20, 12, 32], { r: 1 }),
    box([0, 0, 32], [36, 18, 46], { r: 2 }),
    cyl([0, 9, 46], 9, 36, { axis: "x", n: 40 }),
    box([36, 0, 32], [37.5, 18, 54], { r: 0.6, pose: hinge("y", [37, 9, 32], 80), hi: on }),
    box([18, 18, 44], [20, 19.5, 60], { r: 0.5 }),
    box([18, 18, 56], [26, 19.5, 60], { r: 0.5, pose: (v) => ({ axis: "y", at: [19, 19, 58], deg: -90 + 90 * v }), hi: on }),
  ],
});

/* Gate: a garden gate in its fence swings open as the pointer nears. */
const fence = (x0: number, x1: number): Part[] => [
  box([x0, 0, 14], [x0 + Math.floor((x1 - x0) / 7) * 7, 2, 17], { r: 0.5 }), box([x0, 0, 30], [x0 + Math.floor((x1 - x0) / 7) * 7, 2, 33], { r: 0.5 }),
  ...Array.from({ length: Math.floor((x1 - x0) / 7) }, (_, i): Part => box([x0 + 1 + i * 7, 2, 0], [x0 + 5 + i * 7, 4, 40], { r: 0.5 })),
];
export const gate = (): Spec => ({
  id: "gate", label: "A garden gate in a picket fence that swings open toward you as the pointer nears.",
  act: { k: "near", c: [48, 4, 20] },
  parts: [
    ...fence(0, 34), ...fence(66, 100),
    box([34, 0, 0], [37, 4, 46], { r: 1 }), box([63, 0, 0], [66, 4, 46], { r: 1 }),
    ...with_([box([37, 2, 12], [63, 4, 15], { r: 0.5 }), box([37, 2, 30], [63, 4, 33], { r: 0.5 }),
      ...[0, 1, 2, 3].map((i): Part => box([38 + i * 6.5, 4, 2], [42 + i * 6.5, 6, 40], { r: 0.5 }))], { pose: hinge("z", [37, 4, 0], 95), hi: on }),
  ],
});

/* Garage: the door rolls up as the pointer nears. */
export const garage = (): Spec => ({
  id: "garage", label: "A garage whose door rolls up as the pointer nears.",
  act: { k: "near", c: [30, 50, 20] },
  parts: [
    box([0, 0, 0], [60, 50, 40], { r: 1 }),
    face([[0, 0, 40], [60, 0, 40], [60, 25, 56], [0, 25, 56]]), face([[0, 50, 40], [60, 50, 40], [60, 25, 56], [0, 25, 56]]),
    face([[8, 50.05, 1], [52, 50.05, 1], [52, 50.05, 32], [8, 50.05, 32]], { cls: "nf lo" }),
    ...[0, 1, 2, 3, 4].map((i): Part => face([[8, 50.2, 1 + i * 6.2], [52, 50.2, 1 + i * 6.2], [52, 50.2, 7 + i * 6.2], [8, 50.2, 7 + i * 6.2]],
      { pose: (v) => ({ t: [0, 0, Math.min(v * 34, 31 - i * 6.2)] }), hi: on })),
  ],
});

/* Switches: four light switches flip on one after another as the pointer moves along the plate. */
export const switches = (): Spec => ({
  id: "switches", label: "A plate of four light switches that flip on one after another as the pointer moves along it.",
  act: { k: "sweep", from: [4, 8, 20], to: [60, 8, 20], n: 4 },
  parts: [
    box([0, 0, 0], [64, 8, 30], { r: 3 }),
    ...[0, 1, 2, 3].flatMap((i): Part[] => [
      face([[6 + i * 14.5, 8.1, 7], [16 + i * 14.5, 8.1, 7], [16 + i * 14.5, 8.1, 23], [6 + i * 14.5, 8.1, 23]], { cls: "nf lo" }),
      box([8.5 + i * 14.5, 8, 9], [13.5 + i * 14.5, 12, 15], { r: 1, u: i, pose: (v) => ({ t: [0, 0, 6 * v] }), hi: on }),
    ]),
  ],
});

/* Teapot: it tips to pour toward the side the pointer is on. */
const pour = (v: number): Pose => ({ axis: "y", at: [20, 15, 0], deg: 28 * v });
export const teapot = (): Spec => ({
  id: "teapot", label: "A teapot that tips to pour toward the side the pointer is on.",
  act: { k: "side", c: [20, 15, 20] },
  parts: with_([
    cyl([20, 15, 0], 15, 22, { n: 48 }), cyl([20, 15, 22], 9, 3), cyl([20, 15, 25], 2.5, 3),
    box([34, 13, 10], [48, 17, 14], { r: 1.5 }), box([46, 13, 13], [50, 17, 22], { r: 1.5 }),
    box([-2, 13.5, 6], [2, 16.5, 20], { r: 2 }),
  ], { pose: pour, hi: (v) => Math.abs(v) > 0.6 }),
});

/* Toaster: two slices pop up as the pointer nears. */
export const toaster = (): Spec => ({
  id: "toaster", label: "A toaster whose two slices pop up as the pointer nears.",
  act: { k: "near", c: [22, 14, 20] },
  parts: [
    box([0, 0, 0], [44, 28, 24], { r: 5 }),
    face([[6, 8, 24.1], [38, 8, 24.1], [38, 11, 24.1], [6, 11, 24.1]], { cls: "nf lo" }), face([[6, 17, 24.1], [38, 17, 24.1], [38, 20, 24.1], [6, 20, 24.1]], { cls: "nf lo" }),
    box([8, 8.5, 8], [36, 10.5, 24], { r: 2, pose: lift(14), hi: on, bias: -0.5 }), box([8, 17.5, 8], [36, 19.5, 24], { r: 2, pose: lift(14), hi: on, bias: -0.5 }),
    box([44, 12, 16], [48, 16, 19], { r: 1, pose: slide(0, 0, -9) }),
  ],
});

/* Jar: the lid turns and lifts off as the pointer nears. */
export const jar = (): Spec => ({
  id: "jar", label: "A storage jar whose lid turns and lifts off as the pointer nears.",
  act: { k: "near", c: [16, 16, 30] },
  parts: [
    cyl([16, 16, 0], 14, 34, { n: 48 }), cyl([16, 16, 34], 11, 3),
    line([[9, 29.5, 10], [9, 29.5, 26]], { cls: "nf lo" }),
    cyl([16, 16, 37], 12, 5, { pose: (v) => ({ axis: "z", at: [16, 16, 0], deg: 120 * v, t: [0, 0, 16 * v] }), hi: on }),
  ],
});

/* Cups: a tray of five cups; the ones near the pointer lift. */
const cupAt: V3[] = [[12, 12, 3], [32, 10, 3], [52, 12, 3], [22, 30, 3], [42, 30, 3]];
export const cups = (): Spec => ({
  id: "cups", label: "A tray of five cups: the ones near the pointer lift off it.",
  act: { k: "field", at: cupAt, R: 26, z: 3 },
  parts: [box([0, 0, 0], [64, 42, 3], { r: 4 }), ...cupAt.flatMap((c, i): Part[] => [
    cyl(c, 6, 10, { u: i, pose: lift(14), hi: on }), box([c[0] + 5, c[1] - 1, 5], [c[0] + 9, c[1] + 1, 11], { r: 1.5, u: i, pose: lift(14) })])],
});

/* Pans: three pans on a hob; their lids lift near the pointer. */
const panAt: V3[] = [[14, 14, 4], [42, 14, 4], [28, 38, 4]];
export const pans = (): Spec => ({
  id: "pans", label: "Three pans on a hob: the lids near the pointer lift off.",
  act: { k: "field", at: panAt, R: 30, z: 4 },
  parts: [box([0, 0, 0], [58, 54, 4], { r: 3 }), ...panAt.flatMap((c, i): Part[] => [
    cyl(c, 11, 10), box([c[0] + 10, c[1] - 1.5, 10], [c[0] + 24, c[1] + 1.5, 13], { r: 1 }),
    cyl([c[0], c[1], 14], 11.5, 1.5, { u: i, pose: lift(12), hi: on }), cyl([c[0], c[1], 15.5], 2, 2, { u: i, pose: lift(12) })])],
});

/* Spices: a rack of six jars; the one under the pointer tilts out. */
export const spices = (): Spec => ({
  id: "spices", label: "A spice rack of six jars: the one under the pointer tilts out toward you.",
  act: { k: "pick", from: [2, 10, 14], to: [86, 10, 14], n: 6 }, rest: [0, 0, 1, 0, 0, 0],
  parts: [
    box([0, 0, 0], [88, 4, 34], { r: 1 }), box([0, 4, 4], [88, 16, 6], { r: 1 }), box([0, 14, 6], [88, 16, 11], { r: 0.5 }),
    ...[0, 1, 2, 3, 4, 5].flatMap((i): Part[] => { const x = 8 + i * 14.4, tilt = (v: number): Pose => ({ axis: "x", at: [x, 14, 6], deg: -24 * v });
      return [cyl([x, 9, 6], 5, 15, { u: i, pose: tilt, hi: on }), cyl([x, 9, 21], 5.3, 4, { u: i, pose: tilt })]; }),
  ],
});

/* Cake: the candles light one after another as the pointer moves round. */
const candleAt: V3[] = Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * Math.PI * 2 + Math.PI * 0.75; return [24 + 14 * Math.cos(t), 24 + 14 * Math.sin(t), 22]; });
export const cake = (): Spec => ({
  id: "cake", label: "A birthday cake whose candles light one after another as the pointer moves across it.",
  act: { k: "sweep", from: [4, 4, 22], to: [44, 44, 22], n: 8 },
  parts: [cyl([24, 24, 0], 24, 2, { n: 56 }), cyl([24, 24, 2], 20, 20, { n: 56 }), ...candleAt
    .slice().sort((a, b) => a[0] + a[1] - (b[0] + b[1]))
    .flatMap((c, i): Part[] => [cyl(c, 1.2, 9, { n: 12 }), face([[c[0], c[1], c[2] + 10], [c[0] + 1.6, c[1], c[2] + 13], [c[0], c[1], c[2] + 17], [c[0] - 1.6, c[1], c[2] + 13]], { u: i, hi: on, cls: "nf lo" })])],
});

/* Eggs: the carton lid opens as the pointer nears, six eggs inside. */
export const eggs = (): Spec => ({
  id: "eggs", label: "An egg carton whose lid opens as the pointer nears, six eggs inside.",
  act: { k: "near", c: [24, 15, 10] },
  parts: [
    box([0, 0, 0], [48, 30, 9], { r: 2 }),
    ...[0, 1, 2].flatMap((c) => [0, 1].map((r): Part => cyl([9 + c * 15, 8 + r * 14, 6], 5, 7, { n: 24 }))),
    ...shell([0, 0, 9], [48, 30, 15], 1, ["z-"], { pose: hinge("x", [0, 0, 9], 115), hi: on }),
  ],
});

/* Desk lamp: its head turns to shine where the pointer is. */
export const desklamp = (): Spec => ({
  id: "desklamp", label: "A desk lamp on its arm that turns to shine where the pointer is.",
  act: { k: "aim", c: [20, 20, 0] }, rest: [-50],
  parts: [
    cyl([20, 20, 0], 12, 3),
    ...with_([
      box([18, 18, 3], [22, 22, 38], { r: 1 }), cyl([20, 20, 38], 3, 4),
      box([22, 18.5, 38.5], [48, 21.5, 41.5], { r: 1 }),
      cyl([50, 20, 28], 9, 12, { n: 32 }), cyl([50, 20, 40], 4, 3),
      line([[42, 20, 28], [36, 20, 4]], { cls: "nf lo" }), line([[58, 20, 28], [70, 20, 4]], { cls: "nf lo" }),
    ], { pose: (v) => ({ axis: "z", at: [20, 20, 0], deg: v }) }),
  ],
});

/* Bookshelf: the book under the pointer tips out. */
const spines = [10, 7, 9, 6, 11, 8, 7, 10, 6, 9];
const bookX: number[] = []; spines.reduce((x, w) => (bookX.push(x), x + w + 0.6), 2);
export const bookshelf = (): Spec => ({
  id: "bookshelf", label: "A shelf of ten books: the one under the pointer tips out toward you.",
  act: { k: "pick", from: [2, 20, 20], to: [92, 20, 20], n: 10 }, rest: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
  parts: [
    box([0, 0, 0], [96, 24, 3], { r: 1 }), box([0, 0, 3], [96, 3, 46], { r: 0.5 }),
    ...spines.flatMap((w, i): Part[] => { const x = bookX[i], h = 30 + ((i * 7) % 11), t = (v: number): Pose => ({ axis: "x", at: [x, 22, 3], deg: -22 * v });
      return [box([x, 4, 3], [x + w, 22, 3 + h], { r: 0.8, u: i, pose: t, hi: on }), line([[x + 1.5, 22.05, 3 + h * 0.7], [x + w - 1.5, 22.05, 3 + h * 0.7]], { cls: "nf lo", u: i, pose: t })]; }),
  ],
});
