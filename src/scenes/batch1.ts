import { box, cyl, face, line, lift, slide, hinge, on, shell, type Spec, type V3, type Part, type Pose } from "../scene";
import { trace, panel, disc, arcOn, strokes, screw, corners, handle, knob, arc } from "./_kit";

/* Clock: a twin-bell alarm clock on two feet. Its minute hand points at the pointer, the hour hand follows. */
const clockC: V3 = [24, 10, 32];
const hand = (len: number, w: number, y: number, deg: (v: number) => number, cls: string): Part =>
  face([[24 - 3, y, 32], [24, y, 32 + w], [24 + len, y, 32], [24, y, 32 - w]], { cls, paint: "#22262b", pose: (v) => ({ axis: "y", at: clockC, deg: deg(v) }) });
export const clock = (): Spec => ({
  id: "clock", label: "A twin-bell alarm clock whose minute hand points at the pointer, the hour hand following.",
  act: { k: "aim", c: clockC }, rest: [60],
  parts: [
    box([12, 2, 2], [16, 8, 17], { r: 1 }), box([32, 2, 2], [36, 8, 17], { r: 1 }),
    cyl([14, 5, 0], 2.8, 2.2, { n: 16 }), cyl([34, 5, 0], 2.8, 2.2, { n: 16 }),
    ...[[11.5, 48.5], [36.5, 48.5]].flatMap(([x, z]): Part[] => [
      box([x - 1, 3, z - 6], [x + 1, 5, z - 1], { r: 0.4 }),
      cyl([x, 0.5, z + 1], 7.2, 6, { axis: "y", n: 32 }),
      cyl([x, 6.5, z + 1], 1.1, 1.2, { axis: "y", n: 10 }),
    ]),
    line(arc([24, 4, 49], 11, 10, 170, "xz", 18)),
    box([23.2, 3.3, 50], [24.8, 4.7, 57], { r: 0.4 }), cyl([24, 2.6, 57.5], 1.6, 2.8, { axis: "y", n: 12 }),
    cyl([24, 0, 32], 20, 10, { axis: "y", n: 64 }),
    disc("y", 10, 24, 32, 17.6, { n: 56, cls: "wire faint", paint: "#f6f2e6", on: true }),
    ...Array.from({ length: 12 }, (_, i): Part => {
      const t = (i * 30 * Math.PI) / 180, a = Math.cos(t), b = Math.sin(t), big = i % 3 === 0, r0 = big ? 13 : 14.8;
      return trace("y", 10, [[24 + 16.4 * a, 32 + 16.4 * b], [24 + r0 * a, 32 + r0 * b]], { cls: big ? "wire" : "wire faint", on: true });
    }),
    hand(9.5, 1.4, 10.3, (v) => -v / 12 - 60, "wire"),
    hand(14.5, 0.9, 10.4, (v) => -v, "wire bright"),
    line([[24 - 4, 10.5, 32], [24 + 15.5, 10.5, 32]], { cls: "wire faint", pose: () => ({ axis: "y", at: clockC, deg: 125 }) }),
    cyl([24, 10, 32], 1.3, 0.8, { axis: "y", n: 12 }),
  ],
});

/* Greenhouse: a glasshouse on a brick plinth; its roof vents open one after another as the pointer moves along it. */
export const greenhouse = (): Spec => ({
  id: "greenhouse", label: "A glasshouse on a brick plinth whose roof vents open one after another as the pointer moves along it.",
  act: { k: "sweep", from: [0, 30, 40], to: [96, 30, 40], n: 4 },
  parts: [
    box([-3, -3, 0], [99, 47, 8], { r: 1 }),
    ...strokes("y", 47, -3, 2.7, 99, 5.3, 2), ...strokes("x", 99, -3, 2.7, 47, 5.3, 2),
    face([[0, 0, 8], [0, 0, 30], [0, 22, 46], [0, 44, 30], [0, 44, 8]]),
    face([[96, 0, 8], [96, 0, 30], [96, 22, 46], [96, 44, 30], [96, 44, 8]]),
    ...[8, 15, 29, 36].map((y): Part => trace("x", 96, [[y, 8], [y, y < 22 ? 30 + (y / 22) * 16 : 30 + ((44 - y) / 22) * 16]], { cls: "wire faint" })),
    trace("x", 96, [[0, 30], [44, 30]], { cls: "wire faint" }),
    panel("x", 96, 16.5, 8, 27.5, 30), trace("x", 96, [[22, 8], [22, 30]], { cls: "wire faint" }), trace("x", 96, [[16.5, 19], [27.5, 19]], { cls: "wire faint" }),
    knob("x", 96, 25.6, 18, 0.7, 1, { n: 10 }),
    box([-1, 21.2, 45.4], [97, 22.8, 47.2], { r: 0.5 }),
    cyl([-1, 22, 47], 0.9, 3, { n: 10 }), cyl([97, 22, 47], 0.9, 3, { n: 10 }),
    ...[0, 1, 2, 3].flatMap((i): Part[] => { const x0 = i * 24, x1 = x0 + 24, hv = hinge("x", [0, 22, 46], 36);
      return [
        face([[x0, 0, 30], [x1, 0, 30], [x1, 22, 46], [x0, 22, 46]], { bias: -2 }),
        face([[x0, 44, 8], [x1, 44, 8], [x1, 44, 30], [x0, 44, 30]]),
        ...[6, 12, 18].map((d): Part => trace("y", 44, [[x0 + d, 8], [x0 + d, 30]], { cls: "wire faint" })),
        trace("y", 44, [[x0, 21], [x1, 21]], { cls: "wire faint" }),
        line([[x0 + 6, 44, 30], [x0 + 6, 22, 46]], { cls: "wire faint", bias: 1 }), line([[x0 + 18, 44, 30], [x0 + 18, 22, 46]], { cls: "wire faint", bias: 1 }),
        face([[x0 + 1, 44, 30], [x1 - 1, 44, 30], [x1 - 1, 22, 46], [x0 + 1, 22, 46]], { u: i, pose: hv, hi: on, bias: 3 }),
        line([[x0 + 12, 44, 30], [x0 + 12, 22, 46]], { cls: "wire faint", u: i, pose: hv, bias: 4 }),
        line([[x0 + 4, 42, 31.5], [x0 + 4, 39, 29]], { cls: "wire", u: i, pose: hv, bias: 4 }),
      ]; }),
  ],
});

/* Lever: a signal box lever in its notched quadrant; it swings toward the side the pointer is on. */
const swing = (v: number): Pose => ({ axis: "y", at: [30, 20, 13], deg: -36 * v });
export const lever = (): Spec => ({
  id: "lever", label: "A signal box lever in its notched quadrant that swings toward the side the pointer is on.",
  act: { k: "side", c: [30, 20, 30] },
  parts: [
    box([0, 4, 0], [60, 36, 5], { r: 2 }),
    ...corners("z", 5, 0, 4, 60, 36, 3, 1),
    box([8, 13, 5], [52, 15, 9], { r: 0.6 }),
    face([...arc([30, 15, 13], 26, 130, 50, "xz", 20), [52, 15, 9], [8, 15, 9]]),
    ...Array.from({ length: 9 }, (_, i): Part => { const t = ((50 + i * 10) * Math.PI) / 180;
      return trace("y", 15, [[30 + 23 * Math.cos(t), 13 + 23 * Math.sin(t)], [30 + 26 * Math.cos(t), 13 + 26 * Math.sin(t)]], { cls: "wire faint" }); }),
    line(arc([30, 15.12, 13], 21, 52, 128, "xz", 16), { cls: "wire faint" }),
    box([22, 15, 5], [38, 26, 12], { r: 1.5 }),
    cyl([30, 26, 13], 3.2, 2, { axis: "y", n: 18 }),
    box([28.6, 18.2, 11], [31.4, 21.8, 55], { r: 0.8, pose: swing, hi: (v) => Math.abs(v) > 0.6 }),
    cyl([30, 20, 55], 1.9, 11, { n: 16, pose: swing }), cyl([30, 20, 66], 2.2, 1, { n: 16, pose: swing }),
    box([29.3, 21.8, 20], [30.7, 22.5, 47], { r: 0.3, pose: swing }),
    box([28.9, 21.8, 47], [31.1, 23.4, 53], { r: 0.5, pose: swing }),
    cyl([30, 26.2, 13], 1.2, 0.6, { axis: "y", n: 10 }),
  ],
});

/* Ladder: a ladder leaning on a wall; its rungs light from the bottom up as the pointer climbs. */
const lean = (): Pose => ({ axis: "y", at: [20, 25, 3], deg: -15 });
export const ladder = (): Spec => ({
  id: "ladder", label: "A ladder leaning on a wall whose rungs light from the bottom up as the pointer climbs.",
  act: { k: "sweep", from: [19, 25, 8], to: [-1, 25, 88], n: 8 },
  parts: [
    box([-14, -8, 0], [44, 58, 3], { r: 2 }),
    box([-14, -8, 3], [-8, 58, 100], { r: 0.8 }),
    box([-8, -8, 3], [-7, 58, 8], { r: 0.3 }),
    ...[8, 40].flatMap((y): Part[] => [
      box([16.4, y - 0.8, 3], [23.2, y + 2.8, 4.6], { r: 0.8 }),
      box([18, y, 3], [22, y + 2, 94], { r: 0.6, pose: lean }),
      cyl([20, y + 1, 94], 1.1, 2, { n: 10, pose: lean }),
    ]),
    ...Array.from({ length: 8 }, (_, i): Part[] => { const z = 12 + i * 10.5, o = { u: i, pose: lean };
      return [
        box([18.6, 10, z], [21.4, 40, z + 2.6], { r: 0.6, ...o, hi: on }),
        line([[19.3, 10.5, z + 2.72], [19.3, 39.5, z + 2.72]], { cls: "wire faint", ...o }),
        line([[20.7, 10.5, z + 2.72], [20.7, 39.5, z + 2.72]], { cls: "wire faint", ...o }),
      ]; }).flat(),
  ],
});

/* Monitor: a monitor on its stand that turns toward the side the pointer is on, one long page on its screen. */
const turn = (deg: number) => (v: number): Pose => ({ axis: "z", at: [30, 20, 0], deg: deg * v });
export const monitor = (): Spec => {
  const o = { pose: turn(-22) };
  return {
    id: "monitor", label: "A monitor on its stand that turns toward the side the pointer is on, one long page on its screen.",
    act: { k: "side", c: [30, 20, 30] },
    parts: [
      box([16, 10, 0], [44, 28, 1.6], { r: 6, ...o }),
      box([27, 14, 1.6], [33, 18, 40], { r: 1, ...o }),
      disc("y", 18, 30, 8, 1.4, { cls: "wire faint", ...o }),
      box([10, 18, 24], [50, 22, 46], { r: 3, ...o }),
      box([0, 22, 14], [60, 25, 50], { r: 1.2, ...o }),
      panel("y", 25, 1.6, 17.5, 58.4, 48.4, { cls: "wire faint", ...o }),
      trace("y", 25, [[1.6, 17.5], [58.4, 17.5]], { ...o }),
      disc("y", 25, 30, 15.7, 0.5, { cls: "wire faint", n: 8, ...o }),
      box([50, 22.6, 13.3], [52, 24.4, 14], { r: 0.3, ...o }), box([53.5, 22.6, 13.3], [55.5, 24.4, 14], { r: 0.3, ...o }),
      panel("y", 25, 5, 41.5, 55, 45.5, { cls: "wire faint", ...o }),
      ...[0, 1, 2, 3, 4, 5].map((i): Part => trace("y", 25, [[7, 38 - i * 3.6], [i % 3 === 2 ? 34 : i === 0 ? 30 : 50, 38 - i * 3.6]], { cls: i === 0 ? "wire" : "wire faint", ...o })),
      panel("y", 25, 40, 20.5, 54, 30, { cls: "wire faint", ...o }),
    ],
  };
};

/* Toolbox: a steel toolbox with a carry handle on its lid, two catches, end handles and a label plate; as the pointer nears, the lid swings up and back and the tray of tools rises out. */
export const toolbox = (): Spec => {
  const L = { pose: hinge("x", [0, 0, 22], 108) }, T = { pose: lift(12), bias: -40 };
  return {
    id: "toolbox", label: "A toolbox whose lid swings open as the pointer nears, and the tray of tools inside rises.",
    act: { k: "near", c: [36, 16, 20] },
    parts: [
      box([0, 0, 0], [72, 32, 22], { r: 2 }),
      trace("y", 32, [[1.5, 19], [70.5, 19]], { cls: "wire faint" }), trace("x", 72, [[1.5, 19], [30.5, 19]], { cls: "wire faint" }),
      trace("y", 32, [[1.5, 2.4], [70.5, 2.4]], { cls: "wire faint" }), trace("x", 72, [[1.5, 2.4], [30.5, 2.4]], { cls: "wire faint" }),
      panel("y", 32, 27, 6, 45, 13, { r: 0.6 }), ...screw("y", 32, 28.6, 9.5, 0.45), ...screw("y", 32, 43.4, 9.5, 0.45),
      trace("y", 32, [[30.5, 10.6], [41, 10.6]], { cls: "wire faint" }), trace("y", 32, [[30.5, 8.4], [37, 8.4]], { cls: "wire faint" }),
      ...[12, 60].flatMap((x): Part[] => [box([x - 3, 32, 13.5], [x + 3, 32.8, 19], { r: 0.4 }), disc("y", 32.8, x, 15.6, 0.9, { cls: "wire faint", n: 10 })]),
      ...handle("x", 72, 11, 21, 15, { out: 2.4, t: 1.3 }),
      // the tray and the tools in it, inside the box until it rises
      ...shell([2, 2, 9], [70, 30, 19], 1, ["z+"], { r: 0.6, ...T }),
      box([35.5, 3, 10], [36.5, 29, 17], { r: 0.3, ...T }),
      box([5, 8, 10], [27, 10.6, 12.4], { r: 0.8, ...T }), box([25, 4.5, 10], [29.5, 14, 14.6], { r: 0.8, ...T }),
      cyl([5, 21, 12], 4, 4, { n: 24, ...T }), box([8.6, 23.6, 11], [10.6, 24.6, 13.2], { r: 0.3, ...T }),
      cyl([15, 21.5, 12.4], 1.4, 9, { axis: "x", n: 12, ...T }), cyl([24, 21.5, 12.4], 0.5, 9, { axis: "x", n: 8, ...T }),
      box([41, 6, 10], [61, 8.6, 11.4], { r: 0.6, ...T }), cyl([41, 7.3, 10], 2.4, 1.4, { n: 16, ...T }), cyl([61, 7.3, 10], 2.8, 1.4, { n: 16, ...T }),
      box([40, 17, 10], [56, 19, 11.4], { r: 0.6, ...T }), box([40, 22, 10], [56, 24, 11.4], { r: 0.6, ...T }), cyl([57, 20.5, 10], 1.6, 1.6, { n: 12, ...T }),
      box([58, 16, 10], [66, 25, 11.2], { r: 0.4, ...T }),
      // the lid: pressed ribs, the catches' hasps and the carry handle; its underside shows once it opens
      box([0, 0, 22], [72, 32, 27], { r: 2, ...L, hi: on }),
      trace("z", 27, [[4, 5], [68, 5]], { cls: "wire faint", ...L, side: "z" }), trace("z", 27, [[4, 27], [68, 27]], { cls: "wire faint", ...L, side: "z" }),
      ...[12, 60].map((x): Part => box([x - 2, 32, 18.4], [x + 2, 33.2, 25], { r: 0.4, ...L })),
      ...handle("z", 27, 26, 46, 16, { out: 4, t: 1.6, ...L, side: "z" }),
      panel("z", 21.76, 4, 4, 68, 28, { r: 1, cls: "wire faint", side: "-z", ...L }),
    ],
  };
};

/* Barrier: a parking lot barrier whose striped arm lifts as the pointer nears; the lamp on the cabinet lights. */
const boom = (v: number): Pose => ({ axis: "y", at: [8, 15, 27], deg: -80 * v });
export const barrier = (): Spec => ({
  id: "barrier", label: "A parking lot barrier whose striped arm lifts as the pointer nears, and its lamp lights.",
  act: { k: "near", c: [34, 10, 26] },
  parts: [
    box([-5, -4, 0], [15, 16, 2], { r: 1.5 }),
    ...corners("z", 2, -5, -4, 15, 16, 2, 0.8),
    box([-2, -1, 2], [12, 13, 33], { r: 1.2 }),
    box([-3, -2, 33], [13, 14, 35], { r: 0.8 }),
    panel("x", 12, 1, 5, 11, 29, { r: 0.6 }), knob("x", 12, 10, 18, 0.6, 0.8, { n: 8 }),
    ...strokes("y", 13, 1, 26, 9, 30, 4), disc("y", 13, 5, 10, 1.6, { cls: "wire faint" }),
    cyl([5, 6, 35], 2.4, 4, { n: 16, hi: (v) => v > 0.6 }), cyl([5, 6, 39], 2.8, 0.8, { n: 16 }),
    cyl([8, 13, 27], 3.4, 2.4, { axis: "y", n: 20 }),
    box([8, 13.4, 24.6], [80, 16.6, 29.4], { r: 0.8, pose: boom, hi: on }),
    ...Array.from({ length: 6 }, (_, i): Part[] => [14 + i * 11, 19.5 + i * 11].map((x) => line([[x, 16.72, 24.6], [x, 16.72, 29.52], [x, 13.4, 29.52]], { cls: "wire faint", pose: boom }))).flat(),
    box([73.5, 12.5, 0], [78.5, 17.5, 22.6], { r: 0.8 }),
    box([73, 12, 22.6], [79, 18, 24.6], { r: 0.4 }),
    box([73, 11.4, 24.6], [79, 13.2, 30], { r: 0.3 }), box([73, 16.8, 24.6], [79, 18.6, 30], { r: 0.3 }),
    box([72, 10, 0], [81, 20, 1.5], { r: 1 }),
  ],
});

/* Magnet: a tray of paper clips and a horseshoe magnet; the clips near the pointer jump up, as if it carried one. */
const clips: V3[] = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) clips.push([10 + c * 13 + (r % 2) * 5, 9 + r * 11, 1.8]);
const gem: [number, number][] = (() => {
  const P: [number, number][] = [];
  const turn = (cx: number, cy: number, r: number, a0: number, a1: number) => { for (let k = 1; k < 8; k++) { const t = ((a0 + ((a1 - a0) * k) / 8) * Math.PI) / 180; P.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
  P.push([-1.4, 0], [2.6, 0]); turn(2.6, -0.45, 0.45, 90, -90);
  P.push([2.6, -0.9], [-3.4, -0.9]); turn(-3.4, 0, 0.9, -90, -270);
  P.push([-3.4, 0.9], [3.4, 0.9]); turn(3.4, 0.25, 0.65, 90, -90);
  P.push([3.4, -0.4], [-2.2, -0.4]);
  return P.map(([a, b]) => [a * 1.25, b * 1.25] as [number, number]);
})();
export const magnet = (): Spec => ({
  id: "magnet", label: "A tray of paper clips beside a horseshoe magnet: the clips near the pointer jump up, as if it carried one.",
  act: { k: "field", at: clips, R: 24, z: 3 },
  parts: [
    box([0, 0, 0], [80, 40, 1.6], { r: 3 }),
    box([0, 0, 1.6], [80, 1.6, 4], { r: 0.6 }), box([0, 0, 1.6], [1.6, 40, 4], { r: 0.6 }),
    box([78.4, 0, 1.6], [80, 40, 4], { r: 0.6 }), box([0, 38.4, 1.6], [80, 40, 4], { r: 0.6 }),
    ...clips.map((p, i): Part => line(gem.map(([a, b]): V3 => [p[0] + a, p[1] + b, p[2]]), { cls: "wire", u: i, pose: (v) => ({ axis: "x", at: p, deg: 75 * v, t: [0, 0, 13 * v] }), hi: on })),
    box([92, 6, 0], [104, 34, 6], { r: 9, paint: "#c8322a" }),
    box([86, 6, 0], [93, 12, 6], { r: 1, paint: "#c8322a" }), box([86, 28, 0], [93, 34, 6], { r: 1, paint: "#c8322a" }),
    box([83, 6, 0], [86, 12, 6], { r: 0.4, paint: "#c3c8cd" }), box([83, 28, 0], [86, 34, 6], { r: 0.4, paint: "#c3c8cd" }),
    trace("z", 6, [[96, 12], [96, 28]], { cls: "wire faint" }),
  ],
});

/* Traffic light: three lamps with hoods on a backboard; the pointer's height picks the one lit, and at rest it waits on red. */
export const traffic = (): Spec => ({
  id: "traffic", label: "A traffic light: the pointer's height picks which lamp is lit, and at rest it waits on red.",
  act: { k: "pick", from: [10, 10, 74], to: [10, 10, 34], n: 3 }, rest: [1, 0, 0],
  parts: [
    box([-3, -3, 0], [23, 23, 2], { r: 2 }), ...corners("z", 2, -3, -3, 23, 23, 2, 0.8),
    cyl([10, 10, 2], 2.2, 82, { n: 20 }), cyl([10, 10, 84], 2.8, 1, { n: 20 }),
    box([5, 12, 18], [15, 15, 26], { r: 1 }), panel("y", 15, 7, 20, 13, 24, { r: 0.6, cls: "wire faint" }), disc("y", 15, 10, 22, 1.1),
    box([4, 12, 38], [16, 15.4, 40], { r: 0.3 }), box([4, 12, 66], [16, 15.4, 68], { r: 0.3 }),
    box([0, 15.4, 27], [20, 16.4, 81], { r: 1.6 }), panel("y", 16.4, 1.2, 28.2, 18.8, 79.8, { r: 1, cls: "wire faint" }),
    box([3, 16.4, 30], [17, 21, 78], { r: 2 }),
    ...[0, 1, 2].flatMap((i): Part[] => { const z = 70 - i * 15;
      return [
        cyl([10, 21, z], 5.4, 0.6, { axis: "y", n: 28 }),
        cyl([10, 21.6, z], 4.6, 0.8, { axis: "y", n: 28, u: i, hi: on, lamp: true, paint: ["#e5372b", "#f4a81d", "#2fb35a"][i] }),
        disc("y", 22.45, 10, z, 4.2, { cls: "glow lit-only", n: 28, u: i, hi: on, bias: 1.5, glow: ["#ff4a2e", "#ffb81f", "#3ee07a"][i] }),
        face([...arc([10, 21, z], 6, 200, -20, "xz", 14), ...arc([10, 27, z], 6, -20, 200, "xz", 14)], { bias: 2 }),
      ]; }),
  ],
});

/* Archive: five archive boxes with hand holes and label frames on a shelf; the one under the pointer slides out. */
export const archive = (): Spec => ({
  id: "archive", label: "Five archive boxes on a shelf: the one under the pointer slides out toward you.",
  act: { k: "pick", from: [0, 20, 20], to: [100, 20, 20], n: 5 },
  parts: [
    box([-5, -2, 0], [105, 36, 4], { r: 1 }),
    box([-5, -2, 4], [-2, 36, 42], { r: 0.6 }), box([102, -2, 4], [105, 36, 42], { r: 0.6 }),
    box([-5, -2, 42], [105, 36, 45], { r: 1 }),
    box([-2, -2, 4], [102, 0, 42], { r: 0.4 }),
    ...[0, 1, 2, 3, 4].flatMap((i): Part[] => { const x0 = i * 20 + 0.6, x1 = x0 + 18.8, o = { u: i, pose: slide(0, 16) };
      return [
        box([x0, 2, 4], [x1, 32, 31], { r: 0.8, ...o, hi: on }),
        box([x0 - 0.3, 1.7, 29], [x1 + 0.3, 32.3, 34], { r: 0.8, ...o }),
        panel("y", 32.3, x0 + 4, 21.5, x1 - 4, 27.5, { r: 0.4, ...o }),
        panel("y", 32.3, x0 + 5, 22.5, x1 - 5, 26.5, { cls: "wire faint", ...o }),
        panel("y", 32.3, x0 + 5.5, 10, x1 - 5.5, 13.5, { r: 1.75, ...o }),
        trace("y", 32.3, [[x0 + 6, 17], [x1 - 9, 17]], { cls: "wire faint", ...o }),
      ]; }),
  ],
});

/* Calendar: a ring-bound month on an easel; the days light up, one after another, as far as the pointer. */
const days: [number, number][] = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) days.push([c, r]);
export const calendar = (): Spec => ({
  id: "calendar", label: "A ring-bound month on an easel: the days light up, one after another, as far as the pointer.",
  act: { k: "sweep", from: [4, 14, 50], to: [76, 14, 8], n: 24 },
  parts: [
    box([-4, -6, 0], [84, 22, 3], { r: 2 }),
    face([[0, 2, 3], [80, 2, 3], [80, 8, 64], [0, 8, 64]], { bias: -1 }),
    box([0, 8, 3], [80, 11, 64], { r: 0.8 }),
    box([0, 11, 3], [80, 11.6, 62], { r: 0.3 }),
    box([0, 11.6, 3], [80, 12.2, 62], { r: 0.3 }),
    ...Array.from({ length: 12 }, (_, i): Part => arcOn("x", 6 + i * 6.2, 11, 62.5, 2, -30, 200, { n: 10 })),
    panel("y", 12.2, 4, 53, 76, 59, { cls: "wire faint" }),
    trace("y", 12.2, [[8, 56], [32, 56]]),
    ...Array.from({ length: 6 }, (_, c): Part => trace("y", 12.2, [[7 + c * 12.2, 50.6], [11 + c * 12.2, 50.6]], { cls: "wire faint" })),
    ...days.map(([c, r], i): Part => { const x0 = 5 + c * 12.2, z1 = 48 - r * 10.8;
      return panel("y", 12.2, x0, z1 - 9, x0 + 10, z1, { cls: "wire faint", u: i, hi: on }); }),
  ],
});

/* Card reader: a reader with a screen and keypad on a post; as the pointer nears, a key card is held up to its contactless mark, and the light comes on. */
export const reader = (): Spec => {
  const C = { pose: slide(0, -7.2, 0) };
  return {
    id: "reader", label: "A card reader on a post: a key card is tapped on as the pointer nears, and the light comes on.",
    act: { k: "near", c: [12, 18, 40] },
    parts: [
      box([-1, -1, 0], [25, 25, 2], { r: 2 }), ...corners("z", 2, -1, -1, 25, 25, 2.5, 0.7),
      box([9, 9, 2], [15, 15, 26], { r: 1 }),
      box([7, 7, 24], [17, 17, 28], { r: 1 }),
      box([3, 5, 28], [21, 18, 62], { r: 2.5 }),
      panel("y", 18, 5.5, 49, 18.5, 59, { r: 0.8 }),
      trace("y", 18, [[7.5, 56], [14, 56]], { cls: "wire faint" }), trace("y", 18, [[7.5, 53], [11, 53]], { cls: "wire faint" }),
      ...Array.from({ length: 12 }, (_, i): Part => { const c = i % 3, r = Math.floor(i / 3), a = 6 + c * 4.3, b = 44 - r * 3.4;
        return panel("y", 18, a, b, a + 3.2, b + 2.4, { r: 0.6, cls: "wire faint" }); }),
      cyl([17.5, 18, 30.5], 1.1, 0.6, { axis: "y", n: 12, hi: (v) => v > 0.85 }),
      ...[1.4, 2.6, 3.8].map((r): Part => arcOn("y", 18, 9.5, 32, r, -45, 45, { n: 6, cls: "wire faint" })),
      // the key card: a chip, a logo and a printed number on its face
      box([4, 26, 28], [17, 26.8, 37], { r: 0.8, ...C, hi: (v) => v > 0.85 }),
      panel("y", 26.8, 5.6, 31.5, 8.6, 34, { r: 0.4, ...C }), trace("y", 26.8, [[6.2, 32.75], [8, 32.75]], { cls: "wire faint", ...C }),
      disc("y", 26.8, 14.2, 34.2, 1.2, { cls: "wire faint", n: 10, ...C }), trace("y", 26.8, [[5.6, 29.6], [13, 29.6]], { cls: "wire faint", ...C }),
    ],
  };
};
