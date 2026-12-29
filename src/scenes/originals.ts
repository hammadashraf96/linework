import { box, cyl, face, line, lift, slide, hinge, on, type Spec, type V3, type Part, type Pose } from "../scene";
import { trace, panel, disc, strokes, screw, corners } from "./_kit";

const all = (parts: Part[], o: Partial<Part>): Part[] => parts.map((p) => ({ ...p, ...o }) as Part);
/* Seven-segment strokes for the digits 1 to 7, in a unit cell (0..1 wide, 0..2 high). */
const SEG: Record<number, [number, number][][]> = {
  1: [[[0.3, 1.6], [0.6, 2], [0.6, 0]]], 2: [[[0, 2], [1, 2], [1, 1], [0, 1], [0, 0], [1, 0]]], 3: [[[0, 2], [1, 2], [1, 0], [0, 0]], [[0.2, 1], [1, 1]]],
  4: [[[0, 2], [0, 1], [1, 1]], [[1, 2], [1, 0]]], 5: [[[1, 2], [0, 2], [0, 1], [1, 1], [1, 0], [0, 0]]], 6: [[[1, 2], [0, 2], [0, 0], [1, 0], [1, 1], [0, 1]]], 7: [[[0, 2], [1, 2], [0.4, 0]]],
};

/* Job board: a framed cork board of twelve postings, each pinned, with a logo, a title and lines; the cards near the pointer lift off it, the nearest most. */
const cardAt: V3[] = Array.from({ length: 12 }, (_, i): V3 => [12 + (i % 4) * 28, 12 + Math.floor(i / 4) * 24, 4]);
export const jobs = (): Spec => ({
  id: "jobs", label: "A board of twelve cards: the cards near the pointer lift off it, the nearest most.",
  act: { k: "field", at: cardAt.map(([x, y]): V3 => [x + 11, y + 8, 4]), R: 36 },
  parts: [
    box([-2, -2, 0], [122, 82, 4], { r: 1.2 }), box([0, 0, 4], [120, 80, 4.6], { r: 0.4 }),
    ...corners("z", 4.6, 0, 0, 120, 80, 3, 0.7),
    ...Array.from({ length: 16 }, (_, k): Part => disc("z", 4.62, 4 + ((k * 37) % 112), 4 + ((k * 23) % 72), 0.35, { cls: "wire faint", n: 5 })),
    ...cardAt.flatMap(([x, y], i): Part[] => { const o = { u: i, pose: (v: number): Pose => ({ t: [0, 0, 18 * v * v] }) }, z = 4.6, a = (((i * 7) % 5) - 2) * 0.4;
      return [
        box([x, y + a, z], [x + 22, y + 16 + a, z + 0.8], { r: 0.6, ...o, hi: (v) => v > 0.55 }),
        panel("z", z + 0.8, x + 2, y + 9.6 + a, x + 6, y + 13.6 + a, { r: 0.6, ...o }),
        trace("z", z + 0.8, [[x + 8, y + 12.6 + a], [x + 19, y + 12.6 + a]], o),
        trace("z", z + 0.8, [[x + 8, y + 10.4 + a], [x + 15, y + 10.4 + a]], { cls: "wire faint", ...o }),
        ...[6.6, 4.6, 2.6].map((b, k): Part => trace("z", z + 0.8, [[x + 2, y + b + a], [x + (k === 2 ? 12 : 20), y + b + a]], { cls: "wire faint", ...o })),
        cyl([x + 11, y + 16.4 + a, z + 0.8], 1.1, 1, { n: 10, ...o }), cyl([x + 11, y + 16.4 + a, z + 1.8], 0.5, 0.8, { n: 8, ...o }),
      ]; }),
  ],
});

/* Balance: a beam balance on a turned column with hanging pans, one job card on the left and a stack of three sheets on the right; it tips toward the pointer's side, the lower pan lit. */
const CX = 30, CY = 20, PIV = 74, L = 48, DROP = 34;
const beamTilt = (v: number) => (16 * v * Math.PI) / 180;
const panAt = (s: number) => (v: number): Pose => { const a = beamTilt(v); return { t: [s * L * (Math.cos(a) - 1), 0, -s * L * Math.sin(a)] }; };
export const scale = (): Spec => ({
  id: "scale", label: "A balance with a card on one pan and a stack on the other: it tips toward the side the pointer is on.",
  act: { k: "side", c: [CX, CY, PIV] },
  parts: [
    box([0, 0, 0], [60, 40, 4], { r: 1.6 }), box([3, 3, 4], [57, 37, 6], { r: 1 }),
    ...[[4, 4], [56, 4], [4, 36], [56, 36]].map(([x, y]): Part => cyl([x, y, -1.2], 2, 1.2, { n: 12 })),
    trace("y", 40, [[20, 2], [40, 2]], { cls: "wire faint" }),
    cyl([CX, CY, 6], 6, 3, { n: 26 }), cyl([CX, CY, 9], 4.4, 2, { n: 22 }), cyl([CX, CY, 11], 2.6, 56, { n: 16 }),
    ...[30, 50].map((z): Part => cyl([CX, CY, z], 3.2, 1.4, { n: 16 })),
    cyl([CX, CY, 67], 3.6, 2.4, { n: 18 }), box([CX - 2, CY - 4, 69.4], [CX + 2, CY + 4, 72], { r: 0.5 }),
    face([[CX - 1.4, CY + 2.2, 72], [CX + 1.4, CY + 2.2, 72], [CX, CY + 2.2, 84]], { cls: "wire" }),
    ...all([
      box([CX - L, CY - 1.4, PIV - 1.6], [CX + L, CY + 1.4, PIV + 1.6], { r: 0.8 }),
      box([CX - 4, CY - 1.6, PIV - 3], [CX + 4, CY + 1.6, PIV + 3], { r: 1 }),
      ...[-1, 1].map((s): Part => cyl([CX + s * (L - 1), CY, PIV + 1.6], 1.4, 1.4, { n: 10 })),
      face([[CX - 0.8, CY + 1.5, PIV + 3], [CX + 0.8, CY + 1.5, PIV + 3], [CX, CY + 1.5, PIV + 12]], { cls: "wire bright" }),
      ...Array.from({ length: 9 }, (_, k): Part => trace("y", CY + 1.45, [[CX - 32 + k * 8, PIV - 0.6], [CX - 32 + k * 8, PIV + (k % 4 === 0 ? 1.2 : 0.4)]], { cls: "wire faint" })),
    ], { pose: (v) => ({ axis: "y", at: [CX, CY, PIV], deg: 16 * v }) }),
    ...[-1, 1].flatMap((s): Part[] => { const ex = CX + s * L, pz = PIV - DROP, o = { pose: panAt(s) }, lit = { hi: (v: number) => s * v > 0.15 };
      const rim = [90, 210, 330].map((d): V3 => [ex + 15 * Math.cos((d * Math.PI) / 180), CY + 15 * Math.sin((d * Math.PI) / 180), pz + 2]);
      return [
        ...rim.map((p): Part => line([[ex, CY, PIV], p], { cls: "wire", ...o })),
        cyl([ex, CY, PIV - 2], 1.2, 2.4, { n: 10, ...o }),
        cyl([ex, CY, pz], 13, 1, { n: 40, ...o }), cyl([ex, CY, pz + 1], 15, 1.2, { n: 44, ...o, ...lit }),
        ...(s < 0
          ? [box([ex - 8, CY - 6, pz + 2.2], [ex + 8, CY + 6, pz + 3.2], { r: 0.8, ...o }), panel("z", pz + 3.2, ex - 6.4, CY + 1, ex - 3, CY + 4.4, { r: 0.4, ...o }),
            trace("z", pz + 3.2, [[ex - 1.6, CY + 3.6], [ex + 6, CY + 3.6]], o), ...[-0.4, -2.6, -4.6].map((b): Part => trace("z", pz + 3.2, [[ex - 6.4, CY + b], [ex + (b < -4 ? 2 : 6), CY + b]], { cls: "wire faint", ...o }))]
          : [0, 1, 2].flatMap((i): Part[] => [box([ex - 8 + i, CY - 6 + i * 0.6, pz + 2.2 + i * 1.6], [ex + 8 + i, CY + 6 + i * 0.6, pz + 3.6 + i * 1.6], { r: 0.8, ...o }),
            ...(i === 2 ? [0, 1, 2, 3].map((k): Part => trace("z", pz + 7.4, [[ex - 5, CY + 4 - k * 2.4], [ex + (k === 3 ? 3 : 7), CY + 4 - k * 2.4]], { cls: "wire faint", ...o })) : [])])),
      ]; }),
  ],
});

/* Resume: a resume on a leather desk pad beside a pen, with a photo, a name, contact lines and two sections; the line under the pointer runs out to full width and lights. */
const rows = [44, 41, 38, 35, 28, 25, 22, 19, 16, 13];
export const resume = (): Spec => ({
  id: "resume", label: "A resume on a desk pad: the lines under the pointer run out to full width and light up.",
  act: { k: "pick", from: [30, 44, 1], to: [30, 13, 1], n: rows.length },
  parts: [
    box([-8, -6, -2], [74, 72, 0], { r: 2 }), box([-6, -4, 0], [72, 70, 0.6], { r: 1.4 }),
    trace("z", 0.6, [[-4, -2], [70, -2], [70, 68], [-4, 68], [-4, -2]], { cls: "wire faint" }),
    face([[2, 4, 0.7], [58, 3, 0.7], [59, 65, 0.7], [3, 66, 0.7]]),
    panel("z", 0.75, 6, 52, 15, 62, { r: 0.6 }), disc("z", 0.8, 10.5, 58.6, 2.2, { cls: "wire faint", n: 12 }),
    trace("z", 0.8, [[6, 54], [8, 55.6], [13, 55.6], [15, 54]], { cls: "wire faint" }),
    trace("z", 0.8, [[19, 60], [44, 60]]), trace("z", 0.8, [[19, 58.8], [44, 58.8]]),
    ...[55.4, 53.2].map((b): Part => trace("z", 0.8, [[19, b], [38, b]], { cls: "wire faint" })),
    trace("z", 0.8, [[6, 48], [54, 48]], { cls: "wire" }), trace("z", 0.8, [[6, 31.4], [54, 31.4]], { cls: "wire" }),
    trace("z", 0.8, [[6, 47], [18, 47]], { cls: "wire faint" }), trace("z", 0.8, [[6, 30.4], [20, 30.4]], { cls: "wire faint" }),
    ...rows.flatMap((b, i): Part[] => { const x0 = 9, W = 44, s = W * 0.56, o = { u: i };
      return [
        disc("z", 0.8, 7, b, 0.5, { cls: "wire", n: 6, ...o, hi: on }),
        trace("z", 0.8, [[x0, b], [x0 + s, b]], { cls: "wire faint", ...o, hi: on }),
        trace("z", 0.82, [[x0, b], [x0 + W - s, b]], { cls: "wire faint", ...o, pose: slide(s, 0), hi: on }),
      ]; }),
    ...all([cyl([62, 14, 1.4], 1.2, 40, { axis: "y", n: 12 }), cyl([62, 54, 1.4], 1.2, 4, { axis: "y", n: 12 }), cyl([62, 58, 1.4], 0.6, 2, { axis: "y", n: 8 }), box([61.5, 14, 2.6], [62.5, 24, 3.2], { r: 0.2 })], {}),
  ],
});

/* Envelope: the back of an envelope standing on a desk, sealed with wax. As the pointer nears, the flap swings up and over the top,
   then the letter rises out of the pocket in front of it. (The flap belongs to the address sheet, so from the stamp side it would hide the letter.) */
export const envelope = (): Spec => {
  const part = (v: number, a: number, b: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const flap = (v: number): Pose => ({ axis: "x", at: [0, 0.4, 40], deg: 189 * part(v, 0, 0.6), t: [0, 1.9 * (1 - part(v, 0.2, 0.5)), 0] }); // clear of the letter before it moves
  const rise = (v: number): Pose => ({ t: [0, 0, 14 * part(v, 0.5, 1)] });
  return {
    id: "envelope", label: "An envelope: as the pointer nears, the flap swings open and a letter rises out.",
    act: { k: "near", c: [30, 2, 30] },
    parts: [
      face([[-14, -10, 0], [74, -10, 0], [74, 18, 0], [-14, 18, 0]], { cls: "wire faint" }),
      // the address sheet, at the back
      box([0, 0, 0], [60, 0.8, 40], { r: 0.3 }),
      // the letter
      ...all([
        face([[4, 1.2, 4], [56, 1.2, 4], [56, 1.2, 38], [4, 1.2, 38]], { paint: "#fbfaf6" }),
        ...[30, 26, 22, 18, 14].map((z, k): Part => line([[9, 1.25, z], [k === 4 ? 34 : 51, 1.25, z]], { cls: "wire faint", on: true })),
        line([[9, 1.25, 34], [22, 1.25, 34]], { cls: "wire", on: true }),
      ], { pose: rise, hi: on }),
      // the pocket: two side folds meeting in a V, and the bottom fold glued over them
      face([[60, 0.8, 0], [60, 2, 0], [60, 2, 40], [60, 0.8, 40]]),
      face([[0, 2, 0], [60, 2, 0], [60, 2, 40], [33, 2, 19], [27, 2, 19], [0, 2, 40]]),
      line([[0.6, 2.05, 0.4], [27, 2.05, 16.4], [30, 2.05, 17.4], [33, 2.05, 16.4], [59.4, 2.05, 0.4]], { cls: "wire", on: true }),
      // the flap: its wax seal outside, its patterned lining inside
      ...all([
        face([[0, 0.4, 40], [60, 0.4, 40], [33, 0.4, 14.4], [30, 0.4, 13], [27, 0.4, 14.4]]),
        face([[5, 0.35, 38.4], [55, 0.35, 38.4], [32, 0.35, 16.6], [30, 0.35, 15.8], [28, 0.35, 16.6]], { cls: "wire", paint: "#8ba3b8", side: "-y", on: true }),
        disc("y", 0.45, 30, 17.5, 3.4, { n: 22, paint: "#b3261e", side: "y", on: true }), disc("y", 0.5, 30, 17.5, 2.1, { cls: "wire faint", n: 18, paint: "#b3261e", side: "y", on: true }),
      ], { pose: flap, hi: on }),
    ],
  };
};

/* Door: a panelled door with a knob, hinges and a threshold in a wall with an architrave; it swings out toward you on its left-hand hinges as the pointer nears, and light from the room beyond falls on the floor. */
export const door = (): Spec => {
  const D = { pose: hinge("z", [10, 0, 0], 88) };
  const back = { side: "-y" as const }; // the door's back face, seen once it swings out
  return {
    id: "door", label: "A door in its frame: it swings open as the pointer nears, and light falls on the floor.",
    act: { k: "near", c: [25, 10, 30] },
    parts: [
      // the room beyond: its floor and back wall, with a picture on the wall
      face([[10, -12, 0], [40, -12, 0], [40, 0, 0], [10, 0, 0]], { cls: "wire faint" }),
      face([[10, -12, 0], [40, -12, 0], [40, -12, 60], [10, -12, 60]], { cls: "wire faint" }), panel("y", -12, 18, 30, 32, 46, { cls: "wire faint" }), panel("y", -12, 20, 32, 30, 44, { cls: "wire faint" }),
      // the wall, its top edge and end, and the skirting
      face([[-24, 0, 0], [10, 0, 0], [10, 0, 72], [-24, 0, 72]]), face([[40, 0, 0], [64, 0, 0], [64, 0, 72], [40, 0, 72]]), face([[10, 0, 60], [40, 0, 60], [40, 0, 72], [10, 0, 72]]),
      face([[-24, 0, 72], [64, 0, 72], [64, -4, 72], [-24, -4, 72]]), face([[64, 0, 0], [64, -4, 0], [64, -4, 72], [64, 0, 72]]),
      box([-24, 0, 0], [6, 1, 4], { r: 0.3, paint: "#7a4b2c" }), box([44, 0, 0], [64, 1, 4], { r: 0.3, paint: "#7a4b2c" }),
      // the architrave and the threshold
      box([6, 0, 0], [10, 2, 64], { r: 0.4 }), box([40, 0, 0], [44, 2, 64], { r: 0.4 }), box([6, 0, 60], [44, 2.2, 64], { r: 0.4 }),
      box([10, -1, 0], [40, 1.5, 1], { r: 0.3 }),
      // light from the room beyond, falling through the doorway on the floor
      face([[11, 1.5, 0.02], [40, 1.5, 0.02], [50, 34, 0.02], [12, 34, 0.02]], { cls: "wire faint", hi: (v) => v > 0.4 }),
      ...[0.35, 0.7].map((t): Part => line([[11 + t, 1.5 + 32.5 * t, 0.03], [40 + 10 * t, 1.5 + 32.5 * t, 0.03]], { cls: "wire faint", hi: (v) => v > 0.4 })),
      ...[8, 50].map((z): Part => box([9.4, 0.4, z], [10.6, 1.6, z + 5], { r: 0.3 })),
      // the door: two raised panels, a knob on a back plate and a keyhole
      ...all([
        box([10, -1, 0.4], [40, 1, 60], { r: 0.5 }),
        panel("y", 1, 14, 34, 36, 56, { r: 0.4 }), panel("y", 1, 15.4, 35.4, 34.6, 54.6, { cls: "wire faint" }),
        panel("y", 1, 14, 4, 36, 30, { r: 0.4 }), panel("y", 1, 15.4, 5.4, 34.6, 28.6, { cls: "wire faint" }),
        box([34.6, 1, 27], [37.4, 1.6, 33], { r: 0.4 }), cyl([36, 1.6, 30], 1.8, 2.2, { axis: "y", n: 14 }),
        disc("y", 1.6, 36, 26, 0.5, { n: 6 }),
        panel("y", -1.24, 14, 34, 36, 56, { r: 0.4, ...back }), panel("y", -1.24, 15.4, 35.4, 34.6, 54.6, { cls: "wire faint", ...back }),
        panel("y", -1.24, 14, 4, 36, 30, { r: 0.4, ...back }), panel("y", -1.24, 15.4, 5.4, 34.6, 28.6, { cls: "wire faint", ...back }),
        box([34.6, -1.6, 27], [37.4, -1, 33], { r: 0.4 }), cyl([36, -3.8, 30], 1.8, 2.2, { axis: "y", n: 14 }),
      ], { ...D, hi: on }),
    ],
  };
};

/* Form: a form on a clipboard standing in a slotted base: six labelled fields, each with placeholder text and a tick; every field above the pointer is filled in and ticked, and Submit lights when all are done. */
export const form = (): Spec => ({
  id: "form", label: "A form of six fields: every field above the pointer is filled in and ticked, and Submit lights when all are done.",
  act: { k: "sweep", from: [30, 2, 76], to: [30, 2, 22], n: 6 },
  parts: [
    face([[-6, -4, 0], [66, -4, 0], [66, 12, 0], [-6, 12, 0]], { cls: "wire faint" }),
    box([-2, -1.5, 0], [62, 2, 5], { r: 1 }),
    box([0, 2, 0.5], [60, 4, 94], { r: 2 }),
    box([-2, 4, 0], [62, 7.5, 5], { r: 1 }), ...screw("y", 7.5, 6, 2.5, 0.7), ...screw("y", 7.5, 54, 2.5, 0.7),
    face([[4, 4.05, 8], [56, 4.05, 8], [56, 4.05, 86], [4, 4.05, 86]]),
    box([20, 4, 84], [40, 7, 92], { r: 1.6 }), cyl([30, 7, 88], 2, 1, { axis: "y", n: 14 }), box([24, 6, 81], [36, 7, 84], { r: 0.6 }),
    trace("y", 4.1, [[8, 79], [28, 79]]), trace("y", 4.1, [[8, 77.4], [24, 77.4]], { cls: "wire faint" }),
    ...Array.from({ length: 6 }, (_, i): Part[] => { const z = 69 - i * 9, o = { u: i };
      return [
        trace("y", 4.1, [[8, z + 4.4], [8 + 6 + ((i * 3) % 5), z + 4.4]], { cls: "wire faint" }),
        panel("y", 4.1, 8, z - 2.2, 44, z + 2.6, { r: 0.6, ...o, hi: on }),
        trace("y", 4.15, [[10, z + 0.2], [18 + ((i * 7) % 13), z + 0.2]], { cls: "wire faint", ...o, hi: on }),
        disc("y", 4.1, 49.5, z + 0.2, 2.4, { n: 16, ...o, hi: on }), trace("y", 4.15, [[48.2, z + 0.4], [49.2, z - 0.7], [51, z + 1.4]], { cls: "wire faint", ...o, hi: on }),
      ]; }).flat(),
    panel("y", 4.1, 18, 11, 42, 17, { r: 3, u: 5, hi: (v) => v > 0.9 }), trace("y", 4.15, [[24, 14], [36, 14]], { cls: "wire faint", u: 5, hi: (v) => v > 0.9 }),
  ],
});

/* Steps: seven numbered wooden blocks standing as a stair on a plinth; every block up to the pointer rises and lights. */
export const steps = (): Spec => ({
  id: "steps", label: "Seven blocks standing as a stair: every block up to the pointer rises and lights.",
  act: { k: "sweep", from: [6, 12, 8], to: [102, 12, 50], n: 7 },
  parts: [
    box([-2, -2, -3], [114, 26, 0], { r: 1 }), ...strokes("y", 26, 0, -2.4, 112, -0.6, 3),
    ...Array.from({ length: 7 }, (_, i): Part[] => { const x = i * 16, h = 8 + i * 6, o = { u: i, pose: lift(6) };
      return [
        box([x, 0, 0], [x + 14, 24, h], { r: 1, ...o, hi: on }),
        trace("x", x + 14, [[1.4, h - 1.6], [22.6, h - 1.6]], { cls: "wire faint", ...o }),
        ...(SEG[i + 1] ?? []).map((s): Part => trace("y", 24, s.map(([a, b]): [number, number] => [x + 5 + a * 4, h / 2 - 4 + b * 2.6]), { ...o })),
        ...strokes("z", h, x + 2, 3, x + 12, 21, 2, "b", o),
      ]; }).flat(),
  ],
});
