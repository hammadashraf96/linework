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
 "compare": [("--bend", "Bend", 0, 3, 0.1, 1.2, "")],
 "ink-lens": [("--lens", "Lens", 25, 90, 5, 50, "px"), ("--dots", "Dot spacing", 3, 9, 0.5, 4.5, ""), ("--ink", "Ink", 0, 0, 0, "#2a2456", "color")],
 "ascii-wake": [("--reach", "Reach", 15, 80, 5, 40, ""), ("--wake", "Wake lasts", 0.3, 5, 0.1, 1.8, "")],
 "grid-zoom": [("--reach", "Reach", 30, 160, 5, 80, ""), ("--zoom", "Zoom", 1.2, 5, 0.1, 2.4, "")],
 "picture-in": [("--wait", "Dots for", 200, 5000, 100, 1600, "ms"), ("--sharpen", "Sharpens in", 300, 5000, 100, 1600, "ms")],
 "shockwave": [("--blast", "Blast", 2, 30, 1, 13, ""), ("--home", "Pull home", 0.005, 0.1, 0.005, 0.025, "")],
 "burn": [("--speed", "Speed", 0.3, 3, 0.1, 1, ""), ("--glow", "Ember", 0, 0, 0, "#ff8a2b", "color")],
 "ribbed-glass": [("--rib", "Rib width", 8, 40, 2, 20, ""), ("--bend", "Bend", 0.2, 2.5, 0.1, 1.2, "")],
 "ring-gallery": [("--radius", "Ring size", 190, 300, 10, 215, ""), ("--loss", "Coast", 0.85, 0.99, 0.01, 0.95, "")],
 "tunnel": [("--speed", "Drift", 0, 6, 0.2, 1.4, "")],
 "endless-wall": [("--glide", "Glide", 0.8, 0.99, 0.01, 0.95, ""), ("--bulge", "Bulge", 0, 0.6, 0.02, 0.22, "")],
 "shred": [("--strips", "Strips", 5, 24, 1, 13, ""), ("--feed", "Feed", 300, 3000, 100, 1200, "ms")],
 "paper-plane": [("--fold", "Fold", 300, 3000, 100, 1100, "ms"), ("--flight", "Flight", 600, 4000, 100, 1700, "ms"), ("--trail", "Trail", 0, 0, 0, "#8a93c9", "color")],
 "pop-up-card": [("--snap", "Snap", 0.01, 0.15, 0.01, 0.05, "")],
 "paper-dial": [("--cool", "Cool", 0, 0, 0, "#3f86c4", "color"), ("--warm", "Warm", 0, 0, 0, "#e5532d", "color"), ("--spring", "Spring", 0.3, 0.9, 0.05, 0.6, "")],
 "slingshot": [("--power", "Power", 0.4, 2, 0.1, 1, ""), ("--bounce", "Bounce", 0, 0.95, 0.05, 0.7, ""), ("--ball", "Ball", 0, 0, 0, "#e5532d", "color")],
 "drop-slot": [("--swing", "Swing", 0, 5, 0.2, 2.2, ""), ("--spring", "Bounce", 0.4, 0.88, 0.02, 0.74, ""), ("--lit", "Slot", 0, 0, 0, "#4b63ff", "color")],
 "signature": [("--nib", "Nib", 1.5, 9, 0.5, 4.5, ""), ("--thin", "Thins with speed", 0, 4, 0.1, 1.4, ""), ("--ink", "Ink", 0, 0, 0, "#1b2a6b", "color")],
 "reactions": [("--arc", "Arc", 0, 60, 2, 26, "px"), ("--fly", "Flight", 200, 1600, 50, 620, "ms")],
 "toast-stack": [("--peek", "Peek", 4, 18, 1, 9, "px"), ("--gap", "Gap", 0, 14, 1, 7, "px")],
 "day-night": [("--slide", "Slide", 0.2, 1.5, 0.05, 0.6, "s"), ("--over", "Overshoot", 1, 2, 0.05, 1.35, "")],
 "contours": [("--peak", "Peak", 0, 8, 0.2, 4.2, ""), ("--reach", "Reach", 20, 140, 5, 60, ""), ("--line", "Line", 0, 0, 0, "#7fd3ad", "color")],
 "weather": [("--rain", "Rain", 20, 300, 10, 130, ""), ("--pile", "Snow sticks", 0.1, 3, 0.1, 0.8, "")],
 "voice-note": [("--throw", "Slide to delete", 30, 160, 5, 80, "px"), ("--wave", "Wave", 0, 0, 0, "#ff8a5b", "color")],
}
PACED = "const paced = (f) => { const t0 = document.timeline.currentTime, go = (t) => (t - t0 < 12 ? requestAnimationFrame(go) : f(t)); return requestAnimationFrame(go); }; // about 60 steps a second, so a 120 Hz screen doesn't run it twice as fast"
TV = "const tv = (n) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n)); // reads a knob from :root, so the values stay live"

def fx(id, name, cat, what, css, html, js="", dark=False):
    tune = TUNES.get(id, [])
    FX.append(dict(id=id, name=name, cat=cat, what=what, tune=[dict(v=v, label=l, min=a, max=b, step=st, value=d, unit=u) for v, l, a, b, st, d, u in tune]))
    root = (":root{" + ";".join(f"{v}:{d}{'' if u == 'color' else u}" for v, _, _, _, _, d, u in tune) + "}\n") if tune else ""
    if "tv(" in js: js = TV + "\n" + js
    if "requestAnimationFrame(" in js and "cancelAnimationFrame" not in js: js = PACED + "\n" + js.replace("requestAnimationFrame(", "paced(") # the two that cancel frames already go by the clock
    css = root + css.lstrip("\n")
    bg = "body{background:#0f1014;color:#e8e9ee}\n" if dark else ""
    doc = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{name} · Linework effects</title><link rel="icon" href="data:,">
<!-- {name}: {what} From Linework, © Hammad Ashraf, used by permission: https://hammadashraf96.github.io/linework/about.html#permission -->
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
(function tick() { const k = tv('--lag'); x += (tx - x) * k; y += (ty - y) * k; tag.style.transform = `translate(${Math.min(x, area.clientWidth - tag.offsetWidth - 8)}px, ${Math.min(y, area.clientHeight - tag.offsetHeight - 8)}px)`; requestAnimationFrame(tick); })();""")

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
.card:hover::after{opacity:1}.card b{font-size:24px;line-height:1.2;display:block;transform:translateZ(40px)}.card small{position:absolute;bottom:20px;left:22px;opacity:.85;transform:translateZ(25px)}""",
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
body{padding:0 24px}p{max-width:30ch;font-size:24px;line-height:1.3;font-weight:600;margin:0 0 18px}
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

fx("kinetic-rows", "Rows that race the scroll", "Scroll", "Two lines of type slide in opposite ways, faster the faster you scroll.", """html{overflow-x:clip}body{display:block;height:400vh;overflow-x:clip;place-items:initial}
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
.f .no{display:none;color:#c8362c}.f input:not(:placeholder-shown):invalid~small{display:none}.f input:not(:placeholder-shown):invalid~.no{display:block}""",
"""<div class="f"><input id="e" type="email" placeholder=" " autocomplete="email"><label for="e">Work email</label><small>We send one email a month. No more.</small><small class="no">Finish the address, like ana@studio.com</small></div>""")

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
addEventListener('pointermove', (e) => { px = Math.min(innerWidth - 178, e.clientX + 24); py = Math.max(8, Math.min(innerHeight - 128, e.clientY - 60)); if (!on) { x = px; y = py; } });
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

# ---------- Pictures ----------
# Six small landscapes painted in code, so picture effects need no photo: paint(width, height, 0 to 5) returns a canvas.
PAINT = """const D = Math.min(2, devicePixelRatio || 1), PAL = [['#43357c', '#ff9d5c', '#ffe9b8', '#b5628a', '#6f3c68', '#2a1d3d'], ['#6fbbe6', '#fbe6c0', '#fffbe6', '#dd9465', '#b4532f', '#54261c'], ['#0c1534', '#345a96', '#f4f1de', '#2d4a7c', '#1b3059', '#091228'], ['#9fd3e4', '#f3f8ee', '#ffffff', '#92b8c4', '#4f8277', '#1d4139'], ['#ee9ab4', '#fff0d6', '#fff8e0', '#dc86a0', '#8f4a74', '#3d2147'], ['#e9a21f', '#fff0c4', '#ffffff', '#cf9234', '#805b1c', '#30240d']];
const paint = (w, h, k = 0) => { const c = document.createElement('canvas'); c.width = w * D; c.height = h * D; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(D, D);
  const p = PAL[k], sea = h * 0.7, sx = w * [0.36, 0.7, 0.72, 0.3, 0.6, 0.42][k], sy = sea * [0.62, 0.34, 0.3, 0.4, 0.55, 0.62][k], r = h * 0.1, fill = (s, f) => { g.fillStyle = s; g.beginPath(); f(); g.fill(); };
  let s = g.createLinearGradient(0, 0, 0, sea); s.addColorStop(0, p[0]); s.addColorStop(1, p[1]); g.fillStyle = s; g.fillRect(0, 0, w, h);
  if (k === 2) for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + (i % 5) * 0.14})`; g.fillRect((i * 83.7) % w, (i * 37.3) % (sea * 0.7), 1 + (i % 3) * 0.4, 1 + (i % 3) * 0.4); }
  s = g.createRadialGradient(sx, sy, r * 0.6, sx, sy, r * 4); s.addColorStop(0, p[2] + 'bb'); s.addColorStop(1, p[2] + '00'); g.fillStyle = s; g.fillRect(0, 0, w, h); fill(p[2], () => g.arc(sx, sy, r, 0, 7));
  const hill = (y, a, q, col) => fill(col, () => { g.moveTo(0, h); for (let x = 0; x <= w; x += 2) { const t = (x / h) * 2 + q; g.lineTo(x, y - a * (Math.sin(t * 1.3) * 0.5 + Math.abs(Math.sin(t * 2.1 + 1)) * 0.7 + Math.sin(t * 5.3) * 0.12)); } g.lineTo(w, h); });
  hill(sea * 0.9, h * 0.17, k * 1.7, p[3]); hill(sea, h * 0.11, k * 2.3 + 2, p[4]);
  const wet = h - sea; g.save(); g.beginPath(); g.rect(0, sea, w, wet); g.clip(); g.translate(0, h); g.scale(1, -1); g.drawImage(c, 0, (sea - wet) * D, c.width, wet * D, 0, 0, w, wet); g.restore(); // the water is the sky, upside down and darker
  g.fillStyle = p[5] + '55'; g.fillRect(0, sea, w, wet); for (let i = 0; i < 26; i++) { g.fillStyle = p[2] + '55'; const y = sea + 2 + ((i * 7.7) % (wet - 3)), l = 4 + ((i * 13) % 18) * (h / 200); g.fillRect(sx - l + Math.sin(i * 9) * h * 0.13, y, l * 1.6, Math.max(0.7, h / 220)); }
  const pine = (x, y, t) => fill(p[5], () => { for (let j = 0; j < 3; j++) { g.moveTo(x, y - t + j * t * 0.22); g.lineTo(x + t * (0.13 + j * 0.05), y - t * 0.62 + j * t * 0.27); g.lineTo(x - t * (0.13 + j * 0.05), y - t * 0.62 + j * t * 0.27); } g.rect(x - t * 0.03, y - t * 0.15, t * 0.06, t * 0.2); });
  if (k === 0) { const x = w * 0.8, u = h / 200; fill(p[5], () => { g.moveTo(w, h); g.lineTo(w, 122 * u); g.lineTo(x + 6 * u, 118 * u); g.lineTo(x - 26 * u, 124 * u); g.lineTo(x - 44 * u, 146 * u); g.lineTo(x - 60 * u, h); }); s = g.createRadialGradient(x, 52 * u, 0, x, 52 * u, 46 * u); s.addColorStop(0, '#fff3c4cc'); s.addColorStop(1, '#fff3c400'); g.fillStyle = s; g.fillRect(x - 50 * u, 0, 100 * u, 110 * u);
    fill('#f6efe4', () => { g.moveTo(x - 7 * u, 60 * u); g.lineTo(x + 7 * u, 60 * u); g.lineTo(x + 11 * u, 122 * u); g.lineTo(x - 11 * u, 122 * u); }); fill('#c8412f', () => { g.rect(x - 8.4 * u, 72 * u, 16.8 * u, 12 * u); g.rect(x - 10 * u, 97 * u, 20 * u, 12 * u); }); fill('#ffe79a', () => g.rect(x - 5 * u, 48 * u, 10 * u, 10 * u)); fill('#3a2436', () => { g.rect(x - 9 * u, 58 * u, 18 * u, 3 * u); g.moveTo(x - 7 * u, 48 * u); g.lineTo(x, 39 * u); g.lineTo(x + 7 * u, 48 * u); }); }
  if (k === 1) { hill(h * 0.93, h * 0.05, 1, p[5]); g.strokeStyle = p[5]; g.lineCap = 'round'; for (const [x, t] of [[0.18, 0.5], [0.3, 0.3], [0.86, 0.38]]) { const X = x * w, T = t * h; g.lineWidth = T * 0.13; g.beginPath(); g.moveTo(X, h); g.lineTo(X, h * 0.95 - T); g.stroke(); g.lineWidth = T * 0.09; g.beginPath(); g.moveTo(X, h * 0.95 - T * 0.45); g.lineTo(X + T * 0.22, h * 0.95 - T * 0.45); g.lineTo(X + T * 0.22, h * 0.95 - T * 0.75); g.moveTo(X, h * 0.95 - T * 0.32); g.lineTo(X - T * 0.2, h * 0.95 - T * 0.32); g.lineTo(X - T * 0.2, h * 0.95 - T * 0.58); g.stroke(); } }
  if (k === 2 || k === 3) { hill(h * 0.97, h * 0.05, 3, p[5]); for (let i = 0; i < 9; i++) { const x = [0.03, 0.1, 0.17, 0.25, 0.34, 0.74, 0.83, 0.91, 0.98][i]; pine(x * w, h * 0.97, h * (0.3 + ((i * 7) % 5) * 0.06)); } }
  if (k >= 4) { const x = w * 0.28, y = h * 0.85, u = h / 200; fill('#fffaf0', () => { g.moveTo(x, y - 66 * u); g.lineTo(x + 30 * u, y - 8 * u); g.lineTo(x, y - 8 * u); }); fill('#e8553a', () => { g.moveTo(x - 4 * u, y - 56 * u); g.lineTo(x - 4 * u, y - 8 * u); g.lineTo(x - 24 * u, y - 8 * u); }); fill(p[5], () => { g.moveTo(x - 30 * u, y - 4 * u); g.lineTo(x + 34 * u, y - 4 * u); g.lineTo(x + 24 * u, y + 8 * u); g.lineTo(x - 22 * u, y + 8 * u); }); }
  return c; };"""
FRAME = ".f{position:relative;width:min(320px,88vw);aspect-ratio:8/5;border-radius:12px;overflow:hidden;box-shadow:0 14px 30px -18px rgba(0,0,0,.55);background:#ddd9cd}.f canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.say{margin:10px 0 0;text-align:center;font-size:13px;color:#6b6e78}"
B1 = ".b1{display:block;margin:12px auto 0;padding:9px 18px;border:0;border-radius:999px;background:#1c1d22;color:#fff;font-weight:600;font-size:14px;cursor:pointer}.b1:active{scale:.97}.b1:focus-visible{outline:2px solid #4b63ff;outline-offset:3px}"
# where the pointer is on the picture, in picture units
AT = "const at = (e, el) => { const r = el.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };"

fx("compare", "Before and after", "Pictures", "Drag the line between two versions of a picture; it bends like a sail when you pull it fast.", FRAME + """
.f{touch-action:pan-y;cursor:ew-resize;user-select:none}.f:focus-visible{outline:3px solid #4b63ff;outline-offset:3px}.old{filter:grayscale(1) contrast(.72) brightness(1.18) sepia(.25)}svg{position:absolute;inset:0;width:100%;height:100%}
.k{position:absolute;top:50%;left:0;width:34px;height:34px;margin:-17px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 2px 8px rgba(0,0,0,.35)}
.t{position:absolute;bottom:10px;padding:3px 9px;border-radius:999px;background:rgba(20,16,26,.72);color:#fff;font-size:12px;font-weight:600}.t.l{left:10px}.t.r{right:10px}""",
"""<div class="f" role="slider" tabindex="0" aria-label="Show more of the old print" aria-valuemin="0" aria-valuemax="100"><div class="new"></div><div class="cut"></div><svg viewBox="0 0 320 200" preserveAspectRatio="none" aria-hidden="true"><path fill="none" stroke="#fff" stroke-width="2.5"/></svg><span class="t l">1962 print</span><span class="t r">Restored</span><span class="k" aria-hidden="true"><svg style="position:static;width:16px;height:16px" viewBox="0 0 16 16" fill="none" stroke="#1c1d22" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 4 2 8l3.5 4M10.5 4 14 8l-3.5 4"/></svg></span></div>""",
PAINT + STILL + """
const f = document.querySelector('.f'), cut = f.querySelector('.cut'), line = f.querySelector('path'), k = f.querySelector('.k'), old = paint(320, 200, 0); old.className = 'old'; f.querySelector('.new').append(paint(320, 200, 0)); cut.append(old);
let x = 0.5, goal = 0.5, bend = 0, vel = 0, drag = false, raf = 0;
const draw = () => { const w = f.clientWidth, h = f.clientHeight, X = x * w, q = (c, sx, sy) => `M${X * sx} 0Q${(X + c) * sx} ${(h / 2) * sy} ${X * sx} ${h * sy}`;
  cut.style.clipPath = `path('${q(bend * 2, 1, 1)}L0 ${h}L0 0Z')`; line.setAttribute('d', q(bend * 2, 320 / w, 200 / h)); k.style.transform = `translateX(${X + bend}px)`; f.setAttribute('aria-valuenow', Math.round(goal * 100)); };
const run = () => { const was = x; x += (goal - x) * (still ? 1 : 0.28); const pull = still ? 0 : -(x - was) * f.clientWidth * tv('--bend'); vel = (vel + (pull - bend) * 0.22) * 0.8; bend = Math.max(-46, Math.min(46, bend + vel)); draw(); // the middle lags behind, then springs straight
  raf = drag || Math.abs(goal - x) > 0.0005 || Math.abs(bend) > 0.2 || Math.abs(vel) > 0.1 ? requestAnimationFrame(run) : 0; };
const to = (v) => { goal = Math.max(0.02, Math.min(0.98, v)); if (!raf) raf = requestAnimationFrame(run); };
f.addEventListener('pointerdown', (e) => { drag = true; f.setPointerCapture(e.pointerId); move(e); });
const move = (e) => { if (!drag) return; const r = f.getBoundingClientRect(); to((e.clientX - r.left) / r.width); }; f.addEventListener('pointermove', move);
const up = () => (drag = false); f.addEventListener('pointerup', up); f.addEventListener('pointercancel', up);
f.addEventListener('keydown', (e) => { const v = { ArrowLeft: goal - 0.05, ArrowDown: goal - 0.05, ArrowRight: goal + 0.05, ArrowUp: goal + 0.05, Home: 0, End: 1 }[e.key]; if (v !== undefined) { e.preventDefault(); to(v); } });
addEventListener('resize', draw); draw();""")

fx("ink-lens", "Newsprint with a color lens", "Pictures", "A picture printed in ink dots; the pointer carries a lens that shows it in full color.", FRAME + """
.f{background:#f1ead9;cursor:none;touch-action:pan-y}.lens{position:absolute;inset:0;-webkit-mask:radial-gradient(circle var(--r,0px) at var(--x,50%) var(--y,50%),#000 97%,transparent);mask:radial-gradient(circle var(--r,0px) at var(--x,50%) var(--y,50%),#000 97%,transparent)}
.ring{position:absolute;left:0;top:0;width:calc(var(--lens)*2);height:calc(var(--lens)*2);margin:calc(var(--lens)*-1);border-radius:50%;border:3px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.4),inset 0 2px 8px rgba(0,0,0,.35);opacity:0;pointer-events:none}""",
"""<div><div class="f" role="img" aria-label="A lighthouse at dusk, printed in dots"><canvas class="ink"></canvas><div class="lens"></div><div class="ring"></div></div><p class="say">Move the lens over the print</p></div>""",
PAINT + STILL + """
const W = 320, H = 200, f = document.querySelector('.f'), ink = f.querySelector('.ink'), lens = f.querySelector('.lens'), ring = f.querySelector('.ring'), pic = paint(W, H, 0), g = ink.getContext('2d'), px = pic.getContext('2d').getImageData(0, 0, pic.width, pic.height).data;
lens.append(pic); ink.width = W * 3; ink.height = H * 3; g.scale(3, 3);
let gap = 0; const print = () => { gap = tv('--dots'); g.fillStyle = '#f1ead9'; g.fillRect(0, 0, W, H); g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink'); g.beginPath(); const c = Math.SQRT1_2;
  for (let u = -300; u < 400; u += gap) for (let v = -300; v < 400; v += gap) { const x = (u - v) * c, y = (u + v) * c; if (x < 0 || y < 0 || x >= W || y >= H) continue; // rows at 45 degrees, as printers do, so the eye doesn't see lines
    const i = (Math.floor(y * D) * pic.width + Math.floor(x * D)) * 4, dark = 1 - (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255, r = Math.sqrt(dark) * gap * 0.68; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill(); };
print(); let X = 235, Y = 75, x = X, y = Y, on = 1, r = 0;
const run = () => { if (tv('--dots') !== gap) print(); const k = still ? 1 : 0.22; x += (X - x) * k; y += (Y - y) * k; r += (on * tv('--lens') - r) * (still ? 1 : 0.14); const s = f.clientWidth / W;
  lens.style.setProperty('--x', x * s + 'px'); lens.style.setProperty('--y', y * s + 'px'); lens.style.setProperty('--r', Math.max(0, r) + 'px'); ring.style.transform = `translate(${x * s}px,${y * s}px) scale(${r / tv('--lens')})`; ring.style.opacity = on || r > 4 ? 1 : 0; requestAnimationFrame(run); }; run();
""" + AT + """
const move = (e) => { [X, Y] = at(e, f); on = 1; }; f.addEventListener('pointermove', move); f.addEventListener('pointerdown', move); f.addEventListener('pointerleave', () => { X = 235; Y = 75; });""")

fx("ascii-wake", "Picture made of letters", "Pictures", "A landscape typed out in characters; the pointer leaves a wake where they swell and take their real color.", """
canvas{width:min(340px,90vw);aspect-ratio:17/11;display:block;border-radius:10px;touch-action:pan-y;cursor:crosshair}""",
"""<canvas role="img" aria-label="A lighthouse at dusk made of typed characters"></canvas>""",
PAINT + STILL + """
const W = 340, H = 220, c = document.querySelector('canvas'), g = c.getContext('2d'), CW = 6.8, CH = 10, cols = 50, rows = 22, small = document.createElement('canvas'); c.width = W * D; c.height = H * D; g.scale(D, D);
small.width = cols; small.height = rows; const sg = small.getContext('2d', { willReadFrequently: true }); sg.imageSmoothingQuality = 'high'; sg.drawImage(paint(W, H, 0), 0, 0, cols, rows); const px = sg.getImageData(0, 0, cols, rows).data, RAMP = ' .:-=+*coaO08#%@';
const cell = Array.from({ length: cols * rows }, (_, i) => { const [r, gg, b] = px.slice(i * 4, i * 4 + 3), l = (r * 0.3 + gg * 0.59 + b * 0.11) / 255; return { x: (i % cols) * CW + CW / 2, y: Math.floor(i / cols) * CH + CH / 2, l, col: `rgb(${[r, gg, b].map((v) => Math.min(255, v * 1.15 + 22) | 0)})`, heat: 0 }; });
""" + AT + """
let p = null, last = null, t = 0; const move = (e) => { last = p; p = at(e, c); const n = last ? Math.ceil(Math.hypot(p[0] - last[0], p[1] - last[1]) / 8) || 1 : 1, R = tv('--reach');
  for (let j = 1; j <= n; j++) { const x = last ? last[0] + ((p[0] - last[0]) * j) / n : p[0], y = last ? last[1] + ((p[1] - last[1]) * j) / n : p[1]; for (const q of cell) { const d = Math.hypot(q.x - x, q.y - y); if (d < R) q.heat = Math.max(q.heat, 1 - (d / R) ** 2); } } };
c.addEventListener('pointermove', move); c.addEventListener('pointerdown', move); c.addEventListener('pointerleave', () => (p = null));
const draw = () => { t++; g.fillStyle = '#12121a'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; const cool = Math.pow(0.02, 1 / (tv('--wake') * 60));
  for (const q of cell) { q.heat *= cool; const k = q.heat; g.fillStyle = k > 0.04 ? q.col : '#a9aec6'; g.globalAlpha = k > 0.04 ? 1 : 0.35 + q.l * 0.65; g.font = `${k > 0.04 ? 700 : 400} ${9 + k * 6}px ui-monospace,Menlo,Consolas,monospace`;
    const n = Math.min(15, Math.max(1, Math.round(q.l * 14 + k * 4 + (k > 0.1 && !still ? Math.sin(t * 0.3 + q.x) * 1.5 : 0)))); g.fillText(RAMP[n], q.x, q.y - k * 2); } g.globalAlpha = 1; requestAnimationFrame(draw); }; draw();""", dark=True)

fx("grid-zoom", "Tiles that lean in", "Pictures", "The picture is cut into tiles, and the ones near the pointer zoom in, with a soft trail behind it.", FRAME + ".f{touch-action:pan-y}",
"""<div><div class="f"><canvas role="img" aria-label="Desert mesas and saguaros"></canvas></div><p class="say">Sweep across it</p></div>""",
PAINT + STILL + """
const W = 320, H = 200, f = document.querySelector('.f'), c = f.querySelector('canvas'), g = c.getContext('2d'), pic = paint(W * 2, H * 2, 1), S = pic.width / W, T = 20; c.width = W * D; c.height = H * D; g.scale(D, D);
const tiles = []; for (let y = 0; y < H; y += T) for (let x = 0; x < W; x += T) tiles.push({ x, y, k: 0 });
""" + AT + """
let p = null; const move = (e) => (p = at(e, f)); f.addEventListener('pointermove', move); f.addEventListener('pointerdown', move); f.addEventListener('pointerleave', () => (p = null));
const draw = () => { g.drawImage(pic, 0, 0, W, H); const R = tv('--reach'), Z = tv('--zoom') - 1;
  for (const t of tiles) { const want = p ? Math.max(0, 1 - Math.hypot(t.x + T / 2 - p[0], t.y + T / 2 - p[1]) / R) : 0; t.k += (want - t.k) * (still ? 1 : want > t.k ? 0.3 : 0.05); if (t.k < 0.01) continue; // quick to swell, slow to settle: that is the trail
    const s = T / (1 + t.k * Z), o = (T - s) / 2, gap = Math.min(1, t.k * 3); g.fillStyle = '#fff6e4'; g.fillRect(t.x, t.y, T, T); g.drawImage(pic, (t.x + o) * S, (t.y + o) * S, s * S, s * S, t.x + gap / 2, t.y + gap / 2, T - gap, T - gap); }
  requestAnimationFrame(draw); }; draw();""")

fx("picture-in", "Picture that arrives", "Pictures", "While a picture is being made, dots twinkle in its place; then it sharpens from big blocks to fine detail.", FRAME + B1 + ".f{background:#17181f}",
"""<div><div class="f"><canvas role="img" aria-label="Picture"></canvas></div><button class="b1" type="button">Make another</button><p id="m" aria-live="polite" style="position:absolute;left:-9999px"></p></div>""",
PAINT + STILL + """
const W = 320, H = 200, c = document.querySelector('canvas'), g = c.getContext('2d'), m = document.getElementById('m'), T = 20; c.width = W * D; c.height = H * D; g.scale(D, D);
const names = ['a lighthouse at dusk', 'mesas and saguaros', 'pines under the moon', 'a misty forest lake', 'a boat at sunset', 'a sail in gold light']; let k = 5, t0, levels;
const make = () => { k = (k + 1) % 6; const pic = paint(W, H, k); levels = [T, T / 2, T / 4].map((b) => { const s = document.createElement('canvas'); s.width = W / b; s.height = H / b; const q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(pic, 0, 0, s.width, s.height); return [s, 1 / b]; }); levels.push([pic, D]); t0 = performance.now(); m.textContent = 'Making a picture'; c.setAttribute('aria-label', 'A picture is being made'); done = false; };
let done; const draw = (now) => { const t = now - t0, wait = tv('--wait'), len = tv('--sharpen'); g.fillStyle = '#17181f'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += T) for (let x = 0; x < W; x += T) { const late = (Math.hypot(x - W / 2, y - H / 2) / 190) * 0.45 + ((Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1 + 1) % 1 * 0.2, q = still ? (t > wait ? 1 : 0) : (t - wait) / len - late; // spreads from the middle, a little uneven
    if (q <= 0) { for (let i = 0; i < 4; i++) { const a = 0.2 + 0.6 * Math.max(0, Math.sin((still ? 0 : now * 0.003) + x * 0.045 - y * 0.03 + i * 1.7)) ** 3; g.fillStyle = `rgba(190,196,230,${a})`; g.fillRect(x + 4 + (i % 2) * 10, y + 4 + (i >> 1) * 10, 2, 2); } }
    else { const [s, r] = levels[Math.min(3, Math.floor(q * 10))]; g.imageSmoothingEnabled = r === D; g.drawImage(s, x * r, y * r, T * r, T * r, x, y, T, T); } }
  if (!done && t > wait + len) { done = true; m.textContent = 'Done: ' + names[k]; c.setAttribute('aria-label', names[k]); } requestAnimationFrame(draw); };
document.querySelector('button').addEventListener('click', make); make(); requestAnimationFrame(draw);""")

fx("shockwave", "Picture you can blow apart", "Pictures", "A picture made of two thousand chips: they dodge the pointer, a press sends a shockwave through them, and they fly home.", """
canvas{width:min(360px,94vw);aspect-ratio:9/6;display:block;touch-action:pan-y;cursor:pointer}canvas:focus-visible{outline:2px solid #fff;outline-offset:-4px;border-radius:10px}""",
"""<canvas tabindex="0" role="button" aria-label="A boat at sunset. Press to blow it apart"></canvas>""",
PAINT + STILL + """
const W = 360, H = 240, c = document.querySelector('canvas'), g = c.getContext('2d'), S = 5, pw = 60, ph = 36, s = document.createElement('canvas'); c.width = W * D; c.height = H * D; g.scale(D, D); s.width = pw; s.height = ph;
const sg = s.getContext('2d', { willReadFrequently: true }); sg.imageSmoothingQuality = 'high'; sg.drawImage(paint(pw * 6, ph * 6, 4), 0, 0, pw, ph); const px = sg.getImageData(0, 0, pw, ph).data;
const bits = Array.from({ length: pw * ph }, (_, i) => { const x = 30 + (i % pw) * S, y = 30 + Math.floor(i / pw) * S; return { hx: x, hy: y, x, y, vx: 0, vy: 0, c: `rgb(${px[i * 4]},${px[i * 4 + 1]},${px[i * 4 + 2]})` }; });
""" + AT + """
let p = null, wave = null; const boom = (x, y) => (wave = { x, y, r: 0 });
c.addEventListener('pointermove', (e) => (p = at(e, c))); c.addEventListener('pointerleave', () => (p = null)); c.addEventListener('pointerdown', (e) => boom(...at(e, c))); c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); boom(W / 2, H / 2); } });
const draw = () => { g.clearRect(0, 0, W, H); const home = tv('--home'), pow = still ? 0 : tv('--blast'); if (wave && (wave.r += 9) > 420) wave = null;
  for (const b of bits) { b.vx += (b.hx - b.x) * home; b.vy += (b.hy - b.y) * home;
    if (p && !still) { const dx = b.x - p[0], dy = b.y - p[1], d = Math.hypot(dx, dy) || 1; if (d < 38) { const f = (1 - d / 38) * 2.4; b.vx += (dx / d) * f; b.vy += (dy / d) * f; } }
    if (wave) { const dx = b.hx - wave.x, dy = b.hy - wave.y, d = Math.hypot(dx, dy) || 1; if (Math.abs(d - wave.r) < 9) { const f = pow * Math.max(0.15, 1 - d / 330); b.vx += (dx / d) * f + (Math.random() - 0.5) * f * 0.7; b.vy += (dy / d) * f + (Math.random() - 0.5) * f * 0.7; } }
    b.vx *= 0.88; b.vy *= 0.88; b.x += b.vx; b.y += b.vy; const z = Math.max(2, S + 0.4 - Math.hypot(b.vx, b.vy) * 0.25); g.fillStyle = b.c; g.fillRect(b.x, b.y, z, z); } requestAnimationFrame(draw); }; draw();""", dark=True)

fx("burn", "Burn through to the next", "Pictures", "Touch the picture and a hole burns through it, with a glowing, ragged edge, until the next one shows.", FRAME + ".f{cursor:pointer;border:0;padding:0;display:block}.f:focus-visible{outline:3px solid #4b63ff;outline-offset:3px}",
"""<div><button type="button" class="f" aria-label="Next picture"><canvas></canvas></button><p class="say" aria-live="polite">Touch it anywhere</p></div>""",
PAINT + STILL + """
const W = 320, H = 200, f = document.querySelector('.f'), c = f.querySelector('canvas'), g = c.getContext('2d'), say = document.querySelector('.say'), mw = 160, mh = 100; c.width = W * D; c.height = H * D; g.scale(D, D);
const layer = () => { const x = document.createElement('canvas'); x.width = mw; x.height = mh; return x; }, hole = layer(), edge = layer(), hg = hole.getContext('2d'), eg = edge.getContext('2d'), hi = hg.createImageData(mw, mh), ei = eg.createImageData(mw, mh);
const rnd = Array.from({ length: 1024 }, (_, i) => ((Math.sin(i * 127.1) * 43758.5) % 1 + 1) % 1), n1 = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, q = (a, b) => rnd[(a + b * 57) & 1023], s = (t) => t * t * (3 - 2 * t), U = s(u); return (q(X, Y) * (1 - U) + q(X + 1, Y) * U) * (1 - s(v)) + (q(X, Y + 1) * (1 - U) + q(X + 1, Y + 1) * U) * s(v); };
const rough = Float32Array.from({ length: mw * mh }, (_, i) => { const x = i % mw, y = Math.floor(i / mw); return n1(x / 14, y / 14) * 26 + n1(x / 5, y / 5) * 11 + n1(x / 2, y / 2) * 4; }), names = ['Lighthouse at dusk', 'Mesas at noon', 'Pines under the moon', 'Misty lake', 'Boat at sunset', 'Sail in gold light'], pics = names.map((_, i) => paint(W, H, i)), sheet = document.createElement('canvas'); sheet.width = W * D; sheet.height = H * D; const sg = sheet.getContext('2d');
let k = 0, fire = null; const show = () => { g.drawImage(pics[k], 0, 0, W, H); }; show();
const next = () => { k = (k + 1) % 6; say.textContent = names[k]; }, step = (t = performance.now()) => { fire.r += 1.1 * Math.min(4, (t - (fire.t || t - 17)) / 16.7) * tv('--speed') * (1 + fire.r / 90); fire.t = t; let left = 0; const [gr, gg, gb] = fire.glow;
  for (let i = 0; i < mw * mh; i++) { const x = i % mw, y = (i - x) / mw, d = Math.hypot(x - fire.x, y - fire.y) + rough[i] - fire.r, j = i * 4; hi.data[j + 3] = d > 0 ? 255 : 0; if (d > 0) left++; // d is how far this spot is from the fire
    const e = ei.data; if (d > 0 && d < 9) { const hot = d < 2.4; e[j] = hot ? gr : 28; e[j + 1] = hot ? gg : 16; e[j + 2] = hot ? gb : 10; e[j + 3] = hot ? 255 : 235 * (1 - (d - 2.4) / 6.6); } else e[j + 3] = 0; }
  hg.putImageData(hi, 0, 0); eg.putImageData(ei, 0, 0); sg.globalCompositeOperation = 'copy'; sg.drawImage(pics[k], 0, 0); sg.globalCompositeOperation = 'destination-in'; sg.drawImage(hole, 0, 0, sheet.width, sheet.height);
  g.drawImage(pics[(k + 1) % 6], 0, 0, W, H); g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10 * D; g.drawImage(sheet, 0, 0, W, H); g.restore(); g.save(); g.shadowColor = `rgb(${gr},${gg},${gb})`; g.shadowBlur = 8 * D; g.drawImage(edge, 0, 0, W, H); g.restore();
  if (left) requestAnimationFrame(step); else { next(); fire = null; show(); } };
f.addEventListener('click', (e) => { if (fire) return; if (still) { next(); show(); return; } const r = f.getBoundingClientRect(), key = e.detail === 0; const v = getComputedStyle(document.documentElement).getPropertyValue('--glow').trim(); fire = { x: key ? mw / 2 : ((e.clientX - r.left) / r.width) * mw, y: key ? mh / 2 : ((e.clientY - r.top) / r.height) * mh, r: 4, glow: [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) }; step(); });""")

fx("ribbed-glass", "Ribbed glass", "Pictures", "The picture sits behind ribbed glass, each rib bending it like a lens; the pointer presses the glass flat so you can see.", FRAME + ".f{touch-action:pan-y}",
"""<div><div class="f"><canvas role="img" aria-label="A misty forest lake behind ribbed glass"></canvas></div><p class="say">Press the glass flat to look in</p></div>""",
PAINT + STILL + """
const W = 320, H = 200, f = document.querySelector('.f'), c = f.querySelector('canvas'), g = c.getContext('2d'), pic = paint(W, H, 5); c.width = W * D; c.height = H * D; g.scale(D, D);
""" + AT + """
let p = null, x = 160, open = 0; const move = (e) => (p = at(e, f)); f.addEventListener('pointermove', move); f.addEventListener('pointerdown', move); f.addEventListener('pointerleave', () => (p = null));
const draw = () => { const R = tv('--rib'), B = tv('--bend'), k = still ? 1 : 0.12; open += ((p ? 1 : 0) - open) * k; if (p) x += (p[0] - x) * (still ? 1 : 0.2); g.drawImage(pic, 0, 0, W, H);
  for (let s = 0; s < W; s += R) { const mid = s + R / 2, near = open * Math.max(0, 1 - ((mid - x) / 78) ** 2), a = (1 - near); if (a < 0.02) continue;
    for (let i = 0; i < R; i++) { const u = (i + 0.5) / R - 0.5, src = mid + (i + 0.5 - R / 2) * (1 - a) + Math.asin(u * 1.98) * R * B * a * 0.9; g.drawImage(pic, Math.max(0, Math.min(W - 1, src)) * D, 0, D, H * D, s + i, 0, 1.4, H); } // one pixel column at a time: a half-cylinder squeezes the view at its edges
    const l = g.createLinearGradient(s, 0, s + R, 0); l.addColorStop(0, `rgba(20,12,4,${0.4 * a})`); l.addColorStop(0.25, `rgba(255,255,255,${0.32 * a})`); l.addColorStop(0.5, 'rgba(255,255,255,0)'); l.addColorStop(1, `rgba(20,12,4,${0.3 * a})`); g.fillStyle = l; g.fillRect(s, 0, R, H); }
  requestAnimationFrame(draw); }; draw();""")

# ---------- Galleries ----------
fx("ring-gallery", "Ring you can turn", "Galleries", "Pictures stand in a ring around you; throw it and it spins, slows and stops with one facing you.", """
body{overflow:hidden}.s{perspective:620px;width:100vw;height:190px;overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none}.s:active{cursor:grabbing}.r{position:absolute;left:50%;top:88px;transform-style:preserve-3d}
.r figure{position:absolute;margin:-62px -48px;width:96px;height:124px;border-radius:8px;overflow:hidden}.r canvas{width:100%;height:100%;display:block;pointer-events:none}
.nav{display:flex;gap:10px;justify-content:center;align-items:center;font-size:14px;font-weight:600}.nav button{width:34px;height:34px;border-radius:50%;border:1px solid #d5d1c5;background:#fff;cursor:pointer}.nav button:focus-visible{outline:2px solid #4b63ff;outline-offset:2px}.nav span{min-width:150px;text-align:center}""",
"""<div><div class="s" style="position:relative"><div class="r"></div></div><div class="nav"><button type="button" aria-label="Previous">‹</button><span aria-live="polite"></span><button type="button" aria-label="Next">›</button></div></div>""",
PAINT + STILL + """
const s = document.querySelector('.s'), ring = document.querySelector('.r'), say = document.querySelector('.nav span'), names = ['Lighthouse', 'Mesas', 'Moonlit pines', 'Misty lake', 'Sunset sail', 'Gold hour'], N = 12, STEP = 360 / N;
const cards = Array.from({ length: N }, (_, i) => { const e = document.createElement('figure'); e.append(paint(96, 124, i % 6)); ring.append(e); return e; });
let a = 0, v = still ? 0 : 0.6, drag = false, last = 0, goal = null, shown = -1;
const draw = () => { const R = tv('--radius'), F = tv('--loss'); if (!drag) { if (goal !== null) { a += (goal - a) * (still ? 1 : 0.14); if (Math.abs(goal - a) < 0.05) { a = goal; goal = null; v = 0; } } else if (v) { a += v; v *= F; if (Math.abs(v) < 0.12) goal = Math.round(a / STEP) * STEP; } } // the last bit of speed is spent settling on a picture
  ring.style.transform = `translateZ(${-R}px) rotateX(-5deg) rotateY(${a}deg)`; cards.forEach((e, i) => { const z = Math.cos(((i * STEP + a) * Math.PI) / 180); e.style.transform = `rotateY(${i * STEP}deg) translateZ(${R}px)`; e.style.filter = `brightness(${0.62 + 0.38 * Math.max(0, z)})`; e.style.opacity = z < -0.2 ? 0.35 : 1; });
  const at = (((Math.round(-a / STEP) % N) + N) % N) % 6; if (at !== shown && !drag && Math.abs(v) < 1) say.textContent = names[(shown = at)]; requestAnimationFrame(draw); };
s.addEventListener('pointerdown', (e) => { drag = true; goal = null; last = e.clientX; v = 0; s.setPointerCapture(e.pointerId); }); s.addEventListener('pointermove', (e) => { if (!drag) return; v = (e.clientX - last) * 0.32; a += v; last = e.clientX; });
const up = () => { if (!drag) return; drag = false; if (Math.abs(v) < 0.12 || still) goal = Math.round(a / STEP) * STEP; }; s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
const [prev, next] = document.querySelectorAll('.nav button'); prev.addEventListener('click', () => (goal = (Math.round((goal ?? a) / STEP) + 1) * STEP)); next.addEventListener('click', () => (goal = (Math.round((goal ?? a) / STEP) - 1) * STEP)); draw();""")

fx("tunnel", "Tunnel of pictures", "Galleries", "Pictures hang on all four walls and drift past; the pointer steers, and holding it down speeds you up.", """
body{overflow:hidden}.v{position:fixed;inset:0;perspective:240px;overflow:hidden;cursor:move;touch-action:pan-y;user-select:none}.w{position:absolute;left:50%;top:50%;transform-style:preserve-3d}
.w canvas{position:absolute;width:120px;height:90px;margin:-45px -60px;border-radius:4px}.v p{position:absolute;inset:auto 0 12px;margin:0;text-align:center;font-size:13px;color:#fff;text-shadow:0 1px 6px #000}""",
"""<div class="v" role="img" aria-label="A tunnel with landscapes on its walls"><div class="w"></div><p>Hold to go faster</p></div>""",
PAINT + STILL + """
const v = document.querySelector('.v'), w = document.querySelector('.w'), DEEP = 1400, pics = Array.from({ length: 6 }, (_, k) => paint(120, 90, k));
const items = Array.from({ length: 24 }, (_, i) => { const e = document.createElement('canvas'), s = pics[((i >> 2) + (i % 4) * 2) % 6]; e.width = s.width; e.height = s.height; e.getContext('2d').drawImage(s, 0, 0); w.append(e); return { e, side: i % 4, z: (((i >> 2) + (i % 4) * 0.27) / 6) * DEEP, off: (((i * 0.37) % 1) - 0.5) * 110 }; });
let x = 0, y = 0, gx = 0, gy = 0, sp = 0, fast = false; const steer = (e) => { gx = (e.clientX / innerWidth - 0.5) * 2; gy = (e.clientY / innerHeight - 0.5) * 2; };
v.addEventListener('pointermove', steer); v.addEventListener('pointerdown', (e) => { fast = true; steer(e); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) v.addEventListener(n, () => { fast = false; if (n === 'pointerleave') gx = gy = 0; });
const draw = () => { sp += ((still ? 0 : tv('--speed') * (fast ? 7 : 1)) - sp) * 0.06; x += (gx - x) * 0.07; y += (gy - y) * 0.07; w.style.transform = `rotateX(${y * -14}deg) rotateY(${x * 18}deg)`;
  for (const t of items) { t.z = (t.z - sp + DEEP) % DEEP; const z = 200 - t.z, far = t.z / DEEP; t.e.style.opacity = Math.min(1, (1 - far) * 1.5, (t.z + 20) / 60); // fades in from the dark, and out as it passes you
    t.e.style.transform = [`translate3d(-170px,${t.off}px,${z}px) rotateY(90deg)`, `translate3d(${t.off}px,-120px,${z}px) rotateX(-90deg)`, `translate3d(170px,${t.off}px,${z}px) rotateY(-90deg)`, `translate3d(${t.off}px,120px,${z}px) rotateX(90deg)`][t.side]; } requestAnimationFrame(draw); }; draw();""", dark=True)

fx("endless-wall", "Wall without edges", "Galleries", "Drag the wall any way you like and it never runs out; pictures nearest the middle stand a little taller.", """
body{overflow:hidden}.v{position:fixed;inset:0;overflow:hidden;cursor:grab;touch-action:none;user-select:none}.v:active{cursor:grabbing}.v:focus-visible{outline:3px solid #4b63ff;outline-offset:-3px}.v canvas{position:absolute;left:0;top:0;width:112px;height:84px;border-radius:8px;box-shadow:0 8px 18px -12px rgba(0,0,0,.6);will-change:transform}""",
"""<div class="v" tabindex="0" role="group" aria-label="Wall of landscapes. Drag it, or use the arrow keys"></div>""",
PAINT + STILL + """
const v = document.querySelector('.v'), CX = 124, CY = 96, cols = 6 * Math.ceil((Math.max(innerWidth, screen.width) / CX + 2) / 6), rows = 3 * Math.ceil((Math.max(innerHeight, screen.height) / CY + 2) / 3), pics = Array.from({ length: 6 }, (_, k) => paint(112, 84, k)), wrap = (n, m) => ((n % m) + m) % m;
const cards = Array.from({ length: cols * rows }, (_, i) => { const e = document.createElement('canvas'), s = pics[(i % cols + Math.floor(i / cols) * 2) % 6]; e.width = s.width; e.height = s.height; e.getContext('2d').drawImage(s, 0, 0); v.append(e); return { e, x: (i % cols) * CX, y: Math.floor(i / cols) * CY }; });
let x = 0, y = 0, vx = still ? 0 : 2, vy = still ? 0 : 1, last = null;
v.addEventListener('pointerdown', (e) => { last = [e.clientX, e.clientY]; vx = vy = 0; v.setPointerCapture(e.pointerId); }); v.addEventListener('pointermove', (e) => { if (!last) return; vx = e.clientX - last[0]; vy = e.clientY - last[1]; x += vx; y += vy; last = [e.clientX, e.clientY]; });
const up = () => (last = null); v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
v.addEventListener('keydown', (e) => { const d = { ArrowLeft: [9, 0], ArrowRight: [-9, 0], ArrowUp: [0, 9], ArrowDown: [0, -9] }[e.key]; if (d) { e.preventDefault(); [vx, vy] = still ? [0, 0] : d; if (still) { x += d[0] * 8; y += d[1] * 8; } } });
const draw = () => { if (!last) { x += vx; y += vy; const F = tv('--glide'); vx *= F; vy *= F; } const w = innerWidth, h = innerHeight, bulge = tv('--bulge');
  for (const c of cards) { const X = wrap(c.x + x, cols * CX) - CX, Y = wrap(c.y + y, rows * CY) - CY, d = Math.hypot(X + 56 - w / 2, Y + 42 - h / 2) / 230; c.e.style.transform = `translate(${X}px,${Y}px) scale(${1 + bulge * Math.max(-1, 0.6 - d)})`; c.e.style.zIndex = Math.round(100 - d * 50); } requestAnimationFrame(draw); }; draw();""")

# ---------- Paper ----------
fx("shred", "Shred it", "Paper", "Delete a note and it feeds through a shredder, comes out in strips and drops away; Undo tapes it back.", B1 + """
body{overflow:hidden}.m{position:relative;width:250px;height:204px;margin:0 auto}.in,.out{position:absolute;left:0;right:0;overflow:hidden}.in{top:0;height:88px}.out{top:98px;height:170px;overflow:visible;clip-path:inset(0 -40px -60px)}
.bar{position:absolute;left:-14px;right:-14px;top:80px;height:26px;border-radius:7px;background:#2b2d38;box-shadow:0 8px 14px -6px rgba(0,0,0,.45),inset 0 1px 0 #4a4d5c}.bar::before{content:"";position:absolute;left:12px;right:12px;top:7px;height:4px;border-radius:2px;background:#101118}.bar i{position:absolute;right:12px;bottom:5px;width:6px;height:6px;border-radius:50%;background:#59d38a}
.n{position:absolute;left:15px;top:6px;width:220px;height:92px;background:#fffdf4;box-shadow:0 2px 6px rgba(0,0,0,.16);padding:14px 16px}.n b{display:block;font-size:16px;white-space:nowrap}.n small{display:block;margin-top:6px;color:#5c5f69;font-size:13px;line-height:1.5}
.s{position:absolute;top:0;height:92px;overflow:hidden;transform-origin:50% 0;background:#fffdf4;box-shadow:0 2px 5px rgba(0,0,0,.18)}.s .n{top:0;box-shadow:none}.b1{position:relative;z-index:2;margin-top:0}""",
"""<div><div class="m"><div class="out" aria-hidden="true"></div><div class="in"><div class="n"><b>Gift ideas for Sam</b><small>Climbing chalk, a better hat</small></div></div><div class="bar" aria-hidden="true"><i></i></div></div><button class="b1" type="button">Shred the note</button><p id="m" aria-live="polite" style="position:absolute;left:-9999px"></p></div>""",
STILL + """
const note = document.querySelector('.in .n'), out = document.querySelector('.out'), btn = document.querySelector('button'), m = document.getElementById('m'); let gone = false, busy = false;
const strips = () => { const n = tv('--strips'), w = 220 / n; out.replaceChildren(...Array.from({ length: n }, (_, i) => { const s = document.createElement('div'), c = note.cloneNode(true); s.className = 's'; s.style.cssText = `left:${15 + i * w}px;width:${w - 1}px`; c.style.left = -i * w + 'px'; s.append(c); return s; })); return [...out.children]; };
const wait = (a) => a.finished.catch(() => {});
btn.addEventListener('click', async () => { if (busy) return; busy = true; const t = still ? 1 : tv('--feed');
  if (!gone) { const all = strips(); m.textContent = 'Note shredded'; // each strip is a slice of the same note, so the words are really cut up
    all.forEach((s) => (s.style.transform = 'translateY(-94px)')); note.animate([{ transform: 'none' }, { transform: 'translateY(94px)' }], { duration: t, easing: 'linear', fill: 'forwards' });
    await Promise.all(all.map((s, i) => { const lean = ((i * 37) % 13) - 6; return wait(s.animate([{ transform: 'translateY(-94px)' }, { transform: `translateY(${-2 + ((i * 29) % 9)}px) rotate(${lean * 0.5}deg)` }], { duration: t, easing: 'linear', fill: 'forwards' })); }));
    await Promise.all(all.map((s, i) => { const lean = ((i * 37) % 13) - 6; return wait(s.animate([{ transform: `translateY(${-2 + ((i * 29) % 9)}px) rotate(${lean * 0.5}deg)`, opacity: 1 }, { opacity: 1, offset: 0.5 }, { transform: `translate(${lean * 7}px,${150 + ((i * 53) % 40)}px) rotate(${lean * 9}deg)`, opacity: 0 }], { duration: still ? 1 : 750, delay: still ? 0 : (i * 31) % 160, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' })); }));
    out.replaceChildren(); btn.textContent = 'Undo'; gone = true;
  } else { m.textContent = 'Note is back'; await wait(note.animate([{ transform: 'translateY(94px)' }, { transform: 'none' }], { duration: still ? 1 : 420, easing: 'cubic-bezier(.2,1.2,.3,1)', fill: 'forwards' })); btn.textContent = 'Shred the note'; gone = false; } busy = false; });""")

fx("paper-plane", "Note that flies off", "Paper", "Send a note and it folds itself into a paper plane, loops once and leaves.", B1 + """
body{overflow:hidden}svg{display:block;width:min(360px,96vw);height:210px;overflow:visible}.b1{margin-top:4px;min-width:150px}.b1:disabled{background:#2f8f5b}.tr{fill:none;stroke:var(--trail);stroke-width:2;stroke-dasharray:2 7;stroke-linecap:round}""",
"""<div><svg viewBox="0 0 360 210" aria-hidden="true"><path class="tr"/><ellipse class="sh" cx="180" cy="188" rx="40" ry="5" fill="#1c1d22" opacity=".12"/><g class="p"><polygon fill="#fffef8"/><polygon fill="#fffef8"/><polygon fill="#d9d4c4"/><polygon fill="#c8c2af"/><g class="w" stroke="#8a8d96" stroke-width="3" stroke-linecap="round"><path d="M-34-34h40M-34-18h66M-34-6h58M-34 6h64M-34 18h34"/></g></g></svg><button class="b1" type="button">Send the note</button><p id="m" aria-live="polite" style="position:absolute;left:-9999px"></p></div>""",
STILL + """
const p = document.querySelector('.p'), poly = p.querySelectorAll('polygon'), words = p.querySelector('.w'), tr = document.querySelector('.tr'), sh = document.querySelector('.sh'), btn = document.querySelector('button'), m = document.getElementById('m');
// left half and left flap at each fold: flat sheet, top corners folded in, wings down. The right side is the mirror image.
const HALF = [[[-46, -56], [0, -56], [0, 56], [-46, 56]], [[-46, -10], [0, -56], [0, 56], [-46, 56]], [[-32, 40], [0, -50], [-6, 34], [-19, 37]]], FLAP = [[[-46, -10], [0, -56], [-46, -10]], [[-46, -10], [0, -56], [0, -10]], [[-6, 34], [0, -50], [0, 46]]];
const mix = (S, t) => { const i = Math.min(1, Math.floor(t)), k = t - i, e = k * k * (3 - 2 * k); return S[i].map((q, j) => [q[0] + (S[i + 1][j][0] - q[0]) * e, q[1] + (S[i + 1][j][1] - q[1]) * e]); };
const fold = (t) => { const h = mix(HALF, t), f = mix(FLAP, t), s = (P, d) => P.map(([x, y]) => `${x * d},${y}`).join(' '); [s(h, 1), s(h, -1), s(f, 1), s(f, -1)].forEach((v, i) => poly[i].setAttribute('points', v)); words.setAttribute('opacity', Math.max(0, 1 - t * 1.4)); };
const place = (x, y, a, s) => { p.setAttribute('transform', `translate(${x},${y}) rotate(${a}) scale(${s})`); sh.setAttribute('cx', x); sh.setAttribute('opacity', 0.12 * Math.max(0, Math.min(1, y / 110)) * s); };
const road = document.createElementNS('http://www.w3.org/2000/svg', 'path'); road.setAttribute('d', 'M180 110C200 60 262 70 268 116C273 160 216 166 212 122C206 60 290 30 420 -30'); const L = road.getTotalLength();
const frames = (ms, f) => new Promise((ok) => { const t0 = performance.now(), go = (n) => { const k = Math.max(0, Math.min(1, (n - t0) / ms)); f(k); k < 1 ? requestAnimationFrame(go) : ok(); }; requestAnimationFrame(go); });
const rest = () => { fold(0); place(180, 110, 0, 1); tr.setAttribute('d', ''); }; rest();
btn.addEventListener('click', async () => { btn.disabled = true; btn.textContent = 'Sending'; if (!still) { await frames(tv('--fold'), (k) => { fold(k * 2); place(180, 110, 0, 1 - 0.3 * k); });
    let d = ''; await frames(tv('--flight'), (k) => { const e = k * k * (2 - k), q = road.getPointAtLength(e * L), r = road.getPointAtLength(Math.min(L, e * L + 1)), b = road.getPointAtLength(Math.max(0, Math.min(L, e * L + 1) - 1)); place(q.x, q.y, (Math.atan2(r.y - b.y, r.x - b.x) * 180) / Math.PI + 90, 0.7); d += `${d ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; tr.setAttribute('d', d); }); }
  btn.textContent = m.textContent = 'On its way'; p.setAttribute('opacity', 0); setTimeout(() => { rest(); if (!still) p.animate([{ opacity: 0 }, { opacity: 1 }], 400); p.setAttribute('opacity', 1); btn.disabled = false; btn.textContent = 'Send the note'; }, 1500); });""")

fx("pop-up-card", "Card that pops up", "Paper", "Open the card and a paper street stands up inside it; drag to open it slowly and watch it unfold.", """
body{overflow:hidden}.c{position:relative;width:min(340px,94vw);height:236px;perspective:760px;cursor:grab;touch-action:none;user-select:none;border:0;padding:0;background:none;display:block;border-radius:12px}.c:focus-visible{outline:2px solid #4b63ff;outline-offset:-2px}
.b,.b *{position:absolute;transform-style:preserve-3d}.b{left:50%;top:104px;width:220px;height:118px;margin-left:-110px;transform:rotateX(58deg) rotateZ(var(--spin,-7deg));background:#7fb06a;box-shadow:0 26px 30px -12px rgba(40,30,20,.35)}
.l{bottom:auto;transform-origin:50% 100%;transform:rotateX(var(--a))}.wall{left:0;bottom:118px;width:220px;height:118px;background:#a9d7ee}.wall svg,.l svg{position:absolute;left:0;top:0;width:100%;height:100%}
.front{inset:0;background:#c8412f;transform:rotateX(180deg) translateZ(1px);display:grid;place-content:center;text-align:center;color:#fff4dc}.front b,.front span{position:static;display:block}.front b{font-size:24px;line-height:1.1}.front span{font-size:12px;margin-top:4px}
.say{position:absolute;left:0;right:0;bottom:8px;text-align:center;font-weight:700;font-size:12px;color:#1f3a17;transform:translateZ(1px)}""",
"""<div class="c" role="button" tabindex="0" aria-expanded="false" aria-label="Open the block party card"><div class="b"><p class="say" style="margin:0">Saturday, 4 pm, bring a chair</p>
<div class="l wall"><svg viewBox="0 0 220 118"><circle cx="176" cy="30" r="14" fill="#fff3b8"/><path d="M20 38q8-14 20-6 12-8 20 6zM96 24q7-11 17-5 10-6 17 5z" fill="#fff"/><path d="M0 118V84l40-16 46 18 50-22 44 20 40-12v46z" fill="#8dbd9b"/></svg><div class="front"><b>Block party</b><span>You are invited</span></div></div>
<div class="l" style="left:14px;top:-52px;width:192px;height:78px"><svg viewBox="0 0 192 78"><path d="M4 78V34l22-20 22 20v44z" fill="#e8a33a"/><path d="M52 78V24h40v54z" fill="#d9634a"/><path d="M48 24h48l-6-9H54z" fill="#8f3526"/><path d="M98 78V38l20-18 20 18v40z" fill="#5d86b8"/><path d="M144 78V30h42v48z" fill="#f0dfb8"/><path d="M140 30h50v-7h-50z" fill="#a8844a"/><path fill="#fff6d8" d="M14 42h9v11h-9zM29 42h9v11h-9zM60 34h9v11h-9zM75 34h9v11h-9zM60 52h9v11h-9zM106 44h8v10h-8zM122 44h8v10h-8zM152 40h10v10h-10zM168 40h10v10h-10z"/><path fill="#3a2a24" d="M21 60h10v18H21zM75 58h10v20H75zM113 60h10v18h-10zM160 58h11v20h-11z"/></svg></div>
<div class="l" style="left:6px;top:8px;width:208px;height:50px"><svg viewBox="0 0 208 50"><path d="M4 4q50 22 100 4t100-4" fill="none" stroke="#fff8e6" stroke-width="1.5"/><path d="m22 11 12 3-8 10z" fill="#c8412f"/><path d="m50 16 12 0-6 11z" fill="#f2c94c"/><path d="m84 14 12-3-3 12z" fill="#2f6fb0"/><path d="m116 6 12-1-5 12z" fill="#c8412f"/><path d="m150 3h12l-6 11z" fill="#f2c94c"/><path d="m178 3h12l-6 11z" fill="#2f6fb0"/><path d="M3 2h3v48H3zM202 2h3v48h-3z" fill="#5b4a3a"/></svg></div>
<div class="l" style="left:22px;top:24px;width:176px;height:46px"><svg viewBox="0 0 176 46"><path d="M14 46V34h4v12zM156 46V32h4v14z" fill="#6b4a2f"/><circle cx="16" cy="22" r="15" fill="#3f8a4c"/><circle cx="158" cy="19" r="17" fill="#3f8a4c"/><path d="M58 46l4-20h52l4 20z" fill="#fff8ea"/><path d="M56 26h64v5H56z" fill="#c8412f"/><path d="M72 26v-7h10v7zM92 26q0-9 7-9t7 9z" fill="#f2c94c"/></svg></div></div></div>""",
STILL + """
const c = document.querySelector('.c'), card = c.querySelector('.b'); let o = 0, goal = 0, v = 0, y0 = null, from = 0, moved = false, raf = 0;
const draw = () => { card.style.setProperty('--a', -180 + 90 * o + 'deg'); card.style.setProperty('--spin', -7 + 3 * o + 'deg'); }; // every piece keeps the same angle as the back wall: that is how a real pop-up works
const run = () => { if (still) { o = goal; } else if (y0 === null) { v = (v + (goal - o) * tv('--snap')) * 0.82; o += v; if (o < 0) { o = 0; v *= -0.3; } } else o += (goal - o) * 0.35; draw(); raf = y0 !== null || Math.abs(goal - o) > 0.001 || Math.abs(v) > 0.001 ? requestAnimationFrame(run) : 0; };
const to = (g) => { goal = g; if (!raf) raf = requestAnimationFrame(run); }, set = (on) => { c.setAttribute('aria-expanded', on); c.setAttribute('aria-label', on ? 'Close the block party card' : 'Open the block party card'); to(on ? 1 : 0); };
c.addEventListener('pointerdown', (e) => { y0 = e.clientY; from = o; moved = false; c.setPointerCapture(e.pointerId); }); c.addEventListener('pointermove', (e) => { if (y0 === null) return; const d = y0 - e.clientY; if (Math.abs(d) > 4) moved = true; if (moved) to(Math.max(0, Math.min(1.08, from + d / 130))); });
const up = () => { if (y0 === null) return; y0 = null; v = 0; if (moved) set(from > 0.5 ? goal > 0.8 : goal > 0.25); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
const flip = () => set(c.getAttribute('aria-expanded') !== 'true'); c.addEventListener('click', () => { if (moved) moved = false; else flip(); }); c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } }); draw(); setTimeout(() => { if (!moved && goal === 0) set(true); }, 700);""")

fx("paper-dial", "Paper dial", "Paper", "A scalloped paper dial you turn by hand; it clicks over degree by degree and the room warms with it.", """
body{overflow:hidden;transition:background .5s;background:color-mix(in srgb,var(--warm) calc(var(--t,.5)*42%),color-mix(in srgb,var(--cool) calc((1 - var(--t,.5))*42%),#f6f5f1))}
.d{position:relative;width:230px;height:230px;touch-action:none;cursor:grab;border-radius:50%;user-select:none}.d:active{cursor:grabbing}.d:focus-visible{outline:3px solid #1c1d22;outline-offset:6px}.d>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.turn{filter:drop-shadow(0 7px 6px rgba(40,20,10,.32))}.hub{filter:drop-shadow(0 5px 5px rgba(40,20,10,.35))}
.v{position:absolute;inset:0;display:grid;place-content:center;text-align:center;pointer-events:none}.v b{font-size:46px;line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.v span{font-size:13px;margin-top:4px;color:#5c5f69}""",
"""<div class="d" role="slider" tabindex="0" aria-label="Bedroom temperature" aria-valuemin="60" aria-valuemax="80"><svg class="turn" viewBox="-115 -115 230 230" aria-hidden="true"><path class="sc"/><path d="M-9-79 0-94 9-79z" fill="#fffdf4"/><g class="tk" stroke="#fffdf4" stroke-width="3" stroke-linecap="round" opacity=".55"></g></svg><svg class="hub" viewBox="-115 -115 230 230" aria-hidden="true"><circle r="66" fill="#fffdf4"/></svg><div class="v"><b></b><span>Bedroom</span></div></div>""",
STILL + """
const d = document.querySelector('.d'), turn = d.querySelector('.turn'), sc = d.querySelector('.sc'), num = d.querySelector('b'), LO = 60, HI = 80, ARC = 270;
let path = ''; const N = 26; for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, x = Math.cos(a) * 98, y = Math.sin(a) * 98; path += i ? `A12.4 12.4 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}` : `M${x} ${y}`; } sc.setAttribute('d', path + 'Z');
d.querySelector('.tk').innerHTML = Array.from({ length: 21 }, (_, i) => { const a = ((i / 20) * ARC * Math.PI) / 180; return i ? `<path d="M${Math.sin(a) * 76} ${-Math.cos(a) * 76}L${Math.sin(a) * 84} ${-Math.cos(a) * 84}"/>` : ''; }).join('');
let val = 68, raw = 68, shown = 68, v = 0, last = null, raf = 0; const ang = (x) => ((x - (LO + HI) / 2) / (HI - LO)) * ARC;
const paint = () => { turn.style.transform = `rotate(${ang(shown)}deg)`; const t = Math.max(0, Math.min(1, (shown - LO) / (HI - LO))); document.body.style.setProperty('--t', t); sc.setAttribute('fill', `color-mix(in srgb, var(--warm) ${t * 100}%, var(--cool))`); };
const run = () => { if (still) shown = val; else { v = (v + (val - shown) * 0.2) * tv('--spring'); shown += v; } paint(); raf = Math.abs(val - shown) > 0.004 || Math.abs(v) > 0.004 ? requestAnimationFrame(run) : 0; };
const set = (x) => { raw = Math.max(LO, Math.min(HI, x)); const n = Math.round(raw); if (n !== val) navigator.vibrate?.(8); val = n; num.textContent = n + '°F'; d.setAttribute('aria-valuenow', n); d.setAttribute('aria-valuetext', n + ' degrees'); if (!raf) raf = requestAnimationFrame(run); };
const at = (e) => { const r = d.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
d.addEventListener('pointerdown', (e) => { last = at(e); raw = val; d.setPointerCapture(e.pointerId); }); d.addEventListener('pointermove', (e) => { if (last === null) return; const a = at(e), by = ((a - last + 540) % 360) - 180; last = a; set(raw + (by / ARC) * (HI - LO)); }); // only the change in angle counts, so you can grab it anywhere
const up = () => (last = null); d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
d.addEventListener('keydown', (e) => { const n = { ArrowRight: val + 1, ArrowUp: val + 1, ArrowLeft: val - 1, ArrowDown: val - 1, PageUp: val + 5, PageDown: val - 5, Home: LO, End: HI }[e.key]; if (n !== undefined) { e.preventDefault(); set(n); } }); set(68); paint();""")

# ---------- things you throw, sign, hold ----------
fx("slingshot", "Slingshot button", "Buttons", "Pull the ball back on its band and let go: it flies, bounces off the walls and rolls home.", """
body{overflow:hidden}svg{position:fixed;inset:0;width:100%;height:100%;touch-action:none}.ball{cursor:grab;outline:none}.ball:active{cursor:grabbing}.ball:focus-visible{outline:none}.ball:focus-visible circle{stroke:#1c1d22;stroke-width:3}text{font-weight:600;font-size:13px;fill:#6b6e78;text-anchor:middle}""",
"""<svg><path class="band" fill="none" stroke="#7a3b22" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g class="posts" fill="#3a3d49"><rect width="9" height="46" rx="4.5"/><rect width="9" height="46" rx="4.5"/></g><path class="aim" fill="none" stroke="#a9acb6" stroke-width="3" stroke-dasharray="0 11" stroke-linecap="round"/><g class="ball" tabindex="0" role="button" aria-label="Launch"><circle r="22" fill="var(--ball)"/><path d="M-5 7 0-8 5 7 0 4z" fill="#fff"/></g><text>Pull the ball down, then let go</text></svg>""",
STILL + """
const svg = document.querySelector('svg'), band = svg.querySelector('.band'), ball = svg.querySelector('.ball'), aim = svg.querySelector('.aim'), posts = svg.querySelectorAll('.posts rect'), text = svg.querySelector('text');
let W, H, hx, hy, x, y, vx = 0, vy = 0, state = 'rest', n = 0, spin = 0; const size = () => { W = innerWidth; H = innerHeight; hx = W / 2; hy = H * 0.52; posts[0].setAttribute('x', hx - 54); posts[1].setAttribute('x', hx + 45); posts.forEach((p) => p.setAttribute('y', hy - 8)); text.setAttribute('x', hx); text.setAttribute('y', H - 14); if (state === 'rest') { x = hx; y = hy; } }; size(); addEventListener('resize', size);
const MAX = 84, draw = () => { const on = state === 'pull' || state === 'rest', bx = on ? x : hx, by = on ? y : hy + Math.sin(n * 0.9) * 16 * Math.exp(-n / 9); band.setAttribute('d', `M${hx - 49} ${hy}Q${bx - 26} ${by + (on ? 14 : 0)} ${bx} ${by + (on ? 20 : 0)}Q${bx + 26} ${by + (on ? 14 : 0)} ${hx + 49} ${hy}`);
  const shake = state === 'pull' && !still && Math.hypot(x - hx, y - hy) > MAX - 3 ? Math.random() * 2 - 1 : 0; ball.setAttribute('transform', `translate(${x + shake},${y}) rotate(${spin})`);
  if (state === 'pull') { let px = x, py = y, ax = (hx - x) * 0.2 * tv('--power'), ay = (hy - y) * 0.2 * tv('--power'), d = `M${px} ${py}`; for (let i = 0; i < 16; i++) { ay += 0.45; px += ax; py += ay; d += `L${px} ${py}`; } aim.setAttribute('d', d); } else aim.setAttribute('d', ''); };
const go = () => { state = 'fly'; n = 0; vx = (hx - x) * 0.2 * tv('--power'); vy = (hy - y) * 0.2 * tv('--power'); }, home = () => { state = 'home'; n = 0; };
const step = () => { n++; if (state === 'fly') { vy += 0.45; x += vx; y += vy; spin += vx * 2; const B = tv('--bounce'); if (x < 22 || x > W - 22) { x = Math.max(22, Math.min(W - 22, x)); vx *= -B; } if (y < 22) { y = 22; vy *= -B; } if (y > H - 22) { y = H - 22; vy *= -B; vx *= 0.94; } if (n > 170 || (n > 30 && Math.hypot(vx, vy) < 0.7 && y > H - 24)) home(); }
  if (state === 'home') { x += (hx - x) * 0.1; y += (hy - y) * 0.1; spin *= 0.86; if (Math.hypot(hx - x, hy - y) < 0.4) { x = hx; y = hy; spin = 0; state = 'rest'; } } draw(); requestAnimationFrame(step); };
ball.addEventListener('pointerdown', (e) => { state = 'pull'; spin = 0; ball.setPointerCapture(e.pointerId); }); ball.addEventListener('pointermove', (e) => { if (state !== 'pull') return; const dx = e.clientX - hx, dy = e.clientY - hy, d = Math.hypot(dx, dy), k = d > MAX ? MAX / d : 1; x = hx + dx * k; y = hy + dy * k; });
const up = () => { if (state !== 'pull') return; Math.hypot(x - hx, y - hy) < 12 || still ? home() : go(); }; ball.addEventListener('pointerup', up); ball.addEventListener('pointercancel', up);
ball.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (state !== 'rest' || still) return; x = hx - 34; y = hy + 62; go(); }); step();""")

fx("drop-slot", "Drop it in the slot", "Pointer", "Drag the photo and it swings behind your hand; the slot lights as you near it, and the photo snaps in with a bounce.", """
body{overflow:hidden}.w{position:relative;width:min(340px,92vw);height:220px;touch-action:none}.slot,.p{position:absolute;width:104px;height:104px;border-radius:16px}.slot{right:12px;top:58px;border:2px dashed #bdb8a9;display:grid;place-items:center;text-align:center;font-size:13px;color:#7b7e88;transition:border-color .2s,background .2s,scale .3s cubic-bezier(.2,1.6,.4,1)}.slot.near{border-color:var(--lit);background:color-mix(in srgb,var(--lit) 12%,transparent);scale:1.06}
.p{left:12px;top:58px;padding:0;border:0;background:none;cursor:grab;transform-origin:50% 12%;will-change:transform}.p:active{cursor:grabbing}.p:focus-visible{outline:3px solid #4b63ff;outline-offset:3px}.p canvas{width:100%;height:100%;border-radius:16px;display:block;pointer-events:none;box-shadow:0 12px 20px -10px rgba(0,0,0,.5)}.w p{position:absolute;left:0;right:0;bottom:-4px;margin:0;text-align:center;font-size:13px;color:#6b6e78}""",
"""<div class="w"><div class="slot">Drop it<br>here</div><button type="button" class="p" aria-label="Photo. Press Enter to put it in the slot"></button><p aria-live="polite">Drag the photo across</p></div>""",
PAINT + STILL + """
const w = document.querySelector('.w'), slot = w.querySelector('.slot'), p = w.querySelector('.p'), say = w.querySelector('p'); p.append(paint(104, 104, 4));
let x = 0, y = 0, tx = 0, ty = 0, vx = 0, vy = 0, a = 0, va = 0, drag = null, inside = false; const goal = () => [w.clientWidth - 24 - 104, 0], near = () => Math.hypot(x - goal()[0], y - goal()[1]) < 62;
const put = (on) => { inside = on; [tx, ty] = on ? goal() : [0, 0]; say.textContent = on ? 'Added to the album' : 'Drag the photo across'; p.setAttribute('aria-label', `Photo. Press Enter to ${on ? 'take it out' : 'put it in the slot'}`); };
const step = () => { const px = x; if (still) { x = tx; y = ty; } else if (drag) { x += (tx - x) * 0.35; y += (ty - y) * 0.35; vx = vy = 0; } else { vx = (vx + (tx - x) * 0.16) * tv('--spring'); vy = (vy + (ty - y) * 0.16) * tv('--spring'); x += vx; y += vy; }
  va = (va + ((still ? 0 : (x - px) * -tv('--swing')) - a) * 0.12) * 0.86; a += va; p.style.transform = `translate(${x}px,${y}px) rotate(${a}deg) scale(${drag ? 1.06 : 1})`; slot.classList.toggle('near', !!drag && near()); requestAnimationFrame(step); }; // it hangs from the top, so it swings against the move
p.addEventListener('pointerdown', (e) => { drag = { x: e.clientX - x, y: e.clientY - y, sx: e.clientX, sy: e.clientY }; p.setPointerCapture(e.pointerId); }); p.addEventListener('pointermove', (e) => { if (!drag) return; tx = e.clientX - drag.x; ty = e.clientY - drag.y; });
const up = () => { if (!drag) return; drag = null; put(near()); }; p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up); p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put(!inside); } }); addEventListener('resize', () => put(inside)); step();""")

fx("signature", "Signature that rewinds", "Details", "Ink thins as you write faster and pools as you slow down; Clear takes it back stroke by stroke.", """
.s{width:min(350px,92vw);background:#fff;border:1px solid #dedbd2;border-radius:14px;padding:14px;position:relative}canvas{width:100%;height:150px;display:block;touch-action:none;cursor:crosshair}.ln{position:absolute;left:26px;right:26px;top:126px;border-top:1.5px solid #d6d3ca;pointer-events:none}.ln::before{content:"×";position:absolute;left:0;bottom:2px;color:#a3a6ae;font-size:18px}
.r{display:flex;justify-content:space-between;align-items:center;font-size:14px;color:#5c5f69;min-height:36px}.r b{color:#2f7a4b}.r button{padding:8px 14px;border-radius:999px;border:1px solid #d6d3ca;background:#fff;font-weight:600;cursor:pointer}.r button:disabled{opacity:.4;cursor:default}""",
"""<div class="s"><canvas role="img" aria-label="Signature pad"></canvas><div class="ln"></div><div class="r"><span aria-live="polite">Sign with a finger or the mouse</span><button type="button" disabled>Clear</button></div></div>""",
STILL + """
const c = document.querySelector('canvas'), g = c.getContext('2d'), say = document.querySelector('.r span'), btn = document.querySelector('button'), D = devicePixelRatio || 1; let strokes = [], cur = null, timer, back = false;
const fit = () => { c.width = c.clientWidth * D; c.height = 150 * D; all(); }, seg = (a, b) => { g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink'); g.lineCap = 'round'; g.lineWidth = b[2]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
const all = () => { g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, c.width, c.height); for (const s of strokes) for (let i = 1; i < s.length; i++) seg(s[i - 1], s[i]); };
const at = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
c.addEventListener('pointerdown', (e) => { if (back) return; clearTimeout(timer); const [x, y] = at(e); cur = [[x, y, tv('--nib'), e.timeStamp], [x + 0.1, y, tv('--nib') * 0.9, e.timeStamp]]; strokes.push(cur); seg(cur[0], cur[1]); c.setPointerCapture(e.pointerId); btn.disabled = false; say.textContent = 'Signing'; });
c.addEventListener('pointermove', (e) => { if (!cur) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = cur[cur.length - 1], [mx, my] = at(q), x = p[0] + (mx - p[0]) * 0.6, y = p[1] + (my - p[1]) * 0.6, d = Math.hypot(x - p[0], y - p[1]); if (d < 0.6) continue;
  const speed = d / Math.max(1, q.timeStamp - p[3]), w = p[2] + (tv('--nib') / (1 + speed * tv('--thin')) - p[2]) * 0.3, n = [x, y, Math.max(0.8, w), q.timeStamp]; cur.push(n); seg(p, n); } }); // the width drifts toward what the speed asks for, so it never jumps
const up = () => { if (!cur) return; cur = null; timer = setTimeout(() => (say.innerHTML = '<b>Signed</b>'), 900); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
btn.addEventListener('click', () => { clearTimeout(timer); btn.disabled = true; back = true; const total = strokes.reduce((n, s) => n + s.length, 0), per = Math.max(1, Math.ceil(total / (still ? 1 : 36))); (function pop() { for (let i = 0; i < per && strokes.length; i++) { const s = strokes[strokes.length - 1]; s.pop(); if (s.length < 2) strokes.pop(); } all(); if (strokes.length) requestAnimationFrame(pop); else { back = false; say.textContent = 'Sign with a finger or the mouse'; } })(); });
addEventListener('resize', fit); fit();""")

fx("reactions", "Reactions that fly home", "Details", "Pick a reaction and it arcs from the picker down to the message, where the count rolls up.", """
body{overflow:hidden}.m{position:relative;width:min(300px,88vw);padding-top:62px}.msg{background:#fff;border:1px solid #dedbd2;border-radius:18px 18px 18px 5px;padding:13px 16px;font-size:15px}.pk{position:absolute;left:0;top:0;display:flex;gap:2px;padding:6px 10px;border-radius:999px;background:#fff;border:1px solid #dedbd2;box-shadow:0 10px 24px -14px rgba(0,0,0,.4)}
.pk button{width:36px;height:36px;padding:4px;border:0;background:none;cursor:pointer;border-radius:50%;transform-origin:50% 90%;transition:transform .25s cubic-bezier(.2,1.6,.4,1)}.pk button:focus-visible{outline:2px solid #4b63ff}svg{display:block;width:100%;height:100%}.fly{position:absolute;left:0;top:0;width:30px;height:30px;pointer-events:none}
.got{display:flex;gap:6px;margin-top:8px;min-height:32px}.got button{display:flex;align-items:center;gap:5px;height:32px;padding:0 10px;border-radius:999px;border:1px solid #dedbd2;background:#fff;font-weight:600;font-size:14px;cursor:pointer}.got button.me{border-color:#4b63ff;background:#eef0ff;color:#3447c9}.got svg{width:18px;height:18px}.got span{display:inline-block}""",
"""<div class="m"><div class="pk" role="group" aria-label="React"></div><div class="msg">The new trail map is up, and the bridge is open again.</div><div class="got" role="group" aria-label="Reactions"></div></div>""",
STILL + """
const m = document.querySelector('.m'), pk = m.querySelector('.pk'), got = m.querySelector('.got'), ART = { Heart: '<path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 3-2 7-10 13z" fill="#e5484d"/>', Star: '<path d="m12 2 3 6.6 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z" fill="#f2b01e"/>', Boot: '<path d="M7 2h7v9l6 3c2 1 2 3 2 5H4V9z" fill="#9a5b34"/><path d="M3 19h20v3H3z" fill="#4a2c1a"/><path d="M9 6h5M9 9h5" stroke="#f3dcc0" stroke-width="1.500"/>', Tree: '<path d="M12 1 5 10h3l-5 8h18l-5-8h3z" fill="#2f8f5b"/><path d="M10.500 18h3v5h-3z" fill="#7a4a2a"/>', Sun: '<circle cx="12" cy="12" r="5.500" fill="#ff8a3c"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2" stroke="#ff8a3c" stroke-width="2.200" stroke-linecap="round"/>' }, svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ART[k]}</svg>`, n = { Heart: 3, Boot: 1 }, mine = new Set();
const chip = (k) => { let b = got.querySelector(`[data-k=${k}]`); if (!n[k]) { b?.remove(); return null; } if (!b) { b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.innerHTML = svg(k) + '<span></span>'; b.onclick = () => pick(k, null); got.append(b); } const s = b.lastElementChild; if (s.textContent !== String(n[k])) { const up = +s.textContent < n[k]; s.textContent = n[k]; if (!still) s.animate([{ transform: `translateY(${up ? 12 : -12}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,1.4,.4,1)' }); } b.classList.toggle('me', mine.has(k)); b.setAttribute('aria-pressed', mine.has(k)); b.setAttribute('aria-label', `${k}, ${n[k]}`); return b; };
const pick = (k, from) => { if (mine.has(k)) { mine.delete(k); n[k]--; chip(k); return; } mine.add(k); n[k] = (n[k] || 0) + 1; if (!from || still) { chip(k); return; }
  const fresh = !got.querySelector(`[data-k=${k}]`), b = fresh ? chip(k) : got.querySelector(`[data-k=${k}]`), r = m.getBoundingClientRect(), a = from.getBoundingClientRect(), z = b.firstElementChild.getBoundingClientRect(); if (fresh) b.style.visibility = 'hidden'; const f = document.createElement('div'); f.className = 'fly'; f.innerHTML = svg(k); m.append(f);
  const x0 = a.left - r.left + 3, y0 = a.top - r.top + 3, x1 = z.left - r.left - 6, y1 = z.top - r.top - 6, H = tv('--arc'); // up first, then down in a curve, shrinking as it lands
  f.animate(Array.from({ length: 21 }, (_, i) => { const t = i / 20; return { transform: `translate(${x0 + (x1 - x0) * t}px,${y0 + (y1 - y0) * t - 4 * H * t * (1 - t)}px) rotate(${t * 200 - 200}deg) scale(${1 + 1.2 * t * (1 - t) * 2 - 0.4 * t})` }; }), { duration: tv('--fly'), easing: 'cubic-bezier(.4,.1,.7,1)' }).finished.then(() => { f.remove(); b.style.visibility = ''; chip(k); b.animate([{ scale: 1 }, { scale: 1.22 }, { scale: 1 }], { duration: 280 }); }); };
for (const k in ART) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', k); b.innerHTML = svg(k); b.addEventListener('click', () => pick(k, b)); pk.append(b); } const bs = [...pk.children];
pk.addEventListener('pointermove', (e) => { if (!still) bs.forEach((b) => { const r = b.getBoundingClientRect(), k = Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / 58); b.style.transform = `scale(${1 + 0.45 * k}) translateY(${-7 * k}px)`; }); }); pk.addEventListener('pointerleave', () => bs.forEach((b) => (b.style.transform = ''))); for (const k in n) chip(k);""")

fx("toast-stack", "Notices that stack", "Details", "New notices land on top and the old ones tuck behind; point at the pile and it fans out so you can read them all.", B1 + """
body{overflow:hidden;align-content:end;padding-bottom:12px}.t{position:relative;width:min(310px,90vw);height:var(--h,60px);margin:0 auto;transition:height .4s cubic-bezier(.2,.9,.3,1)}.n{position:absolute;left:0;right:0;bottom:0;height:58px;display:flex;align-items:center;gap:11px;padding:0 8px 0 14px;background:#fff;border:1px solid #e2dfd6;border-radius:14px;box-shadow:0 10px 22px -14px rgba(0,0,0,.45);transition:transform .45s cubic-bezier(.2,1.1,.3,1),opacity .3s}
.n i{width:10px;height:10px;border-radius:50%;background:var(--c);flex:none}.n b{display:block;font-size:14px}.n small{color:#6b6e78;font-size:12px}.n div{flex:1}.n button{width:34px;height:34px;border:0;border-radius:50%;background:none;cursor:pointer;color:#7b7e88;font-size:18px}.n button:hover{background:#f1efe8}""",
"""<div><div class="t" role="region" aria-label="Notices"></div><button class="b1" type="button">Add a notice</button><p id="m" aria-live="polite" style="position:absolute;left:-9999px"></p></div>""",
"""const t = document.querySelector('.t'), m = document.getElementById('m'), ALL = [['Payment received', '$48.00 from Dana', '#2f8f5b'], ['Build failed', 'Two tests on main', '#d1382e'], ['Rain at 3 pm', 'Bring the laundry in', '#2f6fb0'], ['Package at the door', 'Left with the front desk', '#d98a1e'], ['Backup done', '1.2 GB in 40 seconds', '#6b4bd6']]; let i = 0, open = false;
const live = () => [...t.children].filter((n) => !n.dataset.out).reverse(), lay = () => { const l = live(), G = tv('--gap'), P = tv('--peek'); l.forEach((n, k) => { n.style.zIndex = 50 - k; n.style.transform = open ? `translateY(${-k * (58 + G)}px)` : `translateY(${-k * P}px) scale(${1 - k * 0.05})`; n.style.opacity = !open && k > 2 ? 0 : 1; n.inert = !open && k > 0; }); t.style.setProperty('--h', (open ? l.length * (58 + G) : 60 + Math.min(2, Math.max(0, l.length - 1)) * P) + 'px'); };
const drop = (n) => { n.dataset.out = 1; n.style.transform += ' translateX(60px)'; n.style.opacity = 0; setTimeout(() => n.remove(), 320); lay(); };
const add = () => { const [b, s, c] = ALL[i++ % ALL.length], n = document.createElement('div'); n.className = 'n'; n.style.cssText = `--c:${c};transform:translateY(80px);opacity:0`; n.innerHTML = `<i></i><div><b>${b}</b><small>${s}</small></div><button type="button" aria-label="Dismiss: ${b}">×</button>`; n.querySelector('button').onclick = () => drop(n); t.append(n); m.textContent = `${b}. ${s}`; void n.offsetWidth; if (live().length > 3) drop(live().at(-1)); lay(); };
const fan = (on) => { open = on; lay(); }; t.addEventListener('pointerenter', () => fan(true)); t.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') fan(false); }); t.addEventListener('focusin', () => fan(true)); t.addEventListener('focusout', (e) => { if (!t.contains(e.relatedTarget)) fan(false); }); document.addEventListener('pointerdown', (e) => { if (!t.contains(e.target)) fan(false); });
document.querySelector('.b1').addEventListener('click', add); add(); add(); add();""")

fx("day-night", "Switch from day to night", "Details", "Slide the sun across and it turns into the moon, while the clouds sink and the stars come out.", """
body{transition:background .7s;background:#e4f1f7}body.n{background:#12162b}.s{position:relative;width:200px;height:84px;border-radius:999px;border:0;padding:0;overflow:hidden;cursor:pointer;background:#6db9e8;transition:background .7s;box-shadow:inset 0 5px 12px rgba(0,20,60,.35),0 2px 0 rgba(255,255,255,.35)}.n .s{background:#1b2350}.s:focus-visible{outline:3px solid #ffb52e;outline-offset:4px}
.k{position:absolute;left:9px;top:9px;width:66px;height:66px;border-radius:50%;background:#ffcf3f;box-shadow:0 0 0 14px rgba(255,255,255,.16),0 0 0 32px rgba(255,255,255,.1),0 4px 10px rgba(0,0,0,.3);overflow:hidden;transition:transform var(--slide) cubic-bezier(.3,var(--over),.4,1),background .5s}.n .k{transform:translateX(116px);background:#e7e6df}.k i{position:absolute;border-radius:50%;background:#c3c3bd;transition:transform var(--slide) cubic-bezier(.3,1.2,.4,1);transform:translateX(70px)}.n .k i{transform:none}
.k::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:inset -6px -7px 10px rgba(120,60,0,.35),inset 5px 5px 8px rgba(255,255,255,.55)}.c,.st{position:absolute;inset:0;width:100%;height:100%;transition:transform .8s cubic-bezier(.3,1.1,.4,1),opacity .6s}.n .c{transform:translateY(70px)}.st{transform:translateY(-60px);opacity:0}.n .st{transform:none;opacity:1}.st path{transform-box:fill-box;transform-origin:center;animation:tw 2.4s ease-in-out infinite alternate}.st path:nth-child(2n){animation-delay:-1.1s;animation-duration:1.7s}@keyframes tw{to{scale:.55;opacity:.6}}
p{text-align:center;margin:20px 0 0;font-weight:600;transition:color .5s}.n p{color:#e8e9ee}@media (prefers-reduced-motion:reduce){*,*::after{transition:none!important;animation:none!important}}""",
"""<div><button class="s" type="button" role="switch" aria-checked="false" aria-label="Night mode"><svg class="st" viewBox="0 0 200 84" fill="#fff" aria-hidden="true"><path d="m34 18 1.800 5 5 1.800-5 1.800-1.800 5-1.800-5-5-1.800 5-1.800z"/><path d="m66 44 1.300 3.600 3.600 1.300-3.600 1.300-1.300 3.600-1.300-3.600-3.600-1.300 3.600-1.300z"/><path d="m92 16 1.200 3.200 3.200 1.200-3.200 1.200-1.200 3.200-1.200-3.200-3.200-1.200 3.200-1.200z"/><path d="m38 58 1 2.800 2.800 1-2.800 1-1 2.800-1-2.800-2.800-1 2.800-1z"/><path d="m104 56 1.500 4.200 4.200 1.500-4.200 1.500-1.500 4.200-1.500-4.200-4.200-1.500 4.200-1.500z"/></svg><svg class="c" viewBox="0 0 200 84" aria-hidden="true"><g fill="#d4ecf8"><circle cx="196" cy="40" r="20"/><circle cx="168" cy="58" r="20"/><circle cx="138" cy="70" r="18"/><circle cx="106" cy="82" r="17"/></g><g fill="#fff"><circle cx="200" cy="58" r="22"/><circle cx="174" cy="74" r="22"/><circle cx="142" cy="84" r="19"/><circle cx="112" cy="94" r="17"/></g></svg><span class="k" aria-hidden="true"><i style="left:14px;top:16px;width:17px;height:17px"></i><i style="left:38px;top:34px;width:13px;height:13px"></i><i style="left:36px;top:12px;width:8px;height:8px"></i><i style="left:20px;top:44px;width:9px;height:9px"></i></span></button><p>Good morning</p></div>""",
"""const s = document.querySelector('.s'), p = document.querySelector('p'); s.addEventListener('click', () => { const on = document.body.classList.toggle('n'); s.setAttribute('aria-checked', on); p.textContent = on ? 'Good night' : 'Good morning'; });""")

fx("contours", "Contour lines that rise", "Backgrounds", "A map of hills in thin lines; the ground swells into a peak under the pointer and sinks back behind it.", """
body{overflow:hidden}canvas{position:fixed;inset:0;width:100%;height:100%}h1{position:relative;margin:0;font-size:30px;letter-spacing:-.02em;text-align:center;pointer-events:none;text-shadow:0 0 14px #10251f,0 0 14px #10251f,0 0 6px #10251f}body{background:#10251f}""",
"""<canvas aria-hidden="true"></canvas><h1>Find the high ground</h1>""",
STILL + """
const c = document.querySelector('canvas'), g = c.getContext('2d'), D = Math.min(2, devicePixelRatio || 1), S = 9; let W, H, nx, ny, f; const size = () => { W = innerWidth; H = innerHeight; c.width = W * D; c.height = H * D; nx = Math.ceil(W / S) + 1; ny = Math.ceil(H / S) + 1; f = new Float32Array(nx * ny); }; size(); addEventListener('resize', size);
let mx = -200, my = 0, tx = -200, ty = 0, k = 0, on = false, t = 0; const move = (e) => { tx = e.clientX; ty = e.clientY; if (!on && k < 0.05) { mx = tx; my = ty; } on = true; }; addEventListener('pointermove', move); addEventListener('pointerdown', move); document.documentElement.addEventListener('pointerleave', () => (on = false));
const draw = () => { t += still ? 0 : 0.004; mx += (tx - mx) * 0.1; my += (ty - my) * 0.1; k += ((on ? 1 : 0) - k) * 0.05; const R = 2 * tv('--reach') ** 2;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * S, y = j * S; f[j * nx + i] = Math.sin(x * 0.013 + t) * 1.3 + Math.cos(y * 0.019 - t * 0.7 + x * 0.006) * 1.2 + Math.sin((x + y) * 0.021 + t * 0.5) * 0.7 + k * tv('--peak') * Math.exp(-((x - mx) ** 2 + (y - my) ** 2) / R); }
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const line = getComputedStyle(document.documentElement).getPropertyValue('--line'); g.strokeStyle = line;
  for (let n = -7, v; (v = n * 0.42) < 9; n++) { g.beginPath(); // marching squares: where does this height cross each cell's edges?
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const q = j * nx + i, a = f[q], b = f[q + 1], d = f[q + nx + 1], e = f[q + nx], P = []; if ((a > v) !== (b > v)) P.push((i + (v - a) / (b - a)) * S, j * S); if ((b > v) !== (d > v)) P.push((i + 1) * S, (j + (v - b) / (d - b)) * S); if ((e > v) !== (d > v)) P.push((i + (v - e) / (d - e)) * S, (j + 1) * S); if ((a > v) !== (e > v)) P.push(i * S, (j + (v - a) / (e - a)) * S);
      for (let z = 0; z + 3 < P.length; z += 4) { g.moveTo(P[z], P[z + 1]); g.lineTo(P[z + 2], P[z + 3]); } }
    g.lineWidth = n % 5 === 0 ? 1.7 : 0.8; g.globalAlpha = Math.max(0.16, Math.min(1, 0.4 + v * 0.13)); g.stroke(); } g.globalAlpha = 1; requestAnimationFrame(draw); }; draw();""", dark=True)

fx("weather", "Weather that lands on the card", "Backgrounds", "Pick the weather: rain splashes off the card's edge and parts around the pointer, and snow piles up on top.", """
body{overflow:hidden;transition:background .8s;background:var(--sky,#5aa9e0)}canvas{position:fixed;inset:0;width:100%;height:100%}.w{position:relative;width:200px;padding:14px 18px;border-radius:16px;background:rgba(255,255,255,.94);color:#1c1d22;margin-top:26px}.w b{display:block;font-size:34px;line-height:1.1;letter-spacing:-.03em}.w span{font-size:14px;color:#4c4f59}
.tabs{position:relative;display:flex;gap:6px;margin-top:22px}.tabs button{padding:8px 13px;border:0;border-radius:999px;background:rgba(255,255,255,.9);color:#1c1d22;font-weight:600;font-size:14px;cursor:pointer}.tabs button[aria-pressed=true]{background:#ffd45e;color:#1c1d22}.tabs button:focus-visible{outline:2px solid #fff;outline-offset:2px}""",
"""<canvas aria-hidden="true"></canvas><div style="display:grid;justify-items:center"><div class="w" aria-live="polite"><b></b><span></span></div><div class="tabs" role="group" aria-label="Weather"><button type="button">Sun</button><button type="button">Rain</button><button type="button">Snow</button><button type="button">Storm</button></div></div>""",
STILL + """
const c = document.querySelector('canvas'), g = c.getContext('2d'), D = Math.min(2, devicePixelRatio || 1), card = document.querySelector('.w'), tabs = [...document.querySelectorAll('.tabs button')], KINDS = [['88°F', 'Phoenix, clear', '#3f97d8'], ['52°F', 'Seattle, steady rain', '#4b6078'], ['24°F', 'Duluth, light snow', '#7e93aa'], ['71°F', 'Tulsa, thunderstorm', '#2a3040']];
let W, H, box, kind = 1, drops = [], bits = [], pile = new Float32Array(200), mx = -999, my = 0, sun = 0, flash = 0, bolt = [], n = 0; const size = () => { W = innerWidth; H = innerHeight; c.width = W * D; c.height = H * D; const r = card.getBoundingClientRect(); box = { x: r.left, y: r.top, w: r.width }; }; addEventListener('resize', size);
const set = (k) => { kind = k; const [t, s, sky] = KINDS[k]; card.firstElementChild.textContent = t; card.lastElementChild.textContent = s; document.body.style.setProperty('--sky', sky); tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); drops = Array.from({ length: k === 0 ? 0 : k === 2 ? 110 : Math.round(tv('--rain')) }, () => ({ x: Math.random() * (W + 80) - 40, y: Math.random() * H, z: 0.5 + Math.random() * 0.5, s: Math.random() * 6 })); flash = 0; size(); };
const zap = () => { flash = 1; let x = W * (0.12 + Math.random() * 0.76), y = 0; bolt = [[x, 0]]; while (y < H * 0.62) { x += (Math.random() - 0.5) * 44; y += 12 + Math.random() * 18; bolt.push([x, y]); } };
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }); document.documentElement.addEventListener('pointerleave', () => (mx = -999)); tabs.forEach((b, i) => b.addEventListener('click', () => { set(i); if (still) draw(); }));
const draw = () => { n++; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const wet = kind === 1 || kind === 3, snow = kind === 2, slant = kind === 3 ? 3.2 : 1;
  sun += ((kind === 0 ? 1 : 0) - sun) * (still ? 1 : 0.07); if (sun > 0.01) { const x = W * 0.8, y = 56 + (1 - sun) * -130; g.save(); g.translate(x, y); g.rotate(n * 0.004); const ray = g.createRadialGradient(0, 0, 36, 0, 0, 190); ray.addColorStop(0, 'rgba(255,240,170,.6)'); ray.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = ray; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(-7, 40); g.lineTo(7, 40); g.lineTo(15, 190); g.lineTo(-15, 190); g.fill(); } g.restore(); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(x, y, 31, 0, 7); g.fill(); }
  if (kind === 3 && !still && Math.random() < 0.006) zap(); if (flash > 0.02) { g.fillStyle = `rgba(214,224,255,${flash * 0.4})`; g.fillRect(0, 0, W, H); g.strokeStyle = `rgba(255,255,255,${flash})`; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); bolt.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); flash *= 0.93; }
  g.strokeStyle = 'rgba(225,238,250,.72)'; g.fillStyle = '#fff'; g.lineWidth = 1.4; g.beginPath();
  for (const d of drops) { const near = Math.hypot(d.x - mx, d.y - my), push = near < 56 ? (1 - near / 56) * (snow ? 2.2 : 7) * Math.sign(d.x - mx || 1) : 0; d.x += push + (snow ? Math.sin(n * 0.02 + d.s) * 0.5 : slant * d.z); const v = snow ? 0.7 + d.z * 0.9 : 7 + d.z * 6; d.y += v;
    const hit = d.x > box.x + 6 && d.x < box.x + box.w - 6, i = Math.max(0, Math.min(199, Math.round(d.x - box.x))), roof = box.y - (snow ? pile[i] : 0);
    if (hit && d.y > roof && d.y < roof + v + 6) { if (snow) { for (let j = -5; j <= 5; j++) if (pile[i + j] < 15) pile[i + j] += (1 - Math.abs(j) / 6) * tv('--pile'); } else for (let j = 0; j < 2; j++) bits.push({ x: d.x, y: roof, vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random() * 1.8 }); d.y = H + 99; } // it landed on the card
    if (d.y > H + 10) { d.y = -10 - Math.random() * 40; d.x = Math.random() * (W + 80) - 60; } if (snow) { g.moveTo(d.x + 3, d.y); g.arc(d.x, d.y, 1 + d.z * 1.7, 0, 7); } else { g.moveTo(d.x, d.y); g.lineTo(d.x - slant * 1.6, d.y - 9 - d.z * 7); } }
  snow ? g.fill() : g.stroke(); bits = bits.filter((b) => { b.vy += 0.22; b.x += b.vx; b.y += b.vy; g.fillRect(b.x, b.y, 1.6, 1.6); return b.y < box.y + 5; });
  let most = 0; for (let i = 0; i < 200; i++) { if (!snow) pile[i] *= 0.95; else if (i && i < 199) pile[i] += ((pile[i - 1] + pile[i + 1]) / 2 - pile[i]) * 0.04; most = Math.max(most, pile[i]); } if (most > 0.3) { g.beginPath(); g.moveTo(box.x + 8, box.y + 5); for (let i = 8; i < box.w - 8; i += 2) g.lineTo(box.x + i, box.y - pile[i] * Math.min(1, (i - 8) / 12, (box.w - 8 - i) / 12)); g.lineTo(box.x + box.w - 8, box.y + 5); g.fill(); }
  if (!still) requestAnimationFrame(draw); }; size(); set(1); draw();""", dark=True)

fx("voice-note", "Hold to record", "AI chat", "Hold the button and it opens into a live wave; slide left to throw it away, or let go to get a clip you can scrub.", """
body{overflow:hidden}.v{position:relative;width:min(310px,90vw);height:58px;user-select:none}.r{position:absolute;right:50%;top:0;height:58px;width:176px;margin-right:-88px;border:0;border-radius:999px;background:#1c1d22;color:#fff;font-weight:600;cursor:pointer;touch-action:none;overflow:hidden;transition:width .4s cubic-bezier(.2,1.2,.3,1),margin .4s cubic-bezier(.2,1.2,.3,1),right .4s cubic-bezier(.2,1.2,.3,1),background .25s}.r:focus-visible{outline:2px solid #4b63ff;outline-offset:3px}
.on .r{width:100%;right:0;margin:0}.on.bin .r{background:#c8362c}.r canvas{position:absolute;left:66px;top:0;height:58px;opacity:0;transition:opacity .2s}.on .r canvas{opacity:1}.r span{display:flex;gap:8px;align-items:center;justify-content:center;transition:opacity .15s}.on .r span{opacity:0}.r b{position:absolute;left:20px;top:18px;font-variant-numeric:tabular-nums;opacity:0}.on .r b{opacity:1}
.clip{position:absolute;inset:0;display:none;align-items:center;gap:10px;padding:0 10px;background:#fff;border:1px solid #dedbd2;border-radius:999px}.done .r{display:none}.done .clip{display:flex}.clip button{width:38px;height:38px;flex:none;border:0;border-radius:50%;background:#1c1d22;color:#fff;cursor:pointer;display:grid;place-items:center}.clip button:last-child{background:none;color:#7b7e88;font-size:20px}.clip canvas{flex:1;min-width:0;height:40px;cursor:ew-resize;touch-action:none}.clip button:focus-visible,.clip canvas:focus-visible{outline:2px solid #4b63ff;outline-offset:2px}.say{margin:14px 0 0;text-align:center;font-size:13px;color:#6b6e78}""",
"""<div><div class="v"><button type="button" class="r"><canvas aria-hidden="true"></canvas><b>0:00</b><span><svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="1" width="6" height="10" rx="3" fill="#fff"/><path d="M1.500 8.500a6.500 6.500 0 0 0 13 0M8 15v2"/></svg>Hold to record</span></button><div class="clip"><button type="button" class="play" aria-label="Play">▶</button><canvas tabindex="0" role="slider" aria-label="Place in the clip" aria-valuemin="0" aria-valuemax="100"></canvas><button type="button" class="del" aria-label="Delete the clip">×</button></div></div><p class="say" aria-live="polite">A demo wave: your microphone stays off</p></div>""",
STILL + """
const v = document.querySelector('.v'), r = v.querySelector('.r'), live = r.querySelector('canvas'), clock = r.querySelector('b'), say = document.querySelector('.say'), wave = v.querySelector('.clip canvas'), play = v.querySelector('.play'), D = devicePixelRatio || 1, IDLE = say.textContent; let lv = [], t0 = 0, x0 = 0, on = false, bin = false, pos = 0, playing = false, len = 1;
// shortcut: the levels are made up; for a real recorder feed level() from an AnalyserNode
const level = (t) => Math.max(0.08, Math.min(1, (0.5 + 0.5 * Math.sin(t * 2.1) * Math.sin(t * 0.7 + 1)) * (0.35 + 0.65 * Math.random()))), time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const bars = (c, w, h, list, col) => { c.width = w * D; c.height = h * D; const g = c.getContext('2d'); g.scale(D, D); list.forEach((q, i) => { g.fillStyle = col(i); const H = Math.max(3, q * h * 0.7); g.beginPath(); g.roundRect ? g.roundRect(i * 5, (h - H) / 2, 3, H, 1.5) : g.rect(i * 5, (h - H) / 2, 3, H); g.fill(); }); };
const rec = () => { if (!on) return; const s = (performance.now() - t0) / 1000; if (lv.length < s * 22) lv.push(level(s)); clock.textContent = time(s); const w = v.clientWidth - 86, n = Math.floor(w / 5); live.style.width = w + 'px'; bars(live, w, 58, lv.slice(-n), () => (bin ? '#ffd3cf' : getComputedStyle(document.documentElement).getPropertyValue('--wave'))); requestAnimationFrame(rec); };
const start = (x) => { if (on) return; on = true; bin = false; lv = []; x0 = x; t0 = performance.now(); v.classList.add('on'); say.textContent = 'Slide left to throw it away'; rec(); };
const stop = () => { if (!on) return; on = false; v.classList.remove('on', 'bin'); const s = (performance.now() - t0) / 1000; if (bin) { say.textContent = 'Thrown away'; return; } if (s < 0.5) { say.textContent = 'Hold it a little longer'; return; } len = s; pos = 0; v.classList.add('done'); say.textContent = `${time(Math.max(1, s))} recorded`; show(); wave.focus({ preventScroll: true }); };
r.addEventListener('pointerdown', (e) => { r.setPointerCapture(e.pointerId); start(e.clientX); }); r.addEventListener('pointermove', (e) => { if (!on) return; bin = x0 - e.clientX > tv('--throw'); v.classList.toggle('bin', bin); say.textContent = bin ? 'Let go to delete' : 'Slide left to throw it away'; }); r.addEventListener('pointerup', stop); r.addEventListener('pointercancel', () => { bin = true; stop(); });
r.addEventListener('contextmenu', (e) => e.preventDefault()); r.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(0); } if (e.key === 'Escape' && on) { bin = true; stop(); } }); r.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); } }); r.addEventListener('blur', stop);
const show = () => { const w = wave.clientWidth, n = Math.max(1, Math.floor(w / 5)), l = Array.from({ length: n }, (_, i) => lv[Math.floor((i / n) * lv.length)] ?? 0.1); bars(wave, w, 40, l, (i) => (i / n < pos ? '#3b52e0' : '#cfccc2')); wave.setAttribute('aria-valuenow', Math.round(pos * 100)); };
let was = 0; const run = (now) => { if (!playing) return; pos += (now - was) / 1000 / len; was = now; if (pos >= 1) { pos = 0; tog(false); } show(); requestAnimationFrame(run); }, tog = (p) => { playing = p; play.textContent = p ? '❚❚' : '▶'; play.style.fontSize = p ? '11px' : ''; play.setAttribute('aria-label', p ? 'Pause' : 'Play'); if (p) { was = performance.now(); requestAnimationFrame(run); } };
play.addEventListener('click', () => tog(!playing)); v.querySelector('.del').addEventListener('click', () => { tog(false); v.classList.remove('done'); say.textContent = IDLE; r.focus({ preventScroll: true }); });
let sc = false; const seek = (e) => { const q = wave.getBoundingClientRect(); pos = Math.max(0, Math.min(1, (e.clientX - q.left) / q.width)); show(); }; wave.addEventListener('pointerdown', (e) => { sc = true; wave.setPointerCapture(e.pointerId); seek(e); }); wave.addEventListener('pointermove', (e) => sc && seek(e)); wave.addEventListener('pointerup', () => (sc = false)); wave.addEventListener('pointercancel', () => (sc = false));
wave.addEventListener('keydown', (e) => { const p = { ArrowRight: pos + 0.05, ArrowLeft: pos - 0.05, Home: 0, End: 1 }[e.key]; if (p !== undefined) { e.preventDefault(); pos = Math.max(0, Math.min(1, p)); show(); } });""")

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
