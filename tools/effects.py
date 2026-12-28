# python3 tools/effects.py: writes docs/effects/<id>.html and list.json; edit the effects here, not in the files.
# Writes docs/effects/<id>.html: one standalone effect per file (HTML, CSS and JS inline, no libraries).
import json, os, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'docs', 'effects')
BASE = """*{box-sizing:border-box}html,body{height:100%;margin:0}
body{display:grid;place-items:center;font:16px/1.45 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;background:#f6f5f1;color:#1c1d22;-webkit-font-smoothing:antialiased}
button{font:inherit;color:inherit}"""
FX = []
# The knobs each effect offers on the Effects page: (custom property, label, min, max, step, default, unit); unit "color" is a color.
# Each one is set in :root at the top of the file's style, so tuning on the page and copying keeps your values.
TUNES = {
 "spotlight": [("--size", "Light size", 120, 480, 10, 260, "px"), ("--light", "Light", 0, 0, 0, "#7c8cff", "color")],
 "magnetic": [("--pull", "Pull", 0, 0.8, 0.05, 0.3, ""), ("--reach", "Reach", 40, 260, 10, 120, "px")],
 "cursor-label": [("--lag", "Follow", 0.05, 1, 0.05, 0.2, ""), ("--tag", "Label", 0, 0, 0, "#173022", "color")],
 "lens": [("--zoom", "Zoom", 1.5, 4, 0.25, 2, ""), ("--lens", "Lens size", 70, 200, 10, 130, "px")],
 "reveal": [("--radius", "Window", 30, 160, 5, 80, "px")],
 "tilt": [("--tilt", "Tilt", 0, 40, 1, 18, "deg")],
 "focus-cards": [("--blur", "Blur the rest", 0, 10, 0.5, 3, "px"), ("--dim", "Fade the rest", 0.2, 1, 0.05, 0.6, "")],
 "glow-border": [("--reach", "Reach", 80, 480, 10, 220, "px"), ("--glow", "Glow", 0, 0, 0, "#8fa2ff", "color")],
 "card-stack": [("--step", "Step", 0, 30, 1, 12, "px")],
 "text-generate": [("--stagger", "Gap between words", 20, 300, 10, 70, "ms"), ("--blur", "Blur", 0, 20, 1, 8, "px")],
 "scramble": [("--tick", "Speed per letter", 15, 150, 5, 45, "ms")],
 "flip-words": [("--every", "Every", 800, 5000, 100, 2200, "ms"), ("--word", "Word", 0, 0, 0, "#c2366e", "color")],
 "split-flap": [("--flip", "Flip speed", 15, 150, 5, 45, "ms")],
 "squiggle": [("--wobble", "Wobble", 0, 20, 1, 6, "")],
 "jelly": [("--squash", "Squash", 1, 1.4, 0.02, 1.18, ""), ("--fill", "Color", 0, 0, 0, "#ffcf3a", "color")],
 "stateful": [("--wait", "Busy for", 300, 4000, 100, 1400, "ms"), ("--done", "Done", 0, 0, 0, "#2f8f5b", "color")],
 "moving-border": [("--lap", "One lap", 0.5, 10, 0.5, 3, "s"), ("--light", "Light", 0, 0, 0, "#7c8cff", "color")],
 "hold": [("--hold", "Hold for", 300, 3000, 100, 1000, "ms"), ("--danger", "Color", 0, 0, 0, "#c8362c", "color")],
 "tracing-beam": [("--beam", "Beam", 0, 0, 0, "#7c8cff", "color"), ("--tip", "Tip", 0, 0, 0, "#ff7ab6", "color")],
 "sticky-steps": [("--off", "Other steps", 0, 1, 0.05, 0.35, "")],
 "scroll-lit": [("--dim", "Unlit", 0, 0, 0, "#cfccc2", "color"), ("--lit", "Lit", 0, 0, 0, "#1c1d22", "color")],
 "kinetic-rows": [("--speed", "Speed", 0, 3, 0.1, 0.9, ""), ("--drift", "Drift at rest", 0, 2, 0.1, 0.4, "")],
 "ripple-grid": [("--wave", "Wave speed", 10, 150, 5, 45, "ms"), ("--on", "Color", 0, 0, 0, "#7c8cff", "color")],
 "aurora": [("--drift", "Drift", 4, 40, 1, 14, "s"), ("--a1", "First", 0, 0, 0, "#5b6cff", "color"), ("--a2", "Second", 0, 0, 0, "#ff5fa2", "color")],
 "dot-field": [("--push", "Reach", 20, 160, 5, 70, ""), ("--gap", "Spacing", 8, 32, 1, 16, "")],
 "sliding-tabs": [("--slide", "Slide", 0.1, 1, 0.05, 0.35, "s")],
 "copy": [("--ok", "Copied", 0, 0, 0, "#2f8f5b", "color")],
 "floating-label": [("--focus", "Focus", 0, 0, 0, "#4b63ff", "color")],
 "shortcut-hints": [("--press", "Press and hold for", 150, 1200, 50, 450, "ms")],
 "elastic-slider": [("--stretch", "Stretch past the end", 0, 0.4, 0.02, 0.18, ""), ("--bounce", "Bounce back", 0, 1, 0.05, 0.5, "")],
 "avatar-lift": [("--lift", "Lift", 0, 30, 1, 14, "px"), ("--reach", "Reach", 40, 240, 10, 110, "px")],
 "drag-marquee": [("--speed", "Speed at rest", 0, 3, 0.1, 0.6, "")],
 "hover-image": [("--lag", "Follow", 0.05, 1, 0.05, 0.15, ""), ("--turn", "Lean", 0, 20, 1, 8, "deg")],
 "rolling-counter": [("--roll", "Roll", 200, 2000, 50, 700, "ms")],
 "shimmer": [("--sweep", "One sweep", 0.6, 5, 0.1, 1.8, "s"), ("--shine", "Shine", 0, 0, 0, "#1c1d22", "color")],
 "dust": [("--dust", "Takes", 400, 2000, 50, 900, "ms"), ("--drift", "Drift", 0.2, 2, 0.1, 1, "")],
 "menu-morph": [("--morph", "Morph", 0.15, 1, 0.05, 0.4, "s")],
 "flip-sort": [("--glide", "Glide", 0.1, 1.2, 0.05, 0.45, "s")],
 "shake": [("--shake", "Shake", 2, 20, 1, 8, "px"), ("--no", "Wrong", 0, 0, 0, "#c8362c", "color")],
 "rings": [("--fill", "Fill", 300, 3000, 100, 1200, "ms")],
 "magnet-letters": [("--push", "Push", 0, 60, 2, 34, "px"), ("--reach", "Reach", 40, 220, 10, 110, "px")],
 "plus-fan": [("--spread", "Spread", 60, 100, 2, 84, "px"), ("--fill", "Color", 0, 0, 0, "#5a3fd1", "color")],
 "confetti": [("--bits", "Pieces", 20, 200, 10, 90, ""), ("--power", "Throw", 4, 18, 1, 11, "")],
 "swipe-deck": [("--lean", "Lean", 0, 30, 1, 14, "")],
 "page-peel": [("--follow", "Follow", 0.05, 1, 0.05, 0.25, ""), ("--under", "Underneath", 0, 0, 0, "#2f6b4b", "color")],
 "dot-globe": [("--turn", "Turn at rest", 0, 20, 1, 4, ""), ("--pin", "Cities", 0, 0, 0, "#ff8a4c", "color")],
 "skeleton": [("--wait", "Loads in", 300, 4000, 100, 1500, "ms"), ("--swap", "Swap", 0.1, 1.5, 0.05, 0.5, "s")],
 "shape-pill": [("--morph", "Morph", 0.15, 1.2, 0.05, 0.5, "s")],
 "stops": [("--pull", "Pull", 0, 1, 0.05, 0.4, ""), ("--fill", "Color", 0, 0, 0, "#2b5fc4", "color")],
 "key-sounds": [("--pitch", "Pitch", 600, 5000, 100, 2200, ""), ("--loud", "Volume", 0, 1, 0.05, 0.5, "")],
 "thinking-light": [("--lap", "One lap", 0.8, 6, 0.2, 2.2, "s"), ("--l1", "Light", 0, 0, 0, "#5b6cff", "color"), ("--l2", "Tip", 0, 0, 0, "#ff7a59", "color")],
 "thinking-steps": [("--step", "Each step", 300, 3000, 100, 1100, "ms"), ("--done", "Done", 0, 0, 0, "#2f8f5b", "color")],
 "stream": [("--pace", "Pace", 30, 400, 10, 110, "ms"), ("--soft", "Settle", 0, 1500, 50, 500, "ms"), ("--ink", "Fresh ink", 0, 0, 0, "#5b6cff", "color")],
 "attach": [("--gap", "Gap between files", 40, 500, 10, 140, "ms"), ("--drop", "Drop from", 0, 90, 5, 40, "px")],
 "scrub-chart": [("--follow", "Follow", 0.05, 1, 0.05, 0.3, ""), ("--line", "Line", 0, 0, 0, "#2f8f5b", "color")],
 "heatmap": [("--wave", "Wave", 0, 80, 5, 25, "ms"), ("--swell", "Swell", 1, 2, 0.05, 1.45, ""), ("--ink", "Color", 0, 0, 0, "#b5451f", "color")],
 "money-flow": [("--run", "Fill in", 200, 3000, 100, 1100, "ms"), ("--dim", "Fade the rest", 0, 0.38, 0.02, 0.08, "")],
 "uptime": [("--rise", "Rise", 1, 1.6, 0.05, 1.45, ""), ("--wide", "Width", 1, 14, 1, 6, "")],
}
TV = "const tv = (n) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n)); // reads a knob from :root, so the values stay live"

def fx(id, name, cat, what, css, html, js="", dark=False):
    tune = TUNES.get(id, [])
    FX.append(dict(id=id, name=name, cat=cat, what=what, tune=[dict(v=v, label=l, min=a, max=b, step=st, value=d, unit=u) for v, l, a, b, st, d, u in tune]))
    root = (":root{" + ";".join(f"{v}:{d}{'' if u == 'color' else u}" for v, _, _, _, _, d, u in tune) + "}\n") if tune else ""
    if "tv(" in js: js = TV + "\n" + js
    css = root + css.lstrip("\n")
    bg = "body{background:#0f1014;color:#e8e9ee}\n" if dark else ""
    doc = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{name} · Linework effects</title><link rel="icon" href="data:,">
<!-- {name}: {what} From Linework (MIT): https://hammadashraf96.github.io/linework/effects.html -->
<style>
{BASE}
{bg}{css.strip()}
</style></head><body>
{html.strip()}
{('<script>' + chr(10) + js.strip() + chr(10) + '</script>') if js.strip() else ''}
</body></html>
"""
    open(os.path.join(OUT, id + ".html"), "w").write(doc)

STILL = "const still = matchMedia('(prefers-reduced-motion: reduce)').matches;"

# ---------- Pointer ----------
fx("spotlight", "Spotlight card", "Pointer", "A soft light follows the pointer across a dark card.", """
.card{width:min(340px,86vw);padding:28px;border-radius:16px;background:#15161b;color:#e9eaee;position:relative;overflow:hidden;border:1px solid #2a2c33}
.card::before{content:"";position:absolute;inset:0;background:radial-gradient(var(--size) circle at var(--x,50%) var(--y,0%),color-mix(in srgb,var(--light) 30%,transparent),transparent 62%);opacity:0;transition:opacity .35s}
.card:hover::before,.card.on::before{opacity:1}
.card>*{position:relative}.card h2{margin:0 0 6px;font-size:20px}.card p{margin:0;color:#a3a6b1}""",
"""<div class="card"><h2>Deploys in 40 seconds</h2><p>Move over the card. The light sits where you are, so the card reads as a surface, not a sticker.</p></div>""",
"""const card = document.querySelector('.card');
card.addEventListener('pointermove', (e) => { const r = card.getBoundingClientRect(); card.style.setProperty('--x', e.clientX - r.left + 'px'); card.style.setProperty('--y', e.clientY - r.top + 'px'); });
card.addEventListener('pointerdown', () => card.classList.add('on'));
card.addEventListener('pointerleave', () => card.classList.remove('on'));""", dark=True)

fx("magnetic", "Magnetic button", "Pointer", "The button leans toward the pointer as it nears, and springs back.", """
.mag{padding:16px 30px;border:0;border-radius:999px;background:#1c1d22;color:#fff;font-weight:600;cursor:pointer;transition:transform .45s cubic-bezier(.2,.9,.3,1.5)}
.mag span{display:inline-block;transition:transform .45s cubic-bezier(.2,.9,.3,1.5)}
.mag:focus-visible{outline:2px solid #4b63ff;outline-offset:4px}""",
"""<button class="mag" type="button"><span>Start a project</span></button>""",
STILL + """
const b = document.querySelector('.mag'), label = b.firstElementChild;
if (!still) addEventListener('pointermove', (e) => {
  const r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), near = Math.hypot(dx, dy) < tv('--reach'), k = tv('--pull');
  b.style.transform = near ? `translate(${dx * k}px, ${dy * k}px)` : '';
  label.style.transform = near ? `translate(${dx * k * 0.4}px, ${dy * k * 0.4}px)` : ''; // the label moves a little further: depth
});""")

fx("cursor-label", "Cursor label", "Pointer", "A label trails the pointer over an area and says what a click will do.", """
.area{position:relative;width:min(380px,88vw);aspect-ratio:4/3;border-radius:14px;background:linear-gradient(135deg,#c9d6c3,#7f9b88);cursor:none;overflow:hidden}
.area p{position:absolute;left:18px;bottom:14px;margin:0;color:#173022;font-weight:600}
.tag{position:absolute;left:0;top:0;padding:6px 12px;border-radius:999px;background:var(--tag);color:#fff;font-size:13px;font-weight:600;pointer-events:none;white-space:nowrap;opacity:0;transition:opacity .2s}
.area:hover .tag{opacity:1}@media (hover:none){.area{cursor:auto}.tag{display:none}}""",
"""<div class="area" role="link" tabindex="0" aria-label="Open the case study"><p>Greenhouse, 2026</p><span class="tag" aria-hidden="true">Open case study →</span></div>""",
STILL + """
const area = document.querySelector('.area'), tag = area.querySelector('.tag');
let x = 0, y = 0, tx = 0, ty = 0;
area.addEventListener('pointermove', (e) => { const r = area.getBoundingClientRect(); tx = e.clientX - r.left + 14; ty = e.clientY - r.top + 14; if (still) { x = tx; y = ty; } });
(function tick() { const k = tv('--lag'); x += (tx - x) * k; y += (ty - y) * k; tag.style.transform = `translate(${x}px, ${y}px)`; requestAnimationFrame(tick); })();""")

fx("lens", "Magnifying lens", "Pointer", "A round lens shows the picture under the pointer at twice the size.", """
.pic{position:relative;width:min(380px,88vw);aspect-ratio:4/3;border-radius:14px;overflow:hidden;cursor:crosshair;touch-action:none}
.pic svg{display:block;width:100%;height:100%}
.lens{position:absolute;width:var(--lens);height:var(--lens);margin:calc(var(--lens)/-2) 0 0 calc(var(--lens)/-2);border-radius:50%;overflow:hidden;box-shadow:0 0 0 3px #fff,0 10px 30px rgb(0 0 0/.3);pointer-events:none;opacity:0;transition:opacity .2s}
.lens svg{position:absolute;transform-origin:0 0}
.pic:hover .lens,.pic.on .lens{opacity:1}""",
"""<div class="pic" aria-label="A street map; move to magnify"><svg viewBox="0 0 400 300" aria-hidden="true">
<rect width="400" height="300" fill="#ece6d6"/><path d="M0 70H400M0 190H400M90 0V300M250 0V300M330 0V300" stroke="#fff" stroke-width="14"/>
<path d="M0 70H400M0 190H400M90 0V300M250 0V300M330 0V300" stroke="#e0cf9e" stroke-width="2" stroke-dasharray="6 6"/>
<circle cx="170" cy="130" r="38" fill="#9cc49a"/><rect x="270" y="90" width="44" height="80" rx="4" fill="#d9a38f"/><rect x="110" y="210" width="120" height="70" rx="4" fill="#c7b9e0"/>
<text x="170" y="134" font-size="11" text-anchor="middle" fill="#2c4a2b" font-family="system-ui">Park</text><text x="292" y="134" font-size="9" text-anchor="middle" fill="#5a2c1f" font-family="system-ui">Mill</text>
<circle cx="292" cy="215" r="6" fill="#e2553b"/><text x="292" y="236" font-size="8" text-anchor="middle" font-family="system-ui">You are here</text></svg><div class="lens"></div></div>""",
"""const pic = document.querySelector('.pic'), lens = pic.querySelector('.lens');
const big = pic.querySelector('svg').cloneNode(true); lens.append(big);
const move = (e) => { const r = pic.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, Z = tv('--zoom'), h = tv('--lens') / 2;
  big.style.width = r.width * Z + 'px'; big.style.height = r.height * Z + 'px';
  lens.style.left = x + 'px'; lens.style.top = y + 'px';
  big.style.transform = `translate(${h - x * Z}px, ${h - y * Z}px)`; };
pic.addEventListener('pointermove', move);
pic.addEventListener('pointerdown', (e) => { pic.classList.add('on'); move(e); });
pic.addEventListener('pointerup', () => pic.classList.remove('on'));""")

fx("reveal", "Pointer reveal", "Pointer", "A sketch, and under it the finished picture: the pointer wipes a window into it.", """
.pic{position:relative;width:min(380px,88vw);aspect-ratio:4/3;border-radius:14px;overflow:hidden;touch-action:none}
.pic svg{position:absolute;inset:0;width:100%;height:100%}
.sketch{-webkit-mask:radial-gradient(circle var(--radius) at var(--x,-200px) var(--y,-200px),transparent 96%,#000);mask:radial-gradient(circle var(--radius) at var(--x,-200px) var(--y,-200px),transparent 96%,#000)}""",
"""<div class="pic" aria-label="A sketch of a house; move to see it finished">
<svg viewBox="0 0 400 300" aria-hidden="true"><rect width="400" height="300" fill="#8fc3e6"/><circle cx="320" cy="60" r="28" fill="#ffd166"/><rect y="220" width="400" height="80" fill="#6fae5c"/><path d="M120 220V140L200 85L280 140V220Z" fill="#e76f51"/><path d="M110 145L200 80L290 145" fill="none" stroke="#7a2e1c" stroke-width="10" stroke-linejoin="round"/><rect x="180" y="170" width="40" height="50" fill="#4a2e22"/><rect x="135" y="160" width="30" height="26" fill="#ffe8a3"/><rect x="235" y="160" width="30" height="26" fill="#ffe8a3"/></svg>
<svg class="sketch" viewBox="0 0 400 300" aria-hidden="true"><rect width="400" height="300" fill="#fbfaf6"/><g fill="none" stroke="#3b3d44" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="320" cy="60" r="28" stroke-dasharray="3 5"/><path d="M0 220H400"/><path d="M120 220V140L200 85L280 140V220"/><path d="M110 145L200 80L290 145"/><rect x="180" y="170" width="40" height="50"/><rect x="135" y="160" width="30" height="26"/><rect x="235" y="160" width="30" height="26"/></g><text x="16" y="286" font-size="12" fill="#8a8d96" font-family="system-ui">Move over the sketch</text></svg></div>""",
"""const pic = document.querySelector('.pic'), sketch = pic.querySelector('.sketch');
pic.addEventListener('pointermove', (e) => { const r = pic.getBoundingClientRect(); sketch.style.setProperty('--x', e.clientX - r.left + 'px'); sketch.style.setProperty('--y', e.clientY - r.top + 'px'); });
pic.addEventListener('pointerleave', () => { sketch.style.setProperty('--x', '-200px'); });""")

# ---------- Cards ----------
fx("tilt", "Tilt and glare", "Cards", "The card turns toward the pointer in 3D, and a glare slides across it.", """
.scene{perspective:900px}
.card{height:min(240px,82vh);aspect-ratio:5/7;border-radius:18px;padding:22px;color:#fff;background:linear-gradient(150deg,#ff8a5b,#c2366e 55%,#4b2c8c);position:relative;overflow:hidden;transform-style:preserve-3d;transition:transform .5s cubic-bezier(.2,.8,.2,1);box-shadow:0 30px 60px -20px rgb(60 20 80/.5)}
.card::after{content:"";position:absolute;inset:0;background:radial-gradient(400px circle at var(--x,50%) var(--y,50%),rgb(255 255 255/.35),transparent 45%);mix-blend-mode:overlay;opacity:0;transition:opacity .3s}
.card:hover::after{opacity:1}.card b{font-size:28px;display:block;transform:translateZ(40px)}.card small{position:absolute;bottom:20px;left:22px;opacity:.85;transform:translateZ(25px)}""",
"""<div class="scene"><div class="card"><b>Gold member</b><small>No. 0042 · since 2024</small></div></div>""",
STILL + """
const card = document.querySelector('.card');
if (!still) {
  card.addEventListener('pointermove', (e) => { const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.transition = 'transform .08s'; card.style.transform = `rotateY(${(x - 0.5) * tv('--tilt')}deg) rotateX(${(0.5 - y) * tv('--tilt')}deg)`;
    card.style.setProperty('--x', x * 100 + '%'); card.style.setProperty('--y', y * 100 + '%'); });
  card.addEventListener('pointerleave', () => { card.style.transition = ''; card.style.transform = ''; });
}""")

fx("focus-cards", "Focus cards", "Cards", "The card you point at stays sharp; the rest soften and step back.", """
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,112px));gap:10px}
.c{aspect-ratio:1;border-radius:12px;display:flex;align-items:flex-end;padding:12px;color:#fff;font-weight:600;transition:filter .3s,opacity .3s,transform .3s;outline:none}
.c:nth-child(1){background:#3f8088}.c:nth-child(2){background:#c96f4a}.c:nth-child(3){background:#6f8f74}.c:nth-child(4){background:#34527d}
.grid:hover .c:not(:hover),.grid:focus-within .c:not(:focus){filter:blur(var(--blur)) saturate(.6);opacity:var(--dim);transform:scale(.97)}
.c:focus-visible{box-shadow:0 0 0 3px #1c1d22}@media (prefers-reduced-motion:reduce){.c{transition:none}}""",
"""<div class="grid"><a class="c" href="#" tabindex="0">Lisbon</a><a class="c" href="#">Kyoto</a><a class="c" href="#">Oaxaca</a><a class="c" href="#">Bergen</a></div>""")

fx("glow-border", "Border that glows near you", "Cards", "The card's edge lights where the pointer is closest, even from outside it.", """
.card{position:relative;width:min(340px,86vw);padding:26px;border-radius:16px;background:#17181d;color:#e8e9ee}
.card::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;background:radial-gradient(var(--reach) circle at var(--x,-999px) var(--y,-999px),var(--glow),#ff7ab6 40%,transparent 70%),#2a2c33;
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);pointer-events:none}
.card h2{margin:0 0 6px;font-size:20px}.card p{margin:0;color:#a3a6b1}""",
"""<div class="card"><h2>Bring the pointer near</h2><p>The light is drawn only on the border, with a mask, so the card itself stays calm.</p></div>""",
"""const card = document.querySelector('.card');
addEventListener('pointermove', (e) => { const r = card.getBoundingClientRect(); card.style.setProperty('--x', e.clientX - r.left + 'px'); card.style.setProperty('--y', e.clientY - r.top + 'px'); });""", dark=True)

fx("card-stack", "Card stack", "Cards", "Click the top card and it slides to the back of the pile.", """
.stack{position:relative;width:min(280px,78vw);height:200px}
.c{position:absolute;inset:0;border-radius:16px;padding:20px;color:#1c1d22;background:#fff;box-shadow:0 10px 30px -10px rgb(0 0 0/.25);border:1px solid #e6e3da;transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .5s;cursor:pointer}
.c b{display:block;font-size:18px;margin-bottom:6px}.c span{color:#6b6e78;font-size:14px}
@media (prefers-reduced-motion:reduce){.c{transition:none}}""",
"""<div class="stack" role="list"><article class="c" role="listitem"><b>“Shipped in a week.”</b><span>Ana, product designer</span></article><article class="c" role="listitem"><b>“The docs answered it.”</b><span>Kofi, backend</span></article><article class="c" role="listitem"><b>“Our first paying customer.”</b><span>Mira, founder</span></article></div>""",
"""const stack = document.querySelector('.stack'); let cards = [...stack.children];
const lay = () => cards.forEach((c, i) => { c.style.zIndex = cards.length - i; c.style.transform = `translateY(${i * tv('--step')}px) scale(${1 - i * 0.05})`; c.style.opacity = i > 2 ? 0 : 1; c.tabIndex = i ? -1 : 0; });
const next = () => { cards.push(cards.shift()); lay(); };
stack.addEventListener('click', next); stack.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
lay();""")

# ---------- Text ----------
fx("text-generate", "Words that arrive", "Text", "A sentence comes in word by word, each one sharpening out of a blur.", """
p{max-width:30ch;font-size:26px;line-height:1.3;font-weight:600;margin:0 0 18px}
p span{display:inline-block;opacity:0;filter:blur(var(--blur));transform:translateY(6px);transition:opacity .5s,filter .5s,transform .5s}
p.in span{opacity:1;filter:none;transform:none}
button{border:1px solid #d6d3c8;background:#fff;border-radius:8px;padding:6px 12px;cursor:pointer}
@media (prefers-reduced-motion:reduce){p span{transition:none}}""",
"""<div><p id="t">Good software feels like it was made for you, on purpose, by people who care.</p><button type="button" id="again">Play again</button></div>""",
"""const p = document.getElementById('t');
p.innerHTML = p.textContent.split(' ').map((w, i) => `<span style="transition-delay:calc(${i} * var(--stagger))">${w}</span>`).join(' ');
const play = () => { p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); };
document.getElementById('again').addEventListener('click', play); requestAnimationFrame(play);""")

fx("scramble", "Scramble to text", "Text", "On hover or focus, the letters shuffle through symbols and settle into the word.", """
a{font:700 34px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.04em;color:#1c1d22;text-decoration:none;padding:6px 10px;border-radius:8px}
a:focus-visible{outline:2px solid #4b63ff}""",
"""<a href="#" data-text="DECRYPTED">DECRYPTED</a>""",
STILL + """
const a = document.querySelector('a'), word = a.dataset.text, CH = '!<>-_/[]{}=+*^?#01';
let raf = 0;
const run = () => { if (still) return; cancelAnimationFrame(raf); const t0 = performance.now();
  const step = (t) => { const done = Math.floor((t - t0) / tv('--tick'));
    a.textContent = [...word].map((c, i) => (i < done ? c : CH[(Math.random() * CH.length) | 0])).join('');
    if (done < word.length) raf = requestAnimationFrame(step); else a.textContent = word; };
  raf = requestAnimationFrame(step); };
a.addEventListener('pointerenter', run); a.addEventListener('focus', run);""")

fx("flip-words", "Flipping word", "Text", "One word in the sentence turns over to the next, and the line makes room.", """
h1{font-size:clamp(26px,5vw,40px);margin:0;font-weight:700}
.w{display:inline-grid;vertical-align:bottom;overflow:hidden;height:1.2em;transition:width .4s cubic-bezier(.2,.8,.2,1);color:var(--word)}
.w span{grid-area:1/1;transform:translateY(100%);opacity:0;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .3s;white-space:nowrap}
.w span.on{transform:none;opacity:1}.w span.out{transform:translateY(-100%);opacity:0}
@media (prefers-reduced-motion:reduce){.w,.w span{transition:none}}""",
"""<h1>Build something <span class="w" aria-live="polite"><span class="on">faster</span><span>calmer</span><span>yours</span><span>that lasts</span></span></h1>""",
"""const w = document.querySelector('.w'), words = [...w.children]; let i = 0;
const size = () => { w.style.width = words[i].offsetWidth + 'px'; }; size();
(function next() { setTimeout(() => { const a = words[i]; i = (i + 1) % words.length; const b = words[i];
  a.classList.replace('on', 'out'); b.classList.remove('out'); b.classList.add('on'); size();
  setTimeout(() => a.classList.remove('out'), 450); next(); }, tv('--every')); })();""")

fx("split-flap", "Split-flap board", "Text", "Station-board letters flip one by one to the next word.", """
.board{display:flex;gap:4px;padding:14px;background:#141519;border-radius:10px;cursor:pointer}
.f{width:34px;height:48px;border-radius:4px;background:linear-gradient(#26282e 50%,#1e2025 50%);color:#f1e6c6;font:700 28px/48px ui-monospace,Menlo,monospace;text-align:center;position:relative}
.f::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:#0b0c0f}
.f.go{animation:flip .09s linear}@keyframes flip{50%{transform:scaleY(.1)}}
p{text-align:center;color:#8a8d96;font-size:13px;margin:10px 0 0}@media (prefers-reduced-motion:reduce){.f.go{animation:none}}""",
"""<div><div class="board" role="button" tabindex="0" aria-label="Next destination"></div><p>Click the board</p></div>""",
"""const board = document.querySelector('.board'), N = 8, AZ = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ', words = ['BOSTON', 'DENVER', 'PORTLAND', 'ATLANTA', 'CHICAGO'];
let wi = 0; const cells = Array.from({ length: N }, () => { const d = document.createElement('div'); d.className = 'f'; d.textContent = ' '; board.append(d); return d; });
const show = (word) => { board.setAttribute('aria-label', word); word = word.padEnd(N);
  cells.forEach((c, i) => { const to = AZ.indexOf(word[i]); let at = AZ.indexOf(c.textContent);
    const tick = () => { if (at === to) return; at = (at + 1) % AZ.length; c.textContent = AZ[at]; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); setTimeout(tick, tv('--flip') + i * 4); };
    setTimeout(tick, i * 60); }); };
const next = () => show(words[(wi = (wi + 1) % words.length)]);
board.addEventListener('click', next); board.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
show(words[0]);""", dark=True)

fx("squiggle", "Hand-drawn wobble", "Text", "On hover, the word wobbles as if it were drawn again by hand, frame after frame.", """
h1{font-size:56px;margin:0;font-weight:800;cursor:default;color:#1c1d22}
h1:hover,h1:focus{filter:url(#wob)}h1:focus{outline:none}""",
"""<svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="wob"><feTurbulence id="tb" type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="1"/><feDisplacementMap id="dm" in="SourceGraphic" scale="6"/></filter></svg><h1 tabindex="0">Sketchy</h1>""",
STILL + """
const tb = document.getElementById('tb'); let s = 1;
if (!still) setInterval(() => { tb.setAttribute('seed', (s = (s % 5) + 1)); document.getElementById('dm').setAttribute('scale', tv('--wobble')); }, 110); // a new seed ten times a second: the boil of a hand-drawn line""")

# ---------- Buttons ----------
fx("jelly", "Jelly button", "Buttons", "Pressed, the button squashes and wobbles back like jelly.", """
.j{padding:16px 32px;border:0;border-radius:16px;background:var(--fill);color:#1c1d22;font-weight:700;cursor:pointer;box-shadow:0 4px 0 #c99a12}
.j:active{transform:translateY(2px);box-shadow:0 2px 0 #c99a12}
.j.go{animation:jelly .6s}
@keyframes jelly{0%{transform:scale(1,1)}25%{transform:scale(var(--squash),calc(2 - var(--squash)))}45%{transform:scale(calc(2.06 - var(--squash)),calc(var(--squash) - .06))}65%{transform:scale(1.06,.95)}82%{transform:scale(.98,1.02)}100%{transform:scale(1,1)}}
@media (prefers-reduced-motion:reduce){.j.go{animation:none}}""",
"""<button class="j" type="button">Squish me</button>""",
"""const j = document.querySelector('.j');
j.addEventListener('click', () => { j.classList.remove('go'); void j.offsetWidth; j.classList.add('go'); });""")

fx("stateful", "Button with states", "Buttons", "Click and the button says what is happening: sending, then sent, then ready again.", """
.s{display:inline-flex;align-items:center;gap:10px;min-width:150px;justify-content:center;padding:14px 22px;border:0;border-radius:10px;background:#1c1d22;color:#fff;font-weight:600;cursor:pointer;transition:background .3s}
.s[data-state="done"]{background:var(--done)}.s:disabled{cursor:default}
.spin{width:16px;height:16px;border-radius:50%;border:2px solid rgb(255 255 255/.35);border-top-color:#fff;animation:r .7s linear infinite;display:none}
.s[data-state="busy"] .spin{display:block}@keyframes r{to{transform:rotate(1turn)}}
@media (prefers-reduced-motion:reduce){.spin{animation-duration:2s}}""",
"""<button class="s" type="button" data-state="idle"><i class="spin" aria-hidden="true"></i><span aria-live="polite">Send invoice</span></button>""",
"""const b = document.querySelector('.s'), label = b.querySelector('span');
const to = (state, text) => { b.dataset.state = state; label.textContent = text; b.disabled = state !== 'idle'; };
b.addEventListener('click', () => { to('busy', 'Sending…'); const w = tv('--wait'); setTimeout(() => to('done', 'Sent ✓'), w); setTimeout(() => to('idle', 'Send invoice'), w + 1800); });""")

fx("moving-border", "Light around the border", "Buttons", "A point of light runs round and round the button's edge.", """
@property --a{syntax:"<angle>";inherits:false;initial-value:0deg}
.m{position:relative;padding:15px 28px;border:0;border-radius:12px;background:#15161b;color:#fff;font-weight:600;cursor:pointer;isolation:isolate}
.m::before{content:"";position:absolute;inset:-2px;border-radius:14px;z-index:-1;background:conic-gradient(from var(--a),transparent 70%,var(--light) 85%,#ff7ab6 92%,transparent);animation:spin var(--lap) linear infinite}
.m::after{content:"";position:absolute;inset:0;border-radius:12px;background:#15161b;z-index:-1}
@keyframes spin{to{--a:360deg}}@media (prefers-reduced-motion:reduce){.m::before{animation:none;background:#3a3d48}}""",
"""<button class="m" type="button">Get early access</button>""", "", dark=True)

fx("hold", "Hold to confirm", "Buttons", "A risky action asks for a long press: it fills while held and only fires when full.", """
.h{position:relative;overflow:hidden;padding:15px 26px;border:1.5px solid var(--danger);border-radius:10px;background:#fff;color:var(--danger);font-weight:700;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}
.h i{position:absolute;inset:0;background:var(--danger);transform-origin:left;transform:scaleX(0)}
.h span{position:relative;mix-blend-mode:difference;color:#fff;filter:invert(1)}
.h.done{background:var(--danger)}.h.done span{filter:none;mix-blend-mode:normal}
p{color:#6b6e78;font-size:13px;text-align:center}""",
"""<div><button class="h" type="button"><i></i><span>Hold to delete project</span></button><p aria-live="polite" id="msg">Press and hold for one second</p></div>""",
"""const h = document.querySelector('.h'), bar = h.querySelector('i'), msg = document.getElementById('msg');
let t0 = 0, raf = 0;
const stop = () => { cancelAnimationFrame(raf); if (!h.classList.contains('done')) bar.style.transform = 'scaleX(0)'; };
const go = (t) => { const k = Math.min(1, (t - t0) / tv('--hold')); bar.style.transform = `scaleX(${k})`;
  if (k < 1) raf = requestAnimationFrame(go); else { h.classList.add('done'); msg.textContent = 'Deleted. Undo within 10 seconds.'; setTimeout(() => { h.classList.remove('done'); bar.style.transform = 'scaleX(0)'; msg.textContent = 'Press and hold for one second'; }, 2500); } };
const start = () => { if (h.classList.contains('done')) return; t0 = performance.now(); raf = requestAnimationFrame(go); };
h.addEventListener('pointerdown', start); h.addEventListener('pointerup', stop); h.addEventListener('pointerleave', stop);
h.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); start(); } });
h.addEventListener('keyup', stop);""")

# ---------- Scroll ----------
SCROLLBODY = "body{display:block;padding:24px 22px 60vh;place-items:initial}"
fx("tracing-beam", "Tracing beam", "Scroll", "A line down the margin fills as you read, with a bright tip at your place.", SCROLLBODY + """
.wrap{position:relative;max-width:420px;margin:0 auto;padding-left:34px}
.rail{position:absolute;left:8px;top:6px;bottom:0;width:2px;background:#e3e0d6;border-radius:2px}
.fill{position:absolute;left:0;top:0;width:100%;height:var(--p,0%);background:linear-gradient(var(--beam),var(--tip));border-radius:2px}
.fill::after{content:"";position:absolute;bottom:-5px;left:-4px;width:10px;height:10px;border-radius:50%;background:var(--tip);box-shadow:0 0 0 4px color-mix(in srgb,var(--tip) 25%,transparent)}
h2{margin:0 0 4px;font-size:18px}p{margin:0 0 28px;color:#555863}""",
"""<div class="wrap"><div class="rail"><div class="fill"></div></div>
<h2>Day 1: the idea</h2><p>Scroll this panel. The beam keeps your place in a long story, so you always know how far there is to go.</p>
<h2>Day 3: the first sketch</h2><p>It is one element and one number: how far the article has scrolled past the middle of the screen.</p>
<h2>Day 9: the prototype</h2><p>Nothing animates on its own. If you stop, it stops, which is what makes it feel attached to you.</p>
<h2>Day 14: launch</h2><p>The tip is a pseudo-element on the fill, so it rides the end of the line for free.</p>
<h2>Day 30: the numbers</h2><p>And that is the end of the story.</p></div>""",
"""const wrap = document.querySelector('.wrap'), fill = wrap.querySelector('.fill');
const set = () => { const r = wrap.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * 0.5 - r.top) / r.height)); fill.style.setProperty('--p', p * 100 + '%'); };
addEventListener('scroll', set, { passive: true }); set();""")

fx("sticky-steps", "Sticky steps", "Scroll", "A picture stays put while the steps scroll past it, and changes with each one.", """body{display:block;padding:0 20px;place-items:initial}
.wrap{display:grid;grid-template-columns:1fr 1fr;gap:20px;max-width:520px;margin:0 auto}
.pic{position:sticky;top:20px;height:180px;margin-top:20px;border-radius:14px;display:grid;place-items:center;font-size:64px;transition:background .4s;background:#cfe3d8}
.steps section{min-height:70vh;display:flex;align-items:center;opacity:var(--off);transition:opacity .3s}
.steps section.on{opacity:1}.steps h2{font-size:18px;margin:0 0 4px}.steps p{margin:0;color:#555863}""",
"""<div class="wrap"><div class="pic" aria-hidden="true">🌱</div><div class="steps">
<section data-bg="#cfe3d8" data-e="🌱"><div><h2>1. Plant it</h2><p>Scroll. The picture on the left stays.</p></div></section>
<section data-bg="#f3e2b8" data-e="🌻"><div><h2>2. Water it</h2><p>Each step swaps it when the step reaches the middle.</p></div></section>
<section data-bg="#f6cfc4" data-e="🍅"><div><h2>3. Pick it</h2><p>One IntersectionObserver does all of it.</p></div></section></div></div>""",
"""const pic = document.querySelector('.pic'), steps = document.querySelectorAll('.steps section');
const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return;
  steps.forEach((s) => s.classList.toggle('on', s === e.target)); pic.style.background = e.target.dataset.bg; pic.textContent = e.target.dataset.e; }), { rootMargin: '-45% 0px -45% 0px' });
steps.forEach((s) => io.observe(s));""")

fx("scroll-lit", "Words lit by scrolling", "Scroll", "A paragraph lights up word by word as it scrolls through the middle of the screen.", """body{display:block;padding:45vh 24px;place-items:initial}
p{max-width:24ch;margin:0 auto;font-size:30px;line-height:1.25;font-weight:700}
p span{color:var(--dim);transition:color .2s}p span.on{color:var(--lit)}""",
"""<p id="lit">We fix the small things nobody else will, so the big things work the first time you try them.</p>""",
"""const p = document.getElementById('lit');
p.innerHTML = p.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' ');
const words = [...p.children];
const set = () => { const r = p.getBoundingClientRect(), k = (innerHeight * 0.65 - r.top) / r.height; words.forEach((w, i) => w.classList.toggle('on', i / words.length < k)); };
addEventListener('scroll', set, { passive: true }); set();""")

fx("kinetic-rows", "Rows that race the scroll", "Scroll", "Two lines of type slide in opposite ways, faster the faster you scroll.", """html{overflow-x:clip}body{display:block;height:400vh;overflow-x:hidden;place-items:initial}
.rows{position:sticky;top:calc(50vh - 62px)}
.row{white-space:nowrap;font-size:56px;font-weight:800;line-height:1.1;will-change:transform}
.row:nth-child(2){color:transparent;-webkit-text-stroke:1.5px #1c1d22}""",
"""<div class="rows"><div class="row">Records · Gigs · Coffee · Records · Gigs · Coffee · Records · Gigs · Coffee ·</div><div class="row">Open late · Open late · Open late · Open late · Open late · Open late ·</div></div><p style="position:fixed;bottom:12px;width:100%;text-align:center;color:#8a8d96;font-size:13px;margin:0">Scroll here: the faster you go, the faster they run</p>""",
STILL + """
const rows = document.querySelectorAll('.row'); let x = 0, v = 0, last = scrollY;
(function tick() { const d = scrollY - last; last = scrollY; v += (d - v) * 0.15; x += tv('--drift') + Math.abs(v) * tv('--speed');
  const w = rows[0].scrollWidth / 3;
  if (!still) { rows[0].style.transform = `translateX(${-(x % w)}px)`; rows[1].style.transform = `translateX(${(x % w) - w}px)`; }
  requestAnimationFrame(tick); })();""")

# ---------- Backgrounds ----------
fx("ripple-grid", "Ripple grid", "Backgrounds", "Click any square and a ripple runs out from it across the grid.", """
.g{display:grid;grid-template-columns:repeat(12,22px);gap:3px;cursor:pointer}
.g i{aspect-ratio:1;border-radius:4px;background:#e3e0d6;transition:background .5s}
.g i.on{background:var(--on);transition:background .05s}""",
"""<div class="g" role="img" aria-label="A grid of squares; click to send a ripple"></div>""",
STILL + """
const g = document.querySelector('.g'), C = 12, R = 9, cells = [];
for (let i = 0; i < C * R; i++) { const c = document.createElement('i'); g.append(c); cells.push(c); }
g.addEventListener('click', (e) => { const k = cells.indexOf(e.target); if (k < 0) return; const x0 = k % C, y0 = (k / C) | 0;
  cells.forEach((c, i) => { const d = Math.hypot((i % C) - x0, ((i / C) | 0) - y0);
    setTimeout(() => { c.classList.add('on'); setTimeout(() => c.classList.remove('on'), 120); }, still ? 0 : d * tv('--wave')); }); });""")

fx("aurora", "Aurora", "Backgrounds", "Soft color drifts behind a headline, with a little film grain on top.", """
.a{position:relative;width:min(420px,90vw);aspect-ratio:16/10;border-radius:16px;overflow:hidden;background:#0d0f1a;display:grid;place-items:center;color:#fff}
.a b{position:absolute;width:60%;aspect-ratio:1;border-radius:50%;filter:blur(40px);opacity:.75;mix-blend-mode:screen;animation:drift var(--drift) ease-in-out infinite alternate}
.a b:nth-child(1){background:var(--a1);left:-10%;top:-20%}.a b:nth-child(2){background:var(--a2);right:-15%;top:10%;animation-duration:calc(var(--drift) * 1.2)}.a b:nth-child(3){background:#2fd6b5;left:20%;bottom:-40%;animation-duration:calc(var(--drift) * 1.45)}
@keyframes drift{to{transform:translate(18%,12%) scale(1.2)}}
.a::after{content:"";position:absolute;inset:0;opacity:.18;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E")}
.a h2{position:relative;z-index:1;margin:0;font-size:30px}@media (prefers-reduced-motion:reduce){.a b{animation:none}}""",
"""<div class="a"><b></b><b></b><b></b><h2>Night shift</h2></div>""", "", dark=True)

fx("dot-field", "Dot field", "Backgrounds", "A field of dots parts around the pointer and drifts back when it leaves.", """
canvas{width:min(420px,90vw);aspect-ratio:16/10;border-radius:16px;background:#111216;touch-action:none}""",
"""<canvas aria-label="A field of dots that moves away from the pointer" role="img"></canvas>""",
STILL + """
const cv = document.querySelector('canvas'), x = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
let W, H, dots = [], px = -1e4, py = -1e4;
const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); dots = [];
  const G = tv('--gap'); for (let y = 12; y < H; y += G) for (let X = 12; X < W; X += G) dots.push({ hx: X, hy: y, x: X, y, vx: 0, vy: 0 }); };
size(); addEventListener('resize', size);
cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
cv.addEventListener('pointerleave', () => { px = py = -1e4; });
(function tick() { x.clearRect(0, 0, W, H);
  for (const d of dots) { const dx = d.x - px, dy = d.y - py, r = Math.hypot(dx, dy), P = tv('--push'), push = r < P && !still ? (P - r) / P : 0;
    d.vx += (d.hx - d.x) * 0.08 + (dx / (r || 1)) * push * 3; d.vy += (d.hy - d.y) * 0.08 + (dy / (r || 1)) * push * 3; d.vx *= 0.78; d.vy *= 0.78; d.x += d.vx; d.y += d.vy;
    const lit = Math.min(1, Math.hypot(d.x - d.hx, d.y - d.hy) / 14); x.fillStyle = `rgb(${120 + lit * 135},${130 + lit * 20},${255 - lit * 60})`;
    x.beginPath(); x.arc(d.x, d.y, 1.6 + lit, 0, 7); x.fill(); }
  requestAnimationFrame(tick); })();""", dark=True)

# ---------- Details (small decisions) ----------
fx("sliding-tabs", "Tabs with a sliding pill", "Details", "One pill slides under the tab you pick, so you see where you came from.", """
.tabs{position:relative;display:inline-flex;padding:4px;border-radius:12px;background:#ebe8df}
.tabs button{position:relative;z-index:1;border:0;background:none;padding:9px 16px;border-radius:9px;cursor:pointer;font-weight:600;color:#6b6e78}
.tabs button[aria-selected="true"]{color:#1c1d22}
.pill{position:absolute;top:4px;bottom:4px;border-radius:9px;background:#fff;box-shadow:0 1px 3px rgb(0 0 0/.12);transition:left var(--slide) cubic-bezier(.2,.8,.2,1),width var(--slide) cubic-bezier(.2,.8,.2,1)}
@media (prefers-reduced-motion:reduce){.pill{transition:none}}""",
"""<div class="tabs" role="tablist"><span class="pill" aria-hidden="true"></span><button role="tab" aria-selected="true">Overview</button><button role="tab" aria-selected="false">Pricing</button><button role="tab" aria-selected="false">Changelog</button></div>""",
"""const tabs = document.querySelector('.tabs'), pill = tabs.querySelector('.pill'), bs = [...tabs.querySelectorAll('button')];
const go = (b) => { bs.forEach((x) => x.setAttribute('aria-selected', x === b)); pill.style.left = b.offsetLeft + 'px'; pill.style.width = b.offsetWidth + 'px'; };
bs.forEach((b, i) => { b.addEventListener('click', () => go(b)); b.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = bs[(i + d + bs.length) % bs.length]; n.focus(); go(n); } }); });
go(bs[0]);""")

fx("copy", "Copy that says so", "Details", "The copy button turns into a tick and says Copied, then turns back.", """
.box{display:flex;align-items:center;gap:10px;padding:10px 10px 10px 16px;border-radius:10px;background:#1c1d22;color:#e8e9ee;font:14px ui-monospace,Menlo,monospace}
.c{position:relative;width:34px;height:34px;border:0;border-radius:8px;background:#2c2e35;color:#fff;cursor:pointer;display:grid;place-items:center}
.c svg{grid-area:1/1;width:16px;height:16px;transition:opacity .2s,transform .2s}.c .ok{opacity:0;transform:scale(.5)}
.c.done .ok{opacity:1;transform:none}.c.done .copy{opacity:0;transform:scale(.5)}
.tip{position:absolute;bottom:calc(100% + 8px);left:50%;translate:-50% 0;padding:4px 8px;border-radius:6px;background:var(--ok);color:#fff;font:12px system-ui;opacity:0;transition:opacity .2s;pointer-events:none}
.c.done .tip{opacity:1}""",
"""<div class="box"><code>npm i linework</code><button class="c" type="button" aria-label="Copy the command"><svg class="copy" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="5" width="9" height="9" rx="2"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5"/></svg><svg class="ok" viewBox="0 0 16 16" fill="none" stroke="#7be0a6" stroke-width="2"><path d="M3 8.5l3 3 7-7"/></svg><span class="tip" role="status">Copied</span></button></div>""",
"""const c = document.querySelector('.c');
c.addEventListener('click', async () => { try { await navigator.clipboard.writeText('npm i linework'); } catch {}
  c.classList.add('done'); clearTimeout(c._t); c._t = setTimeout(() => c.classList.remove('done'), 1600); });""")

fx("floating-label", "Label that moves out of the way", "Details", "The label sits in the field, then rises to the edge when you type, so it never disappears.", """
.f{position:relative;width:min(320px,86vw)}
.f input{width:100%;padding:22px 14px 8px;border:1.5px solid #d6d3c8;border-radius:10px;background:#fff;font:inherit;outline:none;transition:border-color .2s}
.f label{position:absolute;left:15px;top:15px;color:#7b7e88;pointer-events:none;transition:transform .2s,font-size .2s,color .2s;transform-origin:left}
.f input:focus{border-color:var(--focus)}.f input:focus+label,.f input:not(:placeholder-shown)+label{transform:translateY(-9px) scale(.78);color:var(--focus)}
.f small{display:block;margin-top:6px;color:#7b7e88;font-size:13px}.f input:not(:placeholder-shown):invalid{border-color:#c8362c}
.f input:not(:placeholder-shown):invalid~small{color:#c8362c}""",
"""<div class="f"><input id="e" type="email" placeholder=" " autocomplete="email"><label for="e">Work email</label><small>We send one email a month. No more.</small></div>""")

fx("shortcut-hints", "Hold for shortcuts", "Details", "Hold Alt (or press and hold a button) and every button shows its keyboard shortcut.", """
.bar{display:flex;gap:8px;padding:8px;border-radius:12px;background:#fff;border:1px solid #e3e0d6}
.bar button{position:relative;border:0;background:#f1efe8;border-radius:8px;padding:9px 14px;cursor:pointer;font-weight:600}
.bar kbd{position:absolute;top:-10px;right:-6px;padding:1px 6px;border-radius:5px;background:#1c1d22;color:#fff;font:600 11px ui-monospace,Menlo,monospace;opacity:0;transform:translateY(4px);transition:opacity .15s,transform .15s}
.show kbd{opacity:1;transform:none}p{color:#6b6e78;font-size:13px;text-align:center}""",
"""<div><div class="bar"><button type="button">Bold<kbd>⌥B</kbd></button><button type="button">Link<kbd>⌥K</kbd></button><button type="button">Quote<kbd>⌥Q</kbd></button></div><p id="m" aria-live="polite">Hold Alt, or press and hold a button</p></div>""",
"""const bar = document.querySelector('.bar'), m = document.getElementById('m'); let t;
const show = (on) => bar.classList.toggle('show', on);
addEventListener('keydown', (e) => { if (e.key === 'Alt') show(true); const b = { b: 0, k: 1, q: 2 }[e.code.replace('Key', '').toLowerCase()];
  if (e.altKey && b !== undefined) { e.preventDefault(); m.textContent = bar.children[b].firstChild.textContent + ' applied'; } });
addEventListener('keyup', (e) => { if (e.key === 'Alt') show(false); });
addEventListener('blur', () => show(false));
bar.addEventListener('pointerdown', () => { t = setTimeout(() => show(true), tv('--press')); });
addEventListener('pointerup', () => { clearTimeout(t); show(false); });""")


# ---------- v0.11: ideas from bencho.dev, transitions.dev, boardui.com and obsidianui.dev, written from scratch ----------
fx("elastic-slider", "Rubber slider", "Pointer", "Drag past either end and the slider stretches like rubber, then snaps back.", """
.track{width:min(300px,80vw);height:46px;border-radius:999px;background:#e4e2db;position:relative;overflow:hidden;touch-action:none;cursor:grab;outline-offset:4px}
.track:active{cursor:grabbing}.fill{position:absolute;inset:0 auto 0 0;background:#1c1d22;border-radius:999px}
.track span{position:absolute;inset:0;display:flex;justify-content:space-between;align-items:center;padding:0 18px;font-weight:600;font-size:14px;pointer-events:none}
.track span i{font-style:normal;color:#fff;mix-blend-mode:difference}""",
"""<div class="track" role="slider" tabindex="0" aria-label="Volume" aria-valuemin="0" aria-valuemax="100"><div class="fill"></div><span><i>Volume</i><i id="v"></i></span></div>""",
"""const t = document.querySelector('.track'), f = t.querySelector('.fill'), out = document.getElementById('v'); let v = 0.64, drag = false;
const draw = () => { f.style.width = v * 100 + '%'; out.textContent = Math.round(v * 100) + '%'; t.setAttribute('aria-valuenow', Math.round(v * 100)); };
const at = (e) => { const r = t.getBoundingClientRect(), raw = (e.clientX - r.left) / r.width; v = Math.min(1, Math.max(0, raw));
  const over = raw < 0 ? raw : raw > 1 ? raw - 1 : 0, k = tv('--stretch') * (1 - 1 / (1 + Math.abs(over) * 8)); // resistance grows the further you pull
  t.style.transformOrigin = over < 0 ? 'right' : 'left'; t.style.transform = `scale(${1 + k},${1 - k * 0.5})`; draw(); };
t.addEventListener('pointerdown', (e) => { drag = true; t.setPointerCapture(e.pointerId); t.style.transition = 'none'; at(e); });
t.addEventListener('pointermove', (e) => drag && at(e));
const up = () => { if (!drag) return; drag = false; t.style.transition = `transform .6s cubic-bezier(.25,${1 + tv('--bounce') * 1.5},.4,1)`; t.style.transform = ''; };
t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
t.addEventListener('keydown', (e) => { const d = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key]; if (d) { e.preventDefault(); v = Math.min(1, Math.max(0, v + d)); draw(); } });
draw();""")

fx("avatar-lift", "Avatars that lean up", "Pointer", "Faces in a row rise toward the pointer, the nearest most, and settle with a bounce.", """
.row{display:flex;padding:30px 20px 14px}.a{width:52px;height:52px;margin-left:-10px;border-radius:50%;border:3px solid #f6f5f1;display:grid;place-items:center;font-weight:700;color:#fff;font-size:15px;transition:transform .5s cubic-bezier(.3,1.8,.5,1)}
.row.on .a{transition:transform .12s ease-out}p{margin:0;text-align:center;color:#6b6e78;font-size:13px}""",
"""<div><div class="row" aria-label="Seven people on this project"><span class="a" style="background:#d9534f">AM</span><span class="a" style="background:#e8913a">JR</span><span class="a" style="background:#c9a227">LS</span><span class="a" style="background:#4f9d69">TK</span><span class="a" style="background:#3f7fbf">DW</span><span class="a" style="background:#7a5cc2">EB</span><span class="a" style="background:#c2508a">NP</span></div><p>Move along the row</p></div>""",
"""const row = document.querySelector('.row'), faces = [...row.children];
row.addEventListener('pointermove', (e) => { row.classList.add('on'); const reach = tv('--reach'), lift = tv('--lift');
  faces.forEach((f) => { const r = f.getBoundingClientRect(), k = Math.max(0, 1 - Math.abs(r.left + r.width / 2 - e.clientX) / reach);
    f.style.transform = `translateY(${-lift * k}px) scale(${1 + 0.15 * k})`; }); });
row.addEventListener('pointerleave', () => { row.classList.remove('on'); faces.forEach((f) => (f.style.transform = '')); });""")

fx("drag-marquee", "Marquee you can throw", "Pointer", "A row of names drifts along on its own; grab it and fling it either way, and it slows back to its drift.", """
body{overflow:hidden}.belt{width:100vw;overflow:hidden;cursor:grab;touch-action:pan-y;user-select:none;padding:20px 0}.belt:active{cursor:grabbing}
.strip{display:flex;gap:12px;width:max-content}.strip span{padding:12px 20px;border-radius:999px;background:#fff;border:1px solid #e2dfd6;font-weight:600;white-space:nowrap}
p{text-align:center;color:#6b6e78;font-size:13px;margin:0}""",
"""<div><div class="belt" aria-label="Cities we ship to"><div class="strip"></div></div><p>Grab the row and throw it</p></div>""",
STILL + """
const belt = document.querySelector('.belt'), strip = belt.querySelector('.strip'), names = ['Seattle', 'Austin', 'Miami', 'Denver', 'Boston', 'Phoenix', 'Chicago', 'Portland', 'Atlanta', 'San Diego'];
strip.innerHTML = [...names, ...names].map((n, i) => `<span${i >= names.length ? ' aria-hidden="true"' : ''}>${n}</span>`).join('');
let x = 0, vel = 0, drag = false, last = 0;
belt.addEventListener('pointerdown', (e) => { drag = true; last = e.clientX; vel = 0; belt.setPointerCapture(e.pointerId); });
belt.addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientX - last; last = e.clientX; x += d; vel = d; });
const up = () => (drag = false); belt.addEventListener('pointerup', up); belt.addEventListener('pointercancel', up);
(function step() { const rest = still ? 0 : -tv('--speed'), half = strip.scrollWidth / 2;
  if (!drag) { vel += (rest - vel) * 0.04; x += vel; } // the throw decays back to the drift
  x = ((x % half) - half) % half; strip.style.transform = `translateX(${x}px)`; requestAnimationFrame(step); })();""")

fx("hover-image", "List with a picture that follows", "Pointer", "Point at a row and its picture appears beside the pointer, trailing it and leaning into the move.", """
ul{list-style:none;margin:0;padding:0;width:min(420px,88vw)}li a{display:flex;justify-content:space-between;padding:16px 4px;border-bottom:1px solid #dedbd2;color:inherit;text-decoration:none;font-size:20px;font-weight:600}
li a span{color:#8a8d96;font-weight:400;font-size:14px;align-self:center}li a:hover,li a:focus-visible{color:#5a4bd6}
.pic{position:fixed;left:0;top:0;width:170px;height:120px;border-radius:12px;pointer-events:none;opacity:0;scale:.85;transition:opacity .2s,scale .25s;display:grid;place-items:end start;padding:10px;color:#fff;font:600 12px ui-monospace,Menlo,monospace;box-shadow:0 18px 40px -18px rgba(0,0,0,.45)}
.pic.on{opacity:1;scale:1}@media (hover:none){.pic{display:none}}""",
"""<ul><li><a href="#" data-c="linear-gradient(135deg,#ff8a5b,#c8362c)">Desert lodge<span>Arizona</span></a></li><li><a href="#" data-c="linear-gradient(135deg,#5fb2ff,#2b4fbf)">Harbor house<span>Maine</span></a></li><li><a href="#" data-c="linear-gradient(135deg,#7fd38a,#2f7a4b)">Forest cabin<span>Oregon</span></a></li><li><a href="#" data-c="linear-gradient(135deg,#ffd45e,#d18a12)">Prairie barn<span>Kansas</span></a></li></ul><div class="pic" aria-hidden="true"></div>""",
"""const pic = document.querySelector('.pic'); let px = 0, py = 0, x = 0, y = 0, on = false;
document.querySelectorAll('li a').forEach((a) => { a.addEventListener('pointerenter', () => { pic.style.background = a.dataset.c; pic.textContent = a.firstChild.textContent; pic.classList.add('on'); on = true; });
  a.addEventListener('pointerleave', () => { pic.classList.remove('on'); on = false; }); a.addEventListener('click', (e) => e.preventDefault()); });
addEventListener('pointermove', (e) => { px = e.clientX + 24; py = e.clientY - 60; if (!on) { x = px; y = py; } });
(function step() { const k = tv('--lag'), dx = (px - x) * k; x += dx; y += (py - y) * k;
  const lean = Math.max(-1, Math.min(1, dx / 20)) * tv('--turn'); pic.style.transform = `translate(${x}px,${y}px) rotate(${lean}deg)`; requestAnimationFrame(step); })();""")

fx("rolling-counter", "Rolling counter", "Text", "Each digit rolls on its own drum to the new number, and overshoots a little as it lands.", """
.num{display:flex;font:700 56px/1 ui-sans-serif,system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.d{height:1em;overflow:hidden}.s{display:flex;flex-direction:column;transition:transform var(--roll) cubic-bezier(.2,1.3,.4,1)}
button{margin-top:18px;padding:10px 18px;border-radius:999px;border:1px solid #d6d3ca;background:#fff;cursor:pointer;font-weight:600}
.wrap{display:grid;justify-items:center}small{color:#6b6e78;font-size:13px;margin-bottom:6px}@media (prefers-reduced-motion:reduce){.s{transition:none}}""",
"""<div class="wrap"><small>Revenue today</small><div class="num" role="img"></div><button type="button">New total</button></div>""",
"""const box = document.querySelector('.num'), shape = '$00,000'; const drums = [];
for (const ch of shape) { if (ch !== '0') { const s = document.createElement('span'); s.textContent = ch; box.append(s); continue; }
  const d = document.createElement('span'), s = document.createElement('span'); d.className = 'd'; s.className = 's'; s.innerHTML = [...'0123456789'].map((n) => `<span>${n}</span>`).join(''); d.append(s); box.append(d); drums.push(s); }
const set = (n) => { const ds = String(n).padStart(5, '0'); box.setAttribute('aria-label', '$' + n.toLocaleString('en-US'));
  drums.forEach((s, i) => { s.style.transitionDelay = i * 45 + 'ms'; s.style.transform = `translateY(${-ds[i]}em)`; }); };
document.querySelector('button').addEventListener('click', () => set(10000 + Math.floor(Math.random() * 89999)));
set(12840);""")

fx("shimmer", "Shimmering text", "Text", "A bright band sweeps across the words while something is still working.", """
.s{font-size:22px;font-weight:600;background:linear-gradient(100deg,#9a9da6 0 40%,var(--shine) 50%,#9a9da6 60% 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sweep var(--sweep) linear infinite}
.s.done{animation:none;background:none;color:#2f8f5b}@keyframes sweep{from{background-position:100% 0}to{background-position:0 0}}
button{display:block;margin:16px auto 0;padding:9px 16px;border-radius:999px;border:1px solid #d6d3ca;background:#fff;cursor:pointer}
@media (prefers-reduced-motion:reduce){.s{animation:none;color:#6b6e78;background:none}}""",
"""<div><p class="s" aria-live="polite">Reading your files…</p><button type="button">Finish</button></div>""",
"""const s = document.querySelector('.s'), b = document.querySelector('button');
b.addEventListener('click', () => { const done = s.classList.toggle('done'); s.textContent = done ? 'Read 14 files' : 'Reading your files…'; b.textContent = done ? 'Again' : 'Finish'; });""")

fx("dust", "Delete into dust", "Buttons", "Delete a card and it crumbles from left to right into dust that drifts away; Undo brings it back.", """
.card{width:min(320px,84vw);padding:20px;border-radius:14px;background:#fff;border:1px solid #e2dfd6;box-shadow:0 10px 30px -20px rgba(0,0,0,.4)}
.card h2{margin:0 0 4px;font-size:18px}.card p{margin:0 0 14px;color:#6b6e78;font-size:14px}
button{padding:9px 16px;border-radius:999px;border:0;background:#c8362c;color:#fff;font-weight:600;cursor:pointer}.undo{background:#1c1d22;display:none;margin:0 auto}
.g{position:fixed;width:3px;height:3px;border-radius:1px;pointer-events:none}.wrap{display:grid;justify-items:center;gap:12px}""",
"""<div class="wrap"><div class="card"><h2>Draft: Q3 plan</h2><p>Edited 2 hours ago</p><button type="button" class="del">Delete</button></div><button type="button" class="undo">Undo</button><p id="m" class="sr" aria-live="polite" style="position:absolute;left:-9999px"></p></div>""",
STILL + """
const card = document.querySelector('.card'), undo = document.querySelector('.undo'), m = document.getElementById('m'), ink = ['#1c1d22', '#c9c6bc', '#e2dfd6', '#c8362c'];
const grain = (x, y) => { const g = document.createElement('i'); g.className = 'g'; g.style.left = x + 'px'; g.style.top = y + 'px'; g.style.background = ink[Math.floor(Math.random() * 4)]; document.body.append(g);
  const d = tv('--drift'); g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(20 + Math.random() * 70) * d}px,${(-10 - Math.random() * 60) * d}px) rotate(${Math.random() * 180}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 600, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => g.remove(); };
document.querySelector('.del').addEventListener('click', () => { const r = card.getBoundingClientRect(), T = still ? 1 : tv('--dust'), t0 = performance.now();
  (function step(now) { const p = Math.min(1, (now - t0) / T) * 100; card.style.maskImage = card.style.webkitMaskImage = `linear-gradient(90deg,transparent ${p}%,#000 ${p + 6}%)`;
    if (!still) for (let k = 0; k < 7; k++) grain(r.left + (r.width * p) / 100 + Math.random() * 8, r.top + Math.random() * r.height);
    if (p < 100) requestAnimationFrame(step); else { card.style.visibility = 'hidden'; undo.style.display = 'block'; undo.focus(); m.textContent = 'Draft deleted'; } })(t0); });
undo.addEventListener('click', () => { card.style.maskImage = card.style.webkitMaskImage = ''; card.style.visibility = ''; undo.style.display = ''; m.textContent = 'Draft restored'; card.querySelector('.del').focus(); });""")

fx("menu-morph", "Button that becomes its menu", "Buttons", "The button grows into the menu it opens, so the menu clearly comes from it.", """
.m{position:relative;width:132px;height:44px;border-radius:22px;background:#1c1d22;color:#fff;overflow:hidden;transition:width var(--morph) cubic-bezier(.3,1.15,.4,1),height var(--morph) cubic-bezier(.3,1.15,.4,1),border-radius var(--morph)}
.m.open{width:220px;height:212px;border-radius:14px}.t{width:132px;height:44px;border:0;background:none;color:inherit;font-weight:600;cursor:pointer;text-align:left;padding:0 20px}
.t::after{content:"";display:inline-block;width:6px;height:6px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-3px) rotate(45deg);margin-left:10px;transition:transform .2s}.open .t::after{transform:translateY(1px) rotate(-135deg)}
ul{list-style:none;margin:0;padding:0 8px 8px}li button{width:100%;padding:10px 12px;border:0;border-radius:8px;background:none;color:#e9eaee;text-align:left;cursor:pointer;opacity:0;transform:translateY(-6px);transition:opacity .2s,transform .2s}
.open li button{opacity:1;transform:none}.open li:nth-child(2) button{transition-delay:.04s}.open li:nth-child(3) button{transition-delay:.08s}.open li:nth-child(4) button{transition-delay:.12s}
li button:hover,li button:focus-visible{background:#2d2f36}.box{height:220px}""",
"""<div class="box"><div class="m"><button type="button" class="t" aria-expanded="false" aria-controls="menu">Options</button><ul id="menu" hidden><li><button type="button">Rename</button></li><li><button type="button">Duplicate</button></li><li><button type="button">Move to…</button></li><li><button type="button">Archive</button></li></ul></div></div>""",
"""const m = document.querySelector('.m'), t = m.querySelector('.t'), menu = m.querySelector('ul');
const open = (on) => { m.classList.toggle('open', on); t.setAttribute('aria-expanded', on); if (on) { menu.hidden = false; menu.querySelector('button').focus(); } else setTimeout(() => { if (!m.classList.contains('open')) menu.hidden = true; }, 300); };
t.addEventListener('click', () => open(!m.classList.contains('open')));
menu.addEventListener('click', (e) => { if (e.target.closest('button')) { t.firstChild.textContent = e.target.textContent; open(false); t.focus(); } });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.classList.contains('open')) { open(false); t.focus(); } });
addEventListener('pointerdown', (e) => { if (!m.contains(e.target)) open(false); });""")

fx("flip-sort", "Rows that glide when sorted", "Details", "Sort the list and each row slides to its new place instead of jumping there.", """
.w{width:min(360px,88vw)}.bar{display:flex;gap:6px;margin-bottom:10px}.bar button{padding:7px 12px;border-radius:999px;border:1px solid #d6d3ca;background:#fff;cursor:pointer;font-size:13px}
.bar button[aria-pressed=true]{background:#1c1d22;color:#fff;border-color:#1c1d22}ol{list-style:none;margin:0;padding:0}
li{display:flex;justify-content:space-between;padding:8px 14px;margin-bottom:5px;background:#fff;border:1px solid #e2dfd6;border-radius:10px;font-weight:600}li span{color:#6b6e78;font-weight:400;font-variant-numeric:tabular-nums}""",
"""<div class="w"><div class="bar" role="group" aria-label="Sort by"><button type="button" data-k="pop" aria-pressed="true">Largest</button><button type="button" data-k="name" aria-pressed="false">A to Z</button><button type="button" data-k="small" aria-pressed="false">Smallest</button></div><ol aria-live="polite"><li data-p="8804190">New York<span>8,804,190</span></li><li data-p="3898747">Los Angeles<span>3,898,747</span></li><li data-p="2746388">Chicago<span>2,746,388</span></li><li data-p="2304580">Houston<span>2,304,580</span></li><li data-p="1608139">Phoenix<span>1,608,139</span></li></ol></div>""",
STILL + """
const ol = document.querySelector('ol'), btns = document.querySelectorAll('.bar button');
const by = { pop: (a, b) => b.dataset.p - a.dataset.p, small: (a, b) => a.dataset.p - b.dataset.p, name: (a, b) => a.firstChild.textContent.localeCompare(b.firstChild.textContent) };
btns.forEach((b) => b.addEventListener('click', () => { btns.forEach((x) => x.setAttribute('aria-pressed', x === b));
  const rows = [...ol.children], first = new Map(rows.map((r) => [r, r.getBoundingClientRect().top])); // First
  rows.sort(by[b.dataset.k]).forEach((r) => ol.append(r)); // Last
  if (still) return; rows.forEach((r) => { const d = first.get(r) - r.getBoundingClientRect().top; if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: tv('--glide') * 1000, easing: 'cubic-bezier(.3,1.2,.4,1)' }); }); })); // Invert, Play""")

fx("shake", "Field that shakes no", "Details", "A wrong code shakes the field side to side, like a head saying no, and says what went wrong.", """
form{display:grid;gap:8px;width:min(280px,84vw)}label{font-weight:600;font-size:14px}input{padding:12px 14px;border-radius:10px;border:1.5px solid #d6d3ca;font:600 20px ui-monospace,Menlo,monospace;letter-spacing:.3em;background:#fff}
input.no{border-color:var(--no);animation:no .42s cubic-bezier(.36,.07,.19,.97)}input.ok{border-color:#2f8f5b}
@keyframes no{20%,60%{transform:translateX(calc(var(--shake)*-1))}40%,80%{transform:translateX(var(--shake))}}
#m{margin:0;font-size:13px;color:#6b6e78;min-height:1.4em}#m.no{color:var(--no)}#m.ok{color:#2f8f5b}button{padding:10px;border-radius:10px;border:0;background:#1c1d22;color:#fff;font-weight:600;cursor:pointer}
@media (prefers-reduced-motion:reduce){input.no{animation:none}}""",
"""<form novalidate><label for="c">Enter the 4-digit code</label><input id="c" inputmode="numeric" maxlength="4" autocomplete="one-time-code" aria-describedby="m"><p id="m" aria-live="polite">Hint: it's 2468</p><button>Check</button></form>""",
"""const f = document.querySelector('form'), i = f.querySelector('input'), m = document.getElementById('m');
f.addEventListener('submit', (e) => { e.preventDefault(); const ok = i.value === '2468'; i.classList.remove('no', 'ok'); void i.offsetWidth; i.classList.add(ok ? 'ok' : 'no'); i.setAttribute('aria-invalid', !ok);
  m.className = ok ? 'ok' : 'no'; m.textContent = ok ? 'Code accepted' : i.value.length < 4 ? 'The code has 4 digits' : "That code didn't match. Try again."; if (!ok) i.select(); });""")

fx("rings", "Rings that fill", "Details", "Three progress rings fill to the day's numbers; point at one and the others fade so you can read it.", """
.w{display:grid;justify-items:center;gap:10px}.dial{position:relative;width:180px;height:180px}svg{width:180px;height:180px;transform:rotate(-90deg)}circle{fill:none;stroke-width:16;stroke-linecap:round}
.bg{stroke:#e6e4dd}.r{transition:stroke-dashoffset var(--fill) cubic-bezier(.3,1.1,.4,1),opacity .2s;cursor:pointer}svg:hover .r:not(:hover){opacity:.25}
.lbl{position:absolute;inset:0;display:grid;place-content:center;text-align:center;pointer-events:none}.lbl b{display:block;font-size:26px}.lbl span{font-size:12px;color:#6b6e78}
button{padding:8px 16px;border-radius:999px;border:1px solid #d6d3ca;background:#fff;cursor:pointer}@media (prefers-reduced-motion:reduce){.r{transition:none}}""",
"""<div class="w"><div class="dial"><svg viewBox="0 0 200 200" role="img" aria-label="Today's rings"><circle class="bg" cx="100" cy="100" r="84"/><circle class="bg" cx="100" cy="100" r="64"/><circle class="bg" cx="100" cy="100" r="44"/><circle class="r" cx="100" cy="100" r="84" stroke="#e5484d" data-n="Move"/><circle class="r" cx="100" cy="100" r="64" stroke="#8ccf3f" data-n="Exercise"/><circle class="r" cx="100" cy="100" r="44" stroke="#33b5e5" data-n="Stand"/></svg><div class="lbl" aria-live="polite"><b id="v">72%</b><span id="n">Move</span></div></div><button type="button">Next day</button></div>""",
"""const rings = [...document.querySelectorAll('.r')], v = document.getElementById('v'), n = document.getElementById('n'); let vals = [0.72, 0.45, 0.9];
const draw = () => { rings.forEach((r, i) => { const c = 2 * Math.PI * r.r.baseVal.value; r.style.strokeDasharray = c; r.style.strokeDashoffset = c * (1 - vals[i]); }); show(0); };
const show = (i) => { v.textContent = Math.round(vals[i] * 100) + '%'; n.textContent = rings[i].dataset.n; };
rings.forEach((r, i) => { r.style.strokeDasharray = r.style.strokeDashoffset = 2 * Math.PI * r.r.baseVal.value; r.addEventListener('pointerenter', () => show(i)); });
document.querySelector('button').addEventListener('click', () => { vals = vals.map(() => 0.15 + Math.random() * 0.85); draw(); });
requestAnimationFrame(() => requestAnimationFrame(draw));""")

# ---------- v0.12: AI chat, data and more, written from scratch ----------
CHIP = "button{padding:9px 16px;border-radius:999px;border:1px solid #d6d3ca;background:#fff;font-weight:600;font-size:14px;cursor:pointer}"

fx("magnet-letters", "Letters that shy away", "Text", "Each letter slides and turns away from the pointer, and drifts home when it leaves.", """
h1{margin:0;font-size:clamp(36px,13vw,60px);letter-spacing:-.03em;white-space:nowrap;cursor:default;padding:40px 16px;touch-action:none}
h1 span{display:inline-block;transition:transform .7s cubic-bezier(.2,1.6,.4,1)}h1.on span{transition:transform .12s ease-out}""",
"""<h1>Stand back</h1>""",
STILL + """
const h = document.querySelector('h1'); h.setAttribute('aria-label', 'Stand back'); h.innerHTML = [...'Stand back'].map((c) => `<span aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
const ls = [...h.children]; let home = [];
const measure = () => { ls.forEach((l) => (l.style.transform = '')); home = ls.map((l) => [l.offsetLeft + l.offsetWidth / 2, l.offsetTop + l.offsetHeight / 2]); };
h.style.position = 'relative'; addEventListener('resize', measure); measure();
h.addEventListener('pointermove', (e) => { if (still) return; h.classList.add('on'); const r = h.getBoundingClientRect(), reach = tv('--reach'), push = tv('--push');
  ls.forEach((l, i) => { const dx = home[i][0] - (e.clientX - r.left), dy = home[i][1] - (e.clientY - r.top), d = Math.hypot(dx, dy) || 1, k = Math.max(0, 1 - d / reach) ** 1.5;
    l.style.transform = k ? `translate(${(dx / d) * push * k}px,${(dy / d) * push * k}px) rotate(${(dx / d) * 24 * k}deg)` : ''; }); });
const home_ = () => { h.classList.remove('on'); ls.forEach((l) => (l.style.transform = '')); };
h.addEventListener('pointerleave', home_); h.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && home_());""")

fx("plus-fan", "Plus that splits into drops", "Buttons", "The plus button pulls apart like a drop of liquid into three choices.", """
.f{position:relative;width:230px;height:200px}.goo{position:absolute;inset:0;filter:url(#goo)}
.goo i,.f button{position:absolute;left:87px;bottom:14px;width:56px;height:56px;border-radius:50%;transition:transform .55s cubic-bezier(.3,1.35,.4,1)}
.goo i{background:var(--fill)}.f button{border:0;background:none;color:#fff;cursor:pointer;display:grid;place-items:center;font-size:20px}
.f .o{opacity:0;visibility:hidden;transition:transform .55s cubic-bezier(.3,1.35,.4,1),opacity .2s,visibility .2s}.open .o{opacity:1;visibility:visible}
.open .n1{transform:translate(calc(var(--spread)*-.87),calc(var(--spread)*-.6))}.open .n2{transform:translateY(calc(var(--spread)*-1.15))}.open .n3{transform:translate(calc(var(--spread)*.87),calc(var(--spread)*-.6))}
.plus svg{transition:transform .4s}.open .plus svg{transform:rotate(45deg)}svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.f button:focus-visible{outline:2px solid #1c1d22;outline-offset:3px}@media (prefers-reduced-motion:reduce){.goo i,.f button,.f .o,.plus svg{transition:none}}""",
"""<div class="f"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="8"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9"/></filter></svg>
<div class="goo" aria-hidden="true"><i class="n1"></i><i class="n2"></i><i class="n3"></i><i></i></div>
<button type="button" class="o n1" aria-label="Add a photo"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/></svg></button><button type="button" class="o n2" aria-label="Add a note"><svg viewBox="0 0 24 24"><path d="M5 4h14v11l-5 5H5zM9 9h6M9 13h4"/></svg></button><button type="button" class="o n3" aria-label="Add a link"><svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></button>
<button type="button" class="plus" aria-label="Add" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button></div>""",
"""const f = document.querySelector('.f'), plus = f.querySelector('.plus');
const open = (on) => { f.classList.toggle('open', on); plus.setAttribute('aria-expanded', on); };
plus.addEventListener('click', () => open(!f.classList.contains('open')));
f.querySelectorAll('.o').forEach((o) => o.addEventListener('click', () => { open(false); plus.focus(); }));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && f.classList.contains('open')) { open(false); plus.focus(); } });""")

fx("confetti", "Paper confetti", "Buttons", "The button throws paper that tumbles, slows in the air and falls off the page.", """
body{overflow:hidden}canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
button{padding:15px 28px;border:0;border-radius:12px;background:#1c1d22;color:#fff;font-weight:600;cursor:pointer;transition:transform .15s}button:active{transform:scale(.95)}""",
"""<button type="button">Mark as paid</button><canvas aria-hidden="true"></canvas><p id="m" aria-live="polite" style="position:absolute;left:-9999px"></p>""",
STILL + """
const b = document.querySelector('button'), c = document.querySelector('canvas'), g = c.getContext('2d'), inks = ['#e5484d', '#f4a81d', '#3f9d63', '#3f7fbf', '#c2508a']; let bits = [], run = false;
const size = () => { const d = devicePixelRatio; c.width = innerWidth * d; c.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); }; addEventListener('resize', size); size();
const step = () => { g.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter((p) => p.y < innerHeight + 20);
  for (const p of bits) { p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.22; p.x += p.vx + Math.sin(p.t) * 0.8; p.y += p.vy; p.t += p.w; // air drag, then a flutter
    g.save(); g.translate(p.x, p.y); g.rotate(p.t); g.scale(1, Math.cos(p.t * 1.7)); g.fillStyle = p.ink; g.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); g.restore(); }
  if (bits.length) requestAnimationFrame(step); else run = false; };
b.addEventListener('click', () => { document.getElementById('m').textContent = 'Invoice paid'; b.textContent = 'Paid'; setTimeout(() => (b.textContent = 'Mark as paid'), 1800); if (still) return;
  const r = b.getBoundingClientRect(), pow = tv('--power');
  for (let i = 0; i < tv('--bits'); i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9, v = pow * (0.45 + Math.random() * 0.75); bits.push({ x: r.left + r.width * Math.random(), y: r.top, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: Math.random() * 6, w: 0.08 + Math.random() * 0.14, s: 3 + Math.random() * 3, ink: inks[i % 5] }); }
  if (!run) { run = true; requestAnimationFrame(step); } });""")

fx("swipe-deck", "Deck you swipe through", "Cards", "Throw the top card left or right; it leans as you drag, and the next one steps up.", """
.deck{position:relative;width:190px;height:180px;margin:14px auto 14px}.c{position:absolute;inset:0;border-radius:16px;padding:16px;display:flex;flex-direction:column;justify-content:end;color:#fff;cursor:grab;touch-action:pan-y;user-select:none;box-shadow:0 12px 26px -16px rgba(0,0,0,.5);transition:transform .45s cubic-bezier(.2,1.1,.3,1)}
.c b{font-size:20px}.c small{font-size:13px}.c em{position:absolute;top:14px;right:14px;font-style:normal;font-weight:700;font-size:13px;padding:3px 9px;border-radius:999px;background:#fff;color:#1c1d22;opacity:0}
.bar{display:flex;gap:8px;justify-content:center}""" + CHIP,
"""<div><div class="deck" role="group" aria-label="Weekend ideas"></div><div class="bar"><button type="button" data-d="-1">Skip</button><button type="button" data-d="1">Save</button></div><p id="m" aria-live="polite" style="position:absolute;left:-9999px"></p></div>""",
"""const deck = document.querySelector('.deck'), m = document.getElementById('m');
[['Ferry to Bainbridge', 'Seattle, 35 min', '#2b5f8f'], ['Red rock hike', 'Sedona, 3 miles', '#a8452c'], ['Night market', 'Queens, till midnight', '#5b3f8f'], ['Kayak the bayou', 'Houston, 2 hours', '#2f6b4b']].forEach(([t, s, bg]) => { const c = document.createElement('div'); c.className = 'c'; c.style.background = bg; c.innerHTML = `<em></em><b>${t}</b><small>${s}</small>`; deck.append(c); });
const cards = () => [...deck.children].reverse(); // the last child is on top
const lay = () => cards().forEach((c, i) => { c.style.transform = `translateY(${i * -13}px) scale(${1 - i * 0.05})`; c.style.opacity = i > 2 ? 0 : 1; c.inert = i > 0; });
let busy = false; const send = (dir) => { if (busy) return; busy = true; const c = deck.lastElementChild; m.textContent = `${dir > 0 ? 'Saved' : 'Skipped'}: ${c.querySelector('b').textContent}`; tag(c, dir);
  c.style.transform = `translate(${dir * 420}px,30px) rotate(${dir * tv('--lean') * 1.5}deg)`; c.style.opacity = 0;
  setTimeout(() => { c.style.transition = 'none'; tag(c, 0); deck.prepend(c); lay(); void c.offsetWidth; c.style.transition = ''; busy = false; }, 260); };
const tag = (c, k) => { const e = c.querySelector('em'); if (k) e.textContent = k > 0 ? 'Save' : 'Skip'; e.style.opacity = Math.min(1, Math.abs(k)); };
let x0 = null, x = 0, held;
deck.addEventListener('pointerdown', (e) => { if (busy) return; held = deck.lastElementChild; x0 = e.clientX; x = 0; held.setPointerCapture(e.pointerId); held.style.transition = 'none'; });
deck.addEventListener('pointermove', (e) => { if (x0 === null) return; x = e.clientX - x0; held.style.transform = `translate(${x}px,${Math.abs(x) * 0.06}px) rotate(${(x / 200) * tv('--lean')}deg)`; tag(held, x / 70); });
const up = () => { if (x0 === null) return; x0 = null; held.style.transition = ''; if (Math.abs(x) > 70) send(Math.sign(x)); else { tag(held, 0); lay(); } };
deck.addEventListener('pointerup', up); deck.addEventListener('pointercancel', up);
document.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => send(+b.dataset.d))); lay();""")

fx("page-peel", "Page you can peel", "Cards", "Pull the bottom corner and the sheet folds over along a true crease, showing what is underneath.", """
.p{position:relative;width:200px;height:240px;touch-action:none;user-select:none;filter:drop-shadow(0 10px 14px rgba(0,0,0,.16))}
.under,.top{position:absolute;inset:0;padding:20px;border-radius:3px}.under{background:var(--under);color:#fff;display:flex;flex-direction:column;justify-content:end;text-align:right}.top{background:#fff}
.top b,.under b{display:block;font-size:22px;line-height:1.15}.top p,.under p{margin:8px 0 0;font-size:13px}.top p{color:#6b6e78}
svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.grip{position:absolute;right:-6px;bottom:-6px;width:64px;height:64px;border:0;background:none;cursor:grab}.grip:active{cursor:grabbing}""",
"""<div class="p"><div class="under"><b>You found the discount</b><p>PEEL20 takes 20% off</p></div><div class="top"><b>Spring catalog</b><p>Forty seeds, six tools and one very good hat.</p></div><svg viewBox="0 0 200 240" aria-hidden="true"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b9b5a8"/><stop offset=".22" stop-color="#f3f1ea"/><stop offset="1" stop-color="#dedace"/></linearGradient></defs><polygon fill="url(#g)"/></svg><button type="button" class="grip" aria-label="Peel the page" aria-pressed="false"></button></div>""",
STILL + """
const W = 200, H = 240, box = document.querySelector('.p'), sheet = box.querySelector('.top'), flap = box.querySelector('polygon'), grad = document.getElementById('g'), grip = box.querySelector('.grip'), rect = [[0, 0], [W, 0], [W, H], [0, H]];
let P = [W, H], goal = [W, H], drag = false, moved = false, raf = 0;
const draw = () => { const nx = W - P[0], ny = H - P[1], L = Math.hypot(nx, ny); if (L < 1) { sheet.style.clipPath = ''; flap.setAttribute('points', ''); return; }
  const n = [nx / L, ny / L], mid = [(W + P[0]) / 2, (H + P[1]) / 2], side = (q) => (q[0] - mid[0]) * n[0] + (q[1] - mid[1]) * n[1]; // the crease is halfway between the corner and the pointer
  const keep = [], cut = []; rect.forEach((a, i) => { const b = rect[(i + 1) % 4], sa = side(a), sb = side(b); (sa <= 0 ? keep : cut).push(a); if (sa <= 0 !== sb <= 0) { const t = sa / (sa - sb), x = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; keep.push(x); cut.push(x); } });
  sheet.style.clipPath = `polygon(${keep.map((q) => `${q[0]}px ${q[1]}px`).join(',')})`;
  flap.setAttribute('points', cut.map((q) => { const d = 2 * side(q); return `${q[0] - d * n[0]},${q[1] - d * n[1]}`; }).join(' ')); // the cut piece, mirrored in the crease
  grad.setAttribute('x1', mid[0]); grad.setAttribute('y1', mid[1]); grad.setAttribute('x2', P[0]); grad.setAttribute('y2', P[1]); };
const hold = (x, y) => { for (const [cx, cy, r] of [[0, H, W], [W, 0, H]]) { const d = Math.hypot(x - cx, y - cy); if (d > r) { x = cx + ((x - cx) * r) / d; y = cy + ((y - cy) * r) / d; } } return [x, y]; }; // paper doesn't stretch
const run = () => { const k = still ? 1 : tv('--follow'); P = [P[0] + (goal[0] - P[0]) * k, P[1] + (goal[1] - P[1]) * k]; draw(); raf = drag || Math.hypot(goal[0] - P[0], goal[1] - P[1]) > 0.4 ? requestAnimationFrame(run) : 0; if (!raf) { P = goal; draw(); } };
const to = (x, y) => { goal = hold(x, y); if (!raf) raf = requestAnimationFrame(run); }, rest = () => to(W - 26, H - 22);
grip.addEventListener('pointerdown', (e) => { drag = true; moved = false; grip.setPointerCapture(e.pointerId); });
grip.addEventListener('pointermove', (e) => { if (!drag) return; moved = true; const r = box.getBoundingClientRect(); to(e.clientX - r.left, e.clientY - r.top); });
const up = () => { if (!drag) return; drag = false; if (moved) rest(); }; grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up);
grip.addEventListener('click', () => { if (moved) { moved = false; return; } const on = grip.getAttribute('aria-pressed') !== 'true'; grip.setAttribute('aria-pressed', on); on ? to(20, 90) : rest(); });
rest();""")

fx("dot-globe", "Globe you can spin", "Backgrounds", "A globe made of dots turns on its own; throw it with the pointer and it coasts to a stop.", """
canvas{width:min(270px,80vw);aspect-ratio:1;cursor:grab;touch-action:pan-y;border-radius:50%}canvas:active{cursor:grabbing}""",
"""<canvas role="img" aria-label="A spinning globe of dots with six cities marked"></canvas>""",
STILL + """
const c = document.querySelector('canvas'), g = c.getContext('2d'), S = 270, d = devicePixelRatio; c.width = c.height = S * d; g.scale(d, d);
const N = 900, dots = Array.from({ length: N }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; }); // a sunflower spiral spaces them evenly
const cities = [['New York', 40.7, -74], ['Rio', -22.9, -43.2], ['London', 51.5, 0], ['Lagos', 6.5, 3.4], ['Tokyo', 35.7, 139.7], ['Sydney', -33.9, 151.2]].map(([n, la, lo]) => { la *= Math.PI / 180; lo *= Math.PI / 180; return [n, [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]]; });
let spin = 1.2, tip = 0.35, v = 0, last = null, seen = true;
const turn = ([x, y, z]) => { const X = x * Math.cos(spin) + z * Math.sin(spin), Z = z * Math.cos(spin) - x * Math.sin(spin); return [X, y * Math.cos(tip) - Z * Math.sin(tip), Z * Math.cos(tip) + y * Math.sin(tip)]; };
const R = 118, step = () => { const base = still ? 0 : tv('--turn') / 1000; if (last === null) { v += (base - v) * 0.03; spin += v; }
  g.clearRect(0, 0, S, S); for (const p of dots) { const [x, y, z] = turn(p); g.globalAlpha = z > 0 ? 0.35 + z * 0.65 : 0.1; g.fillStyle = '#9aa3c7'; g.beginPath(); g.arc(S / 2 + x * R, S / 2 - y * R, z > 0 ? 0.8 + z * 0.7 : 0.7, 0, 7); g.fill(); }
  g.font = '600 11px ui-sans-serif,system-ui,sans-serif'; const pin = getComputedStyle(document.documentElement).getPropertyValue('--pin');
  for (const [n, p] of cities) { const [x, y, z] = turn(p); if (z < 0.05) continue; g.globalAlpha = Math.min(1, z * 2.5); g.fillStyle = pin; g.beginPath(); g.arc(S / 2 + x * R, S / 2 - y * R, 3.6, 0, 7); g.fill(); if (z > 0.45) { g.fillStyle = '#fff'; g.textAlign = x > 0.1 ? 'right' : 'left'; g.fillText(n, S / 2 + x * R + (x > 0.1 ? -8 : 8), S / 2 - y * R + 4); } }
  g.globalAlpha = 1; requestAnimationFrame(step); };
c.addEventListener('pointerdown', (e) => { last = [e.clientX, e.clientY]; v = 0; c.setPointerCapture(e.pointerId); });
c.addEventListener('pointermove', (e) => { if (!last) return; v = (e.clientX - last[0]) / R; spin += v; tip = Math.max(-1, Math.min(1, tip + (e.clientY - last[1]) / R)); last = [e.clientX, e.clientY]; });
const up = () => (last = null); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); step();""", dark=True)

fx("skeleton", "Placeholder that comes into focus", "Details", "Gray shapes hold the place of a card, then blur away as the real thing sharpens over them.", """
.k{position:relative;width:min(300px,84vw);height:150px;border-radius:14px;background:#fff;border:1px solid #e2dfd6;overflow:hidden;margin-bottom:14px}
.k>div{position:absolute;inset:0;padding:18px;display:grid;grid-template-columns:52px 1fr;gap:4px 14px;align-content:center;transition:opacity var(--swap),filter var(--swap),transform var(--swap)}
.real{opacity:0;filter:blur(10px);transform:scale(.98)}.in .real{opacity:1;filter:none;transform:none}.in .ghost{opacity:0;filter:blur(10px)}
.pic{grid-row:span 2;width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#ffb45e,#d9534f)}.real b{align-self:end}.real span{color:#6b6e78;font-size:14px}.real p{grid-column:1/-1;margin:10px 0 0;font-size:14px}
.ghost i{background:#e9e6de;border-radius:6px;height:12px;animation:b 1.3s ease-in-out infinite alternate}.ghost i:first-child{grid-row:span 2;width:52px;height:52px;border-radius:50%}.ghost i:nth-child(2){width:55%;align-self:end;margin-bottom:4px}.ghost i:nth-child(3){width:35%;margin-top:4px}.ghost i:nth-child(4){grid-column:1/-1;margin-top:14px}
@keyframes b{to{opacity:.45}}.b{text-align:center}@media (prefers-reduced-motion:reduce){.ghost i{animation:none}.k>div{transition:none}}""" + CHIP,
"""<div><div class="k" aria-busy="true"><div class="ghost" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="real"><span class="pic"></span><b>Maya Torres</b><span>Tucson, Arizona</span><p>Landed. The desert smells like rain.</p></div></div><div class="b"><button type="button">Load again</button></div></div>""",
"""const k = document.querySelector('.k'); let t;
const load = () => { clearTimeout(t); k.classList.remove('in'); k.setAttribute('aria-busy', true); t = setTimeout(() => { k.classList.add('in'); k.setAttribute('aria-busy', false); }, tv('--wait')); };
document.querySelector('button').addEventListener('click', load); load();""")

fx("shape-pill", "Pill that changes shape", "Details", "One dark pill grows, shrinks and refills itself for each thing it has to tell you.", """
.stage{height:130px;display:grid;place-items:center}.pill{position:relative;background:#0f1014;color:#fff;overflow:hidden;width:120px;height:36px;border-radius:18px;transition:width var(--morph) cubic-bezier(.3,1.3,.4,1),height var(--morph) cubic-bezier(.3,1.3,.4,1),border-radius var(--morph)}
.pill[data-s=timer]{width:210px;height:44px;border-radius:22px}.pill[data-s=ride]{width:300px;height:104px;border-radius:28px}
.v{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 16px;font-size:14px;font-weight:600;opacity:0;filter:blur(6px);transform:scale(.9);transition:opacity .2s,filter .2s,transform .2s;visibility:hidden}
.v.on{opacity:1;filter:none;transform:none;visibility:visible;transition:opacity .3s .14s,filter .3s .14s,transform .3s .14s}
.dot{width:8px;height:8px;border-radius:50%;background:#4fd08a}.amber{color:#ffb84d;font-variant-numeric:tabular-nums}.ride{display:grid;grid-template-columns:1fr;align-content:center;padding:0 20px;gap:10px}.ride p{display:flex;justify-content:space-between;margin:0}.ride small{color:#b3b6c0;font-weight:400;font-size:13px}
.road{height:5px;border-radius:3px;background:#2d2f36}.road i{display:block;height:100%;width:64%;border-radius:3px;background:#4fd08a}
.bar{display:flex;gap:8px;justify-content:center}.bar button[aria-pressed=true]{background:#1c1d22;color:#fff}@media (prefers-reduced-motion:reduce){.pill,.v,.v.on{transition:none}}""" + CHIP,
"""<div><div class="stage"><div class="pill" data-s="idle" aria-live="polite"><div class="v on" data-v="idle"><span>Online</span><i class="dot"></i></div><div class="v" data-v="timer"><span>Pasta</span><span class="amber" id="t">7:42</span></div><div class="v ride" data-v="ride"><p><span>Blue Civic, 4 min away</span></p><div class="road"><i></i></div><p><small>Plate 8KLM204</small><small>Pickup on Main St</small></p></div></div></div>
<div class="bar" role="group" aria-label="Show"><button type="button" data-s="idle" aria-pressed="true">Idle</button><button type="button" data-s="timer" aria-pressed="false">Timer</button><button type="button" data-s="ride" aria-pressed="false">Ride</button></div></div>""",
"""const pill = document.querySelector('.pill'), bs = document.querySelectorAll('.bar button');
bs.forEach((b) => b.addEventListener('click', () => { pill.dataset.s = b.dataset.s; bs.forEach((x) => x.setAttribute('aria-pressed', x === b));
  pill.querySelectorAll('.v').forEach((v) => v.classList.toggle('on', v.dataset.v === b.dataset.s)); }));""")

fx("stops", "Slider with stops", "Details", "The handle is drawn to each stop as it gets close, and settles on the nearest when you let go.", """
.w{width:min(300px,82vw)}.w p{display:flex;justify-content:space-between;margin:0 0 18px;font-weight:600}.w output{color:var(--fill)}
.t{position:relative;height:28px;touch-action:none;cursor:pointer;outline-offset:8px;border-radius:8px}.t::before{content:"";position:absolute;left:0;right:0;top:12px;height:4px;border-radius:2px;background:#dcd9d0}
.r{position:absolute;left:0;top:12px;height:4px;border-radius:2px;background:var(--fill)}.t u{position:absolute;top:9px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#dcd9d0;transition:background .2s}.t u.on{background:var(--fill)}
.h{position:absolute;top:1px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#fff;border:2px solid var(--fill);box-shadow:0 3px 8px -3px rgba(0,0,0,.35)}
.go .h{transition:left .4s cubic-bezier(.3,1.7,.4,1)}.go .r{transition:width .4s cubic-bezier(.3,1.3,.4,1)}.l{display:flex;justify-content:space-between;margin-top:10px;font-size:13px;color:#6b6e78}""",
"""<div class="w"><p><span id="n">Storage</span><output>50 GB</output></p><div class="t" role="slider" tabindex="0" aria-labelledby="n" aria-valuemin="0" aria-valuemax="4"><div class="r"></div><div class="h"></div></div><div class="l" aria-hidden="true"><span>5 GB</span><span>2 TB</span></div></div>""",
"""const t = document.querySelector('.t'), r = t.querySelector('.r'), h = t.querySelector('.h'), out = document.querySelector('output'), names = ['5 GB', '50 GB', '200 GB', '1 TB', '2 TB'], n = names.length - 1; let v = 1, drag = false;
const dots = names.map((_, i) => { const u = document.createElement('u'); u.style.left = (i / n) * 100 + '%'; t.insertBefore(u, h); return u; });
const draw = (x) => { h.style.left = r.style.width = (x / n) * 100 + '%'; const k = Math.round(x); dots.forEach((u, i) => u.classList.toggle('on', i <= x + 0.01)); out.textContent = names[k]; t.setAttribute('aria-valuenow', k); t.setAttribute('aria-valuetext', names[k]); };
const at = (e) => { const b = t.getBoundingClientRect(); v = Math.max(0, Math.min(n, ((e.clientX - b.left) / b.width) * n)); const k = Math.round(v), d = v - k, p = 1 + tv('--pull') * 4; draw(k + Math.sign(d) * 0.5 * (Math.abs(d) * 2) ** p); }; // the curve is flat near a stop, steep between two
const settle = (k) => { v = Math.max(0, Math.min(n, k)); t.classList.add('go'); draw(v); };
t.addEventListener('pointerdown', (e) => { drag = true; t.classList.remove('go'); t.setPointerCapture(e.pointerId); at(e); }); t.addEventListener('pointermove', (e) => drag && at(e));
const up = () => { if (drag) { drag = false; settle(Math.round(v)); } }; t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
t.addEventListener('keydown', (e) => { const k = { ArrowRight: v + 1, ArrowUp: v + 1, ArrowLeft: v - 1, ArrowDown: v - 1, Home: 0, End: n }[e.key]; if (k !== undefined) { e.preventDefault(); settle(k); } }); draw(v);""")

fx("key-sounds", "Keys that click", "Details", "Four keys that sink and sound like a keyboard; the clicks are made in code, with no audio file.", """
.ks{display:flex;gap:10px;justify-content:center;margin-bottom:22px}kbd{all:unset}.key{width:62px;height:62px;border:0;border-radius:12px;background:#fff;font-weight:700;font-size:18px;cursor:pointer;box-shadow:0 1px 0 #fff inset,0 6px 0 #cfcbbf,0 10px 16px -6px rgba(0,0,0,.35);transition:transform .06s,box-shadow .06s;touch-action:manipulation}
.key.on{transform:translateY(5px);box-shadow:0 1px 0 #fff inset,0 1px 0 #cfcbbf,0 2px 4px -2px rgba(0,0,0,.35)}.key.hot{background:#e5562b;color:#1c0d06;box-shadow:0 6px 0 #a83814,0 10px 16px -6px rgba(0,0,0,.35)}.key.hot.on{box-shadow:0 1px 0 #a83814}
.b{text-align:center}p{text-align:center;color:#6b6e78;font-size:13px;margin:0 0 12px}""" + CHIP.replace("button{", ".b button{"),
"""<div><div class="ks"><button type="button" class="key">A</button><button type="button" class="key">S</button><button type="button" class="key">D</button><button type="button" class="key hot" aria-label="Enter">↵</button></div><p>Press them, or type A, S, D and Enter</p><div class="b"><button type="button" id="mute" aria-pressed="true">Sound on</button></div></div>""",
"""const keys = [...document.querySelectorAll('.key')], mute = document.getElementById('mute'); let ac, on = true;
const click = (deep, up) => { if (!on) return; ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime, len = 0.05, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 6; // a burst of noise that dies at once is a click
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = tv('--pitch') * (deep ? 0.55 : 1) * (up ? 1.5 : 1); f.Q.value = 1.4; g.gain.value = tv('--loud') * (up ? 0.4 : 1); s.connect(f).connect(g).connect(ac.destination); s.start(t); };
const press = (k, down) => { if (k.classList.contains('on') === down) return; k.classList.toggle('on', down); click(k.classList.contains('hot'), !down); };
keys.forEach((k) => { k.addEventListener('pointerdown', () => press(k, true)); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) k.addEventListener(ev, () => press(k, false)); });
const of = (e) => (document.activeElement === mute ? null : keys[{ a: 0, s: 1, d: 2, enter: 3 }[e.key.toLowerCase()]]);
addEventListener('keydown', (e) => { const k = of(e); if (k && !e.repeat && !e.metaKey && !e.ctrlKey) press(k, true); }); addEventListener('keyup', () => keys.forEach((k) => press(k, false)));
mute.addEventListener('click', () => { on = !on; mute.setAttribute('aria-pressed', on); mute.textContent = on ? 'Sound on' : 'Sound off'; });""")

# ---------- AI chat ----------
fx("thinking-light", "Light round the prompt", "AI chat", "While the answer is on its way, a band of light circles the box you typed in.", """
@property --a{syntax:"<angle>";inherits:true;initial-value:0deg}
form{position:relative;width:min(340px,88vw);border-radius:18px;background:#fff;border:1px solid #dcd9d0;padding:14px}
form::before,form::after{content:"";position:absolute;inset:-2px;border-radius:20px;padding:2px;background:conic-gradient(from var(--a),transparent 0 45%,var(--l1) 70%,var(--l2) 88%,transparent);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);opacity:0;transition:opacity .4s;pointer-events:none}
form::after{filter:blur(9px);inset:-5px;padding:6px;border-radius:23px}.busy::before,.busy::after{opacity:1;animation:go var(--lap) linear infinite}@keyframes go{to{--a:360deg}}
textarea{width:100%;height:52px;border:0;resize:none;font:inherit;color:inherit;background:none;outline:none}form:focus-within{border-color:#8a8d96}
.r{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#6b6e78}.r button{padding:8px 16px;border:0;border-radius:999px;background:#1c1d22;color:#fff;font-weight:600;cursor:pointer}
@media (prefers-reduced-motion:reduce){.busy::before,.busy::after{animation:none;background:var(--l1)}}""",
"""<form><textarea aria-label="Ask anything">Plan three days in Santa Fe</textarea><div class="r"><span aria-live="polite">Ready</span><button>Ask</button></div></form>""",
"""const f = document.querySelector('form'), s = f.querySelector('span'), b = f.querySelector('button'); let t;
const set = (busy, text) => { clearTimeout(t); f.classList.toggle('busy', busy); s.textContent = text; b.textContent = busy ? 'Stop' : 'Ask'; };
f.addEventListener('submit', (e) => { e.preventDefault(); if (f.classList.contains('busy')) return set(false, 'Stopped'); set(true, 'Working on it'); t = setTimeout(() => set(false, 'Done'), 5000); });""")

fx("thinking-steps", "Steps that show the work", "AI chat", "Each step appears as it starts and gets its tick when done; then the list folds into one line.", """
.t{width:min(320px,86vw);height:230px}#again{margin-top:12px;padding:8px 16px;border-radius:999px;border:1px solid #d6d3ca;background:#fff;font-weight:600;font-size:14px;cursor:pointer}.t>button:first-child{display:flex;align-items:center;gap:8px;border:0;background:none;padding:4px 0;font-weight:600;cursor:pointer}.t>button:first-child::after{content:"";width:6px;height:6px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(-45deg);transition:transform .25s}.t>button:first-child[aria-expanded=true]::after{transform:translateY(-2px) rotate(45deg)}
.fold{display:grid;grid-template-rows:0fr;transition:grid-template-rows .4s cubic-bezier(.3,1,.4,1)}.fold.open{grid-template-rows:1fr}ol{list-style:none;margin:0;padding:0;overflow:hidden;min-height:0}
li{position:relative;padding:7px 0 7px 28px;font-size:14px;animation:in .4s cubic-bezier(.2,.9,.3,1)}@keyframes in{from{opacity:0;transform:translateY(8px);filter:blur(4px)}}li small{display:block;color:#6b6e78;font-size:13px}
li::before{content:"";position:absolute;left:9px;top:28px;bottom:-9px;width:1px;background:#d6d3ca}li:last-child::before{display:none}
li svg{position:absolute;left:0;top:8px;width:19px;height:19px;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.ring{stroke:#a9acb5;stroke-dasharray:14 40;transform-origin:center;animation:r .8s linear infinite}@keyframes r{to{transform:rotate(1turn)}}
.ok{stroke:var(--done);stroke-dasharray:14;stroke-dashoffset:14;transition:stroke-dashoffset .3s}.d .ok{stroke-dashoffset:0}.d .ring{animation:none;stroke:var(--done);stroke-dasharray:none;opacity:.3}
@media (prefers-reduced-motion:reduce){li,.ring{animation:none}.fold,.ok{transition:none}}""",
"""<div class="t"><button type="button" aria-expanded="true" aria-controls="l">Thinking</button><div class="fold open"><ol id="l"></ol></div><button type="button" id="again" style="display:none">Ask again</button></div>""",
"""const head = document.querySelector('.t>button'), fold = document.querySelector('.fold'), ol = document.querySelector('ol'), steps = [['Read the question', 'A roof, two estimates'], ['Compare the estimates', '$9,400 and $12,150'], ['Check the warranties', '10 years and 25 years'], ['Write the answer', '']]; let run = 0;
const open = (on) => { fold.classList.toggle('open', on); head.setAttribute('aria-expanded', on); ol.inert = !on; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const play = async () => { const me = ++run, t0 = performance.now(); ol.innerHTML = ''; head.textContent = 'Thinking'; open(true);
  for (const [a, b] of steps) { const li = document.createElement('li'); li.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="ring" cx="12" cy="12" r="9"/><path class="ok" d="m8 12.5 3 3 5.5-6"/></svg>${a}`; ol.append(li); await wait(tv('--step') * (0.7 + Math.random() * 0.6)); if (me !== run) return; li.classList.add('d'); if (b) li.insertAdjacentHTML('beforeend', `<small>${b}</small>`); await wait(180); if (me !== run) return; }
  head.textContent = `Thought for ${Math.max(1, Math.round((performance.now() - t0) / 1000))} seconds`; await wait(900); if (me !== run) return; open(false); again.style.display = ''; };
const again = document.getElementById('again'); again.addEventListener('click', () => { again.style.display = 'none'; play(); });
head.addEventListener('click', () => open(!fold.classList.contains('open'))); play();""")

fx("stream", "Answer that streams in", "AI chat", "Words arrive a few at a time and settle out of a haze, with a dot that marks where the writing is.", """
.a{width:min(330px,86vw);height:176px;margin:0 0 14px;font-size:17px;line-height:1.5}.a span{animation:in var(--soft) ease-out both}@keyframes in{from{opacity:0;filter:blur(5px);color:var(--ink)}}
.a.on::after{content:"";display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--ink);margin-left:6px;animation:p .7s ease-in-out infinite alternate}@keyframes p{to{transform:scale(.55)}}
@media (prefers-reduced-motion:reduce){.a span,.a.on::after{animation:none}}""" + CHIP,
"""<div><p class="a"></p><button type="button">Stop</button><p id="full" aria-live="polite" style="position:absolute;left:-9999px"></p></div>""",
"""const a = document.querySelector('.a'), b = document.querySelector('button'), full = document.getElementById('full'), text = 'Take the second estimate. It costs $2,750 more, but the warranty runs 25 years instead of 10, and it includes the new flashing the first one leaves out. Ask them to put the start date in writing.'; let t, i = 0;
const words = text.split(' '), end = (said) => { clearTimeout(t); t = 0; a.classList.remove('on'); b.textContent = 'Write it again'; full.textContent = said; }; a.setAttribute('aria-hidden', true);
const next = () => { for (let n = 1 + Math.floor(Math.random() * 3); n-- && i < words.length; i++) { const s = document.createElement('span'); s.textContent = words[i]; a.append(s, ' '); } // models send uneven bites, so do we
  if (i < words.length) t = setTimeout(next, tv('--pace') * (0.6 + Math.random() * 0.9)); else end(text); };
const start = () => { i = 0; a.textContent = ''; full.textContent = ''; a.classList.add('on'); b.textContent = 'Stop'; next(); };
b.addEventListener('click', () => (t ? end(words.slice(0, i).join(' ')) : start())); start();""")

fx("attach", "Files that land in the prompt", "AI chat", "Added files drop in one after another, a little crooked, and the box makes room for them.", """
.x{width:min(340px,88vw);background:#fff;border:1px solid #dcd9d0;border-radius:18px;padding:12px}.fold{display:grid;grid-template-rows:0fr;transition:grid-template-rows .4s cubic-bezier(.3,1.2,.4,1)}.fold.open{grid-template-rows:1fr}.row{display:flex;gap:8px;overflow:hidden;min-height:0}
.f{position:relative;flex:1 1 0;min-width:0;height:92px;margin:8px 0 12px;padding:10px;border-radius:12px;background:var(--c);display:flex;flex-direction:column;justify-content:end;font-size:12px;font-weight:600;animation:land .55s cubic-bezier(.3,1.5,.4,1) both}.f span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@keyframes land{from{opacity:0;transform:translateY(calc(var(--drop)*-1)) rotate(var(--r)) scale(1.1)}}.f.out{transition:opacity .18s,transform .18s;opacity:0;transform:scale(.85)}
.f button{position:absolute;top:4px;right:4px;width:28px;height:28px;border:0;border-radius:50%;background:none;font-size:16px;line-height:1;cursor:pointer}.f button:hover{background:rgb(0 0 0/.1)}
.b{display:flex;justify-content:space-between;align-items:center;color:#6b6e78}.b button{padding:8px 14px;border:1px solid #d6d3ca;border-radius:999px;background:#fff;color:#1c1d22;font-weight:600;font-size:14px;cursor:pointer}
@media (prefers-reduced-motion:reduce){.f{animation:none}.fold{transition:none}}""",
"""<div class="x"><div class="fold"><div class="row"></div></div><div class="b"><span aria-live="polite">Ask about your files</span><button type="button">Add files</button></div></div>""",
"""const fold = document.querySelector('.fold'), row = fold.firstElementChild, say = document.querySelector('.b span'), add = document.querySelector('.b button'), files = [['lease.pdf', '#ffd9cf', -7], ['kitchen.jpg', '#cfe6d6', 5], ['budget.csv', '#d5def7', -4]];
const count = () => { const n = row.querySelectorAll('.f:not(.out)').length; fold.classList.toggle('open', n > 0); say.textContent = n ? `${n} file${n > 1 ? 's' : ''} attached` : 'Ask about your files'; add.disabled = false; };
add.addEventListener('click', () => { add.disabled = true; row.innerHTML = ''; fold.classList.add('open');
  files.forEach(([n, c, r], i) => setTimeout(() => { const f = document.createElement('div'); f.className = 'f'; f.style.cssText = `--c:${c};--r:${r}deg`; f.innerHTML = `<button type="button" aria-label="Remove ${n}">×</button><span>${n}</span>`; row.append(f);
    f.firstChild.addEventListener('click', () => { f.classList.add('out'); add.focus(); count(); setTimeout(() => f.remove(), row.querySelector('.f:not(.out)') ? 180 : 400); }); if (i === files.length - 1) count(); }, i * tv('--gap'))); });""")

# ---------- Data ----------
fx("scrub-chart", "Chart that updates its headline", "Data", "Move along the line and the big number, the date and the dot all follow you; leave and it returns to today.", """
.c{width:min(340px,88vw)}.c small{color:#6b6e78;font-size:13px}.c b{display:block;font-size:34px;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.2}
svg{display:block;width:100%;height:150px;overflow:visible;touch-action:pan-y;cursor:crosshair;outline-offset:6px;margin-top:8px}.ln{fill:none;stroke:var(--line);stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}.ar{fill:url(#f)}.v{stroke:#a9acb5;stroke-dasharray:3 4}.d{fill:#fff;stroke:var(--line);stroke-width:3}""",
"""<div class="c"><small id="d"></small><b id="n"></b><svg viewBox="0 0 340 150" preserveAspectRatio="none" role="slider" tabindex="0" aria-label="Day" aria-valuemin="0" aria-valuemax="29"><defs><linearGradient id="f" x2="0" y2="1"><stop stop-color="var(--line)" stop-opacity=".28"/><stop offset="1" stop-color="var(--line)" stop-opacity="0"/></linearGradient></defs><path class="ar"/><path class="ln" vector-effect="non-scaling-stroke"/><line class="v" y1="0" y2="150" vector-effect="non-scaling-stroke"/><circle class="d" r="6"/></svg></div>""",
STILL + """
const svg = document.querySelector('svg'), dEl = document.getElementById('d'), nEl = document.getElementById('n'), dot = svg.querySelector('.d'), v = svg.querySelector('.v');
const data = Array.from({ length: 30 }, (_, i) => Math.round(2100 + i * 62 + Math.sin(i * 0.9) * 340 + Math.sin(i * 0.37 + 1) * 420)), lo = Math.min(...data) - 200, hi = Math.max(...data) + 100;
const X = (i) => (i / 29) * 340, Y = (n) => 150 - ((n - lo) / (hi - lo)) * 150, pts = data.map((n, i) => `${X(i)},${Y(n)}`).join('L');
svg.querySelector('.ln').setAttribute('d', 'M' + pts); svg.querySelector('.ar').setAttribute('d', `M${pts}L340,150L0,150Z`);
let at = 29, x = 29, n = data[29], raf = 0;
const paint = () => { const k = still ? 1 : tv('--follow'); x += (at - x) * k; if (Math.abs(at - x) < 0.01) x = at; const a = Math.floor(x), f = x - a; n = data[a] + ((data[a + 1] ?? data[a]) - data[a]) * f; // the dot stays on the line between two days
  const px = X(x); dot.setAttribute('cx', px); dot.setAttribute('cy', Y(n)); v.setAttribute('x1', px); v.setAttribute('x2', px); nEl.textContent = '$' + Math.round(n).toLocaleString('en-US'); raf = x === at ? 0 : requestAnimationFrame(paint); };
const go = (i) => { at = Math.max(0, Math.min(29, i)); dEl.textContent = at === 29 ? 'Sales today, Nov 30' : `Sales on Nov ${at + 1}`; svg.setAttribute('aria-valuenow', at); svg.setAttribute('aria-valuetext', `Nov ${at + 1}, $${data[at].toLocaleString('en-US')}`); if (!raf) raf = requestAnimationFrame(paint); };
const move = (e) => { const r = svg.getBoundingClientRect(); go(Math.round(((e.clientX - r.left) / r.width) * 29)); };
svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move); svg.addEventListener('pointerleave', () => go(29));
svg.addEventListener('keydown', (e) => { const i = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: 29 }[e.key]; if (i !== undefined) { e.preventDefault(); go(i); } }); go(29);""")

fx("heatmap", "Year of squares", "Data", "Half a year of activity fills in as a wave; point at a day to read it, and its neighbors swell.", """
.h{display:grid;grid-template-rows:repeat(7,1fr);grid-auto-flow:column;gap:3px;width:max-content;touch-action:none}.h i{width:10px;height:10px;border-radius:2.5px;background:color-mix(in oklab,var(--ink) calc(var(--l)*25%),#e4e1d8);transition:transform .25s cubic-bezier(.3,1.5,.4,1);animation:in .4s both;animation-delay:calc((var(--x) + var(--y)) * var(--wave))}
@keyframes in{from{opacity:0;transform:scale(0)}}p{margin:0 0 12px;font-weight:600;font-variant-numeric:tabular-nums}.k{display:flex;gap:4px;align-items:center;justify-content:end;margin-top:12px;font-size:12px;color:#6b6e78}.k i{width:10px;height:10px;border-radius:2.5px;background:color-mix(in oklab,var(--ink) calc(var(--l)*25%),#e4e1d8)}
@media (prefers-reduced-motion:reduce){.h i{animation:none;transition:none}}""",
"""<div><p aria-live="polite"></p><div class="h" role="img"></div><div class="k" aria-hidden="true">Less <i style="--l:0"></i><i style="--l:1"></i><i style="--l:2"></i><i style="--l:3"></i><i style="--l:4"></i> More</div></div>""",
"""const h = document.querySelector('.h'), p = document.querySelector('p'), W = 24, start = new Date(2026, 5, 7); let total = 0;
const days = Array.from({ length: W * 7 }, (_, i) => { const x = Math.floor(i / 7), y = i % 7, r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, n = Math.floor(r * (y === 0 || y === 6 ? 3 : 10) * (0.6 + 0.5 * Math.sin(x * 0.5))); total += n; const el = document.createElement('i'); el.style.cssText = `--x:${x};--y:${y};--l:${n ? Math.min(4, 1 + Math.floor(n / 2.5)) : 0}`; h.append(el); return { el, x, y, n, d: new Date(2026, 5, 7 + i) }; });
const rest = () => { p.textContent = `${total} lessons since June`; days.forEach((d) => (d.el.style.transform = '')); }; h.setAttribute('aria-label', `${total} lessons over 24 weeks`);
const read = (e) => { const r = h.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / 13), y = Math.floor((e.clientY - r.top) / 13), c = days[x * 7 + y]; if (!c || y < 0 || y > 6 || x < 0) return;
  p.textContent = `${c.n || 'No'} lesson${c.n === 1 ? '' : 's'} on ${c.d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`;
  days.forEach((d) => { const k = Math.max(0, 1 - Math.hypot(d.x - x, d.y - y) / 2.2); d.el.style.transform = k ? `scale(${1 + k * (tv('--swell') - 1)})` : ''; }); };
h.addEventListener('pointermove', read); h.addEventListener('pointerdown', read); h.addEventListener('pointerleave', rest); days.forEach((d) => d.el.addEventListener('animationend', () => (d.el.style.animation = 'none'))); rest();""")

fx("money-flow", "Where the money goes", "Data", "Ribbons carry income to where it is spent; point at one end and only its ribbons stay lit.", """
svg{width:min(360px,92vw);height:auto;overflow:visible}.r{fill:none;opacity:.38;transition:opacity .25s;stroke-dasharray:1;stroke-dashoffset:1;animation:run var(--run) cubic-bezier(.5,0,.2,1) forwards}@keyframes run{to{stroke-dashoffset:0}}
.n{cursor:pointer;outline:none}.n:focus-visible rect:first-child{stroke:#1c1d22;stroke-width:2}.n .hit{fill:transparent}text{font-size:12px;font-weight:600;fill:#1c1d22}.a{font-weight:400;fill:#5f626c}
svg.on .r{opacity:var(--dim)}svg.on .r.lit{opacity:.75}@media (prefers-reduced-motion:reduce){.r{animation:none;stroke-dashoffset:0}}""",
"""<svg viewBox="0 0 360 250" role="group" aria-label="Monthly money, from income to spending"></svg>""",
"""const svg = document.querySelector('svg'), NS = 'http://www.w3.org/2000/svg', el = (n, a, to = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); to.append(e); return e; };
const from = [['Salary', '#3f7fbf'], ['Freelance', '#d9822b']], to = [['Rent', '#6b6e78'], ['Food', '#6b6e78'], ['Travel', '#6b6e78'], ['Savings', '#6b6e78']], flow = [[0, 0, 1800], [0, 1, 650], [0, 2, 250], [0, 3, 900], [1, 1, 150], [1, 2, 450], [1, 3, 400]]; // [from, to, dollars a month]
const PX = 0.04, GAP = 14, sum = (side, i) => flow.reduce((s, f) => s + (f[side] === i ? f[2] : 0), 0), place = (list, side) => { const h = list.map((_, i) => sum(side, i) * PX), all = h.reduce((a, b) => a + b) + GAP * (list.length - 1); let y = (250 - all) / 2; return h.map((k) => { const at = y; y += k + GAP; return { y: at, h: k, used: 0 }; }); };
const A = place(from, 0), B = place(to, 1), ribs = flow.map(([a, b, d]) => { const w = d * PX, y1 = A[a].y + A[a].used + w / 2, y2 = B[b].y + B[b].used + w / 2; A[a].used += w; B[b].used += w; const p = el('path', { class: 'r', d: `M82,${y1}C170,${y1} 180,${y2} 268,${y2}`, stroke: from[a][1], 'stroke-width': w, pathLength: 1 }); return { p, a, b }; });
const node = (list, pos, side) => list.forEach(([name, c], i) => { const money = '$' + sum(side, i).toLocaleString('en-US'), g = el('g', { class: 'n', tabindex: 0, role: 'img', 'aria-label': `${name}, ${money}` }), x = side ? 268 : 74, q = pos[i];
  el('rect', { x, y: q.y, width: 8, height: q.h, rx: 2, fill: c }, g); const cy = q.y + q.h / 2, tx = side ? 284 : 66, anc = side ? 'start' : 'end'; el('text', { x: tx, y: cy - 1, 'text-anchor': anc }, g).textContent = name; el('text', { x: tx, y: cy + 13, 'text-anchor': anc, class: 'a' }, g).textContent = money; el('rect', { class: 'hit', x: side ? 262 : 0, y: q.y - 6, width: 98, height: Math.max(q.h + 12, 28) }, g);
  const lit = (on) => { svg.classList.toggle('on', on); ribs.forEach((r) => r.p.classList.toggle('lit', on && (side ? r.b : r.a) === i)); }; for (const [ev, on] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) g.addEventListener(ev, () => lit(on)); });
node(from, A, 0); node(to, B, 1);""")

fx("uptime", "Uptime bars that rise", "Data", "Sixty days as thin bars: they rise like a wave under the pointer, and the bad days say what happened.", """
.u{width:min(340px,88vw)}.top{display:flex;justify-content:space-between;font-weight:600;margin-bottom:26px}.top span:last-child{color:#23764a}
.b{display:flex;gap:2px;align-items:end;height:44px;touch-action:pan-y;cursor:crosshair;outline-offset:6px}.b i{flex:1;height:34px;border-radius:2px;background:var(--c);transform-origin:bottom;transition:transform .3s cubic-bezier(.3,1.5,.4,1)}.b.on i{transition-duration:.1s}
.say{margin:14px 0 0;font-size:14px;color:#5f626c;min-height:1.5em}""",
"""<div class="u"><div class="top"><span>Checkout</span><span>99.8% up</span></div><div class="b" role="slider" tabindex="0" aria-label="Day" aria-valuemin="1" aria-valuemax="60"></div><p class="say">Last 60 days</p></div>""",
"""const b = document.querySelector('.b'), say = document.querySelector('.say'), bad = { 17: ['#e0a100', 'Slow for 40 minutes'], 41: ['#d1382e', 'Down for 2 h 10 min'], 42: ['#e0a100', 'Slow for 25 minutes'] }; let at = 59;
const bars = Array.from({ length: 60 }, (_, i) => { const e = document.createElement('i'); e.style.setProperty('--c', bad[i]?.[0] ?? '#3f9d63'); b.append(e); return e; });
const text = (i) => { const d = new Date(2026, 11, 27 - (59 - i)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); return `${d}: ${bad[i]?.[1] ?? 'No problems'}`; };
const go = (x) => { at = Math.max(0, Math.min(59, Math.round(x))); const w = tv('--wide'); b.classList.add('on'); bars.forEach((e, i) => { const k = Math.max(0, 1 - Math.abs(i - x) / w); e.style.transform = `scaleY(${1 + (tv('--rise') - 1) * k * k * (3 - 2 * k)})`; }); say.textContent = text(at); b.setAttribute('aria-valuenow', at + 1); b.setAttribute('aria-valuetext', text(at)); };
const rest = () => { b.classList.remove('on'); bars.forEach((e) => (e.style.transform = '')); say.textContent = 'Last 60 days'; };
const move = (e) => { const r = b.getBoundingClientRect(); go(((e.clientX - r.left) / r.width) * 60 - 0.5); };
b.addEventListener('pointermove', move); b.addEventListener('pointerdown', move); b.addEventListener('pointerleave', rest); b.addEventListener('blur', rest);
b.addEventListener('keydown', (e) => { const i = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: 59 }[e.key]; if (i !== undefined) { e.preventDefault(); go(i); } }); b.setAttribute('aria-valuenow', 60); b.setAttribute('aria-valuetext', text(59));""")

# Rebuild the Effects page's filter chips, grid and counts from FX, so the page never drifts from the files.
import re, html as H
PAGE = os.path.join(OUT, '..', 'effects.html')
if os.path.exists(PAGE):
    pg = open(PAGE).read(); cats = list(dict.fromkeys(e['cat'] for e in FX))
    chip = lambda k, label, n, on: f'<button type="button" class="chip" aria-pressed="{"true" if on else "false"}" data-fc="{k}">{label} <span class="count">{n}</span></button>'
    chips = chip('all', 'All', len(FX), True) + ''.join(chip(c, c, sum(e['cat'] == c for e in FX), False) for c in cats)
    pg = re.sub(r'(<div class="chips" role="group" aria-label="Show">).*?(</div>)', lambda m: m[1] + chips + m[2], pg, count=1, flags=re.S)
    card = lambda e: (f'<li data-c="{e["cat"]}" data-t="{H.escape((e["name"] + " " + e["what"] + " " + e["cat"]).lower())}"><article class="fx">\n'
        f'  <div class="fx-frame"><iframe data-src="effects/{e["id"]}.html" title="{H.escape(e["name"])}, live" loading="lazy"></iframe></div>\n'
        f'  <div class="design-cap"><h2>{H.escape(e["name"])}</h2><span class="code">{e["cat"]}</span></div>\n'
        f'  <p class="design-what">{H.escape(e["what"])}</p>\n'
        f'  <div class="fx-foot"><button type="button" class="btn btn--secondary fx-copy" data-id="{e["id"]}">Copy code</button><a class="link" href="effects/{e["id"]}.html">Open</a><a class="link" href="https://github.com/hammadashraf96/linework/blob/main/docs/effects/{e["id"]}.html">Source</a></div>\n'
        '</article></li>')
    pg = re.sub(r'(<ul class="design-grid fx-grid" id="fx">).*?(</ul>)', lambda m: m[1] + ''.join(card(e) for e in FX) + m[2], pg, count=1, flags=re.S)
    pg = re.sub(r'\d+ copy-paste interaction effects', f'{len(FX)} copy-paste interaction effects', pg)
    pg = re.sub(r'<span><b>\d+</b> effects</span><span><b>\d+</b> kinds</span>', f'<span><b>{len(FX)}</b> effects</span><span><b>{len(cats)}</b> kinds</span>', pg)
    open(PAGE, 'w').write(pg)

json.dump(FX, open(os.path.join(OUT, "list.json"), "w"), indent=1)
print(len(FX), "effects")
