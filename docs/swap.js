/* One drawing redraws itself into the next: the old one's lines retract while the new one's trace in, in the same place.
   stage(el) gives show(key, mount); mount(div) draws into div and returns the drawing. */
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

// pathLength="1" lets every line run 0 to 1 whatever its size; the figure keeps animating underneath.
function trace(fig, out) {
  const paths = [...fig.querySelectorAll("svg path")];
  const runs = paths.map((path, k) => {
    path.setAttribute("pathLength", "1");
    path.style.vectorEffect = "none";
    path.style.strokeDasharray = "1 1";
    const delay = (k / paths.length) * 260 + (out ? 0 : 320);
    return path.animate(out
      ? [{ strokeDashoffset: 0, fillOpacity: 1 }, { strokeDashoffset: -1, fillOpacity: 0 }]
      : [{ strokeDashoffset: 1, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 1 }],
      { duration: 560, delay, easing: EASE, fill: "both" });
  });
  return Promise.all(runs.map((r) => r.finished)).then(() => {
    if (out) return;
    runs.forEach((r) => r.cancel());
    paths.forEach((path) => { path.removeAttribute("pathLength"); path.style.vectorEffect = path.style.strokeDasharray = ""; });
  }, () => {});
}

export function stage(el) {
  let shown = null, drawn, leaving = [];
  return function show(key, mount) {
    if (key === drawn) return;
    drawn = key;
    leaving.forEach((f) => f()); // a drawing still on its way out goes at once
    leaving = [];
    const old = shown, oldEl = el.querySelector(".fig");
    const next = document.createElement("div");
    next.className = "fig";
    el.append(next);
    shown = mount(next);
    if (!oldEl) return;
    let gone = false;
    const done = () => { if (gone) return; gone = true; old && old.destroy(); oldEl.remove(); };
    if (still) { done(); return; }
    oldEl.setAttribute("aria-hidden", "true");
    leaving.push(done);
    trace(oldEl, true).then(done);
    trace(next, false);
  };
}
