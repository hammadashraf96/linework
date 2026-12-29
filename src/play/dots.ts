/* Dot and reveal fields: drawings made of many small marks that part, change or uncover round the pointer.
   Where there are hundreds of marks they are written into one path per frame, which stays fast. */
import { mk, at, clamp, lerp, ease, ss, rnd, spr, r2, smooth, type Make, type Sp } from "./kit";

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
  mk("rect", { x: 60, y: 50, width: 280, height: 220, rx: 14, class: "rim" }, g);
  const art = mk("g", {}, g);
  mk("path", { d: "M200 82L222 136L280 140L236 176L250 232L200 202L150 232L164 176L120 140L178 136Z", class: "k1 rim" }, art);
  mk("path", { d: "M186 160q14 12 28 0M188 146h2M210 146h2", class: "wire bright", style: "stroke-width:2.5px" }, art);
  const cw = 14, cols = 18, rows = 14, x0 = 74, y0 = 62;
  const cov = new Float32Array(cols * rows).fill(1);
  const foil = mk("path", { class: "flat", style: "fill:var(--l-edge)" }, g), grain = mk("path", { class: "paper", "fill-opacity": 0.45 }, g);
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
  mk("path", { d: "M40 260H360M40 260V40M360 260V40", class: "wire" }, room);
  mk("path", { d: "M70 120H170M70 160H170M80 120v-26h12v26M98 120v-34h10v34M114 120v-22h16v22M140 120l8 -30 9 3 -8 27M80 160v-18h40v18M128 160v-30h10v30", class: "wire bright" }, room);
  mk("path", { d: "M220 80h90v70h-90ZM265 80v70M220 115h90", class: "wire bright" }, room);
  mk("path", { d: "M230 260v-60h70v60M226 200h78M245 200v-14h40v14", class: "wire bright" }, room);
  mk("path", { d: "M90 260c0 -40 60 -40 60 0M100 230l-8 -30M140 230l8 -30M86 196h28", class: "wire bright" }, room);
  const cat = mk("g", { transform: "translate(320 252)" }, room);
  mk("path", { d: "M-16 0c0 -20 32 -20 32 0ZM-12 -16l2 -10 5 6M12 -16l-2 -10 -5 6", class: "k1 rim" }, cat);
  mk("path", { d: "M16 -4q14 2 10 -16", class: "wire rim" }, cat);
  const id = "lw-torch-" + Math.random().toString(36).slice(2, 8);
  const defs = mk("defs", {}, svg);
  const rg = mk("radialGradient", { id: id + "g" }, defs);
  mk("stop", { offset: 0.55, "stop-color": "#000" }, rg); mk("stop", { offset: 1, "stop-color": "#fff" }, rg);
  const m = mk("mask", { id, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 400, height: 320 }, defs);
  mk("rect", { x: 0, y: 0, width: 400, height: 320, style: "fill:#fff;stroke:none" }, m);
  const spot = mk("circle", { r: 0, style: `fill:url(#${id}g);stroke:none` }, m);
  mk("rect", { x: 0, y: 0, width: 400, height: 320, class: "ink", mask: `url(#${id})`, "fill-opacity": 0.94 }, g);
  const beam = mk("circle", { r: 0, class: "wire s3", "stroke-opacity": 0.6 }, g);
  const r: Sp = { x: 0, v: 0 }, x: Sp = { x: 200, v: 0 }, y: Sp = { x: 160, v: 0 };
  return (dt, _n, rm) => {
    let go = spr(r, P.on ? 70 : 0, dt, rm, 90, 12);
    go = spr(x, P.on ? P.x : x.x, dt, rm, 200, 24) || go; go = spr(y, P.on ? P.y : y.x, dt, rm, 200, 24) || go;
    at(spot, { cx: x.x, cy: y.x, r: Math.max(0, r.x) }); at(beam, { cx: x.x, cy: y.x, r: Math.max(0, r.x * 0.9) });
    return go || P.on;
  };
};

/** A word made of dots: the pointer blows them apart, and they drift back into their letters. */
export const dotword: Make = ({ g, P, box }) => {
  const ds: D[] = [];
  const cv = box.ownerDocument.createElement("canvas"); cv.width = 400; cv.height = 320;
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
  mk("path", { d: "M40 250L200 290L360 250L200 210Z", class: "rim" }, g);
  const cols = 15, rows = 15, ps: { u: number; v: number; h: Sp }[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) ps.push({ u: i / (cols - 1), v: j / (rows - 1), h: { x: 0, v: 0 } });
  const shaft = mk("path", { class: "wire" }, g), heads = mk("path", { class: "ink" }, g), hot = mk("path", { class: "k1" }, g);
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
  mk("path", { d: `M${x0} ${y0 + 22 * c}H${x0 + cols * c}`, class: "wire bright" }, g);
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
  mk("path", { d: "M70 250C70 140 170 60 330 60C330 200 240 270 110 260Z", class: "k3 rim" }, leaf);
  mk("path", { d: "M84 248C160 180 240 120 320 70M140 200l-6 -50M180 166l-4 -60M220 136l0 -50M150 194l60 10M190 160l70 6M232 128l64 0", class: "wire rim" }, leaf);
  mk("path", { d: "M84 248L58 280", class: "wire rim", style: "stroke-width:3px" }, g);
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
  const grid = mk("path", { class: "wire" }, g), fine = mk("path", { class: "wire faint" }, g);
  const glass = mk("circle", { r: 0, class: "wire bright", style: "stroke-width:3px" }, g);
  const handle = mk("path", { class: "wire k1 s1", style: "stroke-width:9px" }, g);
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

/* ---------- v0.6: fogged window, rivet plate, ridge lines, snow, painting ---------- */

/** A fogged window at night: wipe it with the pointer to see the street, drops run down the clear streaks, and it slowly fogs over again. */
export const fog: Make = ({ g, P }) => {
  mk("rect", { x: 70, y: 40, width: 260, height: 240, class: "rim" }, g);
  const st = mk("g", {}, g);
  mk("circle", { cx: 280, cy: 90, r: 18, class: "k3 rim" }, st);
  mk("path", { d: "M74 230V170L110 140L146 170V230ZM146 230V120H210V230ZM210 230V160L250 130L290 160V180H326V230Z", class: "k2 rim" }, st);
  mk("path", { d: "M120 180h14v14h-14ZM164 140h12v12h-12ZM188 140h12v12h-12ZM164 170h12v12h-12ZM236 184h14v14h-14Z", class: "k1 rim" }, st);
  mk("path", { d: "M74 230H326V276H74Z", class: "rim" }, st);
  mk("path", { d: "M90 254h40M170 254h40M250 254h40", class: "wire faint dash" }, st);
  const cw = 10, cols = 26, rows = 24, x0 = 70, y0 = 40, cov = new Float32Array(cols * rows).fill(1);
  const mist = mk("path", { class: "paper", "fill-opacity": 0.9 }, g);
  const drops: { x: number; y: number; v: number; left: number }[] = [], dropP = mk("path", { class: "paper" }, g);
  mk("path", { d: "M200 40V280M70 160H330", class: "wire rim", style: "stroke-width:6px" }, g);
  const R = rnd(31);
  // one swipe already wiped across it, so the street shows before anyone points
  for (let k = 0; k < cov.length; k++) { const x = (k % cols) / cols, y = Math.floor(k / cols) / rows; if (Math.abs(y - (0.62 - 0.35 * x + 0.06 * Math.sin(x * 9))) < 0.07) cov[k] = 0; }
  const draw = () => {
    let d = "";
    for (let k = 0; k < cov.length; k++) { const c = cov[k]; if (c < 0.08) continue; d += dot(x0 + (k % cols) * cw + cw / 2, y0 + Math.floor(k / cols) * cw + cw / 2, (cw * 0.75) * Math.sqrt(c)); }
    mist.setAttribute("d", d);
    dropP.setAttribute("d", drops.map((q) => dot(q.x, q.y, 2.2)).join(""));
  };
  draw();
  return (dt, _n, rm) => {
    let go = false;
    for (let k = 0; k < cov.length; k++) {
      const x = x0 + (k % cols) * cw + cw / 2, y = y0 + Math.floor(k / cols) * cw + cw / 2;
      if (P.on && Math.hypot(x - P.x, y - P.y) < 26) {
        if (cov[k] > 0.6 && R() < 0.02 && drops.length < 14 && !rm) drops.push({ x, y, v: 0, left: 40 + R() * 80 });
        cov[k] = Math.max(0, cov[k] - dt * 7); go = true;
      } else if (P.still > 2.5 && cov[k] < 1) { cov[k] = Math.min(1, cov[k] + dt * 0.08); go = true; }
    }
    // a drop runs down, clearing a thin line, until its water is spent
    for (const q of drops) {
      q.v = Math.min(60, q.v + dt * 80); const dy = q.v * dt; q.y += dy; q.left -= dy;
      const i = Math.floor((q.x - x0) / cw), j = Math.floor((q.y - y0) / cw);
      if (j >= 0 && j < rows) cov[j * cols + i] = Math.min(cov[j * cols + i], 0.15);
    }
    for (let i = drops.length - 1; i >= 0; i--) if (drops[i].left < 0 || drops[i].y > 276) drops.splice(i, 1);
    draw();
    return go || drops.length > 0 || P.on || P.still < 3;
  };
};

/** A riveted steel plate: the pointer is the light, and every rivet's shine and shadow turn with it. */
export const rivets: Make = ({ g, P }) => {
  mk("rect", { x: 50, y: 40, width: 300, height: 240, rx: 10, class: "k2 rim" }, g);
  mk("path", { d: "M200 40V280M50 160H350", class: "wire faint" }, g);
  const pts: [number, number, number][] = [];
  for (let x = 66; x <= 334; x += 22) { pts.push([x, 56, 4.5], [x, 264, 4.5]); }
  for (let y = 78; y <= 242; y += 22) { pts.push([66, y, 4.5], [334, y, 4.5]); }
  for (let x = 72; x <= 328; x += 22) pts.push([x, 160, 4], [200, 0, 0]);
  // a bolt of lightning picked out in larger rivets
  const bolt: [number, number][] = [[216, 72], [168, 164], [206, 164], [176, 250], [240, 140], [200, 140], [232, 72]];
  for (let k = 0; k < bolt.length - 1; k++) { const [ax, ay] = bolt[k], [bx, by] = bolt[k + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 14); for (let i = 0; i < n; i++) pts.push([lerp(ax, bx, i / n), lerp(ay, by, i / n), 6]); }
  const P2 = pts.filter((p) => p[2] > 0);
  const sh = mk("path", { class: "flat", style: "fill:var(--l-edge);opacity:.35" }, g), body = mk("path", { class: "rim" }, g), shine = mk("path", { class: "k3 flat" }, g);
  const L = { x: 120, y: 80 };
  return (dt, now, rm) => {
    const tx = P.on ? P.x : 200 + Math.cos(now / 2400) * 140, ty = P.on ? P.y : 120 + Math.sin(now / 2400) * 60, k = ease(8, dt, rm);
    L.x += (tx - L.x) * k; L.y += (ty - L.y) * k;
    let a = "", b = "", c = "";
    for (const [x, y, r] of P2) {
      const dx = L.x - x, dy = L.y - y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, near = clamp(1 - d / 220, 0.15, 1);
      a += dot(x - ux * r * 0.45, y - uy * r * 0.45, r * 1.05);
      b += dot(x, y, r);
      c += dot(x + ux * r * 0.42, y + uy * r * 0.42, r * 0.38 * (0.5 + near));
    }
    sh.setAttribute("d", a); body.setAttribute("d", b); shine.setAttribute("d", c);
    return !rm || P.on;
  };
};

/** Ridge lines, one behind another: under the pointer they lift into a hill, and settle flat when it goes. */
export const ridges: Make = ({ g, P }) => {
  const N = 18, S = 41, xs = Array.from({ length: S }, (_, i) => 30 + (i * 340) / (S - 1));
  const H = Array.from({ length: N }, () => new Float32Array(S));
  const els = Array.from({ length: N }, (_, j) => mk("path", { class: j % 6 === 5 ? "rim" : "" }, g));
  const R = rnd(14), bumps = Array.from({ length: N }, () => Array.from({ length: S }, () => R() * 4));
  return (dt, now, rm) => {
    const k = ease(5, dt, rm);
    let go = false;
    for (let j = 0; j < N; j++) {
      const y = 70 + j * 12, row = H[j];
      for (let i = 0; i < S; i++) {
        const px = P.on ? P.x : 200 + Math.sin(now / 3000) * 60, py = P.on ? P.y : 180, amp = P.on ? 70 : 26;
        const target = amp * Math.exp(-((xs[i] - px) ** 2) / 1800 - ((y - py) ** 2) / 2600) * (0.8 + 0.2 * Math.sin(i * 0.9 + j)) + bumps[j][i];
        const v = row[i] + (target - row[i]) * k; if (Math.abs(v - row[i]) > 0.05) go = true; row[i] = v;
      }
      // closed and filled with the plate, so each ridge hides the ones behind it
      const top = xs.map((x, i) => [x, y - row[i]] as [number, number]);
      els[j].setAttribute("d", smooth(top) + `L370 ${y + 40}L30 ${y + 40}Z`);
    }
    return go || !rm || P.on;
  };
};

/** A cabin in falling snow: flakes settle on the roof and the ground; the pointer blows them about and sweeps the roof clear. */
export const snow: Make = ({ g, P }) => {
  mk("path", { d: "M130 270V170H270V270Z", class: "k2 rim" }, g);
  mk("path", { d: "M182 270V214H218V270ZM146 190h24v22h-24ZM230 190h24v22h-24Z", class: "k1 rim" }, g);
  mk("path", { d: "M244 140V104H262V152", class: "rim" }, g);
  mk("path", { d: "M114 176L200 112L286 176", class: "wire rim", style: "stroke-width:4px" }, g);
  mk("path", { d: "M20 272H380", class: "wire rim" }, g);
  const roofY = (x: number) => (x < 200 ? 176 - ((x - 114) / 86) * 64 : 112 + ((x - 200) / 86) * 64);
  const RB = 30, roof = new Float32Array(RB).fill(10), GB = 40, ground = new Float32Array(GB).fill(12);
  const roofP = mk("path", { class: "paper", style: "stroke:var(--l-edge)" }, g), groundP = mk("path", { class: "paper", style: "stroke:var(--l-edge)" }, g);
  const R = rnd(9), F = Array.from({ length: 70 }, () => ({ x: R() * 400, y: R() * 320, vx: 0, vy: 20 + R() * 20, r: 1.2 + R() * 1.6, ph: R() * 6 }));
  const flakes = mk("path", { class: "paper", style: "stroke:var(--l-line);stroke-width:.6px" }, g);
  let t = 0;
  return (dt, _n, rm) => {
    t += dt;
    const h = Math.min(dt, 1 / 30) * (rm ? 0 : 1);
    let fd = "";
    for (const f of F) {
      if (P.on) { const dx = f.x - P.x, dy = f.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < 50) { f.vx += (dx / d) * 900 * h; f.vy += (dy / d) * 600 * h; } }
      f.vx *= 0.96; f.vy += (24 - f.vy) * 2 * h;
      f.x += (f.vx + Math.sin(t + f.ph) * 8) * h; f.y += f.vy * h;
      let land = false;
      if (f.x > 114 && f.x < 286) { const i = Math.floor(((f.x - 114) / 172) * RB); if (f.y > roofY(f.x) - roof[i] - 2 && f.y < roofY(f.x) + 6) { roof[i] = Math.min(14, roof[i] + 0.9); land = true; } }
      if (!land && f.y > 270 - ground[Math.floor(clamp(f.x / 10, 0, GB - 1))]) { const i = Math.floor(clamp(f.x / 10, 0, GB - 1)); ground[i] = Math.min(18, ground[i] + 0.5); land = true; }
      if (land || f.y > 330 || f.x < -20 || f.x > 420) { f.y = -10 - R() * 60; f.x = R() * 400; f.vx = 0; f.vy = 20; }
      fd += dot(f.x, f.y, f.r);
    }
    // the pointer sweeps snow off the roof
    if (P.on) for (let i = 0; i < RB; i++) { const x = 114 + ((i + 0.5) / RB) * 172; if (Math.abs(x - P.x) < 18 && Math.abs(roofY(x) - roof[i] - P.y) < 26) roof[i] = Math.max(0, roof[i] - dt * 40); }
    const rt = Array.from({ length: RB + 1 }, (_, i) => { const x = 114 + (i / RB) * 172, k = Math.min(RB - 1, i); return [x, roofY(x) - (roof[k] + roof[Math.max(0, k - 1)]) / 2] as [number, number]; });
    roofP.setAttribute("d", smooth(rt) + `L286 ${roofY(286)}L200 112L114 176Z`);
    const gt = Array.from({ length: GB + 1 }, (_, i) => [i * 10, 272 - ground[Math.min(GB - 1, i)]] as [number, number]);
    groundP.setAttribute("d", smooth(gt) + "L400 280L0 280Z");
    flakes.setAttribute("d", fd);
    return !rm || P.on;
  };
};

/** A landscape that paints itself as the pointer crosses it: sky first, then hills, the house and the small things last. */
export const paint: Make = ({ g, P }) => {
  mk("rect", { x: 40, y: 40, width: 320, height: 240, class: "rim" }, g);
  const R = rnd(42), wob = (pts: [number, number][]) => smooth(pts.map(([x, y]) => [x + (R() - 0.5) * 3, y + (R() - 0.5) * 3] as [number, number]));
  const S: [string, string, number][] = [];
  for (let k = 0; k < 6; k++) { const y = 56 + k * 18; S.push([wob([[48, y], [140, y + 3], [250, y - 2], [352, y + 2]]), "s2", 16]); }
  S.push([wob(Array.from({ length: 13 }, (_, i) => [270 + Math.cos((i / 12) * 6.3) * 20, 92 + Math.sin((i / 12) * 6.3) * 20] as [number, number])), "s1", 12]);
  for (let k = 0; k < 4; k++) { const y = 186 + k * 12; S.push([wob([[48, y + 10], [110, y - 26 + k * 4], [190, y + 4], [270, y - 20], [352, y]]), "s3", 14]); }
  for (let k = 0; k < 4; k++) { const y = 232 + k * 12; S.push([wob([[48, y], [150, y - 10], [250, y + 4], [352, y - 6]]), "s1", 14]); }
  S.push([wob([[120, 236], [120, 196], [170, 196], [170, 236]]), "bright", 6], [wob([[114, 198], [145, 172], [176, 198]]), "s1", 7], [wob([[138, 236], [138, 216], [152, 216], [152, 236]]), "s3", 5]);
  S.push([wob([[270, 250], [272, 200]]), "bright", 6], [wob(Array.from({ length: 10 }, (_, i) => [272 + Math.cos(i * 1.9) * 18, 190 + Math.sin(i * 1.9) * 16] as [number, number])), "s2", 11]);
  S.push([wob([[90, 90], [96, 84], [102, 90]]), "bright", 2], [wob([[112, 80], [118, 74], [124, 80]]), "bright", 2], [wob([[300, 240], [304, 232], [308, 240]]), "s3", 3]);
  const els = S.map(([d, c, w]) => mk("path", { d, class: `wire ${c}`, pathLength: 1, style: `stroke-width:${w}px;stroke-linecap:round;stroke-dasharray:1 1;stroke-dashoffset:1;stroke-opacity:.92` }, g));
  // at rest it stays half painted, so it reads as a painting before anyone points at it
  const REST = 0.42;
  let reach = REST, shown = REST, dry = 0;
  return (dt, _n, rm) => {
    if (P.on) { reach = Math.max(reach, clamp((P.x - 50) / 290, 0, 1)); dry = 0; } else dry += dt;
    if (dry > 5) reach = Math.max(REST, reach - dt * 0.5);
    const k = ease(3, dt, rm), before = shown;
    shown += (reach - shown) * k;
    // the strokes go down one after another, each over its own share of the way
    els.forEach((el, i) => { const t = clamp(shown * els.length - i, 0, 1); el.style.strokeDashoffset = String(r2(1 - ss(t))); });
    return Math.abs(shown - before) > 0.0005 || P.on || (dry > 5 && reach > REST) || dry < 5.1;
  };
};
