import { box, cyl, face, line, lift, slide, hinge, on, shell, mesh, type Spec, type V3, type Part, type Pose } from "../scene";
import * as TP from "../meshes/teapot";
import * as EG from "../meshes/egg";
import * as KT from "../meshes/kitchen";
import * as MB from "../meshes/mailbox";
import { trace, panel, disc, strokes, screw, corners, handle, knob, knuckle, rod, arc } from "./_kit";

const with_ = (parts: Part[], o: Partial<Part>): Part[] => parts.map((p) => ({ ...p, ...o }) as Part);
/** A C-shaped handle in the plane y = y0: a ring segment about (cx, cz) between radii r0 and r1, from a0 to a1 degrees. */
const crook = (cx: number, y0: number, cz: number, r0: number, r1: number, a0: number, a1: number, o: Partial<Part> = {}): Part =>
  face([...arc([cx, y0, cz], r1, a0, a1, "xz", 14), ...arc([cx, y0, cz], r0, a1, a0, "xz", 14)], o as object);

/* Chair: a wooden dining chair that rocks back on its rear legs as the pointer nears. */
export const chair = (): Spec => ({
  id: "chair", label: "A wooden chair that rocks back on its rear legs as the pointer nears.",
  act: { k: "near", c: [15, 15, 20] },
  parts: with_([
    box([0, 0, 0], [3, 3, 66], { r: 0.8 }), box([27, 0, 0], [30, 3, 66], { r: 0.8 }),
    box([0.5, 27, 0], [3, 29.5, 24], { r: 0.8 }), box([27, 27, 0], [29.5, 29.5, 24], { r: 0.8 }),
    box([3, 0.8, 7], [27, 2.2, 9], { r: 0.4 }), box([0.8, 3, 9], [2.2, 27, 11], { r: 0.4 }), box([27.8, 3, 9], [29.2, 27, 11], { r: 0.4 }),
    box([-1, -1, 24], [31, 31, 27], { r: 1.6 }),
    trace("y", 31, [[1, 25.5], [29, 25.5]], { cls: "wire faint" }),
    box([3, 0.5, 56], [27, 2.5, 63], { r: 1 }), box([3, 0.5, 32], [27, 2.5, 34], { r: 0.5 }),
    ...[9, 14, 19].map((x): Part => box([x, 1, 34], [x + 2, 2, 56], { r: 0.4 })),
  ], { pose: hinge("x", [0, 0, 0], 14), hi: on }),
});

/* Shutters: a sash window in a brick wall whose two louvred shutters swing open toward you as the pointer nears. */
export const shutters = (): Spec => {
  const L = hinge("z", [22, 10, 0], 105), Rt = hinge("z", [58, 10, 0], -105);
  const shutter = (x0: number, p: (v: number) => Pose): Part[] => [
    box([x0, 9, 20], [x0 + 18, 11, 58], { r: 0.4, pose: p, hi: on }),
    panel("y", 11, x0 + 2, 22, x0 + 16, 56, { cls: "wire faint", pose: p }),
    trace("y", 11, [[x0 + 2, 39], [x0 + 16, 39]], { cls: "wire faint", pose: p }),
    ...strokes("y", 11, x0 + 3, 24, x0 + 15, 37, 6, "a", { pose: p }), ...strokes("y", 11, x0 + 3, 41, x0 + 15, 54, 6, "a", { pose: p }),
  ];
  return {
    id: "shutters", label: "A window in a brick wall whose two louvred shutters swing open toward you as the pointer nears.",
    act: { k: "near", c: [40, 10, 40] },
    parts: [
      box([0, 0, 0], [80, 8, 70], { r: 0.6 }),
      ...Array.from({ length: 9 }, (_, i): Part => trace("y", 8, [[1, 5 + i * 7], [17, 5 + i * 7]], { cls: "wire faint" })),
      ...Array.from({ length: 9 }, (_, i): Part => trace("y", 8, [[63, 5 + i * 7], [79, 5 + i * 7]], { cls: "wire faint" })),
      box([21, 5, 20], [59, 8.6, 59], { r: 0.4, paint: "#ecebe6" }),
      panel("y", 8.6, 23, 22, 57, 57, { cls: "wire", paint: "#46545f" }), trace("y", 8.6, [[23, 39.5], [57, 39.5]]), trace("y", 8.6, [[40, 22], [40, 57]], { cls: "wire faint" }),
      box([19, 5, 16], [61, 12, 19], { r: 0.5, paint: "#ecebe6" }), box([20, 5, 59], [60, 9, 62], { r: 0.4, paint: "#ecebe6" }),
      ...[24, 50].flatMap((z): Part[] => [knuckle(22, 9.5, z, z + 4, 0.8), knuckle(58, 9.5, z, z + 4, 0.8)]),
      box([7, 8, 38], [9, 10, 40], { r: 0.3 }), box([71, 8, 38], [73, 10, 40], { r: 0.3 }),
      ...shutter(22, L), ...shutter(40, Rt),
    ],
  };
};

/* Wardrobe: a panelled wardrobe whose two doors open as the pointer nears, showing what hangs inside. */
export const wardrobe = (): Spec => {
  const L = hinge("z", [0, 25, 0], 100), Rt = hinge("z", [60, 25, 0], -100);
  const door = (x0: number, p: (v: number) => Pose, kx: number): Part[] => [
    box([x0, 24, 5], [x0 + 30, 26, 80], { r: 0.4, pose: p, hi: on }),
    panel("y", 26, x0 + 4, 46, x0 + 26, 76, { r: 0.6, pose: p }), panel("y", 26, x0 + 5.2, 47.2, x0 + 24.8, 74.8, { r: 0.4, cls: "wire faint", pose: p }),
    panel("y", 26, x0 + 4, 9, x0 + 26, 42, { r: 0.6, pose: p }), panel("y", 26, x0 + 5.2, 10.2, x0 + 24.8, 40.8, { r: 0.4, cls: "wire faint", pose: p }),
    knob("y", 26, kx, 44, 1, 1.4, { n: 12, pose: p }),
  ];
  return {
    id: "wardrobe", label: "A wardrobe whose two panelled doors open as the pointer nears, showing what hangs inside.",
    act: { k: "near", c: [30, 22, 40] },
    parts: [
      box([1, 1, 0], [59, 25, 5], { r: 0.4 }),
      ...shell([0, 0, 5], [60, 24, 80], 2, ["y+"]),
      box([2, 2, 66], [58, 22, 67], { r: 0.3 }),
      cyl([2, 12, 72], 0.7, 56, { axis: "x", n: 10 }),
      ...[8, 16, 24, 32, 40, 48].flatMap((x, i): Part[] => [
        line(arc([x + 2.5, 12, 73.5], 1.4, 0, 200, "xz", 8), { cls: "wire faint" }),
        line([[x - 2, 12, 69], [x + 2.5, 12, 72], [x + 7, 12, 69]]),
        face([[x - 2, 12, 69], [x + 7, 12, 69], [x + 7 + (i % 2), 12, 36 + (i % 3) * 6], [x - 3, 12, 36 + (i % 3) * 6]]),
      ]),
      box([-1.5, -1.5, 80], [61.5, 27.5, 84], { r: 0.8 }),
      trace("y", 27.5, [[-1.5, 82], [61.5, 82]], { cls: "wire faint" }),
      ...door(0, L, 26.5), ...door(30, Rt, 33.5),
      disc("y", 26, 33.5, 40, 0.5, { cls: "wire faint", n: 8, pose: Rt }),
    ],
  };
};

/* Fridge: a fridge freezer whose lower door swings open as the pointer nears, with shelves, bottles and jars inside. */
const fdoor = hinge("z", [40, 30, 0], -110);
export const fridge = (): Spec => ({
  id: "fridge", label: "A fridge freezer whose door swings open as the pointer nears, with shelves, bottles and jars inside.",
  act: { k: "near", c: [20, 30, 45] },
  parts: [
    ...shell([0, 0, 4], [40, 30, 66], 2.5, ["y+"]),
    box([1, 1, 0], [39, 29, 4], { r: 0.4 }), ...strokes("y", 29, 8, 1, 32, 3, 2),
    ...[22, 42].map((z): Part => box([2.5, 2.5, z - 1], [37.5, 29, z], { r: 0.3 })),
    box([2.5, 3, 6.5], [37.5, 29, 14], { r: 1 }), trace("y", 29, [[4, 12], [36, 12]], { cls: "wire faint" }),
    cyl([9, 18, 22], 3, 13, { n: 16 }), cyl([9, 18, 35], 1.4, 4, { n: 10 }),
    cyl([17, 20, 22], 3.4, 8, { n: 16 }), cyl([17, 20, 30], 3.6, 1.6, { n: 16 }),
    cyl([28, 18, 42], 4, 6, { n: 18 }), cyl([28, 18, 48], 4.2, 1.6, { n: 18 }),
    box([6, 12, 42], [18, 24, 47], { r: 1 }), ...[9, 13, 17].map((x): Part => cyl([x - 1, 26, 42], 1.4, 2.2, { n: 10 })),
    box([0, 30, 4], [40, 34, 64], { r: 1.5, pose: fdoor, hi: on }),
    box([4, 34, 49], [5.6, 36.4, 50.4], { r: 0.4, pose: fdoor }), box([4, 34, 61.6], [5.6, 36.4, 63], { r: 0.4, pose: fdoor }), box([4, 35.2, 49], [5.6, 36.6, 63], { r: 0.5, pose: fdoor }),
    box([2, 26, 22], [38, 30, 24], { r: 0.4, pose: fdoor }), box([2, 26, 44], [38, 30, 46], { r: 0.4, pose: fdoor }),
    box([0, 0, 66], [40, 30, 67], { r: 0.3 }),
    box([0, 0, 67], [40, 34, 90], { r: 1.5 }),
    box([4, 34, 70], [5.6, 36.4, 86], { r: 0.5 }),
    trace("y", 34, [[30, 84], [36, 84]], { cls: "wire faint" }),
  ],
});

/* Stove: a cooker whose four burners light one after another as the pointer moves along the knobs. */
const rings: [number, number][] = [[14, 12], [36, 12], [14, 31], [36, 31]];
export const stove = (): Spec => ({
  id: "stove", label: "A cooker whose four burners light one after another as the pointer moves along the knobs.",
  act: { k: "sweep", from: [4, 44, 30], to: [46, 44, 30], n: 4 },
  parts: [
    box([1, 1, 0], [49, 43, 3], { r: 0.4 }),
    box([0, 0, 3], [50, 44, 34], { r: 1.6 }),
    box([0, -4, 34], [50, 0, 52], { r: 1 }), panel("y", 0, 6, 42, 44, 48, { r: 0.6, cls: "wire faint" }),
    panel("y", 44, 4, 7, 46, 25, { r: 1 }), panel("y", 44, 10, 11, 40, 20, { r: 1, cls: "wire faint" }),
    ...handle("y", 44, 8, 42, 23, { out: 2.4, t: 1.2 }),
    panel("y", 44, 4, 3.6, 46, 6, { cls: "wire faint" }),
    ...rings.flatMap(([x, y], i): Part[] => [
      cyl([x, y, 34], 7.5, 0.5, { n: 32 }),
      cyl([x, y, 34.5], 4.4, 1, { n: 26, u: i, hi: on }), cyl([x, y, 35.5], 2.4, 0.6, { n: 18, u: i, hi: on }),
      ...[0, 90, 180, 270].map((a): Part => { const t = (a * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
        return line([[x + 5 * c, y + 5 * s, 36.4], [x + 8.5 * c, y + 8.5 * s, 36.4]], { cls: "wire" }); }),
    ]),
    ...[0, 1, 2, 3].flatMap((i): Part[] => [
      cyl([8 + i * 11.3, 44, 29.5], 2.6, 2.4, { axis: "y", n: 18, u: i, hi: on }),
      trace("y", 46.4, [[8 + i * 11.3, 28], [8 + i * 11.3, 31]], { u: i, pose: (v) => ({ axis: "y", at: [8 + i * 11.3, 46, 29.5], deg: -90 * v }) }),
    ]),
  ],
});

/* Washer: a front-loading washing machine whose round door swings open as the pointer nears, and the drum inside spins. */
const wdoor = hinge("z", [8, 40, 0], 100), spin = hinge("y", [22, 40.25, 24], 540);
export const washer = (): Spec => ({
  id: "washer", label: "A washing machine whose round door swings open as the pointer nears, and the drum spins.",
  act: { k: "near", c: [20, 40, 30] },
  parts: [
    box([1, 1, 0], [43, 39, 2], { r: 0.4 }),
    box([0, 0, 2], [44, 40, 52], { r: 2 }),
    trace("y", 40, [[2, 43], [42, 43]], { cls: "wire faint" }),
    panel("y", 40, 3, 44.5, 15, 50, { r: 0.6 }), trace("y", 40, [[11, 45.5], [11, 49]], { cls: "wire faint" }),
    knob("y", 40, 27, 47.5, 2.6, 1.4, { n: 20 }), trace("y", 41.4, [[27, 47.5], [27, 49.6]], { cls: "wire faint" }),
    panel("y", 40, 33, 46, 41, 49.5, { r: 0.4, cls: "wire faint" }),
    panel("y", 40, 4, 4, 40, 8, { r: 0.6, cls: "wire faint" }),
    cyl([22, 39, 24], 13.4, 1.2, { axis: "y", n: 44 }),
    disc("y", 40.2, 22, 24, 11, { n: 40, cls: "wire faint" }),
    disc("y", 40.22, 22, 24, 2.2, { n: 16, cls: "wire faint", pose: spin }),
    ...[90, 210, 330].map((a): Part => { const t = (a * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t), q = (r: number, w: number): [number, number] => [22 + r * c - w * s, 24 + r * s + w * c];
      return trace("y", 40.25, [q(10.6, -1.6), q(6.4, -1), q(6.4, 1), q(10.6, 1.6)], { pose: spin, hi: on }); }),
    ...Array.from({ length: 12 }, (_, k): Part => { const t = ((k * 30 + 15) * Math.PI) / 180; return disc("y", 40.24, 22 + 8.4 * Math.cos(t), 24 + 8.4 * Math.sin(t), 0.45, { n: 6, cls: "wire faint", pose: spin }); }),
    cyl([22, 40, 24], 14, 2.6, { axis: "y", n: 44, pose: wdoor, hi: on }),
    cyl([22, 42.6, 24], 10, 0.4, { axis: "y", n: 40, cls: "wire faint", pose: wdoor }),
    box([33, 42.6, 21], [36, 44, 27], { r: 0.8, pose: wdoor }),
    box([6, 39, 19], [8.5, 41, 29], { r: 0.6 }),
  ],
});

/* Mailbox: a rural mailbox on a post: as the pointer nears, the flag goes up and the door drops open. */
const flag = (v: number): Pose => ({ axis: "y", at: [22, 19, 40], deg: -90 * v });
export const mailbox = (): Spec => ({
  id: "mailbox", label: "A mailbox on a post: as the pointer nears, the flag goes up and the door drops open.",
  act: { k: "near", c: [20, 10, 40] },
  parts: [
    box([11, 4, 0], [19, 14, 2], { r: 0.4 }),
    box([13, 6, 0], [19, 12, 31], { r: 0.6 }),
    box([4, 6, 29], [34, 12, 32], { r: 0.5 }), line([[16, 12.1, 16], [8, 12.1, 29]], { cls: "wire" }), box([7, 6, 16], [9, 8, 29], { r: 0.4, cls: "rim faint" }),
    mesh(MB.mailbox, { at: [0, 0, 32] }),
    face([[37.5, 0, 32], [37.5, 18, 32], ...arc([37.5, 9, 41], 9, 0, 180, "yz", 16)], { pose: hinge("y", [36.5, 9, 32], 85), hi: on }),
    box([37.5, 7.5, 44], [39.5, 10.5, 47], { r: 0.4, pose: hinge("y", [36.5, 9, 32], 85) }),
    box([21, 18, 37], [23, 19.6, 41], { r: 0.4 }),
    box([21, 18.4, 40], [38, 19.4, 42], { r: 0.4, pose: flag, hi: on }),
    box([30, 18.4, 42], [38, 19.4, 48], { r: 0.4, pose: flag, hi: on }),
  ],
});

/* Gate: a garden gate with a brace in a picket fence that swings open toward you as the pointer nears. */
const picket = (x: number, y: number, top: number, o: Partial<Part> = {}): Part[] => [
  box([x, y, 0], [x + 4, y + 2, top], { r: 0.4, ...o } as object),
  face([[x, y + 2, top], [x + 4, y + 2, top], [x + 2, y + 2, top + 3]], { ...o, bias: 0.5 } as object),
  face([[x + 4, y, top], [x + 4, y + 2, top], [x + 2, y + 2, top + 3], [x + 2, y, top + 3]], { ...o, bias: 0.4 } as object),
];
const fence = (x0: number, x1: number): Part[] => {
  const n = Math.floor((x1 - x0) / 7), w = n * 7;
  return [box([x0, 0, 10], [x0 + w, 2, 13], { r: 0.5 }), box([x0, 0, 28], [x0 + w, 2, 31], { r: 0.5 }), ...Array.from({ length: n }, (_, i): Part[] => picket(x0 + 1.5 + i * 7, 2, 37)).flat()];
};
export const gate = (): Spec => {
  const o = { pose: hinge("z", [63, 4, 0], -90), hi: on };
  return {
    id: "gate", label: "A garden gate in a picket fence that swings open toward you as the pointer nears.",
    act: { k: "near", c: [52, 4, 20] },
    parts: [
      ...fence(0, 34), ...fence(66, 100),
      ...[33, 63].flatMap((x): Part[] => [box([x, -0.5, 0], [x + 4, 4, 44], { r: 0.8 }), box([x - 0.5, -1, 44], [x + 4.5, 4.5, 45.5], { r: 0.5 }), cyl([x + 2, 1.75, 45.5], 1.4, 2.2, { n: 12 })]),
      ...[10, 32].map((z): Part => box([61.6, 4, z], [63.4, 5, z + 4], { r: 0.3 })),
      box([37, 4, 22], [38.5, 5.5, 25], { r: 0.3 }),
      ...with_([
        box([37.5, 2, 9], [62.5, 4, 12], { r: 0.5, bias: -4 }), box([37.5, 2, 29], [62.5, 4, 32], { r: 0.5, bias: -4 }),
        face([[61.5, 3.9, 12], [58.5, 3.9, 12], [38.5, 3.9, 29], [41.5, 3.9, 29]], { bias: -3 }),
        ...[0, 1, 2, 3].flatMap((i): Part[] => picket(38.5 + i * 6.3, 4, 38, { side: "y" })), // the pickets stand in front of the rails
        box([38, 5.5, 21.5], [40, 7, 24], { r: 0.3 }),
      ], o),
    ],
  };
};

/* Garage: a garage with a pitched roof whose roller door rolls up into its drum over the opening as the pointer nears, showing the inside. */
/** Where a point inside the garage is seen through the doorway, on the plane y = 50.05. The camera looks along (-0.612, -0.612, -0.5). */
const inside = (x: number, y: number, z: number): V3 => [x + 50 - y, 50.05, z + (50 - y) * 0.8165];
export const garage = (): Spec => {
  const WALL = "#e6dcc6", ROOF = "#50555c", DOOR = "#a9713f", PANE = "#8a5a30", CRATE = "#c9a46e";
  const crate = (y: number, w: number, h: number, c: string): Part[] => [
    face([inside(8, y, 9), inside(8, y - w, 9), inside(8, y - w, 9 + h), inside(8, y, 9 + h)], { paint: c, bias: 2 }),
    face([inside(3, y, 9), inside(8, y, 9), inside(8, y, 9 + h), inside(3, y, 9 + h)], { paint: `color-mix(in oklab,${c},#000 14%)`, bias: 2 })];
  return {
    id: "garage", label: "A garage whose roller door rolls up into its drum as the pointer nears.",
    act: { k: "near", c: [30, 50, 20] },
    parts: [
      box([-2, -2, -1], [62, 70, 0], { r: 1 }),
      box([0, 0, 0], [60, 50, 40], { r: 0.6 }),
      ...strokes("x", 60, 0.6, 5, 49.4, 35, 7), // cladding
      face([[0, 0, 40], [0, 25, 56], [0, 50, 40]], { paint: WALL }), face([[60, 0, 40], [60, 25, 56], [60, 50, 40]], { paint: WALL }),
      face([[-2, -3, 39], [62, -3, 39], [62, 25, 56.5], [-2, 25, 56.5]], { paint: ROOF }), face([[-2, 53, 39], [62, 53, 39], [62, 25, 56.5], [-2, 25, 56.5]], { paint: ROOF }),
      ...Array.from({ length: 5 }, (_, i): Part => line([[-2, 53 - i * 5.6, 39 + i * 3.4], [62, 53 - i * 5.6, 39 + i * 3.4]], { cls: "wire faint" })),
      // the inside: dark side wall, concrete floor, a shelf of boxes
      face([[8, 50.05, 0], [52, 50.05, 0], [52, 50.05, 32], [41.2, 50.05, 32], [8, 50.05, 4.9]], { paint: "#5d5b57" }),
      face([[8, 50.05, 4.9], [41.2, 50.05, 32], [8, 50.05, 32]], { paint: "#24272c", bias: 0.5 }),
      face([inside(2, 42, 9), inside(8, 42, 9), inside(8, 24, 9), inside(2, 24, 9)], { paint: "#8b6a45", bias: 1 }),
      ...crate(30, 5, 4, "#6f8ea3"), ...crate(39, 6, 5.5, CRATE),
      box([6, 50, 0], [8, 51.5, 32], { r: 0.3, bias: 30 }), box([52, 50, 0], [54, 51.5, 32], { r: 0.3, bias: 30 }),
      box([5, 50, 31.6], [55, 55, 38.6], { r: 1.6, bias: 30 }), trace("y", 55, [[7, 33.4], [53, 33.4]], { cls: "wire faint", bias: 31 }),
      box([56, 50, 22], [58.5, 52, 27], { r: 0.5 }), cyl([57.25, 52, 22], 1.6, 1.4, { n: 12, hi: on }),
      ...[0, 1, 2, 3, 4].flatMap((i): Part[] => { const z0 = 1 + i * 6.2, mv = (v: number): Pose => ({ t: [0, 0, Math.min(v * 34, 32 - z0)] }), o = { u: 0, pose: mv, bias: 6 };
        return [
          face([[8, 50.2, z0], [52, 50.2, z0], [52, 50.2, z0 + 6.2], [8, 50.2, z0 + 6.2]], { ...o, paint: DOOR }),
          ...(i === 4 ? [10, 21, 32, 43].map((x): Part => panel("y", 50.2, x, z0 + 1.6, x + 7, z0 + 4.8, { ...o, bias: 7, paint: "#3d5262" }))
            : [10, 31].map((x): Part => panel("y", 50.2, x, z0 + 1.3, x + 19, z0 + 4.9, { ...o, bias: 7, paint: PANE }))),
          ...(i === 0 ? handle("y", 50.2, 27, 33, z0 + 3, { out: 1.2, t: 0.8, ...o, bias: 8 }) : []),
        ]; }),
    ],
  };
};

/* Switches: four toggle switches under their labels; they flip up and their lamps light as the pointer moves along. */
export const switches = (): Spec => ({
  id: "switches", label: "A panel of four toggle switches that flip up and light their lamps as the pointer moves along it.",
  act: { k: "sweep", from: [4, 8, 20], to: [60, 8, 20], n: 4 },
  parts: [
    box([0, 0, 0], [64, 8, 32], { r: 1.5 }),
    ...corners("y", 8, 0, 0, 64, 32, 2.6, 0.8),
    ...[0, 1, 2, 3].flatMap((i): Part[] => { const x = 11 + i * 14, at: V3 = [x, 9, 13];
      return [
        panel("y", 8, x - 5, 23, x + 5, 27.5, { r: 0.4, cls: "wire faint" }), trace("y", 8, [[x - 3, 25.2], [x + (i % 2 ? 1 : 3), 25.2]], { cls: "wire faint" }),
        trace("y", 8, [[x - 4.4, 19], [x - 3, 19]], { cls: "wire faint" }), trace("y", 8, [[x - 4.4, 7], [x - 3, 7]], { cls: "wire faint" }),
        cyl([x, 8, 13], 3, 0.8, { axis: "y", n: 6 }), cyl([x, 8.8, 13], 1.8, 0.8, { axis: "y", n: 16 }),
        box([x - 0.6, 9.4, 12.4], [x + 0.6, 16, 13.6], { r: 0.5, u: i, pose: (v) => ({ axis: "x", at, deg: -32 + 64 * v }), hi: on }),
        cyl([x, 8, 19.5], 1.3, 1.4, { axis: "y", n: 14, u: i, hi: on }),
      ]; }),
  ],
});

/* Teapot: a round teapot that tips to pour toward the side the pointer is on. */
const pour = (v: number): Pose => ({ axis: "y", at: [20, 15, 0], deg: 28 * v });
export const teapot = (): Spec => ({
  id: "teapot", label: "A teapot that tips to pour toward the side the pointer is on.",
  act: { k: "side", c: [20, 15, 20] },
  parts: with_([
    mesh(TP.body, { at: [20, 15, 0] }), mesh(TP.lid, { at: [20, 15, 0] }), mesh(TP.spout, { at: [20, 15, 0] }), mesh(TP.handle, { at: [20, 15, 0] }),
    // the lid seat, the belly band and the foot, round the near side
    ...([[20.6, 9.85, "wire"], [10.6, 16.25, "wire faint"], [1.2, 9.65, "wire faint"]] as [number, number, string][]).map(([z, r, cls]): Part => line(arc([20, 15, z], r, -48, 138, "xy", 18), { cls, bias: 1 })),
  ], { pose: pour, hi: (v) => Math.abs(v) > 0.6 }),
});

/* Toaster: a two-slot toaster whose two slices pop up as the pointer nears. */
export const toaster = (): Spec => ({
  id: "toaster", label: "A toaster whose two slices pop up as the pointer nears.",
  act: { k: "near", c: [22, 14, 20] },
  parts: [
    ...[3, 41].flatMap((x) => [3, 25].map((y): Part => box([x - 1.5, y - 1.5, 0], [x + 1.5, y + 1.5, 1.2], { r: 0.6 }))),
    mesh(KT.toaster, { crease: 50 }),
    trace("y", 28.05, [[5, 8], [39, 8]], { cls: "wire faint" }),
    ...[9.5, 18.5].map((y): Part => mesh(KT.bread, { s: [0.96, 0.9, 1], at: [10, y - 0.9, 4.4], above: 25.2, pose: lift(12), hi: on, crease: 60 })),
    panel("x", 44, 11, 6, 17, 22, { r: 0.8, cls: "wire faint" }),
    box([44, 12, 18], [48, 16, 20.5], { r: 1, pose: slide(0, 0, -10) }),
    knob("y", 28, 22, 6, 2.4, 1.2, { n: 18 }), trace("y", 29.2, [[22, 6], [22, 8]], { cls: "wire faint" }),
    panel("y", 28, 34, 2.4, 41, 3.6, { cls: "wire faint" }),
  ],
});

/* Jar: a glass storage jar with a label; its screw lid turns and lifts off as the pointer nears. */
export const jar = (): Spec => {
  const off = (v: number): Pose => ({ axis: "z", at: [16, 16, 0], deg: 120 * v, t: [0, 0, 16 * v] });
  return {
    id: "jar", label: "A storage jar whose screw lid turns and lifts off as the pointer nears.",
    act: { k: "near", c: [16, 16, 30] },
    parts: [
      cyl([16, 16, 0], 13, 1.4, { n: 48 }), cyl([16, 16, 1.4], 14, 30, { n: 48 }), cyl([16, 16, 31.4], 12, 2.6, { n: 44 }), cyl([16, 16, 34], 10.6, 3, { n: 40 }),
      ...[0, 1].map((k): Part => line(arc([16, 16, 35 + k * 1.4], 10.75, -45, 135, "xy", 16), { cls: "wire faint" })),
      line(arc([16, 16, 13], 14.15, -30, 120, "xy", 18), { cls: "wire" }), line(arc([16, 16, 24], 14.15, -30, 120, "xy", 18), { cls: "wire" }),
      line(arc([16, 16, 19.5], 14.18, 0, 60, "xy", 8), { cls: "wire faint" }), line(arc([16, 16, 17], 14.18, 10, 45, "xy", 6), { cls: "wire faint" }),
      line(arc([16, 16, 2], 14.15, 0, 90, "xy", 10), { cls: "wire faint" }), line(arc([16, 16, 30], 14.15, 0, 90, "xy", 10), { cls: "wire faint" }),
      cyl([16, 16, 36.5], 12, 5, { n: 44, pose: off, hi: on }),
      ...Array.from({ length: 10 }, (_, i): Part => { const t = ((i * 18 - 30) * Math.PI) / 180;
        return line([[16 + 12.1 * Math.cos(t), 16 + 12.1 * Math.sin(t), 37.2], [16 + 12.1 * Math.cos(t), 16 + 12.1 * Math.sin(t), 40.8]], { cls: "wire faint", pose: off, bias: 1 }); }),
    ],
  };
};

/* Cups: a tray of five cups on saucers; the ones near the pointer lift off with their saucers. */
const cupAt: V3[] = [[12, 12, 3], [32, 10, 3], [52, 12, 3], [22, 30, 3], [42, 30, 3]];
export const cups = (): Spec => ({
  id: "cups", label: "A tray of five cups on saucers: the ones near the pointer lift off it.",
  act: { k: "field", at: cupAt, R: 26, z: 3 },
  parts: [
    box([0, 0, 0], [64, 42, 1.6], { r: 4 }),
    box([0, 0, 1.6], [64, 1.4, 4], { r: 0.5 }), box([0, 0, 1.6], [1.4, 42, 4], { r: 0.5 }), box([62.6, 0, 1.6], [64, 42, 4], { r: 0.5 }), box([0, 40.6, 1.6], [64, 42, 4], { r: 0.5 }),
    panel("x", 64, 15, 2, 27, 3.4, { r: 0.7, cls: "wire faint" }),
    ...cupAt.flatMap((c, i): Part[] => { const o = { u: i, pose: lift(14) }, [x, y] = c;
      return [
        cyl([x, y, 1.6], 4.4, 0.6, { n: 26, ...o }), cyl([x, y, 2.2], 8, 0.8, { n: 36, ...o }),
        cyl([x, y, 3], 4, 1, { n: 24, ...o }), cyl([x, y, 4], 5.2, 8, { n: 32, ...o, hi: on }),
        disc("z", 12, x, y, 4.5, { cls: "wire faint", n: 28, ...o }),
        crook(x + 6.2, y, 8.5, 1.6, 2.8, -80, 80, o),
      ]; }),
  ],
});

/* Pans: three saucepans on a hob; their lids lift near the pointer. */
const panAt: V3[] = [[14, 14, 4], [42, 14, 4], [28, 38, 4]];
export const pans = (): Spec => ({
  id: "pans", label: "Three saucepans on a hob: the lids near the pointer lift off.",
  act: { k: "field", at: panAt, R: 30, z: 4 },
  parts: [
    box([0, 0, 0], [58, 54, 4], { r: 2 }),
    panel("z", 4, 2, 2, 56, 52, { r: 1.4, cls: "wire faint" }),
    ...panAt.flatMap((c, i): Part[] => { const o = { u: i, pose: lift(12) }, [x, y] = c;
      return [
        cyl([x, y, 4], 10.6, 0.3, { n: 40, cls: "wire faint" }),
        cyl([x, y, 4.3], 11, 9.4, { n: 44 }), cyl([x, y, 13.7], 11.5, 0.8, { n: 44 }),
        box([x + 11, y - 1.4, 11], [x + 25, y + 1.4, 12.8], { r: 0.9 }), disc("z", 12.8, x + 22.5, y, 0.8, { cls: "wire faint", n: 10 }),
        ...[-0.8, 0.8].map((d): Part => disc("x", x + 11.4, y + d, 11.8, 0.4, { cls: "wire faint", n: 8 })),
        cyl([x, y, 14.5], 11.2, 1.2, { n: 44, ...o, hi: on }), cyl([x, y, 15.7], 9, 0.8, { n: 40, ...o }),
        cyl([x, y, 16.5], 1.4, 1.6, { n: 12, ...o }), cyl([x, y, 18.1], 3, 1.2, { n: 18, ...o }),
        disc("z", 16.5, x + 6, y - 2, 0.5, { cls: "wire faint", n: 8, ...o }),
      ]; }),
  ],
});

/* Spices: a rack of six shaker jars behind a rail; the one under the pointer tilts out toward you. */
export const spices = (): Spec => ({
  id: "spices", label: "A spice rack of six shaker jars: the one under the pointer tilts out toward you.",
  act: { k: "pick", from: [2, 10, 14], to: [86, 10, 14], n: 6 },
  parts: [
    box([0, 0, 0], [88, 4, 36], { r: 1 }), ...screw("y", 4, 6, 31, 0.8), ...screw("y", 4, 82, 31, 0.8),
    box([0, 4, 3], [3, 22, 24], { r: 0.6, paint: "#a8743f" }), box([85, 4, 3], [88, 22, 24], { r: 0.6, paint: "#a8743f" }),
    box([0, 4, 3], [88, 22, 5], { r: 0.6 }),
    ...[0, 1, 2, 3, 4, 5].flatMap((i): Part[] => { const x = 9 + i * 14, o = { u: i, pose: (v: number): Pose => ({ axis: "x", at: [x, 14.3, 5], deg: -27 * v }) };
      return [
        cyl([x, 9.5, 5], 4.8, 15, { n: 30, ...o, hi: on }),
        line(arc([x, 9.5, 8], 4.9, -10, 100, "xy", 10), { cls: "wire faint", ...o }), line(arc([x, 9.5, 15], 4.9, -10, 100, "xy", 10), { cls: "wire faint", ...o }),
        cyl([x, 9.5, 20], 4.2, 1.2, { n: 26, ...o }), cyl([x, 9.5, 21.2], 5, 3.6, { n: 30, ...o }),
        ...[[-1.6, 0], [0, 1.6], [1.6, 0], [0, -1.6], [0, 0]].map(([a, b]): Part => disc("z", 24.8, x + a, 9.5 + b, 0.45, { cls: "wire faint", n: 6, ...o })),
      ]; }),
    box([0, 20.2, 14.6], [88, 21.8, 16.2], { r: 0.6 }),
  ],
});

/* Cake: a birthday cake on a stand; its candles light one after another as the pointer moves across it. */
const candleAt: V3[] = Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * Math.PI * 2 + Math.PI * 0.75; return [24 + 13 * Math.cos(t), 24 + 13 * Math.sin(t), 28]; });
export const cake = (): Spec => ({
  id: "cake", label: "A birthday cake on a stand whose candles light one after another as the pointer moves across it.",
  act: { k: "sweep", from: [4, 4, 28], to: [44, 44, 28], n: 8 },
  parts: [
    cyl([24, 24, 0], 11, 1.4, { n: 40 }), cyl([24, 24, 1.4], 3, 4, { n: 18 }), cyl([24, 24, 5.4], 26, 1.2, { n: 64 }),
    cyl([24, 24, 6.6], 21, 21.4, { n: 60 }),
    line(Array.from({ length: 21 }, (_, k): V3 => { const t = ((-60 + k * 9) * Math.PI) / 180, d = k % 2 ? 3.5 : 0.6; return [24 + 21.12 * Math.cos(t), 24 + 21.12 * Math.sin(t), 28 - d]; }), { cls: "wire" }),
    line(arc([24, 24, 17], 21.12, -60, 120, "xy", 24), { cls: "wire faint" }),
    ...Array.from({ length: 16 }, (_, k): Part => { const t = ((k * 22.5) * Math.PI) / 180; return disc("z", 28, 24 + 18.6 * Math.cos(t), 24 + 18.6 * Math.sin(t), 1, { cls: "wire faint", n: 8 }); }),
    ...candleAt.slice().sort((a, b) => a[0] + a[1] - (b[0] + b[1])).flatMap((c, i): Part[] => [
      cyl(c, 1.1, 9, { n: 12, paint: ["#f3f0e8", "#7fb7e0", "#f2a6b8", "#f6d46b"][i % 4] }),
      line([[c[0] + 0.78, c[1] + 0.78, c[2] + 1], [c[0] + 0.78, c[1] + 0.78, c[2] + 3]], { cls: "wire faint" }), line([[c[0] + 0.78, c[1] + 0.78, c[2] + 5], [c[0] + 0.78, c[1] + 0.78, c[2] + 7]], { cls: "wire faint" }),
      line([[c[0], c[1], c[2] + 9], [c[0], c[1], c[2] + 10.4]], { cls: "wire" }),
      face([[c[0], c[1], c[2] + 10], [c[0] + 1.5, c[1], c[2] + 12.4], [c[0], c[1], c[2] + 16], [c[0] - 1.5, c[1], c[2] + 12.4]], { u: i, hi: on, cls: "glow lit-only", glow: "#ffb02e" }), // the flame is there only once the candle is lit
    ]),
  ],
});

/* Eggs: an egg carton whose lid opens as the pointer nears, six eggs in their cups. */
export const eggs = (): Spec => {
  const lid = hinge("x", [0, 0, 6.4], 115);
  return {
    id: "eggs", label: "An egg carton whose lid opens as the pointer nears, six eggs inside.",
    act: { k: "near", c: [24, 15, 10] },
    parts: [
      box([0, 0, 0], [48, 30, 6.4], { r: 2 }),
      ...[16, 31].map((x): Part => trace("y", 30, [[x, 1], [x, 5.4]], { cls: "wire faint" })),
      box([20, 30, 2], [28, 32, 5.6], { r: 0.6 }),
      ...[0, 1, 2].flatMap((c) => [0, 1].flatMap((r): Part[] => { const x = 9 + c * 15, y = 8 + r * 14;
        return [mesh(EG.cup, { at: [x, y, 3.2], crease: 30, above: 6.4 }), mesh(EG.egg, { at: [x, y, 4], s: 0.88, above: 6.4 })]; })),
      ...shell([0, 0, 6.4], [48, 30, 15.6], 1, ["z-"], { pose: lid, hi: on }),
      panel("z", 15.6, 10, 7, 38, 23, { r: 1.2, pose: lid, side: "z" }), trace("z", 15.6, [[14, 15], [30, 15]], { cls: "wire faint", pose: lid, side: "z" }), trace("z", 15.6, [[14, 11.5], [24, 11.5]], { cls: "wire faint", pose: lid, side: "z" }),
      ...strokes("y", 30, 3, 8.4, 45, 12.6, 3, "a", { pose: lid }),
    ],
  };
};

/* Desk lamp: a balanced-arm lamp on a weighted base that turns to shine where the pointer is. */
export const desklamp = (): Spec => {
  const o = { pose: (v: number): Pose => ({ axis: "z", at: [20, 20, 0], deg: v }) };
  const rods = (a: V3, b: V3, d: number): Part[] => [-d, d].map((k): Part => rod([a[0], a[1] + k, a[2]], [b[0], b[1] + k, b[2]], 0.6, "#b8bdc3", o));
  const spring = (a: V3, b: V3, y: number): Part => line(Array.from({ length: 17 }, (_, i): V3 => { const t = i / 16, w = i % 2 ? 1 : -1; return [a[0] + (b[0] - a[0]) * t + w * 0.9, y, a[2] + (b[2] - a[2]) * t]; }), { cls: "wire faint", ...o });
  return {
    id: "desklamp", label: "A balanced-arm desk lamp on its base that turns to shine where the pointer is.",
    act: { k: "aim", c: [20, 20, 0] }, rest: [-50],
    parts: [
      cyl([20, 20, 0], 13, 2.4, { n: 44 }), cyl([20, 20, 2.4], 10, 2.4, { n: 40 }), cyl([20, 20, 4.8], 4, 2.4, { n: 20, ...o }),
      cyl([20, 20, 7.2], 2.6, 2, { axis: "y", n: 16, ...o }),
      ...rods([20, 19.5, 8], [32, 19.5, 40], 1.1), spring([22, 0, 10], [30, 0, 30], 21.6),
      cyl([32, 18, 40], 2.2, 4, { axis: "y", n: 16, ...o }),
      ...rods([32, 19.5, 40], [52, 19.5, 30], 1.1), spring([36, 0, 38], [48, 0, 33], 17.4),
      cyl([52, 18.5, 30], 1.6, 3, { axis: "y", n: 12, ...o }),
      cyl([54, 20, 14], 9, 12, { n: 36, ...o }), cyl([54, 20, 26], 6, 2.4, { n: 30, ...o }), cyl([54, 20, 28.4], 3.6, 1.6, { n: 20, ...o }),
      box([55, 18.8, 30], [57, 21.2, 32], { r: 0.4, ...o }),
      face(Array.from({ length: 28 }, (_, k): V3 => { const t = (k / 28) * Math.PI * 2; return [54 + 15 * Math.cos(t), 20 + 11 * Math.sin(t), 0.05]; }), { cls: "glow", bias: -200, ...o, hi: () => true }),
      disc("z", 14.4, 54, 20, 4.2, { cls: "glow", ...o, hi: () => true, side: "-z" }),
      line([[45, 20, 14], [39, 20, 0]], { cls: "wire faint", ...o }), line([[63, 20, 14], [73, 20, 0]], { cls: "wire faint", ...o }),
      line([[20, 32, 1], [4, 34, 0.2], [-6, 30, 0.2]], { cls: "wire faint" }),
    ],
  };
};

/* Bookshelf: a shelf of ten books between bookends; the one under the pointer tips out toward you. */
const spines = [10, 7, 9, 6, 11, 8, 7, 10, 6, 9];
const BOOKS = ["#8a2f2a", "#2f4f6f", "#3f5f3a", "#c9a14a", "#5a3a5f", "#1f2a44", "#b0552f", "#2f6b6b", "#7a1f2a", "#d8c9a5"];
const bookX: number[] = []; spines.reduce((x, w) => (bookX.push(x), x + w + 0.6), 4);
export const bookshelf = (): Spec => ({
  id: "bookshelf", label: "A shelf of ten books between bookends: the one under the pointer tips out toward you.",
  act: { k: "pick", from: [4, 20, 20], to: [94, 20, 20], n: 10 },
  parts: [
    box([0, 0, -2], [100, 24, 3], { r: 0.8 }), box([0, 0, 3], [100, 3, 50], { r: 0.5 }),
    box([0, 3, 3], [2, 24, 50], { r: 0.5, paint: "#a8743f" }), box([98, 3, 3], [100, 24, 50], { r: 0.5, paint: "#a8743f" }),
    box([2, 6, 3], [3.4, 20, 26], { r: 0.4, paint: "#4a4e54" }), box([92, 6, 3], [97, 20, 4], { r: 0.4, paint: "#4a4e54" }), box([95.6, 6, 4], [97, 20, 24], { r: 0.4, paint: "#4a4e54" }),
    ...spines.flatMap((w, i): Part[] => { const x = bookX[i], h = 30 + ((i * 7) % 11), o = { u: i, pose: (v: number): Pose => ({ axis: "x", at: [x, 22, 3], deg: -22 * v }) };
      return [
        box([x, 4, 3], [x + w, 22, 3 + h], { r: 0.8, paint: BOOKS[i], ...o, hi: on }),
        trace("z", 3 + h, [[x + 0.8, 4.2], [x + 0.8, 21.2]], { cls: "wire", ...o }), trace("z", 3 + h, [[x + w - 0.8, 4.2], [x + w - 0.8, 21.2]], { cls: "wire", ...o }),
        ...Array.from({ length: Math.max(2, Math.round(w / 2.2)) }, (_, k): Part => { const px = x + 0.8 + ((w - 1.6) * (k + 1)) / (Math.max(2, Math.round(w / 2.2)) + 1); return trace("z", 3 + h, [[px, 4.6], [px, 20.8]], { cls: "wire faint", ...o }); }),
        trace("x", x + w, [[4.6, 3.6], [4.6, 2.4 + h]], { cls: "wire faint", ...o }),
        trace("y", 22, [[x + 0.8, 3 + h - 3], [x + w - 0.8, 3 + h - 3]], { cls: "wire faint", ...o }),
        trace("y", 22, [[x + 0.8, 6], [x + w - 0.8, 6]], { cls: "wire faint", ...o }),
        i % 3 === 0 ? panel("y", 22, x + 1.6, 3 + h * 0.55, x + w - 1.6, 3 + h * 0.75, { cls: "wire faint", ...o }) : trace("y", 22, [[x + w / 2, 3 + h * 0.4], [x + w / 2, 3 + h * 0.75]], { cls: "wire faint", ...o }),
      ]; }),
  ],
});
