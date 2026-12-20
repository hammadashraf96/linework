# Linework

Original isometric line drawings for web pages that move when you point at them. Point at the door and it swings open; point down the form and it fills in. No framework, about 11 KB a drawing.

**Gallery and docs:** https://hammadashraf96.github.io/linework/

| Code | Drawing | What it does |
|---|---|---|
| LW-01 | `jobs` | A board of twelve cards; the cards near the pointer lift off it. |
| LW-02 | `scale` | A balance, one card against a stack; it tips toward the pointer's side. |
| LW-03 | `resume` | A resume on a desk pad; the lines under the pointer run full width and light. |
| LW-04 | `envelope` | An envelope; the flap opens and a letter rises out. |
| LW-05 | `door` | A door in its frame; it swings open, and light falls on the floor. |
| LW-06 | `form` | A form of six fields; fields above the pointer fill and tick, and Submit lights. |
| LW-07 | `steps` | Seven blocks standing as a stair; blocks up to the pointer rise and light. |

## Use

```html
<div id="door" style="max-width:420px"></div>
<script type="module">
  import { door } from "https://cdn.jsdelivr.net/gh/hammadashraf96/linework@v0.1.0/dist/door.js";
  door(document.getElementById("door"), { play: true, label: "A door that opens as you come near: sign in." });
</script>
```

Each drawing is `dist/<name>.js`; `dist/linework.js` has all seven. Options: `label` (the accessible name), `play` (moves on its own until pointed at; still under reduced motion) and `theme` (`"auto"`, `"light"` or `"dark"`). The call returns `{ update(options), destroy() }`.

Colours come from your page through five custom properties: `--hairline-plate` (the colour behind the drawing), `--hairline-edge`, `--hairline-mid`, `--hairline-lo` and `--hairline-hi` (what the pointer lights), plus `--hairline-stroke` for the line width.

## Claude skill

`skills/linework/SKILL.md` teaches Claude Code to pick the right drawing for a page, add it, colour it from the page and check that it moves. Install it as a plugin:

```
/plugin marketplace add hammadashraf96/linework
/plugin install linework@linework
```

or copy `skills/linework` into `~/.claude/skills/`.

## Build

```
npm install
npm run build
```

`build.mjs` writes `dist/` and copies it to `docs/lib` for the site. The source is `src/figures/` (one file per drawing) and `src/kit.ts`.

## Credits and license

MIT, see `LICENSE`. The drawings are original. The engine under them is the core of [Hairline](https://github.com/lucasmarkes/hairline) by Lucas Marques (MIT): its four files are in `src/core/`, unchanged, with their license in `LICENSE-hairline`.

The site is built with [Hallmark](https://github.com/Nutlope/hallmark) (Terrazzo theme, MIT) and a token scale after [Astryx](https://github.com/meta/astryx) (MIT); its code snippets take their structure from [Snippet](https://21st.dev/@aadixc0de/components/snippet) on 21st.dev. Fonts: Syne, Onest and JetBrains Mono (SIL Open Font License).
