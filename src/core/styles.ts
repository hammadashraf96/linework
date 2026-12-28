/* From Hairline (https://github.com/lucasmarkes/hairline), MIT License, Copyright (c) 2026 Lucas Marques.
   Changed for Linework: a "glow" colour and the .glow rule, for lamps and lights, .glow.solid, an opaque glow colour (sand), .glass, a shape left unfilled, and .lit-only, a part seen only while it is lit (a beam, running water); three colours (c1..c3) and the rules for the play kinds. See LICENSE-hairline. */
/**
 * Hairline — the stylesheet, as a string, and the one function that puts it
 * in a document or a shadow root.
 *
 * Every selector is inside `:where()`, so each rule has zero specificity: a
 * rule of the page's always wins, and between these rules only their order
 * decides. The order below is therefore part of the design. The six
 * `--hairline-*` properties are the public theme; `--hl-*` are private and
 * read them with the palette as the fallback.
 */

const LIGHT = { plate: "#ffffff", hi: "#232327", edge: "#a4a4ac", mid: "#c3c3c9", lo: "#e0e0e4", glow: "#f6c34f", c1: "#f2552c", c2: "#2f54e8", c3: "#a8d62a", ink: "#12141a" };
const DARK = { plate: "#08090a", hi: "#d0d6e0", edge: "#5b5d64", mid: "#3e3e44", lo: "#29292d", glow: "#d9a336", c1: "#ff7553", c2: "#7088ff", c3: "#c2ec50", ink: "#eceef4" };
const KEYS = ["plate", "hi", "edge", "mid", "lo", "glow", "c1", "c2", "c3", "ink"] as const;
type Palette = Record<(typeof KEYS)[number], string>;

const vars = (p: Palette) => KEYS.map((k) => `--hl-${k}:var(--hairline-${k},${p[k]});`).join("");
const EASE = "cubic-bezier(0.5,0,0.1,1)";
const SVG = ":where([data-hairline]>svg)";
/* the play kinds (src/play): they also draw circles, rects and text */
const PLAY = ":where([data-lw-play]>svg)";
const CLR = ":where([data-lw-color]>svg)";

/** The stylesheet. `lightDark` adds the rule that follows the page's `color-scheme`, for browsers that have `light-dark()`. */
export function css(lightDark: boolean): string {
  const both = Object.fromEntries(KEYS.map((k) => [k, `light-dark(${LIGHT[k]},${DARK[k]})`])) as Palette;
  return [
    // the box, and the palette: light unless something below says otherwise
    `:where([data-hairline]){display:block;position:relative;aspect-ratio:5/4;touch-action:pan-y;user-select:none;-webkit-user-select:none;--hl-sw:var(--hairline-stroke,0.9);${vars(LIGHT)}}`,
    // the page's color-scheme
    lightDark ? `:where([data-hairline]){${vars(both)}}` : "",
    // an ancestor that says dark
    `:where(.dark,[data-theme="dark"]) :where([data-hairline]){${vars(DARK)}}`,
    // the figure's own theme option
    `:where([data-hairline][data-hairline-theme="light"]){${vars(LIGHT)}}`,
    `:where([data-hairline][data-hairline-theme="dark"]){${vars(DARK)}}`,
    `:where([data-hairline]:focus-visible){outline:1.5px solid var(--hl-hi);outline-offset:2px}`,
    `${SVG}{position:absolute;inset:0;width:100%;height:100%;display:block}`,
    // Riffle's live region: read, not seen
    `:where([data-hairline]>[data-hairline-live]){position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`,
    // the drawing: plates are filled with the plate colour and painted back to front
    `${SVG} :where(path,polygon,ellipse,line){fill:var(--hl-plate);stroke:var(--hl-mid);stroke-width:var(--hl-sw);vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round;transition:stroke 260ms ${EASE}}`,
    `${PLAY} :where(circle,rect,text,polyline){fill:var(--hl-plate);stroke:var(--hl-mid);stroke-width:var(--hl-sw);vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round;transition:stroke 260ms ${EASE}}`,
    `${PLAY} :where(text){font-family:var(--hairline-font,ui-sans-serif,system-ui,sans-serif);font-weight:800;text-anchor:middle;dominant-baseline:central}`,
    `${SVG} :where(.nf){fill:none}`,
    `${SVG} :where(.fo){stroke:none}`,
    `${SVG} :where(.sil){stroke:var(--hl-edge)}`,
    `${SVG} :where(.hi){stroke:var(--hl-hi)}`,
    `${SVG} :where(.lo){stroke:var(--hl-lo)}`,
    `${SVG} :where(.glass){fill:none}`,
    `${SVG} :where(.glow){fill:var(--hl-glow);fill-opacity:0.16;stroke:none;transition:fill-opacity 260ms ${EASE}}`,
    `${SVG} :where(.glow.hi){fill-opacity:0.6}`,
    `${SVG} :where(.glow.solid){fill:color-mix(in srgb,var(--hl-glow) 58%,var(--hl-plate));fill-opacity:1}`,
    `${SVG} :where(.lit-only){opacity:0;transition:opacity 260ms ${EASE},stroke 260ms ${EASE}}`,
    `${SVG} :where(.lit-only.hi){opacity:1}`,
    `${SVG} :where(.glow.lit-only.hi){fill-opacity:0.3}`,
    `${SVG} :where(.glow.lit-only.beam.hi){fill-opacity:0.09}`,
    `${SVG} :where(.dash){stroke-dasharray:1 3}`,
    `${SVG} :where(.dot){stroke:none;fill:var(--hl-hi);transition:fill 260ms ${EASE}}`,
    `${SVG} :where(.dot.m){fill:var(--hl-edge)}`,
    `${SVG} :where(.dot.off){fill:var(--hl-lo)}`,
    `${SVG} :where(.ghost path){fill:none;stroke:var(--hl-mid)}`,
    // colour, for the play kinds' freer style: k = fill, s = stroke, ink = solid ink
    `${SVG} :where(.k1){fill:var(--hl-c1)}`, `${SVG} :where(.k2){fill:var(--hl-c2)}`, `${SVG} :where(.k3){fill:var(--hl-c3)}`,
    `${SVG} :where(.s1){stroke:var(--hl-c1)}`, `${SVG} :where(.s2){stroke:var(--hl-c2)}`, `${SVG} :where(.s3){stroke:var(--hl-c3)}`,
    `${SVG} :where(.ink){fill:var(--hl-hi);stroke:none}`, `${SVG} :where(.paper){fill:var(--hl-plate);stroke:none}`,
    // colour mode: lines are a translucent ink over the paint, and the floor takes a soft shadow
    `${CLR} :where(path,polygon,ellipse,line){stroke:color-mix(in srgb,var(--hl-ink) 50%,transparent)}`, `${CLR} :where(.sil){stroke:color-mix(in srgb,var(--hl-ink) 78%,transparent)}`, `${CLR} :where(.lo){stroke:color-mix(in srgb,var(--hl-ink) 26%,transparent)}`,
    `${CLR} :where(.hi){stroke:var(--hl-hi)}`, `${CLR} :where(.fo){stroke:none}`, `${CLR} :where(.lw-shadow){fill:#0b0d12;opacity:var(--lw-shadow,.2);stroke:none}`,
  ].join("");
}

const done = new WeakSet<Document | ShadowRoot>();

/** Puts the stylesheet in a document or a shadow root, once: adopted where that exists, a `<style>` element where it doesn't. */
export function inject(root: Document | ShadowRoot): void {
  if (done.has(root)) return;
  done.add(root);
  const doc = root.nodeType === 9 ? (root as Document) : (root as ShadowRoot).ownerDocument;
  const win = doc.defaultView;
  const text = css(!!win?.CSS?.supports?.("color", "light-dark(#000,#fff)"));
  if (win && "adoptedStyleSheets" in root) {
    try {
      const sheet = new win.CSSStyleSheet();
      sheet.replaceSync(text);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      return;
    } catch {
      // no constructable stylesheets here: fall through to an element
    }
  }
  const style = doc.createElement("style");
  style.setAttribute("data-hairline-style", "");
  style.textContent = text;
  (root.nodeType === 9 ? doc.head ?? doc.documentElement : root).appendChild(style);
}
