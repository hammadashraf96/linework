/* Dot and reveal fields: drawings made of many small marks that part, change or uncover round the pointer.
   Where there are hundreds of marks they are written into one path per frame, which stays fast. */
import { mk, at, clamp, lerp, ease, ss, rnd, spr, r2, type Make, type Sp } from "./kit";

const dot = (x: number, y: number, r: number) => (r < 0.2 ? "" : `M${r2(x - r)} ${r2(y)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0`);
type D = { x: number; y: number; r: number; dx: number; dy: number; vx: number; vy: number };
/** Springs each dot's offset back to 0, pushed out of a circle round the pointer. Returns whether anything moved. */
function part(ds: D[], P: { x: number; y: number; on: boolean }, R: number, F: number, dt: number, rm: boolean) {
  let go = false;
  const h = Math.min(dt, 1 / 30);
  for (const d of ds) {
    let ax = -d.dx * 120 - d.vx * 13, ay = -d.dy * 120 - d.vy * 13;
    if (P.on) {
      const ex = d.x + d.dx - P.x, ey = d.y + d.dy - P.y, e = Math.hypot(ex, ey) || 1;
      if (e < R) { const f = (1 - e / R) * F; ax += (ex / e) * f; ay += (ey / e) * f; }
    }
    if (rm) {
      if (P.on) { const ex = d.x - P.x, ey = d.y - P.y, e = Math.hypot(ex, ey) || 1, k = Math.max(0, R - e) * 0.6; d.dx = (ex / e) * k; d.dy = (ey / e) * k; } else d.dx = d.dy = 0;
      continue;
    }
    d.vx += ax * h; d.vy += ay * h; d.dx += d.vx * h; d.dy += d.vy * h;
    if (Math.abs(d.dx) + Math.abs(d.dy) + Math.abs(d.vx) + Math.abs(d.vy) > 0.05) go = true;
  }
  return go;
}

/** A halftone sunset: the dots part round the pointer like a hand through sand, and settle back. */
export const halftone: Make = ({ g, P }) => {
  const ds: D[] = [];
  for (let y = 40; y <= 280; y += 11) for (let x = 30; x <= 370; x += 11) {
    const sun = 1 - Math.hypot(x - 200, y - 130) / 62, sky = (196 - y) / 200;
    const band = Math.abs(x - 200) < 46 - (y - 196) * 0.5 && Math.sin(y * 0.55) > 0.1;
    const v = y > 196 ? (band ? 0.75 : 0.12 + 0.18 * Math.max(0, Math.sin(x / 11 + y / 4))) : sun > 0 ? 1 : Math.max(0.05, sky * 0.5);
    ds.push({ x, y, r: 0.5 + clamp(v, 0, 1) * 4.4, dx: 0, dy: 0, vx: 0, vy: 0 });
  }
  const sunP = mk("path", { class: "k1" }, g), rest = mk("path", { class: "ink" }, g);
  const draw = () => {
    let a = "", b = "";
    for (const d of ds) { const s = dot(d.x + d.dx, d.y + d.dy, d.r * (1 - Math.min(0.6, Math.hypot(d.dx, d.dy) / 40))); if ((d.y < 196 && Math.hypot(d.x - 200, d.y - 130) < 64) || (d.y > 196 && d.r > 3.5)) a += s; else b += s; }
    sunP.setAttribute("d", a); rest.setAttribute("d", b);
  };
  draw();
  return (dt, _n, rm) => { const go = part(ds, P, 52, 2600, dt, rm); draw(); return go || P.on; };
};

/** A field of characters: round the pointer they turn denser, and a ring of them ripples out as it moves. */
export const ascii: Make = ({ g, P }) => {
  const RAMP = " .:-=+*#%@", cols = 26, rows = 14, cw = 14, rh = 20, x0 = 200 - ((cols - 1) * cw) / 2, y0 = 160 - ((rows - 1) * rh) / 2;
  const T: SVGTextElement[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const t = mk("text", { x: x0 + i * cw, y: y0 + j * rh, "font-size": 15, class: "ink", style: "font-family:ui-monospace,monospace;font-weight:600" }, g); T.push(t); }
  const rings: { x: number; y: number; t: number }[] = [];
  let last = 0, t = 0;
  const lvl = new Array(T.length).fill(-1);
  return (dt, now, rm) => {
    t += dt;
    if (P.on && P.speed > 120 && now - last > 160 && !rm) { rings.push({ x: P.x, y: P.y, t: 0 }); last = now; }
    for (const r of rings) r.t += dt;
    while (rings.length && rings[0].t > 1.4) rings.shift();
    T.forEach((el, k) => {
      const x = x0 + (k % cols) * cw, y = y0 + Math.floor(k / cols) * rh;
      let v = 0.08 + 0.06 * Math.sin(x / 30 + y / 22 + t * 0.6);
      if (P.on) v += clamp(1 - Math.hypot(x - P.x, (y - P.y) * 1.2) / 90, 0, 1) * 0.9;
      for (const r of rings) { const d = Math.hypot(x - r.x, y - r.y), w = r.t * 220; v += Math.max(0, 1 - Math.abs(d - w) / 18) * (1 - r.t / 1.4) * 0.7; }
      const n = clamp(Math.round(v * (RAMP.length - 1)), 0, RAMP.length - 1);
      if (n !== lvl[k]) { lvl[k] = n; el.textContent = RAMP[n]; el.setAttribute("class", n > 6 ? "k2" : "ink"); }
    });
    return !rm && (P.on || rings.length > 0 || true);
  };
};

/** A scratch card: rub it and the silver comes off, showing the drawing underneath. Leave it, and it slowly covers over again. */
export const scratch: Make = ({ g, P }) => {
  mk("rect", { x: 60, y: 50, width: 280, height: 220, rx: 14, class: "sil" }, g);
  const art = mk("g", {}, g);
  mk("path", { d: "M200 82L222 136L280 140L236 176L250 232L200 202L150 232L164 176L120 140L178 136Z", class: "k1 sil" }, art);
  mk("path", { d: "M186 160q14 12 28 0M188 146h2M210 146h2", class: "nf hi", style: "stroke-width:2.5px" }, art);
  const cw = 14, cols = 18, rows = 14, x0 = 74, y0 = 62;
  const cov = new Float32Array(cols * rows).fill(1);
  const foil = mk("path", { class: "fo", style: "fill:var(--hl-edge)" }, g), grain = mk("path", { class: "paper", "fill-opacity": 0.45 }, g);
  const R = rnd(4), specks = Array.from({ length: cov.length }, () => [R() * cw, R() * cw] as const);
  const draw = () => {
    let a = "", b = "";
    for (let k = 0; k < cov.length; k++) {
      const c = cov[k]; if (c < 0.05) continue;
      const x = x0 + (k % cols) * cw, y = y0 + Math.floor(k / cols) * cw, s = cw * Math.min(1, c * 1.2), o = (cw - s) / 2;
      a += `M${r2(x + o)} ${r2(y + o)}h${r2(s + 0.6)}v${r2(s + 0.6)}h${r2(-s - 0.6)}Z`;
      if (c > 0.6) b += dot(x + specks[k][0], y + specks[k][1], 0.9);
    }
    foil.setAttribute("d", a); grain.setAttribute("d", b);
  };
  draw();
  let any = true;
  return (dt) => {
    any = false;
    for (let k = 0; k < cov.length; k++) {
      const x = x0 + (k % cols) * cw + cw / 2, y = y0 + Math.floor(k / cols) * cw + cw / 2;
      if (P.on && Math.hypot(x - P.x, y - P.y) < 24) { cov[k] = Math.max(0, cov[k] - dt * 6); any = true; }
      else if (!P.on && P.still > 4 && cov[k] < 1) { cov[k] = Math.min(1, cov[k] + dt * 0.7); any = true; }
    }
    draw();
    return any || P.on || P.still < 4.2;
  };
};

/** A dark room: the pointer is a torch, and only what its beam falls on can be seen. */
export const torch: Make = ({ g, P, svg }) => {
  const room = mk("g", {}, g);
  mk("path", { d: "M40 260H360M40 260V40M360 260V40", class: "nf" }, room);
  mk("path", { d: "M70 120H170M70 160H170M80 120v-26h12v26M98 120v-34h10v34M114 120v-22h16v22M140 120l8 -30 9 3 -8 27M80 160v-18h40v18M128 160v-30h10v30", class: "nf hi" }, room);
  mk("path", { d: "M220 80h90v70h-90ZM265 80v70M220 115h90", class: "nf hi" }, room);
  mk("path", { d: "M230 260v-60h70v60M226 200h78M245 200v-14h40v14", class: "nf hi" }, room);
  mk("path", { d: "M90 260c0 -40 60 -40 60 0M100 230l-8 -30M140 230l8 -30M86 196h28", class: "nf hi" }, room);
  const cat = mk("g", { transform: "translate(320 252)" }, room);
  mk("path", { d: "M-16 0c0 -20 32 -20 32 0ZM-12 -16l2 -10 5 6M12 -16l-2 -10 -5 6", class: "k1 sil" }, cat);
  mk("path", { d: "M16 -4q14 2 10 -16", class: "nf sil" }, cat);
  const id = "lw-torch-" + Math.random().toString(36).slice(2, 8);
  const defs = mk("defs", {}, svg);
  const rg = mk("radialGradient", { id: id + "g" }, defs);
  mk("stop", { offset: 0.55, "stop-color": "#000" }, rg); mk("stop", { offset: 1, "stop-color": "#fff" }, rg);
  const m = mk("mask", { id, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 400, height: 320 }, defs);
  mk("rect", { x: 0, y: 0, width: 400, height: 320, style: "fill:#fff;stroke:none" }, m);
  const spot = mk("circle", { r: 0, style: `fill:url(#${id}g);stroke:none` }, m);
  mk("rect", { x: 0, y: 0, width: 400, height: 320, class: "ink", mask: `url(#${id})`, "fill-opacity": 0.94 }, g);
  const beam = mk("circle", { r: 0, class: "nf s3", "stroke-opacity": 0.6 }, g);
  const r: Sp = { x: 0, v: 0 }, x: Sp = { x: 200, v: 0 }, y: Sp = { x: 160, v: 0 };
  return (dt, _n, rm) => {
    let go = spr(r, P.on ? 70 : 0, dt, rm, 90, 12);
    go = spr(x, P.on ? P.x : x.x, dt, rm, 200, 24) || go; go = spr(y, P.on ? P.y : y.x, dt, rm, 200, 24) || go;
    at(spot, { cx: x.x, cy: y.x, r: Math.max(0, r.x) }); at(beam, { cx: x.x, cy: y.x, r: Math.max(0, r.x * 0.9) });
    return go || P.on;
  };
};

/** A word made of dots: the pointer blows them apart, and they drift back into their letters. */
export const dotword: Make = ({ g, P, stage }) => {
  const ds: D[] = [];
  const cv = stage.ownerDocument.createElement("canvas"); cv.width = 400; cv.height = 320;
  const cx = cv.getContext("2d");
  if (cx) {
    cx.font = "900 118px ui-sans-serif, system-ui, sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("DOTS", 200, 166);
    const im = cx.getImageData(0, 0, 400, 320).data;
    for (let y = 2; y < 320; y += 7) for (let x = 2; x < 400; x += 7) if (im[(y * 400 + x) * 4 + 3] > 128) ds.push({ x, y, r: 2.4, dx: 0, dy: 0, vx: 0, vy: 0 });
  }
  const R = rnd(2), col = ds.map(() => (R() < 0.12 ? 1 : 0));
  const a = mk("path", { class: "ink" }, g), b = mk("path", { class: "k1" }, g);
  const draw = () => { let s = "", t = ""; ds.forEach((d, i) => { const q = dot(d.x + d.dx, d.y + d.dy, d.r); if (col[i]) t += q; else s += q; }); a.setAttribute("d", s); b.setAttribute("d", t); };
  draw();
  return (dt, _n, rm) => {
    const go = part(ds, P, 46 + Math.min(40, P.speed / 20), 3200 + Math.min(6000, P.speed * 6), dt, rm);
    draw();
    return go || P.on;
  };
};

/** A grid of dots like a pond: moving the pointer drops ripples that spread and fade. */
export const ripple: Make = ({ g, P }) => {
  const pts: [number, number][] = [];
  for (let y = 36; y <= 284; y += 16) for (let x = 24; x <= 376; x += 16) pts.push([x, y]);
  const p1 = mk("path", { class: "ink" }, g), p2 = mk("path", { class: "k2" }, g);
  const rings: { x: number; y: number; t: number }[] = [];
  let last = 0;
  const draw = () => {
    let a = "", b = "";
    for (const [x, y] of pts) {
      let ox = 0, oy = 0, lift = 0;
      for (const r of rings) {
        const dx = x - r.x, dy = y - r.y, d = Math.hypot(dx, dy) || 1, w = r.t * 160, e = Math.exp(-((d - w) ** 2) / 260) * (1 - r.t / 2.2);
        ox += (dx / d) * e * 6; oy += (dy / d) * e * 6; lift += e;
      }
      const s = dot(x + ox, y + oy, 1.6 + lift * 2.6);
      if (lift > 0.35) b += s; else a += s;
    }
    p1.setAttribute("d", a); p2.setAttribute("d", b);
  };
  draw();
  return (dt, now, rm) => {
    if (P.on && !rm && P.speed > 60 && now - last > 220) { rings.push({ x: P.x, y: P.y, t: 0 }); last = now; if (rings.length > 6) rings.shift(); }
    for (const r of rings) r.t += dt;
    while (rings.length && rings[0].t > 2.2) rings.shift();
    draw();
    return rings.length > 0 || P.on;
  };
};

/** A pin-art board: the pins under the pointer are pushed up into a dome, and slide back when it lifts. */
export const pinart: Make = ({ g, P }) => {
  mk("path", { d: "M40 250L200 290L360 250L200 210Z", class: "sil" }, g);
  const cols = 15, rows = 15, ps: { u: number; v: number; h: Sp }[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) ps.push({ u: i / (cols - 1), v: j / (rows - 1), h: { x: 0, v: 0 } });
  const shaft = mk("path", { class: "nf" }, g), heads = mk("path", { class: "ink" }, g), hot = mk("path", { class: "k1" }, g);
  const iso = (u: number, v: number): [number, number] => [200 + (u - v) * 152, 214 + (u + v) * 38];
  ps.sort((a, b) => a.u + a.v - (b.u + b.v));
  return (dt, _n, rm) => {
    let go = false, s = "", h = "", k = "";
    for (const p of ps) {
      const [x, y] = iso(p.u, p.v);
      const f = P.on ? ss(1 - Math.hypot(x - P.x, (y - (P.y + 60)) * 1.8) / 90) : 0;
      go = spr(p.h, f * 70, dt, rm, 120, 13) || go;
      const top = y - 8 - Math.max(0, p.h.x);
      s += `M${r2(x)} ${r2(y)}V${r2(top)}`;
      const d = dot(x, top, 2.2);
      if (p.h.x > 30) k += d; else h += d;
    }
    shaft.setAttribute("d", s); heads.setAttribute("d", h); hot.setAttribute("d", k);
    return go || P.on;
  };
};

/** A sun in an ordered dither, the pointer's place setting where the sun stands and how bright the sky is. */
export const dither: Make = ({ g, P }) => {
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const c = 8, cols = 44, rows = 32, x0 = 24, y0 = 32;
  const sky = mk("path", { class: "ink" }, g), sun = mk("path", { class: "k1" }, g);
  mk("path", { d: `M${x0} ${y0 + 22 * c}H${x0 + cols * c}`, class: "nf hi" }, g);
  const sx: Sp = { x: 200, v: 0 }, sy: Sp = { x: 150, v: 0 };
  return (dt, _n, rm) => {
    let go = spr(sx, P.on ? P.x : 200, dt, rm, 40, 12);
    go = spr(sy, P.on ? clamp(P.y, 40, 230) : 150, dt, rm, 40, 12) || go;
    let a = "", b = "";
    const hz = y0 + 22 * c;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = x0 + i * c + c / 2, y = y0 + j * c + c / 2, th = B[(j % 4) * 4 + (i % 4)];
      const d = Math.hypot(x - sx.x, y - sy.x);
      if (y < hz) {
        if (d < 34) { if (th < 0.9) b += `M${x0 + i * c} ${y0 + j * c}h${c - 1}v${c - 1}h${1 - c}Z`; continue; }
        const v = clamp(0.15 + (hz - y) / 240 * 0.25 + Math.max(0, 1 - d / 130) * -0.25 + (sy.x - 40) / 600, 0, 1);
        if (th < v) a += `M${x0 + i * c} ${y0 + j * c}h${c - 1}v${c - 1}h${1 - c}Z`;
      } else {
        const ref = Math.abs(x - sx.x) < 30 - (y - hz) * 0.3 && Math.sin(y * 0.9) > -0.2;
        const v = 0.55 + (y - hz) / 300;
        if (ref) { if (th < 0.6) b += `M${x0 + i * c} ${y0 + j * c}h${c - 1}v${c / 2}h${1 - c}Z`; }
        else if (th < v) a += `M${x0 + i * c} ${y0 + j * c}h${c - 1}v${c - 1}h${1 - c}Z`;
      }
    }
    sky.setAttribute("d", a); sun.setAttribute("d", b);
    return go || P.on;
  };
};

/** A leaf: wherever the pointer goes over it a bite is taken; leave it alone and it grows back. */
export const bite: Make = ({ g, P, svg }) => {
  const id = "lw-bite-" + Math.random().toString(36).slice(2, 8);
  const defs = mk("defs", {}, svg), m = mk("mask", { id, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 400, height: 320 }, defs);
  mk("rect", { x: 0, y: 0, width: 400, height: 320, style: "fill:#fff;stroke:none" }, m);
  const holes = mk("g", {}, m);
  const leaf = mk("g", { mask: `url(#${id})` }, g);
  mk("path", { d: "M70 250C70 140 170 60 330 60C330 200 240 270 110 260Z", class: "k3 sil" }, leaf);
  mk("path", { d: "M84 248C160 180 240 120 320 70M140 200l-6 -50M180 166l-4 -60M220 136l0 -50M150 194l60 10M190 160l70 6M232 128l64 0", class: "nf sil" }, leaf);
  mk("path", { d: "M84 248L58 280", class: "nf sil", style: "stroke-width:3px" }, g);
  const B: { x: number; y: number; r: number; el: SVGCircleElement }[] = [];
  const crumbs = mk("path", { class: "k3" }, g);
  let last = 0, cr: { x: number; y: number; vy: number; vx: number }[] = [];
  const inside = (x: number, y: number) => { const u = (x - 70) / 260, v = (260 - y) / 200; return u > 0.02 && v > 0.02 && u < 1 && v < 1 && Math.abs(u - v) < 0.42; };
  return (dt, now, rm) => {
    if (P.on && inside(P.x, P.y) && now - last > 130 && P.still < 0.1) {
      last = now;
      if (!B.some((b) => Math.hypot(b.x - P.x, b.y - P.y) < 8)) {
        const b = { x: P.x, y: P.y, r: 0, el: mk("circle", { cx: P.x, cy: P.y, r: 0, style: "fill:#000;stroke:none" }, holes) };
        B.push(b);
        if (!rm) for (let i = 0; i < 4; i++) cr.push({ x: P.x, y: P.y, vx: (Math.random() - 0.5) * 80, vy: -Math.random() * 60 });
        if (B.length > 60) B.shift()!.el.remove();
      }
    }
    let go = false;
    for (const b of B) {
      const want = !P.on && P.still > 3 ? 0 : 14;
      const k = ease(want ? 18 : 0.8, dt, rm);
      b.r = lerp(b.r, want, k);
      if (Math.abs(b.r - want) > 0.1) go = true;
      at(b.el, { r: Math.max(0, b.r) });
    }
    for (let i = B.length - 1; i >= 0; i--) if (B[i].r < 0.2 && !P.on && P.still > 3) { B[i].el.remove(); B.splice(i, 1); }
    cr = cr.filter((c) => c.y < 300);
    for (const c of cr) { c.vy += 400 * dt; c.x += c.vx * dt; c.y += c.vy * dt; }
    crumbs.setAttribute("d", cr.map((c) => dot(c.x, c.y, 2)).join(""));
    return go || cr.length > 0 || P.on || B.length > 0;
  };
};

/** Graph paper under a magnifying glass: the lines swell inside the lens wherever the pointer holds it. */
export const lens: Make = ({ g, P }) => {
  const grid = mk("path", { class: "nf" }, g), fine = mk("path", { class: "nf lo" }, g);
  const glass = mk("circle", { r: 0, class: "nf hi", style: "stroke-width:3px" }, g);
  const handle = mk("path", { class: "nf k1 s1", style: "stroke-width:9px" }, g);
  const x: Sp = { x: 200, v: 0 }, y: Sp = { x: 160, v: 0 }, r: Sp = { x: 0, v: 0 };
  const warp = (px: number, py: number): [number, number] => {
    const dx = px - x.x, dy = py - y.x, d = Math.hypot(dx, dy), R = Math.max(1, r.x);
    if (d >= R) return [px, py];
    const k = Math.pow(d / R, 0.6) * R / (d || 1);
    return [x.x + dx * k, y.x + dy * k];
  };
  const lineD = (pts: [number, number][]) => "M" + pts.map((p) => r2(p[0]) + " " + r2(p[1])).join("L");
  return (dt, _n, rm) => {
    let go = spr(x, P.on ? P.x : x.x, dt, rm, 160, 20);
    go = spr(y, P.on ? P.y : y.x, dt, rm, 160, 20) || go;
    go = spr(r, P.on ? 66 : 0, dt, rm, 120, 14) || go;
    let a = "", b = "";
    for (let gx = 24; gx <= 376; gx += 16) { const pts: [number, number][] = []; for (let gy = 24; gy <= 296; gy += 4) pts.push(warp(gx, gy)); (gx % 64 === 24 ? (a += lineD(pts)) : (b += lineD(pts))); }
    for (let gy = 24; gy <= 296; gy += 16) { const pts: [number, number][] = []; for (let gx = 24; gx <= 376; gx += 4) pts.push(warp(gx, gy)); (gy % 64 === 24 ? (a += lineD(pts)) : (b += lineD(pts))); }
    grid.setAttribute("d", a); fine.setAttribute("d", b);
    const R = Math.max(0, r.x);
    at(glass, { cx: x.x, cy: y.x, r: R });
    handle.setAttribute("d", R < 2 ? "" : `M${r2(x.x + R * 0.72)} ${r2(y.x + R * 0.72)}l${r2(R * 0.55)} ${r2(R * 0.55)}`);
    return go || P.on;
  };
};
