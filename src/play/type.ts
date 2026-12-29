/* Living type: words whose letters answer the pointer. Each letter is its own text element. */
import { mk, at, clamp, lerp, ease, ss, rnd, spr, r2, id, type Make, type Sp } from "./kit";

type L = { ch: string; x: number; y: number; el: SVGTextElement; sx: Sp; sy: Sp; a: Sp; s: Sp };
let cv: CanvasRenderingContext2D | null | undefined;
/** Each letter's advance in this face, measured once on a canvas; even steps where there is no canvas. */
function widths(doc: Document, text: string, size: number, track: number): number[] {
  if (cv === undefined) cv = doc.createElement("canvas").getContext("2d");
  if (!cv) return [...text].map(() => size * track);
  cv.font = `800 ${size}px ui-sans-serif, system-ui, sans-serif`;
  return [...text].map((ch) => cv!.measureText(ch).width + size * 0.06);
}
/** A word laid out centred on y, one text element per letter, each letter at its own width. */
function word(g: SVGGElement, text: string, y: number, size: number, cls: string, track = 0.78): L[] {
  const ws = widths(g.ownerDocument, text, size, track), total = ws.reduce((a, b) => a + b, 0);
  let x = 200 - total / 2;
  return [...text].map((ch, i) => {
    const el = mk("text", { class: cls, "font-size": size }, g);
    el.textContent = ch;
    const cx = x + ws[i] / 2;
    x += ws[i];
    at(el, { x: cx, y });
    return { ch, x: cx, y, el, sx: { x: 0, v: 0 }, sy: { x: 0, v: 0 }, a: { x: 0, v: 0 }, s: { x: 1, v: 0 } };
  });
}
const place = (l: L, dx = l.sx.x, dy = l.sy.x, a = l.a.x, s = l.s.x, sy = s) =>
  l.el.setAttribute("transform", `translate(${(l.x + dx).toFixed(1)} ${(l.y + dy).toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)} ${sy.toFixed(3)}) translate(${-l.x} ${-l.y})`);
const base = (g: SVGGElement, y: number) => mk("path", { d: `M40 ${y}H360`, class: "wire faint" }, g);

/** The letters run from the pointer and spring back into the word when it moves on. */
export const scatter: Make = ({ g, P }) => {
  base(g, 196);
  const W = word(g, "SCATTER", 160, 62, "ink");
  return (dt, _n, rm) => {
    let go = false;
    for (const l of W) {
      const dx = l.x + l.sx.x - P.x, dy = l.y + l.sy.x - P.y, d = Math.hypot(dx, dy) || 1, f = P.on ? clamp(1 - d / 90, 0, 1) : 0;
      const kick = f * f * 90;
      go = spr(l.sx, (dx / d) * kick, dt, rm, 90, 9) || go;
      go = spr(l.sy, (dy / d) * kick, dt, rm, 90, 9) || go;
      go = spr(l.a, (dx / d) * f * 40, dt, rm, 90, 9) || go;
      place(l);
    }
    return go || P.on;
  };
};

/** The letters lean toward the pointer and swell as it comes near, as if it pulled them. */
export const pull: Make = ({ g, P }) => {
  const W = word(g, "MAGNET", 170, 64, "k1 rim");
  const field = mk("circle", { r: 0, class: "wire s1 dash" }, g);
  return (dt, _n, rm) => {
    let go = false;
    for (const l of W) {
      const dx = P.x - l.x, dy = P.y - l.y, d = Math.hypot(dx, dy) || 1, f = P.on ? clamp(1 - d / 170, 0, 1) : 0;
      go = spr(l.sx, (dx / d) * f * 26, dt, rm, 120, 12) || go;
      go = spr(l.sy, (dy / d) * f * 26, dt, rm, 120, 12) || go;
      go = spr(l.a, clamp(dx / 6, -18, 18) * f, dt, rm, 120, 12) || go;
      go = spr(l.s, 1 + f * 0.35, dt, rm, 120, 12) || go;
      place(l);
    }
    at(field, { cx: P.x, cy: P.y, r: P.on ? 26 : 0 });
    return go || P.on;
  };
};

/** A ripple runs out along the word from where the pointer is, and the letters ride it. */
export const waves: Make = ({ g, P }) => {
  const line = mk("path", { class: "wire s2", style: "stroke-width:2px" }, g);
  const W = word(g, "RIPPLE", 160, 66, "k2 rim");
  const amp: Sp = { x: 0, v: 0 };
  let t = 0, cx = 200;
  return (dt, _n, rm) => {
    t += dt;
    const go = spr(amp, P.on ? 1 : 0, dt, rm, 30, 8);
    cx = lerp(cx, P.on ? P.x : 200, ease(6, dt, rm));
    const A = amp.x * 22 * (rm ? 0 : 1);
    const y = (x: number) => -Math.sin((Math.abs(x - cx) / 34) - t * 7) * A * Math.exp(-Math.abs(x - cx) / 160);
    for (const l of W) { place(l, 0, y(l.x), 0, 1); }
    let d = "M30 214";
    for (let x = 30; x <= 370; x += 6) d += `L${x} ${(214 + y(x) * 0.5).toFixed(1)}`;
    line.setAttribute("d", d);
    return go || P.on;
  };
};

/** The letters nearest the pointer grow heavy; the rest stay light. */
export const weight: Make = ({ g, P }) => {
  const W = word(g, "WEIGHT", 160, 64, "ink");
  W.forEach((l) => l.el.setAttribute("style", "paint-order:stroke;stroke:var(--l-lit);stroke-linejoin:round"));
  const scale = mk("path", { class: "wire faint", d: "M60 222H340" }, g);
  void scale;
  const ticks = W.map((l) => mk("path", { class: "wire bright" }, g));
  return (dt, _n, rm) => {
    let go = false;
    W.forEach((l, i) => {
      const f = P.on ? ss(1 - Math.abs(P.x - l.x) / 110) : 0;
      go = spr(l.s, f, dt, rm, 140, 16) || go;
      const k = clamp(l.s.x, 0, 1.2);
      l.el.style.strokeWidth = `${(k * 5).toFixed(2)}px`;
      l.el.style.fillOpacity = String(0.25 + 0.75 * Math.min(1, k + 0.1));
      ticks[i].setAttribute("d", `M${l.x} 222v${(-4 - k * 12).toFixed(1)}`);
    });
    return go || P.on;
  };
};

/** Five cards: each turns over as the pointer passes, from one word to another. */
export const flip: Make = ({ g, P }) => {
  const A = "HELLO", B = "THERE", n = A.length, w = 58, x0 = 200 - ((n - 1) * (w + 6)) / 2;
  const C = [...A].map((ch, i) => {
    const x = x0 + i * (w + 6), c = mk("g", {}, g);
    const card = mk("rect", { x: -w / 2, y: -40, width: w, height: 80, rx: 6 }, c);
    const t = mk("text", { "font-size": 50, y: 2 }, c);
    return { x, c, card, t, a: { x: 0, v: 0 } as Sp, f: A[i], b: B[i], on: 0 };
  });
  return (dt, _n, rm) => {
    let go = false;
    for (const k of C) {
      if (P.on && Math.abs(P.x - k.x) < w / 2 + 3 && Math.abs(P.y - 160) < 70) k.on = 1;
      if (!P.on && P.still > 1.4) k.on = 0;
      go = spr(k.a, k.on * 180, dt, rm, 70, 11) || go;
      const a = k.a.x, back = a > 90;
      k.c.setAttribute("transform", `translate(${k.x.toFixed(1)} 160) scale(${Math.max(0.02, Math.abs(Math.cos((a * Math.PI) / 180))).toFixed(3)} 1)`);
      k.card.setAttribute("class", back ? "k2 rim" : "rim");
      k.t.setAttribute("class", back ? "paper" : "ink");
      k.t.textContent = back ? k.b : k.f;
    }
    return go || P.on || P.still < 2;
  };
};

/** The letters near the pointer scramble into noise and settle back into the word as it moves away. */
export const scramble: Make = ({ g, P }) => {
  const W = word(g, "DECODE", 150, 60, "ink", 0.8);
  const bar = mk("path", { class: "wire s1", style: "stroke-width:3px" }, g);
  const R = rnd(9), GL = "#%&@*+=?/<>01X$";
  const left = W.map(() => 0);
  let t = 0;
  return (dt) => {
    t += dt;
    let any = false;
    W.forEach((l, i) => {
      const f = P.on ? clamp(1 - Math.abs(P.x - l.x) / 70, 0, 1) * (P.speed > 30 ? 1 : 0.4) : 0;
      if (f > 0.15) left[i] = 0.25 + f * 0.6;
      left[i] = Math.max(0, left[i] - dt);
      const busy = left[i] > 0;
      any ||= busy;
      if (busy && (t * 30) % 1 < 0.5) l.el.textContent = GL[Math.floor(R() * GL.length)];
      else if (!busy) l.el.textContent = l.ch;
      l.el.setAttribute("class", busy ? "s1 k1" : "ink");
    });
    const done = W.filter((_, i) => left[i] === 0).length / W.length;
    bar.setAttribute("d", `M70 206H${(70 + 260 * done).toFixed(1)}`);
    return any || P.on;
  };
};

/** A word drawn as an outline: inside a lens round the pointer it is solid ink. */
export const spotlight: Make = ({ g, P, svg }) => {
  const id = "lw-spot-" + Math.random().toString(36).slice(2, 8);
  const defs = mk("defs", {}, svg), cp = mk("clipPath", { id }, defs), hole = mk("circle", { r: 0 }, cp);
  const out = mk("g", {}, g), solidG = mk("g", { "clip-path": `url(#${id})` }, g);
  const T1 = mk("text", { x: 200, y: 160, "font-size": 104, class: "wire rim" }, out);
  const T2 = mk("text", { x: 200, y: 160, "font-size": 104, class: "k1 rim" }, solidG);
  T1.textContent = T2.textContent = "LOOK";
  const ring = mk("circle", { r: 0, class: "wire bright" }, g);
  const r: Sp = { x: 0, v: 0 }, x: Sp = { x: 200, v: 0 }, y: Sp = { x: 160, v: 0 };
  return (dt, _n, rm) => {
    let go = spr(r, P.on ? 64 : 0, dt, rm, 120, 14);
    go = spr(x, P.on ? P.x : x.x, dt, rm, 260, 26) || go;
    go = spr(y, P.on ? P.y : y.x, dt, rm, 260, 26) || go;
    const rr = Math.max(0, r.x);
    at(hole, { cx: x.x, cy: y.x, r: rr }); at(ring, { cx: x.x, cy: y.x, r: rr });
    return go || P.on;
  };
};

/** Letters hanging on threads from a rail: brush past and they swing. */
export const hanging: Make = ({ g, P }) => {
  mk("path", { d: "M36 56H364", class: "rim wire", style: "stroke-width:2px" }, g);
  const text = "SWING", n = text.length, w = 62, x0 = 200 - ((n - 1) * w) / 2;
  const H = [...text].map((ch, i) => {
    const len = 90 + (i % 2) * 22, c = mk("g", {}, g);
    mk("path", { d: `M0 0V${len - 30}`, class: "wire" }, c);
    mk("circle", { cy: 0, r: 2.5, class: "ink" }, c);
    const t = mk("text", { y: len, "font-size": 64, class: i === 2 ? "k1 rim" : "ink" }, c);
    t.textContent = ch;
    return { x: x0 + i * w, len, c, a: { x: 0, v: 0 } as Sp };
  });
  let lx = 200, ly = 160;
  return (dt, _n, rm) => {
    let go = false;
    for (const h of H) {
      const tx = h.x + Math.sin((h.a.x * Math.PI) / 180) * h.len, ty = 56 + Math.cos((h.a.x * Math.PI) / 180) * h.len;
      if (P.on && !rm && Math.hypot(P.x - tx, P.y - ty) < 40 && Math.hypot(P.x - lx, P.y - ly) > 0.5) h.a.v += clamp(P.vx, -900, 900) * 0.06;
      go = spr(h.a, 0, dt, rm, 9, 1.1) || go;
      h.a.x = clamp(h.a.x, -70, 70);
      h.c.setAttribute("transform", `translate(${h.x} 56) rotate(${(-h.a.x).toFixed(2)})`);
    }
    lx = P.x; ly = P.y;
    return go || P.on;
  };
};

/** The letters stretch tall toward the pointer, the nearest most, standing on their baseline. */
export const stretch: Make = ({ g, P }) => {
  base(g, 214);
  const W = word(g, "STRETCH", 190, 54, "k3 rim", 0.8);
  W.forEach((l) => l.el.setAttribute("dominant-baseline", "alphabetic"));
  W.forEach((l) => { l.y = 212; at(l.el, { y: 212 }); });
  return (dt, _n, rm) => {
    let go = false;
    for (const l of W) {
      const f = P.on ? ss(1 - Math.abs(P.x - l.x) / 120) * clamp((260 - P.y) / 160, 0.3, 1.3) : 0;
      go = spr(l.s, 1 + f * 1.6, dt, rm, 110, 10) || go;
      place(l, 0, 0, 0, 1, l.s.x);
    }
    return go || P.on;
  };
};

/** The letters leave their line and circle the pointer; when it goes they fall back into the word. */
export const orbit: Make = ({ g, P }) => {
  const W = word(g, "ORBIT", 160, 58, "ink");
  const core = mk("circle", { r: 0, class: "k2 rim" }, g);
  const pull: Sp = { x: 0, v: 0 };
  let t = 0;
  const pos = W.map((l) => ({ x: l.x, y: l.y }));
  return (dt, _n, rm) => {
    t += dt;
    const go = spr(pull, P.on ? 1 : 0, dt, rm, 40, 10);
    const k = clamp(pull.x, 0, 1), sp = rm ? 0 : 1.1;
    W.forEach((l, i) => {
      const a = t * sp + (i / W.length) * Math.PI * 2, R = 68;
      const ox = P.x + Math.cos(a) * R, oy = P.y + Math.sin(a) * R * 0.8;
      const q = pos[i], e = ease(5, dt, rm);
      q.x = lerp(q.x, lerp(l.x, ox, k), e); q.y = lerp(q.y, lerp(l.y, oy, k), e);
      l.el.setAttribute("transform", `translate(${(q.x - l.x).toFixed(1)} ${(q.y - l.y).toFixed(1)})`);
    });
    at(core, { cx: P.x, cy: P.y, r: 12 * k });
    return go || P.on || k > 0.01;
  };
};

/* ---------- v0.6: wet paint, stencil ---------- */

/** A word in wet paint: the letters near the pointer start to drip, and the drips run down and dry where they stop. */
export const drip: Make = ({ g, P }) => {
  const W = word(g, "WET PAINT", 140, 52, "k1 rim");
  const dp = mk("path", { class: "k1 flat" }, g), heads = mk("path", { class: "k1 flat" }, g);
  const R = rnd(27);
  const D: { x: number; y: number; len: number; max: number; v: number; w: number }[] = [];
  let quiet = 0;
  return (dt, _n, rm) => {
    quiet = P.on ? 0 : quiet + dt;
    if (P.on && D.length < 26) for (const l of W) {
      if (l.ch === " " || Math.hypot(l.x - P.x, l.y - P.y) > 44 || R() > dt * 3) continue;
      D.push({ x: l.x + (R() - 0.5) * 24, y: l.y + 18, len: 0, max: 30 + R() * 110, v: 30 + R() * 30, w: 3 + R() * 3 });
    }
    let go = false;
    for (const d of D) if (d.len < d.max) { d.len = rm ? d.max : Math.min(d.max, d.len + d.v * dt); d.v *= 1 - dt * 0.4; go = true; }
    // after a long rest the paint is wiped clean
    if (quiet > 8 && D.length) { D.length = 0; go = true; }
    let a = "", b = "";
    for (const d of D) { const w = d.w; a += `M${r2(d.x - w / 2)} ${d.y}h${r2(w)}v${r2(d.len)}h${r2(-w)}Z`; const r = w * 0.85; b += `M${r2(d.x - r)} ${r2(d.y + d.len)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0`; }
    dp.setAttribute("d", a); heads.setAttribute("d", b);
    return go || P.on || quiet < 8.1;
  };
};

/** A stencil over a wall: the pointer sprays paint, and only what passes through the cut-out letters stays on the wall. */
export const stencil: Make = ({ g, svg, P }) => {
  const defs = mk("defs", {}, svg), cid = id("stencil");
  const cp = mk("clipPath", { id: cid }, defs);
  const ws = word(cp as unknown as SVGGElement, "SPRAY", 160, 78, "");
  void ws;
  mk("rect", { x: 30, y: 70, width: 340, height: 180, rx: 6, class: "rim" }, g);
  const paintG = mk("g", { "clip-path": `url(#${cid})` }, g);
  const coats = [mk("path", { class: "k1 flat" }, paintG), mk("path", { class: "k2 flat" }, paintG), mk("path", { class: "k3 flat" }, paintG)];
  const over = mk("path", { class: "k1 flat", "fill-opacity": 0.18 }, g);
  word(g, "SPRAY", 160, 78, "wire rim");
  const R = rnd(3), parts: string[][] = [[], [], []], mist: string[] = [];
  let t = 0, quiet = 0;
  return (dt, _n, rm) => {
    t += dt; quiet = P.on ? 0 : quiet + dt;
    if (P.on) {
      const c = Math.floor(t / 2.5) % 3, n = Math.round(dt * 600);
      for (let i = 0; i < n; i++) {
        const a = R() * Math.PI * 2, r = Math.sqrt(R()) * 26, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r, s = 1.4 + R() * 2.2;
        const d = `M${r2(x - s)} ${r2(y)}a${r2(s)} ${r2(s)} 0 1 0 ${r2(2 * s)} 0a${r2(s)} ${r2(s)} 0 1 0 ${r2(-2 * s)} 0`;
        parts[c].push(d); if (i % 6 === 0) mist.push(d);
      }
      for (const p of parts) if (p.length > 2200) p.splice(0, p.length - 2200);
      if (mist.length > 500) mist.splice(0, mist.length - 500);
    }
    if (quiet > 9 && (parts.some((p) => p.length) || mist.length)) { parts.forEach((p) => (p.length = 0)); mist.length = 0; }
    coats.forEach((el, i) => el.setAttribute("d", parts[i].join("")));
    over.setAttribute("d", mist.join(""));
    void rm;
    return P.on || quiet < 9.1;
  };
};
