import { box, cyl, face, line, lift, slide, hinge, on, shell, type Spec, type V3, type Part, type Pose } from "../scene";

const all = (parts: Part[], o: Partial<Part>): Part[] => parts.map((p) => ({ ...p, ...o }) as Part);
const turnZ = (c: V3, k = 1) => (v: number): Pose => ({ axis: "z", at: c, deg: v * k });

/* Dumbbells: a rack of five pairs; the pair under the pointer lifts. */
export const dumbbells = (): Spec => ({
  id: "dumbbells", label: "A rack of five dumbbells: the one under the pointer lifts off it.",
  act: { k: "pick", from: [0, 10, 20], to: [100, 10, 20], n: 5 },
  parts: [
    box([0, 0, 0], [4, 20, 16], { r: 0.5 }), box([96, 0, 0], [100, 20, 16], { r: 0.5 }), box([0, 4, 16], [100, 16, 19], { r: 1 }),
    ...Array.from({ length: 5 }, (_, i): Part[] => { const x = 10 + i * 19.5, r = 4 + i * 0.6, z = 19 + r;
      return all([cyl([x - 1, 4, z], r, 3, { axis: "y", n: 20 }), cyl([x - 1, 13, z], r, 3, { axis: "y", n: 20 }), cyl([x - 1, 7, z], 1.2, 6, { axis: "y", n: 10 })],
        { u: i, pose: lift(14), hi: on }); }).flat(),
  ],
});

/* Vise: the jaw closes on a block as the pointer nears. */
export const vise = (): Spec => ({
  id: "vise", label: "A bench vise whose jaw winds shut on a block as the pointer nears.",
  act: { k: "near", c: [30, 12, 16] },
  parts: [
    box([-10, -6, -6], [80, 30, 0], { r: 1 }),
    box([0, 2, 0], [14, 22, 22], { r: 1.5 }), box([14, 8, 4], [60, 16, 9], { r: 1 }),
    box([24, 6, 9], [34, 18, 20], { r: 0.8, hi: (v) => v > 0.9 }),
    ...all([box([40, 2, 0], [52, 22, 22], { r: 1.5 }), cyl([52, 12, 13], 2, 14, { axis: "x", n: 12 }), box([65, 11, 2], [67, 13, 24], { r: 0.6 })],
      { pose: slide(-6, 0), hi: on }),
  ],
});

/* Birdhouse: a bird steps out of the door as the pointer nears. */
export const birdhouse = (): Spec => ({
  id: "birdhouse", label: "A birdhouse on a post: a bird steps out on to the perch as the pointer nears.",
  act: { k: "near", c: [15, 30, 50] },
  parts: [
    box([12, 12, 0], [18, 18, 36], { r: 1 }),
    box([0, 2, 36], [30, 28, 62], { r: 1 }),
    face([[-3, -1, 60], [-3, 31, 60], [15, 31, 74], [15, -1, 74]]), face([[33, -1, 60], [33, 31, 60], [15, 31, 74], [15, -1, 74]]),
    face([[0, 28, 62], [30, 28, 62], [15, 28, 72]]),
    cyl([15, 28, 52], 4.5, 0.3, { axis: "y", n: 24 }), cyl([15, 28, 44], 0.8, 6, { axis: "y", n: 8 }),
    ...all([cyl([15, 22, 46], 3.5, 6, { axis: "y", n: 18 }), cyl([15, 28, 52], 2.4, 3, { axis: "y", n: 14 }), face([[15, 31, 51.5], [15, 34, 52], [15, 31, 53]])],
      { pose: (v) => ({ t: [0, 8 * v, 0] }), hi: on }),
  ],
});

/* Beehive: the frame under the pointer lifts out of the open hive. */
export const hive = (): Spec => ({
  id: "hive", label: "An open beehive: the frame under the pointer lifts out.",
  act: { k: "pick", from: [6, 18, 40], to: [60, 18, 40], n: 7 },
  parts: [
    box([-4, -4, 0], [70, 40, 4], { r: 1 }),
    ...shell([0, 0, 4], [66, 36, 32], 2, ["z+"]),
    ...Array.from({ length: 7 }, (_, i): Part[] => { const x = 7 + i * 8.4;
      return all([box([x - 0.8, 2, 8], [x + 0.8, 34, 30], { r: 0.3 }), box([x - 1.2, -1, 30], [x + 1.2, 37, 32], { r: 0.3 })], { u: i, pose: lift(18), hi: on }); }).flat(),
  ],
});

/* Well: the bucket rises up the rope as the pointer nears. */
export const well = (): Spec => ({
  id: "well", label: "A stone well whose bucket winds up out of it as the pointer nears.",
  act: { k: "near", c: [20, 20, 30] },
  parts: [
    cyl([20, 20, 0], 18, 16, { n: 48 }), cyl([20, 20, 16], 15, 0.4, { n: 40, cls: "nf lo" }),
    box([1, 18, 16], [4, 22, 56], { r: 0.6 }), box([36, 18, 16], [39, 22, 56], { r: 0.6 }),
    face([[-2, 6, 52], [42, 6, 52], [42, 20, 64], [-2, 20, 64]]), face([[-2, 34, 52], [42, 34, 52], [42, 20, 64], [-2, 20, 64]]),
    cyl([4, 20, 46], 2.5, 32, { axis: "x", n: 16 }), box([38, 19, 46], [44, 21, 47.5], { r: 0.4 }),
    line([[20, 20, 43.5], [20, 20, 30]]),
    cyl([20, 20, 2], 5, 8, { n: 20, pose: lift(26), hi: on }),
  ],
});

/* Flag: it runs up the pole as the pointer nears. */
export const flag = (): Spec => ({
  id: "flag", label: "A flag that runs up its pole as the pointer nears.",
  act: { k: "near", c: [20, 10, 40] },
  parts: [
    box([-6, 4, 0], [10, 16, 3], { r: 1 }), cyl([2, 10, 3], 1.2, 80, { n: 12 }), cyl([2, 10, 83], 2, 2, { n: 12 }),
    line([[3.2, 10, 82], [3.2, 10, 10]], { cls: "nf lo" }),
    face([[3, 10, 26], [34, 10, 24], [36, 10, 36], [3, 10, 40]], { pose: lift(42), hi: on }),
  ],
});

/* Treasure chest: the lid opens on a heap of coins as the pointer nears. */
export const chest = (): Spec => ({
  id: "chest", label: "A treasure chest whose lid opens on a heap of coins as the pointer nears.",
  act: { k: "near", c: [26, 16, 16] },
  parts: [
    ...shell([0, 0, 0], [52, 32, 22], 2, ["z+"]),
    ...[[12, 10, 14], [22, 16, 16], [34, 12, 15], [40, 20, 13], [16, 22, 15], [28, 8, 14]].map(([x, y, z]): Part => cyl([x, y, z], 4, 1.5, { n: 20 })),
    ...shell([0, 0, 22], [52, 32, 30], 1.5, ["z-"], { pose: hinge("x", [0, 0, 22], 110), hi: on }),
    box([22, 31.5, 16], [30, 33.5, 24], { r: 0.6 }),
  ],
});

/* Laundry: shirts on a line; the one under the pointer blows out. */
export const laundry = (): Spec => ({
  id: "laundry", label: "Washing on a line: the piece under the pointer blows out in the wind.",
  act: { k: "pick", from: [0, 10, 40], to: [100, 10, 40], n: 5 },
  parts: [
    box([-4, 8, 0], [0, 12, 56], { r: 0.5 }), box([100, 8, 0], [104, 12, 56], { r: 0.5 }),
    line([[0, 10, 52], [100, 10, 52]]),
    ...Array.from({ length: 5 }, (_, i): Part => { const x = 8 + i * 19, w = 14, d = i % 2 ? 22 : 30, blow = (v: number): Pose => ({ axis: "x", at: [x, 10, 52], deg: -50 * v });
      return face(i % 2 ? [[x, 10, 52], [x + w, 10, 52], [x + w, 10, 52 - d], [x, 10, 52 - d]] : [[x, 10, 52], [x + w, 10, 52], [x + w + 3, 10, 46], [x + w - 1, 10, 44], [x + w - 1, 10, 52 - d], [x + 1, 10, 52 - d], [x + 1, 10, 44], [x - 3, 10, 46]], { u: i, pose: blow, hi: on }); }),
  ],
});

/* Stools: six stools; the ones near the pointer rise. */
const stoolAt: V3[] = [[10, 10, 0], [34, 8, 0], [58, 10, 0], [20, 32, 0], [44, 32, 0], [68, 32, 0]];
export const stools = (): Spec => ({
  id: "stools", label: "Six bar stools: the ones near the pointer spin up on their screws.",
  act: { k: "field", at: stoolAt, R: 30 },
  parts: stoolAt.flatMap((c, i): Part[] => [
    cyl(c, 7, 1.5, { n: 24 }), cyl([c[0], c[1], 1.5], 1.2, 16, { n: 10 }),
    box([c[0] - 1, c[1] - 1, 12], [c[0] + 1, c[1] + 1, 17], { r: 0.3, u: i, pose: lift(8) }),
    cyl([c[0], c[1], 17], 8, 3, { n: 28, u: i, pose: lift(8), hi: on }),
  ]),
});

/* Traffic cones: the cones near the pointer hop up. */
const coneAt: V3[] = [[8, 8, 0], [30, 12, 0], [52, 8, 0], [18, 30, 0], [42, 32, 0]];
export const cones = (): Spec => ({
  id: "cones", label: "A cluster of traffic cones: the ones near the pointer hop up and light.",
  act: { k: "field", at: coneAt, R: 26 },
  parts: coneAt.flatMap((c, i): Part[] => [
    box([c[0] - 7, c[1] - 7, 0], [c[0] + 7, c[1] + 7, 2], { r: 1.5, u: i, pose: lift(10) }),
    ...[[6, 6], [4.6, 6], [3.2, 6], [1.8, 4]].map(([r, h], k): Part => cyl([c[0], c[1], 2 + k * 6], r, h, { n: 20, u: i, pose: lift(10), hi: k === 1 ? on : undefined })),
  ]),
});

/* Skittles: pins topple as far as the pointer. */
const pinAt: V3[] = [[0, 0], [1, -0.5], [1, 0.5], [2, -1], [2, 0], [2, 1]].map(([r, c]) => [10 + r * 14, 22 + c * 14, 0]);
export const pins = (): Spec => ({
  id: "pins", label: "Six skittles that topple, row by row, as far as the pointer.",
  act: { k: "sweep", from: [4, 22, 10], to: [46, 22, 10], n: 6 },
  parts: [
    face([[-4, 2, 0], [48, 2, 0], [48, 42, 0], [-4, 42, 0]], { cls: "nf lo" }),
    ...pinAt.flatMap((c, i): Part[] => { const fall = (v: number): Pose => ({ axis: "y", at: [c[0] + 3, c[1], 0], deg: 80 * v });
      return [cyl(c, 3, 10, { n: 18, u: i, pose: fall, hi: on }), cyl([c[0], c[1], 10], 1.8, 4, { n: 14, u: i, pose: fall }), cyl([c[0], c[1], 14], 2.6, 4, { n: 16, u: i, pose: fall })]; }),
  ],
});

/* Block tower: the block under the pointer slides half out. */
export const tower = (): Spec => ({
  id: "tower", label: "A tower of wooden blocks: the middle block at the pointer's height slides half out.",
  act: { k: "pick", from: [12, 36, 3], to: [12, 36, 57], n: 9 },
  parts: Array.from({ length: 9 }, (_, l): Part[] => { const z = l * 6;
    return [0, 1, 2].map((k): Part => { const mid = k === 1;
      const o = mid ? { u: l, pose: (l % 2 ? slide(0, 14) : slide(14, 0)), hi: on } : {};
      return l % 2 ? box([0, k * 8, z], [24, k * 8 + 7.6, z + 5.8], { r: 0.4, ...o }) : box([k * 8, 0, z], [k * 8 + 7.6, 24, z + 5.8], { r: 0.4, ...o }); }); }).flat(),
});

/* Radio: the tuning needle slides toward the side the pointer is on. */
export const radio = (): Spec => ({
  id: "radio", label: "An old radio whose tuning needle slides toward the side the pointer is on.",
  act: { k: "side", c: [30, 16, 20] },
  parts: [
    box([0, 0, 0], [60, 16, 34], { r: 4 }), box([10, 6, 34], [50, 10, 36], { r: 1 }),
    ...Array.from({ length: 7 }, (_, i): Part => line([[6, 16.1, 8 + i * 3], [26, 16.1, 8 + i * 3]], { cls: "nf lo" })),
    face([[32, 16.1, 18], [54, 16.1, 18], [54, 16.1, 28], [32, 16.1, 28]], { cls: "nf" }),
    ...Array.from({ length: 9 }, (_, i): Part => line([[34 + i * 2.5, 16.2, 26], [34 + i * 2.5, 16.2, i % 2 ? 24.5 : 23.5]], { cls: "nf lo" })),
    line([[43, 16.3, 19], [43, 16.3, 27]], { cls: "nf hi", pose: (v) => ({ t: [9 * v, 0, 0] }) }),
    cyl([38, 16, 10], 3, 2, { axis: "y", n: 16 }), cyl([48, 16, 10], 3, 2, { axis: "y", n: 16 }),
  ],
});

/* Ballot box: a vote drops into the slot as the pointer nears. */
export const ballot = (): Spec => ({
  id: "ballot", label: "A ballot box: a folded vote drops into the slot as the pointer nears.",
  act: { k: "near", c: [20, 15, 30] },
  parts: [
    box([0, 0, 0], [40, 30, 32], { r: 1.5 }),
    face([[10, 14, 32.1], [30, 14, 32.1], [30, 16, 32.1], [10, 16, 32.1]], { cls: "nf" }),
    face([[12, 15, 34], [28, 15, 34], [28, 15, 52], [12, 15, 52]], { pose: slide(0, 0, -22), hi: on }),
    line([[16, 15.1, 46], [24, 15.1, 40]], { cls: "nf lo", pose: slide(0, 0, -22) }),
  ],
});

/* Projector: it throws a picture on the screen as the pointer nears. */
export const projector = (): Spec => ({
  id: "projector", label: "A projector that throws a picture on to the screen as the pointer nears.",
  act: { k: "near", c: [20, 60, 14] },
  parts: [
    box([0, 50, 0], [26, 70, 12], { r: 2 }), cyl([13, 50, 6], 4, 3, { axis: "y", n: 20 }),
    box([-14, -2, 0], [-12, 2, 52], { r: 0.5 }), box([40, -2, 0], [42, 2, 52], { r: 0.5 }),
    face([[-12, 0, 18], [40, 0, 18], [40, 0, 50], [-12, 0, 50]]),
    face([[-8, 0.1, 21], [36, 0.1, 21], [36, 0.1, 47], [-8, 0.1, 47]], { cls: "nf lo", hi: (v) => v > 0.5 }),
    face([[13, 49, 6], [-8, 0.5, 21], [36, 0.5, 21], [36, 0.5, 47]], { cls: "nf lo", hi: (v) => v > 0.5 }),
    line([[0, 0.2, 26], [12, 0.2, 38], [20, 0.2, 30], [32, 0.2, 42]], { cls: "nf lo", hi: (v) => v > 0.5 }),
  ],
});

/* Stand mixer: its head tilts back as the pointer nears. */
const tiltBack = (v: number): Pose => ({ axis: "x", at: [0, 4, 46], deg: 55 * v });
export const mixer = (): Spec => ({
  id: "mixer", label: "A stand mixer whose head tilts back from the bowl as the pointer nears.",
  act: { k: "near", c: [16, 26, 30] },
  parts: [
    box([0, 0, 0], [32, 44, 6], { r: 4 }), box([6, 0, 6], [26, 12, 46], { r: 4 }),
    cyl([16, 28, 6], 12, 16, { n: 40 }), cyl([16, 28, 22], 13, 1.2, { n: 40 }),
    ...all([box([4, 0, 42], [28, 44, 56], { r: 6 }), cyl([16, 34, 30], 1.2, 12, { n: 10 }), cyl([16, 34, 22], 5, 8, { n: 18 })], { pose: tiltBack, hi: on }),
  ],
});

/* Tap: the handle turns and the water runs as the pointer nears. */
export const faucet = (): Spec => ({
  id: "faucet", label: "A kitchen tap: the handle turns and the water runs as the pointer nears.",
  act: { k: "near", c: [24, 20, 20] },
  parts: [
    ...shell([0, 0, 0], [50, 36, 16], 2, ["z+"]),
    box([-4, -4, 16], [54, 6, 18], { r: 1 }),
    cyl([25, 3, 18], 2.5, 26, { n: 16 }), box([23.5, 1.5, 40], [26.5, 20, 44], { r: 1.5 }), cyl([25, 18.5, 37], 1.6, 4, { n: 12 }),
    box([30, 1, 30], [44, 5, 33], { r: 1, pose: (v) => ({ axis: "z", at: [27.5, 3, 0], deg: 60 * v }), hi: on }),
    line([[25, 18.5, 37], [25, 18.5, 4]], { cls: "nf lo", hi: (v) => v > 0.6 }),
  ],
});

/* Hammock: it sways toward the side the pointer is on. */
const sway = (v: number): Pose => ({ axis: "x", at: [40, 10, 44], deg: 26 * v });
export const hammock = (): Spec => ({
  id: "hammock", label: "A hammock between two posts that sways toward the side the pointer is on.",
  act: { k: "side", c: [40, 10, 30] },
  parts: [
    box([-4, 8, 0], [0, 12, 54], { r: 0.5 }), box([80, 8, 0], [84, 12, 54], { r: 0.5 }),
    ...all([line([[0, 10, 44], [12, 10, 30]]), line([[80, 10, 44], [68, 10, 30]]),
      face([...Array.from({ length: 9 }, (_, i): V3 => [12 + i * 7, 4, 30 - 12 * Math.sin((Math.PI * i) / 8)]),
        ...Array.from({ length: 9 }, (_, i): V3 => [68 - i * 7, 16, 30 - 12 * Math.sin((Math.PI * i) / 8)])])], { pose: sway, hi: (v) => Math.abs(v) > 0.6 }),
  ],
});

/* Periscope: its head turns to look at the pointer. */
export const periscope = (): Spec => ({
  id: "periscope", label: "A periscope rising from the water whose head turns to look at the pointer.",
  act: { k: "aim", c: [20, 20, 50] }, rest: [45],
  parts: [
    face([[-20, -20, 0], [60, -20, 0], [60, 60, 0], [-20, 60, 0]], { cls: "nf lo" }),
    ...[10, 16, 22].map((r): Part => cyl([20, 20, 0], r, 0.1, { n: 40, cls: "nf lo" })),
    cyl([20, 20, 0], 3, 46, { n: 16 }),
    ...all([box([15, 15, 46], [27, 25, 58], { r: 1.5 }), face([[27.1, 17, 49], [27.1, 23, 49], [27.1, 23, 55], [27.1, 17, 55]], { cls: "nf hi" })], { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Book: its pages turn as far as the pointer. */
export const book = (): Spec => ({
  id: "book", label: "An open book whose pages turn over, one after another, as far as the pointer.",
  act: { k: "sweep", from: [72, 22, 4], to: [8, 22, 4], n: 6 },
  parts: [
    box([0, 0, 0], [80, 44, 2], { r: 1 }),
    face([[2, 2, 3], [39, 2, 4], [39, 42, 4], [2, 42, 3]]), face([[41, 2, 4], [78, 2, 3], [78, 42, 3], [41, 42, 4]]),
    ...Array.from({ length: 6 }, (_, i): Part => face([[40, 3, 4.5 + i * 0.1], [76, 3, 4 + i * 0.1], [76, 41, 4 + i * 0.1], [40, 41, 4.5 + i * 0.1]],
      { u: i, pose: (v) => ({ axis: "y", at: [40, 22, 4.5], deg: -178 * v + i * 0.2 }), hi: on })),
    ...[0, 1, 2, 3].map((k): Part => line([[6, 30 - k * 6, 3.6], [34, 30 - k * 6, 4.1]], { cls: "nf lo" })),
  ],
});

/* Pedal bin: the lid flips open as the pointer nears, and the pedal goes down. */
export const bin = (): Spec => ({
  id: "bin", label: "A pedal bin whose lid flips open as the pointer nears, the pedal pressed down.",
  act: { k: "near", c: [16, 16, 30] },
  parts: [
    cyl([16, 16, 0], 15, 40, { n: 48 }),
    line([[5, 27, 8], [5, 27, 34]], { cls: "nf lo" }),
    box([10, 30, 1], [22, 38, 3], { r: 1, pose: (v) => ({ axis: "x", at: [16, 30, 3], deg: -14 * v }) }),
    cyl([16, 16, 40], 15.5, 3, { n: 48, pose: hinge("x", [16, 0.5, 41.5], 100), hi: on }),
    cyl([16, 26, 43], 3, 1.2, { n: 16, pose: hinge("x", [16, 0.5, 41.5], 100) }),
  ],
});
