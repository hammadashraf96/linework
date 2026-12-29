import { stage } from "./swap.js?v=1";

const CDN = "https://cdn.jsdelivr.net/gh/hammadashraf96/linework@08c6b393dc9f75e2efe54a345fd27c5e11815f4c/dist";
let lib = null;
const load = () => (lib ||= import("./lib/linework.js?v=22"));
// Color (shaded materials and a light that follows the pointer) or plain line; the choice is kept between visits
let color = localStorage.getItem("lw-line") !== "1";
const figs = new Set();

// Drawings in the drawer load when they come near the screen; inside a button they are decoration, the caption names them
const lazy = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) {
    lazy.unobserve(e.target);
    load().then((m) => { figs.add(m[e.target.dataset.lw](e.target, { label: e.target.dataset.label, color: color })); e.target.setAttribute("aria-hidden", "true"); }, () => e.target.remove());
  }
}, { rootMargin: "200px" });
document.querySelectorAll("[data-lw]").forEach((el) => lazy.observe(el));

// Code that follows the choices
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const set = (id, text) => { const el = document.getElementById(id); if (el) el.innerHTML = esc(text); };
const choose = (sel, attr, on) => {
  const btns = [...document.querySelectorAll(sel)];
  btns.forEach((b) => b.addEventListener("click", () => { btns.forEach((x) => x.setAttribute("aria-pressed", x === b)); on(b.dataset[attr]); }));
};
// The bench: the picked drawing, big, with play and ink switches
const bench = document.getElementById("bench");
if (bench) {
  const box = document.getElementById("bench-lw"), show = stage(box);
  const playBtn = document.getElementById("play"), darkBtn = document.getElementById("dark");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = null, name = "door", playing = !still;
  playBtn.setAttribute("aria-pressed", playing);
  const put = (n) => {
    name = n;
    const pick = document.querySelector(`[data-pick="${n}"]`), title = pick.dataset.name, what = pick.dataset.what;
    document.getElementById("bench-name").textContent = title;
    document.getElementById("bench-what").textContent = what;
    document.getElementById("bench-code").textContent = pick.querySelector(".code")?.textContent || "";
    load().then((m) => show(n, (div) => (current = m[n](div, { play: playing, color: color, label: `${title}. ${what}` }))), () => box.remove());
  };
  document.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-pick]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    put(b.dataset.pick);
    if (matchMedia("(max-width: 60rem)").matches) bench.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
  }));
  const paintBtn = document.getElementById("paint");
  paintBtn?.setAttribute("aria-pressed", color);
  paintBtn?.addEventListener("click", () => {
    color = !color; localStorage.setItem("lw-line", color ? "0" : "1"); paintBtn.setAttribute("aria-pressed", color);
    current?.update({ color: color }); figs.forEach((f) => f.update({ color: color }));
  });
  playBtn.addEventListener("click", () => { playing = !playing; playBtn.setAttribute("aria-pressed", playing); current?.update({ play: playing }); });
  // Color sets: two calm colors and one loud one, tried on the drawing on the bench
  const INKS = {
    ember: ["oklch(60% 0.21 33)", "oklch(40% 0.06 40)", "oklch(86% 0.06 75)"],
    sea: ["oklch(66% 0.19 25)", "oklch(45% 0.08 210)", "oklch(88% 0.05 85)"],
    orchard: ["oklch(62% 0.22 350)", "oklch(42% 0.08 150)", "oklch(82% 0.06 140)"],
    night: ["oklch(68% 0.19 45)", "oklch(30% 0.04 280)", "oklch(80% 0.07 300)"],
  };
  choose(".swatch", "ink", (k) => {
    const c = INKS[k];
    ["--lw-c1", "--lw-c2", "--lw-c3", "--lw-lit"].forEach((v, i) => (c ? box.style.setProperty(v, c[i % 3]) : box.style.removeProperty(v)));
    // in color, the set also paints the materials: the big parts, the middle ones, the panels
    ["--lw-m1", "--lw-m2", "--lw-m4"].forEach((v, i) => (c ? box.style.setProperty(v, c[[1, 0, 2][i]]) : box.style.removeProperty(v)));
  });
  darkBtn.addEventListener("click", () => { const on = !bench.classList.contains("on-ink"); bench.classList.toggle("on-ink", on); darkBtn.setAttribute("aria-pressed", on); });
  put(name);

  // Sort the drawer by how the drawings move, and show it a page at a time
  const shown = document.getElementById("shown"), pager = document.getElementById("pager");
  const items = [...document.querySelectorAll(".drawer > li")], PER = 12;
  const kinds = new Set([...document.querySelectorAll(".filters [data-kind]")].map((b) => b.dataset.kind));
  const q = new URLSearchParams(location.search);
  let kind = kinds.has(q.get("kind")) ? q.get("kind") : "all", page = Math.max(1, parseInt(q.get("page"), 10) || 1);
  const btn = (text, to, o = {}) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "page" + (o.cls ? " " + o.cls : ""); b.textContent = text;
    if (o.label) b.setAttribute("aria-label", o.label);
    if (o.current) b.setAttribute("aria-current", "page");
    if (to === null) b.disabled = true; else b.addEventListener("click", () => { page = to; render(true); pager.querySelector('[aria-current="page"]').focus(); });
    return b;
  };
  // The dock's search narrows the drawer by name and by what the drawing does
  const find = document.getElementById("find"), dockN = document.getElementById("dock-n");
  const text = (li) => (li._t ||= (li.querySelector("[data-pick]").dataset.name + " " + li.querySelector("[data-pick]").dataset.what + " " + li.querySelector(".code").textContent).toLowerCase());
  let query = (q.get("q") || "").trim().toLowerCase(), hue = q.get("hue") || "";
  // Find by color: each painted drawing's main material, sorted into a color family (the play drawings keep their own colors)
  const FAM = [["red", "Red"], ["orange", "Orange"], ["yellow", "Yellow"], ["green", "Green"], ["blue", "Blue"], ["pink", "Pink"], ["brown", "Wood"], ["white", "White"], ["grey", "Gray"], ["black", "Black"]];
  const family = (hex) => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    let h = !d ? 0 : mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
    if (s < 0.18 || (l > 0.8 && s < 0.6)) return l > 0.8 ? "white" : l < 0.25 ? "black" : "grey";
    if (h >= 15 && h < 50 && l < 0.7 && s < 0.7) return "brown";
    return h < 14 || h >= 345 ? (l > 0.62 ? "pink" : "red") : h < 32 ? "orange" : h < 64 ? "yellow" : h < 170 ? "green" : h < 265 ? "blue" : "pink"; };
  const PLAY = new Set([...document.querySelectorAll('[aria-labelledby="g-play"] [data-kind]')].map((b) => b.dataset.kind));
  load().then((m) => {
    if (!m.materials) return;
    const swatch = {};
    items.forEach((li) => { const p = li.querySelector("[data-pick]"); if (PLAY.has(li.dataset.kind)) return; const c = m.materials(p.dataset.pick, p.dataset.what); li.dataset.hue = family(c[0]); swatch[li.dataset.hue] ||= c[0]; });
    const box = document.getElementById("hues"); if (!box) return;
    box.replaceChildren(...FAM.filter(([k]) => swatch[k]).map(([k, name]) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip hue"; b.dataset.hue = k; b.setAttribute("aria-pressed", hue === k);
      b.innerHTML = `<i style="--a:${swatch[k]}"></i>${name} <span class="count code">${items.filter((li) => li.dataset.hue === k).length}</span>`;
      b.addEventListener("click", () => { hue = hue === k ? "" : k; box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.hue === hue)); page = 1; render(false); }); return b; }));
    document.getElementById("hue-group").hidden = false; if (hue) render(false);
  });
  if (find) { find.value = query; find.addEventListener("input", () => { query = find.value.trim().toLowerCase(); page = 1; render(false); }); }
  const render = (moved) => {
    const list = items.filter((li) => (kind === "all" || li.dataset.kind === kind) && (!hue || li.dataset.hue === hue) && (!query || query.split(/\s+/).every((w) => text(li).includes(w)))), pages = Math.max(1, Math.ceil(list.length / PER));
    page = Math.min(page, pages);
    const from = (page - 1) * PER;
    items.forEach((li) => { li.hidden = true; });
    list.slice(from, from + PER).forEach((li) => { li.hidden = false; });
    const to = Math.min(from + PER, list.length);
    const where = (kind === "all" ? "" : ` (${document.querySelector(`.filters [data-kind="${kind}"]`).firstChild.textContent.trim()})`) + (hue ? `, ${FAM.find(([k]) => k === hue)[1].toLowerCase()}` : "");
    shown.textContent = list.length ? `Showing ${from + 1}–${to} of ${list.length}${where}${query ? ` for “${find.value.trim()}”` : ""}` : `No drawing matches “${find.value.trim()}”${where}. Try a thing, like door or bell, or a motion, like swing.`;
    if (dockN) dockN.textContent = query ? String(list.length) : "";
    pager.replaceChildren(
      btn("Previous", page > 1 ? page - 1 : null, { cls: "step" }),
      ...Array.from({ length: pages }, (_, i) => btn(String(i + 1), i + 1 === page ? null : i + 1, { label: `Page ${i + 1}`, current: i + 1 === page })),
      btn("Next", page < pages ? page + 1 : null, { cls: "step" }));
    pager.hidden = pages < 2;
    const u = new URL(location.href);
    kind === "all" ? u.searchParams.delete("kind") : u.searchParams.set("kind", kind);
    page === 1 ? u.searchParams.delete("page") : u.searchParams.set("page", page);
    query ? u.searchParams.set("q", query) : u.searchParams.delete("q");
    hue ? u.searchParams.set("hue", hue) : u.searchParams.delete("hue");
    history.replaceState(null, "", u);
    if (moved) document.getElementById("drawer-h").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  };
  document.querySelectorAll(".filters [data-kind]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.kind === kind));
  choose(".filters [data-kind]", "kind", (k) => { kind = k; page = 1; render(false); });
  render(false);
}

if (document.getElementById("code-import")) {
  let n = "door", src = "cdn";
  const draw = () => {
    set("code-box", `<div id="${n}" style="max-width:420px"></div>`);
    const call = `${n}(document.getElementById("${n}"), { play: true, label: "Say what it means on your page." });`;
    set("code-import", {
      cdn: `<script type="module">\n  import { ${n} } from "${CDN}/${n}.js";\n  ${call}\n</script>`,
      self: `<!-- Copy dist/${n}.js to vendor/linework-${n}.js, with LICENSE from the repository root -->\n<script type="module">\n  import { ${n} } from "./vendor/linework-${n}.js";\n  ${call}\n</script>`,
      late: `<script type="module">\n  const el = document.getElementById("${n}");\n  new IntersectionObserver(async ([e], io) => {\n    if (!e.isIntersecting) return;\n    io.disconnect();\n    try { (await import("${CDN}/${n}.js")).${n}(el, { play: true, label: "Say what it means on your page." }); }\n    catch { el.remove(); }\n  }, { rootMargin: "200px" }).observe(el);\n</script>`,
    }[src]);
    set("code-css", `#${n} {\n  --lw-page: #ffffff;   /* the color behind the drawing */\n  --lw-edge: #1b2430;   /* outlines */\n  --lw-line: #6b7480;   /* inner lines */\n  --lw-faint: #cfd6dd;  /* faint lines */\n  --lw-lit: #d9431e;    /* what the pointer lights */\n}`);
  };
  const sel = document.getElementById("pick-name");
  sel.addEventListener("change", () => { n = sel.value; draw(); });
  choose("[data-src]", "src", (v) => { src = v; draw(); });
  draw();
}
if (document.getElementById("code-install")) {
  const ways = {
    plugin: "/plugin marketplace add hammadashraf96/linework\n/plugin install linework@linework",
    folder: "git clone https://github.com/hammadashraf96/linework\nmkdir -p ~/.claude/skills\ncp -r linework/skills/linework ~/.claude/skills/",
  };
  choose("[data-way]", "way", (v) => set("code-install", ways[v]));
  set("code-install", ways.plugin);
}

// Copy buttons: each sits in the strip above its code. If the browser won't copy, the code is selected instead.
document.querySelectorAll(".listing").forEach((listing) => {
  const button = listing.querySelector(".copy"), code = listing.querySelector("code");
  let back = 0;
  button.addEventListener("click", async () => {
    let word = "Copied";
    try { await navigator.clipboard.writeText(code.textContent); } catch { getSelection().selectAllChildren(code); word = "Selected"; }
    button.textContent = word; clearTimeout(back);
    back = setTimeout(() => { button.textContent = "Copy"; }, 1600);
  });
});
