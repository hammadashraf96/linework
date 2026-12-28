// Designs kit: loads each [data-lw] drawing as it nears the screen, and adds the themes bar.
// A drawing with data-play moves on its own until pointed at; data-label names it, else it is decoration.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) {
    io.unobserve(e.target);
    const el = e.target, n = el.dataset.lw;
    import(`../lib/${n}.js`).then((m) => m[n](el, { play: el.hasAttribute("data-play") && !still, label: el.dataset.label || "", theme: "light" }), () => el.remove());
  }
}, { rootMargin: "300px" });
document.querySelectorAll("[data-lw]").forEach((el) => io.observe(el));

// Themes: <html data-themes="key:#swatch,key:#swatch"> and data-theme for the current one; ?theme= picks one
const root = document.documentElement, q = new URLSearchParams(location.search);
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
    });
    group.append(b);
  }
  document.body.append(bar);
}
