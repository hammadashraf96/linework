/* Strings and toys: things on threads the pointer brushes, plucks and pulls, and small machines it works. */
import { mk, at, pl, smooth, clamp, lerp, ease, ss, rnd, spr, rope, stepRope, push, rest, r2, type Make, type Sp, type Rope } from "./kit";

const TAU = Math.PI * 2;

/** A spider's web between two twigs: the pointer pushes the threads aside and they spring back, trembling. */
export const web: Make = ({ g, P }) => {
  mk("path", { d: "M30 20C120 40 280 30 370 14M34 300C60 220 50 120 30 20", class: "sil nf", style: "stroke-width:2.5px" }, g);
  const S = 10, Rn = 7, cx = 200, cy = 150;
  type N = { x: number; y: number; hx: number; hy: number; vx: number; vy: number };
  const nodes: N[][] = [];
  for (let s = 0; s < S; s++) {
    const a = (s / S) * TAU + 0.2, row: N[] = [];
    for (let r = 1; r <= Rn; r++) { const k = r / Rn, x = cx + Math.cos(a) * 130 * k * (1 + 0.08 * Math.sin(s * 3)), y = cy + Math.sin(a) * 118 * k; row.push({ x, y, hx: x, hy: y, vx: 0, vy: 0 }); }
    nodes.push(row);
  }
  const spokes = mk("path", { class: "nf hi" }, g), rings = mk("path", { class: "nf" }, g);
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
  mk("path", { d: "M30 40H370", class: "sil nf", style: "stroke-width:3px" }, g);
  const X = [70, 125, 180, 235, 290, 340], cls = ["k1", "", "k2", "k3", "", "k1"];
  const T = X.map((x, i) => {
    const len = 70 + (i % 3) * 26, r = rope(x, 40, 0, len, 8), el = mk("g", {}, g);
    const str = mk("path", { class: "nf" }, g);
    mk("path", { d: "M-16 0L-6 -10H6L16 0V44H-16Z", class: `${cls[i]} sil` }, el);
    mk("circle", { cy: -3, r: 2.6, class: "sil" }, el);
    mk("path", { d: "M-9 14h18M-9 22h12M-9 30h15", class: "nf hi" }, el);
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
      const ang = (Math.atan2(a[0] - b[0], b[1] - a[1]) * -180) / Math.PI;
      t.el.setAttribute("transform", `translate(${r2(a[0])} ${r2(a[1] + 3)}) rotate(${r2(ang)})`);
    }
    return go || P.on;
  };
};

/** A bead curtain in a doorway: the strands part round the pointer and swing shut behind it. */
export const beads: Make = ({ g, P }) => {
  mk("path", { d: "M70 300V30H330V300M64 30H336", class: "sil nf", style: "stroke-width:3px" }, g);
  const N = 13, S: Rope[] = Array.from({ length: N }, (_, i) => rope(84 + i * 19.3, 34, 0, 250, 16));
  const lines = mk("path", { class: "nf lo" }, g), b1 = mk("path", { class: "k1" }, g), b2 = mk("path", { class: "k2" }, g), b3 = mk("path", { class: "ink" }, g);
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
  mk("rect", { x: 120, y: 160, width: 160, height: 120, rx: 4, class: "k1 sil" }, box);
  mk("rect", { x: 188, y: 160, width: 24, height: 120, class: "sil" }, box);
  const lid = mk("g", {}, g);
  mk("rect", { x: 110, y: 136, width: 180, height: 30, rx: 4, class: "k1 sil" }, lid);
  mk("rect", { x: 188, y: 136, width: 24, height: 30, class: "sil" }, lid);
  const bow = mk("path", { class: "sil" }, lid), tails = mk("path", { class: "nf sil", style: "stroke-width:5px" }, lid);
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
  mk("path", { d: "M100 280V150H300V280Z", class: "sil" }, g);
  mk("path", { d: "M92 150V128H308V150Z", class: "sil" }, g);
  mk("path", { d: "M110 128l10 -10H280l10 10", class: "sil" }, g);
  mk("path", { d: "M120 200H280M120 240H280M190 220h20M190 260h20", class: "nf" }, g);
  const lamp = mk("circle", { cx: 276, cy: 170, r: 4, class: "glow" }, g);
  const light = mk("rect", { y: 130, width: 10, height: 16, class: "glow lit-only" }, g);
  const sheet = mk("g", {}, g);
  mk("path", { d: "M0 0H120L128 40H-8Z", class: "sil" }, sheet);
  const lines = mk("path", { class: "nf hi" }, sheet);
  mk("path", { d: "M300 186h46v12h-46", class: "sil" }, g);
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
    light.setAttribute("class", near && t < 1.3 ? "glow lit-only hi" : "glow lit-only");
    lamp.setAttribute("class", near ? "glow hi" : "glow");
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
  mk("path", { d: "M30 300V60M370 300V60M24 60h12M364 60h12", class: "sil nf", style: "stroke-width:3px" }, g);
  const r = rope(30, 60, 340, 0, 22);
  r.len *= 1.06;
  const line = mk("path", { class: "nf hi" }, g);
  const F = r.p.map((_, i) => (i > 0 && i < r.p.length - 1 && i % 2 === 0 ? mk("path", { class: ["k1", "k2", "k3", "paper"][(i / 2) % 4] + " sil" }, g) : null));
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
  mk("path", { d: "M84 296V58C84 40 104 36 114 46", class: "nf sil", style: "stroke-width:7px" }, g);
  mk("path", { d: `M96 ${neck(96)}` + Array.from({ length: 24 }, (_, i) => { const x = 96 + ((i + 1) / 24) * 236; return `L${x.toFixed(1)} ${neck(x).toFixed(1)}`; }).join(""), class: "nf sil", style: "stroke-width:6px" }, g);
  mk("path", { d: "M92 300L104 288L336 50L346 60L116 300Z", class: "k1 sil" }, g);
  mk("path", { d: "M70 300H130", class: "nf sil", style: "stroke-width:4px" }, g);
  const N = 9, X = Array.from({ length: N }, (_, i) => 120 + i * 24);
  const top = neck, bot = box;
  const S = X.map((x, i) => ({ x, a: 0, ph: 0, el: mk("path", { class: i % 3 === 1 ? "nf s1" : "nf" }, g) }));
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
      s.el.setAttribute("class", (s.a > 1 ? "nf hi" : "nf") + (S.indexOf(s) % 3 === 1 ? " s1" : ""));
    }
    lx = P.on ? P.x : -1;
    return go || P.on;
  };
};

/** A Newton's cradle: pull an end ball out toward the pointer, move away, and it falls and knocks the far one out. */
export const cradle: Make = ({ g, P }) => {
  mk("path", { d: "M80 70H320M90 70V280M310 70V280M70 280H330", class: "sil nf", style: "stroke-width:3px" }, g);
  const N = 5, Rb = 20, L = 150, X = Array.from({ length: N }, (_, i) => 200 + (i - 2) * Rb * 2);
  const str = mk("path", { class: "nf" }, g);
  const balls = X.map((_, i) => mk("circle", { r: Rb, class: i === 2 ? "k1 sil" : "sil" }, g));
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
  mk("path", { d: "M-14 -40C-14 -10 -8 0 0 4C8 0 14 -10 14 -40", class: "sil" }, hand);
  mk("path", { d: "M-6 -2q6 4 12 0", class: "nf lo" }, hand);
  const str = mk("path", { class: "nf hi" }, g);
  const yo = mk("g", {}, g);
  mk("circle", { r: 26, class: "k2 sil" }, yo);
  mk("circle", { r: 9, class: "sil" }, yo);
  const spokes = mk("path", { class: "nf", style: "stroke:var(--hl-plate);stroke-width:3px" }, yo);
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
  mk("path", { d: "M200 0V60", class: "nf" }, g);
  const beam = mk("path", { d: "M150 118L40 300H360L250 118Z", class: "glow lit-only beam" }, g);
  mk("path", { d: "M186 60H214L250 118H150Z", class: "k3 sil" }, g);
  const bulb = mk("circle", { cx: 200, cy: 122, r: 12, class: "glow solid" }, g);
  const pull = mk("path", { class: "nf" }, g);
  const bead = mk("circle", { r: 7, class: "k1 sil" }, g);
  const pool = mk("ellipse", { cx: 200, cy: 296, rx: 150, ry: 12, class: "glow lit-only" }, g);
  mk("path", { d: "M30 300H370", class: "nf" }, g);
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
    for (const el of [beam, pool]) el.setAttribute("class", el.getAttribute("class")!.replace(/ hi$/, "") + (on ? " hi" : ""));
    bulb.setAttribute("class", on ? "glow solid hi" : "sil");
    return go || grab;
  };
};
