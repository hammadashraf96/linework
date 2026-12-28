import { stage } from "./swap.js?v=1";

const CDN = "https://cdn.jsdelivr.net/gh/hammadashraf96/linework@v0.9.0/dist";
let lib = null;
const load = () => (lib ||= import("./lib/linework.js?v=12"));
// Colour (shaded materials and a light that follows the pointer) or plain line; the choice is kept between visits
let colour = localStorage.getItem("lw-line") !== "1";
const figs = new Set();

// Drawings in the drawer load when they come near the screen; inside a button they are decoration, the caption names them
const lazy = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) {
    lazy.unobserve(e.target);
    load().then((m) => { figs.add(m[e.target.dataset.lw](e.target, { label: e.target.dataset.label, color: colour })); e.target.setAttribute("aria-hidden", "true"); }, () => e.target.remove());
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
    load().then((m) => show(n, (div) => (current = m[n](div, { play: playing, color: colour, label: `${title}. ${what}` }))), () => box.remove());
  };
  document.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-pick]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    put(b.dataset.pick);
    if (matchMedia("(max-width: 60rem)").matches) bench.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
  }));
  const paintBtn = document.getElementById("paint");
  paintBtn?.setAttribute("aria-pressed", colour);
  paintBtn?.addEventListener("click", () => {
    colour = !colour; localStorage.setItem("lw-line", colour ? "0" : "1"); paintBtn.setAttribute("aria-pressed", colour);
    current?.update({ color: colour }); figs.forEach((f) => f.update({ color: colour }));
  });
  playBtn.addEventListener("click", () => { playing = !playing; playBtn.setAttribute("aria-pressed", playing); current?.update({ play: playing }); });
  // Colour sets: two calm colours and one loud one, tried on the drawing on the bench
  const INKS = {
    ember: ["oklch(60% 0.21 33)", "oklch(40% 0.06 40)", "oklch(86% 0.06 75)"],
    sea: ["oklch(66% 0.19 25)", "oklch(45% 0.08 210)", "oklch(88% 0.05 85)"],
    orchard: ["oklch(62% 0.22 350)", "oklch(42% 0.08 150)", "oklch(82% 0.06 140)"],
    night: ["oklch(68% 0.19 45)", "oklch(30% 0.04 280)", "oklch(80% 0.07 300)"],
  };
  choose(".swatch", "ink", (k) => {
    const c = INKS[k];
    ["--hairline-c1", "--hairline-c2", "--hairline-c3", "--hairline-hi"].forEach((v, i) => (c ? box.style.setProperty(v, c[i % 3]) : box.style.removeProperty(v)));
    // in colour, the set also paints the materials: the big parts, the middle ones, the panels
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
  let query = (q.get("q") || "").trim().toLowerCase();
  if (find) { find.value = query; find.addEventListener("input", () => { query = find.value.trim().toLowerCase(); page = 1; render(false); }); }
  const render = (moved) => {
    const list = items.filter((li) => (kind === "all" || li.dataset.kind === kind) && (!query || query.split(/\s+/).every((w) => text(li).includes(w)))), pages = Math.max(1, Math.ceil(list.length / PER));
    page = Math.min(page, pages);
    const from = (page - 1) * PER;
    items.forEach((li) => { li.hidden = true; });
    list.slice(from, from + PER).forEach((li) => { li.hidden = false; });
    const to = Math.min(from + PER, list.length);
    const where = kind === "all" ? "" : ` (${document.querySelector(`.filters [data-kind="${kind}"]`).firstChild.textContent.trim()})`;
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
      self: `<!-- Copy dist/${n}.js to vendor/linework-${n}.js, with LICENSE and LICENSE-hairline from the repository root -->\n<script type="module">\n  import { ${n} } from "./vendor/linework-${n}.js";\n  ${call}\n</script>`,
      late: `<script type="module">\n  const el = document.getElementById("${n}");\n  new IntersectionObserver(async ([e], io) => {\n    if (!e.isIntersecting) return;\n    io.disconnect();\n    try { (await import("${CDN}/${n}.js")).${n}(el, { play: true, label: "Say what it means on your page." }); }\n    catch { el.remove(); }\n  }, { rootMargin: "200px" }).observe(el);\n</script>`,
    }[src]);
    set("code-css", `#${n} {\n  --hairline-plate: var(--color-paper);  /* the colour behind the drawing */\n  --hairline-edge: var(--color-ink);     /* outlines */\n  --hairline-mid: var(--color-muted);    /* inner lines */\n  --hairline-lo: var(--color-rule);      /* faint lines */\n  --hairline-hi: var(--color-accent);    /* what the pointer lights */\n}`);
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

// Copy buttons
document.querySelectorAll(".copy").forEach((b) => b.addEventListener("click", async () => {
  const text = b.previousElementSibling.textContent;
  try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; }
  catch { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = "Selected"; }
  setTimeout(() => (b.textContent = "Copy"), 1600);
}));
