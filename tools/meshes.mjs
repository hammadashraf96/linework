// Builds the rounded shapes: every src/meshes/<name>.whittle is a script in Whittle, our own language for solid models
// (tools/whittle, shared with 3D Designs), and each part in it is packed into src/meshes/<name>.ts.
// Usage: node tools/meshes.mjs [names...]
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { run } from "./whittle/whittle.js";

const dir = new URL("../src/meshes/", import.meta.url), only = process.argv.slice(2);

/* A shape is packed small: how many corners and triangles it has, then each corner's place in hundredths as the change
   from the corner before, then each triangle as its first corner's change from the triangle before and its other two
   corners' distance from its first. Every number is made positive (0, -1, 1, -2 become 0, 1, 2, 3) and written seven
   bits to a byte, and the whole is base64 text. scene.ts unpacks it. */
function pack(points, triangles) {
  const bytes = [];
  const put = (n) => { n = n < 0 ? -2 * n - 1 : 2 * n; for (; n > 127; n = Math.floor(n / 128)) bytes.push((n % 128) + 128); bytes.push(n); };
  put(points.length); put(triangles.length);
  let last = [0, 0, 0], first = 0;
  for (const p of points) { p.forEach((n, i) => put(n - last[i])); last = p; }
  for (const [a, b, c] of triangles) { put(a - first); put(b - a); put(c - a); first = a; }
  return Buffer.from(bytes).toString("base64");
}

/** Corners that are the same to a hundredth become one, and triangles left with no area go. */
function weld({ points, tris }) {
  const seen = new Map(), kept = [], at = points.map((p) => {
    const q = p.map((n) => Math.round(n * 100) || 0), key = q.join();
    if (!seen.has(key)) { seen.set(key, kept.length); kept.push(q); }
    return seen.get(key);
  });
  return { points: kept, tris: tris.map((t) => t.map((i) => at[i])).filter(([a, b, c]) => a !== b && b !== c && c !== a) };
}

for (const file of readdirSync(dir).filter((f) => f.endsWith(".whittle")).sort()) {
  const name = file.slice(0, -8);
  if (only.length && !only.includes(name)) continue;
  const { parts } = run(readFileSync(new URL(file, dir), "utf8"));
  let text = `/* Built from ${file} by tools/meshes.mjs. Do not edit: change the .whittle file and build again. */\n`, count = 0;
  for (const part of parts) {
    const shape = weld(part.mesh);
    text += `export const ${part.name} = { q: "${pack(shape.points, shape.tris)}" };\n`;
    count += shape.tris.length;
  }
  writeFileSync(new URL(name + ".ts", dir), text);
  console.log(name, parts.map((p) => p.name).join(" "), count, "triangles");
}
