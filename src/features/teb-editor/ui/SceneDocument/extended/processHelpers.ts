import * as THREE from 'three';
import type { ModelBuilder } from '../objectsBuilder';
import { type MaterialKey, type Transform } from '../objectsBuilder';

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

export function torus(b: ModelBuilder, mat: MaterialKey, R: number, r: number, arc = Math.PI * 2, t?: Transform, rSegs = 8, tSegs = 14): void {
  b.addGeometry(mat, new THREE.TorusGeometry(R, r, rSegs, tSegs, arc), t);
}

export function hollowCyl(
  b: ModelBuilder,
  mat: MaterialKey,
  rOutBot: number,
  rOutTop: number,
  rInBot: number,
  rInTop: number,
  h: number,
  segs: number,
  t?: Transform,
): void {
  const half = h * 0.5;
  const pts = [
    new THREE.Vector2(rInBot, -half),
    new THREE.Vector2(rOutBot, -half),
    new THREE.Vector2(rOutTop, half),
    new THREE.Vector2(rInTop, half),
    new THREE.Vector2(rInBot, -half),
  ];
  b.addGeometry(mat, new THREE.LatheGeometry(pts, segs), t);
}

export function flange(b: ModelBuilder, mat: MaterialKey, x: number, y: number, z: number, r: number, th: number, axis: 'x' | 'y' | 'z'): void {
  const t: Transform = axis === 'x' ? { x, y, z, rz: Math.PI * 0.5 } : axis === 'z' ? { x, y, z, rx: Math.PI * 0.5 } : { x, y, z };
  b.cylinder(mat, r, r, th, 12, t);
}

export function handwheel(b: ModelBuilder, mat: MaterialKey, x: number, y: number, z: number, r: number, axis: 'x' | 'y' | 'z'): void {
  const tube = Math.max(0.018, r * 0.14);
  const t: Transform = axis === 'y' ? { x, y, z, rx: Math.PI * 0.5 } : axis === 'x' ? { x, y, z, ry: Math.PI * 0.5 } : { x, y, z };
  torus(b, mat, r, tube, Math.PI * 2, t, 6, 12);
  const s = r * 1.9;
  const w = tube * 1.1;
  if (axis === 'y') {
    b.box(mat, s, w, w, { x, y, z });
    b.box(mat, w, w, s, { x, y, z });
  } else if (axis === 'x') {
    b.box(mat, w, s, w, { x, y, z });
    b.box(mat, w, w, s, { x, y, z });
  } else {
    b.box(mat, s, w, w, { x, y, z });
    b.box(mat, w, s, w, { x, y, z });
  }
}

export function skid(b: ModelBuilder, w: number, d: number, h = 0.14, frameMat: MaterialKey = 'darkSteel', padMat: MaterialKey = 'archPlinth'): void {
  b.boxBase(padMat, w, h * 0.55, d, 0, 0, 0);
  const beamH = h * 0.45;
  for (const sz of [-d * 0.42, d * 0.42]) {
    b.boxBase(frameMat, w * 0.96, beamH, 0.1, 0, h * 0.55, sz);
  }
  for (const sx of [-w * 0.42, 0, w * 0.42]) {
    b.boxBase(frameMat, 0.09, beamH, d * 0.88, sx, h * 0.55, 0);
  }
}

export function vesselX(
  b: ModelBuilder,
  body: MaterialKey,
  cap: MaterialKey,
  x: number,
  y: number,
  z: number,
  len: number,
  r: number,
  saddles = true,
  saddleBase = 0,
): void {
  b.cylinder(body, r, r, len, 14, { x, y, z, rz: Math.PI * 0.5 });
  b.sphere(cap, r, 12, 8, { x: x - len * 0.5, y, z });
  b.sphere(cap, r, 12, 8, { x: x + len * 0.5, y, z });
  if (saddles && y - r > saddleBase) {
    const sh = Math.max(0.12, y - r * 0.35 - saddleBase);
    for (const sx of [x - len * 0.32, x + len * 0.32]) {
      b.boxBase('darkSteel', 0.14, sh, r * 1.45, sx, saddleBase, z);
    }
  }
}

export function vesselY(b: ModelBuilder, body: MaterialKey, cap: MaterialKey, x: number, yBot: number, z: number, h: number, r: number, legs = 0): void {
  const cy = yBot + legs + r + h * 0.5;
  if (legs > 0) {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      b.cylinder('darkSteel', 0.045, 0.055, legs + r * 0.6, 8, {
        x: x + Math.cos(a) * r * 0.78,
        y: yBot + (legs + r * 0.6) * 0.5,
        z: z + Math.sin(a) * r * 0.78,
      });
    }
  }
  b.cylinder(body, r, r, h, 14, { x, y: cy, z });
  b.sphere(cap, r, 12, 8, { x, y: cy - h * 0.5, z });
  b.sphere(cap, r, 12, 8, { x, y: cy + h * 0.5, z });
}

export function ladder(b: ModelBuilder, mat: MaterialKey, x: number, y0: number, y1: number, z: number, w = 0.22, facing: 'z' | 'x' = 'z'): void {
  const h = y1 - y0;
  if (h <= 0.05) return;
  const cy = (y0 + y1) * 0.5;
  const hw = w * 0.5;
  const rungs = Math.max(2, Math.floor(h / 0.24));
  if (facing === 'z') {
    b.box(mat, 0.025, h, 0.025, { x: x - hw, y: cy, z });
    b.box(mat, 0.025, h, 0.025, { x: x + hw, y: cy, z });
    for (let i = 1; i <= rungs; i++) {
      b.box(mat, w, 0.02, 0.02, { x, y: y0 + (i / (rungs + 1)) * h, z });
    }
  } else {
    b.box(mat, 0.025, h, 0.025, { x, y: cy, z: z - hw });
    b.box(mat, 0.025, h, 0.025, { x, y: cy, z: z + hw });
    for (let i = 1; i <= rungs; i++) {
      b.box(mat, 0.02, 0.02, w, { x, y: y0 + (i / (rungs + 1)) * h, z });
    }
  }
}

export function railing(b: ModelBuilder, mat: MaterialKey, x: number, y: number, z: number, w: number, d: number, h = 0.28): void {
  const hw = w * 0.5;
  const hd = d * 0.5;
  for (const sx of [-hw, hw]) {
    for (const sz of [-hd, hd]) {
      b.boxBase(mat, 0.026, h, 0.026, x + sx, y, z + sz);
    }
  }
  for (const ry of [y + h * 0.5, y + h]) {
    b.box(mat, w, 0.022, 0.022, { x, y: ry, z: z + hd });
    b.box(mat, w, 0.022, 0.022, { x, y: ry, z: z - hd });
    b.box(mat, 0.022, 0.022, d, { x: x + hw, y: ry, z });
    b.box(mat, 0.022, 0.022, d, { x: x - hw, y: ry, z });
  }
}

export function column(b: ModelBuilder, body: MaterialKey, trim: MaterialKey, x: number, z: number, r: number, h: number, rings = 3, withLadder = true): void {
  b.cylinder('archPlinth', r * 1.35, r * 1.45, 0.22, 12, { x, y: 0.11, z });
  b.cylinder(body, r, r, h - 0.22 - r, 14, { x, y: 0.22 + (h - 0.22 - r) * 0.5, z });
  b.sphere(trim, r, 12, 8, { x, y: h - r, z });
  for (let i = 1; i <= rings; i++) {
    const ry = 0.22 + ((h - 0.5) * i) / (rings + 1);
    b.cylinder(trim, r + 0.16, r + 0.16, 0.06, 14, { x, y: ry, z });
    torus(b, 'safetyYellow', r + 0.16, 0.018, Math.PI * 2, { x, y: ry + 0.2, z, rx: Math.PI * 0.5 }, 5, 14);
  }
  if (withLadder) {
    ladder(b, 'darkSteel', x, 0.22, h - r * 0.8, z + r + 0.18, 0.2, 'z');
  }
}

export function motor(b: ModelBuilder, mat: MaterialKey, x: number, y: number, z: number, r: number, len: number, axis: 'x' | 'z' = 'x'): void {
  const t: Transform = axis === 'x' ? { x, y, z, rz: Math.PI * 0.5 } : { x, y, z, rx: Math.PI * 0.5 };
  b.cylinder(mat, r, r, len, 12, t);
  for (let i = -2; i <= 2; i++) {
    const off = (i / 3) * len * 0.42;
    const ft: Transform = axis === 'x' ? { x: x + off, y, z, rz: Math.PI * 0.5 } : { x, y, z: z + off, rx: Math.PI * 0.5 };
    b.cylinder('darkSteel', r * 1.12, r * 1.12, 0.025, 12, ft);
  }
  b.boxBase('darkSteel', r * 0.75, r * 0.45, r * 0.75, x, y + r * 0.85, z);
}

export function pumpVolute(b: ModelBuilder, body: MaterialKey, accent: MaterialKey, x: number, y: number, z: number, r = 0.28): void {
  b.cylinder(body, r, r, r * 0.7, 14, { x, y, z, rz: Math.PI * 0.5 });
  b.cylinder(accent, r * 0.4, r * 0.4, r * 1.1, 10, { x, y: y + r * 0.85, z });
  flange(b, 'steel', x, y + r * 1.4, z, r * 0.58, 0.05, 'y');
  b.cylinder(accent, r * 0.42, r * 0.42, r * 0.9, 10, { x: x + r * 0.7, y, z, rz: Math.PI * 0.5 });
  flange(b, 'steel', x + r * 1.15, y, z, r * 0.6, 0.05, 'x');
}

export function cabinet(
  b: ModelBuilder,
  body: MaterialKey,
  accent: MaterialKey,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  screen = false,
): void {
  b.boxBase('darkSteel', w * 1.02, 0.1, d * 1.02, x, y, z);
  b.boxBase(body, w, h - 0.1, d, x, y + 0.1, z);
  b.box(accent, w * 0.92, 0.08, d * 0.06, { x, y: y + h - 0.12, z: z + d * 0.5 + 0.01 });
  b.box('darkSteel', 0.025, h * 0.76, 0.02, { x, y: y + h * 0.5, z: z + d * 0.5 + 0.01 });
  for (const sx of [-0.08, 0.08]) {
    b.box('steel', 0.025, 0.14, 0.04, { x: x + sx, y: y + h * 0.5, z: z + d * 0.5 + 0.02 });
  }
  if (screen) {
    b.box('darkGlass', w * 0.46, h * 0.24, 0.03, { x: x - w * 0.16, y: y + h * 0.68, z: z + d * 0.5 + 0.02 });
    b.cylinder('tealLight', 0.035, 0.035, 0.04, 8, { x: x + w * 0.24, y: y + h * 0.72, z: z + d * 0.5 + 0.02, rx: Math.PI * 0.5 });
    b.cylinder('medicalRed', 0.035, 0.035, 0.04, 8, { x: x + w * 0.24, y: y + h * 0.6, z: z + d * 0.5 + 0.02, rx: Math.PI * 0.5 });
  }
}

export function hopper(
  b: ModelBuilder,
  mat: MaterialKey,
  x: number,
  yBot: number,
  z: number,
  rTop: number,
  rBot: number,
  h: number,
  legsH = 0,
  segs = 4,
): void {
  const ry = segs === 4 ? Math.PI * 0.25 : 0;
  b.cylinder(mat, rTop, rBot, h, segs, { x, y: yBot + legsH + h * 0.5, z, ry });
  if (legsH > 0) {
    const spread = rTop * 0.66;
    for (const sx of [-spread, spread]) {
      for (const sz of [-spread, spread]) {
        b.boxBase('darkSteel', 0.08, legsH + h * 0.7, 0.08, x + sx, yBot, z + sz);
      }
    }
  }
}

export function cyclone(
  b: ModelBuilder,
  body: MaterialKey,
  accent: MaterialKey,
  x: number,
  yBot: number,
  z: number,
  r: number,
  hCyl: number,
  hCone: number,
): void {
  b.cylinder(body, r, r * 0.24, hCone, 14, { x, y: yBot + hCone * 0.5, z });
  b.cylinder(body, r, r, hCyl, 14, { x, y: yBot + hCone + hCyl * 0.5, z });
  b.cylinder(accent, r * 0.45, r * 0.45, hCyl * 0.65, 12, { x, y: yBot + hCone + hCyl + hCyl * 0.3, z });
  b.box(accent, r * 1.15, r * 0.55, r * 0.45, { x: x - r * 0.85, y: yBot + hCone + hCyl * 0.7, z: z + r * 0.52 });
}

export function basin(
  b: ModelBuilder,
  wall: MaterialKey,
  liquid: MaterialKey,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  wt = 0.12,
): void {
  b.boxBase(wall, w, wt, d, x, y, z);
  b.boxBase(wall, w, h, wt, x, y, z + (d - wt) * 0.5);
  b.boxBase(wall, w, h, wt, x, y, z - (d - wt) * 0.5);
  b.boxBase(wall, wt, h, d - wt * 2, x - (w - wt) * 0.5, y, z);
  b.boxBase(wall, wt, h, d - wt * 2, x + (w - wt) * 0.5, y, z);
  b.boxBase(liquid, w - wt * 2, h * 0.72, d - wt * 2, x, y + wt, z);
}

export function roundBasin(b: ModelBuilder, wall: MaterialKey, liquid: MaterialKey, x: number, y: number, z: number, r: number, h: number, wt = 0.12): void {
  b.cylinder(wall, r, r, wt, 20, { x, y: y + wt * 0.5, z });
  hollowCyl(b, wall, r, r, r - wt, r - wt, h, 20, { x, y: y + h * 0.5, z });
  b.cylinder(liquid, r - wt, r - wt, h * 0.7, 18, { x, y: y + wt + h * 0.35, z });
}

export function conveyor(
  b: ModelBuilder,
  frame: MaterialKey,
  belt: MaterialKey,
  x: number,
  y: number,
  z: number,
  len: number,
  w: number,
  tilt = 0,
  legs = true,
): void {
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  b.box(frame, len, 0.14, w + 0.12, { x, y, z, rz: tilt });
  b.box(belt, len * 0.98, 0.06, w, { x: x - sin * 0.08, y: y + cos * 0.08, z, rz: tilt });
  for (const s of [-1, 1]) {
    const ex = x + s * len * 0.48 * cos;
    const ey = y + s * len * 0.48 * sin;
    b.cylinder('steel', 0.1, 0.1, w + 0.14, 10, { x: ex, y: ey, z, rx: Math.PI * 0.5 });
    if (legs && ey > 0.12) {
      for (const sz of [-w * 0.48, w * 0.48]) {
        b.boxBase('darkSteel', 0.08, ey, 0.08, ex, 0, z + sz);
      }
    }
  }
}

export function finBank(
  b: ModelBuilder,
  frame: MaterialKey,
  fin: MaterialKey,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  count = 8,
): void {
  b.boxBase(frame, w, 0.08, d, x, y, z);
  b.boxBase(frame, w, 0.08, d, x, y + h - 0.08, z);
  for (let i = 0; i < count; i++) {
    const fx = x - w * 0.44 + (i / Math.max(1, count - 1)) * w * 0.88;
    b.boxBase(fin, 0.03, h - 0.14, d * 0.9, fx, y + 0.07, z);
  }
}

export function insulator(b: ModelBuilder, x: number, y: number, z: number, h: number, r = 0.08, discs = 5): void {
  b.cylinder('archLight', r * 0.55, r * 0.55, h, 10, { x, y: y + h * 0.5, z });
  for (let i = 0; i < discs; i++) {
    const dy = y + ((i + 0.5) / discs) * h;
    b.cylinder('archWhite', r, r * 0.65, h / (discs * 2.2), 10, { x, y: dy, z });
  }
  b.cylinder('steel', r * 0.65, r * 0.65, 0.06, 10, { x, y: y + h + 0.03, z });
}

export function gauge(b: ModelBuilder, x: number, y: number, z: number, r = 0.14, stemH = 0.2): void {
  b.cylinder('steel', r * 0.22, r * 0.22, stemH, 8, { x, y: y + stemH * 0.5, z });
  const cy = y + stemH + r;
  b.cylinder('darkSteel', r, r, r * 0.48, 16, { x, y: cy, z, rx: Math.PI * 0.5 });
  b.cylinder('archWhite', r * 0.85, r * 0.85, r * 0.52, 16, { x, y: cy, z, rx: Math.PI * 0.5 });
  b.box('medicalRed', r * 0.65, r * 0.1, 0.02, { x: x + r * 0.18, y: cy + r * 0.12, z: z + r * 0.28, rz: 0.45 });
}

export function chassis(b: ModelBuilder, x: number, z: number, len: number, w: number, wheelR: number, axles = 2): void {
  b.boxBase('darkSteel', len, 0.16, w * 0.86, x, wheelR * 1.25, z);
  for (let i = 0; i < axles; i++) {
    const ax = axles === 1 ? x : x - len * 0.34 + (i / (axles - 1)) * len * 0.68;
    b.wheelZ(ax, z - w * 0.5, wheelR, 0.16);
    b.wheelZ(ax, z + w * 0.5, wheelR, 0.16);
  }
}

export function drumX(b: ModelBuilder, mat: MaterialKey, x: number, y: number, z: number, r: number, len: number, flanges = true): void {
  b.cylinder(mat, r, r, len, 16, { x, y, z, rz: Math.PI * 0.5 });
  if (flanges) {
    for (const sx of [-len * 0.48, len * 0.48]) {
      b.cylinder('darkSteel', r * 1.18, r * 1.18, 0.06, 16, { x: x + sx, y, z, rz: Math.PI * 0.5 });
    }
  }
}

export function beamFrame(b: ModelBuilder, mat: MaterialKey, x: number, y: number, z: number, w: number, h: number, d: number, t = 0.09): void {
  for (const sx of [-w * 0.5 + t * 0.5, w * 0.5 - t * 0.5]) {
    for (const sz of [-d * 0.5 + t * 0.5, d * 0.5 - t * 0.5]) {
      b.boxBase(mat, t, h, t, x + sx, y, z + sz);
    }
  }
  b.boxBase(mat, w, t, t, x, y + h - t, z + d * 0.5 - t * 0.5);
  b.boxBase(mat, w, t, t, x, y + h - t, z - d * 0.5 + t * 0.5);
  b.boxBase(mat, t, t, d, x + w * 0.5 - t * 0.5, y + h - t, z);
  b.boxBase(mat, t, t, d, x - w * 0.5 + t * 0.5, y + h - t, z);
}

export function furnace(
  b: ModelBuilder,
  body: MaterialKey,
  glow: MaterialKey,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  stackH = 1.0,
): void {
  b.boxBase('archPlinth', w * 1.08, 0.16, d * 1.08, x, y, z);
  b.boxBase(body, w, h, d, x, y + 0.16, z);
  b.box(glow, w * 0.46, h * 0.34, 0.05, { x, y: y + 0.16 + h * 0.45, z: z + d * 0.5 + 0.01 });
  b.box('darkSteel', w * 0.54, h * 0.42, 0.03, { x, y: y + 0.16 + h * 0.45, z: z + d * 0.5 });
  b.cylinder('darkSteel', Math.min(w, d) * 0.22, Math.min(w, d) * 0.28, stackH, 12, {
    x: x - w * 0.22,
    y: y + 0.16 + h + stackH * 0.5,
    z: z - d * 0.18,
  });
}

export function fanHousing(b: ModelBuilder, mat: MaterialKey, x: number, y: number, z: number, r: number, w: number): void {
  b.cylinder(mat, r, r, w, 14, { x, y, z, rx: Math.PI * 0.5 });
  b.boxBase(mat, r * 0.9, r * 1.25, w * 0.9, x + r * 0.55, y, z);
  b.cylinder('darkSteel', r * 0.55, r * 0.55, w + 0.08, 12, { x, y, z, rx: Math.PI * 0.5 });
}

export function stackGrid(
  b: ModelBuilder,
  mat: MaterialKey,
  x: number,
  y: number,
  z: number,
  itemW: number,
  itemH: number,
  itemD: number,
  cols: number,
  rows: number,
  layers: number,
  gap = 0.04,
): void {
  const totalW = cols * itemW + (cols - 1) * gap;
  const totalD = rows * itemD + (rows - 1) * gap;
  for (let l = 0; l < layers; l++) {
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        b.boxBase(
          mat,
          itemW,
          itemH,
          itemD,
          x - totalW * 0.5 + itemW * 0.5 + c * (itemW + gap),
          y + l * (itemH + gap * 0.4),
          z - totalD * 0.5 + itemD * 0.5 + r * (itemD + gap),
        );
      }
    }
  }
}
