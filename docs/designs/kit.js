// Designs kit: loads the Linework drawings, adds the themes bar, and the small motions several designs share.
// Every motion here stops for people who ask for reduced motion: the page then shows its final state.
// Springs here step once a frame: hold every page to about 60 a second, so a 120 Hz screen doesn't run them twice as fast.
const raf0 = requestAnimationFrame.bind(window), caf0 = cancelAnimationFrame.bind(window), ids = new Map();
let rafs = 0;
window.requestAnimationFrame = (f) => { const id = ++rafs, t0 = document.timeline.currentTime, go = (t) => { if (t - t0 < 12) ids.set(id, raf0(go)); else { ids.delete(id); f(t); } }; ids.set(id, raf0(go)); return id; };
window.cancelAnimationFrame = (id) => { caf0(ids.get(id)); ids.delete(id); };
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement, q = new URLSearchParams(location.search);
export { still };

// Drawings: [data-lw] loads as it nears the screen; data-play moves it on its own; data-label names it, else decoration
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) {
    io.unobserve(e.target);
    const el = e.target, n = el.dataset.lw;
    import(`../lib/${n}.js`).then((m) => m[n](el, { play: el.hasAttribute("data-play") && !still, label: el.dataset.label || "", theme: "light" }), () => el.remove());
  }
}, { rootMargin: "300px" });
document.querySelectorAll("[data-lw]").forEach((el) => io.observe(el));

// Themes: <html data-themes="key:#swatch,..."> and data-theme; ?theme= picks one, ?bare hides the bar
const themes = (root.dataset.themes || "").split(",").filter(Boolean).map((t) => t.split(":"));
if (q.get("theme") && themes.some(([k]) => k === q.get("theme"))) root.dataset.theme = q.get("theme");
if (!q.has("bare")) {
  const bar = document.createElement("div");
  bar.className = "kit-bar";
  bar.innerHTML = `<a href="../designs.html" class="kit-back">← Designs</a><span class="kit-note">${root.dataset.name || ""} is made up: a Linework design</span><span class="kit-themes" role="group" aria-label="Themes"></span>`;
  const group = bar.querySelector(".kit-themes");
  for (const [k, c] of themes) {
    const b = document.createElement("button");
    b.type = "button"; b.style.setProperty("--sw", c); b.title = b.ariaLabel = `${k[0].toUpperCase() + k.slice(1)} theme`;
    b.setAttribute("aria-pressed", root.dataset.theme === k);
    b.addEventListener("click", () => {
      root.dataset.theme = k;
      group.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      const u = new URL(location.href); u.searchParams.set("theme", k); history.replaceState(null, "", u);
      dispatchEvent(new Event("themechange"));
    });
    group.append(b);
  }
  document.body.append(bar);
}

// Reveal: [data-reveal] rises in when it enters; children with style="--i:n" stagger
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
document.querySelectorAll("[data-reveal]").forEach((el) => (still ? el.classList.add("in") : seen.observe(el)));

// Count up: <b data-count="4812" data-pre="$" data-suf="%">; counts once, from 0, when seen
const fmt = (el, v) => (el.dataset.pre || "") + Math.round(v).toLocaleString("en-US") + (el.dataset.suf || "");
const counter = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return; counter.unobserve(e.target);
  const el = e.target, to = +el.dataset.count, t0 = performance.now(), dur = 1400;
  const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = fmt(el, to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: 0.6 });
document.querySelectorAll("[data-count]").forEach((el) => { if (still) el.textContent = fmt(el, +el.dataset.count); else { el.textContent = fmt(el, 0); counter.observe(el); } });

// Words: split text into spans once, keeping the text readable as one string for screen readers
const split = (el, by) => {
  const text = el.textContent; el.setAttribute("aria-label", text);
  const words = text.split(/(\s+)/);
  // letters are grouped per word, so a line can only break between words
  el.innerHTML = words.map((p) => (/^\s+$/.test(p) ? p : by === "word" ? `<span aria-hidden="true">${p}</span>` : `<span aria-hidden="true" style="white-space:nowrap">${[...p].map((c) => `<span>${c}</span>`).join("")}</span>`)).join("");
  return by === "word" ? [...el.children] : [...el.querySelectorAll("span span")];
};

// Scroll-lit: [data-lit] paragraph whose words light up as it moves up the screen
const lits = [...document.querySelectorAll("[data-lit]")].map((el) => ({ el, w: split(el, "word") }));
// Parallax, for the first screen: [data-par="0.2"] lags the scroll by that fraction, so higher values look further away
const pars = [...document.querySelectorAll("[data-par]")];
let ticking = false;
const onScroll = () => {
  ticking = false;
  root.toggleAttribute("data-scrolled", scrollY > 60);
  if (still) return;
  for (const { el, w } of lits) {
    const r = el.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    const n = Math.round(k * w.length); w.forEach((s, i) => s.classList.toggle("on", i < n));
  }
  for (const el of pars) el.style.transform = `translate3d(0, ${(scrollY * +el.dataset.par).toFixed(1)}px, 0)`;
};
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
if (still) lits.forEach(({ w }) => w.forEach((s) => s.classList.add("on")));

// Lift: [data-lift] heading whose letters rise near the pointer
document.querySelectorAll("[data-lift]").forEach((el) => {
  if (still) return;
  const cs = split(el, "char"); let px = -1e4, py = -1e4, raf = 0;
  const run = () => { raf = 0; for (const c of cs) { const r = c.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py), k = Math.max(0, 1 - d / 160); c.style.transform = k ? `translateY(${(-k * k * 0.28).toFixed(3)}em) rotate(${(k * (c.textContent.charCodeAt(0) % 2 ? 4 : -4)).toFixed(1)}deg)` : ""; } };
  addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
});

// A spring, for things that should overshoot and settle
export const spring = (on, k = 0.18, damp = 0.72) => {
  let v = 0, x = 0, target = 0, raf = 0;
  const tick = () => { v = (v + (target - x) * k) * damp; x += v; on(x); raf = Math.abs(v) + Math.abs(target - x) > 0.001 ? requestAnimationFrame(tick) : 0; };
  return (t) => { target = t; if (still) { x = t; on(t); return; } if (!raf) raf = requestAnimationFrame(tick); };
};

// Jelly: [data-jelly] buttons squash when pressed and wobble back
document.querySelectorAll("[data-jelly]").forEach((b) => {
  const go = spring((s) => (b.style.transform = `scale(${1 + s * 0.12}, ${1 - s * 0.12})`), 0.22, 0.68);
  b.addEventListener("pointerdown", () => go(1)); ["pointerup", "pointerleave", "pointercancel"].forEach((t) => b.addEventListener(t, () => go(0)));
});

// Stretch: <label class="stretch"><input type="range"></label>: the thumb stretches with the speed of the drag
document.querySelectorAll(".stretch input[type=range]").forEach((r) => {
  const w = r.closest(".stretch"); let last = +r.value, lt = performance.now();
  const fill = () => w.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)).toFixed(3));
  const go = spring((s) => w.style.setProperty("--s", s.toFixed(3)), 0.16, 0.7);
  r.addEventListener("input", () => { const t = performance.now(), v = (r.value - last) / Math.max(8, t - lt); last = +r.value; lt = t; fill(); go(Math.max(-1, Math.min(1, v * 6))); clearTimeout(r._t); r._t = setTimeout(() => go(0), 60); });
  fill();
});
