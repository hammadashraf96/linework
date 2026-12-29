/* Linework's drawing space. x runs down to the right, y down to the left and z straight up; the eye looks down on it
   at 30 degrees, turned halfway between x and y. Lines that are parallel in the world stay parallel on the page, so a
   part keeps its size wherever it stands. The page is 400 by 320 units, with y down. */

export type P2 = [number, number];
export type P3 = [number, number, number];

/** How far one unit along x or y moves across and down the page, and how far one unit of z moves up it. */
const ACROSS = Math.SQRT1_2, DOWN = Math.SQRT1_2 / 2, UP = Math.sqrt(3) / 2;

/** Which way the eye is, from anything in the drawing: a face whose normal leans this way is seen. */
export const EYE: P3 = [UP * Math.SQRT1_2, UP * Math.SQRT1_2, 0.5];

export const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

/** A view of the world on the page: its scale, and where the world's origin lands. */
export class View {
  scale = 1;
  left = 0;
  top = 0;

  /** Where a world point lands on the page. */
  at = (p: P3): P2 => [
    this.left + this.scale * ACROSS * (p[0] - p[1]),
    this.top + this.scale * (DOWN * (p[0] + p[1]) - UP * p[2]),
  ];

  /** The world x and y under a page point, at height z. */
  under(px: number, py: number, z: number): P2 {
    const apart = (px - this.left) / (this.scale * ACROSS), along = ((py - this.top) / this.scale + UP * z) / DOWN;
    return [(along + apart) / 2, (along - apart) / 2];
  }

  /** Scales and moves the view so that these points fill a width by height frame about a page point. */
  frame(points: P3[], width: number, height: number, middle: P2) {
    this.scale = 1; this.left = this.top = 0;
    const b = bounds2(points.map(this.at));
    this.scale = Math.min(width / (b[2] - b[0] || 1), height / (b[3] - b[1] || 1));
    this.left = middle[0] - (this.scale * (b[0] + b[2])) / 2;
    this.top = middle[1] - (this.scale * (b[1] + b[3])) / 2;
  }
}

/** The box round some page points: left, top, right, bottom. */
export function bounds2(points: P2[]): [number, number, number, number] {
  const b: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of points) {
    if (x < b[0]) b[0] = x;
    if (x > b[2]) b[2] = x;
    if (y < b[1]) b[1] = y;
    if (y > b[3]) b[3] = y;
  }
  return b;
}

/** A point on the edge of a flat shape, and which way is outward there. */
export type Rim = { x: number; y: number; nx: number; ny: number };

/** The edge of a rectangle with rounded corners, walked from +x toward +y: `steps` + 1 points to each corner. */
export function roundedRect(x0: number, y0: number, x1: number, y1: number, radius: number, steps = 4): Rim[] {
  const r = clamp(radius, 0, Math.min(x1 - x0, y1 - y0) / 2), out: Rim[] = [];
  for (let corner = 0; corner < 4; corner++) {
    const right = corner === 0 || corner === 3, far = corner < 2;
    const cx = right ? x1 - r : x0 + r, cy = far ? y1 - r : y0 + r;
    for (let i = 0; i <= steps; i++) {
      const turn = (corner + i / steps) * (Math.PI / 2), nx = Math.cos(turn), ny = Math.sin(turn);
      out.push({ x: cx + r * nx, y: cy + r * ny, nx, ny });
    }
  }
  return out;
}

/** The tightest loop round some page points: the outline of a solid, whichever way it is turned. */
export function around(points: P2[]): P2[] {
  if (points.length < 3) return points.slice();
  const sorted = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  /** One side of the loop: drop every point that the next one would leave inside. */
  const side = (list: P2[]) => {
    const kept: P2[] = [];
    for (const p of list) {
      while (kept.length > 1) {
        const a = kept[kept.length - 2], b = kept[kept.length - 1];
        if ((b[0] - a[0]) * (p[1] - a[1]) > (b[1] - a[1]) * (p[0] - a[0])) break;
        kept.pop();
      }
      kept.push(p);
    }
    kept.pop(); // the last point starts the other side
    return kept;
  };
  return side(sorted).concat(side(sorted.reverse()));
}

const short = (n: number) => String(Math.round(n * 100) / 100);
/** Path text through page points: `trail` leaves it open, `loop` closes it. */
export const trail = (points: P2[]) => (points.length ? "M" + points.map((p) => short(p[0]) + " " + short(p[1])).join("L") : "");
export const loop = (points: P2[]) => (points.length ? trail(points) + "Z" : "");
