import { box, cyl, face, line, lift, slide, on, mesh, type Spec, type V3, type Part, type Pose } from "../scene";
import { trace, panel, disc, strokes, screw, corners, rod, arc, band, crook } from "./_kit";
import * as SP from "../meshes/speaker";
import * as ST from "../meshes/stapler";
import * as RK from "../meshes/rocket";
import * as PC from "../meshes/pencils";
import * as TH from "../meshes/thermometer";
import * as CR from "../meshes/car";
import * as WB from "../meshes/wheelbarrow";

const all = (parts: Part[], o: Partial<Part>): Part[] => parts.map((p) => ({ ...p, ...o }) as Part);
const turnZ = (c: V3, k = 1) => (v: number): Pose => ({ axis: "z", at: c, deg: v * k });

/* Printer: an inkjet with its paper support up; a printed page slides out of its slot onto the tray as the pointer nears. */
const out = (v: number): Pose => ({ t: [0, 12 * v, 0], ylo: 34 }); // only what has left the slot is seen
export const printer = (): Spec => ({
  id: "printer", label: "A printer that slides a printed page out as the pointer nears.",
  act: { k: "near", c: [25, 30, 16] },
  parts: [
    face([[10, 3, 18], [40, 3, 18], [40, -6, 38], [10, -6, 38]]),
    face([[12, 2.6, 18.4], [38, 2.6, 18.4], [38, -5, 35.5], [12, -5, 35.5]], { cls: "wire faint" }),
    box([0, 0, 0], [50, 34, 18], { r: 2 }),
    trace("y", 34, [[2, 14.5], [48, 14.5]], { cls: "wire faint" }),
    panel("y", 34, 8, 8.4, 42, 13, { r: 0.8 }),
    panel("z", 18, 36, 24, 48, 32, { r: 1, cls: "wire faint" }),
    ...[39, 42.5].map((x): Part => cyl([x, 28, 18], 1.1, 0.6, { n: 12 })), cyl([46, 28, 18], 1.1, 0.6, { n: 12, hi: (v) => v > 0.2 }),
    panel("z", 18, 4, 6, 32, 30, { r: 1, cls: "wire faint" }),
    box([9, 30, 8.6], [41, 44, 9.4], { r: 0.4 }), box([9, 43, 8.6], [41, 44, 11], { r: 0.3 }),
    face([[11, 21, 9.6], [39, 21, 9.6], [39, 34, 9.6], [11, 34, 9.6]], { pose: out, hi: on }),
    ...[0, 1, 2, 3].map((i): Part => line([[14, 25 + i * 2.6, 9.7], [i === 3 ? 26 : 36, 25 + i * 2.6, 9.7]], { cls: "wire faint", pose: out })),
    trace("x", 50, [[4, 3], [30, 3]], { cls: "wire faint" }),
  ],
});

/* Stapler: a desk stapler on its rubber-footed base whose arm presses shut as the pointer nears. */
const press = (v: number): Pose => ({ axis: "y", at: [4, 8, 7], deg: -16 * (1 - v) });
export const stapler = (): Spec => ({
  id: "stapler", label: "A stapler whose arm presses shut as the pointer nears.",
  act: { k: "near", c: [34, 8, 8] },
  parts: [
    box([1, 3, -1], [63, 13, 0], { r: 1.6 }),
    box([0, 2, 0], [64, 14, 4], { r: 2 }), panel("z", 4, 50, 6, 58, 10, { r: 0.8 }), trace("z", 4, [[52, 8], [56, 8]], { cls: "wire faint" }),
    box([0, 3, 4], [8, 13, 9], { r: 1 }), cyl([4, 2, 7], 1.2, 12, { axis: "y", n: 12 }),
    ...all([
      mesh(ST.arm, { crease: 50 }),
      line([[5, 13.05, 8.6], [58, 13.05, 8.6]], { cls: "wire faint" }),
      ...strokes("z", 13.3, 32, 5.5, 50, 10.5, 6, "b"),
    ], { pose: press, hi: on }),
  ],
});

/* Microscope: a microscope with a nosepiece, stage clips and focus knobs; its tube lowers to the lit slide as the pointer nears. */
export const microscope = (): Spec => {
  const dn = slide(0, 0, -2.4); // the longest objective stops just clear of the slide
  return {
    id: "microscope", label: "A microscope whose tube lowers to the slide as the pointer nears.",
    act: { k: "near", c: [20, 16, 30] },
    parts: [
      box([0, 0, 0], [36, 28, 4], { r: 4 }), cyl([24, 14, 4], 4, 2, { n: 20, hi: (v) => v > 0.6 }),
      box([4, 9, 4], [12, 19, 14], { r: 2 }), box([3, 8, 14], [11, 20, 58], { r: 3 }),
      cyl([7, 20, 34], 4.2, 2.4, { axis: "y", n: 22 }), cyl([7, 22.4, 34], 2.6, 1.4, { axis: "y", n: 16 }),
      box([11, 4, 22], [34, 24, 25], { r: 1 }), disc("z", 25, 24, 14, 2.6, { cls: "wire bright", n: 16 }),
      panel("z", 25, 17, 11, 31, 17, { cls: "wire" }), panel("z", 25, 21, 11.5, 27, 16.5, { cls: "wire faint" }),
      ...[7.5, 20.5].map((y): Part => line([[14, y, 25.4], [20, y, 25.4]], { cls: "wire" })),
      box([10, 11, 46], [24, 17, 54], { r: 1, pose: dn }),
      cyl([24, 14, 34], 5, 2.4, { n: 24, pose: dn }),
      ...[[21, 11, 4], [27, 13, 6], [23, 17.5, 5]].map(([x, y, h]): Part => cyl([x, y, 34 - h], 1.3, h, { n: 12, pose: dn })),
      cyl([24, 14, 36.4], 4, 20, { n: 24, pose: dn, hi: on }),
      cyl([24, 14, 56.4], 2.6, 7, { n: 16, pose: dn }), cyl([24, 14, 63.4], 3, 1.4, { n: 16, pose: dn }),
    ],
  };
};

/* Test tubes: a two-tier rack of six test tubes with their liquids standing through its holes; the one under the pointer lifts out. */
const LIQUID = ["#d8352a", "#2f8fd8", "#4caf50", "#f2c230", "#8e44ad", "#f07a1c"];
export const tubes = (): Spec => {
  const up = lift(18), seg = (lo: number, hi?: number) => (v: number): Pose => ({ ...up(v), zlo: lo, zhi: hi });
  return {
    id: "tubes", label: "A rack of six test tubes: the one under the pointer lifts out.",
    act: { k: "pick", from: [2, 10, 20], to: [70, 10, 20], n: 6 },
    parts: [
      box([0, 2, 0], [72, 18, 3], { r: 1 }),
      ...Array.from({ length: 6 }, (_, i): Part => disc("z", 3, 7 + i * 11.6, 10, 3.6, { cls: "wire faint", n: 16 })),
      box([0, 2, 3], [3, 18, 21], { r: 0.5 }), box([69, 2, 3], [72, 18, 21], { r: 0.5 }),
      // each tube in two pieces: below the top board, drawn before it, and above it, drawn after
      ...Array.from({ length: 6 }, (_, i): Part[] => { const x = 7 + i * 11.6, fill = 20 + (i % 3) * 2, u = { u: i };
        return [3, 21].flatMap((lo): Part[] => { const o = { ...u, pose: seg(lo, lo === 3 ? 18 : undefined) };
          return [
            cyl([x, 10, 2], 3.2, 30, { n: 20, paint: "#dfe9ec", ...o, hi: on }),
            cyl([x, 10, 2], 3.25, fill, { n: 20, cls: "faint", on: true, paint: LIQUID[i], ...o }), cyl([x, 10, 32], 3.6, 0.8, { n: 20, paint: "#dfe9ec", ...o }),
            ...(i % 2 ? [cyl([x, 10, 32.8], 2.8, 2.8, { n: 16, paint: "#a8743f", ...o })] : []),
          ]; }); }).flat(),
      box([0, 2, 18], [72, 18, 21], { r: 1 }),
      ...Array.from({ length: 6 }, (_, i): Part => disc("z", 21, 7 + i * 11.6, 10, 3.6, { n: 16, cls: "wire faint" })),
    ],
  };
};

/* Battery: a cell with its wrap and contacts; the charge bars in its window fill from the bottom up to the pointer. */
export const battery = (): Spec => ({
  id: "battery", label: "A battery whose charge bars fill from the bottom up to the pointer.",
  act: { k: "sweep", from: [15, 26, 6], to: [15, 26, 56], n: 5 },
  parts: [
    cyl([15, 15, 0], 12, 1.4, { n: 44 }), cyl([15, 15, 1.4], 13, 54, { n: 48 }), cyl([15, 15, 55.4], 12, 1.4, { n: 44 }),
    cyl([15, 15, 56.8], 4.4, 3, { n: 22 }),
    line(arc([15, 15, 46], 13.1, -40, 140, "xy", 16), { cls: "wire" }), line(arc([15, 15, 10], 13.1, -40, 140, "xy", 16), { cls: "wire faint" }),
    line([[15 + 13.1 * Math.cos(1.9), 15 + 13.1 * Math.sin(1.9), 1.4], [15 + 13.1 * Math.cos(1.9), 15 + 13.1 * Math.sin(1.9), 55.4]], { cls: "wire faint" }),
    ...band([15, 15, 0], 13.1, 25, 65, 4, 43),
    ...Array.from({ length: 5 }, (_, i): Part[] => band([15, 15, 0], 13.15, 30, 60, 6 + i * 7.4, 11.6 + i * 7.4, { cls: "wire faint", u: i, hi: on })).flat(),
    line([[15 + 13.15 * Math.cos(1.35), 15 + 13.15 * Math.sin(1.35), 50], [15 + 13.15 * Math.cos(1.35), 15 + 13.15 * Math.sin(1.35), 53]], { cls: "wire" }),
    line([[15 + 13.15 * Math.cos(1.25), 15 + 13.15 * Math.sin(1.25), 51.5], [15 + 13.15 * Math.cos(1.45), 15 + 13.15 * Math.sin(1.45), 51.5]], { cls: "wire" }),
  ],
});

/* Speaker: a three-way speaker cabinet with a port; its cones, each with a dust cap, push out as the pointer nears. */
export const speaker = (): Spec => ({
  id: "speaker", label: "A speaker cabinet whose cones push out as the pointer nears.",
  act: { k: "near", c: [17, 26, 30] },
  parts: [
    ...[[3, 3], [31, 3], [3, 23], [31, 23]].map(([x, y]): Part => cyl([x, y, 0], 1.8, 1.6, { n: 12 })),
    box([0, 0, 1.6], [34, 26, 64], { r: 1.6, bias: -8 }),
    trace("y", 26, [[1, 60], [33, 60]], { cls: "wire faint" }),
    mesh(SP.frame, { at: [17, 26.6, 20], crease: 50 }), ...[0, 90, 180, 270].flatMap((a): Part[] => screw("y", 26.8, 17 + 11.6 * Math.cos(((a + 45) * Math.PI) / 180), 20 + 11.6 * Math.sin(((a + 45) * Math.PI) / 180), 0.6)),
    mesh(SP.woofer, { at: [17, 26.8, 20], crease: 22, pose: slide(0, 2.4), hi: on }),
    disc("y", 24.6, 17, 20, 3.6, { cls: "wire", n: 24, pose: slide(0, 2.4), bias: 2 }), disc("y", 26.4, 17, 20, 1.6, { cls: "wire faint", n: 14, pose: slide(0, 2.4), bias: 2 }),
    mesh(SP.frame, { at: [17, 26.5, 41], s: 0.555, crease: 50 }),
    mesh(SP.woofer, { at: [17, 26.8, 41], s: 0.54, crease: 22, pose: slide(0, 1.4), hi: on }),
    disc("y", 25.6, 17, 41, 1.95, { cls: "wire", n: 18, pose: slide(0, 1.4), bias: 2 }),
    mesh(SP.frame, { at: [17, 26.4, 54], s: 0.35, crease: 50 }), mesh(SP.tweeter, { at: [17, 26.8, 54], crease: 30 }),
    disc("y", 26, 27, 6, 2.6, { n: 16 }), disc("y", 26, 27, 6, 1.8, { cls: "wire faint", n: 14 }),
  ],
});

/* Metronome: a pyramid metronome with a tempo scale, a sliding weight and a winding key; its arm swings toward the pointer's side. */
const tick = (v: number): Pose => ({ axis: "y", at: [15, 21, 8], deg: 28 * v });
export const metronome = (): Spec => ({
  id: "metronome", label: "A metronome whose arm swings toward the side the pointer is on.",
  act: { k: "side", c: [15, 20, 30] },
  parts: [
    box([-2, -2, 0], [32, 22, 4], { r: 1 }), trace("y", 22, [[-2, 2], [32, 2]], { cls: "wire faint" }),
    face([[0, 20, 4], [30, 20, 4], [20, 12, 58], [10, 12, 58]]), face([[30, 0, 4], [30, 20, 4], [20, 12, 58], [20, 8, 58]]),
    box([9, 7, 58], [21, 13, 60], { r: 0.8 }),
    face([[8, 20.05, 14], [22, 20.05, 14], [19, 15.5, 44], [11, 15.5, 44]], { cls: "wire faint" }),
    ...Array.from({ length: 10 }, (_, i): Part => { const t = (i + 1) / 11, z = 14 + 30 * t, y = 20.1 - 4.5 * t, w = 4 + (i % 2) * 1.2;
      return line([[11.5 + 3 * t + (i % 2 ? 0 : 0.6), y, z], [11.5 + 3 * t + w * 0.4, y, z]], { cls: "wire faint" }); }),
    cyl([30, 10, 20], 1.4, 2, { axis: "x", n: 12 }), box([32, 8, 17], [33, 12, 23], { r: 0.4 }),
    cyl([15, 20, 8], 1.6, 1.4, { axis: "y", n: 12 }),
    box([14.3, 21, 8], [15.7, 21.8, 54], { r: 0.4, pose: tick, hi: (v) => Math.abs(v) > 0.6 }),
    face([[12, 22, 34], [18, 22, 34], [17, 22, 41], [13, 22, 41]], { pose: tick }), box([12.4, 21, 34], [17.6, 22, 41], { r: 0.5, pose: tick }),
  ],
});

/* Camera: a mirrorless camera with a ribbed lens on a tripod with leg locks; it turns to follow the pointer. */
export const camera = (): Spec => ({
  id: "camera", label: "A camera on a tripod that turns to frame the pointer in its view.",
  act: { k: "aim", c: [20, 20, 46] }, rest: [-30],
  parts: [
    ...[[6, 8], [34, 10], [20, 38]].flatMap(([x, y]): Part[] => [
      rod([20, 20, 33], [x, y, 0.2], 0.7, "#3a3d42"),
      box([20 + (x - 20) * 0.5 - 1, 20 + (y - 20) * 0.5 - 1, 16], [20 + (x - 20) * 0.5 + 1, 20 + (y - 20) * 0.5 + 1, 19], { r: 0.4 }),
      cyl([x, y, -0.4], 1.2, 0.8, { n: 10 }),
    ]),
    cyl([20, 20, 32], 3.4, 3, { n: 18 }), cyl([20, 20, 35], 2.4, 2, { n: 14 }),
    ...all([
      box([12, 13, 37], [28, 27, 40], { r: 0.8 }),
      box([8, 12, 38], [30, 28, 54], { r: 2 }), box([8, 10, 40], [14, 12, 52], { r: 2 }),
      box([15, 16, 54], [25, 24, 59], { r: 1.2 }), box([18, 17, 59], [22, 23, 60], { r: 0.3 }),
      cyl([11, 15, 54], 1.4, 1.6, { n: 12 }), cyl([26, 15, 54], 2.4, 1.6, { n: 18 }),
      cyl([30, 20, 46], 6, 4, { axis: "x", n: 28 }), cyl([34, 20, 46], 6.4, 5, { axis: "x", n: 28 }),
      ...[35, 36.2, 37.4].map((x): Part => line(arc([x, 20, 46], 6.45, 0, 180, "yz", 14).map((p): V3 => [x, p[1], p[2]]), { cls: "wire faint" })),
      cyl([39, 20, 46], 5.8, 4, { axis: "x", n: 28 }), cyl([43, 20, 46], 7, 3, { axis: "x", n: 28 }),
      disc("x", 46, 20, 46, 4.4, { cls: "wire faint", n: 24 }),
      cyl([8, 20, 47], 1.4, 0.6, { axis: "y", n: 10 }),
      box([4.6, 16, 47], [8, 24, 52], { r: 1 }), panel("x", 4.6, 17, 48, 23, 51, { cls: "wire faint", side: "-x" }),
      face([[66, 6, 35], [66, 34, 35], [66, 34, 57], [66, 6, 57]], { cls: "glow", bias: -1 }),
      line([[46.2, 20, 46], [66, 6, 35]], { cls: "wire faint" }), line([[46.2, 20, 46], [66, 34, 35]], { cls: "wire faint" }), line([[46.2, 20, 46], [66, 34, 57]], { cls: "wire faint" }), line([[46.2, 20, 46], [66, 6, 57]], { cls: "wire faint" }),
      line([[66, 6, 35], [66, 34, 35], [66, 34, 57], [66, 6, 57], [66, 6, 35]], { cls: "wire faint" }),
    ], { pose: turnZ([20, 20, 0]) }),
  ],
});

/* Street lights: four lamp posts with lanterns along a kerbed road that switch on as far as the pointer. */
export const streetlights = (): Spec => ({
  id: "streetlights", label: "A row of four street lights that switch on along the road as far as the pointer.",
  act: { k: "sweep", from: [0, 10, 40], to: [110, 10, 40], n: 4 },
  parts: [
    face([[-6, 0, 0], [116, 0, 0], [116, 12, 0], [-6, 12, 0]], { cls: "wire ground" }), line([[-6, 12, 0], [116, 12, 0]], { cls: "wire ground" }),
    face([[-6, 12, -1], [116, 12, -1], [116, 44, -1], [-6, 44, -1]], { cls: "wire faint ground" }),
    ...[0, 1, 2, 3, 4, 5].map((i): Part => face([[-2 + i * 20, 27.5, -0.9], [8 + i * 20, 27.5, -0.9], [8 + i * 20, 28.5, -0.9], [-2 + i * 20, 28.5, -0.9]], { cls: "wire faint ground" })),
    ...Array.from({ length: 4 }, (_, i): Part[] => { const x = 8 + i * 32;
      return [
        box([x - 2.4, 4.6, 0], [x + 2.4, 9.4, 8], { r: 0.8 }), panel("y", 9.4, x - 1.4, 2, x + 1.4, 6, { cls: "wire faint" }),
        cyl([x, 7, 8], 1.6, 24, { n: 12 }), cyl([x, 7, 32], 1.2, 20, { n: 12 }),
        line(arc([x, 11, 51], 4, 180, 90, "yz", 8).map((p): V3 => [x, p[1], p[2]]), { cls: "wire rim" }),
        box([x - 0.6, 11, 54.4], [x + 0.6, 20, 55.6], { r: 0.3 }),
        box([x - 3.4, 18, 50], [x + 3.4, 26, 54.4], { r: 1.4 }),
        box([x - 2.6, 18.8, 48.6], [x + 2.6, 25.2, 50], { r: 1, u: i, hi: on }),
        disc("z", 48.55, x, 22, 2.2, { cls: "glow lit-only", side: "-z", u: i, hi: on }),
        face([[x - 2.2, 22, 48.5], [x + 2.2, 22, 48.5], [x + 13, 24, -0.8], [x - 13, 24, -0.8]], { cls: "glow lit-only beam", u: i, hi: on, bias: -2 }),
        face(Array.from({ length: 24 }, (_, k): V3 => { const t = (k / 24) * Math.PI * 2; return [x + 13 * Math.cos(t), 24 + 9 * Math.sin(t), -0.85]; }), { cls: "glow lit-only", u: i, hi: on, bias: -300 }),
      ]; }).flat(),
  ],
});

/* Rocket: a smooth finned rocket with a porthole beside its launch tower; it lifts off its pad on a plume as the pointer nears. */
const go = lift(30);
export const rocket = (): Spec => ({
  id: "rocket", label: "A rocket that lifts off its pad as the pointer nears.",
  act: { k: "near", c: [20, 20, 30] },
  parts: [
    box([0, 0, 0], [44, 40, 4], { r: 1.5 }), panel("z", 4, 13, 13, 27, 27, { r: 1, cls: "wire faint" }), ...corners("z", 4, 0, 0, 44, 40, 2.5, 0.8),
    box([35, 15, 4], [41, 21, 70], { r: 0.3 }),
    ...Array.from({ length: 6 }, (_, i): Part[] => [
      line([[35, 21.1, 6 + i * 10.6], [41, 21.1, 16.6 + i * 10.6]], { cls: "wire faint" }), line([[41.1, 15, 6 + i * 10.6], [41.1, 21, 16.6 + i * 10.6]], { cls: "wire faint" }),
    ]).flat(),
    box([28, 18, 52], [35, 20, 54], { r: 0.3 }), box([28, 18, 36], [35, 20, 38], { r: 0.3 }),
    ...all([
      mesh(RK.body, { at: [20, 20, 0], crease: 40 }),
      line(arc([20, 20, 30], 8.05, -45, 135, "xy", 16), { cls: "wire faint" }), line(arc([20, 20, 16], 8.05, -45, 135, "xy", 16), { cls: "wire faint" }),
      ...[15, 135, 255].map((a): Part => mesh(RK.fin, { rz: a, at: [20 + 7.6 * Math.cos((a * Math.PI) / 180), 20 + 7.6 * Math.sin((a * Math.PI) / 180), 11], crease: 50 })),
      cyl([20 + 8 * Math.cos(0.785), 20 + 8 * Math.sin(0.785), 37], 2.4, 0.6, { axis: "y", n: 16 }),
    ], { pose: go, hi: on }),
    face([[16, 20, 6], [24, 20, 6], [22, 20, -2], [20, 20, -8], [18, 20, -2]], { cls: "glow", pose: go, hi: on }),
  ],
});

/* Gondola: a cable car with its hanger and grip riding between lattice pylons; it rides toward the pointer's side. */
export const gondola = (): Spec => {
  const pylon = (x: number, h: number): Part[] => [
    box([x - 4, 4, 0], [x + 4, 16, 1.4], { r: 0.4 }),
    box([x - 2, 8, 1.4], [x + 2, 12, h], { r: 0.3 }),
    ...Array.from({ length: Math.floor((h - 2) / 8) }, (_, i): Part => line([[x - 2, 12.1, 2 + i * 8], [x + 2, 12.1, 10 + i * 8]], { cls: "wire faint" })),
    box([x - 1, 4, h], [x + 1, 16, h + 2], { r: 0.3 }), cyl([x, 10, h + 2], 1.6, 1, { axis: "y", n: 14 }),
  ];
  return {
    id: "gondola", label: "A cable car that rides along its cable toward the side the pointer is on.",
    act: { k: "side", c: [50, 10, 40] },
    parts: [
      ...pylon(1, 78), ...pylon(99, 21),
      line([[1, 10, 81], [99, 10, 24]]),
      ...all([
        cyl([50, 10, 51], 2, 2, { axis: "y", n: 12 }), box([47, 9, 48], [53, 11, 50], { r: 0.4 }),
        rod([50, 10, 48.4], [50, 10, 41], 0.8, "#3a3d42"),
        box([37, 2, 39], [63, 18, 41], { r: 1.6 }),
        box([38, 1, 17], [62, 19, 39], { r: 4 }),
        panel("y", 19, 40.5, 27, 49, 37, { r: 1 }), panel("y", 19, 51, 27, 59.5, 37, { r: 1 }), panel("x", 62, 3.5, 27, 16.5, 37, { r: 1 }),
        trace("y", 19, [[50, 18], [50, 37]], { cls: "wire faint" }), trace("y", 19, [[39, 24], [61, 24]], { cls: "wire faint" }),
        disc("x", 62, 10, 21, 1.6, { cls: "wire faint", n: 10 }),
      ], { pose: (v) => ({ t: [32 * v, 0, -18.6 * v] }), hi: (v) => Math.abs(v) > 0.6 }),
    ],
  };
};

/* Coins: five stacks of milled coins whose top coins hop up, one stack after another, as far as the pointer. */
export const coins = (): Spec => ({
  id: "coins", label: "Five stacks of coins whose top coins hop up, one stack after another, as far as the pointer.",
  act: { k: "sweep", from: [0, 10, 10], to: [90, 10, 10], n: 5 },
  parts: Array.from({ length: 5 }, (_, i): Part[] => { const x = 8 + i * 18 + ((i * 7) % 3) - 1, y = 10 + ((i * 5) % 3) - 1, n = 3 + ((i * 3) % 5), o = { u: i, pose: lift(10) , paint: i % 2 ? "#b8733f" : "#c3c8cd" }; // pennies on every other stack, silver on the rest
    return [
      ...Array.from({ length: n }, (_, k): Part => cyl([x + ((k * 3) % 2) * 0.4, y, k * 2.6], 7, 2.6, { n: 36, paint: o.paint })),
      cyl([x, y, n * 2.6], 7, 2.6, { n: 36, ...o, hi: on }),
      disc("z", n * 2.6 + 2.6, x, y, 5.6, { cls: "wire faint", n: 30, ...o }), disc("z", n * 2.6 + 2.6, x, y, 2.4, { cls: "wire faint", n: 16, ...o }),
      ...Array.from({ length: 9 }, (_, k): Part => { const t = ((-40 + k * 20) * Math.PI) / 180; return line([[x + 7.05 * Math.cos(t), y + 7.05 * Math.sin(t), n * 2.6 + 0.4], [x + 7.05 * Math.cos(t), y + 7.05 * Math.sin(t), n * 2.6 + 2.2]], { cls: "wire faint", ...o }); }),
    ]; }).flat(),
});

/* Bulbs: a festoon string of bulbs in sockets between two posts; they light up along the wire as far as the pointer. */
const sag = (t: number): V3 => [t * 100, 10, 52 - 22 * Math.sin(Math.PI * t)];
export const bulbs = (): Spec => ({
  id: "bulbs", label: "A string of party bulbs that light up along the wire as far as the pointer.",
  act: { k: "sweep", from: [0, 10, 40], to: [100, 10, 40], n: 8 },
  parts: [
    ...[-1, 101].flatMap((x): Part[] => [box([x - 2, 8, 0], [x + 2, 12, 56], { r: 0.5 }), box([x - 2.6, 7.4, 56], [x + 2.6, 12.6, 57.4], { r: 0.4, paint: "#3a3d42" }), cyl([x, 10, -1], 3.6, 1, { n: 16, paint: "#3a3d42" })]),
    line(Array.from({ length: 25 }, (_, i) => sag(i / 24))),
    ...Array.from({ length: 8 }, (_, i): Part[] => { const p = sag((i + 0.6) / 8.2), x = p[0], z = p[2], paint = ["#d8352a", "#f2c230", "#4caf50", "#2f8fd8", "#f07a1c", "#e05aa0"][i % 6];
      return [
        cyl([x, 10, z - 4.4], 1.4, 4.4, { n: 12, paint: "#3a3d42" }), cyl([x, 10, z - 5.6], 1.9, 1.2, { n: 14, paint: "#3a3d42" }),
        cyl([x, 10, z - 8], 2.6, 2.4, { n: 18, u: i, hi: on, lamp: true, paint }), cyl([x, 10, z - 12], 3.4, 4, { n: 22, u: i, hi: on, lamp: true, paint }), cyl([x, 10, z - 13.4], 2.4, 1.4, { n: 18, u: i, hi: on, lamp: true, paint }),
        line([[x - 0.8, 12.2, z - 6], [x - 0.8, 12.2, z - 10], [x + 0.8, 12.2, z - 10], [x + 0.8, 12.2, z - 6]], { cls: "wire faint", u: i, hi: on }),
      ]; }).flat(),
  ],
});

/* Pencils: painted hexagonal pencils, sharpened to bare wood and a graphite point, leaning on the rim of an open cup; the pencil under the pointer rises out of it. */
const PENCILS: [number, number, number, string][] = [ // where each crosses the rim (across the view, then toward it), how long it is, and its paint
  [-1, -9, 52, "#2f6fb0"], [-9, -3, 47, "#f2b71f"], [8.6, -3, 50, "#c8322a"], [4, 4, 44, "#f2b71f"], [-4.6, 5.5, 41, "#3a8a4c"],
];
export const pencils = (): Spec => ({
  id: "pencils", label: "A pencil cup: the pencil under the pointer rises out of it.",
  act: { k: "pick", from: [10, 24, 44], to: [26, 8, 44], n: 5 },
  parts: [
    mesh(PC.cup, { at: [18, 16, 0], crease: 50 }),
    line(arc([18, 16, 26], 15.25, -44, 134, "xy", 16), { cls: "wire faint", on: true }), line(arc([18, 16, 3], 15.25, -44, 134, "xy", 16), { cls: "wire faint", on: true }),
    // in the mouth of the cup, far ones first: each is seen only above the front of the rim
    ...PENCILS.flatMap(([u, w, h, paint], i): Part[] => {
      const k = Math.SQRT1_2, dx = (u + w) * k, dy = (w - u) * k, r = Math.hypot(dx, dy), foot: V3 = [18 - dx * 0.2, 16 - dy * 0.2, 2];
      const clip = [...arc([18, 16, 30], 14.2, -45, 135, "xy", 24), ...[[-1, 30], [-1, 120], [1, 120], [1, 30]].map(([d, z]): V3 => [18 + d * 60, 16 - d * 60, z])];
      const o = { on: true, clip, u: PENCILS.filter((q) => q[0] < u).length, pose: (v: number): Pose => ({ axis: [-dy / r, dx / r, 0], at: foot, deg: (Math.atan2(r * 1.2, 28) * 180) / Math.PI, t: [0, 0, 11 * v] }) };
      return [
        cyl([foot[0], foot[1], 2], 1.8, h, { n: 6, paint, ...o, hi: on }),
        mesh(PC.wood, { at: [foot[0], foot[1], 2 + h], crease: 60, paint: "#e6c190", ...o }),
        mesh(PC.lead, { at: [foot[0], foot[1], 7.6 + h], crease: 60, paint: "#2b2d31", ...o }),
      ];
    }),
  ],
});

/* Dice: a pair of dice with pips on every face that hop and turn over as the pointer nears. */
const face3: [number, number][][] = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
const die = (x: number, y: number, k: number, top: number, fx: number, fy: number): Part[] => {
  const o = { pose: (v: number): Pose => ({ axis: "z", at: [x + 7, y + 7, 0], deg: 90 * v * k, t: [0, 0, 10 * Math.sin(Math.PI * v)] }) }, d = 3.6;
  return [
    box([x, y, 0], [x + 14, y + 14, 14], { r: 2.5, ...o, hi: on }),
    ...face3[top - 1].map(([a, b]): Part => disc("z", 14, x + 7 + a * d, y + 7 + b * d, 1.1, { n: 10, ...o })),
    ...face3[fx - 1].map(([a, b]): Part => disc("x", x + 14, y + 7 + a * d, 7 + b * d, 1.1, { n: 10, ...o })),
    ...face3[fy - 1].map(([a, b]): Part => disc("y", y + 14, x + 7 + a * d, 7 + b * d, 1.1, { n: 10, ...o })),
    // the far faces too (opposite faces add up to seven): a quarter turn brings one round to face you
    ...face3[6 - fx].map(([a, b]): Part => disc("x", x, y + 7 + a * d, 7 + b * d, 1.1, { n: 10, side: "-x", ...o })),
    ...face3[6 - fy].map(([a, b]): Part => disc("y", y, x + 7 + a * d, 7 + b * d, 1.1, { n: 10, side: "-y", ...o })),
  ];
};
export const dice = (): Spec => ({
  id: "dice", label: "A pair of dice that hop and turn over as the pointer nears.",
  act: { k: "near", c: [20, 14, 8] },
  parts: [face([[-6, -6, 0], [46, -6, 0], [46, 32, 0], [-6, 32, 0]], { cls: "wire faint" }), ...die(0, 4, 1, 5, 3, 1), ...die(24, 10, -1, 6, 2, 4)],
});

/* Podium: a winners' podium with numbered steps and a trophy on each; the trophy on the step under the pointer rises. */
const numerals: Record<number, [number, number][][]> = { 1: [[[-0.6, 0.6], [0, 1], [0, -1]]], 2: [[[-0.8, 0.6], [0, 1], [0.8, 0.5], [-0.8, -1], [0.8, -1]]], 3: [[[-0.8, 1], [0.8, 1], [0, 0], [0.8, -0.5], [0, -1], [-0.8, -0.8]]] };
export const podium = (): Spec => ({
  id: "podium", label: "A winners' podium: the trophy on the step under the pointer rises.",
  act: { k: "pick", from: [0, 10, 30], to: [72, 10, 30], n: 3 },
  parts: [[0, 16, 2], [24, 28, 1], [48, 10, 3]].flatMap(([x, h, n], i): Part[] => { const o = { u: i, pose: lift(8) }, cx = x + 12;
    return [
      box([x, 0, 0], [x + 24, 22, h], { r: 0.5 }), trace("y", 22, [[x + 1, h - 2], [x + 23, h - 2]], { cls: "wire faint" }),
      ...numerals[n].map((s): Part => trace("y", 22, s.map(([a, b]) => [cx + a * 2.4, h * 0.45 + b * 3.4] as [number, number]))),
      box([cx - 4, 7, h], [cx + 4, 15, h + 2.4], { r: 0.5, ...o }),
      cyl([cx, 11, h + 2.4], 1, 4, { n: 10, ...o }), cyl([cx, 11, h + 6.4], 2.4, 1, { n: 14, ...o }),
      cyl([cx, 11, h + 7.4], 3.4, 2, { n: 18, ...o, hi: on }), cyl([cx, 11, h + 9.4], 5, 5, { n: 24, ...o, hi: on }), cyl([cx, 11, h + 14.4], 5.6, 0.8, { n: 24, ...o }),
      crook(cx - 5, 11, h + 11.5, 1.2, 2.6, 90, 270, o), crook(cx + 5, 11, h + 11.5, 1.2, 2.6, -90, 90, o),
    ]; }),
});

/* Thermometer: a wall thermometer on an arched plaque with a scale; its column rises to the pointer's height. */
export const thermometer = (): Spec => ({
  id: "thermometer", label: "A thermometer whose column rises to the height of the pointer.",
  act: { k: "sweep", from: [10, 8, 12], to: [10, 8, 74], n: 10 },
  parts: [
    face([[0, 6, 0], [20, 6, 0], [20, 6, 74], ...arc([10, 6, 74], 10, 0, 180, "xz", 14).slice(1), [0, 6, 74]].map((p): V3 => [p[0], 6, p[2]]), { bias: 1 }),
    box([0, 0, 0], [20, 6, 74], { r: 0.6 }), cyl([10, 0, 74], 10, 6, { axis: "y", n: 32 }),
    disc("y", 6, 10, 78, 1.4, { cls: "wire faint", n: 10 }),
    mesh(TH.glass, { at: [10, 7.4, 10], cls: "glass", crease: 60, bias: 2 }),
    disc("y", 10.8, 10, 10, 2.6, { cls: "wire bright", n: 18, bias: 3 }),
    ...Array.from({ length: 10 }, (_, i): Part => box([8.8, 8.2, 13 + i * 6], [11.2, 9.4, 19 + i * 6], { r: 0.3, u: i, hi: on, bias: 3 })),
    ...Array.from({ length: 21 }, (_, i): Part => trace("y", 6, [[13.4, 17 + i * 3], [i % 2 ? 14.8 : 16.4, 17 + i * 3]], { cls: "wire faint" })),
    ...Array.from({ length: 21 }, (_, i): Part => trace("y", 6, [[6.6, 17 + i * 3], [i % 2 ? 5.2 : 3.6, 17 + i * 3]], { cls: "wire faint" })),
    ...[0, 1, 2, 3, 4, 5].map((i): Part => trace("y", 6, [[17.2, 16 + i * 12], [18.4, 18 + i * 12]], { cls: "wire faint" })),
  ],
});

/* Sprinkler: a rotary lawn sprinkler on a sled with its hose; its fan of droplets turns toward the pointer. */
/** Arcs of droplets thrown from a nozzle at x0 (k: which way) to reach r, spread across the angles in degrees. */
const spray = (x0: number, k: number, r: number, spread: number[], cls: string): Part[] => spread.flatMap((a) => {
  const t = (a * Math.PI) / 180, at = (u: number): V3 => [x0 + k * r * u * Math.cos(t), 30 + r * u * Math.sin(t), 14 + r * 0.9 * u - (14 + r * 0.9) * u * u];
  return Array.from({ length: 9 }, (_, i): Part => line([at(0.08 + i * 0.11), at(0.12 + i * 0.11)], { cls }));
});
export const sprinkler = (): Spec => ({
  id: "sprinkler", label: "A lawn sprinkler that turns its spray toward the pointer.",
  act: { k: "aim", c: [30, 30, 0] }, rest: [45],
  parts: [
    face([[0, 0, 0], [60, 0, 0], [60, 60, 0], [0, 60, 0]], { cls: "wire faint" }),
    ...Array.from({ length: 14 }, (_, i): Part => { const x = 4 + ((i * 17) % 52), y = 4 + ((i * 29) % 52); return line([[x, y, 0], [x - 0.6, y, 1.6]], { cls: "wire faint" }); }),
    box([20, 24, 0], [40, 26, 1.6], { r: 0.8 }), box([20, 34, 0], [40, 36, 1.6], { r: 0.8 }), box([26, 24, 1.6], [34, 36, 3], { r: 1 }),
    line([[30, 36, 1.5], [28, 46, 0.6], [16, 56, 0.6], [-4, 58, 0.6]], { cls: "wire rim" }), cyl([30, 36, 1.5], 1.4, 3, { axis: "y", n: 12 }),
    cyl([30, 30, 3], 4, 4, { n: 22 }), cyl([30, 30, 7], 1.4, 5, { n: 12 }),
    ...all([
      cyl([30, 30, 12], 2.6, 2, { n: 16 }),
      box([16, 29.2, 12.6], [44, 30.8, 13.8], { r: 0.5 }), cyl([44, 30, 12.4], 1.2, 2.4, { n: 10 }), cyl([16, 30, 12.4], 1.2, 2.4, { n: 10 }),
      ...spray(44.5, 1, 22, [-20, -10, 0, 10, 20], "wire"), ...spray(15.5, -1, 18, [-12, 0, 12], "wire faint"),
    ], { pose: turnZ([30, 30, 0]) }),
  ],
});

/* Swing: an A-frame garden swing with chains and a plank seat that swings toward the side the pointer is on. */
const sw = (v: number): Pose => ({ axis: "x", at: [20, 10, 51], deg: 32 * v });
export const swing = (): Spec => ({
  id: "swing", label: "A garden swing whose seat swings toward the side the pointer is on.",
  act: { k: "side", c: [20, 10, 30] },
  parts: [
    ...[-1, 41].flatMap((x): Part[] => [
      rod([x, -6, 0.6], [x, 9, 51], 1, "#8b5a33"),
      rod([x, 26, 0.6], [x, 11, 51], 1, "#8b5a33"),
      box([x - 1, 2, 22], [x + 1, 18, 24], { r: 0.4 }),
      box([x - 2, -8, 0], [x + 2, -4, 1], { r: 0.4 }), box([x - 2, 24, 0], [x + 2, 28, 1], { r: 0.4 }),
    ]),
    box([-4, 8.6, 51], [44, 11.4, 54.4], { r: 0.6 }),
    ...[12, 28].map((x): Part => line(arc([x, 10, 50.4], 1, 0, 360, "xz", 10), { cls: "wire" })),
    ...all([
      ...[12, 28].map((x): Part => line([[x, 10, 49.4], [x, 10, 14.4]], { cls: "wire dash" })),
      ...[12, 28].map((x): Part => line([[x, 10, 49.4], [x, 10, 14.4]], { cls: "wire faint" })),
      box([8, 6, 12], [32, 14, 14.4], { r: 0.8 }),
      ...strokes("z", 14.4, 9, 7.6, 31, 12.4, 2),
    ], { pose: sw, hi: (v) => Math.abs(v) > 0.6 }),
  ],
});

/* Car: a hatchback in real proportions, with glass, lamps and wheels in their arches, that drives along the road toward the side the pointer is on. */
/** The cabin: rings of a rounded rectangle, from the waist up to the roof, each [z, x0, x1, y0, y1, corner radius]. */
const CABIN: [number, number, number, number, number, number][] = [[14.6, 11.5, 54, 2.2, 25.8, 2.5], [21.6, 16.5, 41, 4.7, 23.3, 2.5], [22.6, 19, 38.5, 6.7, 21.3, 2]];
const cabin = () => {
  const N = 16, v: number[] = [], f: number[] = [];
  for (const [z, x0, x1, y0, y1, r] of CABIN) for (let i = 0; i < N; i++) {
    const c = Math.floor(i / 4), t = ((c * 90 + (i % 4) * 30) * Math.PI) / 180;
    v.push((c === 0 || c === 3 ? x1 - r : x0 + r) + r * Math.cos(t), (c < 2 ? y1 - r : y0 + r) + r * Math.sin(t), z);
  }
  for (let k = 0; k < CABIN.length - 1; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = k * N + i, b = k * N + j; f.push(a, b, b + N, a, b + N, a + N); }
  const cap = (o: number, up: boolean) => { for (let i = 1; i < N - 1; i++) f.push(o, o + (up ? i : i + 1), o + (up ? i + 1 : i)); };
  cap(0, false); cap(2 * N, true);
  return { v, f };
};
/** A point on the cabin's near side (x, z) and on its windscreen (y, z), which both lean in toward the roof. */
const lean = (z: number) => (z - 14.6) / 7;
const onSide = (x: number, z: number): V3 => [x, 25.9 - 2.5 * lean(z), z], onScreen = (y: number, z: number): V3 => [54.1 - 13 * lean(z), y, z];
export const car = (): Spec => {
  const RUBBER = "#1d1f22", GLASS = "#3d5262", BLACK = "#24272b", at = (xs: [number, number][], g: (a: number, b: number) => V3) => xs.map(([a, b]) => g(a, b));
  const arch = (x: number): Part => face(arc([x, 27.06, 4.9], 6, 0, 180, "xz", 16), { paint: "#131417", side: "y", bias: 20 });
  return {
    id: "car", label: "A little car that drives along the road toward the side the pointer is on.",
    act: { k: "side", c: [40, 14, 10] },
    parts: [
      face([[-12, -8, 0], [92, -8, 0], [92, 36, 0], [-12, 36, 0]], { cls: "wire faint ground", bias: -300 }),
      line([[-12, 34, 0], [92, 34, 0]], { cls: "wire ground", bias: -300 }),
      ...[0, 1, 2, 3].map((i): Part => face([[-8 + i * 27, 13.5, 0.1], [4 + i * 27, 13.5, 0.1], [4 + i * 27, 14.5, 0.1], [-8 + i * 27, 14.5, 0.1]], { cls: "wire faint ground", bias: -290 })),
      ...all([
        ...[20.5, 59.5].flatMap((x): Part[] => [cyl([x, 2, 4.9], 4.9, 5, { axis: "y", paint: RUBBER, bias: -90 }), cyl([x, 21.5, 4.9], 4.9, 5.4, { axis: "y", paint: RUBBER, bias: -80 })]),
        mesh(CR.body, { crease: 40 }),
        // near side: arches, wheels, sill, doors
        ...[20.5, 59.5].flatMap((x): Part[] => [arch(x),
          cyl([x, 27.1, 4.9], 4.9, 0.5, { axis: "y", paint: RUBBER, bias: 30 }), cyl([x, 27.6, 4.9], 3.2, 0.2, { axis: "y", paint: "#c3c8cd", bias: 34 }),
          ...[0, 1, 2, 3, 4].map((k): Part => { const t = (k * 72 + 18) * Math.PI / 180, w = 0.42, c = (r: number, d: number): V3 => [x + r * Math.cos(t + d), 27.9, 4.9 + r * Math.sin(t + d)]; return face([c(1.1, w), c(2.7, w * 0.8), c(2.7, -w * 0.8), c(1.1, -w)], { paint: "#5a6067", bias: 38 }); })]),
        trace("y", 27, [[27.5, 5.2], [52.5, 5.2]], { cls: "wire", bias: 20 }),
        trace("y", 27, [[36.5, 14.9], [36.5, 5.2]], { cls: "wire", bias: 20 }), trace("y", 27, [[52, 14.6], [52, 8]], { cls: "wire", bias: 20 }), trace("y", 27, [[20.5, 14.9], [22, 11.6], [27, 9.4]], { cls: "wire faint", bias: 20 }),
        panel("y", 27, 30.6, 12.2, 34.6, 13.2, { r: 0.4, bias: 22, paint: "#8f211b" }), panel("y", 27, 46, 12.2, 50, 13.2, { r: 0.4, bias: 22, paint: "#8f211b" }),
        // the cabin and its glass
        mesh(cabin(), { crease: 50, bias: 10, paint: "#c8322a" }),
        face(at([[16.6, 15.6], [35.2, 15.6], [35.2, 20.8], [20, 20.8]], onSide), { paint: GLASS, bias: 40 }),
        face(at([[37.4, 15.6], [50, 15.6], [40.4, 20.8], [37.4, 20.8]], onSide), { paint: GLASS, bias: 40 }),
        face(at([[4.4, 15.5], [23.6, 15.5], [21.6, 20.9], [6.4, 20.9]], onScreen), { paint: GLASS, bias: 40 }),
        face(at([[17, 15.8], [20, 15.8], [14.6, 20.7], [11.6, 20.7]], onScreen), { paint: "#6f8799", bias: 42 }),
        box([47.6, 26.2, 15.6], [50.2, 28.6, 17.6], { r: 0.8, paint: "#c8322a", bias: 60 }),
        // the bonnet's shut line, then the front: lamps, grille, bumper and plate
        line([[69.4, 5.4, 12.5], [54.6, 4.6, 14.8]], { cls: "wire faint", bias: 30 }), line([[69.4, 22.6, 12.5], [54.6, 23.4, 14.8]], { cls: "wire faint", bias: 30 }),
        panel("x", 72, 7.6, 8, 11.4, 10, { r: 0.8, paint: "#fdf3cf", bias: 30 }), panel("x", 72, 16.6, 8, 20.4, 10, { r: 0.8, paint: "#fdf3cf", bias: 30 }),
        panel("x", 72, 11.9, 8.2, 16.1, 9.8, { r: 0.3, paint: BLACK, bias: 30 }),
        panel("x", 72, 8.4, 4.6, 19.6, 6.4, { r: 0.6, paint: BLACK, bias: 30 }), panel("x", 72, 11.8, 5.6, 16.2, 7.2, { paint: "#f4f4f1", bias: 34 }),
      ], { pose: (v) => ({ t: [18 * v, 0, 0] }) }),
    ],
  };
};

/* Wheelbarrow: a wheelbarrow with a rounded pressed tray of soil, tube handles and legs; it tips its load forward over the wheel as the pointer nears. */
const dump = (v: number): Pose => ({ axis: "y", at: [50, 14, 6], deg: 40 * v });
export const wheelbarrow = (): Spec => ({
  id: "wheelbarrow", label: "A wheelbarrow that tips its load forward over the wheel as the pointer nears.",
  act: { k: "near", c: [30, 14, 16] },
  parts: [
    mesh(WB.tyre, { at: [50, 14, 6], crease: 60 }), disc("y", 15.5, 50, 6, 2.6, { cls: "wire faint", n: 16, side: "y" }), cyl([50, 15.5, 6], 1, 1, { axis: "y", n: 10 }),
    ...all([
      mesh(WB.tray, { crease: 40 }),
      mesh(WB.soil, { crease: 60, hi: on }),
      cyl([-14, 5, 17], 1.1, 66, { axis: "x", n: 12 }), cyl([-14, 23, 17], 1.1, 66, { axis: "x", n: 12 }),
      cyl([-16, 5, 17], 1.6, 9, { axis: "x", n: 14 }), cyl([-16, 23, 17], 1.6, 9, { axis: "x", n: 14 }),
      box([14, 4.2, 0], [15.8, 5.8, 17], { r: 0.6 }), box([14, 22.2, 0], [15.8, 23.8, 17], { r: 0.6 }), box([12.4, 3.6, 0], [17.4, 6.4, 0.8], { r: 0.4 }), box([12.4, 21.6, 0], [17.4, 24.4, 0.8], { r: 0.4 }),
      box([47, 4.4, 6], [53, 5.6, 17], { r: 0.4 }), box([47, 22.4, 6], [53, 23.6, 17], { r: 0.4 }),
    ], { pose: dump }),
  ],
});
