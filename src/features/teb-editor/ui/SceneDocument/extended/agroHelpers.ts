import type { ModelBuilder } from '../objectsBuilder';
import { type MaterialKey } from '../objectsBuilder';

export type AgroPartBuilder = (b: ModelBuilder) => void;

export const HPI = Math.PI * 0.5;

/** Four tubular legs with rubber feet resting on y = 0. */
export function legs(b: ModelBuilder, hx: number, hz: number, h: number, r = 0.032, mat: MaterialKey = 'steel', ox = 0, oz = 0): void {
  for (const dx of [-hx, hx]) {
    for (const dz of [-hz, hz]) {
      const x = ox + dx;
      const z = oz + dz;
      b.cylinder('rubber', r * 1.25, r * 1.35, 0.03, 8, { x, y: 0.015, z });
      b.cylinder(mat, r, r, Math.max(0.04, h - 0.03), 8, { x, y: 0.03 + (h - 0.03) * 0.5, z });
    }
  }
}

/** Compact HMI control box with glowing screen and red E-stop. */
export function hmi(b: ModelBuilder, x: number, y: number, z: number, ry = 0, s = 1): void {
  const w = 0.3 * s;
  const h = 0.38 * s;
  const d = 0.09 * s;
  b.box('navyDark', w, h, d, { x, y, z, ry });
  b.box('tealLight', w * 0.72, h * 0.42, 0.02, {
    x: x + Math.sin(ry) * (d * 0.52),
    y: y + h * 0.14,
    z: z + Math.cos(ry) * (d * 0.52),
    ry,
  });
  b.cylinder('medicalRed', 0.026 * s, 0.026 * s, 0.03, 8, {
    x: x + Math.sin(ry) * (d * 0.54) + Math.cos(ry) * (w * 0.22),
    y: y - h * 0.24,
    z: z + Math.cos(ry) * (d * 0.54) - Math.sin(ry) * (w * 0.22),
    rx: HPI,
    rz: -ry,
  });
}

/** Three-point hitch / drawbar on the -X front of agricultural implements. */
export function hitch(b: ModelBuilder, x: number, y: number, mat: MaterialKey = 'darkSteel'): void {
  b.box(mat, 0.42, 0.06, 0.07, { x: x - 0.2, y, z: 0 });
  b.box(mat, 0.06, 0.52, 0.06, { x: x - 0.02, y: y + 0.24, z: -0.22, rx: 0.25 });
  b.box(mat, 0.06, 0.52, 0.06, { x: x - 0.02, y: y + 0.24, z: 0.22, rx: -0.25 });
  b.cylinder('safetyYellow', 0.055, 0.055, 0.08, 8, { x: x - 0.42, y, z: 0 });
}

/** Pair of wheels along an axle at X, resting on y = 0. */
export function axle(b: ModelBuilder, x: number, halfTrack: number, r: number, w: number): void {
  b.wheelZ(x, -halfTrack, r, w);
  b.wheelZ(x, halfTrack, r, w);
  b.cylinder('darkSteel', 0.04, 0.04, halfTrack * 2 - w, 8, { x, y: r, z: 0, rx: HPI });
}

/** Conveyor bed oriented along X with legs, side rails, rollers and belt. */
export function conveyor(
  b: ModelBuilder,
  len: number,
  w: number,
  topY: number,
  railMat: MaterialKey = 'steel',
  beltMat: MaterialKey = 'rubber',
  ox = 0,
  oz = 0,
): void {
  const hx = len * 0.42;
  const hz = w * 0.42;
  for (const dx of [-hx, hx]) {
    for (const dz of [-hz, hz]) {
      b.cylinder('darkSteel', 0.028, 0.028, topY - 0.07, 8, { x: ox + dx, y: (topY - 0.07) * 0.5, z: oz + dz });
    }
    b.box('darkSteel', 0.04, 0.04, w * 0.84, { x: ox + dx, y: topY * 0.34, z: oz });
  }
  for (const sz of [-w * 0.48, w * 0.48]) {
    b.box(railMat, len, 0.09, 0.045, { x: ox, y: topY - 0.045, z: oz + sz });
  }
  b.box(beltMat, len - 0.06, 0.04, w - 0.09, { x: ox, y: topY - 0.02, z: oz });
  for (const ex of [-len * 0.5 + 0.03, len * 0.5 - 0.03]) {
    b.cylinder('steel', 0.04, 0.04, w - 0.06, 8, { x: ox + ex, y: topY - 0.04, z: oz, rx: HPI });
  }
}

/** Inverted frustum hopper with top rim. */
export function hopper(b: ModelBuilder, mat: MaterialKey, topR: number, botR: number, h: number, x: number, yBottom: number, z: number, segs = 4): void {
  const ry = segs === 4 ? Math.PI * 0.25 : 0;
  b.cylinder(mat, topR, botR, h, segs, { x, y: yBottom + h * 0.5, z, ry });
  b.cylinder('darkSteel', topR * 1.04, topR * 1.04, 0.04, segs, { x, y: yBottom + h + 0.02, z, ry });
}

/** Vertical cylindrical vessel / tank on legs with conical/domed top and manway. */
export function vat(b: ModelBuilder, mat: MaterialKey, r: number, bodyH: number, legH: number, x = 0, z = 0, dome = true, coneTop = false): void {
  const nLegs = 4;
  for (let i = 0; i < nLegs; i += 1) {
    const a = (i / nLegs) * Math.PI * 2 + Math.PI * 0.25;
    b.cylinder('darkSteel', 0.04, 0.045, legH + 0.08, 8, {
      x: x + Math.cos(a) * r * 0.78,
      y: (legH + 0.08) * 0.5,
      z: z + Math.sin(a) * r * 0.78,
    });
  }
  b.cylinder(mat, r, r, bodyH, 16, { x, y: legH + bodyH * 0.5, z });
  b.cylinder('darkSteel', r * 1.02, r * 1.02, 0.04, 16, { x, y: legH + 0.06, z });
  b.cylinder('darkSteel', r * 1.02, r * 1.02, 0.04, 16, { x, y: legH + bodyH - 0.06, z });
  if (coneTop) {
    b.cone(mat, r, r * 0.65, 16, { x, y: legH + bodyH + r * 0.325, z });
  } else if (dome) {
    b.cylinder(mat, r * 0.72, r, r * 0.28, 16, { x, y: legH + bodyH + r * 0.14, z });
    b.cylinder('darkSteel', r * 0.24, r * 0.24, 0.12, 12, { x, y: legH + bodyH + r * 0.28 + 0.05, z });
  }
}

/** Horizontal cylindrical tank on saddle cradles. */
export function hTank(b: ModelBuilder, mat: MaterialKey, r: number, len: number, centerY: number, x = 0, z = 0): void {
  b.cylinder(mat, r, r, len, 16, { x, y: centerY, z, rz: HPI });
  for (const ex of [-len * 0.5, len * 0.5]) {
    b.sphere(mat, r * 0.96, 12, 8, { x: x + ex, y: centerY, z });
  }
  for (const sx of [-len * 0.3, len * 0.3]) {
    b.boxBase('darkSteel', 0.12, Math.max(0.1, centerY - r * 0.65), r * 1.5, x + sx, 0, z);
  }
  b.cylinder('darkSteel', r * 0.26, r * 0.26, 0.14, 10, { x, y: centerY + r + 0.05, z });
}

/** Industrial work table on 4 legs with optional lower shelf and backsplash. */
export function workTable(b: ModelBuilder, w: number, d: number, h: number, topMat: MaterialKey = 'steel', shelf = true, backsplash = false): void {
  legs(b, w * 0.45, d * 0.44, h - 0.05, 0.03, 'steel');
  b.boxBase(topMat, w, 0.06, d, 0, h - 0.06, 0);
  if (shelf) {
    b.boxBase('archLight', w - 0.08, 0.035, d - 0.08, 0, 0.24, 0);
  }
  if (backsplash) {
    b.boxBase(topMat, w, 0.18, 0.04, 0, h, -d * 0.48);
  }
}

/** Wooden pallet resting on yBottom. */
export function pallet(b: ModelBuilder, w: number, d: number, x = 0, yBottom = 0, z = 0): void {
  for (const dz of [-d * 0.42, 0, d * 0.42]) {
    b.boxBase('wood', w, 0.08, 0.1, x, yBottom, z + dz);
  }
  for (let i = 0; i < 5; i += 1) {
    const px = x - w * 0.42 + (i / 4) * w * 0.84;
    b.boxBase('wood', w * 0.15, 0.03, d, px, yBottom + 0.08, z);
  }
}

/** Slatted wooden or plastic produce crate resting on yBottom. */
export function crate(
  b: ModelBuilder,
  w: number,
  h: number,
  d: number,
  x: number,
  yBottom: number,
  z: number,
  mat: MaterialKey = 'wood',
  fillMat?: MaterialKey,
): void {
  b.boxBase(mat, w, 0.04, d, x, yBottom, z);
  b.boxBase(mat, w, h, 0.04, x, yBottom, z - d * 0.48);
  b.boxBase(mat, w, h, 0.04, x, yBottom, z + d * 0.48);
  b.boxBase(mat, 0.04, h, d, x - w * 0.48, yBottom, z);
  b.boxBase(mat, 0.04, h, d, x + w * 0.48, yBottom, z);
  if (fillMat) {
    b.boxBase(fillMat, w - 0.1, h * 0.65, d - 0.1, x, yBottom + 0.04, z);
  }
}

/** Inclined auger / screw conveyor tube with motor and feed hopper. */
export function auger(b: ModelBuilder, len: number, r: number, angle: number, mat: MaterialKey = 'steel', x = 0, yBottom = 0.25): void {
  const cy = yBottom + Math.sin(angle) * len * 0.5;
  b.cylinder(mat, r, r, len, 12, { x, y: cy, z: 0, rz: HPI - angle });
  const topX = x + Math.cos(angle) * len * 0.5;
  const topY = yBottom + Math.sin(angle) * len;
  b.cylinder('deepBlue', r * 1.35, r * 1.35, 0.26, 10, { x: topX, y: topY + 0.04, z: 0, rz: HPI - angle });
  const botX = x - Math.cos(angle) * len * 0.48;
  hopper(b, 'darkSteel', r * 2.4, r * 1.1, 0.34, botX, Math.max(0.02, yBottom - 0.05), 0);
}

/** Upright cabinet machine with front door/window, base plinth and HMI panel. */
export function cabinet(b: ModelBuilder, w: number, h: number, d: number, bodyMat: MaterialKey, doorMat: MaterialKey = 'darkGlass', plinthH = 0.12): void {
  b.boxBase('darkSteel', w + 0.04, plinthH, d + 0.04, 0, 0, 0);
  b.boxBase(bodyMat, w, h - plinthH, d, 0, plinthH, 0);
  b.box(doorMat, w * 0.62, (h - plinthH) * 0.58, 0.04, {
    x: -w * 0.1,
    y: plinthH + (h - plinthH) * 0.52,
    z: d * 0.5 + 0.01,
  });
  b.box('steel', 0.03, (h - plinthH) * 0.32, 0.05, {
    x: w * 0.25,
    y: plinthH + (h - plinthH) * 0.52,
    z: d * 0.5 + 0.03,
  });
  hmi(b, w * 0.36, plinthH + (h - plinthH) * 0.72, d * 0.5 + 0.03, 0, 0.72);
}

/** Simple truck / utility vehicle cab on the +X or -X end of a chassis. */
export function truckChassis(b: ModelBuilder, len: number, w: number, cabMat: MaterialKey, wheelR = 0.34): void {
  const deckY = wheelR * 2 + 0.06;
  b.boxBase('darkSteel', len, 0.14, w * 0.72, 0, deckY - 0.14, 0);
  axle(b, -len * 0.34, w * 0.48, wheelR, 0.22);
  axle(b, len * 0.32, w * 0.48, wheelR, 0.22);
  const cabX = len * 0.34;
  b.boxBase(cabMat, 0.88, 1.08, w * 0.92, cabX, deckY, 0);
  b.box('darkGlass', 0.12, 0.44, w * 0.78, { x: cabX + 0.42, y: deckY + 0.72, z: 0 });
  b.box('darkGlass', 0.44, 0.4, w * 0.94, { x: cabX + 0.06, y: deckY + 0.72, z: 0 });
  b.box('headlight', 0.06, 0.12, 0.18, { x: cabX + 0.44, y: deckY + 0.22, z: -w * 0.3 });
  b.box('headlight', 0.06, 0.12, 0.18, { x: cabX + 0.44, y: deckY + 0.22, z: w * 0.3 });
  b.boxBase('darkSteel', 0.14, 0.16, w * 0.96, cabX + 0.46, deckY - 0.14, 0);
}

/** Industrial motor + gearbox unit. */
export function motor(b: ModelBuilder, x: number, y: number, z: number, mat: MaterialKey = 'deepBlue', s = 1): void {
  b.cylinder(mat, 0.12 * s, 0.12 * s, 0.28 * s, 10, { x, y, z, rz: HPI });
  b.box('darkSteel', 0.14 * s, 0.18 * s, 0.18 * s, { x: x + 0.18 * s, y, z });
}

/** Upright shelf / rack frame with N horizontal shelves. */
export function rack(
  b: ModelBuilder,
  w: number,
  h: number,
  d: number,
  levels: number,
  postMat: MaterialKey = 'steel',
  shelfMat: MaterialKey = 'archLight',
): void {
  for (const x of [-w * 0.48, w * 0.48]) {
    for (const z of [-d * 0.46, d * 0.46]) {
      b.boxBase(postMat, 0.045, h, 0.045, x, 0, z);
    }
  }
  for (let i = 0; i < levels; i += 1) {
    const sy = 0.16 + (i / Math.max(1, levels - 1)) * (h - 0.26);
    b.boxBase(shelfMat, w - 0.04, 0.035, d - 0.04, 0, sy, 0);
  }
}

/** Vertical pipe with flange collar. */
export function pipeY(b: ModelBuilder, x: number, y0: number, y1: number, z: number, r = 0.04, mat: MaterialKey = 'steel'): void {
  const h = Math.max(0.04, y1 - y0);
  b.cylinder(mat, r, r, h, 10, { x, y: y0 + h * 0.5, z });
  b.cylinder('darkSteel', r * 1.45, r * 1.45, 0.03, 10, { x, y: y0 + 0.02, z });
}

/** Horizontal pipe along X. */
export function pipeX(b: ModelBuilder, x0: number, x1: number, y: number, z: number, r = 0.04, mat: MaterialKey = 'steel'): void {
  const len = Math.max(0.04, Math.abs(x1 - x0));
  b.cylinder(mat, r, r, len, 10, { x: (x0 + x1) * 0.5, y, z, rz: HPI });
}

/** Horizontal pipe along Z. */
export function pipeZ(b: ModelBuilder, x: number, y: number, z0: number, z1: number, r = 0.04, mat: MaterialKey = 'steel'): void {
  const len = Math.max(0.04, Math.abs(z1 - z0));
  b.cylinder(mat, r, r, len, 10, { x, y, z: (z0 + z1) * 0.5, rx: HPI });
}

/** Plump sack lying flat or standing upright. */
export function sack(b: ModelBuilder, mat: MaterialKey, x: number, yBottom: number, z: number, upright = false): void {
  if (upright) {
    b.cylinder(mat, 0.2, 0.24, 0.56, 10, { x, y: yBottom + 0.28, z });
    b.sphere(mat, 0.21, 8, 6, { x, y: yBottom + 0.52, z });
    b.cylinder('cardboardDark', 0.11, 0.14, 0.08, 8, { x, y: yBottom + 0.64, z });
  } else {
    b.boxBase(mat, 0.68, 0.2, 0.44, x, yBottom, z);
    b.cylinder(mat, 0.1, 0.1, 0.44, 8, { x: x - 0.34, y: yBottom + 0.1, z, rx: HPI });
    b.cylinder(mat, 0.1, 0.1, 0.44, 8, { x: x + 0.34, y: yBottom + 0.1, z, rx: HPI });
  }
}

/** Bottle standing on yBottom. */
export function bottle(b: ModelBuilder, x: number, yBottom: number, z: number, body: MaterialKey, cap: MaterialKey, s = 1): void {
  const bh = 0.2 * s;
  const r = 0.044 * s;
  b.cylinder(body, r, r, bh, 8, { x, y: yBottom + bh * 0.5, z });
  b.cylinder(body, r * 0.4, r, 0.05 * s, 8, { x, y: yBottom + bh + 0.025 * s, z });
  b.cylinder(body, r * 0.38, r * 0.4, 0.08 * s, 8, { x, y: yBottom + bh + 0.09 * s, z });
  b.cylinder(cap, r * 0.46, r * 0.46, 0.03 * s, 8, { x, y: yBottom + bh + 0.145 * s, z });
}

/** Row of rotating discs on a horizontal gang shaft along Z. */
export function discGang(b: ModelBuilder, x: number, y: number, spanZ: number, count: number, r = 0.26): void {
  b.cylinder('darkSteel', 0.032, 0.032, spanZ, 8, { x, y, z: 0, rx: HPI });
  for (let i = 0; i < count; i += 1) {
    const z = -spanZ * 0.46 + (i / Math.max(1, count - 1)) * spanZ * 0.92;
    b.cylinder('steel', r, r, 0.025, 12, { x, y, z, rx: HPI, ry: 0.2 });
  }
}

/** Simple fruit tree with trunk, branches and foliage crown. */
export function tree(b: ModelBuilder, x: number, z: number, h: number, fruitMat?: MaterialKey): void {
  const trunkH = h * 0.48;
  b.cylinder('bark', 0.07, 0.11, trunkH, 8, { x, y: trunkH * 0.5, z });
  b.icosahedron('foliage', h * 0.34, 1, { x, y: trunkH + h * 0.22, z });
  b.icosahedron('foliageLight', h * 0.26, 0, { x: x + 0.2, y: trunkH + h * 0.32, z: z + 0.14 });
  if (fruitMat) {
    for (const [dx, dy, dz] of [
      [-0.22, 0.18, 0.24],
      [0.24, 0.24, 0.22],
      [0.02, 0.36, -0.22],
      [-0.18, 0.3, -0.18],
      [0.16, 0.14, -0.2],
    ]) {
      b.sphere(fruitMat, 0.055, 6, 6, { x: x + dx, y: trunkH + dy, z: z + dz });
    }
  }
}
