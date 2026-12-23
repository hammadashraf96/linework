// Builds the meshes: every src/meshes/*.sculta is run through Sculta (https://github.com/wrong-nebula/sculta, GPL-3.0,
// used here only as a tool; none of it ships) and each named part becomes { v, f } in src/meshes/<file>.ts.
// Usage: SCULTA=/path/to/sculta/repo node tools/meshes.mjs [names...]
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const root = new URL("..", import.meta.url).pathname, dir = join(root, "src/meshes");
const sc = process.env.SCULTA ?? join(process.env.HOME, "sessions/sculta/repo");
const { loadSculta } = await import(pathToFileURL(join(sc, "lib/index.mjs")).href);
const eng = await loadSculta();
const want = process.argv.slice(2);
const r3 = (n) => Math.round(n * 1000) / 1000;
/* Sculta's booleans can leave the faces they cut wound the other way. Make every triangle agree with its neighbours
   (an edge is walked one way by one triangle and the other way by the next), then turn the whole mesh outward. */
function orient(v, f) {
  const nT = f.length / 3, by = new Map(), done = new Uint8Array(nT);
  for (let t = 0; t < nT; t++) for (let k = 0; k < 3; k++) { const a = f[3 * t + k], b = f[3 * t + ((k + 1) % 3)], key = a < b ? a + "," + b : b + "," + a; (by.get(key) ?? by.set(key, []).get(key)).push(t); }
  const has = (t, a, b) => { for (let k = 0; k < 3; k++) if (f[3 * t + k] === a && f[3 * t + ((k + 1) % 3)] === b) return true; return false; };
  for (let s0 = 0; s0 < nT; s0++) {
    if (done[s0]) continue;
    done[s0] = 1; const st = [s0], part = [s0];
    while (st.length) {
      const t = st.pop();
      for (let k = 0; k < 3; k++) {
        const a = f[3 * t + k], b = f[3 * t + ((k + 1) % 3)];
        for (const u of by.get(a < b ? a + "," + b : b + "," + a)) {
          if (u === t || done[u]) continue;
          if (has(u, a, b)) { const x = f[3 * u + 1]; f[3 * u + 1] = f[3 * u + 2]; f[3 * u + 2] = x; }
          done[u] = 1; st.push(u); part.push(u);
        }
      }
    }
    let vol = 0;
    for (const t of part) { const P = (i) => [v[3 * i], v[3 * i + 1], v[3 * i + 2]], a = P(f[3 * t]), b = P(f[3 * t + 1]), c = P(f[3 * t + 2]); vol += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
    if (vol < 0) for (const t of part) { const x = f[3 * t + 1]; f[3 * t + 1] = f[3 * t + 2]; f[3 * t + 2] = x; }
  }
}
/* A mesh is packed small: its vertex count and triangle count, then each vertex coordinate in hundredths as the change
   from the vertex before, then each triangle as its first corner's change from the triangle before and its other two
   corners' offsets from its first; every number zigzagged and written as a varint, the whole in base64. scene.ts unpacks it. */
function pack(v, f) {
  const out = [], put = (n) => { n = n >= 0 ? 2 * n : -2 * n - 1; while (n > 127) { out.push((n & 127) | 128); n = Math.floor(n / 128); } out.push(n); };
  put(v.length / 3); put(f.length / 3);
  const pv = [0, 0, 0];
  for (let i = 0; i < v.length; i += 3) for (let k = 0; k < 3; k++) { const q = Math.round(v[i + k] * 100); put(q - pv[k]); pv[k] = q; }
  let pa = 0;
  for (let t = 0; t < f.length; t += 3) { put(f[t] - pa); put(f[t + 1] - f[t]); put(f[t + 2] - f[t]); pa = f[t]; }
  return Buffer.from(out).toString("base64");
}
for (const file of readdirSync(dir).filter((f) => f.endsWith(".sculta"))) {
  const name = file.slice(0, -7);
  if (want.length && !want.includes(name)) continue;
  const code = readFileSync(join(dir, file), "utf8"), S = eng.createSession();
  S.setUnit("m");
  const ob = S.eval(code);
  if (ob.error || ob.ok === false) throw new Error(`${file}: ${JSON.stringify(ob).slice(0, 600)}`);
  const parts = [...code.matchAll(/^([a-z][a-z0-9_]*)\s*=/gim)].map((m) => m[1]).filter((p, i, a) => a.indexOf(p) === i);
  let out = `/* Built from ${file} by tools/meshes.mjs with Sculta. Do not edit: change the .sculta file and build again. */\n`;
  let tris = 0;
  for (const p of parts) {
    const obj = new TextDecoder().decode(S.exportBytes("obj", { part: p }));
    const v = [], f = [], key = new Map(), idx = [];
    for (const ln of obj.split("\n")) {
      const t = ln.trim().split(/\s+/);
      if (t[0] === "v") { const q = [r3(+t[1]), r3(+t[2]), r3(+t[3])], k = q.join(","); if (!key.has(k)) { key.set(k, v.length / 3); v.push(...q); } idx.push(key.get(k)); }
      else if (t[0] === "f") { const ids = t.slice(1).map((s) => idx[parseInt(s, 10) - 1]); for (let k = 1; k + 1 < ids.length; k++) if (ids[0] !== ids[k] && ids[k] !== ids[k + 1] && ids[0] !== ids[k + 1]) f.push(ids[0], ids[k], ids[k + 1]); }
    }
    orient(v, f);
    tris += f.length / 3;
    out += `export const ${p} = { q: "${pack(v, f)}" };\n`;
  }
  writeFileSync(join(dir, name + ".ts"), out);
  console.log(name, parts.join(" "), tris, "triangles");
  S.free();
}
