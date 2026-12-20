---
name: linework
description: Add an interactive isometric line drawing from Linework to a web page. Use when someone wants a line drawing, illustration, spot drawing or small animation on a page that reacts to the pointer, or names Linework. Covers choosing the drawing that fits the page's subject, adding it from the CDN or a copied file, theming it, play mode, and swapping drawings.
---

# Linework

Linework is a set of original isometric line drawings for web pages. Each drawing answers the pointer (mouse, touch or a pen), can play on its own, rests under reduced motion, and needs no framework. Gallery and docs: https://hammadashraf96.github.io/linework/

## The drawings

| Name | What it shows | How it answers the pointer | Good for |
|---|---|---|---|
| `jobs` | a board of twelve cards | the cards near the pointer lift off it | search, listings, a catalogue, picking from many |
| `scale` | a balance, one card against a stack | it tips toward the pointer's side | comparing, screening, weighing, scoring |
| `resume` | a resume on a desk pad | the lines under the pointer run full width and light | documents, editing, writing, tailoring |
| `envelope` | an envelope | the flap opens and a letter rises out | email, messages, sending, invitations |
| `door` | a door in its frame | it swings open, light on the floor | sign in, access, welcome, onboarding |
| `form` | a form of six fields | fields above the pointer fill and tick; Submit lights | forms, checklists, applying, setup |
| `steps` | seven blocks as a stair | blocks up to the pointer rise and light | progress, status, stages, growth |

Pick the one whose subject matches the section it sits in. Use each drawing once per site. If nothing fits, say so instead of forcing one.

## Add one

1. A box for it. The drawing fills the element's width at a 5:4 ratio, so give it a width, not a height:

```html
<div id="door" style="max-width:420px"></div>
```

2. The drawing, as a module. From the CDN, pinned to a release:

```html
<script type="module">
  import { door } from "https://cdn.jsdelivr.net/gh/hammadashraf96/linework@v0.1.0/dist/door.js";
  door(document.getElementById("door"), { play: true, label: "A door that opens as you come near: sign in." });
</script>
```

Each drawing has its own file (`dist/<name>.js`, about 11 KB). `dist/linework.js` has all seven (about 19 KB). To host it yourself, copy the file into the site (for example `vendor/linework-door.js`), import it from there, and keep `LICENSE` and `LICENSE-hairline` beside it.

3. Options, all optional:

- `label`: the accessible name. Write one that says what the drawing means on this page; the default only describes it.
- `play`: `true` walks the drawing through its answer on its own until someone points at it. Off under `prefers-reduced-motion`.
- `theme`: `"auto"` (default) follows the page, `"light"` or `"dark"` force one.

The call returns `{ update(options), destroy() }`. Call `destroy()` before removing the element or drawing another into it.

## Match the page

Colours come from five custom properties on the element (or any ancestor). Set them from the page's own tokens:

```css
#door {
  --hairline-plate: var(--color-paper);  /* the fill behind every line: the page background */
  --hairline-edge: var(--color-ink);     /* outlines */
  --hairline-mid: var(--color-muted);    /* inner lines */
  --hairline-lo: var(--color-rule);      /* faint lines */
  --hairline-hi: var(--color-accent);    /* what the pointer lights */
  --hairline-stroke: 1;                  /* line width in px, default 0.9 */
}
```

The plate colour must equal the background the drawing sits on, or the shapes show as patches.

## Load it late

Drawings below the fold should load when they come near the screen:

```js
const el = document.getElementById("door");
new IntersectionObserver(async ([e], io) => {
  if (!e.isIntersecting) return;
  io.disconnect();
  try { (await import("./vendor/linework-door.js")).door(el, { play: true }); }
  catch { el.remove(); } // no drawing rather than a broken box
}, { rootMargin: "200px" }).observe(el);
```

## Check it

After adding one, open the page and confirm: the drawing shows at the size you meant, the lines are in the page's colours, it moves when you point at it (and on its own with `play`), the console has no errors, and it is still on a phone-sized screen. Credit it where the page credits its other parts: "Line drawing by Linework (MIT)".
