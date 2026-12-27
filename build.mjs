// node build.mjs: dist/linework.js (every drawing) and dist/<name>.js (one each), then a copy of dist for the site in docs/lib.
import { build } from "esbuild";
import { cpSync, rmSync, readFileSync } from "node:fs";
const NAMES = JSON.parse(readFileSync("catalog.json", "utf8")).map((d) => d.id);
const common = { bundle: true, format: "esm", minify: true, target: "es2020", legalComments: "eof", banner: { js: "/*! Linework, MIT, by Hammad Ashraf: github.com/hammadashraf96/linework. Engine from Hairline, MIT, by Lucas Marques: github.com/lucasmarkes/hairline. */" }, logLevel: "warning", pure: ["box", "cyl", "face", "line", "shell", "lift", "slide", "hinge"] };
rmSync("dist", { recursive: true, force: true });
await Promise.all([
  build({ ...common, entryPoints: ["src/index.ts"], outfile: "dist/linework.js" }),
  ...NAMES.map((n) => build({ ...common, entryPoints: [`src/figures/${n}.entry.ts`], outfile: `dist/${n}.js` })),
]);
rmSync("docs/lib", { recursive: true, force: true });
cpSync("dist", "docs/lib", { recursive: true });
console.log("built", NAMES.length + 1, "files");
