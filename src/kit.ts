/* The kit every drawing here is built from. The drawings are original to Linework; the engine underneath
   (projection, springs, the frame loop, pointer and play, the stylesheet) is Hairline's core, MIT licensed,
   by Lucas Marques: see LICENSE-hairline. */
import { inject } from "./core/styles";
import { tour, LAP, type Tour } from "./core/stage";
import { type Ring, type Projector, type Vec3 } from "./core/iso";
export { Cam, proj, fit, rings, prism, facing, poly, open, seg, clamp, lerp, rad, unproj, circ, hull, rrect, type Vec2, type Vec3, type Projector, type Camera, type Ring } from "./core/iso";
export { spring, stepS, type Spring } from "./core/motion";
export { mk, solid, put, register, pointer, disposer, type Solid } from "./core/stage";
export { LAP, type Tour };

export type Els = { stage: HTMLElement; svg: SVGSVGElement };
export type Engine = ((els: Els) => () => void) & { paints?: boolean };
export type Options = { theme?: "auto" | "light" | "dark"; label?: string; play?: boolean; color?: boolean };
export type Figure = { update(o: Options): void; destroy(): void };

const NS = "http://www.w3.org/2000/svg";

/** A drawing as a function of an element, the same shape as a Hairline figure: draw(el, options) gives { update, destroy }. */
export function define(id: string, label: string, engine: Engine, stops: Tour = LAP) {
  return (el: HTMLElement, o: Options = {}): Figure => {
    const doc = el.ownerDocument;
    inject(doc);
    // Attributes this drawing manages on its box; whatever the box had before comes back on destroy()
    const KEYS = ["data-hairline", "data-hairline-theme", "data-lw-color", "role", "aria-label", "aria-hidden"];
    const before = KEYS.map((k) => el.getAttribute(k));
    const set = (k: string, v: string | null) => (v === null ? el.removeAttribute(k) : el.setAttribute(k, v));
    // An empty label makes the drawing decorative: hidden from screen readers, with no role or name
    const name = (l: string) => { set("role", l ? "img" : null); set("aria-label", l || null); set("aria-hidden", l ? null : "true"); };
    const theme = (t?: Options["theme"]) => set("data-hairline-theme", t === "dark" || t === "light" ? t : null);
    set("data-hairline", id);
    name(o.label ?? label);
    theme(o.theme);
    // colour: painted, shaded materials and a light that follows the pointer (scene drawings; the play kinds are coloured already)
    if (engine.paints && o.color !== undefined) set("data-lw-color", o.color ? "" : null);
    const svg = doc.createElementNS(NS, "svg") as SVGSVGElement;
    svg.setAttribute("viewBox", "0 0 400 320");
    svg.setAttribute("aria-hidden", "true");
    el.appendChild(svg);
    let playing = o.play ? tour(el, stops) : null; // the tour ticks before the engine, as in Hairline
    let stop = engine({ stage: el, svg });
    let dead = false;
    return {
      update(n) {
        if (dead) return;
        if (n.play !== undefined && n.play !== !!playing) { playing?.stop(); playing = n.play ? tour(el, stops) : null; }
        if (n.label !== undefined) name(n.label);
        if (n.theme !== undefined) theme(n.theme);
        if (engine.paints && n.color !== undefined && n.color !== el.hasAttribute("data-lw-color")) { set("data-lw-color", n.color ? "" : null); stop(); svg.replaceChildren(); stop = engine({ stage: el, svg }); }
      },
      destroy() {
        if (dead) return;
        dead = true;
        playing?.stop();
        stop();
        svg.remove();
        KEYS.forEach((k, i) => set(k, before[i]));
      },
    };
  };
}

/** A ring moved to (dx, dy). */
export const shift = (ring: Ring, dx: number, dy: number): Ring => ring.map((q) => ({ ...q, u: q.u + dx, v: q.v + dy }));
/** A closed flat shape through world points. */
export const flat = (P: Projector, pts: readonly Vec3[]) => "M" + pts.map((p) => { const q = P(p[0], p[1], p[2]); return q[0].toFixed(2) + " " + q[1].toFixed(2); }).join("L") + "Z";
/** An open line through world points. */
export const line = (P: Projector, pts: readonly Vec3[]) => "M" + pts.map((p) => { const q = P(p[0], p[1], p[2]); return q[0].toFixed(2) + " " + q[1].toFixed(2); }).join("L");
/** Smoothstep. */
export const ss = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

import { rings as _rings, prism as _prism, facing as _facing, type Camera } from "./core/iso";
import { put as _put, type Solid } from "./core/stage";
/** Draws a rounded block from (x0, y0, z0) to (x1, y1, z1) into a solid. */
export const boxer = (P: Projector, C: Camera) => {
  const front = _facing(C);
  return (s: Solid, x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, r = 2, b = 1.2) => {
    const [ring, inner] = _rings(x0, y0, x1, y1, r, b);
    _put(s, _prism(P, front, ring, inner, z0, z1));
  };
};
