import { box, cyl, face, line, lift, slide, hinge, on, shell, type Spec, type V3, type Part, type Pose } from "../scene";
import { trace, panel, disc, strokes, screw, knob, arc, crook } from "./_kit";

const all = (parts: Part[], o: Partial<Part>): Part[] => parts.map((p) => ({ ...p, ...o }) as Part);
const turnZ = (c: V3, k = 1) => (v: number): Pose => ({ axis: "z", at: c, deg: v * k });

/* Dumbbells: hex dumbbells with knurled handles in the cradles of an A-frame rack; the one under the pointer lifts off it. */
export const dumbbells = (): Spec => ({
  id: "dumbbells", label: "A rack of five dumbbells: the one under the pointer lifts off it.",
  act: { k: "pick", from: [0, 10, 20], to: [100, 10, 20], n: 5 },
  parts: [
    ...[0, 96].flatMap((x): Part[] => [
      box([x - 1, -2, 0], [x + 5, 22, 1.6], { r: 0.6 }),
      face([[x, 0, 1.6], [x + 4, 0, 1.6], [x + 4, 8, 17], [x, 8, 17]], { cls: "nf" }), face([[x, 20, 1.6], [x + 4, 20, 1.6], [x + 4, 12, 17], [x, 12, 17]], { cls: "nf" }),
      box([x, 7, 14], [x + 4, 13, 19], { r: 0.5 }),
    ]),
    box([0, 4, 16], [100, 16, 18], { r: 0.8 }),
    ...Array.from({ length: 5 }, (_, i): Part => trace("z", 18, [[10 + i * 19.5 - 6, 10], [10 + i * 19.5 + 6, 10]], { cls: "nf lo" })),
    ...Array.from({ length: 5 }, (_, i): Part[] => { const x = 10 + i * 19.5, r = 4 + i * 0.6, z = 18 + r, o = { u: i, pose: lift(14) };
      return [
        cyl([x, 2, z], r, 3.4, { axis: "y", n: 6, ...o, hi: on }), cyl([x, 14.6, z], r, 3.4, { axis: "y", n: 6, ...o, hi: on }),
        cyl([x, 5.4, z], 1.8, 1, { axis: "y", n: 12, ...o }), cyl([x, 13.6, z], 1.8, 1, { axis: "y", n: 12, ...o }),
        cyl([x, 6.4, z], 1.2, 7.2, { axis: "y", n: 10, ...o }),
        ...[7.6, 8.8, 10, 11.2, 12.4].map((y): Part => line(arc([x, y, z], 1.25, 0, 180, "xz", 6).map((p): V3 => [p[0], y, p[2]]), { cls: "nf lo", ...o })),
        disc("y", 18, x, z, r * 0.5, { cls: "nf lo", n: 6, ...o }),
      ]; }).flat(),
  ],
});

/* Vise: a cast bench vise bolted to a wooden bench, with an anvil, a slide and a tommy-bar; its jaw winds shut on a block as the pointer nears. */
export const vise = (): Spec => ({
  id: "vise", label: "A bench vise whose jaw winds shut on a block as the pointer nears.",
  act: { k: "near", c: [30, 12, 16] },
  parts: [
    box([-10, -6, -6], [80, 30, 0], { r: 0.5 }), ...strokes("y", 30, -10, -5, 80, -1, 2),
    box([-2, 0, 0], [16, 24, 3], { r: 1 }), ...[[1, 3], [13, 3], [1, 21], [13, 21]].flatMap(([x, y]): Part[] => screw("z", 3, x, y, 1)),
    box([0, 3, 3], [14, 21, 18], { r: 2 }),
    box([-6, 6, 14], [0, 18, 18], { r: 0.6 }),
    box([0, 2, 18], [14, 22, 26], { r: 1 }),
    box([13.6, 3, 18.4], [14.6, 21, 25.6], { r: 0.2 }), ...strokes("x", 14.6, 4, 19, 20, 25, 6, "a"),
    box([14, 8, 6], [60, 16, 11], { r: 1 }),
    box([25, 6, 11], [35, 18, 22], { r: 0.6, hi: (v) => v > 0.9 }), ...strokes("y", 18, 26, 13, 34, 20, 3),
    ...all([
      box([40, 2, 3], [52, 22, 18], { r: 2 }), box([40, 2, 18], [52, 22, 26], { r: 1 }),
      box([39.4, 3, 18.4], [40.4, 21, 25.6], { r: 0.2 }),
      cyl([52, 12, 13], 2, 14, { axis: "x", n: 12 }), cyl([66, 12, 13], 3, 3, { axis: "x", n: 16 }),
      cyl([67.5, 12, 1], 0.8, 24, { n: 8 }), cyl([67.5, 12, 0], 1.4, 1.4, { n: 10 }), cyl([67.5, 12, 24.6], 1.4, 1.4, { n: 10 }),
    ], { pose: slide(-6, 0), hi: on }),
  ],
});

/* Birdhouse: a weatherboarded birdhouse with a ridged roof on a braced post; a bird steps out on to the perch as the pointer nears. */
export const birdhouse = (): Spec => ({
  id: "birdhouse", label: "A birdhouse on a post: a bird steps out on to the perch as the pointer nears.",
  act: { k: "near", c: [15, 30, 50] },
  parts: [
    box([10, 10, -1], [20, 20, 0.5], { r: 0.6 }), box([12, 12, 0], [18, 18, 36], { r: 1 }),
    line([[18.1, 14, 26], [26, 14, 36]], { cls: "nf" }), line([[14, 18.1, 26], [14, 26, 36]], { cls: "nf" }),
    box([0, 2, 36], [30, 28, 62], { r: 0.6 }),
    face([[0, 28, 62], [30, 28, 62], [15, 28, 72]]),
    ...[40, 44, 48, 56, 60].map((z): Part => trace("y", 28, [[0.5, z], [29.5, z]], { cls: "nf lo" })),
    ...[40, 44, 48, 52, 56, 60].map((z): Part => trace("x", 30, [[2.5, z], [27.5, z]], { cls: "nf lo" })),
    face([[-3, -1, 60], [-3, 31, 60], [15, 31, 74], [15, -1, 74]]), face([[33, -1, 60], [33, 31, 60], [15, 31, 74], [15, -1, 74]]),
    ...[0.25, 0.5, 0.75].map((t): Part => line([[33 - 18 * t, -1, 60 + 14 * t], [33 - 18 * t, 31, 60 + 14 * t]], { cls: "nf lo" })),
    ...[3, 9, 15, 21, 27].map((y, k): Part => { const a = k % 2 ? 0.25 : 0.5; return line([[33 - 18 * a, y, 60 + 14 * a], [33 - 18 * (a + 0.25), y, 60 + 14 * (a + 0.25)]], { cls: "nf lo" }); }),
    box([14, -1, 73.4], [16, 31, 75], { r: 0.4 }),
    cyl([15, 28, 52], 4.6, 0.4, { axis: "y", n: 24 }), disc("y", 28.4, 15, 52, 3.8, { cls: "nf lo", n: 20 }),
    cyl([15, 28, 44], 0.8, 7, { axis: "y", n: 8 }),
    ...all([
      cyl([15, 22, 47], 3.4, 7, { axis: "y", n: 18 }), cyl([15, 29, 52], 2.4, 2.4, { axis: "y", n: 14 }),
      face([[15, 31.4, 51.4], [15, 34, 52], [15, 31.4, 52.6]]), disc("x", 17.3, 29.8, 52.8, 0.5, { n: 6 }),
      face([[15, 21.6, 47], [15, 17, 51], [15, 18, 46]], { cls: "nf" }),
      line([[14, 26, 47], [14, 27, 44.6]], { cls: "nf" }), line([[16, 26, 47], [16, 27, 44.6]], { cls: "nf" }),
    ], { pose: (v) => ({ t: [0, 8 * v, 0] }), hi: on }),
  ],
});

/* Beehive: a hive on its stand with two brood boxes and hand-holds, the roof set aside; the frame under the pointer lifts out with its comb. */
export const hive = (): Spec => ({
  id: "hive", label: "An open beehive: the frame under the pointer lifts out.",
  act: { k: "pick", from: [6, 18, 40], to: [60, 18, 40], n: 7 },
  parts: [
    ...[[-2, -2], [64, -2], [-2, 34], [64, 34]].map(([x, y]): Part => box([x, y, -8], [x + 4, y + 4, 0], { r: 0.4 })),
    box([-4, -4, 0], [70, 40, 3], { r: 0.6 }), face([[20, -4, 3], [46, -4, 3], [46, -10, 0], [20, -10, 0]]),
    box([0, 0, 3], [66, 36, 4], { r: 0.4 }),
    ...shell([0, 0, 4], [66, 36, 18], 1.6, ["z+"]), ...shell([0, 0, 18.2], [66, 36, 32], 1.6, ["z+"]),
    ...[11, 25].map((z): Part => panel("y", 36, 27, z - 1.2, 39, z + 1.2, { r: 1.2, cls: "nf lo" })),
    ...[11, 25].map((z): Part => panel("x", 66, 13, z - 1.2, 23, z + 1.2, { r: 1.2, cls: "nf lo" })),
    box([72, 2, 0], [106, 40, 4], { r: 0.6 }), box([74, 4, 4], [104, 38, 5], { r: 0.4 }),
    ...Array.from({ length: 7 }, (_, i): Part[] => { const x = 7 + i * 8.4, o = { u: i, pose: lift(18) };
      return [
        box([x - 0.9, 2, 8], [x + 0.9, 34, 31], { r: 0.3, ...o, hi: on }), box([x - 1.2, -1, 30], [x + 1.2, 37, 32], { r: 0.3, ...o }),
        ...[14, 19, 24].map((z): Part => line([[x + 0.95, 4, z], [x + 0.95, 32, z]], { cls: "nf lo", ...o })),
        ...[10, 16, 22, 28].map((y): Part => line([[x + 0.95, y, 10], [x + 0.95, y, 28]], { cls: "nf lo", ...o })),
      ]; }).flat(),
  ],
});

/* Well: a brick well with a shingled roof and a winding handle; its bucket winds up out of it as the pointer nears. */
export const well = (): Spec => ({
  id: "well", label: "A stone well whose bucket winds up out of it as the pointer nears.",
  act: { k: "near", c: [20, 20, 30] },
  parts: [
    cyl([20, 20, 0], 18, 16, { n: 48 }), cyl([20, 20, 16], 19, 2, { n: 48 }), disc("z", 18, 20, 20, 15, { n: 40 }),
    ...[4, 8, 12].map((z): Part => line(arc([20, 20, z], 18.05, -45, 135, "xy", 18), { cls: "nf lo" })),
    ...[0, 1, 2, 3].flatMap((k): Part[] => Array.from({ length: 5 }, (_, j): Part => { const a = ((-40 + j * 40 + (k % 2) * 20) * Math.PI) / 180;
      return line([[20 + 18.05 * Math.cos(a), 20 + 18.05 * Math.sin(a), k * 4], [20 + 18.05 * Math.cos(a), 20 + 18.05 * Math.sin(a), k * 4 + 4]], { cls: "nf lo" }); })),
    box([1, 18, 18], [4, 22, 56], { r: 0.6 }), box([36, 18, 18], [39, 22, 56], { r: 0.6 }),
    face([[-3, 4, 52], [43, 4, 52], [43, 20, 64], [-3, 20, 64]]), face([[-3, 36, 52], [43, 36, 52], [43, 20, 64], [-3, 20, 64]]),
    ...[0.33, 0.66].map((t): Part => line([[-3, 36 - 16 * t, 52 + 12 * t], [43, 36 - 16 * t, 52 + 12 * t]], { cls: "nf lo" })),
    ...[3, 11, 19, 27, 35].map((x, k): Part => { const a = k % 2 ? 0 : 0.33; return line([[x, 36 - 16 * a, 52 + 12 * a], [x, 36 - 16 * (a + 0.33), 52 + 12 * (a + 0.33)]], { cls: "nf lo" }); }),
    box([-3, 19, 63.4], [43, 21, 65], { r: 0.4 }),
    cyl([4, 20, 46], 2.5, 32, { axis: "x", n: 16 }),
    cyl([39, 20, 46], 1, 3, { axis: "x", n: 10 }), box([41.4, 19, 38], [42.6, 21, 47], { r: 0.4 }), cyl([42, 20, 38], 0.9, 6, { axis: "x", n: 10 }),
    line([[20, 20, 43.5], [20, 20, 18]], { cls: "nf" }),
    ...all([
      cyl([20, 20, 2], 5, 1, { n: 20 }), cyl([20, 20, 3], 5.6, 7, { n: 22, hi: on }), cyl([20, 20, 10], 6, 0.8, { n: 22 }),
      ...[4.8, 8].map((z): Part => line(arc([20, 20, z], 5.75, -45, 135, "xy", 12), { cls: "nf lo" })),
      line([[14, 20, 10.4], ...arc([20, 20, 10.4], 6, 180, 0, "xz", 10).slice(1, -1), [26, 20, 10.4]], { cls: "nf" }),
    ], { pose: lift(26) }),
  ],
});

/* Flag: a striped flag with a starred canton on a pole with a finial, halyard and cleat; it runs up its pole as the pointer nears. */
const F = (x: number, z: number): V3 => [x, 10, z + Math.sin(x / 6) * 1.2 - x * 0.05];
export const flag = (): Spec => {
  const o = { pose: lift(42) };
  return {
    id: "flag", label: "A flag that runs up its pole as the pointer nears.",
    act: { k: "near", c: [20, 10, 40] },
    parts: [
      box([-6, 4, 0], [10, 16, 2], { r: 0.6 }), box([-4, 6, 2], [8, 14, 4], { r: 0.6 }),
      cyl([2, 10, 4], 1.4, 20, { n: 12 }), cyl([2, 10, 24], 1.1, 59, { n: 12 }), cyl([2, 10, 83], 0.6, 1.2, { n: 8 }), cyl([2, 10, 84.2], 2, 2.6, { n: 14 }),
      box([3.2, 9, 14], [4.6, 11, 18], { r: 0.4 }),
      line([[3.6, 10, 84], [3.6, 10, 18]], { cls: "nf lo" }),
      face([...Array.from({ length: 9 }, (_, i) => F(3 + i * 4, 40)), ...Array.from({ length: 9 }, (_, i) => F(35 - i * 4, 22))], { ...o, hi: on }),
      ...[1, 2, 3, 4, 5].map((k): Part => line(Array.from({ length: 9 }, (_, i): V3 => { const x = (k < 3 ? 17 : 3) + i * ((k < 3 ? 18 : 32) / 8), p = F(x, 40 - k * 3); return [p[0], 10.1, p[2]]; }), { cls: "nf lo", ...o })),
      line([[3, 10.1, 31], [17, 10.1, F(17, 31)[2]], [17, 10.1, F(17, 40)[2]]], { cls: "nf", ...o }),
      ...[[6, 37], [10, 37], [14, 37], [8, 34], [12, 34]].map(([x, z]): Part => disc("y", 10.15, x, F(x, z)[2], 0.5, { cls: "nf lo", n: 5, ...o })),
    ],
  };
};

/* Treasure chest: a banded wooden chest with a domed lid, clasp and side handles; the lid opens on a heap of coins and a gem. */
export const chest = (): Spec => {
  const L = { pose: hinge("x", [0, 0, 22], 110) };
  return {
    id: "chest", label: "A treasure chest whose lid opens on a heap of coins as the pointer nears.",
    act: { k: "near", c: [26, 16, 16] },
    parts: [
      ...shell([0, 0, 0], [52, 32, 22], 2, ["z+"]),
      ...[6, 12, 18].map((z): Part => trace("y", 32, [[1, z], [51, z]], { cls: "nf lo" })), ...[6, 12, 18].map((z): Part => trace("x", 52, [[1, z], [31, z]], { cls: "nf lo" })),
      ...[4, 45].flatMap((x): Part[] => [box([x, 31.6, 0], [x + 3, 32.6, 22], { r: 0.3 }), ...[3, 11, 19].flatMap((z): Part[] => screw("y", 32.6, x + 1.5, z, 0.4))]),
      ...[2, 27].map((y): Part => box([51.6, y, 0], [52.6, y + 3, 22], { r: 0.3 })),
      box([52.6, 13, 13], [53.4, 19, 14], { r: 0.3 }), line([[53.6, 13.5, 13.5], [55, 14.5, 9], [55, 17.5, 9], [53.6, 18.5, 13.5]], { cls: "nf" }),
      cyl([26, 16, 18], 18, 3, { n: 36 }),
      ...[[12, 10, 21], [22, 16, 22.5], [34, 12, 22], [40, 20, 21], [16, 22, 22], [28, 8, 21.2], [30, 22, 23], [20, 10, 23.4]].map(([x, y, z]): Part => cyl([x, y, z], 3.4, 1, { n: 18 })),
      face([[26, 18, 24.4], [29, 20, 26], [27, 22, 28], [24, 20, 26]], { cls: "nf hi" }),
      box([22, 31.5, 15], [30, 33.5, 23], { r: 0.6 }), disc("y", 33.5, 26, 18, 1, { cls: "nf lo", n: 8 }),
      ...all([
        ...[0, 52].map((x): Part => face(arc([x, 16, 22], 16, 0, 180, "yz", 16).map((p): V3 => [x, p[1], p[2]]))),
        ...Array.from({ length: 6 }, (_, k): Part => { const a0 = (k * 30 * Math.PI) / 180, a1 = ((k + 1) * 30 * Math.PI) / 180;
          return face([[0, 16 + 16 * Math.cos(a0), 22 + 16 * Math.sin(a0)], [52, 16 + 16 * Math.cos(a0), 22 + 16 * Math.sin(a0)], [52, 16 + 16 * Math.cos(a1), 22 + 16 * Math.sin(a1)], [0, 16 + 16 * Math.cos(a1), 22 + 16 * Math.sin(a1)]]); }),
        ...[5.5, 46.5].map((x): Part => line(arc([x, 16, 22], 16.2, 0, 180, "yz", 16).map((p): V3 => [x, p[1], p[2]]), { cls: "nf" })),
        ...[12, 19, 26, 33, 40].map((x): Part => line(arc([x, 16, 22], 16.05, 0, 90, "yz", 8).map((p): V3 => [x, p[1], p[2]]), { cls: "nf lo" })),
        box([23, 31.6, 20], [29, 33, 25], { r: 0.4 }),
      ], { ...L, hi: on }),
    ],
  };
};

/* Laundry: a shirt, towels and a dress pegged to a line between two T-posts; the piece under the pointer blows out in the wind. */
export const laundry = (): Spec => {
  const shirt = (x: number, w: number, d: number): V3[] => [[x + 3, 10, 52], [x + w - 3, 10, 52], [x + w + 3, 10, 47], [x + w + 1, 10, 43], [x + w - 1.5, 10, 45], [x + w - 1.5, 10, 52 - d], [x + 1.5, 10, 52 - d], [x + 1.5, 10, 45], [x - 1, 10, 43], [x - 3, 10, 47]];
  const dress = (x: number, w: number, d: number): V3[] => [[x + 3, 10, 52], [x + w - 3, 10, 52], [x + w - 2, 10, 42], [x + w + 2, 10, 52 - d], [x - 2, 10, 52 - d], [x + 2, 10, 42]];
  return {
    id: "laundry", label: "Washing on a line: the piece under the pointer blows out in the wind.",
    act: { k: "pick", from: [0, 10, 40], to: [100, 10, 40], n: 5 },
    parts: [
      ...[-2, 102].flatMap((x): Part[] => [box([x - 2, 8, 0], [x + 2, 12, 56], { r: 0.5 }), box([x - 2, 2, 54], [x + 2, 18, 57], { r: 0.5 }), box([x - 3, 7, -0.6], [x + 3, 13, 0.6], { r: 0.4 })]),
      ...[4, 16].map((y): Part => line(Array.from({ length: 11 }, (_, i): V3 => [-2 + i * 10.4, y, 55 - 2.4 * Math.sin((Math.PI * i) / 10)]), { cls: "nf lo" })),
      line([[-2, 10, 52], [102, 10, 52]]),
      ...Array.from({ length: 5 }, (_, i): Part[] => { const x = 8 + i * 19, w = 14, blow = (v: number): Pose => ({ axis: "x", at: [x, 10, 52], deg: -50 * v });
        const shape = i === 0 || i === 3 ? shirt(x, w, 26) : i === 2 ? dress(x, w, 32) : ([[x, 10, 52], [x + w, 10, 52], [x + w, 10, 30], [x, 10, 30]] as V3[]);
        const o = { u: i, pose: blow };
        return [
          face(shape, { ...o, hi: on }),
          ...(i === 1 || i === 4 ? [trace("y", 10.05, [[x + 0.5, 34], [x + w - 0.5, 34]], { cls: "nf lo", ...o }), trace("y", 10.05, [[x + 0.5, 35.4], [x + w - 0.5, 35.4]], { cls: "nf lo", ...o })] : []),
          ...(i === 0 || i === 3 ? [trace("y", 10.05, [[x + w / 2, 49], [x + w / 2, 28]], { cls: "nf lo", ...o }), ...[46, 40, 34].map((z): Part => disc("y", 10.05, x + w / 2 + 1, z, 0.4, { cls: "nf lo", n: 6, ...o })), trace("y", 10.05, [[x + 4, 52], [x + w / 2, 48.4], [x + w - 4, 52]], { cls: "nf lo", ...o })] : []),
          ...[x + 1.5, x + w - 1.5].map((px): Part => box([px - 0.5, 9.2, 50.6], [px + 0.5, 10.8, 54.6], { r: 0.2, ...o })),
        ]; }).flat(),
    ],
  };
};

/* Stools: six bar stools with padded seats, footrings and swivel screws; the ones near the pointer spin up on their screws. */
const stoolAt: V3[] = [[10, 10, 0], [34, 8, 0], [58, 10, 0], [20, 32, 0], [44, 32, 0], [68, 32, 0]];
export const stools = (): Spec => ({
  id: "stools", label: "Six bar stools: the ones near the pointer spin up on their screws.",
  act: { k: "field", at: stoolAt, R: 30 },
  parts: stoolAt.flatMap((c, i): Part[] => { const o = { u: i, pose: (v: number): Pose => ({ axis: "z", at: c, deg: 200 * v, t: [0, 0, 8 * v] }) };
    return [
      cyl(c, 7.4, 1, { n: 28 }), cyl([c[0], c[1], 1], 6, 1, { n: 26 }), cyl([c[0], c[1], 2], 1.4, 12, { n: 10 }),
      cyl([c[0], c[1], 8], 5.4, 0.6, { n: 24 }),
      cyl([c[0], c[1], 14], 0.9, 3.4, { n: 8, ...o }),
      cyl([c[0], c[1], 17], 6.4, 1.2, { n: 26, ...o }),
      cyl([c[0], c[1], 18.2], 8, 2.6, { n: 30, ...o, hi: on }), cyl([c[0], c[1], 20.8], 7.4, 0.8, { n: 30, ...o }),
      line([[c[0] - 5, c[1] + 2, 21.7], [c[0] + 5, c[1] - 2, 21.7]], { cls: "nf lo", ...o }),
    ]; }),
});

/* Traffic cones: weighted cones with reflective collars on square bases; the ones near the pointer hop up and light. */
const coneAt: V3[] = [[8, 8, 0], [30, 12, 0], [52, 8, 0], [18, 30, 0], [42, 32, 0]];
export const cones = (): Spec => ({
  id: "cones", label: "A cluster of traffic cones: the ones near the pointer hop up and light.",
  act: { k: "field", at: coneAt, R: 26 },
  parts: coneAt.flatMap((c, i): Part[] => { const o = { u: i, pose: lift(10) }, rz = (z: number) => 6.2 - (z - 2.4) * 0.2;
    return [
      box([c[0] - 7.5, c[1] - 7.5, 0], [c[0] + 7.5, c[1] + 7.5, 1.6], { r: 2, ...o }), box([c[0] - 6.5, c[1] - 6.5, 1.6], [c[0] + 6.5, c[1] + 6.5, 2.4], { r: 1.6, ...o }),
      ...[[2.4, 8], [10.4, 3.4], [13.8, 2.6], [16.4, 3.4], [19.8, 2.6], [22.4, 4]].map(([z, h], k): Part => cyl([c[0], c[1], z], rz(z), h, { n: 22, ...o, ...(k === 2 || k === 4 ? { hi: on } : {}) })),
      cyl([c[0], c[1], 26.4], 1.4, 0.6, { n: 12, ...o }),
    ]; }),
});

/* Skittles: six turned skittles with neck bands on a marked lane; they topple, row by row, as far as the pointer, a ball rolling up. */
const pinAt: V3[] = [[0, 0], [1, -0.5], [1, 0.5], [2, -1], [2, 0], [2, 1]].map(([r, c]) => [10 + r * 14, 22 + c * 14, 0]);
export const pins = (): Spec => {
  const roll = { pose: (v: number): Pose => ({ t: [8 * v, 0, 0] }) };
  return {
    id: "pins", label: "Six skittles that topple, row by row, as far as the pointer.",
    act: { k: "sweep", from: [4, 22, 10], to: [46, 22, 10], n: 6 },
    parts: [
      face([[-16, 2, 0], [48, 2, 0], [48, 42, 0], [-16, 42, 0]], { cls: "nf lo" }),
      ...[6, 14, 22, 30, 38].map((y): Part => line([[-16, y, 0], [48, y, 0]], { cls: "nf lo" })),
      ...[14, 22, 30].map((y): Part => face([[-3, y, 0.05], [-2, y - 1, 0.05], [-1, y, 0.05], [-2, y + 1, 0.05]], { cls: "nf" })),
      ...pinAt.flatMap((c, i): Part[] => { const o = { u: i, pose: (v: number): Pose => ({ axis: "y", at: [c[0] + 3, c[1], 0], deg: 80 * v }) };
        return [
          cyl(c, 2.2, 1, { n: 16, ...o }), cyl([c[0], c[1], 1], 3, 4, { n: 18, ...o, hi: on }), cyl([c[0], c[1], 5], 3.3, 4, { n: 18, ...o, hi: on }), cyl([c[0], c[1], 9], 2.6, 2, { n: 16, ...o }),
          cyl([c[0], c[1], 11], 1.5, 2.6, { n: 14, ...o }), cyl([c[0], c[1], 11.6], 1.55, 0.5, { n: 14, cls: "nf lo", ...o }),
          cyl([c[0], c[1], 13.6], 2.2, 2.4, { n: 16, ...o }), cyl([c[0], c[1], 16], 1.6, 1, { n: 14, ...o }),
        ]; }),
      cyl([-11, 22, 0], 4.4, 8.8, { n: 26, ...roll }),
      ...[[-12.5, 23.6], [-10, 24.4], [-11.4, 21.6]].map(([x, y]): Part => disc("z", 8.8, x, y, 0.7, { cls: "nf", n: 8, ...roll })),
    ],
  };
};

/* Block tower: a stacking tower of grained wooden blocks laid crosswise; the middle block at the pointer's height slides half out. */
export const tower = (): Spec => ({
  id: "tower", label: "A tower of wooden blocks: the middle block at the pointer's height slides half out.",
  act: { k: "pick", from: [12, 36, 3], to: [12, 36, 57], n: 9 },
  parts: [
    face([[-8, -8, 0], [34, -8, 0], [34, 34, 0], [-8, 34, 0]], { cls: "nf lo" }),
    ...Array.from({ length: 9 }, (_, l): Part[] => { const z = l * 6;
      return [0, 1, 2].flatMap((k): Part[] => { const mid = k === 1, o = mid ? { u: l, pose: (l % 2 ? slide(0, 14) : slide(14, 0)) } : {}, h = mid ? { hi: on } : {};
        const j = ((l * 3 + k * 5) % 3) * 0.15;
        return l % 2
          ? [box([j, k * 8, z], [24 + j, k * 8 + 7.6, z + 5.8], { r: 0.5, ...o, ...h }),
            line([[2 + j, k * 8 + 7.65, z + 2], [22 + j, k * 8 + 7.65, z + 2.6]], { cls: "nf lo", ...o }), line([[5 + j, k * 8 + 7.65, z + 4], [19 + j, k * 8 + 7.65, z + 4.2]], { cls: "nf lo", ...o })]
          : [box([k * 8, j, z], [k * 8 + 7.6, 24 + j, z + 5.8], { r: 0.5, ...o, ...h }),
            line([[k * 8 + 7.65, 2 + j, z + 2.4], [k * 8 + 7.65, 22 + j, z + 1.8]], { cls: "nf lo", ...o })];
      }); }).flat(),
  ],
});

/* Radio: a valve radio with a speaker grille, a glass dial with station marks, push keys and knobs; its tuning needle slides toward the pointer's side. */
export const radio = (): Spec => ({
  id: "radio", label: "An old radio whose tuning needle slides toward the side the pointer is on.",
  act: { k: "side", c: [30, 16, 20] },
  parts: [
    ...[[3, 3], [57, 3], [3, 13], [57, 13]].map(([x, y]): Part => cyl([x, y, -1.6], 1.4, 1.6, { n: 10 })),
    box([0, 0, 0], [60, 16, 34], { r: 4 }), trace("y", 16, [[2, 31], [58, 31]], { cls: "nf lo" }),
    box([18, 6, 34], [42, 10, 36], { r: 1.4 }),
    panel("y", 16, 4, 6, 28, 28, { r: 3 }),
    ...Array.from({ length: 9 }, (_, i): Part => trace("y", 16, [[6, 8 + i * 2.4], [26, 8 + i * 2.4]], { cls: "nf lo" })),
    panel("y", 16, 31, 17, 56, 29, { r: 1.6 }), panel("y", 16.1, 32.4, 18.4, 54.6, 27.6, { r: 1, cls: "nf lo" }),
    ...Array.from({ length: 11 }, (_, i): Part => trace("y", 16.15, [[34 + i * 2, 26.4], [34 + i * 2, i % 5 === 0 ? 24.2 : 25.2]], { cls: "nf lo" })),
    ...[0, 1, 2].map((k): Part => trace("y", 16.15, [[35 + k * 7, 21], [38 + k * 7, 21]], { cls: "nf lo" })),
    line([[43.5, 16.3, 19], [43.5, 16.3, 27.4]], { cls: "nf hi", pose: (v) => ({ t: [9.5 * v, 0, 0] }) }),
    ...[0, 1, 2, 3, 4].map((k): Part => box([31 + k * 5, 15, 11], [35 + k * 5, 17, 14], { r: 0.6 })),
    knob("y", 16, 36, 6, 2.4, 2, { n: 16 }), knob("y", 16, 50, 6, 2.4, 2, { n: 16 }),
  ],
});

/* Ballot box: a wooden ballot box with a lid, a padlocked hasp, a slot and a label card; a folded vote drops into the slot. */
export const ballot = (): Spec => ({
  id: "ballot", label: "A ballot box: a folded vote drops into the slot as the pointer nears.",
  act: { k: "near", c: [20, 15, 30] },
  parts: [
    box([-1, -1, 0], [41, 31, 2], { r: 0.6 }),
    box([0, 0, 2], [40, 30, 26], { r: 0.8 }), box([-0.6, -0.6, 26], [40.6, 30.6, 32], { r: 0.8 }),
    panel("z", 32, 9, 13.4, 31, 16.6, { r: 1.2 }), panel("z", 32, 10, 14.4, 30, 15.6, { r: 0.6, cls: "nf lo" }),
    panel("y", 30, 6, 10, 18, 20, { r: 0.6 }), ...[13, 15.5, 18].map((z, k): Part => trace("y", 30, [[8, z], [k ? 15 : 16, z]], { cls: "nf lo" })),
    box([26, 30, 22], [32, 31, 30], { r: 0.4 }), cyl([29, 31, 24], 1.2, 1, { axis: "y", n: 10 }),
    box([26.6, 31, 15], [31.4, 33, 19.6], { r: 1 }), line(arc([29, 32, 19.6], 1.6, 180, 0, "xz", 8).map((p): V3 => [p[0], 32, p[2]]), { cls: "nf" }),
    ...[2.5, 37.5].map((x): Part => box([x - 1.6, 9, 31.4], [x + 1.6, 13, 32.4], { r: 0.4 })),
    ...all([
      face([[13, 15, 34], [27, 15, 34], [27, 15, 50], [13, 15, 50]]),
      line([[13, 15.1, 42], [27, 15.1, 42]], { cls: "nf lo" }),
      face([[16, 15.15, 45], [19, 15.15, 45], [19, 15.15, 48], [16, 15.15, 48]], { cls: "nf lo" }), line([[16.4, 15.2, 46.6], [17.4, 15.2, 45.6], [18.8, 15.2, 47.6]], { cls: "nf" }),
    ], { pose: slide(0, 0, -20), hi: on }),
  ],
});

/* Projector: a slide projector with a lens barrel, vents and a slide carrier aimed at a tripod screen; it throws a picture on to the screen. */
export const projector = (): Spec => {
  const lit = { hi: (v: number) => v > 0.5 };
  return {
    id: "projector", label: "A projector that throws a picture on to the screen as the pointer nears.",
    act: { k: "near", c: [20, 60, 14] },
    parts: [
      box([0, 50, 0], [26, 70, 12], { r: 2 }), box([2, 52, 12], [24, 68, 15], { r: 1.6 }),
      ...strokes("x", 26, 54, 3, 66, 10, 6, "a"), ...strokes("z", 15, 6, 56, 20, 64, 5),
      box([-6, 57, 4], [0, 63, 10], { r: 0.8 }), box([-10, 58, 6], [-6, 62, 8], { r: 0.4 }),
      cyl([13, 48.6, 6], 4.6, 1.4, { axis: "y", n: 22 }), cyl([13, 44.6, 6], 3.8, 4, { axis: "y", n: 20 }), cyl([13, 42.6, 6], 4.2, 2, { axis: "y", n: 20 }),
      disc("y", 42.6, 13, 6, 2.8, { cls: "nf lo", n: 16, ...lit }),
      knob("x", 26, 60, 6, 1.6, 1.4, { n: 12 }),
      ...[[2, 52], [24, 52], [2, 68], [24, 68]].map(([x, y]): Part => cyl([x, y, -1], 1.2, 1, { n: 10 })),
      line([[14, 0, 14], [-13, -8, 0]], { cls: "nf sil" }), line([[14, 0, 14], [41, -8, 0]], { cls: "nf sil" }), line([[14, 0, 14], [14, 8, 0]], { cls: "nf sil" }),
      box([13, -1, 14], [15, 1, 56], { r: 0.5 }), box([-14, -1.5, 52], [42, 1.5, 54], { r: 0.8 }), box([-14, -1.5, 15], [42, 1.5, 17], { r: 0.8 }),
      face([[-12, 1.5, 17], [40, 1.5, 17], [40, 1.5, 52], [-12, 1.5, 52]]),
      face([[-9, 1.6, 20], [37, 1.6, 20], [37, 1.6, 49], [-9, 1.6, 49]], { cls: "nf lo", ...lit }),
      face([[13, 42.2, 6], [-9, 2, 20], [37, 2, 20], [37, 2, 49]], { cls: "nf lo", ...lit }),
      line([[-8, 1.7, 22], [4, 1.7, 36], [11, 1.7, 29], [22, 1.7, 42], [36, 1.7, 26]], { cls: "nf lo", ...lit }),
      disc("y", 1.7, 28, 43, 2.6, { cls: "nf lo", n: 14, ...lit }),
    ],
  };
};

/* Stand mixer: a tilt-head mixer with a bowl on its clamp plate, a speed lever and a beater; its head tilts back from the bowl as the pointer nears. */
const tiltBack = (v: number): Pose => ({ axis: "x", at: [0, 6, 46], deg: 55 * v });
export const mixer = (): Spec => ({
  id: "mixer", label: "A stand mixer whose head tilts back from the bowl as the pointer nears.",
  act: { k: "near", c: [16, 26, 30] },
  parts: [
    box([0, 0, 0], [32, 44, 6], { r: 5 }),
    box([6, 0, 6], [26, 12, 46], { r: 5 }), cyl([6, 6, 46], 2, 20, { axis: "x", n: 14 }),
    box([26, 5, 30], [27, 7, 36], { r: 0.4 }), box([26, 6, 35], [30, 7, 36], { r: 0.3 }),
    cyl([16, 28, 6], 9, 1.4, { n: 32 }),
    cyl([16, 28, 7.4], 7, 1.6, { n: 30 }), cyl([16, 28, 9], 10.6, 5, { n: 40 }), cyl([16, 28, 14], 12.4, 6, { n: 44 }), cyl([16, 28, 20], 13, 2, { n: 44 }), cyl([16, 28, 22], 13.4, 0.8, { n: 44 }),
    crook(29.6, 28, 15, 1.4, 3, -90, 90),
    ...all([
      box([4, 0, 42], [28, 44, 56], { r: 7 }),
      trace("x", 28, [[2, 49], [42, 49]], { cls: "nf lo" }),
      cyl([16, 44, 49], 4, 2, { axis: "y", n: 20 }), disc("y", 46, 16, 49, 2.4, { cls: "nf lo", n: 14 }),
      cyl([16, 28, 38], 2.6, 4, { n: 14 }), cyl([16, 28, 26], 1, 12, { n: 10 }),
      face([[12, 28, 26], [20, 28, 26], [19, 28, 16], [16, 28, 13], [13, 28, 16]]), face([[13.5, 28.1, 24.5], [18.5, 28.1, 24.5], [17.8, 28.1, 17], [16, 28.1, 15], [14.2, 28.1, 17]], { cls: "nf lo" }),
    ], { pose: tiltBack, hi: on }),
  ],
});

/* Tap: a gooseneck mixer tap with a side lever over a sink with a drain; the handle turns and the water runs as the pointer nears. */
export const faucet = (): Spec => {
  const run = { hi: (v: number) => v > 0.6 };
  return {
    id: "faucet", label: "A kitchen tap: the handle turns and the water runs as the pointer nears.",
    act: { k: "near", c: [24, 20, 20] },
    parts: [
      ...shell([0, 0, 0], [50, 36, 16], 1.6, ["z+"], { r: 2 }),
      disc("z", 1.7, 25, 20, 3, { n: 18 }), disc("z", 1.7, 25, 20, 1.8, { cls: "nf lo", n: 14 }),
      box([-6, -6, 16], [56, 4, 18], { r: 1 }), box([-6, 32, 16], [56, 42, 18], { r: 1 }), box([-6, 4, 16], [0, 32, 18], { r: 0.4 }), box([50, 4, 16], [56, 32, 18], { r: 0.4 }),
      cyl([25, 1, 18], 4, 1.6, { n: 22 }), cyl([25, 1, 19.6], 2.6, 14, { n: 18 }), cyl([25, 1, 33.6], 3, 4, { n: 20 }),
      line([[25, 0, 37.6], [25, 0, 44], [25, 5, 49], [25, 10, 49], [25, 16, 45], [25, 18, 40], [25, 18, 37]], { cls: "nf sil" }),
      line([[25, 2, 37.6], [25, 2, 43.4], [25, 5.6, 47], [25, 9.8, 47], [25, 14.4, 44], [25, 16, 40], [25, 16, 37]], { cls: "nf sil" }),
      cyl([25, 17, 35.4], 1.5, 1.6, { n: 12 }),
      ...all([cyl([28, 1, 30], 1.4, 2, { axis: "x", n: 10 }), box([30, 0, 29.2], [40, 2, 30.8], { r: 0.8 })], { pose: (v) => ({ axis: "z", at: [25, 1, 0], deg: 50 * v }), hi: on }),
      ...[-0.5, 0, 0.5].map((d): Part => line([[25 + d, 17, 35.4], [25 + d * 1.6, 17, 2]], { cls: "nf lo", ...run })),
      line(arc([25, 17, 2], 3, 0, 360, "xy", 16), { cls: "nf lo", ...run }),
    ],
  };
};

/* Hammock: a rope hammock with spreader bars hung from two posts over grass; it sways toward the side the pointer is on. */
const sway = (v: number): Pose => ({ axis: "x", at: [40, 10, 46], deg: 26 * v });
export const hammock = (): Spec => {
  const sag = (i: number) => 30 - 10 * Math.sin((Math.PI * i) / 8);
  return {
    id: "hammock", label: "A hammock between two posts that sways toward the side the pointer is on.",
    act: { k: "side", c: [40, 10, 30] },
    parts: [
      face([[-10, -6, 0], [94, -6, 0], [94, 26, 0], [-10, 26, 0]], { cls: "nf lo" }),
      ...Array.from({ length: 10 }, (_, i): Part => { const x = -6 + ((i * 37) % 96), y = -2 + ((i * 13) % 26); return line([[x, y, 0], [x + 0.6, y, 1.6]], { cls: "nf lo" }); }),
      ...[-2, 82].flatMap((x): Part[] => [box([x - 2, 8, 0], [x + 2, 12, 54], { r: 0.6 }), cyl([x, 10, 54], 2.4, 1.4, { n: 14 })]),
      ...all([
        ...[0, 80].flatMap((x): Part[] => { const sx = x + (x ? -12 : 12);
          return [
            ...[4, 8, 12, 16].map((y): Part => line([[x, 10, 46], [sx, y, 32]], { cls: "nf lo" })),
            box([sx - 0.8, 2.6, 31.2], [sx + 0.8, 17.4, 32.8], { r: 0.4 }),
          ]; }),
        face([...Array.from({ length: 9 }, (_, i): V3 => [12 + i * 7, 4, sag(i)]), ...Array.from({ length: 9 }, (_, i): V3 => [68 - i * 7, 16, sag(8 - i)])]),
        ...[7, 10, 13].map((y): Part => line(Array.from({ length: 9 }, (_, i): V3 => [12 + i * 7, y, sag(i) + 0.05]), { cls: "nf lo" })),
        ...[1, 2, 3, 4, 5, 6, 7].map((i): Part => line([[12 + i * 7, 4, sag(i) + 0.05], [12 + i * 7, 16, sag(i) + 0.05]], { cls: "nf lo" })),
      ], { pose: sway, hi: (v) => Math.abs(v) > 0.6 }),
    ],
  };
};

/* Periscope: a submarine periscope with its housing, handles and a banded mast in rippling water; its head turns to look at the pointer. */
export const periscope = (): Spec => ({
  id: "periscope", label: "A periscope rising from the water whose head turns to look at the pointer.",
  act: { k: "aim", c: [20, 20, 50] }, rest: [45],
  parts: [
    face([[-20, -20, 0], [60, -20, 0], [60, 60, 0], [-20, 60, 0]], { cls: "nf lo" }),
    ...[7, 12, 18, 25].map((r): Part => line(Array.from({ length: 33 }, (_, i): V3 => { const t = (i / 32) * Math.PI * 2; return [20 + r * Math.cos(t), 20 + r * 0.92 * Math.sin(t), 0.05 + 0.3 * Math.sin(t * 5 + r)]; }), { cls: "nf lo" })),
    cyl([20, 20, -0.4], 4.6, 3, { n: 22 }), cyl([20, 20, 2.6], 3.4, 4, { n: 18 }), cyl([20, 20, 6.6], 2.4, 36, { n: 16 }),
    ...[14, 24, 34].map((z): Part => cyl([20, 20, z], 2.7, 0.8, { n: 16 })),
    ...all([
      cyl([20, 20, 42.6], 3.2, 3.4, { n: 18 }),
      box([13, 15.5, 46], [28, 24.5, 57], { r: 2 }), box([28, 16, 47.4], [30, 24, 55.6], { r: 0.8 }),
      face([[30.1, 17, 48.4], [30.1, 23, 48.4], [30.1, 23, 54.6], [30.1, 17, 54.6]], { cls: "nf hi" }), line([[30.2, 18, 53.6], [30.2, 20, 51.6]], { cls: "nf lo" }),
      box([15, 16, 57], [22, 24, 58.4], { r: 0.6 }),
      box([10, 19, 49], [13, 21, 52], { r: 0.6 }), box([9.4, 17.6, 48], [10.4, 22.4, 53], { r: 0.4 }),
      ...[18, 24].map((x): Part => trace("y", 24.5, [[x, 46.4], [x, 56.6]], { cls: "nf lo" })),
    ], { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Book: a hardback lying open with a ribbon, printed columns and gathered page edges; its pages turn over, one after another, as far as the pointer. */
export const book = (): Spec => ({
  id: "book", label: "An open book whose pages turn over, one after another, as far as the pointer.",
  act: { k: "sweep", from: [72, 22, 4], to: [8, 22, 4], n: 6 },
  parts: [
    box([-1, -1, 0], [81, 45, 1.6], { r: 0.8 }),
    ...[0, 1, 2, 3].map((k): Part => line([[2, 1, 1.9 + k * 0.4], [36, 1, 2.4 + k * 0.5]], { cls: "nf lo" })),
    ...[0, 1, 2, 3].map((k): Part => line([[44, 1, 2.4 + k * 0.5], [78, 1, 1.9 + k * 0.4]], { cls: "nf lo" })),
    face([[2, 1, 3.4], [20, 1, 4.6], [36, 1, 4.6], [40, 1, 3], [40, 43, 3], [36, 43, 4.6], [20, 43, 4.6], [2, 43, 3.4]]),
    face([[40, 1, 3], [44, 1, 4.6], [60, 1, 4.6], [78, 1, 3.4], [78, 43, 3.4], [60, 43, 4.6], [44, 43, 4.6], [40, 43, 3]]),
    ...Array.from({ length: 7 }, (_, k): Part => line([[6, 36 - k * 4, 4.6], [17, 36 - k * 4, 4.65]], { cls: "nf lo" })),
    ...Array.from({ length: 7 }, (_, k): Part => line([[21, 36 - k * 4, 4.65], [k === 6 ? 28 : 34, 36 - k * 4, 4.5]], { cls: "nf lo" })),
    line([[39, 24, 3.4], [37, 18, 3.6], [38, 6, 3.8], [36, -3, 1.6]], { cls: "nf hi" }),
    ...Array.from({ length: 6 }, (_, i): Part[] => { const z = 3.2 + i * 0.12, o = { u: i, pose: (v: number): Pose => ({ axis: "y", at: [40, 22, z], deg: -176 * v + i * 0.3 }) };
      return [
        face([[40, 2, z], [44, 2, z + 1.4], [60, 2, z + 1.4], [76, 2, z + 0.3], [76, 42, z + 0.3], [60, 42, z + 1.4], [44, 42, z + 1.4], [40, 42, z]], { ...o, hi: on }),
        ...(i === 5 ? Array.from({ length: 7 }, (_, k): Part => line([[46, 36 - k * 4, z + 1.45], [k === 6 ? 60 : 72, 36 - k * 4, z + 1.2]], { cls: "nf lo", ...o })) : []),
      ]; }).flat(),
  ],
});

/* Pedal bin: a steel pedal bin with a liner rim, rear hinge and ribbed pedal; its lid flips open as the pointer nears and the pedal presses down. */
export const bin = (): Spec => {
  const press = { pose: (v: number): Pose => ({ axis: "x", at: [16, 30, 3], deg: -14 * v }) };
  return {
    id: "bin", label: "A pedal bin whose lid flips open as the pointer nears, the pedal pressed down.",
    act: { k: "near", c: [16, 16, 30] },
    parts: [
      cyl([16, 16, 0], 14.4, 1.6, { n: 44 }), cyl([16, 16, 1.6], 15, 37.6, { n: 48 }), cyl([16, 16, 39.2], 15.3, 1.4, { n: 48 }),
      ...[-10, 10, 30, 50, 70, 90, 110].map((a): Part => { const t = (a * Math.PI) / 180; return line([[16 + 15.05 * Math.cos(t), 16 + 15.05 * Math.sin(t), 4], [16 + 15.05 * Math.cos(t), 16 + 15.05 * Math.sin(t), 37]], { cls: "nf lo" }); }),
      cyl([16, 16, 40.6], 14.2, 0.8, { n: 44, cls: "nf lo", hi: (v) => v > 0.3 }),
      box([10, 29.6, 1], [22, 32, 4], { r: 0.8 }),
      box([10, 30, 1.4], [22, 39, 3.4], { r: 1.2, ...press }), ...strokes("z", 3.4, 12, 32, 20, 37.6, 3, "a", press),
      box([13, -0.6, 38], [19, 1, 42], { r: 0.6 }),
      ...all([
        cyl([16, 16, 41.4], 15.6, 1.6, { n: 48 }), cyl([16, 16, 43], 14.4, 1.6, { n: 44 }),
        box([12, 30, 41], [20, 32.2, 43.4], { r: 0.8 }),
      ], { pose: hinge("x", [16, 0.5, 41.5], 100), hi: on }),
    ],
  };
};
