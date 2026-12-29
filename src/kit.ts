/* What every Linework drawing is made with: the engine's parts, and `define`, which turns a drawing into a function
   that a page can call. */
import { dress } from "./engine/look";
import { play, mk, PAGE, ROUND, type Route } from "./engine/stage";
export { View, EYE, dot, clamp, bounds2, roundedRect, around, trail, loop, type P2, type P3, type Rim } from "./engine/space";
export { spring, advance, calm, type Spring } from "./engine/motion";
export { mk, animate, listen, undoList, type Route } from "./engine/stage";

/** The box a drawing was put in, and its page of 400 by 320 units. */
export type Els = { box: HTMLElement; svg: SVGSVGElement };
/** Draws, and returns how to stop. `paints`: it can also be painted in colour. */
export type Draw = ((els: Els) => () => void) & { paints?: boolean };
export type Options = { theme?: "auto" | "light" | "dark"; label?: string; play?: boolean; color?: boolean };
export type Figure = { update(options: Options): void; destroy(): void };

/** The attributes a drawing sets on its box. */
const OURS = ["data-linework", "data-lw-theme", "data-lw-color", "role", "aria-label", "aria-hidden"];

/** A drawing as a function: drawing(box, options) draws into the box and returns { update, destroy }. */
export function define(id: string, label: string, draw: Draw, route: Route = ROUND) {
  return (box: HTMLElement, options: Options = {}): Figure => {
    const root = box.getRootNode();
    dress(typeof ShadowRoot === "function" && root instanceof ShadowRoot ? root : box.ownerDocument);
    const before = OURS.map((name) => box.getAttribute(name)); // put back when the drawing goes
    const put = (name: string, value: string | null) => { if (value === null) box.removeAttribute(name); else box.setAttribute(name, value); };

    const named = (text: string) => { // a drawing with no name is decoration: screen readers pass over it
      put("role", text ? "img" : null);
      put("aria-label", text || null);
      put("aria-hidden", text ? null : "true");
    };
    const themed = (theme: Options["theme"]) => put("data-lw-theme", theme === "light" || theme === "dark" ? theme : null);
    const painted = (on: boolean) => { if (draw.paints) put("data-lw-color", on ? "" : null); };

    put("data-linework", id);
    named(options.label ?? label);
    themed(options.theme);
    if (options.color !== undefined) painted(options.color);

    const svg = mk("svg", { viewBox: `0 0 ${PAGE.width} ${PAGE.height}`, "aria-hidden": "true" }, box);
    let stop: (() => void) | null = draw({ box, svg });
    let playing = options.play ? play(box, route) : null;

    return {
      update(o) {
        if (!stop) return;
        if (o.label !== undefined) named(o.label);
        if (o.theme !== undefined) themed(o.theme);
        if (o.color !== undefined && draw.paints && o.color !== box.hasAttribute("data-lw-color")) {
          painted(o.color);
          stop();
          svg.replaceChildren();
          stop = draw({ box, svg });
        }
        if (o.play !== undefined && o.play !== !!playing) {
          playing?.();
          playing = o.play ? play(box, route) : null;
        }
      },
      destroy() {
        if (!stop) return;
        playing?.();
        stop();
        stop = null;
        svg.remove();
        OURS.forEach((name, i) => put(name, before[i]));
      },
    };
  };
}
