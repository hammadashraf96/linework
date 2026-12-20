/**
 * Linework: original isometric line drawings that answer the pointer.
 * One function per drawing: drawing(el, { theme, label, play }) draws into el and returns { update, destroy }.
 */
import { define } from "./kit";
import { jobs as jobsE } from "./figures/jobs";
import { scale as scaleE } from "./figures/scale";
import { resume as resumeE } from "./figures/resume";
import { envelope as envelopeE } from "./figures/envelope";
import { door as doorE } from "./figures/door";
import { form as formE } from "./figures/form";
import { steps as stepsE } from "./figures/steps";
export type { Options, Figure } from "./kit";

/** A board of twelve cards; the cards near the pointer lift off it, the nearest most. */
export const jobs = /* @__PURE__ */ define("jobs", "A board of twelve cards: the cards near the pointer lift off it, the nearest most.", jobsE);
/** A balance with one card on a pan and a stack on the other; it tips toward the side the pointer is on. */
export const scale = /* @__PURE__ */ define("scale", "A balance with a card on one pan and a stack on the other: it tips toward the side the pointer is on.", scaleE);
/** A resume on a desk pad; the lines under the pointer run out to full width and light up. */
export const resume = /* @__PURE__ */ define("resume", "A resume on a desk pad: the lines under the pointer run out to full width and light up.", resumeE);
/** An envelope; as the pointer nears, the flap swings open and a letter rises out. */
export const envelope = /* @__PURE__ */ define("envelope", "An envelope: as the pointer nears, the flap swings open and a letter rises out.", envelopeE);
/** A door in its frame; it swings open as the pointer nears, and light falls on the floor. */
export const door = /* @__PURE__ */ define("door", "A door in its frame: it swings open as the pointer nears, and light falls on the floor.", doorE);
/** A form of six fields; every field above the pointer is filled in and ticked, and Submit lights when all are done. */
export const form = /* @__PURE__ */ define("form", "A form of six fields: every field above the pointer is filled in and ticked, and Submit lights when all are done.", formE);
/** Seven blocks standing as a stair; every block up to the pointer rises and lights. */
export const steps = /* @__PURE__ */ define("steps", "Seven blocks standing as a stair: every block up to the pointer rises and lights.", stepsE);
