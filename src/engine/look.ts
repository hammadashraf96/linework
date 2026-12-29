/* How the lines look. Every drawing takes its colours from the page through --lw-* properties, and has its own light
   and dark ones to fall back on. The classes on a path say what it is:
     rim     the outline of a part          wire    a line, with no fill
     faint   a quieter line                 bright  lit by the pointer
     flat    a fill, with no line           ink     filled in the bright line's colour
     paper   filled in the page's colour    k1..k3  filled in an accent     s1..s3  drawn in one
     glow    a lamp's light                 solid   a glow you can't see through (sand)
     lit-only  seen only while lit          beam    a wide, weaker glow
     glass   a line round something clear   dash    a dotted line */

/** Each colour: the property a page can set, then what it is in light and in dark. */
const COLOURS: Record<string, [string, string, string]> = {
  page: ["--lw-page", "#ffffff", "#0b0c0f"],
  edge: ["--lw-edge", "#a2a5ae", "#5c5f69"],
  line: ["--lw-line", "#c2c4cb", "#3f414a"],
  faint: ["--lw-faint", "#dfe0e5", "#2a2b32"],
  lit: ["--lw-lit", "#22242a", "#d2d7e2"],
  ink: ["--lw-ink", "#12141a", "#eceef4"],
  glow: ["--lw-glow", "#f6c34f", "#d9a336"],
  c1: ["--lw-c1", "#f2552c", "#ff7553"],
  c2: ["--lw-c2", "#2f54e8", "#7088ff"],
  c3: ["--lw-c3", "#a8d62a", "#c2ec50"],
};
const set = (value: (light: string, dark: string) => string) =>
  Object.entries(COLOURS).map(([name, [own, light, dark]]) => `--l-${name}:var(${own},${value(light, dark)})`).join(";");

const css = `
:where([data-linework]){position:relative;display:block;aspect-ratio:5/4;touch-action:pan-y;-webkit-user-select:none;user-select:none}
[data-linework]{${set((light) => light)}}
[data-linework][data-lw-theme=dark]{color-scheme:dark;${set((_, dark) => dark)}}
[data-linework][data-lw-theme=light]{color-scheme:light}
@supports (color:light-dark(#000,#fff)){[data-linework]:not([data-lw-theme]){${set((light, dark) => `light-dark(${light},${dark})`)}}}
[data-linework]>svg{display:block;width:100%;height:100%;overflow:hidden}
[data-linework] :is(path,circle,ellipse,rect,line,polyline,polygon),[data-lw-play] text{
fill:var(--l-page);stroke:var(--l-line);stroke-width:var(--lw-stroke,.9);stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke;transition:stroke .24s ease-out}
[data-lw-play] text{font-family:var(--lw-font,ui-sans-serif,system-ui,sans-serif);font-weight:800;text-anchor:middle;dominant-baseline:central}
[data-linework] .rim{stroke:var(--l-edge)}
[data-linework] .faint{stroke:var(--l-faint)}
[data-linework] :is(.wire,.glass){fill:none}
[data-linework] .bright{stroke:var(--l-lit)}
[data-linework] .dash{stroke-dasharray:1 3}
[data-linework] .ink{fill:var(--l-lit);stroke:none}
[data-linework] .paper{fill:var(--l-page);stroke:none}
[data-linework] .flat{stroke:none}
${[1, 2, 3].map((n) => `[data-linework] .k${n}{fill:var(--l-c${n})}[data-linework] .s${n}{stroke:var(--l-c${n})}`).join("\n")}
[data-linework] .glow{fill:var(--l-glow);fill-opacity:.16;stroke:none;transition:fill-opacity .24s ease-out}
[data-linework] .glow.bright{fill-opacity:.6}
[data-linework] .glow.solid{fill:color-mix(in srgb,var(--l-glow) 58%,var(--l-page));fill-opacity:1}
[data-linework] .lit-only{opacity:0;transition:opacity .24s ease-out,stroke .24s ease-out}
[data-linework] .lit-only.bright{opacity:1}
[data-linework] .glow.lit-only.bright:not(.solid){fill-opacity:.3}
[data-linework] .glow.lit-only.beam.bright{fill-opacity:.09}
[data-linework][data-lw-color]{${[["edge", 78], ["line", 50], ["faint", 26]].map(([name, much]) => `--l-${name}:color-mix(in srgb,var(--l-ink) ${much}%,transparent)`).join(";")}}
[data-lw-color] .glow:not(.lit-only,.flat){stroke:var(--l-line)}
[data-lw-color] .glow.bright:not(.lit-only,.flat){stroke:var(--l-lit)}
[data-linework] .lw-shadow{fill:#0b0d12;fill-opacity:var(--lw-shadow,.2)}
@media (prefers-reduced-motion:reduce){[data-linework] *{transition:none!important}}
`;

type Root = Document | ShadowRoot;
const dressed = new WeakSet<Root>();

/** Gives a page, or a shadow root, the drawings' styles, once. */
export function dress(root: Root) {
  if (dressed.has(root)) return;
  dressed.add(root);
  const style = (root instanceof Document ? root : root.ownerDocument).createElement("style");
  style.textContent = css;
  // first in the head, so that the page's own rules win over the drawings' where both speak
  if (root instanceof Document) root.head.prepend(style); else root.prepend(style);
}
