// node tools/crafts.test.mjs: every craft draws clean SVG for a photo and for a dark logo on dark paper (which once came out blank).
import assert from "node:assert";
import { CRAFTS, toSvg } from "../docs/print/crafts.js";
const pic = (cutout) => ({ W: 1000, H: 700, cutout, light: (x) => (cutout ? 0.1 : x / 1000), solid: (x) => (cutout && x > 500 ? 0 : 1), rgb: (x) => (cutout ? [20, 20, 40] : [x / 4, 90, 160]) });
for (const craft in CRAFTS) for (const full of [true, false]) for (const cutout of [true, false]) {
  const svg = toSvg(pic(cutout), { craft, g: CRAFTS[craft].size[1], paper: "#12315e", ink: "#f3f6fb", full, words: "" }, { x: 300, y: 300, k: 1 });
  assert(!/NaN|undefined|Infinity/.test(svg), craft + " has a broken number");
  assert((svg.match(/<(path|circle|ellipse|text)/g) || []).length > 15, `${craft} is blank (full ${full}, cutout ${cutout})`);
}
console.log("crafts ok");
