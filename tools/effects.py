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

json.dump(FX, open(os.path.join(OUT, "list.json"), "w"), indent=1)
print(len(FX), "effects")
