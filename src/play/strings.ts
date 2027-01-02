/* Strings and toys: things on threads the pointer brushes, plucks and pulls, and small machines it works. */
import { mk, at, pl, smooth, clamp, lerp, ss, rnd, spr, rope, stepRope, push, rest, r2, id, type Make, type Sp, type Rope } from "./kit";

const TAU = Math.PI * 2;

/** A spider's web between two twigs: the pointer pushes the threads aside and they spring back, trembling. */
export const web: Make = ({ g, P }) => {
  mk("path", { d: "M30 20C120 40 280 30 370 14M34 300C60 220 50 120 30 20", class: "rim wire", style: "stroke-width:2.5px" }, g);
  const S = 10, Rn = 7, cx = 200, cy = 150;
  type N = { x: number; y: number; hx: number; hy: number; vx: number; vy: number };
  const nodes: N[][] = [];
  for (let s = 0; s < S; s++) {
    const a = (s / S) * TAU + 0.2, row: N[] = [];
    for (let r = 1; r <= Rn; r++) { const k = r / Rn, x = cx + Math.cos(a) * 130 * k * (1 + 0.08 * Math.sin(s * 3)), y = cy + Math.sin(a) * 118 * k; row.push({ x, y, hx: x, hy: y, vx: 0, vy: 0 }); }
    nodes.push(row);
  }
  const spokes = mk("path", { class: "wire bright" }, g), rings = mk("path", { class: "wire" }, g);
  const dew = mk("path", { class: "k2" }, g);
  const R = rnd(8), drops = Array.from({ length: 9 }, () => [Math.floor(R() * S), 2 + Math.floor(R() * (Rn - 2))] as const);
  return (dt, _n, rm) => {
    let go = false;
    const h = Math.min(dt, 1 / 30);
    for (const row of nodes) for (const n of row) {
      let ax = (n.hx - n.x) * 160 - n.vx * 9, ay = (n.hy - n.y) * 160 - n.vy * 9;
      if (P.on) { const dx = n.x - P.x, dy = n.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < 46) { ax += (dx / d) * (46 - d) * 260; ay += (dy / d) * (46 - d) * 260; } }
      if (rm) { n.x = n.hx; n.y = n.hy; continue; }
      n.vx += ax * h; n.vy += ay * h; n.x += n.vx * h; n.y += n.vy * h;
      if (Math.abs(n.vx) + Math.abs(n.vy) > 0.4) go = true;
    }
    spokes.setAttribute("d", nodes.map((row, s) => pl([[cx, cy], ...row.map((n) => [n.x, n.y] as [number, number]), [cx + Math.cos((s / S) * TAU + 0.2) * 200, cy + Math.sin((s / S) * TAU + 0.2) * 190]])).join(""));
    let rd = "";
    for (let r = 0; r < Rn; r++) rd += smooth(nodes.map((row) => [row[r].x, row[r].y] as [number, number]), true);
    rings.setAttribute("d", rd);
    dew.setAttribute("d", drops.map(([s, r]) => { const n = nodes[s][r]; return `M${r2(n.x - 2.4)} ${r2(n.y)}a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0`; }).join(""));
    return go || P.on;
  };
};

/** Paper tags hanging on strings from a rail: brush through them and they swing and twist. */
export const tags: Make = ({ g, P }) => {
  mk("path", { d: "M30 40H370", class: "rim wire", style: "stroke-width:3px" }, g);
  const X = [70, 125, 180, 235, 290, 340], cls = ["k1", "", "k2", "k3", "", "k1"];
  const T = X.map((x, i) => {
    const len = 70 + (i % 3) * 26, r = rope(x, 40, 0, len, 8), el = mk("g", {}, g);
    const str = mk("path", { class: "wire" }, g);
    mk("path", { d: "M-16 0L-6 -10H6L16 0V44H-16Z", class: `${cls[i]} rim` }, el);
    mk("circle", { cy: -3, r: 2.6, class: "rim" }, el);
    mk("path", { d: "M-9 14h18M-9 22h12M-9 30h15", class: "wire bright" }, el);
    g.appendChild(el);
    return { r, el, str };
  });
  return (dt, _n, rm) => {
    let go = false;
    for (const t of T) {
      if (rm) rest(t.r, t.r.p[0][0], 40);
      else { if (P.on) push(t.r, P.x, P.y, 22); go = stepRope(t.r, dt, 900, [0], 10, 0.97) > 0.08 || go; }
      const n = t.r.p.length, a = t.r.p[n - 1], b = t.r.p[n - 2];
      t.str.setAttribute("d", pl(t.r.p));
      const ang = (Math.atan2(a[0] - b[0], a[1] - b[1]) * -180) / Math.PI;
      t.el.setAttribute("transform", `translate(${r2(a[0])} ${r2(a[1])}) rotate(${r2(ang)}) translate(0 3)`);
    }
    return go || P.on;
  };
};

/** A bead curtain in a doorway: the strands part round the pointer and swing shut behind it. */
export const beads: Make = ({ g, P }) => {
  mk("path", { d: "M70 300V30H330V300M64 30H336", class: "rim wire", style: "stroke-width:3px" }, g);
  const N = 13, S: Rope[] = Array.from({ length: N }, (_, i) => rope(84 + i * 19.3, 34, 0, 250, 16));
  const lines = mk("path", { class: "wire faint" }, g), b1 = mk("path", { class: "k1" }, g), b2 = mk("path", { class: "k2" }, g), b3 = mk("path", { class: "ink" }, g);
  const dot = (x: number, y: number, r: number) => `M${r2(x - r)} ${r2(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  return (dt, _n, rm) => {
    let go = false, a = "", b = "", c = "";
    for (const [i, r] of S.entries()) {
      if (rm) rest(r, r.p[0][0], 34);
      else { if (P.on) push(r, P.x, P.y, 26); go = stepRope(r, dt, 900, [0], 8, 0.975) > 0.1 || go; }
      r.p.forEach((q, k) => { if (k === 0) return; const s = dot(q[0], q[1], k % 3 === 0 ? 4.2 : 3); if ((k + i) % 5 === 0) a += s; else if ((k * 3 + i) % 7 === 0) b += s; else c += s; });
    }
    lines.setAttribute("d", S.map((r) => pl(r.p)).join(""));
    b1.setAttribute("d", a); b2.setAttribute("d", b); b3.setAttribute("d", c);
    return go || P.on;
  };
};

/** A wrapped present: come near and the bow unties, the lid lifts off and confetti jumps out. */
export const gift: Make = ({ g, P }) => {
  const confetti = mk("path", { class: "k2" }, g), conf2 = mk("path", { class: "k3" }, g);
  const box = mk("g", {}, g);
  mk("rect", { x: 120, y: 160, width: 160, height: 120, rx: 4, class: "k1 rim" }, box);
  mk("rect", { x: 188, y: 160, width: 24, height: 120, class: "rim" }, box);
  const lid = mk("g", {}, g);
  mk("rect", { x: 110, y: 136, width: 180, height: 30, rx: 4, class: "k1 rim" }, lid);
  mk("rect", { x: 188, y: 136, width: 24, height: 30, class: "rim" }, lid);
  const bow = mk("path", { class: "rim" }, lid), tails = mk("path", { class: "wire rim", style: "stroke-width:5px" }, lid);
  const open: Sp = { x: 0, v: 0 };
  const R = rnd(6);
  const bits = Array.from({ length: 34 }, () => ({ x: 200, y: 160, vx: 0, vy: 0, a: R() * TAU, live: false, c: R() < 0.5 }));
  let fired = false;
  return (dt, _n, rm) => {
    const near = P.on && Math.hypot(P.x - 200, P.y - 190) < 130;
    const go = spr(open, near ? 1 : 0, dt, rm, 40, 9);
    const o = clamp(open.x, 0, 1.2), u = ss(o * 2), l = ss(o * 2 - 0.8);
    bow.setAttribute("d", `M200 136C${r2(176 - 10 * u)} ${r2(104 + 30 * u)} ${r2(160 + 20 * u)} ${r2(120 + 30 * u)} 200 136C${r2(240 - 20 * u)} ${r2(120 + 30 * u)} ${r2(224 + 10 * u)} ${r2(104 + 30 * u)} 200 136Z`);
    tails.setAttribute("d", `M200 138Q${r2(186 - u * 30)} ${r2(150 + u * 60)} ${r2(176 - u * 22)} ${r2(162 + u * 46)}M200 138Q${r2(214 + u * 30)} ${r2(150 + u * 30)} ${r2(224 + u * 22)} ${r2(162 + u * 46)}`);
    lid.setAttribute("transform", `translate(${r2(l * 46)} ${r2(-l * 60)}) rotate(${r2(l * 18)} 290 150)`);
    if (l > 0.5 && !fired && !rm) { fired = true; for (const b of bits) { b.x = 200 + (R() - 0.5) * 120; b.y = 160; b.vx = (R() - 0.5) * 260; b.vy = -180 - R() * 260; b.live = true; } }
    if (o < 0.2) fired = false;
    let a = "", c = "", live = false;
    for (const b of bits) {
      if (!b.live) continue;
      b.vy += 380 * dt; b.vx *= 0.99; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 8;
      if (b.y > 300) { b.live = false; continue; }
      live = true;
      const s = `M${r2(b.x)} ${r2(b.y)}l${r2(Math.cos(b.a) * 6)} ${r2(Math.sin(b.a) * 3)}l2 3l${r2(-Math.cos(b.a) * 6)} ${r2(-Math.sin(b.a) * 3)}Z`;
      if (b.c) a += s; else c += s;
    }
    confetti.setAttribute("d", a); conf2.setAttribute("d", c);
    return go || live || near;
  };
};

/** A copier: come near and the light runs under the glass, then a copy slides out with its lines on it. */
export const copier: Make = ({ g, P }) => {
  mk("path", { d: "M100 280V150H300V280Z", class: "rim" }, g);
  mk("path", { d: "M92 150V128H308V150Z", class: "rim" }, g);
  mk("path", { d: "M110 128l10 -10H280l10 10", class: "rim" }, g);
  mk("path", { d: "M120 200H280M120 240H280M190 220h20M190 260h20", class: "wire" }, g);
  const lamp = mk("circle", { cx: 276, cy: 170, r: 4, class: "glow" }, g);
  const light = mk("rect", { y: 130, width: 10, height: 16, class: "glow lit-only" }, g);
  const sheet = mk("g", {}, g);
  mk("path", { d: "M0 0H120L128 40H-8Z", class: "rim" }, sheet);
  const lines = mk("path", { class: "wire bright" }, sheet);
  mk("path", { d: "M300 186h46v12h-46", class: "rim" }, g);
  mk("text", { x: 138, y: 170, "font-size": 11, class: "ink", style: "font-weight:700;letter-spacing:.08em" }, g).textContent = "COPY";
  const scan: Sp = { x: 0, v: 0 }, out: Sp = { x: 0, v: 0 };
  let t = 0;
  return (dt, _n, rm) => {
    const near = P.on && Math.hypot(P.x - 200, P.y - 200) < 150;
    t = near ? t + dt : 0;
    let go = spr(scan, near ? Math.min(1, t / 1.1) : 0, dt, rm, 200, 30);
    go = spr(out, near && t > 1.1 ? 1 : 0, dt, rm, 26, 8) || go;
    const s = clamp(scan.x, 0, 1);
    at(light, { x: 104 + s * 182 });
    light.setAttribute("class", near && t < 1.3 ? "glow lit-only bright" : "glow lit-only");
    lamp.setAttribute("class", near ? "glow bright" : "glow");
    const o = clamp(out.x, 0, 1.1);
    sheet.setAttribute("transform", `translate(${r2(296 + o * 0)} ${r2(188 + o * 66)}) rotate(${r2(-o * 4)}) translate(-60 0)`);
    sheet.setAttribute("opacity", o < 0.02 ? "0" : "1");
    const k = clamp((o - 0.3) / 0.7, 0, 1);
    lines.setAttribute("d", [8, 16, 24, 32].map((y, i) => `M${8 + i} ${y}h${r2((60 + (i % 2) * 30) * k)}`).join(""));
    return go || (near && t < 2);
  };
};

/** Bunting strung between two posts: run the pointer along it and the flags flutter and bounce. */
export const bunting: Make = ({ g, P }) => {
  mk("path", { d: "M30 300V60M370 300V60M24 60h12M364 60h12", class: "rim wire", style: "stroke-width:3px" }, g);
  const r = rope(30, 60, 340, 0, 22);
  r.len *= 1.06;
  const line = mk("path", { class: "wire bright" }, g);
  const F = r.p.map((_, i) => (i > 0 && i < r.p.length - 1 && i % 2 === 0 ? mk("path", { class: ["k1", "k2", "k3", "paper"][(i / 2) % 4] + " rim" }, g) : null));
  return (dt, _n, rm) => {
    let go = false;
    if (rm) { r.p.forEach((q, i) => { q[0] = 30 + (340 * i) / (r.p.length - 1); q[1] = 60 + Math.sin((i / (r.p.length - 1)) * Math.PI) * 40; }); }
    else { if (P.on) push(r, P.x, P.y, 20); go = stepRope(r, dt, 900, [0, r.p.length - 1], 12, 0.98) > 0.1; }
    line.setAttribute("d", smooth(r.p));
    F.forEach((f, i) => {
      if (!f) return;
      const a = r.p[i - 1], b = r.p[i + 1], m = r.p[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
      f.setAttribute("d", `M${r2(a[0] + dx * 0.08)} ${r2(a[1] + dy * 0.08)}L${r2(b[0] - dx * 0.08)} ${r2(b[1] - dy * 0.08)}L${r2(m[0] + nx * 34)} ${r2(m[1] + ny * 34)}Z`);
    });
    return go || P.on;
  };
};

/** A harp of eight strings: sweep across them and each one you cross rings, shaking and lighting up. */
export const harp: Make = ({ g, P }) => {
  const neck = (x: number) => 64 - Math.sin(((x - 96) / 236) * Math.PI) * 30 + (x - 96) * 0.05, box = (x: number) => 292 - (x - 100) * 1.02;
  mk("path", { d: "M84 296V58C84 40 104 36 114 46", class: "wire rim", style: "stroke-width:7px" }, g);
  mk("path", { d: `M96 ${neck(96)}` + Array.from({ length: 24 }, (_, i) => { const x = 96 + ((i + 1) / 24) * 236; return `L${x.toFixed(1)} ${neck(x).toFixed(1)}`; }).join(""), class: "wire rim", style: "stroke-width:6px" }, g);
  mk("path", { d: "M92 300L104 288L336 50L346 60L116 300Z", class: "k1 rim" }, g);
  mk("path", { d: "M70 300H130", class: "wire rim", style: "stroke-width:4px" }, g);
  const N = 9, X = Array.from({ length: N }, (_, i) => 120 + i * 24);
  const top = neck, bot = box;
  const S = X.map((x, i) => ({ x, a: 0, ph: 0, el: mk("path", { class: i % 3 === 1 ? "wire s1" : "wire" }, g) }));
  let lx = -1;
  return (dt, _n, rm) => {
    let go = false;
    for (const s of S) {
      if (P.on && lx >= 0 && (lx - s.x) * (P.x - s.x) < 0 && P.y > top(s.x) && P.y < bot(s.x)) s.a = Math.min(12, 4 + Math.abs(P.vx) / 120);
      s.a *= Math.exp(-dt * 2.6); s.ph += dt * 60;
      if (s.a > 0.1) go = true;
      const A = rm ? 0 : s.a, y0 = top(s.x), y1 = bot(s.x);
      let d = `M${s.x} ${r2(y0)}`;
      for (let k = 1; k <= 12; k++) { const f = k / 12, y = lerp(y0, y1, f); d += `L${r2(s.x + Math.sin(f * Math.PI) * Math.sin(s.ph) * A)} ${r2(y)}`; }
      s.el.setAttribute("d", d);
      s.el.setAttribute("class", (s.a > 1 ? "wire bright" : "wire") + (S.indexOf(s) % 3 === 1 ? " s1" : ""));
    }
    lx = P.on ? P.x : -1;
    return go || P.on;
  };
};

/** A Newton's cradle: pull an end ball out toward the pointer, move away, and it falls and knocks the far one out. */
export const cradle: Make = ({ g, P }) => {
  mk("path", { d: "M80 70H320M90 70V280M310 70V280M70 280H330", class: "rim wire", style: "stroke-width:3px" }, g);
  const N = 5, Rb = 20, L = 150, X = Array.from({ length: N }, (_, i) => 200 + (i - 2) * Rb * 2);
  const str = mk("path", { class: "wire" }, g);
  const balls = X.map((_, i) => mk("circle", { r: Rb, class: i === 2 ? "k1 rim" : "rim" }, g));
  const shine = X.map(() => mk("circle", { r: 4, class: "paper" }, g));
  let a = 0, v = 0, side = 0, held = false;
  void side;
  return (dt, _n, rm) => {
    const pullL = P.on && P.x < X[0] && P.y > 90 && P.y < 270, pullR = P.on && P.x > X[N - 1] && P.y > 90 && P.y < 270;
    if (pullL || pullR) {
      held = true; side = pullL ? -1 : 1;
      const dx = P.x - (side < 0 ? X[0] : X[N - 1]);
      a = clamp(Math.asin(clamp(dx / L, -0.8, 0.8)), -0.75, 0.75); v = 0;
    } else {
      held = false;
      /* one pendulum stands for the cradle: past 0 the far ball swings out, as the knock passes through */
      if (rm) { a = 0; v = 0; }
      const h = Math.min(dt, 1 / 30);
      v += -7 * Math.sin(a) * h; v *= Math.exp(-h * 0.12); a += v * h;
      if (Math.abs(a) < 0.003 && Math.abs(v) < 0.01) { a = 0; v = 0; }
    }
    const ang = X.map((_, i) => ((i === 0 && a < 0) || (i === N - 1 && a > 0) ? a : 0));
    let d = "";
    X.forEach((x, i) => {
      const bx = x + Math.sin(ang[i]) * L, by = 70 + Math.cos(ang[i]) * L;
      d += `M${x - 10} 70L${r2(bx)} ${r2(by)}L${x + 10} 70`;
      at(balls[i], { cx: bx, cy: by }); at(shine[i], { cx: bx - 7, cy: by - 7 });
    });
    str.setAttribute("d", d);
    return held || Math.abs(a) > 0.002 || Math.abs(v) > 0.002 || P.on;
  };
};

/** A yo-yo on its string from a finger: it runs down to the pointer's height, spinning, and climbs back when it leaves. */
export const yoyo: Make = ({ g, P }) => {
  const hand = mk("g", {}, g);
  mk("path", { d: "M-14 -40C-14 -10 -8 0 0 4C8 0 14 -10 14 -40", class: "rim" }, hand);
  mk("path", { d: "M-6 -2q6 4 12 0", class: "wire faint" }, hand);
  const str = mk("path", { class: "wire bright" }, g);
  const yo = mk("g", {}, g);
  mk("circle", { r: 26, class: "k2 rim" }, yo);
  mk("circle", { r: 9, class: "rim" }, yo);
  const spokes = mk("path", { class: "wire", style: "stroke:var(--l-page);stroke-width:3px" }, yo);
  const len: Sp = { x: 40, v: 0 }, hx: Sp = { x: 200, v: 0 }, sw: Sp = { x: 0, v: 0 };
  let spin = 0;
  return (dt, _n, rm) => {
    let go = spr(len, P.on ? clamp(P.y - 50, 30, 220) : 30, dt, rm, 30, 6);
    go = spr(hx, P.on ? clamp(P.x, 60, 340) : 200, dt, rm, 20, 8) || go;
    go = spr(sw, clamp(-hx.v / 10, -30, 30), dt, rm, 14, 3) || go;
    spin += (len.v / 26) * dt * 57.3;
    const a = (sw.x * Math.PI) / 180, x = hx.x + Math.sin(a) * len.x, y = 50 + Math.cos(a) * len.x;
    hand.setAttribute("transform", `translate(${r2(hx.x)} 46)`);
    str.setAttribute("d", `M${r2(hx.x)} 50L${r2(x)} ${r2(y)}`);
    yo.setAttribute("transform", `translate(${r2(x)} ${r2(y + 26)}) rotate(${r2(spin)})`);
    spokes.setAttribute("d", "M-20 0H-12M12 0H20M0 -20V-12M0 12V20");
    return go || P.on;
  };
};

/** A pendant lamp with a pull cord: catch the bead and pull it down to switch the light on or off. */
export const cord: Make = ({ g, P }) => {
  mk("path", { d: "M200 0V60", class: "wire" }, g);
  const beam = mk("path", { d: "M150 118L40 300H360L250 118Z", class: "glow lit-only beam" }, g);
  mk("path", { d: "M186 60H214L250 118H150Z", class: "k3 rim" }, g);
  const bulb = mk("circle", { cx: 200, cy: 122, r: 12, class: "glow solid" }, g);
  const pull = mk("path", { class: "wire" }, g);
  const bead = mk("circle", { r: 7, class: "k1 rim" }, g);
  const pool = mk("ellipse", { cx: 200, cy: 296, rx: 150, ry: 12, class: "glow lit-only" }, g);
  mk("path", { d: "M30 300H370", class: "wire" }, g);
  const y: Sp = { x: 200, v: 0 };
  let on = false, grab = false, armed = true;
  return (dt, _n, rm) => {
    if (P.on && !grab && Math.hypot(P.x - 236, P.y - y.x) < 22) grab = true;
    if (!P.on) grab = false;
    const ty = grab ? clamp(P.y, 196, 250) : 200;
    if (grab && P.x < 200) grab = false;
    const go = spr(y, ty, dt, rm, 260, 14);
    if (y.x > 232 && armed) { on = !on; armed = false; }
    if (y.x < 214) armed = true;
    pull.setAttribute("d", `M236 100L236 ${r2(y.x - 7)}`);
    at(bead, { cx: 236, cy: y.x });
    for (const el of [beam, pool]) el.setAttribute("class", el.getAttribute("class")!.replace(/ hi$/, "") + (on ? " bright" : ""));
    bulb.setAttribute("class", on ? "glow solid bright" : "rim");
    return go || grab;
  };
};

/* ---------- v0.6: bell, ticket, sand, garden, puzzle, lava lamp ---------- */

/** A bell under a wooden beam: sweep the pointer across it and it swings and rings, the sound spreading out in rings. */
export const bell: Make = ({ g, P }) => {
  mk("path", { d: "M70 60H330M90 60V290M310 60V290M70 290H330", class: "rim wire", style: "stroke-width:3px" }, g);
  mk("path", { d: "M70 52H330V68H70Z", class: "k2 rim" }, g);
  const rings = mk("g", {}, g), B = mk("g", {}, g);
  mk("path", { d: "M-8 0H8V14H-8Z", class: "rim" }, B);
  mk("path", { d: "M0 14C-26 16 -34 40 -38 80C-40 104 -52 112 -62 118H62C52 112 40 104 38 80C34 40 26 16 0 14Z", class: "k1 rim" }, B);
  mk("path", { d: "M-58 112H58M-36 70H36M-30 50C-24 40 -14 36 -6 34", class: "wire bright" }, B);
  const clap = mk("g", {}, B);
  mk("path", { d: "M0 30V104", class: "wire rim", style: "stroke-width:2px" }, clap);
  mk("circle", { cy: 110, r: 9, class: "ink" }, clap);
  const a: Sp = { x: 0, v: 0 }, c: Sp = { x: 0, v: 0 };
  const R: { el: SVGCircleElement; t: number }[] = [];
  let lastX = P.x, cool = 0;
  return (dt, _n, rm) => {
    cool -= dt;
    const inside = P.on && Math.abs(P.y - 160) < 70;
    // crossing the bell's middle with some speed strikes it
    if (inside && (lastX - 200) * (P.x - 200) <= 0 && P.speed > 60 && cool <= 0 && !rm) {
      a.v += clamp(P.vx / 300, -2.4, 2.4); cool = 0.35;
      const el = mk("circle", { cx: 200, cy: 150, r: 60, class: "wire s1", style: "stroke-width:2px" }, rings) as SVGCircleElement;
      R.push({ el, t: 0 });
    }
    lastX = P.x;
    let go = spr(a, 0, dt, rm, 14, 1.1);
    // the clapper lags behind the bell, and knocks when they part far enough
    go = spr(c, a.x * 0.4, dt, rm, 40, 3) || go;
    for (const r of R) { r.t += dt; at(r.el, { r: 60 + r.t * 140, opacity: Math.max(0, 1 - r.t / 1.2) }); }
    while (R.length && R[0].t > 1.2) R.shift()!.el.remove();
    B.setAttribute("transform", `translate(200 60) rotate(${r2(a.x * 28)})`);
    clap.setAttribute("transform", `rotate(${r2((c.x - a.x) * 40)} 0 30)`);
    return go || R.length > 0 || P.on;
  };
};

/** A cinema ticket: run the pointer down its dotted line and the stub tears away and falls; a fresh one slides in. */
export const tear: Make = ({ g, P }) => {
  const X = 270, T = 90, H = 140;
  mk("path", { d: `M70 ${T}H${X}V${T + H}H70Z`, class: "k3 rim" }, g);
  mk("path", { d: `M92 ${T + 30}h120M92 ${T + 56}h86M92 ${T + 104}h60`, class: "wire bright", style: "stroke-width:2.5px" }, g);
  mk("text", { x: 150, y: T + 80, "font-size": 18, class: "ink" }, g).textContent = "ADMIT ONE";
  const perf = mk("path", { d: `M${X} ${T}V${T + H}`, class: "wire dash rim", style: "stroke-width:2px" }, g);
  const S = mk("g", {}, g);
  mk("path", { d: `M0 0H60V${H}H0Z`, class: "k1 rim" }, S);
  mk("path", { d: `M14 24h32M14 40h20M14 ${H - 30}h32`, class: "wire bright" }, S);
  mk("text", { x: 30, y: H / 2, "font-size": 22, class: "ink" }, S).textContent = "7";
  const torn = mk("path", { class: "wire rim" }, g);
  let t = 0, fall = 0, fy = 0, fv = 0, slide = 1;
  return (dt, _n, rm) => {
    if (fall === 0 && slide >= 1 && P.on && Math.abs(P.x - X) < 22) t = Math.max(t, clamp((P.y - T) / H, 0, 1));
    if (fall === 0 && t > 0.96) { fall = 1; fy = 0; fv = 0; }
    let ang = t * 7, ox = X, oy = T;
    if (fall) { fall += dt; fv += 900 * dt; fy += fv * dt; ang = 7 + (fall - 1) * 45; /* fall counts from 1 */ if (rm || fy > 320) { fall = 0; t = 0; slide = 0; } }
    else if (slide < 1) slide = rm ? 1 : Math.min(1, slide + dt * 1.6);
    const sx = fall ? ox + fy * 0.12 : ox + (1 - ss(slide)) * 140;
    S.setAttribute("transform", `translate(${r2(sx)} ${r2(oy + fy)}) rotate(${r2(ang)} 0 ${H})`);
    S.setAttribute("opacity", fall ? String(r2(Math.max(0, 1 - fy / 130))) : String(r2(ss(slide))));
    // the torn length shows as a ragged edge on the ticket
    let d = "";
    const n = Math.floor(t * 14);
    for (let i = 0; i < n; i++) d += `M${X} ${T + (i * H) / 14}l${i % 2 ? -3 : 3} ${H / 28}l${i % 2 ? 3 : -3} ${H / 28}`;
    torn.setAttribute("d", fall || slide < 1 ? "" : d);
    perf.setAttribute("opacity", fall ? "0.4" : "1");
    return fall > 0 || slide < 1 || P.on;
  };
};

/** A sand pendulum seen from above: it swings on its own and lets out a line of sand; come near the cone and it follows you. */
export const sand: Make = ({ g, P }) => {
  mk("circle", { cx: 200, cy: 160, r: 136, class: "k2 rim" }, g);
  mk("circle", { cx: 200, cy: 160, r: 128, class: "wire faint" }, g);
  const trails = [0, 1, 2].map((i) => mk("path", { class: "wire bright", style: `stroke-width:${1.6 - i * 0.3}px`, opacity: String(1 - i * 0.3) }, g));
  const str = mk("path", { class: "wire faint" }, g);
  const shadow = mk("circle", { r: 12, class: "flat", style: "fill:var(--l-edge);opacity:.18" }, g);
  const cone = mk("circle", { r: 11, class: "k1 rim" }, g);
  const pts: [number, number][][] = [[], [], []];
  let x = 290, y = 150, vx = 0, vy = 90, t = 0;
  return (dt, _n, rm) => {
    t += dt;
    const h = Math.min(dt, 1 / 30);
    const near = P.on && Math.hypot(P.x - x, P.y - y) < 60;
    if (rm) { x = 200 + Math.cos(t) * 80; y = 160 + Math.sin(t * 1.5) * 60; }
    else if (near) { vx += (P.x - x) * 30 * h; vy += (P.y - y) * 30 * h; vx *= 0.9; vy *= 0.9; x += vx * h; y += vy * h; }
    else { vx += -(x - 200) * 2.1 * h; vy += -(y - 160) * 2.9 * h; vx *= 1 - h * 0.05; vy *= 1 - h * 0.05; x += vx * h; y += vy * h; }
    const d = Math.hypot(x - 200, y - 160); if (d > 124) { x = 200 + ((x - 200) * 124) / d; y = 160 + ((y - 160) * 124) / d; }
    // the newest sand is the brightest; older lines step back and the oldest blows away
    pts[0].push([x, y]);
    if (pts[0].length > 260) { pts[2] = pts[1]; pts[1] = pts[0].slice(0, -1); pts[0] = [pts[0][pts[0].length - 1]]; }
    trails.forEach((tr, i) => tr.setAttribute("d", pl(pts[i])));
    at(cone, { cx: x, cy: y }); at(shadow, { cx: x + 5, cy: y + 7 });
    str.setAttribute("d", pl([[200, 160], [x, y]]));
    return !rm || P.on;
  };
};

/** A garden bed: rest the pointer over the soil and a seed is planted there; it sprouts, leafs and flowers, and sways as you pass. */
export const garden: Make = ({ g, P }) => {
  mk("path", { d: "M40 250C120 238 280 238 360 250L350 290H50Z", class: "k2 rim" }, g);
  mk("path", { d: "M70 262h20M130 270h14M220 264h22M300 272h16", class: "wire faint" }, g);
  const bed = mk("g", {}, g);
  type Pl = { x: number; t: number; kind: number; g: SVGGElement; stem: SVGPathElement; leaf: SVGPathElement; head: SVGGElement; sway: Sp; dead: number };
  const Ps: Pl[] = [];
  const plant = (x: number, t0 = 0) => {
    const pg = mk("g", {}, bed), stem = mk("path", { class: "wire rim", style: "stroke-width:2px" }, pg), leaf = mk("path", { class: "k1 rim" }, pg), head = mk("g", {}, pg);
    const kind = Ps.length % 3;
    for (let i = 0; i < 6; i++) mk("ellipse", { cx: Math.cos((i / 6) * Math.PI * 2) * 9, cy: Math.sin((i / 6) * Math.PI * 2) * 9, rx: 7, ry: 5, transform: `rotate(${i * 60})`, class: kind === 1 ? "k3 rim" : "k1 rim" }, head);
    mk("circle", { r: 5, class: kind === 2 ? "k1 rim" : "k3 rim" }, head);
    Ps.push({ x, t: t0, kind, g: pg, stem, leaf, head, sway: { x: 0, v: 0 }, dead: 0 });
    if (Ps.filter((p) => !p.dead).length > 7) Ps.find((p) => !p.dead)!.dead = 0.001;
  };
  plant(120, 0.55); plant(280, 1.4);
  let wait = 0;
  return (dt, _n, rm) => {
    const over = P.on && P.y > 150 && P.y < 280 && P.x > 50 && P.x < 350;
    wait = over && P.still > 0.45 ? wait + dt : 0;
    if (wait > 0 && wait < dt * 1.5 && !Ps.some((p) => !p.dead && Math.abs(p.x - P.x) < 32)) plant(P.x);
    let go = false;
    for (const p of Ps) {
      if (p.t < 3) { p.t = rm ? 3 : p.t + dt; go = true; }
      if (p.dead) { p.dead += dt; go = true; }
      const push = P.on && Math.abs(P.x - p.x) < 50 && P.y > 120 ? clamp(P.vx / 400, -1, 1) * (1 - Math.abs(P.x - p.x) / 50) : 0;
      go = spr(p.sway, push * 14, dt, rm, 30, 3) || go;
      const grow = ss(p.t / 1.6), leafs = ss((p.t - 0.8) / 0.8), bloom = ss((p.t - 1.6) / 1.2), wilt = 1 - ss(p.dead / 1.2);
      const hgt = (30 + 60 * grow) * wilt, tx = p.x + p.sway.x, top: [number, number] = [tx, 252 - hgt];
      p.stem.setAttribute("d", smooth([[p.x, 252], [p.x + p.sway.x * 0.4, 252 - hgt * 0.5], top]));
      const ly = 252 - hgt * 0.45, lx = p.x + p.sway.x * 0.35, L = 16 * leafs * wilt;
      p.leaf.setAttribute("d", L < 1 ? "" : `M${r2(lx)} ${r2(ly)}q${r2(L)} ${r2(-L * 0.9)} ${r2(L * 1.4)} ${r2(-L * 0.2)}q${r2(-L * 0.6)} ${r2(L * 0.8)} ${r2(-L * 1.4)} ${r2(L * 0.2)}Zm0 0q${r2(-L)} ${r2(-L * 0.9)} ${r2(-L * 1.4)} ${r2(-L * 0.2)}q${r2(L * 0.6)} ${r2(L * 0.8)} ${r2(L * 1.4)} ${r2(L * 0.2)}Z`);
      p.head.setAttribute("transform", `translate(${r2(top[0])} ${r2(top[1])}) scale(${r2(Math.max(0.01, 1.6 * (0.25 + 0.75 * bloom) * (bloom > 0 ? 1 : 0.6) * wilt))})`);
      p.head.setAttribute("opacity", p.t < 1.2 ? "0.0" : "1");
    }
    for (let i = Ps.length - 1; i >= 0; i--) if (Ps[i].dead > 1.3) { Ps[i].g.remove(); Ps.splice(i, 1); }
    return go || P.on;
  };
};

/** A six-piece jigsaw, scattered: the piece under the pointer slides home and clicks in; finish it and the picture lights. */
export const puzzle: Make = ({ g, svg, P }) => {
  const defs = mk("defs", {}, svg), cols = 3, rows = 2, w = 80, hh = 80, x0 = 80, y0 = 80;
  mk("path", { d: `M${x0} ${y0}h${w * cols}v${hh * rows}h${-w * cols}Z`, class: "wire faint dash" }, g);
  // one tab or socket per inside edge, so the pieces lock together: dir +1 bumps into the piece, -1 out of it
  const seg = (ax: number, ay: number, bx: number, by: number, dir: number) => {
    if (!dir) return `L${bx} ${by}`;
    const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy * dir * 22, ny = ux * dir * 22;
    const p1 = [ax + ux * L * 0.36, ay + uy * L * 0.36], p2 = [ax + ux * L * 0.64, ay + uy * L * 0.64];
    return `L${r2(p1[0])} ${r2(p1[1])}C${r2(p1[0] + nx - ux * 10)} ${r2(p1[1] + ny - uy * 10)} ${r2(p2[0] + nx + ux * 10)} ${r2(p2[1] + ny + uy * 10)} ${r2(p2[0])} ${r2(p2[1])}L${bx} ${by}`;
  };
  const sh = (i: number, j: number) => ((i * 5 + j * 3) % 2 ? 1 : -1), sv = (i: number, j: number) => ((i * 3 + j * 7 + 1) % 2 ? 1 : -1);
  const outline = (i: number, j: number) => "M0 0" +
    seg(0, 0, w, 0, j > 0 ? sh(i, j - 1) : 0) + seg(w, 0, w, hh, i < cols - 1 ? -sv(i, j) : 0) +
    seg(w, hh, 0, hh, j < rows - 1 ? -sh(i, j) : 0) + seg(0, hh, 0, 0, i > 0 ? sv(i - 1, j) : 0) + "Z";
  const art = (parent: Element) => {
    mk("path", { d: `M${x0 - 20} ${y0 - 20}h280v200h-280Z`, class: "k3 flat" }, parent);
    mk("circle", { cx: 250, cy: 120, r: 26, class: "k1 rim" }, parent);
    mk("path", { d: "M60 210C120 150 170 160 220 200S320 170 340 190V260H60Z", class: "k2 rim" }, parent);
    mk("path", { d: "M120 210l18 -24 18 24ZM132 210v14", class: "rim" }, parent);
  };
  const R = rnd(21);
  type Pc = { i: number; j: number; el: SVGGElement; edge: SVGPathElement; x: Sp; y: Sp; a: Sp; tx: number; ty: number; ta: number; home: boolean };
  const Pcs: Pc[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const cid = id("pz"), cp = mk("clipPath", { id: cid }, defs);
    const d = outline(i, j);
    mk("path", { d, transform: `translate(${x0 + i * w} ${y0 + j * hh})` }, cp);
    const el = mk("g", {}, g), inner = mk("g", { "clip-path": `url(#${cid})` }, el);
    art(inner);
    const edge = mk("path", { d, transform: `translate(${x0 + i * w} ${y0 + j * hh})`, class: "wire rim", style: "stroke-width:1.5px" }, el);
    Pcs.push({ i, j, el, edge, x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, a: { x: 0, v: 0 }, tx: 0, ty: 0, ta: 0, home: false });
  }
  const scatter = () => Pcs.forEach((p) => { p.home = false; p.tx = (R() - 0.5) * 70 + (p.i - 1) * 22; p.ty = (R() - 0.5) * 40 + (p.j ? 26 : -26); p.ta = (R() - 0.5) * 40; p.x.x = p.tx; p.y.x = p.ty; p.a.x = p.ta; });
  scatter();
  let done = 0;
  return (dt, _n, rm) => {
    let go = false;
    for (const p of Pcs) {
      const cx = x0 + p.i * w + w / 2 + p.x.x, cy = y0 + p.j * hh + hh / 2 + p.y.x;
      if (!p.home && P.on && Math.hypot(P.x - cx, P.y - cy) < 46) { p.tx = 0; p.ty = 0; p.ta = 0; }
      go = spr(p.x, p.tx, dt, rm, 60, 11) || go; go = spr(p.y, p.ty, dt, rm, 60, 11) || go; go = spr(p.a, p.ta, dt, rm, 60, 11) || go;
      if (!p.home && p.tx === 0 && Math.abs(p.x.x) + Math.abs(p.y.x) < 1.2) { p.home = true; p.x.x = p.y.x = p.a.x = 0; p.edge.classList.add("bright"); }
      p.el.setAttribute("transform", `translate(${r2(p.x.x)} ${r2(p.y.x)}) rotate(${r2(p.a.x)} ${x0 + p.i * w + w / 2} ${y0 + p.j * hh + hh / 2})`);
      if (p.home && done === 0) p.edge.classList.toggle("bright", true);
    }
    if (Pcs.every((p) => p.home)) { done += dt; Pcs.forEach((p) => p.edge.classList.toggle("faint", done > 0.6)); if (done > 5 && !P.on) { done = 0; Pcs.forEach((p) => p.edge.classList.remove("bright", "faint")); scatter(); go = true; } }
    return go || P.on || done > 0;
  };
};

/** A lava lamp: the wax drifts up when it warms and sinks when it cools; bring the pointer close and it heats up and quickens. */
export const lava: Make = ({ g, svg, P }) => {
  const defs = mk("defs", {}, svg), fid = id("goo"), cid = id("lamp");
  const f = mk("filter", { id: fid, x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
  mk("feGaussianBlur", { stdDeviation: 7 }, f);
  mk("feColorMatrix", { values: "1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -8" }, f);
  const glass = "M178 70H222L262 230H138Z";
  mk("path", { d: glass, id: cid + "g", class: "k3 rim" }, g);
  const cp = mk("clipPath", { id: cid }, defs); mk("path", { d: glass }, cp);
  const wax = mk("g", { "clip-path": `url(#${cid})` }, g), blobs = mk("g", { filter: `url(#${fid})` }, wax);
  mk("path", { d: "M138 230H262L276 286H124Z", class: "k2 rim" }, g);
  mk("path", { d: "M170 70L182 40H218L230 70Z", class: "k2 rim" }, g);
  mk("path", { d: "M188 82L156 214", class: "wire paper", style: "stroke:var(--l-page);stroke-width:3px;opacity:.7" }, g);
  const R = rnd(5);
  const B = Array.from({ length: 7 }, (_, i) => ({ x: 170 + R() * 60, y: 140 + R() * 80, vy: 0, heat: R(), r: 12 + R() * 12, el: mk("circle", { class: "k1 flat" }, blobs) as SVGCircleElement, ph: i }));
  mk("ellipse", { cx: 200, cy: 228, rx: 60, ry: 10, class: "k1 flat" }, blobs);
  let t = 0;
  return (dt, _n, rm) => {
    t += dt;
    const near = P.on ? clamp(1 - Math.hypot(P.x - 200, P.y - 200) / 160, 0, 1) : 0, h = Math.min(dt, 1 / 30) * (rm ? 0.2 : 1);
    for (const b of B) {
      if (b.y > 205) b.heat = Math.min(1, b.heat + h * (0.25 + near));
      if (b.y < 100) b.heat = Math.max(0, b.heat - h * 0.35);
      b.vy += ((0.5 - b.heat) * 60 - b.vy * 0.8) * h;
      b.y = clamp(b.y + b.vy * h * (1 + near * 2), 88, 222);
      const half = 22 + ((b.y - 70) / 160) * 40;
      b.x = clamp(b.x + Math.sin(t * 0.6 + b.ph) * h * 6, 200 - half + b.r * 0.6, 200 + half - b.r * 0.6);
      at(b.el, { cx: b.x, cy: b.y, r: b.r * (0.9 + near * 0.2) });
    }
    return !rm || P.on;
  };
};
