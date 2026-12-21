import { stage } from "./swap.js?v=1";

const CDN = "https://cdn.jsdelivr.net/gh/hammadashraf96/linework@v0.2.0/dist";
let lib = null;
const load = () => (lib ||= import("./lib/linework.js?v=2"));

// Drawings in the drawer load when they come near the screen; inside a button they are decoration, the caption names them
const lazy = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) {
    lazy.unobserve(e.target);
    load().then((m) => { m[e.target.dataset.lw](e.target, { label: e.target.dataset.label }); e.target.setAttribute("aria-hidden", "true"); }, () => e.target.remove());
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
    load().then((m) => show(n, (div) => (current = m[n](div, { play: playing, label: `${title}. ${what}` }))), () => box.remove());
  };
  document.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-pick]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    put(b.dataset.pick);
    if (matchMedia("(max-width: 60rem)").matches) bench.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
  }));
  playBtn.addEventListener("click", () => { playing = !playing; playBtn.setAttribute("aria-pressed", playing); current?.update({ play: playing }); });
  darkBtn.addEventListener("click", () => { const on = !bench.classList.contains("on-ink"); bench.classList.toggle("on-ink", on); darkBtn.setAttribute("aria-pressed", on); });
  put(name);

  // Sort the drawer by how the drawings move
  const shown = document.getElementById("shown"), items = [...document.querySelectorAll(".drawer > li")];
  choose(".filters [data-kind]", "kind", (k) => {
    let n = 0;
    for (const li of items) { const on = k === "all" || li.dataset.kind === k; li.hidden = !on; n += on; }
    shown.textContent = k === "all" ? `Showing all ${n}` : `Showing ${n} of ${items.length}`;
  });
}

if (document.getElementById("code-import")) {
  let n = "door", src = "cdn";
  const draw = () => {
    set("code-box", `<div id="${n}" style="max-width:420px"></div>`);
    const call = `${n}(document.getElementById("${n}"), { play: true, label: "Say what it means on your page." });`;
    set("code-import", {
      cdn: `<script type="module">\n  import { ${n} } from "${CDN}/${n}.js";\n  ${call}\n</script>`,
      self: `<!-- Copy dist/${n}.js to vendor/linework-${n}.js, with LICENSE and LICENSE-hairline -->\n<script type="module">\n  import { ${n} } from "./vendor/linework-${n}.js";\n  ${call}\n</script>`,
      late: `<script type="module">\n  const el = document.getElementById("${n}");\n  new IntersectionObserver(async ([e], io) => {\n    if (!e.isIntersecting) return;\n    io.disconnect();\n    try { (await import("${CDN}/${n}.js")).${n}(el, { play: true }); }\n    catch { el.remove(); }\n  }, { rootMargin: "200px" }).observe(el);\n</script>`,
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
