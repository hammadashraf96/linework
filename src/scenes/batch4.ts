import { box, cyl, face, line, lift, slide, hinge, on, shell, type Spec, type V3, type Part, type Pose } from "../scene";

const all = (parts: Part[], o: Partial<Part>): Part[] => parts.map((p) => ({ ...p, ...o }) as Part);
const turnZ = (c: V3, k = 1) => (v: number): Pose => ({ axis: "z", at: c, deg: v * k });
const R = (a: number) => (a * Math.PI) / 180;

/* Printer: a printed page slides out as the pointer nears. */
export const printer = (): Spec => ({
  id: "printer", label: "A printer that slides a printed page out as the pointer nears.",
  act: { k: "near", c: [25, 30, 16] },
  parts: [
    box([0, 0, 0], [50, 34, 18], { r: 2 }),
    face([[8, 2, 18], [42, 2, 18], [42, -6, 34], [8, -6, 34]]),
    face([[6, 34.1, 10], [44, 34.1, 10], [44, 34.1, 12], [6, 34.1, 12]], { cls: "nf lo" }),
    cyl([42, 34, 15], 1.4, 0.6, { axis: "y", n: 12, hi: (v) => v > 0.2 }),
    face([[10, 20, 11], [40, 20, 11], [40, 34, 11], [10, 34, 11]], { pose: slide(0, 22), hi: on }),
    ...[0, 1, 2].map((i): Part => line([[14, 26 + i * 3, 11.1], [i === 2 ? 26 : 36, 26 + i * 3, 11.1]], { cls: "nf lo", pose: slide(0, 22) })),
  ],
});

/* Stapler: it presses shut as the pointer nears. */
const press = (v: number): Pose => ({ axis: "y", at: [4, 8, 7], deg: -16 * (1 - v) });
export const stapler = (): Spec => ({
  id: "stapler", label: "A stapler whose arm presses shut as the pointer nears.",
  act: { k: "near", c: [34, 8, 8] },
  parts: [
    box([0, 2, 0], [64, 14, 4], { r: 2 }), box([0, 3, 4], [8, 13, 8], { r: 1 }),
    box([2, 3, 6], [60, 13, 11], { r: 2.5, pose: press, hi: on }),
    face([[20, 8, 4.1], [36, 8, 4.1], [36, 9.5, 4.1], [20, 9.5, 4.1]], { cls: "nf lo" }),
  ],
});

/* Microscope: the tube lowers toward the slide as the pointer nears. */
export const microscope = (): Spec => ({
  id: "microscope", label: "A microscope whose tube lowers to the slide as the pointer nears.",
  act: { k: "near", c: [20, 16, 30] },
  parts: [
    box([0, 0, 0], [36, 28, 4], { r: 3 }), box([4, 8, 4], [12, 20, 56], { r: 2 }),
    box([12, 4, 22], [34, 24, 25], { r: 1 }), face([[16, 10, 25.1], [30, 10, 25.1], [30, 18, 25.1], [16, 18, 25.1]], { cls: "nf hi" }),
    cyl([8, 22, 36], 4, 2.5, { axis: "y" }),
    box([10, 11, 44], [22, 17, 52], { r: 1, pose: slide(0, 0, -6) }),
    cyl([22, 14, 32], 4, 24, { pose: slide(0, 0, -6), hi: on }), cyl([22, 14, 56], 2.5, 8, { pose: slide(0, 0, -6) }),
  ],
});

/* Test tubes: the one under the pointer lifts from its rack. */
export const tubes = (): Spec => ({
  id: "tubes", label: "A rack of six test tubes: the one under the pointer lifts out.",
  act: { k: "pick", from: [2, 10, 20], to: [70, 10, 20], n: 6 },
  parts: [
    box([0, 2, 0], [72, 18, 3], { r: 1 }), box([0, 2, 18], [72, 18, 21], { r: 1 }),
    box([0, 8, 3], [3, 12, 18], { r: 0.5 }), box([69, 8, 3], [72, 12, 18], { r: 0.5 }),
    ...Array.from({ length: 6 }, (_, i): Part[] => [cyl([7 + i * 11.6, 10, 3], 3.4, 30, { n: 18, u: i, pose: lift(16), hi: on }),
      cyl([7 + i * 11.6, 10, 3], 3.5, 8 + (i % 3) * 4, { n: 18, u: i, pose: lift(16), cls: "nf lo" })]).flat(),
  ],
});

/* Battery: its charge bars fill from the bottom up to the pointer. */
export const battery = (): Spec => ({
  id: "battery", label: "A battery whose charge bars fill from the bottom up to the pointer.",
  act: { k: "sweep", from: [15, 22, 4], to: [15, 22, 58], n: 5 },
  parts: [
    box([0, 0, 0], [30, 22, 60], { r: 3 }), box([9, 7, 60], [21, 15, 64], { r: 1 }),
    ...Array.from({ length: 5 }, (_, i): Part => face([[5, 22.1, 5 + i * 10.6], [25, 22.1, 5 + i * 10.6], [25, 22.1, 13 + i * 10.6], [5, 22.1, 13 + i * 10.6]], { cls: "nf lo", u: i, hi: on })),
  ],
});

/* Speaker: the cones push out as the pointer nears. */
export const speaker = (): Spec => ({
  id: "speaker", label: "A speaker cabinet whose two cones push out as the pointer nears.",
  act: { k: "near", c: [17, 26, 30] },
  parts: [
    box([0, 0, 0], [34, 26, 62], { r: 2 }),
    cyl([17, 26, 22], 12, 0.6, { axis: "y", n: 48 }), cyl([17, 26, 22], 10, 1.5, { axis: "y", n: 44, pose: slide(0, 3), hi: on }), cyl([17, 26, 22], 3.5, 2.5, { axis: "y", n: 20, pose: slide(0, 3.5) }),
    cyl([17, 26, 48], 6, 0.6, { axis: "y", n: 32 }), cyl([17, 26, 48], 4, 1.5, { axis: "y", n: 24, pose: slide(0, 2), hi: on }),
  ],
});

/* Metronome: the arm swings to the side the pointer is on. */
const tick = (v: number): Pose => ({ axis: "y", at: [15, 21, 8], deg: 28 * v });
export const metronome = (): Spec => ({
  id: "metronome", label: "A metronome whose arm swings toward the side the pointer is on.",
  act: { k: "side", c: [15, 20, 30] },
  parts: [
    face([[0, 20, 0], [30, 20, 0], [20, 12, 56], [10, 12, 56]]), face([[30, 0, 0], [30, 20, 0], [20, 12, 56], [20, 8, 56]]),
    box([-2, -2, 0], [32, 22, 4], { r: 1 }),
    box([14.2, 21, 8], [15.8, 22, 52], { r: 0.4, pose: tick, hi: (v) => Math.abs(v) > 0.6 }),
    box([12, 20.5, 34], [18, 22.5, 40], { r: 0.8, pose: tick }),
  ],
});

/* Camera: on a tripod, it turns to follow the pointer. */
export const camera = (): Spec => ({
  id: "camera", label: "A camera on a tripod that turns to follow the pointer.",
  act: { k: "aim", c: [20, 20, 40] }, rest: [-30],
  parts: [
    line([[20, 20, 36], [6, 8, 0]]), line([[20, 20, 36], [34, 10, 0]]), line([[20, 20, 36], [20, 38, 0]]),
    cyl([20, 20, 34], 3, 4),
    ...all([box([10, 12, 38], [30, 28, 54], { r: 2 }), cyl([30, 20, 46], 6, 12, { axis: "x", n: 28 }), cyl([42, 20, 46], 5, 1, { axis: "x", n: 24, cls: "nf lo" }),
      box([12, 14, 54], [18, 20, 57], { r: 0.8 })], { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Street lights: a row of four that switch on as far as the pointer. */
export const streetlights = (): Spec => ({
  id: "streetlights", label: "A row of four street lights that switch on along the road as far as the pointer.",
  act: { k: "sweep", from: [0, 10, 40], to: [110, 10, 40], n: 4 },
  parts: [
    face([[-6, 12, 0], [116, 12, 0], [116, 40, 0], [-6, 40, 0]], { cls: "nf lo" }),
    ...Array.from({ length: 4 }, (_, i): Part[] => { const x = 8 + i * 32;
      return [cyl([x, 8, 0], 1.4, 50, { n: 12 }), box([x - 1, 7, 49], [x + 1, 20, 51], { r: 0.5 }),
        box([x - 3, 16, 46], [x + 3, 24, 50], { r: 1, u: i, hi: on }), face([[x - 3, 20, 46], [x + 3, 20, 46], [x + 9, 30, 0], [x - 9, 30, 0]], { cls: "nf lo", u: i, hi: on })]; }).flat(),
  ],
});

/* Rocket: it lifts off its pad as the pointer nears. */
const go = lift(30);
export const rocket = (): Spec => ({
  id: "rocket", label: "A rocket that lifts off its pad as the pointer nears.",
  act: { k: "near", c: [20, 20, 30] },
  parts: [
    box([0, 0, 0], [40, 40, 4], { r: 2 }), box([34, 16, 4], [38, 24, 64], { r: 0.5 }),
    ...all([
      cyl([20, 20, 10], 8, 40, { n: 32 }),
      face([[12, 20, 50], [28, 20, 50], [20, 20, 64]]), face([[20, 12, 50], [20, 28, 50], [20, 20, 64]]),
      face([[20, 28, 10], [20, 34, 6], [20, 34, 18], [20, 28, 24]]), face([[28, 20, 10], [34, 20, 6], [34, 20, 18], [28, 20, 24]]),
      face([[12, 20, 10], [6, 20, 6], [6, 20, 18], [12, 20, 24]]),
      cyl([20, 28, 38], 2.5, 0.5, { axis: "y", n: 16 }),
    ], { pose: go, hi: on }),
    face([[14, 20, 9], [26, 20, 9], [20, 20, -6]], { cls: "nf lo", pose: go, hi: on }),
  ],
});

/* Gondola: a cable car that rides along its cable toward the pointer. */
export const gondola = (): Spec => ({
  id: "gondola", label: "A cable car that rides along its cable toward the side the pointer is on.",
  act: { k: "side", c: [50, 10, 40] },
  parts: [
    box([-4, 4, 0], [6, 16, 80], { r: 1 }), box([94, 4, 0], [104, 16, 22], { r: 1 }),
    line([[1, 10, 78], [99, 10, 21]]),
    ...all([cyl([50, 10, 50], 2, 2, { axis: "y", n: 12 }), line([[50, 10, 50], [50, 10, 40]]),
      box([38, 0, 18], [62, 20, 40], { r: 2 }), face([[40, 20.1, 28], [60, 20.1, 28], [60, 20.1, 37], [40, 20.1, 37]], { cls: "nf lo" })],
    { pose: (v) => ({ t: [32 * v, 0, -18.6 * v] }), hi: (v) => Math.abs(v) > 0.6 }),
  ],
});

/* Coins: five stacks whose top coins flip up as far as the pointer. */
export const coins = (): Spec => ({
  id: "coins", label: "Five stacks of coins whose top coins hop up, one stack after another, as far as the pointer.",
  act: { k: "sweep", from: [0, 10, 10], to: [90, 10, 10], n: 5 },
  parts: Array.from({ length: 5 }, (_, i): Part[] => { const x = 8 + i * 18, n = 3 + ((i * 3) % 5);
    return [...Array.from({ length: n }, (_, k): Part => cyl([x, 10, k * 3], 7, 3, { n: 32 })),
      cyl([x, 10, n * 3], 7, 3, { n: 32, u: i, pose: lift(10), hi: on })]; }).flat(),
});

/* Bulbs: a string of bulbs that light along it as far as the pointer. */
const sag = (t: number): V3 => [t * 100, 10, 50 - 22 * Math.sin(Math.PI * t)];
export const bulbs = (): Spec => ({
  id: "bulbs", label: "A string of party bulbs that light up along the wire as far as the pointer.",
  act: { k: "sweep", from: [0, 10, 40], to: [100, 10, 40], n: 8 },
  parts: [
    box([-3, 8, 0], [1, 12, 54], { r: 0.5 }), box([99, 8, 0], [103, 12, 54], { r: 0.5 }),
    line(Array.from({ length: 21 }, (_, i) => sag(i / 20))),
    ...Array.from({ length: 8 }, (_, i): Part[] => { const p = sag((i + 0.6) / 8.2);
      return [cyl([p[0], 10, p[2] - 4], 1.6, 4, { n: 12 }), cyl([p[0], 10, p[2] - 10], 3.2, 6, { n: 20, u: i, hi: on })]; }).flat(),
  ],
});

/* Pencils: a pencil cup; the pencil under the pointer rises. */
export const pencils = (): Spec => ({
  id: "pencils", label: "A pencil cup: the pencil under the pointer rises out of it.",
  act: { k: "pick", from: [2, 16, 40], to: [34, 16, 40], n: 5 },
  parts: [
    ...Array.from({ length: 5 }, (_, i): Part[] => { const x = 6 + i * 6, y = 14 + ((i * 5) % 7) - 3, h = 40 + ((i * 7) % 9);
      return [box([x - 1.6, y - 1.6, 4], [x + 1.6, y + 1.6, h], { r: 0.4, u: i, pose: lift(16), hi: on }),
        face([[x - 1.6, y + 1.6, h], [x + 1.6, y + 1.6, h], [x, y, h + 6]], { u: i, pose: lift(16) })]; }).flat(),
    cyl([18, 16, 0], 15, 30, { n: 48, bias: 20 }),
  ],
});

/* Dice: a pair that tumble over as the pointer nears. */
const die = (x: number, y: number, k: number): Part[] => [
  box([x, y, 0], [x + 14, y + 14, 14], { r: 2.5, pose: (v) => ({ axis: "z", at: [x + 7, y + 7, 0], deg: 90 * v * k, t: [0, 0, 10 * Math.sin(Math.PI * v)] }), hi: on }),
  ...[[4, 4], [10, 10], [7, 7]].slice(0, k > 0 ? 3 : 2).map(([a, b]): Part => cyl([x + a, y + b, 14], 1.2, 0.3, { n: 10, pose: (v) => ({ axis: "z", at: [x + 7, y + 7, 0], deg: 90 * v * k, t: [0, 0, 10 * Math.sin(Math.PI * v)] }) })),
];
export const dice = (): Spec => ({
  id: "dice", label: "A pair of dice that hop and turn over as the pointer nears.",
  act: { k: "near", c: [20, 14, 8] },
  parts: [face([[-6, -6, 0], [46, -6, 0], [46, 32, 0], [-6, 32, 0]], { cls: "nf lo" }), ...die(0, 4, 1), ...die(24, 10, -1)],
});

/* Podium: the trophy on the step under the pointer rises. */
export const podium = (): Spec => ({
  id: "podium", label: "A winners' podium: the trophy on the step under the pointer rises.",
  act: { k: "pick", from: [0, 10, 30], to: [72, 10, 30], n: 3 }, rest: [0, 1, 0],
  parts: [[0, 16], [24, 28], [48, 10]].flatMap(([x, h], i): Part[] => [
    box([x, 0, 0], [x + 24, 22, h], { r: 0.5 }),
    face([[x + 9, 22.1, h * 0.4], [x + 15, 22.1, h * 0.4], [x + 15, 22.1, h * 0.4 + 5], [x + 9, 22.1, h * 0.4 + 5]], { cls: "nf lo" }),
    cyl([x + 12, 11, h], 3, 2, { n: 16, u: i, pose: lift(8) }), cyl([x + 12, 11, h + 2], 1, 5, { n: 10, u: i, pose: lift(8) }),
    cyl([x + 12, 11, h + 7], 5, 7, { n: 24, u: i, pose: lift(8), hi: on }),
  ]),
});

/* Thermometer: the column rises to the pointer's height. */
export const thermometer = (): Spec => ({
  id: "thermometer", label: "A thermometer whose red column rises to the height of the pointer.",
  act: { k: "sweep", from: [10, 8, 12], to: [10, 8, 74], n: 10 },
  parts: [
    box([0, 0, 0], [20, 6, 80], { r: 3 }),
    cyl([10, 8, 10], 5, 3, { axis: "y", n: 24, cls: "sil hi" }),
    ...Array.from({ length: 10 }, (_, i): Part => box([8.8, 6.5, 14 + i * 6], [11.2, 8, 20 + i * 6], { r: 0.4, u: i, hi: on })),
    ...Array.from({ length: 10 }, (_, i): Part => line([[13, 6.1, 17 + i * 6], [i % 2 ? 15 : 17, 6.1, 17 + i * 6]], { cls: "nf lo" })),
  ],
});

/* Sprinkler: its spray turns toward the pointer. */
export const sprinkler = (): Spec => ({
  id: "sprinkler", label: "A lawn sprinkler that turns its spray toward the pointer.",
  act: { k: "aim", c: [30, 30, 0] }, rest: [45],
  parts: [
    face([[0, 0, 0], [60, 0, 0], [60, 60, 0], [0, 60, 0]], { cls: "nf lo" }),
    cyl([30, 30, 0], 6, 3), cyl([30, 30, 3], 1.5, 10, { n: 12 }),
    ...all([box([28, 29, 12], [42, 31, 14], { r: 0.5 }),
      ...[-14, 0, 14].map((d): Part => line([[42, 30, 13], [52, 30 + d * 0.3, 22], [64, 30 + d, 10], [72, 30 + d * 1.4, 0]], { cls: "nf hi" }))], { pose: turnZ([30, 30, 0]) }),
  ],
});

/* Swing: the seat swings toward the side the pointer is on. */
const sw = (v: number): Pose => ({ axis: "x", at: [20, 10, 50], deg: 32 * v });
export const swing = (): Spec => ({
  id: "swing", label: "A garden swing whose seat swings toward the side the pointer is on.",
  act: { k: "side", c: [20, 10, 30] },
  parts: [
    line([[0, -6, 0], [0, 10, 52], [0, 26, 0]]), line([[40, -6, 0], [40, 10, 52], [40, 26, 0]]),
    box([-2, 9, 50], [42, 11, 53], { r: 0.5 }),
    ...all([line([[12, 10, 50], [12, 10, 14]]), line([[28, 10, 50], [28, 10, 14]]), box([10, 6, 12], [30, 14, 14], { r: 0.8 })], { pose: sw, hi: (v) => Math.abs(v) > 0.6 }),
  ],
});

/* Car: it drives toward the side the pointer is on. */
export const car = (): Spec => ({
  id: "car", label: "A little car that drives along the road toward the side the pointer is on.",
  act: { k: "side", c: [40, 14, 10] },
  parts: [
    face([[-30, 0, 0], [110, 0, 0], [110, 28, 0], [-30, 28, 0]], { cls: "nf lo" }),
    ...[0, 1, 2, 3, 4].map((i): Part => face([[-24 + i * 28, 13.5, 0.1], [-12 + i * 28, 13.5, 0.1], [-12 + i * 28, 14.5, 0.1], [-24 + i * 28, 14.5, 0.1]], { cls: "nf lo" })),
    ...all([box([22, 6, 4], [58, 22, 14], { r: 3 }), box([30, 7, 14], [50, 21, 23], { r: 3 }),
      face([[50.5, 8, 15], [50.5, 20, 15], [50.5, 20, 21], [50.5, 8, 21]], { cls: "nf lo" }),
      ...[[28, 5], [52, 5], [28, 23], [52, 23]].map(([x, y]): Part => cyl([x, y - 1, 5], 4.5, 2, { axis: "y", n: 20 }))],
    { pose: (v) => ({ t: [30 * v, 0, 0] }), hi: (v) => Math.abs(v) > 0.6 }),
  ],
});

/* Wheelbarrow: it tips its load forward as the pointer nears. */
const dump = (v: number): Pose => ({ axis: "y", at: [50, 14, 6], deg: 40 * v });
export const wheelbarrow = (): Spec => ({
  id: "wheelbarrow", label: "A wheelbarrow that tips its load forward over the wheel as the pointer nears.",
  act: { k: "near", c: [30, 14, 16] },
  parts: [
    cyl([50, 12, 6], 6, 4, { axis: "y", n: 24 }),
    ...all([
      ...shell([14, 3, 12], [48, 25, 26], 1.5, ["z+"]),
      box([-14, 4, 16], [52, 6, 18], { r: 0.5 }), box([-14, 22, 16], [52, 24, 18], { r: 0.5 }),
      box([14, 5, 0], [16, 7, 16], { r: 0.4 }), box([14, 21, 0], [16, 23, 16], { r: 0.4 }),
      cyl([31, 14, 22], 8, 6, { n: 24, hi: on }),
    ], { pose: dump }),
  ],
});
