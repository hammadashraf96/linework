// The print shop's own pictures, painted in code: a macaw, a lighthouse, a pear, and any word you type.
// Copyright © 2026 Hammad Ashraf. License: https://hammadashraf96.github.io/linework/about.html#license

const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const fade = (g, a, b, ...stops) => { const f = a.length === 2 ? g.createLinearGradient(...a, ...b) : g.createRadialGradient(...a, ...b); stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c)); return f; };
const shape = (g, d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };

function macaw() {
  const [c, g] = sheet(800, 800);
  g.fillStyle = fade(g, [0, 0], [500, 800], "#fbf3d9", "#cfe6d2"); g.fillRect(0, 0, 800, 800);
  // leaves behind, then the body, the wing and the head
  for (const [x, y, a, l, k] of [[70, 760, -1.1, 520, 0], [10, 560, -0.6, 380, 1], [760, 800, -2.2, 420, 1], [250, 830, -1.5, 430, 0]]) {
    g.save(); g.translate(x, y); g.rotate(a); shape(g, `M0 0Q${l * 0.45} ${-l * 0.2} ${l} 0Q${l * 0.45} ${l * 0.2} 0 0`, fade(g, [0, -60], [0, 60], ["#5fa96a", "#83bf77"][k], ["#1f6b4b", "#3d8a58"][k]));
    g.strokeStyle = "#ffffff55"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.95, 0); g.stroke(); g.restore();
  }
  shape(g, "M250 330C180 470 170 640 200 800H640C650 640 600 480 560 380Z", fade(g, [220, 400], [620, 700], "#ea3a2a", "#8f1420"));
  shape(g, "M206 540C150 640 160 720 170 800H430C440 700 380 570 300 500Z", fade(g, [200, 520], [330, 800], "#ffcf2e", "#f0a21c"));
  shape(g, "M176 650C160 710 166 760 170 800H440C430 740 400 690 350 650C300 700 230 700 176 650Z", fade(g, [200, 650], [330, 800], "#2f7fd0", "#143a86"));
  for (let i = 0; i < 5; i++) { g.strokeStyle = "#0b2559aa"; g.lineWidth = 5; g.beginPath(); g.moveTo(205 + i * 46, 690 + (i % 2) * 8); g.quadraticCurveTo(200 + i * 50, 750, 196 + i * 54, 800); g.stroke(); }
  shape(g, "M232 400C190 210 300 96 430 100C560 104 622 200 610 300C602 390 560 440 520 470C420 520 270 500 232 400Z", fade(g, [330, 130, 20], [400, 280, 330], "#ff6a4a", "#e02f25", "#a4161f"));
  // the bare cheek, its fine lines, the eye
  shape(g, "M420 214C470 176 540 200 556 262C566 330 520 392 456 384C400 372 376 262 420 214Z", fade(g, [470, 260, 10], [480, 290, 120], "#ffffff", "#f1dfd2"));
  g.strokeStyle = "#a4161f"; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(424 + i * 6, 306 + i * 19); g.quadraticCurveTo(466, 322 + i * 19, 516 - i * 6, 300 + i * 20); g.stroke(); }
  g.fillStyle = "#f4d35a"; g.beginPath(); g.arc(476, 246, 27, 0, 7); g.fill(); g.fillStyle = "#15151c"; g.beginPath(); g.arc(478, 246, 15, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(484, 240, 5, 0, 7); g.fill();
  // the beak: pale above, black below
  shape(g, "M536 372C560 400 566 440 540 478C508 474 494 420 506 380Z", fade(g, [510, 380], [560, 470], "#4a4a58", "#121218"));
  shape(g, "M540 196C640 190 706 270 690 372C684 424 664 456 642 470C640 420 616 392 560 382C540 340 530 240 540 196Z", fade(g, [560, 210], [690, 420], "#fffaf0", "#eadcc2", "#6d6055"));
  shape(g, "M548 366C592 372 630 392 642 470C616 420 584 400 548 392Z", "#2a2630");
  return c;
}

function lighthouse() {
  const [c, g] = sheet(800, 800);
  g.fillStyle = fade(g, [0, 0], [0, 560], "#2b3f7d", "#8a5f9b", "#f08a62", "#ffd891"); g.fillRect(0, 0, 800, 560);
  g.fillStyle = fade(g, [250, 510, 20], [250, 510, 330], "#fff6d2", "#ffdf9c88", "#ffdf9c00"); g.fillRect(0, 100, 800, 460);
  g.fillStyle = "#fff8df"; g.beginPath(); g.arc(250, 506, 58, 0, 7); g.fill();
  for (const [x, y, w] of [[120, 250, 190], [390, 170, 150], [60, 360, 130]]) { g.fillStyle = "#ffe3c066"; for (const [a, b, r] of [[0, 0, 0.3], [0.28, -0.1, 0.24], [-0.3, 0.05, 0.2]]) { g.beginPath(); g.ellipse(x + a * w, y + b * w, r * w, r * w * 0.36, 0, 0, 7); g.fill(); } }
  g.fillStyle = fade(g, [0, 550], [0, 800], "#e98d6b", "#51538c", "#141d48"); g.fillRect(0, 550, 800, 250);
  for (let i = 0; i < 34; i++) { const y = 560 + i * 7, l = 26 + ((i * 37) % 60) + i; g.fillStyle = `rgba(255,240,205,${0.75 - i * 0.017})`; g.fillRect(250 - l / 2 + Math.sin(i * 7) * i * 0.9, y, l, 3.2); }
  // the beam, the rocks, the tower
  g.fillStyle = fade(g, [560, 0], [0, 0], "#fff3bfcc", "#fff3bf00"); g.beginPath(); g.moveTo(566, 208); g.lineTo(0, 60); g.lineTo(0, 250); g.lineTo(566, 224); g.fill();
  shape(g, "M340 800C370 700 440 640 500 636C600 620 720 610 800 640V800Z", fade(g, [420, 640], [700, 800], "#5b4a63", "#17142a"));
  shape(g, "M400 800C430 740 480 700 520 700L600 800Z", "#0f0e20"); shape(g, "M600 640L680 700L800 690V640C740 612 660 616 600 640Z", "#75607a");
  const T = "M540 256H640L668 640H512Z"; shape(g, T, fade(g, [512, 0], [668, 0], "#fffdf6", "#efe5da", "#8f86a0"));
  g.save(); g.clip(new Path2D(T)); for (const y of [320, 440, 560]) shape(g, `M490 ${y}H690V${y + 62}H490Z`, fade(g, [512, 0], [668, 0], "#ef4a35", "#d23126", "#6d1530")); g.restore();
  shape(g, "M526 236H654V262H526Z", "#26203a"); shape(g, "M548 172H632V236H548Z", fade(g, [590, 206, 4], [590, 206, 60], "#ffffff", "#ffe88f", "#f0b13c")); g.fillStyle = "#26203a"; for (const x of [546, 574, 602, 630]) g.fillRect(x, 172, 4, 64);
  shape(g, "M538 174L590 120L642 174Z", "#c22c2b"); g.fillRect(587, 100, 6, 26); shape(g, "M578 640V592Q590 572 602 592V640Z", "#26203a"); shape(g, "M582 400H598V424H582Z", "#26203a");
  return c;
}

function pear() {
  const [c, g] = sheet(800, 800);
  g.fillStyle = fade(g, [0, 0], [800, 800], "#f7e3c6", "#e6b98c"); g.fillRect(0, 0, 800, 800); g.fillStyle = "#d59a66"; g.fillRect(0, 610, 800, 190);
  g.save(); g.filter = "blur(14px)"; g.fillStyle = "#5b2c1c99"; g.beginPath(); g.ellipse(470, 690, 250, 42, 0, 0, 7); g.fill(); g.restore();
  const P = "M392 176C452 172 482 220 490 290C500 370 580 420 588 530C596 640 510 706 400 706C290 706 206 640 214 530C222 420 296 372 306 290C314 220 336 180 392 176Z";
  shape(g, P, fade(g, [330, 440, 20], [420, 480, 330], "#f3f08a", "#b9cf43", "#6f9a2a", "#2f5a1f"));
  g.save(); g.clip(new Path2D(P)); g.fillStyle = fade(g, [560, 520, 10], [540, 520, 190], "#e0532fcc", "#e0532f00"); g.fillRect(200, 160, 420, 560);
  for (let i = 0; i < 150; i++) { g.fillStyle = "#5c6b1c55"; g.beginPath(); g.arc(214 + ((i * 97.3) % 380), 190 + ((i * 61.7) % 510), 1.6 + (i % 3), 0, 7); g.fill(); }
  g.fillStyle = "#ffffffaa"; g.beginPath(); g.ellipse(312, 470, 24, 62, 0.25, 0, 7); g.fill(); g.beginPath(); g.ellipse(360, 254, 12, 32, 0.2, 0, 7); g.fill(); g.restore();
  g.strokeStyle = "#5b3a20"; g.lineCap = "round"; g.lineWidth = 17; g.beginPath(); g.moveTo(396, 186); g.quadraticCurveTo(396, 130, 432, 84); g.stroke();
  shape(g, "M410 142C450 70 550 60 620 100C570 160 480 180 410 142Z", fade(g, [420, 90], [560, 170], "#7cc05a", "#1f6a3a")); g.strokeStyle = "#d8efb0"; g.lineWidth = 4; g.beginPath(); g.moveTo(414, 142); g.quadraticCurveTo(510, 120, 610, 101); g.stroke();
  return c;
}

/** A word as a picture: dark letters with a sweep of color, on nothing. */
export function word(text) {
  const t = text.trim() || "Hello", [c, g] = sheet(1000, 620), f = (s) => `700 ${s}px "Familjen Grotesk", "Helvetica Neue", Arial, sans-serif`;
  g.font = f(100); const size = Math.min(520, (100 * 920) / Math.max(1, g.measureText(t).width));
  g.font = f(size); g.textAlign = "center"; g.textBaseline = "alphabetic"; const m = g.measureText(t), up = m.actualBoundingBoxAscent, down = m.actualBoundingBoxDescent;
  g.fillStyle = fade(g, [40, 0], [960, 420], "#d4321f", "#8a1f6b", "#1c3fa8"); g.fillText(t, 500, 310 + (up - down) / 2);
  return c;
}

export const PICTURES = { macaw: ["Macaw", macaw], lighthouse: ["Lighthouse", lighthouse], pear: ["Pear", pear] };
