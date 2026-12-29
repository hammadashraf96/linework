/* Creatures: small animals that live in the drawing and answer the pointer. */
import { mk, at, smooth, clamp, lerp, ease, ss, rnd, spr, rope, stepRope, rest, r2, type Make, type Sp } from "./kit";

const TAU = Math.PI * 2;
const ground = (g: SVGGElement, y = 262) => mk("path", { d: `M24 ${y}H376`, class: "wire" }, g);

/** An inchworm crawls after the pointer. Stop, and it spins a cocoon; wait, and a moth comes out and flies to the pointer. */
export const inchworm: Make = ({ g, P }) => {
  ground(g, 250);
  const N = 13, GAP = 12;
  const pts: [number, number][] = Array.from({ length: N }, (_, i) => [250 - i * GAP, 240]);
  const legs = mk("path", { class: "wire bright" }, g);
  const segs = pts.map((_, i) => mk("circle", { r: i === 0 ? 13 : 12 - i * 0.25, class: "k3 rim" }, g)).reverse();
  const eyes = [0, 1].map(() => mk("circle", { r: 1.6, class: "ink" }, g));
  const coc = mk("path", { class: "rim", opacity: 0 }, g), cocL = mk("path", { class: "wire faint", opacity: 0 }, g);
  const moth = mk("g", { opacity: 0 }, g);
  const wings = [0, 1].map((s) => mk("path", { class: s ? "k1 rim" : "k1 rim" }, moth));
  const spots = [0, 1].map(() => mk("circle", { r: 5, class: "paper" }, moth));
  const mb = mk("path", { class: "ink", d: "M-3 -15Q0 -19 3 -15L2.2 15Q0 18 -2.2 15Z" }, moth);
  void mb;
  let phase = 0, c = 0, hold = 0, t = 0;
  const m = { x: 200, y: 200, a: 0 }, mx: Sp = { x: 200, v: 0 }, my: Sp = { x: 200, v: 0 };
  return (dt, _n, rm) => {
    t += dt;
    const head = pts[0];
    if (phase === 0) {
      const tx = P.on ? clamp(P.x, 30, 370) : head[0], dx = tx - head[0];
      const crawl = Math.abs(dx) > 10 ? Math.sign(dx) * Math.min(Math.abs(dx), 46 * dt * (rm ? 50 : 1)) : 0;
      head[0] += crawl;
      const arch = Math.abs(crawl) > 0 ? (Math.sin(t * 7) * 0.5 + 0.5) : 0;
      for (let i = 1; i < N; i++) {
        const a = pts[i - 1], b = pts[i];
        b[0] = a[0] - Math.sign(head[0] - pts[N - 1][0] || 1) * GAP * (1 - 0.35 * arch * Math.sin((i / N) * Math.PI));
        b[1] = 240 - arch * 14 * Math.sin((i / (N - 1)) * Math.PI);
      }
      head[1] = 240;
      if (P.still > (P.on ? 1.6 : 1.4) && t > 1) { phase = 1; c = 0; }
    } else if (phase === 1) {
      if (P.still < 0.05 && c < 1) phase = 0;
      c = Math.min(1, c + dt / (rm ? 0.01 : 1.4));
      if (c >= 1) { hold += dt; if (hold > 1) { phase = 2; hold = 0; mx.x = head[0]; my.x = 226; mx.v = my.v = 0; } }
    } else {
      const tx = P.on ? P.x : 200 + Math.cos(t * 0.7) * 90, ty = P.on ? P.y - 14 : 120 + Math.sin(t * 1.3) * 30;
      spr(mx, tx, dt, rm, 14, 4); spr(my, ty, dt, rm, 14, 4);
      m.x = mx.x; m.y = my.x; m.a = clamp(mx.v / 12, -30, 30);
      if (!P.on && P.still > 6) { phase = 0; c = 0; pts.forEach((p, i) => { p[0] = m.x - i * GAP; p[1] = 240; }); }
    }
    const cs = phase === 1 ? ss(c) : phase === 2 ? 1 : 0;
    const cx = pts[Math.floor(N / 2)][0];
    segs.forEach((s, j) => {
      const i = N - 1 - j, p = pts[i];
      const x = lerp(p[0], cx, cs * 0.92), y = lerp(p[1], 238, cs);
      at(s, { cx: x, cy: y, opacity: phase === 2 ? 0 : 1 - cs * 0.6 });
    });
    const dir = Math.sign(pts[0][0] - pts[N - 1][0]) || 1;
    eyes.forEach((e, k) => at(e, { cx: pts[0][0] + dir * (3 + k * 3), cy: pts[0][1] - 3, opacity: cs > 0.2 ? 0 : 1 }));
    legs.setAttribute("d", cs > 0.2 ? "" : pts.filter((_, i) => i % 3 === 1).map((p, k) => `M${p[0].toFixed(1)} ${(p[1] + 6).toFixed(1)}l${(Math.sin(t * 9 + k) * 2.4).toFixed(1)} 6`).join(""));
    const w = 10 + 6 * cs, h = 6 + 18 * cs;
    at(coc, { d: `M${cx - w} 240C${cx - w} ${240 - h} ${cx + w} ${240 - h} ${cx + w} 240S${cx - w} ${240 + h * 0.4} ${cx - w} 240Z`, opacity: phase === 1 ? cs : phase === 2 ? 0.35 : 0 });
    at(cocL, { d: [0.3, 0.55, 0.8].map((f) => `M${(cx - w * f).toFixed(1)} ${(240 - h * 0.55).toFixed(1)}q${(w * f).toFixed(1)} 6 ${(w * f * 2).toFixed(1)} 0`).join(""), opacity: phase === 1 ? cs : 0 });
    const flap = phase === 2 ? 0.35 + 0.65 * Math.abs(Math.sin(t * (P.on ? 12 : 8))) : 0;
    at(moth, { opacity: phase === 2 ? 1 : 0, transform: `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.a.toFixed(1)})` });
    wings.forEach((wg, s) => {
      const k = s ? -1 : 1, W = 44 * flap;
      wg.setAttribute("d", `M0 -4C${k * W * 0.6} -26 ${k * W * 1.3} -16 ${k * W} 0C${k * W * 1.2} 14 ${k * W * 0.4} 20 0 6Z`);
      at(spots[s], { cx: k * W * 0.62, cy: -6 });
    });
    return phase !== 0 || P.on || P.still < 3;
  };
};

/** Five owls on a branch: their eyes follow the pointer, they blink, and when it goes they fall asleep. */
export const owls: Make = ({ g, P }) => {
  mk("path", { d: "M18 214C120 204 280 222 382 206", class: "rim wire" }, g);
  mk("path", { d: "M300 214l26 22m-6-6l14-4M90 210l-18 26", class: "wire" }, g);
  const R = rnd(7);
  const owl = [70, 135, 200, 265, 330].map((x, i) => {
    const s = 0.85 + R() * 0.3, y = 212 - i % 2 * 4;
    const o = mk("g", { transform: `translate(${x} ${y}) scale(${s.toFixed(2)})` }, g);
    mk("path", { d: "M-24 0C-28 -40 -22 -66 0 -68C22 -66 28 -40 24 0Z", class: "rim" }, o);
    mk("path", { d: "M-24 -60l6 -14 8 9M24 -60l-6 -14 -8 9", class: "rim" }, o);
    mk("path", { d: "M-12 -22q12 7 24 0M-10 -12q10 6 20 0M-7 -3q7 4 14 0", class: "wire faint" }, o);
    mk("path", { d: "M-10 0l-3 6M-2 0v7M6 0l3 6", class: "wire" }, o);
    const eyes = [-10, 10].map((ex) => {
      const ring = mk("circle", { cx: ex, cy: -44, r: 9, class: "rim" }, o);
      const pup = mk("circle", { r: 3.6, class: "ink" }, o);
      const lid = mk("path", { class: "k1 rim" }, o);
      return { ex, ring, pup, lid };
    });
    mk("path", { d: "M-3 -37l3 7 3 -7Z", class: "k1 rim" }, o);
    return { x, y: y - 44 * s, s, eyes, lid: { x: 0, v: 0 } as Sp, blink: 1 + R() * 4, px: { x: 0, v: 0 } as Sp, py: { x: 0, v: 0 } as Sp };
  });
  return (dt, _n, rm) => {
    let go = false;
    for (const w of owl) {
      w.blink -= dt;
      const sleep = !P.on && P.still > 1.2;
      let shut = sleep ? 1 : 0;
      if (!sleep && w.blink < 0.14) shut = 1;
      if (w.blink < 0) w.blink = 2 + Math.random() * 4;
      const dx = P.on ? P.x - w.x : 0, dy = P.on ? P.y - w.y : 0, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 60) * 4.4;
      go = spr(w.px, (dx / d) * k, dt, rm, 220, 20) || go;
      go = spr(w.py, (dy / d) * k, dt, rm, 220, 20) || go;
      go = spr(w.lid, shut, dt, rm, 600, 40) || go;
      for (const e of w.eyes) {
        at(e.pup, { cx: e.ex + w.px.x, cy: -44 + w.py.x, r: P.on && d < 70 ? 4.6 : 3.6 });
        const l = clamp(w.lid.x, 0, 1), top = -53, bot = -53 + 18 * l;
        e.lid.setAttribute("d", l < 0.03 ? "" : `M${e.ex - 9} -44A9 9 0 0 1 ${e.ex + 9} -44L${e.ex + 9} ${Math.min(-44, bot)}Q${e.ex} ${bot + 4} ${e.ex - 9} ${Math.min(-44, bot)}Z`.replace(/-44L/, `-44L`) + (l > 0.5 ? `M${e.ex - 9} -44Q${e.ex} ${-44 + 18 * (l - 0.5)} ${e.ex + 9} -44` : ""));
        void top;
      }
    }
    return go || P.on || P.still < 2;
  };
};

/** A snail slides after the pointer and leaves a shining trail. Move fast and it pulls into its shell. */
export const snail: Make = ({ g, P }) => {
  ground(g, 246);
  const trail = mk("path", { class: "wire s2", "stroke-opacity": 0.5, style: "stroke-width:3px" }, g);
  const sn = mk("g", {}, g);
  const foot = mk("path", { class: "k2 rim" }, sn);
  const stalks = mk("path", { class: "wire bright" }, sn);
  const tips = [0, 1].map(() => mk("circle", { r: 2.6, class: "ink" }, sn));
  const shell = mk("g", {}, sn);
  mk("path", { d: "M-30 -2C-36 -34 -4 -52 18 -36C34 -24 26 0 8 -4C-6 -8 -6 -26 6 -26", class: "k1 rim" }, shell);
  mk("path", { d: "M-30 -2C-36 -34 -4 -52 18 -36C34 -24 26 0 8 -4C-6 -8 -6 -26 6 -26C14 -26 14 -16 8 -16", class: "wire bright" }, shell);
  const x: Sp = { x: 120, v: 0 }, hide: Sp = { x: 0, v: 0 };
  let dir = 1, scared = 0, t = 0;
  const marks: number[] = [];
  return (dt, _n, rm) => {
    t += dt;
    if (P.on && P.speed > 700) scared = 1.8;
    scared = Math.max(0, scared - dt);
    const tx = P.on && !scared ? clamp(P.x, 50, 350) : x.x;
    const step = rm ? tx - x.x : clamp(tx - x.x, -22 * dt, 22 * dt);
    if (Math.abs(tx - x.x) > 4) { x.x += step; dir = Math.sign(step) || dir; if (!marks.length || Math.abs(marks[marks.length - 1] - x.x) > 3) marks.push(x.x); }
    if (marks.length > 90) marks.shift();
    const go = spr(hide, scared ? 1 : 0, dt, rm, 120, 18);
    const h = clamp(hide.x, 0, 1), body = 1 - h, wob = Math.sin(t * 5) * 1.5 * (Math.abs(step) > 0 ? 1 : 0.2);
    trail.setAttribute("d", marks.length > 1 ? `M${marks[0].toFixed(1)} 245` + marks.map((m) => `L${m.toFixed(1)} 245`).join("") : "");
    at(sn, { transform: `translate(${x.x.toFixed(1)} 244) scale(${(dir * 1.6).toFixed(1)} 1.6)` });
    const L = 40 * body + 10;
    foot.setAttribute("d", `M-34 0C-30 -8 ${(L - 10).toFixed(1)} ${(-8 + wob).toFixed(1)} ${L.toFixed(1)} -14C${(L + 8).toFixed(1)} -16 ${(L + 10).toFixed(1)} 0 ${(L - 2).toFixed(1)} 0Z`);
    const ex = (P.on ? clamp((P.x - x.x) * dir / 40, -1, 1) : 0) * 3, ey = P.on ? clamp((P.y - 200) / 60, -1, 1) * 2 : 0;
    const s1: [number, number] = [L - 4 + ex, -34 * body - 8 + ey], s2: [number, number] = [L + 6 + ex, -30 * body - 8 + ey];
    stalks.setAttribute("d", body < 0.15 ? "" : `M${L - 4} -12Q${L - 6} -24 ${s1[0].toFixed(1)} ${s1[1].toFixed(1)}M${L + 2} -12Q${L + 2} -22 ${s2[0].toFixed(1)} ${s2[1].toFixed(1)}`);
    at(tips[0], { cx: s1[0], cy: s1[1], opacity: body < 0.15 ? 0 : 1 }); at(tips[1], { cx: s2[0], cy: s2[1], opacity: body < 0.15 ? 0 : 1 });
    at(shell, { transform: `translate(0 ${(-8 + h * 6).toFixed(1)}) rotate(${(h * -8).toFixed(1)})` });
    return go || scared > 0 || (P.on && Math.abs(tx - x.x) > 4) || P.still < 1;
  };
};

/** A school of fish swims after the pointer. Dash through them and they scatter. */
export const fish: Make = ({ g, P }) => {
  mk("path", { d: "M20 60Q100 50 200 60T380 58M20 280H380", class: "wire faint" }, g);
  const weed = mk("path", { class: "wire s3", style: "stroke-width:2px" }, g);
  const R = rnd(11), N = 18;
  const F = Array.from({ length: N }, () => ({ x: 120 + R() * 160, y: 110 + R() * 110, vx: R() * 40 - 20, vy: R() * 20 - 10, s: 0.7 + R() * 0.6, el: mk("path", { class: R() < 0.2 ? "k1 rim" : "k2 rim" }, g), ph: R() * TAU }));
  let t = 0;
  return (dt, _n, rm) => {
    t += dt;
    weed.setAttribute("d", [60, 82, 318, 340].map((x, i) => smooth([[x, 280], [x + Math.sin(t * 1.4 + i) * 6, 250], [x + Math.sin(t * 1.4 + i + 1) * 9, 220 - i % 2 * 14]])).join(""));
    const flee = P.on && P.speed > 500;
    const h = Math.min(dt, 1 / 30) * (rm ? 0 : 1);
    for (const f of F) {
      let ax = 0, ay = 0;
      const tx = P.on ? P.x : 200 + Math.cos(t * 0.4 + f.ph) * 90, ty = P.on ? P.y : 165 + Math.sin(t * 0.7 + f.ph) * 45;
      const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy) || 1;
      if (flee && d < 120) { ax -= (dx / d) * 2400; ay -= (dy / d) * 2400; }
      else { ax += (dx / d) * Math.min(d, 90) * 2.2; ay += (dy / d) * Math.min(d, 90) * 2.2; if (P.on && d < 40) { ax += -dy / d * 260; ay += dx / d * 260; } }
      for (const o of F) if (o !== f) { const ox = f.x - o.x, oy = f.y - o.y, od = Math.hypot(ox, oy); if (od < 18 && od > 0) { ax += (ox / od) * (18 - od) * 40; ay += (oy / od) * (18 - od) * 40; } }
      f.vx += ax * h; f.vy += ay * h;
      const sp = Math.hypot(f.vx, f.vy), mx = flee ? 260 : 110;
      if (sp > mx) { f.vx *= mx / sp; f.vy *= mx / sp; }
      f.vx *= 0.99; f.vy *= 0.99;
      f.x = clamp(f.x + f.vx * h, 20, 380); f.y = clamp(f.y + f.vy * h, 70, 270);
      const a = (Math.atan2(f.vy, f.vx) * 180) / Math.PI, w = Math.sin(t * 14 + f.ph) * 3;
      at(f.el, { d: `M10 0C4 -6 -6 -6 -10 0L-17 ${-5 + w}L-15 0L-17 ${5 + w}L-10 0C-6 6 4 6 10 0Z`, transform: `translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${f.s.toFixed(2)})` });
    }
    return !rm;
  };
};

/** A cat on a cushion watches the pointer; its pupils widen as it comes near and its tail swishes faster. Press, and it purrs. */
export const cat: Make = ({ g, P }) => {
  mk("path", { d: "M110 262C110 240 290 240 290 262C290 276 110 276 110 262Z", class: "k1 rim" }, g);
  mk("path", { d: "M130 262h140", class: "wire faint" }, g);
  const tail = mk("path", { class: "wire rim", style: "stroke-width:7px" }, g);
  mk("path", { d: "M160 256C150 200 168 156 200 150C232 156 250 200 240 256Z", class: "rim" }, g);
  mk("path", { d: "M178 254v-14M222 254v-14", class: "wire faint" }, g);
  const head = mk("g", {}, g);
  mk("path", { d: "M-34 0C-36 -26 -18 -40 0 -40C18 -40 36 -26 34 0C32 20 -32 20 -34 0Z", class: "rim" }, head);
  mk("path", { d: "M-30 -20L-28 -52L-8 -36M30 -20L28 -52L8 -36", class: "rim" }, head);
  mk("path", { d: "M-24 -30l2 -14 6 8M24 -30l-2 -14 -6 8", class: "wire faint" }, head);
  const eyes = [-13, 13].map((ex) => ({ ex, w: mk("path", { class: "k3 rim" }, head), p: mk("path", { class: "ink" }, head) }));
  mk("path", { d: "M-3 4h6l-3 3Z", class: "k1 rim" }, head);
  mk("path", { d: "M0 7v3m0 0q-4 4 -8 1m8 -1q4 4 8 1M-10 6l-20 -2M-10 9l-19 4M10 6l20 -2M10 9l19 4", class: "wire" }, head);
  const look: Sp = { x: 0, v: 0 }, tilt: Sp = { x: 0, v: 0 }, dil: Sp = { x: 0.3, v: 0 };
  let t = 0, purr = 0, taps = 0;
  return (dt, _n, rm) => {
    t += dt;
    if (P.taps !== taps) { taps = P.taps; purr = 1.6; }
    purr = Math.max(0, purr - dt);
    const d = P.on ? Math.hypot(P.x - 200, P.y - 130) : 300;
    const near = clamp(1 - d / 220, 0, 1);
    let go = spr(look, P.on ? clamp((P.x - 200) / 120, -1, 1) : 0, dt, rm, 90, 14);
    go = spr(tilt, P.on ? clamp((P.y - 130) / 120, -1, 1) : 0, dt, rm, 90, 14) || go;
    go = spr(dil, purr ? 0 : P.on ? 0.25 + near * 0.75 : 0.2, dt, rm, 60, 12) || go;
    at(head, { transform: `translate(${(200 + look.x * 6).toFixed(1)} ${(150 + tilt.x * 3).toFixed(1)}) rotate(${(look.x * 9).toFixed(1)})` });
    for (const e of eyes) {
      const sq = purr ? 1 : 0;
      e.w.setAttribute("d", sq ? `M${e.ex - 8} -14q8 -6 16 0` : `M${e.ex - 8} -14C${e.ex - 8} -24 ${e.ex + 8} -24 ${e.ex + 8} -14C${e.ex + 8} -5 ${e.ex - 8} -5 ${e.ex - 8} -14Z`);
      const pw = 1.2 + dil.x * 4.6, px = e.ex + look.x * 3.4, py = -14 + tilt.x * 2.4;
      e.p.setAttribute("d", sq ? "" : `M${px.toFixed(1)} ${(py - 7).toFixed(1)}C${(px + pw).toFixed(1)} ${(py - 3).toFixed(1)} ${(px + pw).toFixed(1)} ${(py + 3).toFixed(1)} ${px.toFixed(1)} ${(py + 7).toFixed(1)}C${(px - pw).toFixed(1)} ${(py + 3).toFixed(1)} ${(px - pw).toFixed(1)} ${(py - 3).toFixed(1)} ${px.toFixed(1)} ${(py - 7).toFixed(1)}Z`);
    }
    const sw = Math.sin(t * (1.4 + near * 7)) * (8 + near * 22) * (rm ? 0 : 1);
    tail.setAttribute("d", `M238 248C280 250 290 230 ${(292 + sw * 0.4).toFixed(1)} 210C${(296 + sw).toFixed(1)} 190 ${(306 + sw).toFixed(1)} 176 ${(300 + sw * 1.4).toFixed(1)} 164`);
    return !rm && (go || P.on || P.still < 3 || purr > 0);
  };
};

/** Fireflies drift over long grass. Point, and they gather round and glow brighter; leave, and they wander home. */
export const fireflies: Make = ({ g, P }) => {
  const grass = mk("path", { class: "wire faint" }, g);
  const R = rnd(3), N = 26, gr: number[] = Array.from({ length: 46 }, () => R());
  grass.setAttribute("d", gr.map((r, i) => { const x = 14 + i * 8, h = 30 + r * 46; return `M${x} 290q${(r * 8 - 4).toFixed(1)} ${(-h / 2).toFixed(1)} ${(r * 14 - 7).toFixed(1)} ${(-h).toFixed(1)}`; }).join(""));
  const B = Array.from({ length: N }, () => {
    const hx = 30 + R() * 340, hy = 70 + R() * 180;
    return { hx, hy, x: hx, y: hy, ph: R() * TAU, sp: 0.5 + R(), halo: mk("circle", { r: 9, class: "glow" }, g), dot: mk("circle", { r: 1.8, class: "glow solid" }, g) };
  });
  let t = 0;
  return (dt, _n, rm) => {
    t += dt;
    for (const [i, b] of B.entries()) {
      const ring = 26 + (i % 5) * 9, a = t * b.sp * 0.9 + b.ph;
      const tx = P.on ? P.x + Math.cos(a) * ring : b.hx + Math.sin(t * 0.3 * b.sp + b.ph) * 18;
      const ty = P.on ? P.y + Math.sin(a * 1.3) * ring * 0.8 : b.hy + Math.cos(t * 0.4 * b.sp + b.ph) * 12;
      const k = ease(P.on ? 1.6 : 0.6, dt, rm);
      b.x = lerp(b.x, tx, k); b.y = lerp(b.y, ty, k);
      const near = P.on ? clamp(1 - Math.hypot(b.x - P.x, b.y - P.y) / 120, 0, 1) : 0;
      const pulse = rm ? 0.7 : 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.2 * b.sp + b.ph));
      at(b.halo, { cx: b.x, cy: b.y, r: 6 + near * 8, "fill-opacity": (0.3 + 0.5 * near) * pulse });
      at(b.dot, { cx: b.x, cy: b.y, opacity: 0.35 + 0.65 * Math.max(pulse, near) });
    }
    return !rm;
  };
};

/** Four birds on a wire: come near one and it flies up; move away and it lands again. */
export const birds: Make = ({ g, P }) => {
  mk("path", { d: "M30 120V290M370 120V290M22 120h16M362 120h16", class: "rim wire" }, g);
  const wire = mk("path", { class: "wire bright" }, g);
  const X = [96, 160, 236, 300];
  const sag = (x: number, load: number) => 126 + Math.sin(((x - 30) / 340) * Math.PI) * (14 + load * 6);
  const B = X.map((x, i) => {
    const el = mk("g", {}, g);
    const body = mk("path", { d: "M-12 -6C-12 -18 6 -22 10 -12L16 -11L10 -8C10 2 -6 4 -12 -6L-22 -2Z", class: i === 2 ? "k1 rim" : "rim" }, el);
    const wing = mk("path", { class: "rim" }, el);
    mk("circle", { cx: 6, cy: -13, r: 1.4, class: "ink" }, el);
    const legs = mk("path", { d: "M-2 0v6M3 0v6", class: "wire" }, el);
    void body;
    return { x, el, wing, legs, f: { x: 0, v: 0 } as Sp, away: 0, dir: i % 2 ? 1 : -1 };
  });
  let t = 0;
  return (dt, _n, rm) => {
    t += dt;
    let go = false, load = 0;
    for (const b of B) {
      const d = P.on ? Math.hypot(P.x - b.x, P.y - sag(b.x, 0)) : 999;
      if (d < 56) { b.away = 2.2; b.dir = P.x < b.x ? 1 : -1; }
      else if (d > 90) b.away = Math.max(0, b.away - dt);
      go = spr(b.f, b.away > 0 ? 1 : 0, dt, rm, 22, 7) || go;
      const f = clamp(b.f.x, 0, 1.2);
      load += 1 - Math.min(1, f);
      const y = sag(b.x, 0) - 1 - f * 150, x = b.x + b.dir * f * 90;
      const flap = f > 0.05 ? Math.sin(t * 22) : 0;
      at(b.el, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${b.dir < 0 && f > 0.05 ? -1.7 : 1.7} 1.7)` });
      b.wing.setAttribute("d", f > 0.05 ? `M-4 -12L${(-10).toFixed(1)} ${(-12 - 16 * flap).toFixed(1)}L6 -12Z` : "M-8 -10C-2 -14 6 -10 4 -6C-2 -4 -6 -6 -8 -10Z");
      b.legs.setAttribute("opacity", f > 0.1 ? "0" : "1");
    }
    wire.setAttribute("d", `M30 120Q200 ${(120 + 2 * (14 + load * 1.5)).toFixed(1)} 370 120`);
    return go || B.some((b) => b.away > 0);
  };
};

/** A jellyfish pulses after the pointer, its tentacles trailing in the water behind it. */
export const jellyfish: Make = ({ g, P }) => {
  const R = rnd(5);
  const bubbles = Array.from({ length: 9 }, () => ({ x: 30 + R() * 340, y: R() * 320, s: 10 + R() * 20, el: mk("circle", { r: 1.5 + R() * 2.5, class: "wire faint" }, g) }));
  const T = [-16, -8, 0, 8, 16].map((dx) => ({ dx, r: rope(200 + dx, 160, 0, 90, 12), el: mk("path", { class: dx % 16 ? "wire s2" : "wire bright" }, g) }));
  const bell = mk("path", { class: "k2 rim", "fill-opacity": 0.55 }, g);
  const rim = mk("path", { class: "wire bright" }, g);
  const x: Sp = { x: 200, v: 0 }, y: Sp = { x: 150, v: 0 };
  let t = 0;
  return (dt, _n, rm) => {
    t += dt;
    const pulse = rm ? 0.5 : 0.5 + 0.5 * Math.sin(t * 3.4);
    const tx = P.on ? P.x : 200 + Math.sin(t * 0.35) * 60, ty = P.on ? P.y - 30 : 130 + Math.cos(t * 0.5) * 24;
    spr(x, tx, dt, rm, 3 + pulse * 6, 2.6); spr(y, ty, dt, rm, 3 + pulse * 6, 2.6);
    const W = 44 + pulse * 6, H = 40 - pulse * 8, cx = x.x, cy = y.x;
    bell.setAttribute("d", `M${cx - W} ${cy}C${cx - W} ${cy - H * 1.5} ${cx + W} ${cy - H * 1.5} ${cx + W} ${cy}Q${cx + W * 0.5} ${cy + 6} ${cx} ${cy + 2}Q${cx - W * 0.5} ${cy + 6} ${cx - W} ${cy}Z`);
    rim.setAttribute("d", `M${cx - W * 0.7} ${cy - H * 0.5}Q${cx} ${cy - H * 0.9} ${cx + W * 0.7} ${cy - H * 0.5}`);
    for (const k of T) {
      k.r.p[0][0] = cx + k.dx * (W / 44); k.r.p[0][1] = cy + 3;
      if (rm) rest(k.r, k.r.p[0][0], k.r.p[0][1]);
      else { stepRope(k.r, dt, 140, [0], 6, 0.94); k.r.p.forEach((q, i) => { q[0] += Math.sin(t * 2 + i * 0.6 + k.dx) * 0.25; }); }
      k.el.setAttribute("d", smooth(k.r.p));
    }
    for (const b of bubbles) { b.y -= b.s * dt; if (b.y < -6) b.y = 326; at(b.el, { cx: b.x + Math.sin(b.y / 20) * 3, cy: b.y }); }
    return !rm;
  };
};

/** Six moles in a lawn: they peek out of the holes far from the pointer and duck down in the ones it comes near. */
export const moles: Make = ({ g, P, svg }) => {
  const H = [[90, 150], [200, 140], [310, 150], [110, 250], [220, 260], [320, 248]] as const;
  const defs = mk("defs", {}, svg);
  mk("path", { d: "M14 200C80 170 320 170 386 200", class: "wire faint" }, g);
  const M = H.map(([x, y], i) => {
    const id = `lw-mole-${Math.random().toString(36).slice(2, 8)}-${i}`;
    const cp = mk("clipPath", { id }, defs);
    mk("path", { d: `M${x - 32} ${y - 90}H${x + 32}V${y}A32 9 0 0 1 ${x - 32} ${y}Z` }, cp);
    mk("ellipse", { cx: x, cy: y, rx: 32, ry: 9, class: "ink" }, g);
    const m = mk("g", { "clip-path": `url(#${id})` }, g);
    const body = mk("g", {}, m);
    mk("path", { d: "M-22 20V-14C-22 -34 22 -34 22 -14V20Z", class: "k1 rim" }, body);
    mk("circle", { cx: -8, cy: -16, r: 2, class: "ink" }, body); mk("circle", { cx: 8, cy: -16, r: 2, class: "ink" }, body);
    mk("ellipse", { cx: 0, cy: -8, rx: 5, ry: 3.6, class: "k3 rim" }, body);
    mk("path", { d: "M-6 -5l-14 -2M-6 -3l-13 3M6 -5l14 -2M6 -3l13 3M-14 18l-4 -10M14 18l4 -10", class: "wire" }, body);
    mk("path", { d: `M${x - 32} ${y}A32 9 0 0 0 ${x + 32} ${y}`, class: "wire rim" }, g);
    return { x, y, body, up: { x: 0, v: 0 } as Sp, wait: 0.3 + i * 0.25 };
  });
  return (dt, _n, rm) => {
    let go = false;
    for (const m of M) {
      const d = P.on ? Math.hypot(P.x - m.x, P.y - m.y) : 999;
      m.wait -= dt;
      const want = P.on ? (d < 80 ? 0 : d > 130 ? 1 : 0.3) : m.wait < 0 ? 0.55 : 0;
      go = spr(m.up, want, dt, rm, 160, 13) || go;
      at(m.body, { transform: `translate(${m.x} ${(m.y + 38 - m.up.x * 40).toFixed(1)})` });
    }
    return go || P.on || M.some((m) => m.wait > 0);
  };
};

/** A spider on its thread: it lets itself down toward the pointer and climbs back up when it leaves. */
export const spider: Make = ({ g, P }) => {
  mk("path", { d: "M20 22H380", class: "rim wire" }, g);
  mk("path", { d: "M20 22l40 30M20 22l30 46M20 22l60 18M45 41l10 -15M33 50l18 -20", class: "wire faint" }, g);
  const thread = mk("path", { class: "wire" }, g);
  const sp = mk("g", {}, g);
  const legs = mk("path", { class: "wire bright" }, sp);
  mk("ellipse", { cx: 0, cy: 6, rx: 11, ry: 13, class: "ink" }, sp);
  mk("ellipse", { cx: 0, cy: -9, rx: 7, ry: 6, class: "ink" }, sp);
  mk("path", { d: "M-5 6h10M-3 12h6", class: "wire k1 s1", style: "stroke-width:2px" }, sp);
  const ey = [mk("circle", { cx: -3, cy: -11, r: 1.6, class: "paper" }, sp), mk("circle", { cx: 3, cy: -11, r: 1.6, class: "paper" }, sp)];
  void ey;
  const x: Sp = { x: 200, v: 0 }, y: Sp = { x: 60, v: 0 }, sw: Sp = { x: 0, v: 0 };
  let t = 0;
  return (dt, _n, rm) => {
    t += dt;
    const ty = P.on ? clamp(P.y - 26, 60, 270) : 60;
    let go = spr(y, ty, dt, rm, P.on ? 6 : 10, 5);
    go = spr(x, P.on ? clamp(P.x, 30, 370) : x.x, dt, rm, 2.2, 2.4) || go;
    go = spr(sw, clamp(x.v / 4, -18, 18), dt, rm, 30, 6) || go;
    thread.setAttribute("d", `M${x.x.toFixed(1)} 22L${x.x.toFixed(1)} ${(y.x - 14).toFixed(1)}`);
    const moving = Math.abs(y.v) + Math.abs(x.v) > 4, w = moving ? Math.sin(t * 16) * 3 : 0;
    legs.setAttribute("d", [-1, 1].map((s) => [-6, -1, 4, 9].map((ly, i) => {
      const k = i % 2 ? w : -w, kx = s * (16 + (i === 1 || i === 2 ? 4 : 0)), ky = ly + (i - 1.5) * 6 + k;
      return `M${s * 5} ${ly}L${kx.toFixed(1)} ${(ly - 8 + k).toFixed(1)}L${(kx + s * 6).toFixed(1)} ${ky.toFixed(1)}`;
    }).join("")).join(""));
    at(sp, { transform: `translate(${x.x.toFixed(1)} ${y.x.toFixed(1)}) rotate(${sw.x.toFixed(1)})` });
    return go || moving;
  };
};

/* ---------- v0.6: koi, frog ---------- */

/** A koi pond under lily pads: the koi wander on their own and dart away from the pointer; moving it drops ripples. */
export const koi: Make = ({ g, P }) => {
  mk("path", { d: "M40 160C40 70 120 40 200 40S360 70 360 160 280 280 200 280 40 250 40 160Z", class: "k3 rim" }, g);
  const ripples = mk("g", {}, g), fishG = mk("g", {}, g), padG = mk("g", {}, g);
  const R = rnd(17);
  type K = { x: number; y: number; a: number; sp: number; sp0: number; t: number; spine: [number, number][]; len: number; body: SVGPathElement; spots: SVGPathElement };
  const K: K[] = Array.from({ length: 4 }, (_, i) => {
    const x = 120 + R() * 160, y = 110 + R() * 100, len = 52 + i * 6;
    return { x, y, a: R() * TAU, sp: 26, sp0: 24 + R() * 10, t: R() * 9, len, spine: Array.from({ length: 9 }, () => [x, y] as [number, number]),
      body: mk("path", { class: i % 2 ? "paper rim" : "k1 rim" }, fishG), spots: mk("path", { class: i % 2 ? "k1 flat" : "ink" }, fishG) };
  });
  const pads = [[110, 100, 24], [280, 96, 20], [300, 210, 28], [150, 226, 22], [214, 152, 16]].map(([x, y, r], i) => {
    const el = mk("g", {}, padG);
    mk("path", { d: `M0 0L${r * Math.cos(0.3)} ${r * Math.sin(0.3)}A${r} ${r} 0 1 1 ${r} 0Z`, class: "k2 rim" }, el);
    mk("path", { d: `M0 0l${-r * 0.7} ${-r * 0.4}M0 0l${-r * 0.2} ${r * 0.8}M0 0l${r * 0.5} ${-r * 0.7}`, class: "wire faint" }, el);
    return { x, y, el, dx: { x: 0, v: 0 } as Sp, dy: { x: 0, v: 0 } as Sp, rot: i * 70 };
  });
  const Rg: { el: SVGEllipseElement; t: number }[] = [];
  let last = 0;
  const inPond = (x: number, y: number) => ((x - 200) / 150) ** 2 + ((y - 160) / 112) ** 2 < 1;
  return (dt, now, rm) => {
    const h = Math.min(dt, 1 / 30) * (rm ? 0 : 1);
    if (P.on && P.speed > 80 && now - last > 220 && inPond(P.x, P.y) && !rm) {
      last = now; Rg.push({ el: mk("ellipse", { cx: P.x, cy: P.y, class: "wire bright" }, ripples) as SVGEllipseElement, t: 0 });
    }
    for (const r of Rg) { r.t += dt; at(r.el, { rx: 4 + r.t * 50, ry: 2 + r.t * 30, opacity: Math.max(0, 1 - r.t / 1.4) }); }
    while (Rg.length && Rg[0].t > 1.4) Rg.shift()!.el.remove();
    for (const k of K) {
      k.t += h;
      let turn = Math.sin(k.t * 0.5) * 0.6 + Math.sin(k.t * 0.17) * 0.4;
      if (!inPond(k.x + Math.cos(k.a) * 30, k.y + Math.sin(k.a) * 30)) turn += Math.sin(Math.atan2(160 - k.y, 200 - k.x) - k.a) * 3;
      let target = k.sp0;
      if (P.on) { const dx = k.x - P.x, dy = k.y - P.y, d = Math.hypot(dx, dy); if (d < 80) { turn += Math.sin(Math.atan2(dy, dx) - k.a) * 6; target = 150; } }
      k.sp += (target - k.sp) * Math.min(1, h * 3);
      k.a += turn * h; k.x += Math.cos(k.a) * k.sp * h; k.y += Math.sin(k.a) * k.sp * h;
      k.spine[0] = [k.x, k.y];
      const seg = k.len / 8;
      for (let i = 1; i < 9; i++) { const p = k.spine[i], q = k.spine[i - 1], an = Math.atan2(p[1] - q[1], p[0] - q[0]); k.spine[i] = [q[0] + Math.cos(an) * seg, q[1] + Math.sin(an) * seg]; }
      const Ls: [number, number][] = [], Rs: [number, number][] = [];
      k.spine.forEach((p, i) => { const q = k.spine[Math.min(8, i + 1)], o = k.spine[Math.max(0, i - 1)], an = Math.atan2(q[1] - o[1], q[0] - o[0]) + Math.PI / 2, w = Math.sin(((i + 0.6) / 9) * Math.PI) * k.len * 0.14 * (i > 6 ? 0.5 : 1); Ls.push([p[0] + Math.cos(an) * w, p[1] + Math.sin(an) * w]); Rs.push([p[0] - Math.cos(an) * w, p[1] - Math.sin(an) * w]); });
      const tl = k.spine[8], tp = k.spine[7], ta = Math.atan2(tl[1] - tp[1], tl[0] - tp[0]) + Math.sin(k.t * 6) * 0.35, fl = k.len * 0.22;
      k.body.setAttribute("d", smooth([...Ls, [tl[0] + Math.cos(ta + 0.5) * fl, tl[1] + Math.sin(ta + 0.5) * fl], [tl[0] + Math.cos(ta) * fl * 0.6, tl[1] + Math.sin(ta) * fl * 0.6], [tl[0] + Math.cos(ta - 0.5) * fl, tl[1] + Math.sin(ta - 0.5) * fl], ...Rs.reverse()], true));
      k.spots.setAttribute("d", [2, 4, 6].map((i) => { const p = k.spine[i], r = k.len * 0.05; return `M${r2(p[0] - r)} ${r2(p[1])}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0`; }).join(""));
    }
    for (const p of pads) {
      let fx = 0, fy = 0;
      if (P.on) { const dx = p.x - P.x, dy = p.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < 60) { fx = (dx / d) * (60 - d) * 0.4; fy = (dy / d) * (60 - d) * 0.4; } }
      spr(p.dx, fx, dt, rm, 20, 5); spr(p.dy, fy, dt, rm, 20, 5);
      p.el.setAttribute("transform", `translate(${r2(p.x + p.dx.x)} ${r2(p.y + p.dy.x)}) rotate(${p.rot + Math.sin(now / 3000 + p.rot) * 6})`);
    }
    return !rm || P.on || Rg.length > 0;
  };
};

/** A frog on a lily pad: its eyes follow the pointer, a fly; hold still near it and its tongue snaps out and catches it. */
export const frog: Make = ({ g, P }) => {
  mk("path", { d: "M40 250C40 210 360 210 360 250C360 290 40 290 40 250Z", class: "k3 rim" }, g);
  mk("path", { d: "M80 252C80 226 320 226 320 252C320 278 80 278 80 252ZM200 252L320 246", class: "k2 rim" }, g);
  mk("path", { d: "M120 252C110 230 130 214 150 222M280 252C290 230 270 214 250 222", class: "k1 rim" }, g);
  const throat = mk("ellipse", { cx: 200, cy: 222, rx: 30, ry: 12, class: "paper rim" }, g);
  mk("path", { d: "M136 230C130 170 160 140 200 140S270 170 264 230C250 248 150 248 136 230Z", class: "k1 rim" }, g);
  const eyes = [168, 232].map((x) => { mk("circle", { cx: x, cy: 146, r: 18, class: "k1 rim" }, g); mk("circle", { cx: x, cy: 146, r: 12, class: "paper rim" }, g); return { x, pu: mk("circle", { r: 6, class: "ink" }, g), lid: mk("path", { class: "k1 rim" }, g) }; });
  mk("path", { d: "M164 196Q200 212 236 196", class: "wire rim", style: "stroke-width:1.6px" }, g);
  const tongue = mk("path", { class: "wire s1", style: "stroke-width:6px;stroke-linecap:round" }, g);
  const fly = mk("g", {}, g);
  mk("circle", { r: 3.5, class: "ink" }, fly);
  const wings = mk("path", { class: "paper rim", style: "stroke-width:.8px" }, fly);
  let t = 0, snap = -1, gone = 0, blink = 3, lx = 200, ly = 80;
  return (dt, _n, rm) => {
    t += dt; blink -= dt; gone = Math.max(0, gone - dt);
    const fx = P.on ? P.x : 200 + Math.cos(t * 0.9) * 120, fy = P.on ? P.y : 80 + Math.sin(t * 1.7) * 30;
    lx += (fx - lx) * ease(10, dt, rm); ly += (fy - ly) * ease(10, dt, rm);
    const near = Math.hypot(lx - 200, ly - 200) < 170;
    if (snap < 0 && gone === 0 && near && P.on && P.still > 0.6) snap = 0;
    let reach = 0;
    if (snap >= 0) { snap += dt * (rm ? 4 : 1); reach = snap < 0.12 ? snap / 0.12 : Math.max(0, 1 - (snap - 0.12) / 0.18); if (snap > 0.12 && gone === 0) gone = 1.6; if (snap > 0.3) snap = -1; }
    const mx = 200, my = 204, tx = lerp(mx, lx, reach), ty = lerp(my, ly, reach);
    tongue.setAttribute("d", reach > 0.02 ? `M${mx} ${my}Q${r2((mx + tx) / 2)} ${r2(Math.min(my, ty) - 20 * reach)} ${r2(tx)} ${r2(ty)}` : "");
    for (const e of eyes) {
      const dx = lx - e.x, dy = ly - 146, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 40) * 5;
      at(e.pu, { cx: e.x + (dx / d) * k, cy: 146 + (dy / d) * k });
      const shut = blink < 0 ? Math.max(0, 1 - Math.abs(blink + 0.08) / 0.08) : 0;
      if (blink < -0.16) blink = 2 + Math.random() * 3;
      e.lid.setAttribute("d", shut > 0.05 ? `M${e.x - 18} 146A18 18 0 0 1 ${e.x + 18} 146Q${e.x} ${r2(146 - 18 + 36 * shut)} ${e.x - 18} 146Z` : "");
    }
    // the throat swells as it breathes, and after a catch it gulps
    at(throat, { ry: 10 + Math.sin(t * 3) * 2 + (gone > 1 ? 6 : 0) });
    fly.setAttribute("opacity", gone > 0 ? "0" : "1");
    fly.setAttribute("transform", `translate(${r2(lx)} ${r2(ly)})`);
    const fw = Math.sin(t * 60) * 3;
    wings.setAttribute("d", `M0 -2c-6 -8 -12 ${-4 + fw} -8 0ZM0 -2c6 -8 12 ${-4 + fw} 8 0Z`);
    return !rm || P.on || snap >= 0;
  };
};
