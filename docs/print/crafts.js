// Print shop, the crafts: a picture is read as a small grid of colors, then redrawn as dots, stitches, pins or panes.
// Every mark goes through a "sink" (canvas or SVG), so what moves on screen is what gets saved. No library.
// Copyright © 2026 Hammad Ashraf. License: https://hammadashraf96.github.io/linework/about.html#license

export const W = 1000; // every sheet is 1000 units wide; its height follows the picture

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const rnd = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const css = (c) => `rgb(${c.map((v) => Math.min(255, Math.round(clamp(v, 0, 255) / 4) * 4)).join(",")})`; // steps of 4: neighbors share a color and are filled together
const blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Reads a canvas or image into a small picture you can ask for a color at any point of the sheet. */
export function read(img, { strength = 0.5 } = {}) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const cw = 260, ch = Math.max(8, Math.round((cw * ih) / iw)), c = document.createElement("canvas");
  c.width = cw; c.height = ch;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, cw, ch);
  const px = g.getImageData(0, 0, cw, ch).data, n = cw * ch, light = new Float32Array(n), solid = new Float32Array(n);
  const seen = [];
  for (let i = 0; i < n; i++) {
    solid[i] = px[i * 4 + 3] / 255;
    light[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
    if (solid[i] > 0.5) seen.push(light[i]);
  }
  // stretch the light so a dull photo still uses the whole range, then bend it by the strength
  seen.sort((a, b) => a - b);
  let lo = seen[Math.floor(seen.length * 0.02)] ?? 0, hi = seen[Math.floor(seen.length * 0.98)] ?? 1;
  const flat = hi - lo < 0.08; if (flat) { lo = 0; hi = 1; }
  const k = mix(1.2, 9, strength);
  for (let i = 0; i < n; i++) { const t = clamp((light[i] - lo) / (hi - lo)); light[i] = flat ? t : 1 / (1 + Math.exp(-k * (t - 0.5))); }
  const H = (W * ih) / iw, cutout = seen.length < n * 0.85; // a logo or a word on nothing: all of it prints, on any paper
  const at = (x, y) => Math.min(ch - 1, Math.max(0, Math.floor((y / H) * ch))) * cw + Math.min(cw - 1, Math.max(0, Math.floor((x / W) * cw)));
  return { W, H, cutout, keep: new Map(), light: (x, y) => light[at(x, y)], solid: (x, y) => solid[at(x, y)], rgb: (x, y) => { const i = at(x, y) * 4; return [px[i], px[i + 1], px[i + 2]]; } };
}

/** Canvas sink. Marks of one color that follow each other are filled in one go, a few hundred at a time. */
export const onCanvas = (g) => {
  let c = null, n = 0, w = 0; // the color being gathered, how many marks, and the pen's width (0 = fills)
  const flush = () => { if (!n) return; if (w) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); } else { g.fillStyle = c; g.fill(); } n = 0; };
  const open = (color, width = 0) => { if (n && (color !== c || width !== w || n > 300)) flush(); if (!n) { g.beginPath(); c = color; w = width; } n++; };
  return {
    flush,
    dot(x, y, r, c) { if (r <= 0.05) return; open(c); g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); },
    oval(x, y, a, b, t, c) { if (a <= 0.05 || b <= 0.05) return; open(c); g.moveTo(x + a * Math.cos(t), y + a * Math.sin(t)); g.ellipse(x, y, a, b, t, 0, 6.2832); },
    line(x, y, X, Y, w, c) { if (w <= 0.05) return; open(c, w); g.moveTo(x, y); g.lineTo(X, Y); },
    poly(p, c) { open(c); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); },
    // a quarter of a disc: the corner, the radius, and which way it faces in quarter turns
    quarter(x, y, r, q, c) { open(c); g.moveTo(x, y); g.arc(x, y, r, q * 1.5708, (q + 1) * 1.5708); g.closePath(); },
    ring(x, y, r, w, c) { if (r <= 0.05 || w <= 0.05) return; open(c, w); g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); },
    word(x, y, s, t, c) { if (s <= 1) return; flush(); g.fillStyle = c; g.font = `700 ${s.toFixed(1)}px "Familjen Grotesk", "Helvetica Neue", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, y); },
    plate(on) { flush(); g.globalCompositeOperation = on ? "multiply" : "source-over"; },
    // a plate that only slides: drawn once, kept with its picture, then laid down where it has slipped to
    slide(keep, key, x, y, draw) {
      const { width, height } = g.canvas, m = g.getTransform(), id = `${key} ${width}`; let v = keep.get(id);
      if (!v) { if (keep.size > 7) keep.clear(); v = document.createElement("canvas"); v.width = width; v.height = height; const h = v.getContext("2d"), d = onCanvas(h); h.setTransform(m); draw(d); d.flush(); keep.set(id, v); }
      flush(); g.save(); g.setTransform(1, 0, 0, 1, x * m.a, y * m.a); g.globalCompositeOperation = "multiply"; g.drawImage(v, 0, 0); g.restore();
    },
  };
};

/** SVG sink: the same calls, kept as text. */
export const onSvg = () => {
  const out = [], f = (v) => +v.toFixed(1), xml = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return {
    out,
    dot(x, y, r, c) { if (r > 0.05) out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"/>`); },
    oval(x, y, a, b, t, c) { if (a > 0.05 && b > 0.05) out.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" transform="rotate(${f((t * 180) / Math.PI)} ${f(x)} ${f(y)})" fill="${c}"/>`); },
    line(x, y, X, Y, w, c) { if (w > 0.05) out.push(`<path d="M${f(x)} ${f(y)}L${f(X)} ${f(Y)}" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round"/>`); },
    poly(p, c) { out.push(`<path d="M${p.map(f).join(" ")}Z" fill="${c}"/>`); },
    quarter(x, y, r, q, c) { const a = q * 1.5708, b = a + 1.5708; out.push(`<path d="M${f(x)} ${f(y)}L${f(x + r * Math.cos(a))} ${f(y + r * Math.sin(a))}A${f(r)} ${f(r)} 0 0 1 ${f(x + r * Math.cos(b))} ${f(y + r * Math.sin(b))}Z" fill="${c}"/>`); },
    ring(x, y, r, w, c) { if (r > 0.05) out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="${c}" stroke-width="${f(w)}"/>`); },
    word(x, y, s, t, c) { if (s > 1) out.push(`<text x="${f(x)}" y="${f(y)}" font-size="${f(s)}" fill="${c}">${xml(t)}</text>`); },
    plate(on) { out.push(on ? '<g style="mix-blend-mode:multiply">' : "</g>"); },
  };
};

/* What every craft gets: s the picture; o the options (g the size of one mark, paper and ink as [r,g,b], full: use the picture's
   own colors, night: light marks on dark paper); near(x, y) 0..1, how close the pointer is; p the pointer; pop(x, y) 0..1, the mark's
   arrival. tone(x, y) is how much ink a point wants; hue(x, y) the color to print it in. */
const cells = (s, g, fn) => { const nx = Math.round(s.W / g), ny = Math.max(1, Math.round(s.H / g)), dx = s.W / nx, dy = s.H / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) fn((i + 0.5) * dx, (j + 0.5) * dy, i, j, dx); };

export const CRAFTS = {
  inks: { name: "Four inks", what: "Cyan, magenta, yellow and black dots on their own screens. The pointer knocks the plates out of line.", size: [7, 11, 26],
    draw(s, o, d) {
      const g = o.g, plates = o.full && !o.night ? [["#00a5e0", 15], ["#e5178f", 75], ["#ffe000", 0], ["#1a1a22", 45]] : [[css(o.ink), 45]];
      plates.forEach(([c, deg], n) => {
        const a = (deg * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), R = Math.hypot(s.W, s.H) / 2, m = Math.ceil(R / g);
        // each plate slips a little further than the last, away from the pointer
        const slip = plates.length > 1 ? (n - 1.5) * 0.02 * o.p.k : 0, ox = (s.W / 2 - o.p.x) * slip, oy = (s.H / 2 - o.p.y) * slip;
        const lay = (d, ox, oy) => { for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) {
          const x = s.W / 2 + (i * ca - j * sa) * g, y = s.H / 2 + (i * sa + j * ca) * g;
          if (x < 0 || y < 0 || x > s.W || y > s.H) continue;
          let v;
          if (plates.length > 1) { const q = s.rgb(x, y), k = 1 - Math.max(...q) / 255; v = (n === 3 ? k * k : (1 - q[n] / 255 - k * k) * 0.92) * s.solid(x, y); } else v = o.tone(x, y);
          d.dot(x + ox, y + oy, g * 0.72 * Math.sqrt(clamp(v)) * o.pop(x, y) * (1 + (plates.length > 1 ? 0 : 0.35) * o.near(x, y)), c);
        } };
        if (plates.length > 1 && o.landed && d.slide) return d.slide(s.keep, `${n} ${g}`, ox, oy, (d) => lay(d, 0, 0));
        if (!o.night) d.plate(true);
        lay(d, ox, oy);
        if (!o.night) d.plate(false);
      });
    } },
  engraving: { name: "Engraving", what: "One line per row, cut deeper where the picture is dark, like a banknote. The lines bow round the pointer.", size: [6, 10, 24],
    draw(s, o, d) {
      const g = o.g, step = 7, rows = Math.round(s.H / g);
      for (let j = 0; j < rows; j++) {
        let last = null;
        for (let x = 0; x <= s.W; x += step) {
          const y0 = (j + 0.5) * g + Math.sin(x / 90 + j * 0.09) * g * 0.55, n = o.near(x, y0);
          const y = y0 + (y0 - o.p.y) * n * 0.45, w = g * (0.06 + 0.84 * o.tone(x, y0)) * o.pop(x, y0) * (s.solid(x, y0) > 0.3 ? 1 : 0);
          const now = [x, y - w / 2, y + w / 2];
          if (last && (w > 0.2 || last[2] - last[1] > 0.2)) d.poly([last[0], last[1], now[0] + 0.4, now[1], now[0] + 0.4, now[2], last[0], last[2]], css(o.hue(x, y0)));
          last = now;
        }
      }
    } },
  hatching: { name: "Pen hatching", what: "Short pen strokes, laid over each other until it is dark enough. They comb round to face the pointer.", size: [11, 17, 34],
    draw(s, o, d) {
      [[-0.78, 0.16], [0.78, 0.4], [0.05, 0.62], [1.52, 0.8]].forEach(([a, min], n) => cells(s, o.g, (x, y, i, j) => {
        const X = x + (rnd(i + n * 17, j) - 0.5) * o.g * 0.7, Y = y + (rnd(j, i + n * 31) - 0.5) * o.g * 0.7, t = o.tone(X, Y);
        if (t < min) return;
        const q = o.near(X, Y), face = Math.atan2(Y - o.p.y, X - o.p.x) + n * 0.5, turn = Math.atan2(Math.sin(2 * (face - a)), Math.cos(2 * (face - a))) / 2;
        const A = a + turn * q + (rnd(i, j + n) - 0.5) * 0.22, L = o.g * (0.75 + 0.35 * rnd(i + n, j)) * o.pop(X, Y), c = Math.cos(A) * L, e = Math.sin(A) * L;
        d.line(X - c, Y - e, X + c, Y + e, o.g * mix(0.07, 0.15, clamp((t - min) * 2)), css(o.hue(X, Y)));
      }));
    } },
  stitch: { name: "Cross-stitch", what: "A crossed pair of threads in every square of the cloth. The stitches under the pointer pull tight.", size: [13, 18, 40],
    draw(s, o, d) {
      const holes = css(blend(o.paper, o.night ? [255, 255, 255] : [0, 0, 0], 0.13));
      cells(s, o.g, (x, y, i, j, g) => {
        d.dot(x - g / 2, y - g / 2, g * 0.07, holes);
        if (o.tone(x, y) < (o.full ? 0.1 : 0.42)) return;
        const c = o.full ? s.rgb(x, y) : o.hue(x, y), h = g * 0.36 * o.pop(x, y) * (1 - 0.5 * o.near(x, y)), w = g * 0.3 * o.pop(x, y), wob = (rnd(i, j) - 0.5) * g * 0.08;
        d.line(x - h, y + h + wob, x + h, y - h, w, css(blend(c, [0, 0, 0], 0.24)));
        d.line(x - h, y - h, x + h, y + h - wob, w, css(c));
        d.line(x - h * 0.7, y - h * 0.9, x + h * 0.6, y + h * 0.42, w * 0.22, css(blend(c, [255, 255, 255], 0.35)));
      });
    } },
  tiles: { name: "Floor tiles", what: "Eight tile shapes, from a small dot to a full square, picked by how dark the spot is. The pointer turns them.", size: [20, 32, 70],
    draw(s, o, d) {
      cells(s, o.g, (x, y, i, j, g) => {
        const t = o.tone(x, y); if (t < 0.08) return;
        const c = css(o.hue(x, y)), z = o.pop(x, y), h = (g / 2) * z, a = o.near(x, y) * 1.5708, q = Math.floor(rnd(i, j) * 4), ca = Math.cos(a), sa = Math.sin(a);
        const P = (...v) => { const r = []; for (let n = 0; n < v.length; n += 2) { let u = v[n], w = v[n + 1]; for (let m = 0; m < q; m++) [u, w] = [-w, u]; r.push(x + (u * ca - w * sa) * h, y + (u * sa + w * ca) * h); } return r; };
        const Q = (u, w, r, f) => { const [X, Y] = P(u, w); d.quarter(X, Y, r * h, f + q + a / 1.5708, c); };
        const kind = Math.min(7, Math.floor(t * 8));
        if (kind === 0) d.dot(x, y, h * 0.3, c);
        else if (kind === 1) d.ring(x, y, h * 0.52, h * 0.3, c);
        else if (kind === 2) { d.poly(P(-1, -1, 0, 0, -1, 1), c); d.poly(P(1, -1, 0, 0, 1, 1), c); }
        else if (kind === 3) d.poly(P(-1, -1, 1, -1, -1, 1), c);
        else if (kind === 4) { Q(-1, -1, 1, 0); Q(1, 1, 1, 2); d.dot(x, y, h * 0.24, c); }
        else if (kind === 5) d.dot(x, y, h, c);
        else if (kind === 6) Q(-1, -1, 2, 0);
        else d.poly(P(-1, -1, 1, -1, 1, 1, -1, 1), c);
      });
    } },
  pins: { name: "Pin board", what: "A round-headed pin in every spot, standing taller where the picture is bright. They lean away from the pointer.", size: [18, 27, 56],
    draw(s, o, d) {
      const list = [], cx = mix(s.W / 2, o.p.x, o.p.k), cy = mix(s.H / 2, o.p.y, o.p.k), far = Math.hypot(s.W, s.H) / 2;
      cells(s, o.g, (x, y, i, j, g) => { if (s.solid(x, y) < 0.3 || (!o.full && o.tone(x, y) < 0.12)) return; list.push([Math.hypot(x - cx, y - cy), x, y, g]); });
      list.sort((a, b) => b[0] - a[0]);
      for (const [r, x, y, g] of list) {
        const c = o.full ? s.rgb(x, y) : o.hue(x, y), t = o.full ? s.light(x, y) : o.tone(x, y), z = o.pop(x, y), L = (r / far) * g * (1 + 2.6 * t) * z, X = x + ((x - cx) / (r || 1)) * L, Y = y + ((y - cy) / (r || 1)) * L;
        const R = g * (o.full ? 0.46 : mix(0.16, 0.5, t)) * z;
        d.line(x, y, X, Y, R * 1.5, css(blend(c, [0, 0, 0], 0.42)));
        d.dot(X, Y, R, css(c)); d.dot(X - R * 0.3, Y - R * 0.32, R * 0.24, css(blend(c, [255, 255, 255], 0.55)));
      }
    } },
  glass: { name: "Leaded glass", what: "Panes of colored glass in dark lead. Light comes through where the pointer is.", size: [24, 40, 90],
    draw(s, o, d) {
      const g = o.g, nx = Math.ceil(s.W / g) + 1, ny = Math.ceil(s.H / g) + 1, at = (i, j) => [(i + 0.5 * (j & 1) + (rnd(i, j) - 0.5) * 0.72) * g, (j + (rnd(j, i + 9) - 0.5) * 0.72) * g], lead = o.night ? [10, 11, 16] : [32, 33, 42];
      d.poly([0, 0, s.W, 0, s.W, s.H, 0, s.H], css(o.full ? lead : o.paper));
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const [x, y] = at(i, j), n = o.near(x, y);
        // the pane: the sheet cut by the halfway line to each neighbor, pulled in by half the lead
        let P = [[0, 0], [s.W, 0], [s.W, s.H], [0, s.H]];
        for (let b = -2; b <= 2 && P.length; b++) for (let a = -2; a <= 2; a++) {
          if (!a && !b) continue;
          const [X, Y] = at(i + a, j + b), ux = X - x, uy = Y - y, l = Math.hypot(ux, uy), m = l / 2 - g * 0.055, side = (q) => ((q[0] - x) * ux + (q[1] - y) * uy) / l - m, cut = [];
          for (let k = 0; k < P.length; k++) { const A = P[k], B = P[(k + 1) % P.length], sa = side(A), sb = side(B); if (sa <= 0) cut.push(A); if (sa <= 0 !== sb <= 0) { const t = sa / (sa - sb); cut.push([mix(A[0], B[0], t), mix(A[1], B[1], t)]); } }
          P = cut; if (!P.length) break;
        }
        if (P.length < 3) continue;
        const px = clamp(x, 4, s.W - 4), py = clamp(y, 4, s.H - 4), t = o.tone(px, py), z = o.pop(px, py);
        let c = o.full ? s.rgb(px, py) : blend(o.paper, o.ink, 0.08 + 0.92 * t);
        if (o.full && s.solid(px, py) < 0.4) c = o.night ? [44, 48, 64] : [226, 232, 236];
        c = blend(c, [255, 250, 226], n * 0.5);
        d.poly(P.flatMap(([a, b]) => [mix(x, a, z), mix(y, b, z)]), css(c));
        const T = P.map(([a, b]) => [mix(x, a, z * 0.62) - g * 0.05, mix(y, b, z * 0.62) - g * 0.07]).slice(0, 3);
        d.poly(T.flat(), css(blend(c, [255, 255, 255], 0.16)));
      }
    } },
  letters: { name: "Set in type", what: "Your own words, set over and over, big where the picture is dark. They swell under the pointer.", size: [13, 19, 44], words: true,
    draw(s, o, d) {
      const w = [...((o.words || "").trim().toUpperCase() || "LINEWORK")]; w.push(" ");
      const g = o.g, nx = Math.round(s.W / (g * 0.72)), dx = s.W / nx, ny = Math.round(s.H / g), dy = s.H / ny;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const x = (i + 0.5) * dx, y = (j + 0.5) * dy, t = o.tone(x, y), c = w[(i + j * 3) % w.length];
        if (t > 0.05 && c !== " ") d.word(x, y, g * (0.3 + 0.95 * t) * o.pop(x, y) * (1 + 0.6 * o.near(x, y)), c, css(o.hue(x, y)));
      }
    } },
  barcode: { name: "Barcode", what: "Upright bars, thick and thin, that only print where the picture is dark. The pointer is the scanner.", size: [5, 8, 20],
    draw(s, o, d) {
      const step = 6; let x = 0, i = 0;
      while (x < s.W) {
        const w = o.g * [1, 1.5, 1, 2.2, 1.3, 2.8][Math.floor(rnd(i) * 6)], c = x + w / 2, gap = o.g * (0.45 + 0.5 * rnd(i, 5)), n = o.p.k * Math.exp(-(((c - o.p.x) / 90) ** 2));
        let from = -1, sum = 0;
        for (let y = 0; y <= s.H + step; y += step) {
          const t = y < s.H ? o.tone(c, clamp(y - n * 26 * Math.sign(y - o.p.y), 0, s.H - 1)) : 0, on = t > 0.34 + 0.22 * rnd(i, 3);
          if (on) { if (from < 0) { from = y; sum = 0; } sum += t; }
          else if (from >= 0) { const L = y - from, W2 = (w * mix(0.35, 1, clamp(sum / (L / step))) * o.pop(c, from + L / 2)) / 2, m = from + L / 2; d.poly([c - W2, from, c + W2, from, c + W2, y, c - W2, y], css(o.hue(c, m))); from = -1; }
        }
        x += w + gap; i++;
      }
      if (o.p.k > 0.02) d.line(o.p.x, 0, o.p.x, s.H, 3 * o.p.k, "#e5352b");
    } },
  contours: { name: "Contour map", what: "Lines of equal light, like heights on a hiking map. The pointer raises a hill and the lines make room.", size: [6, 11, 22],
    draw(s, o, d) {
      const q = 9, nx = Math.ceil(s.W / q), ny = Math.ceil(s.H / q), key = `${nx}x${ny}`;
      if (s.hillKey !== key) { // the light, softened, so the lines run smooth
        let f = new Float32Array((nx + 1) * (ny + 1)); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = Math.min(s.W - 1, i * q), y = Math.min(s.H - 1, j * q); f[j * (nx + 1) + i] = 1 - (s.cutout ? 0.6 + 0.4 * (1 - s.light(x, y)) : 1 - s.light(x, y)) * s.solid(x, y); }
        for (let r = 0; r < 3; r++) { const e = new Float32Array(f.length); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { let a = 0, c = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const I = i + u, J = j + v; if (I < 0 || J < 0 || I > nx || J > ny) continue; a += f[J * (nx + 1) + I]; c++; } e[j * (nx + 1) + i] = a / c; } f = e; }
        s.hill = f; s.hillKey = key;
      }
      const H = new Float32Array(s.hill.length), levels = Math.round(mix(16, 5, clamp((o.g - 6) / 16)));
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i; H[k] = s.hill[k] + 0.55 * o.p.k * Math.exp(-(((i * q - o.p.x) ** 2 + (j * q - o.p.y) ** 2) / 14000)); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const k = j * (nx + 1) + i, v = [H[k], H[k + 1], H[k + nx + 2], H[k + nx + 1]], lo = Math.min(...v), hi = Math.max(...v), x = i * q, y = j * q;
        for (let n = Math.max(1, Math.ceil(lo * levels)); n / levels < hi; n++) {
          const L = n / levels, at = [], C = [[x, y], [x + q, y], [x + q, y + q], [x, y + q]];
          for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if (a < L !== b < L) { const t = (L - a) / (b - a), A = C[e], B = C[(e + 1) % 4]; at.push([mix(A[0], B[0], t), mix(A[1], B[1], t)]); } }
          const w = (n % 4 === 0 ? 3.2 : 1.5) * o.pop(x, y), c = css(o.hue(x, y));
          for (let e = 0; e + 1 < at.length; e += 2) d.line(at[e][0], at[e][1], at[e + 1][0], at[e + 1][1], w, c);
        }
      }
    } },
  flowers: { name: "Flower bed", what: "A flower planted in every spot, buds in the pale parts and full blooms in the dark. The pointer opens them.", size: [22, 34, 72],
    draw(s, o, d) {
      const g = o.g, ny = Math.ceil(s.H / (g * 0.86));
      for (let j = 0; j < ny; j++) for (let i = 0; i <= Math.ceil(s.W / g); i++) {
        const x = (i + 0.5 * (j & 1)) * g + (rnd(i, j) - 0.5) * g * 0.3, y = (j + 0.5) * g * 0.86 + (rnd(j, i) - 0.5) * g * 0.3;
        if (x < 0 || x > s.W || y > s.H || s.solid(x, y) < 0.3) continue;
        const t = o.tone(x, y), n = o.near(x, y), open = clamp((o.full ? 0.35 : 0.1) + 0.8 * t + 0.6 * n) * o.pop(x, y); if (open < 0.14) continue;
        const c = o.full ? s.rgb(x, y) : o.hue(x, y), petals = 5 + Math.floor(rnd(i, j + 40) * 4), R = g * 0.62 * open, turn = rnd(i, j + 80) * 6 + n * 0.9;
        const deep = css(blend(c, [0, 0, 0], 0.16)), lit = css(blend(c, [255, 255, 255], 0.13));
        for (let k = 0; k < petals; k++) { const a = turn + (k / petals) * 6.2832; d.oval(x + Math.cos(a) * R * 0.52, y + Math.sin(a) * R * 0.52, R * 0.5, R * (0.3 - 0.02 * (petals - 5)), a, k & 1 ? deep : lit); }
        d.dot(x, y, R * 0.2, o.full ? (s.light(x, y) > 0.62 ? "#b4551d" : "#f6c445") : css(o.paper));
      }
    } },
  blocks: { name: "City blocks", what: "The picture as a town seen from a plane: bright spots are towers. The pointer raises the streets under it.", size: [16, 25, 56],
    draw(s, o, d) {
      cells(s, o.g, (x, y, i, j, g) => {
        if (s.solid(x, y) < 0.3) return;
        const t = o.full ? s.light(x, y) : o.tone(x, y); if (!o.full && t < 0.06) return;
        const c = o.full ? s.rgb(x, y) : blend(o.paper, o.ink, 0.25 + 0.75 * t), z = o.pop(x, y), h = g * (0.15 + 1.5 * t + 2.2 * o.near(x, y)) * z, e = (g / 2) * 0.94 * Math.min(1, z * 1.5), sx = h * 0.34;
        // front wall, side wall, roof
        d.poly([x - e, y + e, x + e, y + e, x + e + sx, y + e - h, x - e + sx, y + e - h], css(blend(c, [0, 0, 10], 0.34)));
        d.poly([x - e, y - e, x - e, y + e, x - e + sx, y + e - h, x - e + sx, y - e - h], css(blend(c, [0, 0, 10], 0.52)));
        d.poly([x - e + sx, y - e - h, x + e + sx, y - e - h, x + e + sx, y + e - h, x - e + sx, y + e - h], css(c));
      });
    } },
};

/** Draws one craft once. look: { craft, g, paper, ink, full, night, words }; p: { x, y, k } in sheet units; arrive 0..1. */
export function print(d, s, look, p = { x: 0, y: 0, k: 0 }, arrive = 1) {
  const paper = hex(look.paper), ink = hex(look.ink), night = 0.299 * paper[0] + 0.587 * paper[1] + 0.114 * paper[2] < 110, far = Math.hypot(s.W, s.H) / 2;
  const o = { ...look, paper, ink, night, p, landed: arrive >= 1,
    near: (x, y) => (p.k ? p.k * Math.exp(-((x - p.x) ** 2 + (y - p.y) ** 2) / 22000) : 0),
    pop: (x, y) => { if (arrive >= 1) return 1; const t = clamp(arrive * 2.2 - (Math.hypot(x - s.W / 2, y - s.H / 2) / far) * 1.2); return t * t * (3 - 2 * t); },
    tone: (x, y) => { const t = night ? s.light(x, y) : 1 - s.light(x, y); return (s.cutout ? 0.6 + 0.4 * t : t) * s.solid(x, y); },
    hue: (x, y) => { if (!look.full) return ink; const c = s.rgb(x, y); return night ? (s.cutout ? blend(c, [255, 255, 255], 0.4) : c) : blend(c, [0, 0, 0], 0.12); } };
  CRAFTS[look.craft].draw(s, o, d);
  d.flush?.();
}

/** Shows a craft on a canvas and lets it answer the pointer. Returns { set, play, stop }. */
export function show(canvas, src, look, { play = true, strength = 0.5 } = {}) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, g = canvas.getContext("2d"); let sink = null;
  let s = read(src, { strength }), p = { x: W / 2, y: s.H / 2, k: 0 }, aim = { x: W / 2, y: s.H / 2, k: 0 }, held = false, t0 = 0, raf = 0, dirty = true, last = 0, shown = 0;
  const paint = (arrive) => {
    const w = Math.max(1, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1))), h = Math.round((w * s.H) / W);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; sink = null; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = look.paper; g.fillRect(0, 0, w, h); g.setTransform(w / W, 0, 0, w / W, 0, 0);
    print((sink ||= onCanvas(g)), s, look, p, arrive); shown = arrive;
  };
  const tick = (now) => {
    raf = 0; const dt = Math.min(50, now - (last || now - 16)); last = now; t0 ||= now;
    const arrive = still ? 1 : Math.min(1, (now - t0) / 900), wander = play && !still && !held;
    if (wander) { const a = (now - t0) / 1000; aim = { x: W * (0.5 + 0.34 * Math.sin(a * 0.55)), y: s.H * (0.5 + 0.3 * Math.sin(a * 0.83 + 1)), k: clamp((a - 0.7) / 0.8) }; }
    const e = still ? 1 : 1 - Math.exp(-dt / 90); let moved = 0;
    for (const v of ["x", "y", "k"]) { const n = (aim[v] - p[v]) * e; p[v] += n; moved += Math.abs(n) * (v === "k" ? 400 : 1); }
    if (dirty || shown < 1 || wander || moved > 0.05) paint(arrive);
    dirty = false;
    if (arrive < 1 || wander || moved > 0.05) wake(); else last = 0;
  };
  let seen = true;
  const wake = () => { if (!raf && seen) raf = requestAnimationFrame(tick); };
  const move = (e) => { const r = canvas.getBoundingClientRect(); aim = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * s.H, k: 1 }; if (p.k < 0.02) { p.x = aim.x; p.y = aim.y; } held = true; wake(); };
  const leave = () => { held = false; aim = { ...aim, k: 0 }; if (play) t0 = Math.max(0, performance.now() - 900); wake(); };
  canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerdown", move); canvas.addEventListener("pointerleave", leave); canvas.addEventListener("pointercancel", leave);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = 0; wake(); }); io.observe(canvas);
  const ro = new ResizeObserver(() => { dirty = true; wake(); }); ro.observe(canvas);
  canvas.style.aspectRatio = `${W} / ${s.H}`; wake();
  return {
    get sheet() { return s; }, get pointer() { return p; },
    set(next, img, amount, replay) { look = { ...look, ...next }; if (img) { s = read(img, { strength: amount }); canvas.style.aspectRatio = `${W} / ${s.H}`; } if (replay) t0 = 0; dirty = true; wake(); },
    play(on) { play = on; if (!on && !held) aim = { ...aim, k: 0 }; else if (on) t0 = Math.max(0, performance.now() - 900); wake(); },
    stop() { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerdown", move); canvas.removeEventListener("pointerleave", leave); canvas.removeEventListener("pointercancel", leave); },
  };
}

/** The same craft as an SVG file. */
export function toSvg(s, look, p) {
  const d = onSvg(); print(d, s, look, p);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Math.round(s.H)}" font-family="Familjen Grotesk, Helvetica Neue, Arial, sans-serif" font-weight="700" text-anchor="middle" dominant-baseline="central"><rect width="100%" height="100%" fill="${look.paper}"/>${d.out.join("")}</svg>`;
}
