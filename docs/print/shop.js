// The print shop's bench: pick a picture, a craft and two colors, and take the print away. Pictures never leave the browser.
// Copyright © 2026 Hammad Ashraf. License: https://hammadashraf96.github.io/linework/about.html#license
import { CRAFTS, W, onCanvas, print, read, show, toSvg } from "./crafts.js?v=1";
import { PICTURES, word } from "./pictures.js?v=1";

const $ = (id) => document.getElementById(id), all = (s) => [...document.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const PAPERS = [["#f8f4e9", "#1c2430", "Ink on cream"], ["#ffffff", "#c8321c", "Red on white"], ["#f7d24a", "#1a1a1a", "Black on yellow"], ["#12315e", "#f3f6fb", "White on blue"], ["#17171c", "#ffb454", "Amber on black"], ["#f6cfd4", "#1c5a4a", "Green on pink"], ["#dfeadd", "#5a2e8c", "Purple on mint"]];
const look = { craft: "inks", g: CRAFTS.inks.size[1], paper: PAPERS[0][0], ink: PAPERS[0][1], full: true, words: "Linework" };
let src = PICTURES.macaw[1](), strength = 0.5, name = "macaw", play = !still;
const canvas = $("print"), size = $("size"), press = show(canvas, src, look, { play, strength });

const say = (t) => { $("note").textContent = t; };
const pressed = (list, on) => list.forEach((b) => b.setAttribute("aria-pressed", on(b)));

// The twelve crafts, each showing the picture you picked
const samples = Object.entries(CRAFTS).map(([id, c]) => {
  const b = document.createElement("button"), v = document.createElement("canvas"), t = document.createElement("span");
  b.type = "button"; b.className = "craft"; b.dataset.craft = id; t.textContent = c.name; v.setAttribute("aria-hidden", "true"); b.append(v, t); $("crafts").append(b);
  b.addEventListener("click", () => pick(id));
  return [id, v];
});
let round = 0;
const proofs = () => { // one small print per frame, so the page never stops answering
  const me = ++round, s = read(src, { strength }), w = 220, side = Math.min(W, s.H); let i = 0;
  const next = () => {
    if (me !== round || i >= samples.length) return;
    const [id, v] = samples[i++], g = v.getContext("2d"), k = w / side;
    v.width = v.height = w; g.fillStyle = look.paper; g.fillRect(0, 0, w, w); g.setTransform(k, 0, 0, k, ((side - W) / 2) * k, ((side - s.H) / 2) * k);
    print(onCanvas(g), s, { ...look, craft: id, g: CRAFTS[id].size[1] * 1.75 });
    requestAnimationFrame(next);
  };
  next();
};

function pick(id, replay = true) {
  const c = CRAFTS[id]; say(""); look.craft = id; look.g = c.size[1];
  size.min = c.size[0]; size.max = c.size[2]; size.value = c.size[1];
  $("name").textContent = c.name; $("what").textContent = c.what; $("words-row").hidden = !c.words;
  pressed(all(".craft"), (b) => b.dataset.craft === id); label();
  press.set({ ...look }, null, null, replay);
}
const label = () => canvas.setAttribute("aria-label", `${CRAFTS[look.craft].name}: ${name === "yours" ? "your picture" : name === "word" ? `the word ${$("word").value || "Hello"}` : `a ${name}`}`);
const load = (img) => { src = img; press.set({}, src, strength, true); label(); proofs(); };
const ink = () => { press.set({ ...look }); proofs(); };

// Pictures
const pictures = all("[data-picture]");
const choose = (n) => { name = n; pressed(pictures, (b) => b.dataset.picture === n); $("word-row").hidden = n !== "word"; };
pictures.forEach((b) => b.addEventListener("click", () => {
  const n = b.dataset.picture;
  if (n === "yours") return $("file").click();
  choose(n); say(""); load(n === "word" ? word($("word").value) : PICTURES[n][1]());
}));
let typing = 0;
$("word").addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(() => name === "word" && load(word($("word").value)), 200); });
const take = async (file) => {
  if (!file) return;
  if (!file.type.startsWith("image/")) return say("That file isn't a picture. Try a JPG, PNG, WebP or SVG.");
  const url = URL.createObjectURL(file), img = new Image(); img.src = url;
  try {
    await img.decode();
    const iw = img.naturalWidth || 800, ih = img.naturalHeight || 800; // an SVG may have no size of its own
    if (iw / ih > 4 || ih / iw > 4) return say("That picture is too long and thin to print. Crop it closer to a square.");
    const k = Math.min(1, 1200 / Math.max(iw, ih)), c = document.createElement("canvas"); c.width = Math.max(1, iw * k); c.height = Math.max(1, ih * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    choose("yours"); say("Your picture stays in this browser."); load(c);
  } catch { say("This browser can't open that picture. Save it as a JPG or PNG and try again."); }
  finally { URL.revokeObjectURL(url); }
};
$("file").addEventListener("change", (e) => { take(e.target.files[0]); e.target.value = ""; });
const bed = $("bed");
addEventListener("dragover", (e) => { if ([...e.dataTransfer.types].includes("Files")) { e.preventDefault(); bed.classList.add("is-over"); } });
addEventListener("dragleave", (e) => { if (!e.relatedTarget) bed.classList.remove("is-over"); });
addEventListener("drop", (e) => { if (!e.dataTransfer.files.length) return; e.preventDefault(); bed.classList.remove("is-over"); take(e.dataTransfer.files[0]); });
addEventListener("paste", (e) => { const f = [...e.clipboardData.files][0]; if (f) { e.preventDefault(); take(f); } });

// Colors: the picture's own, or one ink on one paper
PAPERS.forEach(([paper, dark, t], i) => {
  const b = document.createElement("button"); b.type = "button"; b.className = "ink"; b.title = t; b.setAttribute("aria-label", t); b.setAttribute("aria-pressed", i === 0);
  b.style.setProperty("--p", paper); b.style.setProperty("--i", dark); $("inks").append(b);
  b.addEventListener("click", () => { look.paper = paper; look.ink = dark; $("paper").value = paper; $("ink").value = dark; pressed(all(".ink"), (x) => x === b); ink(); });
});
$("paper").value = look.paper; $("ink").value = look.ink;
for (const k of ["paper", "ink"]) $(k).addEventListener("input", (e) => { look[k] = e.target.value; pressed(all(".ink"), () => false); ink(); });
all("[data-full]").forEach((b) => b.addEventListener("click", () => { look.full = b.dataset.full === "1"; pressed(all("[data-full]"), (x) => x === b); ink(); }));

// Size, contrast, words, play
size.addEventListener("input", () => { look.g = +size.value; press.set({ g: look.g }); });
$("strength").addEventListener("input", (e) => { strength = +e.target.value; press.set({}, src, strength); });
$("strength").addEventListener("change", proofs);
$("words").addEventListener("input", (e) => { look.words = e.target.value; press.set({ words: look.words }); });
$("play").setAttribute("aria-pressed", play);
$("play").addEventListener("click", () => { play = !play; $("play").setAttribute("aria-pressed", play); press.play(play); });
$("mix").addEventListener("click", () => {
  const ids = Object.keys(CRAFTS).filter((c) => c !== look.craft), id = ids[Math.floor(Math.random() * ids.length)], inks = all(".ink");
  all("[data-full]")[Math.random() < 0.5 ? 0 : 1].click(); inks[Math.floor(Math.random() * inks.length)].click(); pick(id);
  const [a, , c] = CRAFTS[id].size; size.value = a + (c - a) * (0.1 + Math.random() * 0.45); look.g = +size.value; press.set({ g: look.g });
});

// Take it away: exactly what is on the bench, pointer and all
const give = (blob, ext) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `linework-${look.craft}-${name}.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say(`Saved as ${a.download}`); };
const now = () => ({ ...press.pointer, k: play || press.pointer.k > 0.05 ? press.pointer.k : 0 });
$("png").addEventListener("click", () => {
  const s = press.sheet, k = Math.min(2.4, 3600 / s.H), c = document.createElement("canvas"), g = c.getContext("2d");
  c.width = W * k; c.height = Math.round(s.H * k); g.fillStyle = look.paper; g.fillRect(0, 0, c.width, c.height); g.scale(k, k); print(onCanvas(g), s, look, now());
  c.toBlob((b) => (b ? give(b, "png") : say("The picture couldn't be saved. Try SVG instead.")), "image/png");
});
$("svg").addEventListener("click", () => give(new Blob([toSvg(press.sheet, look, now())], { type: "image/svg+xml" }), "svg"));

pick("inks", false);
document.fonts.ready.then(proofs); // the letters craft needs the page's font
