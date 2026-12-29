import { box, cyl, face, line, lift, slide, hinge, on, shell, mesh, type Spec, type V3, type Part, type Pose } from "../scene";
import { trace, panel, disc, strokes, screw, knob, arc, rod } from "./_kit";
import * as BH from "../meshes/birdhouse";
import * as SL from "../meshes/stools";
import * as CN from "../meshes/cones";
import * as PN from "../meshes/pins";
import * as MX from "../meshes/mixer";
import * as FC from "../meshes/faucet";

const all = (parts: Part[], o: Partial<Part>): Part[] => parts.map((p) => ({ ...p, ...o }) as Part);
const turnZ = (c: V3, k = 1) => (v: number): Pose => ({ axis: "z", at: c, deg: v * k });

/* Dumbbells: hex dumbbells with knurled handles in the cradles of an A-frame rack; the one under the pointer lifts off it. */
export const dumbbells = (): Spec => ({
  id: "dumbbells", label: "A rack of five dumbbells: the one under the pointer lifts off it.",
  act: { k: "pick", from: [0, 10, 20], to: [100, 10, 20], n: 5 },
  parts: [
    ...[0, 96].flatMap((x): Part[] => [
      box([x - 1, -2, 0], [x + 5, 22, 1.6], { r: 0.6 }),
      face([[x, 0, 1.6], [x + 4, 0, 1.6], [x + 4, 8, 17], [x, 8, 17]], { cls: "wire" }), face([[x, 20, 1.6], [x + 4, 20, 1.6], [x + 4, 12, 17], [x, 12, 17]], { cls: "wire" }),
      box([x, 7, 14], [x + 4, 13, 19], { r: 0.5 }),
    ]),
    box([0, 4, 16], [100, 16, 18], { r: 0.8 }),
    ...Array.from({ length: 5 }, (_, i): Part => trace("z", 18, [[10 + i * 19.5 - 6, 10], [10 + i * 19.5 + 6, 10]], { cls: "wire faint" })),
    ...Array.from({ length: 5 }, (_, i): Part[] => { const x = 10 + i * 19.5, r = 4 + i * 0.6, z = 18 + r, o = { u: i, pose: lift(14) };
      return [
        cyl([x, 2, z], r, 3.4, { axis: "y", n: 6, ...o, hi: on }), cyl([x, 14.6, z], r, 3.4, { axis: "y", n: 6, ...o, hi: on }),
        cyl([x, 5.4, z], 1.8, 1, { axis: "y", n: 12, ...o }), cyl([x, 13.6, z], 1.8, 1, { axis: "y", n: 12, ...o }),
        cyl([x, 6.4, z], 1.2, 7.2, { axis: "y", n: 10, ...o }),
        ...[7.6, 8.8, 10, 11.2, 12.4].map((y): Part => line(arc([x, y, z], 1.25, 0, 180, "xz", 6).map((p): V3 => [p[0], y, p[2]]), { cls: "wire faint", ...o })),
        disc("y", 18, x, z, r * 0.5, { cls: "wire faint", n: 6, ...o }),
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
      cyl([52, 12, 13], 2, 14, { axis: "x", n: 16 }), cyl([66, 12, 13], 3, 3, { axis: "x", n: 20 }),
      // the tommy-bar runs through a hole in the hub: drawn above and below it, never across its face
      cyl([67.5, 12, 1], 0.8, 9, { n: 10 }), cyl([67.5, 12, 16], 0.8, 9, { n: 10 }),
      cyl([67.5, 12, 0], 1.4, 1.4, { n: 12 }), cyl([67.5, 12, 24.6], 1.4, 1.4, { n: 12 }),
      disc("x", 69.05, 12, 13, 0.85, { cls: "wire faint", n: 10 }),
    ], { pose: slide(-6, 0), hi: on }),
  ],
});

/* Birdhouse: a weatherboarded birdhouse with a ridged roof on a braced post; a bird on the ridge hops down to the perch as the pointer nears. */
export const birdhouse = (): Spec => {
  // the bird's path: from the ridge, up a little and over, down on to the perch in front of the hole
  const hop = (v: number): Pose => ({ t: [0, 18 * v, -30.2 * v + 9 * Math.sin(Math.PI * v)] });
  const b = { pose: hop, u: 0 };
  return {
    id: "birdhouse", label: "A birdhouse on a post: a bird hops down from the roof to the perch as the pointer nears.",
    act: { k: "near", c: [15, 30, 50] },
    parts: [
      box([10, 10, -1], [20, 20, 0.5], { r: 0.6 }), box([12, 12, 0], [18, 18, 36], { r: 1 }),
      line([[18.1, 14, 26], [26, 14, 36]], { cls: "wire" }), line([[14, 18.1, 26], [14, 26, 36]], { cls: "wire" }),
      box([0, 2, 36], [30, 28, 62], { r: 0.6 }),
      face([[0, 28, 62], [30, 28, 62], [15, 28, 72]]),
      ...[40, 44, 48, 56, 60].map((z): Part => trace("y", 28, [[0.5, z], [29.5, z]], { cls: "wire faint" })),
      ...[40, 44, 48, 52, 56, 60].map((z): Part => trace("x", 30, [[2.5, z], [27.5, z]], { cls: "wire faint" })),
      face([[-3, -1, 60], [-3, 31, 60], [15, 31, 74], [15, -1, 74]]), face([[33, -1, 60], [33, 31, 60], [15, 31, 74], [15, -1, 74]]),
      ...[0.25, 0.5, 0.75].map((t): Part => line([[33 - 18 * t, -1, 60 + 14 * t], [33 - 18 * t, 31, 60 + 14 * t]], { cls: "wire faint" })),
      ...[3, 9, 15, 21, 27].map((y, k): Part => { const a = k % 2 ? 0.25 : 0.5; return line([[33 - 18 * a, y, 60 + 14 * a], [33 - 18 * (a + 0.25), y, 60 + 14 * (a + 0.25)]], { cls: "wire faint" }); }),
      box([14, -1, 73.4], [16, 31, 75], { r: 0.4 }),
      cyl([15, 28, 52], 4.6, 0.4, { axis: "y", n: 24 }), disc("y", 28.4, 15, 52, 3.8, { cls: "wire faint", n: 20 }),
      cyl([15, 28, 44], 0.8, 7, { axis: "y", n: 10 }),
      mesh(BH.bird, { at: [15, 12.4, 75.8], crease: 70, hi: on, bias: 40, ...b }),
      ...[-0.8, 0.8].map((dx): Part => line([[15 + dx, 15.6, 76.4], [15 + dx * 1.2, 16.2, 75], [15 + dx * 1.2, 17.2, 75]], { cls: "wire", bias: 41, ...b })),
      disc("x", 16.6, 18.95, 81.6, 0.32, { cls: "wire bright", n: 8, bias: 42, ...b }),
    ],
  };
};

/* Beehive: a hive on its stand with two brood boxes and hand-holds, the roof set aside; the frame under the pointer lifts out with its comb. */
export const hive = (): Spec => {
  // honeycomb on a frame's face: each row of pointy-topped cells as one line, run along the tops and down each shared wall, then the last row's bottoms
  const R = 1.75, W = Math.sqrt(3) * R, rows = 6, cols = 8;
  const comb = (x: number): V3[][] => {
    const out: V3[][] = [];
    const c = (i: number, j: number): [number, number] => [5.2 + i * W + (j % 2 ? W / 2 : 0), 11.6 + j * 1.5 * R];
    const vtx = (i: number, j: number, k: number): V3 => { const [y, z] = c(i, j), a = ((30 + 60 * k) * Math.PI) / 180; return [x, y + R * Math.cos(a), z + R * Math.sin(a)]; };
    for (let j = 0; j < rows; j++) {
      const row: V3[] = [vtx(0, j, 4), vtx(0, j, 3)];
      for (let i = 0; i < cols; i++) row.push(vtx(i, j, 2), vtx(i, j, 1), vtx(i, j, 0), vtx(i, j, 5), vtx(i, j, 0));
      out.push(row);
    }
    const bot: V3[] = [];
    for (let i = 0; i < cols; i++) bot.push(vtx(i, 0, 3), vtx(i, 0, 4), vtx(i, 0, 5));
    out.push(bot);
    return out;
  };
  return {
    id: "hive", label: "An open beehive: the frame under the pointer lifts out with its comb.",
    act: { k: "pick", from: [6, 18, 40], to: [60, 18, 40], n: 7 },
    parts: [
      ...[[-2, -2], [64, -2], [-2, 34], [64, 34]].map(([x, y]): Part => box([x, y, -8], [x + 4, y + 4, 0], { r: 0.4 })),
      box([-4, -4, 0], [70, 40, 3], { r: 0.6 }), face([[20, -4, 3], [46, -4, 3], [46, -10, 0], [20, -10, 0]]),
      box([0, 0, 3], [66, 36, 4], { r: 0.4 }),
      ...shell([0, 0, 4], [66, 36, 18], 1.6, ["z+"]), ...shell([0, 0, 18.2], [66, 36, 32], 1.6, ["z+"]),
      ...[11, 25].map((z): Part => panel("y", 36, 27, z - 1.2, 39, z + 1.2, { r: 1.2, cls: "wire faint" })),
      ...[11, 25].map((z): Part => panel("x", 66, 13, z - 1.2, 23, z + 1.2, { r: 1.2, cls: "wire faint" })),
      box([72, 2, 0], [106, 40, 4], { r: 0.6 }), box([74, 4, 4], [104, 38, 5], { r: 0.4 }),
      ...Array.from({ length: 7 }, (_, i): Part[] => { const x = 7 + i * 8.4, o = { u: i, pose: lift(18) };
        return [
          box([x - 0.9, 2, 8], [x + 0.9, 34, 31], { r: 0.3, ...o, hi: on }), box([x - 1.2, -1, 30], [x + 1.2, 37, 32], { r: 0.3, ...o }),
          ...comb(x + 0.95).map((pts): Part => line(pts, { cls: "wire faint", ...o })),
        ]; }).flat(),
    ],
  };
};

/* Well: a brick well with a shingled roof and a winding handle; its handle turns and its bucket winds up out of it as the pointer nears. */
export const well = (): Spec => {
  const crank = (v: number): Pose => ({ axis: "x", at: [0, 20, 46], deg: -540 * v });
  const mouth: V3[] = [...arc([20, 20, 18], 15, -45, 135, "xy", 24), ...[[-1, 18], [-1, 110], [1, 110], [1, 18]].map(([d, z]): V3 => [20 + d * 60, 20 - d * 60, z])]; // seen above the front of the rim
  return {
    id: "well", label: "A stone well whose handle turns and whose bucket winds up out of it as the pointer nears.",
    act: { k: "near", c: [20, 20, 30] },
    parts: [
      cyl([20, 20, 0], 18, 16, { n: 48 }), cyl([20, 20, 16], 19, 2, { n: 48 }),
      disc("z", 18, 20, 20, 15, { n: 40, paint: "#1f262d" }),
      // the rope pays in on the drum as the bucket comes up: its top end stays at the drum
      line([[20, 20, 69.5], [20, 20, 16.6]], { cls: "wire", on: true, clip: mouth, pose: (v) => ({ t: [0, 0, 26 * v], zhi: 43.5 }) }),
      ...all([
        cyl([20, 20, 2], 5, 1, { n: 20 }), cyl([20, 20, 3], 5.6, 7, { n: 22, hi: on }), cyl([20, 20, 10], 6, 0.8, { n: 22 }),
        ...[4.8, 8].map((z): Part => line(arc([20, 20, z], 5.75, -45, 135, "xy", 12), { cls: "wire faint" })),
        line([[14, 20, 10.4], ...arc([20, 20, 10.4], 6, 180, 0, "xz", 10).slice(1, -1), [26, 20, 10.4]], { cls: "wire" }),
      ], { on: true, clip: mouth, pose: lift(26) }),
      ...[4, 8, 12].map((z): Part => line(arc([20, 20, z], 18.05, -45, 135, "xy", 18), { cls: "wire faint" })),
      ...[0, 1, 2, 3].flatMap((k): Part[] => Array.from({ length: 5 }, (_, j): Part => { const a = ((-40 + j * 40 + (k % 2) * 20) * Math.PI) / 180;
        return line([[20 + 18.05 * Math.cos(a), 20 + 18.05 * Math.sin(a), k * 4], [20 + 18.05 * Math.cos(a), 20 + 18.05 * Math.sin(a), k * 4 + 4]], { cls: "wire faint" }); })),
      box([1, 18, 18], [4, 22, 56], { r: 0.6 }), box([36, 18, 18], [39, 22, 56], { r: 0.6 }),
      face([[-3, 4, 52], [43, 4, 52], [43, 20, 64], [-3, 20, 64]]), face([[-3, 36, 52], [43, 36, 52], [43, 20, 64], [-3, 20, 64]]),
      ...[0.33, 0.66].map((t): Part => line([[-3, 36 - 16 * t, 52 + 12 * t], [43, 36 - 16 * t, 52 + 12 * t]], { cls: "wire faint" })),
      ...[3, 11, 19, 27, 35].map((x, k): Part => { const a = k % 2 ? 0 : 0.33; return line([[x, 36 - 16 * a, 52 + 12 * a], [x, 36 - 16 * (a + 0.33), 52 + 12 * (a + 0.33)]], { cls: "wire faint" }); }),
      box([-3, 19, 63.4], [43, 21, 65], { r: 0.4 }),
      cyl([4, 20, 46], 2.5, 32, { axis: "x", n: 20 }),
      ...[16.6, 18.2, 19.8, 21.4].map((x): Part => line(arc([x, 20, 46], 2.6, -60, 120, "yz", 10), { cls: "wire faint" })),
      cyl([39, 20, 46], 1, 3, { axis: "x", n: 10, pose: crank }),
      box([41.4, 19, 38], [42.6, 21, 47], { r: 0.4, pose: crank, hi: on }), cyl([42.6, 20, 38.8], 0.9, 6, { axis: "x", n: 12, pose: crank, hi: on }),
    ],
  };
};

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
      line([[3.6, 10, 84], [3.6, 10, 18]], { cls: "wire faint" }),
      face([...Array.from({ length: 9 }, (_, i) => F(3 + i * 4, 40)), ...Array.from({ length: 9 }, (_, i) => F(35 - i * 4, 22))], { ...o, hi: on }),
      ...[1, 2, 3, 4, 5].map((k): Part => line(Array.from({ length: 9 }, (_, i): V3 => { const x = (k < 3 ? 17 : 3) + i * ((k < 3 ? 18 : 32) / 8), p = F(x, 40 - k * 3); return [p[0], 10.1, p[2]]; }), { cls: "wire faint", ...o })),
      line([[3, 10.1, 31], [17, 10.1, F(17, 31)[2]], [17, 10.1, F(17, 40)[2]]], { cls: "wire", ...o }),
      ...[[6, 37], [10, 37], [14, 37], [8, 34], [12, 34]].map(([x, z]): Part => disc("y", 10.15, x, F(x, z)[2], 0.5, { cls: "wire faint", n: 5, ...o })),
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
      ...[6, 12, 18].map((z): Part => trace("y", 32, [[1, z], [51, z]], { cls: "wire faint" })), ...[6, 12, 18].map((z): Part => trace("x", 52, [[1, z], [31, z]], { cls: "wire faint" })),
      ...[4, 45].flatMap((x): Part[] => [box([x, 31.6, 0], [x + 3, 32.6, 22], { r: 0.3 }), ...[3, 11, 19].flatMap((z): Part[] => screw("y", 32.6, x + 1.5, z, 0.4))]),
      ...[2, 27].map((y): Part => box([51.6, y, 0], [52.6, y + 3, 22], { r: 0.3 })),
      box([52.6, 13, 13], [53.4, 19, 14], { r: 0.3 }), line([[53.6, 13.5, 13.5], [55, 14.5, 9], [55, 17.5, 9], [53.6, 18.5, 13.5]], { cls: "wire" }),
      box([2.5, 2.5, 0], [49.5, 29.5, 19], { r: 0.4 }),
      ...[[8, 7, 19], [15, 6, 19], [22, 7, 19], [30, 6, 19], [37, 7, 19], [44, 7, 19], [7, 14, 19], [43, 14, 19], [8, 22, 19], [14, 26, 19], [21, 25, 19], [31, 26, 19], [38, 25, 19], [44, 22, 19], [14, 12, 20.2], [21, 11, 20.2], [29, 11, 20.2], [37, 12, 20.2], [13, 19, 20.2], [38, 19, 20.2], [19, 21, 20.2], [33, 21, 20.2], [20, 15, 21.4], [27, 14, 21.4], [33, 16, 21.4], [23, 23, 21.4], [30, 24, 21.4]].map(([x, y, z]): Part => cyl([x, y, z], 2.6, 1.1, { n: 16 })),
      face([[26, 18, 24.4], [29, 20, 26], [27, 22, 28], [24, 20, 26]], { cls: "wire bright" }),
      box([22, 31.5, 15], [30, 33.5, 23], { r: 0.6 }), disc("y", 33.5, 26, 18, 1, { cls: "wire faint", n: 8 }),
      ...all([
        ...[0, 52].map((x): Part => face(arc([x, 16, 22], 16, 0, 180, "yz", 16).map((p): V3 => [x, p[1], p[2]]))),
        ...Array.from({ length: 6 }, (_, k): Part => { const a0 = (k * 30 * Math.PI) / 180, a1 = ((k + 1) * 30 * Math.PI) / 180;
          return face([[0, 16 + 16 * Math.cos(a0), 22 + 16 * Math.sin(a0)], [52, 16 + 16 * Math.cos(a0), 22 + 16 * Math.sin(a0)], [52, 16 + 16 * Math.cos(a1), 22 + 16 * Math.sin(a1)], [0, 16 + 16 * Math.cos(a1), 22 + 16 * Math.sin(a1)]]); }),
        ...[5.5, 46.5].map((x): Part => line(arc([x, 16, 22], 16.2, 0, 180, "yz", 16).map((p): V3 => [x, p[1], p[2]]), { cls: "wire" })),
        ...[12, 19, 26, 33, 40].map((x): Part => line(arc([x, 16, 22], 16.05, 0, 90, "yz", 8).map((p): V3 => [x, p[1], p[2]]), { cls: "wire faint" })),
        box([23, 31.6, 20], [29, 33, 25], { r: 0.4 }),
      ], { ...L, hi: on }),
    ],
  };
};

/* Laundry: a shirt, towels and a dress pegged to a line between two T-posts; the piece under the pointer billows out in the wind. */
export const laundry = (): Spec => {
  const N = 6; // each piece is cut in bands across, chained one below the next, so it bends like cloth
  const wave = (x0: number, x1: number, z: number, ph: number, n = 7): V3[] =>
    Array.from({ length: n + 1 }, (_, k): V3 => [x1 - ((x1 - x0) * k) / n, 10, z + (k && k < n ? 0.55 * Math.sin(ph + k * 2.1) : 0)]);
  const shirt = (x: number, w: number, d: number, ph: number): V3[] => [[x + 3, 10, 52], [x + w - 3, 10, 52], [x + w + 3, 10, 47.4], [x + w + 1.4, 10, 43], [x + w - 1.4, 10, 45], ...wave(x + 1.4, x + w - 1.4, 52 - d, ph), [x + 1.4, 10, 45], [x - 1.4, 10, 43], [x - 3, 10, 47.4]];
  const dress = (x: number, w: number, d: number, ph: number): V3[] => [[x + 3, 10, 52], [x + w - 3, 10, 52], [x + w - 2, 10, 42], ...wave(x - 2, x + w + 2, 52 - d, ph, 9), [x + 2, 10, 42]];
  const towel = (x: number, w: number, d: number, ph: number): V3[] => [[x, 10, 52], [x + w, 10, 52], ...wave(x, x + w, 52 - d, ph)];
  const clipZ = (poly: V3[], lo: number, hi: number): V3[] => {
    const cut = (P: V3[], keep: (q: V3) => boolean, h: number): V3[] => {
      const out: V3[] = [];
      P.forEach((a, i) => { const b = P[(i + 1) % P.length], ia = keep(a), ib = keep(b); if (ia) out.push(a); if (ia !== ib) { const t = (h - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1], h]); } });
      return out;
    };
    return cut(cut(poly, (q) => q[2] >= lo, lo), (q) => q[2] <= hi, hi);
  };
  const cutLine = (pts: V3[], lo: number, hi: number): V3[][] => {
    const out: V3[][] = []; let cur: V3[] = [];
    const at = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], dz = b[2] - a[2];
      let t0 = 0, t1 = 1;
      if (Math.abs(dz) < 1e-9) { if (a[2] < lo || a[2] > hi) t0 = 2; } else { const ta = (lo - a[2]) / dz, tb = (hi - a[2]) / dz; t0 = Math.max(0, Math.min(ta, tb)); t1 = Math.min(1, Math.max(ta, tb)); }
      if (t0 >= t1) { if (cur.length > 1) out.push(cur); cur = []; continue; }
      if (!cur.length || t0 > 1e-9) { if (cur.length > 1) out.push(cur); cur = [at(a, b, t0)]; }
      cur.push(at(a, b, t1));
      if (t1 < 1 - 1e-9) { out.push(cur); cur = []; }
    }
    if (cur.length > 1) out.push(cur);
    return out;
  };
  const circ = (x: number, z: number, r: number): V3[] => Array.from({ length: 9 }, (_, k): V3 => [x + r * Math.cos((k * Math.PI) / 4), 10.05, z + r * Math.sin((k * Math.PI) / 4)]);
  return {
    id: "laundry", label: "Washing on a line: the piece under the pointer billows out in the wind.",
    act: { k: "pick", from: [0, 10, 40], to: [100, 10, 40], n: 5 },
    parts: [
      ...[-2, 102].flatMap((x): Part[] => [box([x - 2, 8, 0], [x + 2, 12, 56], { r: 0.5 }), box([x - 2, 2, 54], [x + 2, 18, 57], { r: 0.5, paint: "#8a5f3a" }), box([x - 3, 7, -0.6], [x + 3, 13, 0.6], { r: 0.4, paint: "#9aa0a6" })]),
      ...[4, 16].map((y): Part => line(Array.from({ length: 11 }, (_, i): V3 => [-2 + i * 10.4, y, 55 - 2.4 * Math.sin((Math.PI * i) / 10)]), { cls: "wire faint" })),
      line([[-2, 10, 52], [102, 10, 52]]),
      ...Array.from({ length: 5 }, (_, i): Part[] => {
        const x = 8 + i * 19, w = 14, d = i === 2 ? 32 : i === 0 || i === 3 ? 26 : 22, ph = i * 1.9;
        const shape = i === 0 || i === 3 ? shirt(x, w, d, ph) : i === 2 ? dress(x, w, d, ph) : towel(x, w, d, ph);
        const zb = Math.min(...shape.map((q) => q[2])) - 0.01, h = (52 - zb) / N;
        // band k turns about its own top edge, and is carried to where the band above it ends
        const ang = (k: number, v: number) => -v * (6 + 9 * k) + 3 * Math.sin(1.7 * k + ph) * (1 - 0.6 * v);
        const pose = (k: number) => (v: number): Pose => {
          let y = 10, z = 52;
          for (let j = 0; j < k; j++) { const a = (ang(j, v) * Math.PI) / 180; y += h * Math.sin(a); z -= h * Math.cos(a); }
          return { axis: "x", at: [x, 10, 52 - k * h], deg: ang(k, v), t: [0, y - 10, z - (52 - k * h)] };
        };
        const details: V3[][] = [
          [[x + w * 0.32, 10.05, 50.5], [x + w * 0.28, 10.05, zb + 2.5]], [[x + w * 0.7, 10.05, 50.5], [x + w * 0.74, 10.05, zb + 3]],
          ...(i === 1 || i === 4 ? [[[x + 0.5, 10.05, 34], [x + w - 0.5, 10.05, 34]], [[x + 0.5, 10.05, 35.4], [x + w - 0.5, 10.05, 35.4]]] as V3[][] : []),
          ...(i === 0 || i === 3 ? [[[x + w / 2, 10.05, 49], [x + w / 2, 10.05, zb + 1]], [[x + 4, 10.05, 52], [x + w / 2, 10.05, 48.4], [x + w - 4, 10.05, 52]], ...[46, 40, 34].map((z) => circ(x + w / 2 + 1, z, 0.4))] as V3[][] : []),
        ];
        return [
          ...Array.from({ length: N }, (_, k): Part[] => {
            const lo = 52 - (k + 1) * h, hi = 52 - k * h, o = { u: i, pose: pose(k) };
            // a band is filled without an outline, and only the cloth's own edges are drawn, so the cuts between bands never show
            return [face(clipZ(shape, lo, hi), { ...o, cls: "flat", bias: -0.5 }), ...cutLine([...shape, shape[0]], lo, hi).map((pts): Part => line(pts, { cls: "wire", ...o, hi: on })), ...details.flatMap((pts) => cutLine(pts, lo, hi)).map((pts): Part => line(pts, { cls: "wire faint", ...o }))];
          }).flat(),
          ...[x + 1.5, x + w - 1.5].map((px): Part => box([px - 0.5, 9.2, 50.6], [px + 0.5, 10.8, 54.6], { r: 0.2, u: i, pose: pose(0) })),
        ];
      }).flat(),
    ],
  };
};

/* Stools: four bar stools with padded seats, footrings and swivel screws round a pedestal bar table; the ones near the pointer spin up on their screws. */
const stoolAt: V3[] = [[57, 34, 0], [11, 34, 0], [34, 57, 0], [34, 11, 0]];
export const stools = (): Spec => ({
  id: "stools", label: "Four bar stools round a bar table: the ones near the pointer spin up on their screws.",
  act: { k: "field", at: stoolAt, R: 42 },
  parts: [
    mesh(SL.table, { at: [34, 34, 0], crease: 40 }),
    ...stoolAt.flatMap((c, i): Part[] => { const o = { u: i, pose: (v: number): Pose => ({ axis: "z", at: c, deg: 200 * v, t: [0, 0, 12 * v], zlo: 15 }) };
      return [
        mesh(SL.base, { at: c, crease: 40 }),
        mesh(SL.seat, { at: [c[0], c[1], 15], crease: 40, ...o, hi: on }),
        line([[c[0] - 4.4, c[1] + 1.8, 20.95], [c[0] + 4.4, c[1] - 1.8, 20.95]], { cls: "wire faint", ...o }),
      ]; }),
  ],
});

/* Traffic cones: weighted cones with reflective collars on square bases; the ones near the pointer hop up and light. */
const coneAt: V3[] = [[8, 8, 0], [30, 12, 0], [52, 8, 0], [18, 30, 0], [42, 32, 0]];
export const cones = (): Spec => ({
  id: "cones", label: "A cluster of traffic cones: the ones near the pointer hop up and light.",
  act: { k: "field", at: coneAt, R: 36 },
  parts: coneAt.flatMap((c, i): Part[] => { const o = { u: i, pose: lift(10) };
    return [
      box([c[0] - 7.5, c[1] - 7.5, 0], [c[0] + 7.5, c[1] + 7.5, 1.6], { r: 2, ...o, hi: on }), box([c[0] - 6.5, c[1] - 6.5, 1.6], [c[0] + 6.5, c[1] + 6.5, 2.4], { r: 1.6, ...o, hi: on }),
      mesh(CN.cone, { at: [c[0], c[1], 2.4], crease: 50, ...o, hi: on }),
      // the collars' edges, round the near side
      ...[[11.4, 3.9], [14, 3.38], [17.4, 2.7], [20, 2.18]].map(([z, r]): Part => line(arc([c[0], c[1], 2.4 + z], r, -48, 138, "xy", 14), { cls: "wire", ...o, bias: 1 })),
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
      face([[-16, 2, 0], [48, 2, 0], [48, 42, 0], [-16, 42, 0]], { cls: "wire faint" }),
      ...[6, 14, 22, 30, 38].map((y): Part => line([[-16, y, 0], [48, y, 0]], { cls: "wire faint" })),
      ...[14, 22, 30].map((y): Part => face([[-3, y, 0.05], [-2, y - 1, 0.05], [-1, y, 0.05], [-2, y + 1, 0.05]], { cls: "wire" })),
      ...pinAt.flatMap((c, i): Part[] => { const o = { u: i, pose: (v: number): Pose => ({ axis: "y", at: [c[0] + 3, c[1], 0], deg: 80 * v }) };
        return [
          mesh(PN.pin, { at: c, crease: 60, ...o, hi: on }),
          ...[11.6, 12.5].map((z): Part => line(arc([c[0], c[1], z], z < 12 ? 1.56 : 1.5, -45, 135, "xy", 12), { cls: "wire", ...o, bias: 1 })),
        ]; }),
      mesh(PN.ball, { at: [-11, 22, 4.4], crease: 80, ...roll }),
      ...[[-12.5, 23.4], [-10.2, 24.2], [-11.4, 21.4]].map(([x, y]): Part => disc("z", 8.75, x, y, 0.7, { cls: "wire", n: 10, bias: 1, ...roll })),
    ],
  };
};

/* Block tower: a stacking tower of grained wooden blocks laid crosswise; the middle block at the pointer's height slides half out. */
export const tower = (): Spec => ({
  id: "tower", label: "A tower of wooden blocks: the middle block at the pointer's height slides half out.",
  act: { k: "pick", from: [12, 36, 3], to: [12, 36, 57], n: 9 },
  parts: [
    face([[-8, -8, 0], [34, -8, 0], [34, 34, 0], [-8, 34, 0]], { cls: "wire faint" }),
    ...Array.from({ length: 9 }, (_, l): Part[] => { const z = l * 6;
      // a middle block slides out along its own length, between the two blocks beside it
      return [0, 1, 2].flatMap((k): Part[] => { const mid = k === 1, o = mid ? { u: l, pose: (l % 2 ? slide(14, 0) : slide(0, 14)) } : {}, h = mid ? { hi: on } : {};
        const j = ((l * 3 + k * 5) % 3) * 0.15;
        return l % 2
          ? [box([j, k * 8, z], [24 + j, k * 8 + 7.6, z + 5.8], { r: 0.5, ...o, ...h }),
            line([[2 + j, k * 8 + 7.65, z + 2], [22 + j, k * 8 + 7.65, z + 2.6]], { cls: "wire faint", ...o }), line([[5 + j, k * 8 + 7.65, z + 4], [19 + j, k * 8 + 7.65, z + 4.2]], { cls: "wire faint", ...o })]
          : [box([k * 8, j, z], [k * 8 + 7.6, 24 + j, z + 5.8], { r: 0.5, ...o, ...h }),
            line([[k * 8 + 7.65, 2 + j, z + 2.4], [k * 8 + 7.65, 22 + j, z + 1.8]], { cls: "wire faint", ...o })];
      }); }).flat(),
  ],
});

/* Radio: a valve radio with a speaker grille, a glass dial with station marks, push keys and knobs; its tuning needle slides toward the pointer's side. */
export const radio = (): Spec => ({
  id: "radio", label: "An old radio whose tuning needle slides toward the side the pointer is on.",
  act: { k: "side", c: [30, 16, 20] },
  parts: [
    ...[[3, 3], [57, 3], [3, 13], [57, 13]].map(([x, y]): Part => cyl([x, y, -1.6], 1.4, 1.6, { n: 10 })),
    box([0, 0, 0], [60, 16, 34], { r: 4 }), trace("y", 16, [[2, 31], [58, 31]], { cls: "wire faint" }),
    box([18, 6, 34], [42, 10, 36], { r: 1.4 }),
    panel("y", 16, 4, 6, 28, 28, { r: 3 }),
    ...Array.from({ length: 9 }, (_, i): Part => trace("y", 16, [[6, 8 + i * 2.4], [26, 8 + i * 2.4]], { cls: "wire faint" })),
    panel("y", 16, 31, 17, 56, 29, { r: 1.6 }), panel("y", 16.1, 32.4, 18.4, 54.6, 27.6, { r: 1, cls: "wire faint" }),
    ...Array.from({ length: 11 }, (_, i): Part => trace("y", 16.15, [[34 + i * 2, 26.4], [34 + i * 2, i % 5 === 0 ? 24.2 : 25.2]], { cls: "wire faint" })),
    ...[0, 1, 2].map((k): Part => trace("y", 16.15, [[35 + k * 7, 21], [38 + k * 7, 21]], { cls: "wire faint" })),
    line([[43.5, 16.3, 19], [43.5, 16.3, 27.4]], { cls: "wire bright", pose: (v) => ({ t: [9.5 * v, 0, 0] }) }),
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
    panel("z", 32, 9, 13.4, 31, 16.6, { r: 1.2 }), panel("z", 32, 10, 14.4, 30, 15.6, { r: 0.6, cls: "wire faint" }),
    panel("y", 30, 6, 10, 18, 20, { r: 0.6 }), ...[13, 15.5, 18].map((z, k): Part => trace("y", 30, [[8, z], [k ? 15 : 16, z]], { cls: "wire faint" })),
    box([26, 30, 22], [32, 31, 30], { r: 0.4 }), cyl([29, 31, 24], 1.2, 1, { axis: "y", n: 10 }),
    box([26.6, 31, 15], [31.4, 33, 19.6], { r: 1 }), line(arc([29, 32, 19.6], 1.6, 180, 0, "xz", 8).map((p): V3 => [p[0], 32, p[2]]), { cls: "wire" }),
    ...[2.5, 37.5].map((x): Part => box([x - 1.6, 9, 31.4], [x + 1.6, 13, 32.4], { r: 0.4 })),
    // the vote is drawn only above the lid: what has gone through the slot is inside the box
    ...all([
      face([[13, 15, 36], [27, 15, 36], [27, 15, 52], [13, 15, 52]]),
      line([[13, 15.1, 44], [27, 15.1, 44]], { cls: "wire faint" }),
      face([[16, 15.15, 47], [19, 15.15, 47], [19, 15.15, 50], [16, 15.15, 50]], { cls: "wire faint" }), line([[16.4, 15.2, 48.6], [17.4, 15.2, 47.6], [18.8, 15.2, 49.6]], { cls: "wire" }),
    ], { pose: (v) => ({ t: [0, 0, -21 * v], zlo: 32.2 }), hi: (v) => v > 0.5 && v < 0.97 }),
  ],
});

/* Projector: a slide projector with a lens barrel, vents and a slide carrier aimed at a tripod screen; it throws a beam and a picture on to the screen. */
export const projector = (): Spec => {
  const lit = { hi: (v: number) => v > 0.5 };
  const L: V3 = [13, 42.4, 6], C: V3[] = [[-9, 1.7, 20], [37, 1.7, 20], [37, 1.7, 49], [-9, 1.7, 49]];
  return {
    id: "projector", label: "A projector that throws a beam and a picture on to the screen as the pointer nears.",
    act: { k: "near", c: [20, 60, 14] },
    parts: [
      box([0, 50, 0], [26, 70, 12], { r: 2 }), box([2, 52, 12], [24, 68, 15], { r: 1.6 }),
      ...strokes("x", 26, 54, 3, 66, 10, 6, "a"), ...strokes("z", 15, 6, 56, 20, 64, 5),
      box([-6, 57, 4], [0, 63, 10], { r: 0.8 }), box([-10, 58, 6], [-6, 62, 8], { r: 0.4 }),
      cyl([13, 48.6, 6], 4.6, 1.4, { axis: "y", n: 24 }), cyl([13, 44.6, 6], 3.8, 4, { axis: "y", n: 22 }), cyl([13, 42.6, 6], 4.2, 2, { axis: "y", n: 22 }),
      disc("y", 42.6, 13, 6, 2.8, { cls: "wire faint", n: 16, ...lit }),
      disc("y", 42.55, 13, 6, 2.7, { cls: "glow", n: 16, ...lit }),
      knob("x", 26, 60, 6, 1.6, 1.4, { n: 12 }),
      ...[[2, 52], [24, 52], [2, 68], [24, 68]].map(([x, y]): Part => cyl([x, y, -1], 1.2, 1, { n: 10 })),
      ...([[-13, -8], [41, -8], [14, 8]] as const).map(([x, y]): Part => rod([14, 0, 14], [x, y, 0], 0.7, "#3a3d42")),
      box([13, -1, 14], [15, 1, 56], { r: 0.5 }), box([-14, -1.5, 52], [42, 1.5, 54], { r: 0.8 }), box([-14, -1.5, 15], [42, 1.5, 17], { r: 0.8 }),
      face([[-12, 1.5, 17], [40, 1.5, 17], [40, 1.5, 52], [-12, 1.5, 52]]),
      // the beam: four faint planes from the lens to the picture's corners, seen only while it is on; and the lit picture
      ...[0, 1, 2, 3].map((k): Part => face([L, C[k], C[(k + 1) % 4]], { cls: "glow lit-only beam", ...lit })),
      ...[0, 1, 2, 3].map((k): Part => line([L, C[k]], { cls: "wire faint lit-only", ...lit })),
      face(C.map((q): V3 => [q[0], 1.6, q[2]]), { cls: "glow lit-only", ...lit }),
      face(C.map((q): V3 => [q[0], 1.6, q[2]]), { cls: "wire faint" }),
      line([[-8, 1.65, 22], [4, 1.65, 36], [11, 1.65, 29], [22, 1.65, 42], [36, 1.65, 26]], { cls: "wire lit-only", ...lit }),
      disc("y", 1.65, 28, 43, 2.6, { cls: "wire lit-only", n: 14, ...lit }),
    ],
  };
};

/* Stand mixer: a tilt-head mixer with a bowl on its clamp plate, a speed lever and a beater; its head tilts back from the bowl as the pointer nears. */
// what of the beater is down in the bowl is hidden by it: drawn only above the rim
const tiltBack = (v: number): Pose => ({ axis: "x", at: [0, 6, 46], deg: 55 * v, zlo: 24.3 });
export const mixer = (): Spec => ({
  id: "mixer", label: "A stand mixer whose head tilts back from the bowl as the pointer nears.",
  act: { k: "near", c: [16, 26, 30] },
  parts: [
    mesh(MX.base, { crease: 45 }),
    mesh(MX.column, { crease: 45 }), cyl([6, 6, 45], 2, 20, { axis: "x", n: 16 }),
    box([26, 5, 30], [27, 7, 36], { r: 0.4 }), box([26, 6, 35], [30, 7, 36], { r: 0.3 }),
    cyl([16, 28, 6], 9, 1.4, { n: 36 }),
    mesh(MX.bowl, { at: [16, 28, 7.4], crease: 50 }),
    ...all([
      mesh(MX.head, { at: [16, 0, 49], crease: 40 }),
      line(arc([16, 30, 49], 7.25, -30, 160, "xz", 16).map((q): V3 => [q[0], 30, q[2]]), { cls: "wire faint" }),
      cyl([16, 43, 49], 2.8, 1.4, { axis: "y", n: 20 }), disc("y", 44.4, 16, 49, 1.8, { cls: "wire faint", n: 14 }),
      cyl([16, 28, 38], 2.6, 4, { n: 16 }), cyl([16, 28, 26], 0.9, 12, { n: 10 }),
      mesh(MX.beater, { at: [16, 28, 26], crease: 50 }),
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
      disc("z", 1.7, 25, 20, 3, { n: 20 }), disc("z", 1.7, 25, 20, 1.8, { cls: "wire faint", n: 14 }),
      box([-6, -6, 16], [56, 4, 18], { r: 1 }), box([-6, 32, 16], [56, 42, 18], { r: 1 }), box([-6, 4, 16], [0, 32, 18], { r: 0.4 }), box([50, 4, 16], [56, 32, 18], { r: 0.4 }),
      mesh(FC.body, { at: [25, 1, 18], crease: 40 }),
      mesh(FC.spout, { at: [25, 1, 37.6], crease: 50 }),
      mesh(FC.lever, { at: [25.8, 1, 31], crease: 50, bias: 2, pose: (v) => ({ axis: "z", at: [25, 1, 0], deg: 50 * v }), hi: on }),
      ...[-0.45, 0, 0.45].map((d): Part => line([[25 + d, 17, 38.1], [25 + d * 1.5, 17, 1.75]], { cls: "wire lit-only", ...run })),
      line(arc([25, 20, 1.75], 2.6, 0, 360, "xy", 20).map((q): V3 => [q[0], q[1] - 3, q[2]]), { cls: "wire lit-only", ...run }),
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
      face([[-7, -6, 0], [91, -6, 0], [91, 26, 0], [-7, 26, 0]], { cls: "wire faint" }),
      ...Array.from({ length: 10 }, (_, i): Part => { const x = -6 + ((i * 37) % 96), y = -2 + ((i * 13) % 26); return line([[x, y, 0], [x + 0.6, y, 1.6]], { cls: "wire faint" }); }),
      ...[-2, 82].flatMap((x): Part[] => [box([x - 2, 8, 0], [x + 2, 12, 54], { r: 0.6 }), cyl([x, 10, 54], 2.4, 1.4, { n: 14 })]),
      ...all([
        ...[0, 80].flatMap((x): Part[] => { const sx = x + (x ? -12 : 12);
          return [
            ...[4, 8, 12, 16].map((y): Part => line([[x, 10, 46], [sx, y, 32]], { cls: "wire faint" })),
            box([sx - 0.8, 2.6, 31.2], [sx + 0.8, 17.4, 32.8], { r: 0.4 }),
          ]; }),
        face([...Array.from({ length: 9 }, (_, i): V3 => [12 + i * 7, 4, sag(i)]), ...Array.from({ length: 9 }, (_, i): V3 => [68 - i * 7, 16, sag(8 - i)])]),
        ...[7, 10, 13].map((y): Part => line(Array.from({ length: 9 }, (_, i): V3 => [12 + i * 7, y, sag(i) + 0.05]), { cls: "wire faint" })),
        ...[1, 2, 3, 4, 5, 6, 7].map((i): Part => line([[12 + i * 7, 4, sag(i) + 0.05], [12 + i * 7, 16, sag(i) + 0.05]], { cls: "wire faint" })),
      ], { pose: sway, hi: (v) => Math.abs(v) > 0.6 }),
    ],
  };
};

/* Periscope: a submarine periscope with its housing, handles and a banded mast in rippling water; its head turns to look at the pointer. */
export const periscope = (): Spec => ({
  id: "periscope", label: "A periscope rising from the water whose head turns to look at the pointer.",
  act: { k: "aim", c: [20, 20, 50] }, rest: [45],
  parts: [
    face([[-20, -20, 0], [60, -20, 0], [60, 60, 0], [-20, 60, 0]], { cls: "wire faint" }),
    ...[7, 12, 18, 25].map((r): Part => line(Array.from({ length: 33 }, (_, i): V3 => { const t = (i / 32) * Math.PI * 2; return [20 + r * Math.cos(t), 20 + r * 0.92 * Math.sin(t), 0.05 + 0.3 * Math.sin(t * 5 + r)]; }), { cls: "wire faint" })),
    cyl([20, 20, -0.4], 4.6, 3, { n: 22 }), cyl([20, 20, 2.6], 3.4, 4, { n: 18 }), cyl([20, 20, 6.6], 2.4, 36, { n: 16 }),
    ...[14, 24, 34].map((z): Part => cyl([20, 20, z], 2.7, 0.8, { n: 16 })),
    ...all([
      cyl([20, 20, 42.6], 3.2, 3.4, { n: 18 }),
      box([13, 15.5, 46], [28, 24.5, 57], { r: 2 }), box([28, 16, 47.4], [30, 24, 55.6], { r: 0.8 }),
      face([[30.1, 17, 48.4], [30.1, 23, 48.4], [30.1, 23, 54.6], [30.1, 17, 54.6]], { cls: "wire bright" }), line([[30.2, 18, 53.6], [30.2, 20, 51.6]], { cls: "wire faint" }),
      box([15, 16, 57], [22, 24, 58.4], { r: 0.6 }),
      box([10, 19, 49], [13, 21, 52], { r: 0.6 }), box([9.4, 17.6, 48], [10.4, 22.4, 53], { r: 0.4 }),
      ...[18, 24].map((x): Part => trace("y", 24.5, [[x, 46.4], [x, 56.6]], { cls: "wire faint" })),
    ], { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Book: a hardback lying open with a ribbon, printed columns and gathered page edges; its pages turn over, one after another, as far as the pointer. */
export const book = (): Spec => ({
  id: "book", label: "An open book whose pages turn over, one after another, as far as the pointer.",
  act: { k: "sweep", from: [72, 22, 4], to: [8, 22, 4], n: 6 },
  parts: [
    box([-1, -1, 0], [81, 45, 1.6], { r: 0.8 }),
    ...[0, 1, 2, 3].map((k): Part => line([[2, 1, 1.9 + k * 0.4], [36, 1, 2.4 + k * 0.5]], { cls: "wire faint" })),
    ...[0, 1, 2, 3].map((k): Part => line([[44, 1, 2.4 + k * 0.5], [78, 1, 1.9 + k * 0.4]], { cls: "wire faint" })),
    face([[2, 1, 3.4], [20, 1, 4.6], [36, 1, 4.6], [40, 1, 3], [40, 43, 3], [36, 43, 4.6], [20, 43, 4.6], [2, 43, 3.4]]),
    ...Array.from({ length: 7 }, (_, k): Part => line([[6, 36 - k * 4, 4.6], [17, 36 - k * 4, 4.65]], { on: true, cls: "wire faint" })),
    ...Array.from({ length: 7 }, (_, k): Part => line([[21, 36 - k * 4, 4.65], [k === 6 ? 28 : 34, 36 - k * 4, 4.5]], { on: true, cls: "wire faint" })),
    line([[39, 24, 3.4], [37, 18, 3.6], [38, 6, 3.8], [36, -3, 1.6]], { on: true, cls: "wire bright" }),
    face([[40, 1, 3], [44, 1, 4.6], [60, 1, 4.6], [78, 1, 3.4], [78, 43, 3.4], [60, 43, 4.6], [44, 43, 4.6], [40, 43, 3]]),
    ...Array.from({ length: 6 }, (_, i): Part[] => { const z = 3.2 + i * 0.12, o = { u: 5 - i, pose: (v: number): Pose => ({ axis: "y", at: [40, 22, 3.5], deg: (-176 + (5 - i) * 0.4) * v }) }; // the top page turns first
      return [
        face([[40, 2, z], [44, 2, z + 1.4], [60, 2, z + 1.4], [76, 2, z + 0.3], [76, 42, z + 0.3], [60, 42, z + 1.4], [44, 42, z + 1.4], [40, 42, z]], { ...o, hi: on }),
        // print on both sides; each side's lines hide while it faces away
        ...[1, -1].flatMap((s) => Array.from({ length: 7 }, (_, k): Part => line([[46, 36 - k * 4, z + 1.4 + s * 0.05], [60, 36 - k * 4, z + 1.4 + s * 0.05], ...(k === 6 ? [] : [[72, 36 - k * 4, z + 0.58 + s * 0.05] as V3])], { cls: "wire faint", ...o, side: s > 0 ? "z" : "-z", on: true }))),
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
      ...[-10, 10, 30, 50, 70, 90, 110].map((a): Part => { const t = (a * Math.PI) / 180; return line([[16 + 15.05 * Math.cos(t), 16 + 15.05 * Math.sin(t), 4], [16 + 15.05 * Math.cos(t), 16 + 15.05 * Math.sin(t), 37]], { cls: "wire faint" }); }),
      cyl([16, 16, 40.6], 14.2, 0.8, { n: 44, cls: "wire faint", hi: (v) => v > 0.3 }),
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
