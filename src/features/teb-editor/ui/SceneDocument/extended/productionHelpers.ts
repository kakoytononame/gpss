import * as THREE from 'three';
import type { MaterialKey, ModelBuilder, Transform } from '../objectsBuilder';

const UP = new THREE.Vector3(0, 1, 0);
const ONE = new THREE.Vector3(1, 1, 1);

export function pipe(b: ModelBuilder, mat: MaterialKey, x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, r: number, segs = 8): void {
  const s = new THREE.Vector3(x1, y1, z1);
  const e = new THREE.Vector3(x2, y2, z2);
  const d = new THREE.Vector3().subVectors(e, s);
  const len = d.length();
  if (len < 1e-5) return;
  const mid = new THREE.Vector3().addVectors(s, e).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  const g = new THREE.CylinderGeometry(r, r, len, segs);
  g.applyMatrix4(new THREE.Matrix4().compose(mid, q, ONE));
  b.addGeometry(mat, g);
}

export function torus(b: ModelBuilder, mat: MaterialKey, R: number, r: number, arc = Math.PI * 2, t?: Transform, rSegs = 6, tSegs = 12): void {
  b.addGeometry(mat, new THREE.TorusGeometry(R, r, rSegs, tSegs, arc), t);
}

export function bed(b: ModelBuilder, w: number, h: number, d: number, body: MaterialKey = 'navyDark', base: MaterialKey = 'archPlinth', x = 0, z = 0): void {
  b.boxBase(base, w + 0.08, 0.08, d + 0.08, x, 0, z);
  b.boxBase(body, w, Math.max(0.08, h - 0.08), d, x, 0.08, z);
}

export function cncPanel(b: ModelBuilder, x: number, y: number, z: number, ry = -0.22): void {
  b.box('navyDark', 0.34, 0.5, 0.12, { x, y, z, ry });
  b.box('tealLight', 0.24, 0.18, 0.03, { x: x - Math.sin(ry) * 0.06, y: y + 0.11, z: z + Math.cos(ry) * 0.06, ry });
  b.box('archLight', 0.24, 0.14, 0.03, { x: x - Math.sin(ry) * 0.06, y: y - 0.09, z: z + Math.cos(ry) * 0.06, ry });
  b.cylinder('medicalRed', 0.03, 0.03, 0.04, 8, {
    x: x + Math.cos(ry) * 0.08 - Math.sin(ry) * 0.06,
    y: y - 0.18,
    z: z + Math.cos(ry) * 0.06 - Math.sin(ry) * 0.08,
    rx: Math.PI * 0.5,
  });
}

export function statusLight(b: ModelBuilder, x: number, y: number, z: number): void {
  b.cylinder('steel', 0.02, 0.02, 0.14, 8, { x, y: y + 0.07, z });
  b.cylinder('tealLight', 0.038, 0.038, 0.06, 8, { x, y: y + 0.17, z });
  b.cylinder('safetyYellow', 0.038, 0.038, 0.06, 8, { x, y: y + 0.23, z });
  b.cylinder('medicalRed', 0.038, 0.038, 0.06, 8, { x, y: y + 0.29, z });
}

export function gantry(
  b: ModelBuilder,
  w: number,
  h: number,
  d: number,
  mat: MaterialKey = 'deepBlue',
  accent: MaterialKey = 'archWhite',
  x = 0,
  y0 = 0,
  z = 0,
): void {
  const pw = Math.min(0.24, w * 0.16);
  const bh = Math.min(0.28, h * 0.2);
  b.boxBase(mat, pw, h, d, x - w * 0.5 + pw * 0.5, y0, z);
  b.boxBase(mat, pw, h, d, x + w * 0.5 - pw * 0.5, y0, z);
  b.boxBase(accent, w + 0.06, bh, d * 0.92, x, y0 + h - bh, z);
}

export function spindle(b: ModelBuilder, x: number, yTop: number, z: number, len = 0.44, r = 0.075, axis: 'y' | 'x' = 'y'): void {
  if (axis === 'y') {
    b.cylinder('darkSteel', r * 1.25, r * 1.15, len * 0.45, 10, { x, y: yTop - len * 0.225, z });
    b.cylinder('steel', r * 0.72, r * 0.52, len * 0.35, 10, { x, y: yTop - len * 0.625, z });
    b.cone('archTrim', r * 0.42, len * 0.24, 8, { x, y: yTop - len * 0.9, z, rx: Math.PI });
  } else {
    b.cylinder('darkSteel', r * 1.25, r * 1.15, len * 0.45, 10, { x: x + len * 0.225, y: yTop, z, rz: Math.PI * 0.5 });
    b.cylinder('steel', r * 0.7, r * 0.5, len * 0.35, 10, { x: x + len * 0.625, y: yTop, z, rz: Math.PI * 0.5 });
    b.cone('archTrim', r * 0.4, len * 0.24, 8, { x: x + len * 0.9, y: yTop, z, rz: -Math.PI * 0.5 });
  }
}

export function workTable(
  b: ModelBuilder,
  x: number,
  y0: number,
  z: number,
  w: number,
  h: number,
  d: number,
  topMat: MaterialKey = 'steel',
  legMat: MaterialKey = 'darkSteel',
): void {
  const lh = Math.max(0.08, h - 0.08);
  for (const sx of [-w * 0.44, w * 0.44]) {
    for (const sz of [-d * 0.42, d * 0.42]) {
      b.boxBase(legMat, 0.06, lh, 0.06, x + sx, y0, z + sz);
    }
  }
  b.boxBase(legMat, w * 0.88, 0.05, 0.05, x, y0 + lh * 0.3, z - d * 0.42);
  b.boxBase(legMat, w * 0.88, 0.05, 0.05, x, y0 + lh * 0.3, z + d * 0.42);
  b.boxBase(topMat, w, 0.08, d, x, y0 + lh, z);
}

export function rollers(b: ModelBuilder, x0: number, x1: number, y: number, z: number, w: number, count: number, r = 0.036, mat: MaterialKey = 'steel'): void {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    b.cylinder(mat, r, r, w, 8, { x: x0 + (x1 - x0) * t, y, z, rx: Math.PI * 0.5 });
  }
}

export function rollerBed(b: ModelBuilder, len: number, w: number, h: number, y0 = 0, frameMat: MaterialKey = 'deepBlue', x = 0, z = 0): void {
  const legH = Math.max(0.1, h - 0.1);
  for (const lx of [-len * 0.42, 0, len * 0.42]) {
    for (const lz of [-w * 0.44, w * 0.44]) {
      b.boxBase('darkSteel', 0.06, legH, 0.06, x + lx, y0, z + lz);
    }
    b.box('darkSteel', 0.04, 0.04, w * 0.84, { x: x + lx, y: y0 + legH * 0.35, z });
  }
  for (const sz of [-w * 0.46, w * 0.46]) {
    b.boxBase(frameMat, len, 0.1, 0.06, x, y0 + legH, z + sz);
  }
  const n = Math.max(4, Math.round(len / 0.24));
  rollers(b, x - len * 0.46, x + len * 0.46, y0 + legH + 0.06, z, w * 0.84, n);
}

export function robotArm(
  b: ModelBuilder,
  x: number,
  y0: number,
  z: number,
  reach: number,
  h: number,
  mat: MaterialKey = 'industrialOrange',
  accent: MaterialKey = 'safetyYellow',
  dirZ = 1,
): { tx: number; ty: number; tz: number } {
  b.boxBase('archPlinth', 0.72, 0.08, 0.72, x, y0, z);
  b.cylinder('navyDark', 0.26, 0.3, 0.26, 12, { x, y: y0 + 0.21, z });
  b.cylinder(mat, 0.22, 0.24, 0.22, 12, { x, y: y0 + 0.45, z });
  const shY = y0 + 0.58;
  b.cylinder('darkSteel', 0.13, 0.13, 0.28, 10, { x, y: shY, z, rz: Math.PI * 0.5 });
  const elY = y0 + h * 0.82;
  const elZ = z - dirZ * reach * 0.22;
  pipe(b, accent, x, shY, z, x, elY, elZ, 0.085, 8);
  b.cylinder('darkSteel', 0.11, 0.11, 0.24, 10, { x, y: elY, z: elZ, rz: Math.PI * 0.5 });
  const wrY = y0 + h * 0.72;
  const wrZ = z + dirZ * reach * 0.68;
  pipe(b, accent, x, elY, elZ, x, wrY, wrZ, 0.068, 8);
  b.cylinder(mat, 0.075, 0.075, 0.14, 10, { x, y: wrY, z: wrZ, rz: Math.PI * 0.5 });
  const ty = wrY - 0.18;
  const tz = wrZ + dirZ * 0.12;
  pipe(b, 'steel', x, wrY, wrZ, x, ty, tz, 0.042, 8);
  return { tx: x, ty, tz };
}

export function pallet(b: ModelBuilder, x: number, y0: number, z: number, w = 1.2, d = 0.8, mat: MaterialKey = 'wood'): void {
  for (const sx of [-w * 0.44, 0, w * 0.44]) {
    for (const sz of [-d * 0.42, 0, d * 0.42]) {
      b.boxBase(mat, 0.11, 0.08, 0.11, x + sx, y0 + 0.02, z + sz);
    }
    b.boxBase(mat, 0.11, 0.02, d, x + sx, y0, z);
  }
  for (let i = -2; i <= 2; i++) {
    b.boxBase(mat, w, 0.025, d * 0.15, x, y0 + 0.1, z + i * d * 0.2);
  }
}

export function boxesStack(
  b: ModelBuilder,
  x: number,
  y0: number,
  z: number,
  cols: number,
  rows: number,
  layers: number,
  bw: number,
  bh: number,
  bd: number,
  mat: MaterialKey = 'cardboard',
  alt: MaterialKey = 'cardboardDark',
): void {
  const gx = bw + 0.02;
  const gz = bd + 0.02;
  for (let l = 0; l < layers; l++) {
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const cx = x + (c - (cols - 1) * 0.5) * gx;
        const cz = z + (r - (rows - 1) * 0.5) * gz;
        b.boxBase((l + c + r) % 2 === 0 ? mat : alt, bw, bh, bd, cx, y0 + l * (bh + 0.008), cz);
      }
    }
  }
}

export function rackBay(
  b: ModelBuilder,
  x: number,
  y0: number,
  z: number,
  w: number,
  h: number,
  d: number,
  levels: number,
  postMat: MaterialKey = 'deepBlue',
  beamMat: MaterialKey = 'industrialOrange',
): void {
  const hw = w * 0.5 - 0.04;
  const hd = d * 0.5 - 0.04;
  for (const sx of [-hw, hw]) {
    for (const sz of [-hd, hd]) {
      b.boxBase(postMat, 0.08, h, 0.08, x + sx, y0, z + sz);
    }
    for (let i = 0; i < levels; i++) {
      const y1 = y0 + (i / levels) * h + 0.15;
      const y2 = y0 + ((i + 1) / levels) * h - 0.1;
      pipe(b, postMat, x + sx, y1, z - hd, x + sx, y2, z + hd, 0.02, 6);
    }
  }
  for (let i = 1; i <= levels; i++) {
    const by = y0 + (i / (levels + 0.2)) * h;
    b.box(beamMat, w - 0.04, 0.07, 0.05, { x, y: by, z: z - hd });
    b.box(beamMat, w - 0.04, 0.07, 0.05, { x, y: by, z: z + hd });
  }
}

export function wheelRow(b: ModelBuilder, xs: number[], zOff: number, r: number, w: number): void {
  for (const x of xs) {
    b.wheelZ(x, -zOff, r, w);
    b.wheelZ(x, zOff, r, w);
  }
}

export function truckCab(b: ModelBuilder, x: number, y0: number, w: number, len: number, h: number, mat: MaterialKey): void {
  b.boxBase(mat, len, h, w, x, y0, 0);
  b.box('darkGlass', 0.06, h * 0.42, w * 0.84, { x: x + len * 0.49, y: y0 + h * 0.64, z: 0 });
  for (const sz of [-w * 0.49, w * 0.49]) {
    b.box('darkGlass', len * 0.48, h * 0.38, 0.04, { x: x + len * 0.12, y: y0 + h * 0.64, z: sz });
  }
  b.boxBase('darkSteel', 0.08, h * 0.28, w * 0.72, x + len * 0.5, y0 + 0.08, 0);
  for (const sz of [-w * 0.36, w * 0.36]) {
    b.box('headlight', 0.05, 0.1, 0.14, { x: x + len * 0.51, y: y0 + 0.18, z: sz });
  }
}

export function forkMast(b: ModelBuilder, x: number, y0: number, z: number, h: number, forkLen: number, forkY: number, dirX = 1): void {
  for (const sz of [-0.24, 0.24]) {
    b.boxBase('darkSteel', 0.08, h, 0.08, x, y0, z + sz);
  }
  b.box('darkSteel', 0.06, 0.08, 0.54, { x, y: y0 + h - 0.06, z });
  b.box('darkSteel', 0.06, 0.24, 0.56, { x: x + dirX * 0.06, y: forkY + 0.14, z });
  for (const sz of [-0.18, 0.18]) {
    b.boxBase('steel', forkLen, 0.04, 0.08, x + dirX * (0.08 + forkLen * 0.5), forkY, z + sz);
  }
}

export function crawlerTracks(b: ModelBuilder, len: number, zOff: number, h = 0.48, w = 0.3): void {
  const r = h * 0.5;
  for (const sz of [-zOff, zOff]) {
    b.boxBase('rubber', len - h, h, w, 0, 0, sz);
    b.cylinder('rubber', r, r, w, 12, { x: -len * 0.5 + r, y: r, z: sz, rx: Math.PI * 0.5 });
    b.cylinder('rubber', r, r, w, 12, { x: len * 0.5 - r, y: r, z: sz, rx: Math.PI * 0.5 });
    b.cylinder('darkSteel', r * 0.55, r * 0.55, w + 0.02, 10, { x: -len * 0.5 + r, y: r, z: sz, rx: Math.PI * 0.5 });
    b.cylinder('darkSteel', r * 0.55, r * 0.55, w + 0.02, 10, { x: len * 0.5 - r, y: r, z: sz, rx: Math.PI * 0.5 });
    b.box('darkSteel', len - h, h * 0.42, w + 0.02, { x: 0, y: r, z: sz });
  }
}

export function railBogie(b: ModelBuilder, x: number, y0 = 0, gauge = 0.96): void {
  const r = 0.24;
  for (const dx of [-0.36, 0.36]) {
    b.cylinder('darkSteel', r, r, 0.07, 12, { x: x + dx, y: y0 + r, z: -gauge * 0.5, rx: Math.PI * 0.5 });
    b.cylinder('darkSteel', r, r, 0.07, 12, { x: x + dx, y: y0 + r, z: gauge * 0.5, rx: Math.PI * 0.5 });
    b.cylinder('steel', 0.045, 0.045, gauge + 0.14, 8, { x: x + dx, y: y0 + r, z: 0, rx: Math.PI * 0.5 });
  }
  for (const sz of [-gauge * 0.58, gauge * 0.58]) {
    b.box('navyDark', 1.04, 0.14, 0.09, { x, y: y0 + r + 0.06, z: sz });
  }
  b.box('darkSteel', 0.34, 0.14, gauge + 0.18, { x, y: y0 + r + 0.12, z: 0 });
}

export function trackBed(b: ModelBuilder, len: number, gauge = 0.96): void {
  const n = Math.max(4, Math.round(len / 0.34));
  for (let i = 0; i < n; i++) {
    const sx = -len * 0.46 + (i / (n - 1)) * len * 0.92;
    b.boxBase('bark', 0.14, 0.07, gauge + 0.52, sx, 0, 0);
  }
  for (const sz of [-gauge * 0.5, gauge * 0.5]) {
    b.boxBase('steel', len, 0.08, 0.05, 0, 0.07, sz);
  }
}

export function enclosure(
  b: ModelBuilder,
  x: number,
  y0: number,
  z: number,
  w: number,
  h: number,
  d: number,
  body: MaterialKey,
  accent: MaterialKey,
  winW = 0.72,
): void {
  b.boxBase(body, w, h, d, x, y0, z);
  b.boxBase(accent, w + 0.04, 0.12, d + 0.04, x, y0 + h - 0.12, z);
  if (winW > 0) {
    b.box('darkSteel', winW + 0.08, h * 0.5, 0.06, { x, y: y0 + h * 0.54, z: z + d * 0.5 });
    b.box('darkGlass', winW, h * 0.42, 0.04, { x, y: y0 + h * 0.54, z: z + d * 0.52 });
  }
}

export function vat(b: ModelBuilder, x: number, y0: number, z: number, w: number, h: number, d: number, wall: MaterialKey, liquid?: MaterialKey): void {
  const t = 0.09;
  b.boxBase(wall, w, t, d, x, y0, z);
  b.boxBase(wall, w, h, t, x, y0, z - d * 0.5 + t * 0.5);
  b.boxBase(wall, w, h, t, x, y0, z + d * 0.5 - t * 0.5);
  b.boxBase(wall, t, h, d - t * 2, x - w * 0.5 + t * 0.5, y0, z);
  b.boxBase(wall, t, h, d - t * 2, x + w * 0.5 - t * 0.5, y0, z);
  if (liquid) {
    b.boxBase(liquid, w - t * 2, h * 0.65, d - t * 2, x, y0 + t, z);
  }
}

export function containerBox(b: ModelBuilder, x: number, y0: number, z: number, len: number, h: number, w: number, mat: MaterialKey): void {
  b.boxBase(mat, len, h, w, x, y0, z);
  const ribs = Math.max(4, Math.floor(len / 0.28));
  for (let i = 0; i < ribs; i++) {
    const rx = x - len * 0.44 + (i / (ribs - 1)) * len * 0.88;
    b.box(mat, 0.05, h - 0.12, w + 0.04, { x: rx, y: y0 + h * 0.5, z });
  }
  for (const sx of [-len * 0.48, len * 0.48]) {
    for (const sz of [-w * 0.48, w * 0.48]) {
      b.box('darkSteel', 0.12, 0.12, 0.12, { x: x + sx, y: y0 + 0.06, z: z + sz });
      b.box('darkSteel', 0.12, 0.12, 0.12, { x: x + sx, y: y0 + h - 0.06, z: z + sz });
    }
  }
}

export function conveyorBelt(
  b: ModelBuilder,
  len: number,
  w: number,
  yStart: number,
  yEnd: number,
  frameMat: MaterialKey = 'deepBlue',
  beltMat: MaterialKey = 'rubber',
): void {
  const dx = len;
  const dy = yEnd - yStart;
  const hyp = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  const cy = (yStart + yEnd) * 0.5;
  b.boxBase('darkSteel', 0.07, Math.max(0.08, yStart), 0.07, -len * 0.44, 0, -w * 0.44);
  b.boxBase('darkSteel', 0.07, Math.max(0.08, yStart), 0.07, -len * 0.44, 0, w * 0.44);
  b.boxBase('darkSteel', 0.07, Math.max(0.08, yEnd), 0.07, len * 0.44, 0, -w * 0.44);
  b.boxBase('darkSteel', 0.07, Math.max(0.08, yEnd), 0.07, len * 0.44, 0, w * 0.44);
  b.box(frameMat, hyp, 0.12, w + 0.08, { x: 0, y: cy, z: 0, rz: ang });
  b.box(beltMat, hyp - 0.08, 0.04, w - 0.04, { x: 0, y: cy + 0.07, z: 0, rz: ang });
  b.cylinder('steel', 0.065, 0.065, w + 0.02, 10, { x: -len * 0.5, y: yStart, z: 0, rx: Math.PI * 0.5 });
  b.cylinder('steel', 0.065, 0.065, w + 0.02, 10, { x: len * 0.5, y: yEnd, z: 0, rx: Math.PI * 0.5 });
}

export function hopper(b: ModelBuilder, x: number, yBot: number, z: number, rTop: number, rBot: number, h: number, mat: MaterialKey = 'steel'): void {
  b.cylinder(mat, rTop, rBot, h, 4, { x, y: yBot + h * 0.5, z, ry: Math.PI * 0.25 });
}

export function drumRoll(
  b: ModelBuilder,
  x: number,
  y: number,
  z: number,
  r: number,
  len: number,
  mat: MaterialKey,
  coreMat: MaterialKey = 'darkSteel',
  axis: 'x' | 'z' | 'y' = 'z',
): void {
  const t: Transform = axis === 'z' ? { x, y, z, rx: Math.PI * 0.5 } : axis === 'x' ? { x, y, z, rz: Math.PI * 0.5 } : { x, y, z };
  b.cylinder(mat, r, r, len, 14, t);
  b.cylinder(coreMat, r * 0.28, r * 0.28, len + 0.03, 10, t);
}

export function carShell(b: ModelBuilder, x: number, y0: number, z: number, mat: MaterialKey, skeleton = false): void {
  if (skeleton) {
    b.boxBase(mat, 2.6, 0.14, 1.32, x, y0, z);
    for (const sz of [-0.6, 0.6]) {
      b.boxBase(mat, 2.4, 0.34, 0.08, x, y0 + 0.14, z + sz);
      pipe(b, mat, x - 0.9, y0 + 0.48, z + sz, x - 0.5, y0 + 1.05, z + sz * 0.85, 0.04, 6);
      pipe(b, mat, x - 0.5, y0 + 1.05, z + sz * 0.85, x + 0.45, y0 + 1.05, z + sz * 0.85, 0.04, 6);
      pipe(b, mat, x + 0.45, y0 + 1.05, z + sz * 0.85, x + 0.95, y0 + 0.48, z + sz, 0.04, 6);
      pipe(b, mat, x, y0 + 0.48, z + sz, x, y0 + 1.05, z + sz * 0.85, 0.035, 6);
    }
    b.box(mat, 0.08, 0.08, 1.05, { x: x - 0.5, y: y0 + 1.05, z });
    b.box(mat, 0.08, 0.08, 1.05, { x: x + 0.45, y: y0 + 1.05, z });
    b.box(mat, 0.1, 0.36, 1.24, { x: x + 1.15, y: y0 + 0.32, z });
    b.box(mat, 0.1, 0.36, 1.24, { x: x - 1.15, y: y0 + 0.32, z });
  } else {
    b.boxBase(mat, 2.7, 0.5, 1.38, x, y0, z);
    b.boxBase(mat, 1.35, 0.48, 1.22, x - 0.15, y0 + 0.5, z);
    b.box('darkGlass', 1.2, 0.38, 1.25, { x: x - 0.15, y: y0 + 0.72, z });
    b.box('darkGlass', 1.38, 0.38, 1.06, { x: x - 0.15, y: y0 + 0.72, z });
  }
}
