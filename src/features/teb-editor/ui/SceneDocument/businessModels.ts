import * as THREE from 'three';
import { ModelBuilder, type MaterialKey } from './objectsBuilder';

const UP_AXIS = new THREE.Vector3(0, 1, 0);

/** Adds a cylindrical strut connecting two 3D points. */
function addTube(
  b: ModelBuilder,
  mat: MaterialKey,
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number,
  radius: number,
  segments = 8,
): void {
  const start = new THREE.Vector3(x1, y1, z1);
  const end = new THREE.Vector3(x2, y2, z2);
  const delta = new THREE.Vector3().subVectors(end, start);
  const len = delta.length();
  if (len < 1e-4) {
    return;
  }
  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(UP_AXIS, delta.normalize());
  const geo = new THREE.CylinderGeometry(radius, radius, len, segments);
  geo.applyMatrix4(new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1)));
  b.addGeometry(mat, geo);
}

/** Adds a swivel caster wheel resting on y = 0. */
function addCaster(b: ModelBuilder, x: number, z: number, radius = 0.045): void {
  b.cylinder('rubber', radius, radius, radius * 0.65, 10, { x, y: radius, z, rx: Math.PI * 0.5 });
  b.cylinder('steel', radius * 0.48, radius * 0.48, radius * 0.72, 8, { x, y: radius, z, rx: Math.PI * 0.5 });
  b.box('darkSteel', radius * 0.7, radius * 1.1, radius * 0.9, { x, y: radius * 1.55, z });
}

/** Adds a slim spoked wheel (bicycle / wheelchair) with axle along Z, resting on y = 0. */
function addSpokedWheel(b: ModelBuilder, x: number, z: number, radius: number, tireWidth: number, spokeCount = 6): void {
  const rimSegs = 14;
  const rMid = radius - tireWidth * 0.5;
  for (let i = 0; i < rimSegs; i += 1) {
    const a1 = (i / rimSegs) * Math.PI * 2;
    const a2 = ((i + 1) / rimSegs) * Math.PI * 2;
    addTube(
      b,
      'rubber',
      x + Math.cos(a1) * rMid,
      radius + Math.sin(a1) * rMid,
      z,
      x + Math.cos(a2) * rMid,
      radius + Math.sin(a2) * rMid,
      z,
      tireWidth * 0.55,
      6,
    );
    const rSteel = rMid - tireWidth * 0.45;
    addTube(
      b,
      'steel',
      x + Math.cos(a1) * rSteel,
      radius + Math.sin(a1) * rSteel,
      z,
      x + Math.cos(a2) * rSteel,
      radius + Math.sin(a2) * rSteel,
      z,
      tireWidth * 0.25,
      6,
    );
  }
  b.cylinder('darkSteel', 0.035, 0.035, tireWidth * 1.6, 8, { x, y: radius, z, rx: Math.PI * 0.5 });
  for (let i = 0; i < spokeCount; i += 1) {
    const a = (i / spokeCount) * Math.PI;
    const dx = Math.cos(a) * (rMid - tireWidth * 0.45);
    const dy = Math.sin(a) * (rMid - tireWidth * 0.45);
    addTube(b, 'steel', x - dx, radius - dy, z, x + dx, radius + dy, z, 0.008, 5);
  }
}

/** Adds a desktop monitor standing on yBase, facing +Z (rotated by ry). */
function addMonitor(b: ModelBuilder, x: number, yBase: number, z: number, w = 0.42, h = 0.26, ry = 0): void {
  b.boxBase('darkSteel', w * 0.42, 0.02, 0.14, x, yBase, z, ry);
  b.boxBase('darkSteel', 0.04, 0.12, 0.04, x, yBase + 0.02, z, ry);
  const sy = yBase + 0.12 + h * 0.5;
  b.box('navyDark', w, h, 0.035, { x, y: sy, z, ry });
  const offX = Math.sin(ry) * 0.018;
  const offZ = Math.cos(ry) * 0.018;
  b.box('tealLight', w - 0.05, h - 0.05, 0.01, { x: x + offX, y: sy, z: z + offZ, ry });
}

/** Adds a compact office swivel chair centered at (x, z), facing +Z rotated by ry. */
function addSwivelChair(b: ModelBuilder, x: number, z: number, ry = 0, seatMat: MaterialKey = 'deepBlue'): void {
  for (let i = 0; i < 5; i += 1) {
    const a = ry + (i / 5) * Math.PI * 2;
    const ex = x + Math.cos(a) * 0.22;
    const ez = z + Math.sin(a) * 0.22;
    addTube(b, 'darkSteel', x, 0.08, z, ex, 0.05, ez, 0.018, 6);
    b.cylinder('rubber', 0.025, 0.025, 0.025, 6, { x: ex, y: 0.025, z: ez });
  }
  b.cylinder('darkSteel', 0.028, 0.032, 0.34, 8, { x, y: 0.25, z });
  b.box(seatMat, 0.42, 0.07, 0.4, { x, y: 0.44, z, ry });
  const backX = x - Math.sin(ry) * 0.18;
  const backZ = z - Math.cos(ry) * 0.18;
  b.box('darkSteel', 0.06, 0.26, 0.03, { x: backX, y: 0.57, z: backZ, ry });
  b.box(seatMat, 0.38, 0.34, 0.06, { x: backX, y: 0.72, z: backZ, ry });
}

/** Adds an extruded 3D cross symbol aligned to an axis normal. */
function addCross(b: ModelBuilder, mat: MaterialKey, x: number, y: number, z: number, size: number, arm: number, depth: number, normal: 'x' | 'y' | 'z'): void {
  if (normal === 'z') {
    b.box(mat, size, arm, depth, { x, y, z });
    b.box(mat, arm, size, depth, { x, y, z });
  } else if (normal === 'x') {
    b.box(mat, depth, arm, size, { x, y, z });
    b.box(mat, depth, size, arm, { x, y, z });
  } else {
    b.box(mat, size, depth, arm, { x, y, z });
    b.box(mat, arm, depth, size, { x, y, z });
  }
}

/* ============================================================================
 * 1. МАГАЗИН И МАРКЕТПЛЕЙС (8)
 * ============================================================================ */

function buildShop(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Plinth & main building shell (~3.0 x 2.2 x 2.35, facade +Z)
  b.boxBase('archPlinth', 3.0, 0.12, 2.2, 0, 0, 0);
  b.boxBase('archWhite', 2.76, 1.72, 1.88, 0, 0.12, -0.06);
  b.boxBase('deepBlue', 2.8, 0.22, 1.92, 0, 0.12, -0.06);
  b.boxBase('archTrim', 2.86, 0.1, 1.98, 0, 1.84, -0.06);

  // Large display showcase window on front-left (+Z)
  b.box('navyDark', 1.48, 1.12, 0.08, { x: -0.48, y: 0.96, z: 0.88 });
  b.box('darkGlass', 1.36, 1.0, 0.04, { x: -0.48, y: 0.96, z: 0.91 });
  // Interior display stand & bright window light bar
  b.box('headlight', 1.24, 0.05, 0.06, { x: -0.48, y: 1.42, z: 0.87 });
  b.boxBase('safetyYellow', 0.28, 0.34, 0.18, -0.82, 0.48, 0.84);
  b.boxBase('teal', 0.32, 0.44, 0.18, -0.44, 0.48, 0.84);
  b.boxBase('industrialOrange', 0.24, 0.26, 0.18, -0.08, 0.48, 0.84);

  // Striped awning over storefront
  const stripeCount = 7;
  const awningW = 2.52;
  const sw = awningW / stripeCount;
  for (let i = 0; i < stripeCount; i += 1) {
    const sx = -awningW * 0.5 + (i + 0.5) * sw;
    const mat: MaterialKey = i % 2 === 0 ? 'industrialOrange' : 'archWhite';
    b.box(mat, sw - 0.008, 0.06, 0.56, { x: sx, y: 1.62, z: 1.12, rx: 0.36 });
    b.box(mat, sw - 0.008, 0.12, 0.04, { x: sx, y: 1.47, z: 1.38 });
  }

  // Glass entrance door on front-right
  b.boxBase('teal', 0.72, 1.32, 0.08, 0.84, 0.12, 0.88);
  b.boxBase('darkGlass', 0.56, 1.14, 0.05, 0.84, 0.2, 0.91);
  b.box('steel', 0.03, 0.3, 0.06, { x: 0.64, y: 0.76, z: 0.94 });

  // Roof fascia sign & HVAC unit
  b.boxBase('deepBlue', 1.84, 0.36, 0.16, -0.1, 1.94, 0.78);
  b.box('tealLight', 1.62, 0.18, 0.04, { x: -0.1, y: 2.12, z: 0.87 });
  b.boxBase('archLight', 0.62, 0.32, 0.48, 0.82, 1.94, -0.46);
  b.cylinder('darkSteel', 0.15, 0.15, 0.05, 10, { x: 0.82, y: 2.27, z: -0.46 });

  // Sidewalk A-frame promo board
  b.box('wood', 0.34, 0.5, 0.04, { x: 1.32, y: 0.36, z: 0.92, rx: -0.22 });
  b.box('wood', 0.34, 0.5, 0.04, { x: 1.32, y: 0.36, z: 0.72, rx: 0.22 });
  b.box('archWhite', 0.26, 0.36, 0.02, { x: 1.32, y: 0.38, z: 0.94, rx: -0.22 });

  return b.build(kind);
}

function buildShelf(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Retail supermarket gondola (~1.84 x 0.86 x 1.8, facade +Z)
  b.boxBase('navyDark', 1.76, 0.14, 0.82, 0, 0, 0);
  // Central perforated spine & end uprights
  b.boxBase('archWhite', 1.72, 1.5, 0.06, 0, 0.14, 0);
  for (const sx of [-0.86, 0.86]) {
    b.boxBase('archTrim', 0.05, 1.56, 0.18, sx, 0.14, 0);
  }
  // Top promo header sign
  b.boxBase('deepBlue', 1.78, 0.18, 0.16, 0, 1.64, 0);
  b.box('tealLight', 1.54, 0.08, 0.18, { x: 0, y: 1.73, z: 0 });

  // 4 tiers on both +Z and -Z faces with price-tag rails & stocked goods
  const shelfYs = [0.22, 0.62, 1.0, 1.36];
  const productColors: MaterialKey[] = ['teal', 'safetyYellow', 'medicalRed', 'industrialOrange', 'deepBlue', 'cardboard'];
  for (let tier = 0; tier < shelfYs.length; tier += 1) {
    const sy = shelfYs[tier];
    const depth = tier === 0 ? 0.38 : 0.32;
    for (const side of [-1, 1]) {
      const sz = side * (0.03 + depth * 0.5);
      b.boxBase('archLight', 1.68, 0.035, depth, 0, sy, sz);
      // Price-tag strip along front edge
      b.box(tier % 2 === 0 ? 'safetyYellow' : 'industrialOrange', 1.68, 0.038, 0.018, {
        x: 0,
        y: sy + 0.018,
        z: side * (0.03 + depth + 0.008),
      });
      // Assorted boxes & cans
      for (let slot = 0; slot < 6; slot += 1) {
        const px = -0.66 + slot * 0.26;
        const mat = productColors[(tier * 2 + slot + (side > 0 ? 0 : 3)) % productColors.length];
        if ((slot + tier) % 3 === 0) {
          b.cylinder(mat, 0.055, 0.055, 0.2, 8, { x: px - 0.05, y: sy + 0.135, z: sz });
          b.cylinder(mat, 0.055, 0.055, 0.2, 8, { x: px + 0.06, y: sy + 0.135, z: sz });
        } else {
          const h = 0.18 + ((slot + tier) % 2) * 0.07;
          b.boxBase(mat, 0.18, h, 0.2, px, sy + 0.035, sz);
        }
      }
    }
  }

  return b.build(kind);
}

function buildCart(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Shopping cart (~0.66 x 1.04 x 0.98, nose +Z, handle -Z)
  for (const cx of [-0.25, 0.25]) {
    addCaster(b, cx, 0.36, 0.048);
    addCaster(b, cx, -0.34, 0.048);
  }
  // Tubular steel undercarriage & bottom tray
  for (const sx of [-0.25, 0.25]) {
    addTube(b, 'steel', sx, 0.14, -0.36, sx, 0.14, 0.38, 0.018);
    addTube(b, 'steel', sx, 0.14, -0.36, sx, 0.88, -0.44, 0.02);
    addTube(b, 'steel', sx, 0.14, 0.12, sx, 0.44, -0.36, 0.016);
  }
  b.box('steel', 0.5, 0.02, 0.64, { x: 0, y: 0.15, z: 0.02 });
  // Push handle bar with red grip & coin lock
  b.cylinder('medicalRed', 0.026, 0.026, 0.56, 10, { x: 0, y: 0.9, z: -0.44, rz: Math.PI * 0.5 });
  b.box('navyDark', 0.08, 0.05, 0.05, { x: 0.2, y: 0.91, z: -0.44 });

  // Tapered wire basket (wider at back -Z, narrower at front +Z)
  const yBot = 0.44;
  const yTop = 0.82;
  const zBack = -0.34;
  const zFront = 0.46;
  const wBack = 0.28;
  const wFront = 0.22;

  // Perimeter wire loops (bottom, mid, top)
  for (const frac of [0, 0.5, 1]) {
    const y = yBot + (yTop - yBot) * frac;
    const zf = zFront + frac * 0.04;
    const zb = zBack - frac * 0.02;
    const wb = wBack + frac * 0.02;
    const wf = wFront + frac * 0.02;
    addTube(b, 'steel', -wb, y, zb, -wf, y, zf, 0.011);
    addTube(b, 'steel', wb, y, zb, wf, y, zf, 0.011);
    addTube(b, 'steel', -wf, y, zf, wf, y, zf, 0.011);
    addTube(b, 'steel', -wb, y, zb, wb, y, zb, 0.011);
  }
  // Vertical side ribs & bottom grille bars
  for (let i = 0; i <= 5; i += 1) {
    const t = i / 5;
    const z = zBack + (zFront - zBack) * t;
    const w = wBack + (wFront - wBack) * t;
    addTube(b, 'steel', -w, yBot, z, -w - 0.02, yTop, z, 0.009);
    addTube(b, 'steel', w, yBot, z, w + 0.02, yTop, z, 0.009);
    addTube(b, 'steel', -w, yBot, z, w, yBot, z, 0.009);
  }
  // Child seat flap in red/orange
  b.box('medicalRed', 0.48, 0.03, 0.2, { x: 0, y: 0.62, z: -0.22 });
  b.box('medicalRed', 0.48, 0.18, 0.03, { x: 0, y: 0.72, z: -0.14 });

  // Groceries inside basket
  b.boxBase('cardboard', 0.22, 0.24, 0.2, -0.06, yBot + 0.01, 0.12);
  b.cylinder('teal', 0.055, 0.055, 0.26, 8, { x: 0.11, y: yBot + 0.14, z: 0.16 });
  b.boxBase('safetyYellow', 0.16, 0.18, 0.14, 0.08, yBot + 0.01, 0.32);

  return b.build(kind);
}

function buildSelfCheckout(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Self-checkout kiosk (~1.36 x 0.8 x 1.62, facade +Z)
  b.boxBase('navyDark', 1.28, 0.1, 0.68, 0, 0, 0);
  // Central scanner pedestal
  b.boxBase('archWhite', 0.58, 0.76, 0.64, 0, 0.1, 0);
  b.box('teal', 0.6, 0.1, 0.66, { x: 0, y: 0.74, z: 0 });

  // Left basket shelf
  b.boxBase('archLight', 0.36, 0.05, 0.54, -0.46, 0.64, 0.02);
  b.box('darkSteel', 0.04, 0.28, 0.04, { x: -0.58, y: 0.5, z: 0.02, rz: -0.35 });

  // Right bagging scale platform & bag rack
  b.boxBase('steel', 0.42, 0.06, 0.56, 0.48, 0.72, 0.02);
  b.boxBase('darkSteel', 0.36, 0.62, 0.48, 0.48, 0.1, 0.02);
  for (const bx of [0.34, 0.62]) {
    addTube(b, 'steel', bx, 0.78, -0.18, bx, 1.06, -0.18, 0.012);
    addTube(b, 'steel', bx, 1.06, -0.18, bx, 1.06, 0.02, 0.012);
  }

  // Flat glass barcode scanner bed with red laser slot
  b.box('darkGlass', 0.34, 0.02, 0.32, { x: 0, y: 0.87, z: 0.06 });
  b.box('medicalRed', 0.18, 0.025, 0.025, { x: 0, y: 0.872, z: 0.06 });

  // Touchscreen column, angled display, card reader & receipt printer
  b.boxBase('navyDark', 0.26, 0.44, 0.18, 0, 0.86, -0.16);
  b.box('navyDark', 0.46, 0.34, 0.06, { x: 0, y: 1.24, z: -0.06, rx: -0.22 });
  b.box('tealLight', 0.4, 0.28, 0.02, { x: 0, y: 1.24, z: -0.025, rx: -0.22 });
  // Card PIN pad on right arm
  b.box('darkSteel', 0.12, 0.16, 0.05, { x: 0.28, y: 1.04, z: 0.08, rx: -0.45 });
  b.box('headlight', 0.08, 0.04, 0.02, { x: 0.28, y: 1.09, z: 0.1, rx: -0.45 });
  // Receipt slot & paper strip
  b.box('darkSteel', 0.14, 0.03, 0.05, { x: -0.2, y: 0.98, z: 0.18 });
  b.box('archWhite', 0.08, 0.1, 0.01, { x: -0.2, y: 0.94, z: 0.21, rx: 0.3 });

  // Tall status light pole
  b.cylinder('steel', 0.018, 0.018, 0.42, 8, { x: -0.18, y: 1.38, z: -0.22 });
  b.cylinder('tealLight', 0.045, 0.045, 0.12, 10, { x: -0.18, y: 1.62, z: -0.22 });

  return b.build(kind);
}

function buildFridge(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Commercial refrigerated display cabinet (~1.92 x 0.88 x 1.94, facade +Z)
  b.boxBase('navyDark', 1.88, 0.26, 0.84, 0, 0, 0);
  // Compressor louver vents at bottom
  for (let i = 0; i < 6; i += 1) {
    b.box('darkSteel', 1.64, 0.02, 0.03, { x: 0, y: 0.06 + i * 0.032, z: 0.42 });
  }
  // Insulated cabinet body
  b.boxBase('archWhite', 1.88, 1.44, 0.84, 0, 0.26, 0);
  b.boxBase('deepBlue', 0.08, 1.7, 0.86, -0.94, 0, 0);
  b.boxBase('deepBlue', 0.08, 1.7, 0.86, 0.94, 0, 0);

  // Top illuminated lightbox header
  b.boxBase('deepBlue', 1.96, 0.24, 0.88, 0, 1.7, 0);
  b.box('tealLight', 1.74, 0.14, 0.04, { x: 0, y: 1.82, z: 0.44 });

  // Recessed cold interior with 4 shelves & chilled drinks
  b.box('archLight', 1.72, 1.32, 0.12, { x: 0, y: 0.98, z: 0.34 });
  b.box('headlight', 1.68, 0.04, 0.08, { x: 0, y: 1.62, z: 0.36 });
  const rowMats: MaterialKey[] = ['tealLight', 'safetyYellow', 'medicalRed', 'deepBlue'];
  for (let row = 0; row < 4; row += 1) {
    const sy = 0.4 + row * 0.31;
    b.box('steel', 1.7, 0.025, 0.2, { x: 0, y: sy, z: 0.32 });
    const mat = rowMats[row];
    for (let col = 0; col < 9; col += 1) {
      b.cylinder(mat, 0.042, 0.042, 0.19, 8, { x: -0.72 + col * 0.18, y: sy + 0.11, z: 0.33 });
    }
  }

  // 3 tall glass doors with steel frames & handles
  for (const dx of [-0.58, 0, 0.58]) {
    b.box('archTrim', 0.56, 1.36, 0.04, { x: dx, y: 0.98, z: 0.42 });
    b.box('darkGlass', 0.48, 1.26, 0.05, { x: dx, y: 0.98, z: 0.425 });
    b.box('steel', 0.025, 0.36, 0.06, { x: dx + 0.21, y: 0.98, z: 0.46 });
  }

  return b.build(kind);
}

function buildLocker(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Smart parcel locker bank (~2.14 x 0.68 x 1.98, facade +Z)
  b.boxBase('navyDark', 2.08, 0.1, 0.62, 0, 0, 0);
  b.boxBase('archWhite', 2.04, 1.72, 0.58, 0, 0.1, 0);
  // Signature yellow top fascia & dark weather canopy
  b.boxBase('safetyYellow', 2.08, 0.16, 0.62, 0, 1.82, 0);
  b.box('darkSteel', 2.16, 0.05, 0.86, { x: 0, y: 1.98, z: 0.12 });

  // Central control console column
  b.box('navyDark', 0.38, 1.66, 0.04, { x: 0, y: 0.96, z: 0.29 });
  b.box('tealLight', 0.26, 0.34, 0.03, { x: 0, y: 1.32, z: 0.31 });
  b.box('darkGlass', 0.12, 0.1, 0.03, { x: -0.07, y: 1.02, z: 0.31 });
  b.box('steel', 0.12, 0.12, 0.03, { x: 0.08, y: 1.02, z: 0.31 });

  // Left & right locker compartment grids (varied sizes)
  const colXs = [-0.78, -0.4, 0.4, 0.78];
  const rowDefs: ReadonlyArray<{ y: number; h: number }> = [
    { y: 0.22, h: 0.38 },
    { y: 0.64, h: 0.3 },
    { y: 0.98, h: 0.24 },
    { y: 1.26, h: 0.22 },
    { y: 1.52, h: 0.22 },
  ];
  for (let ci = 0; ci < colXs.length; ci += 1) {
    const cx = colXs[ci];
    for (let ri = 0; ri < rowDefs.length; ri += 1) {
      const r = rowDefs[ri];
      // Leave one door slightly open with a visible parcel inside
      if (ci === 2 && ri === 1) {
        b.box('navyDark', 0.33, r.h - 0.02, 0.12, { x: cx, y: r.y + r.h * 0.5, z: 0.25 });
        b.boxBase('cardboard', 0.22, 0.18, 0.2, cx, r.y + 0.02, 0.26);
        b.box('safetyYellow', 0.33, r.h - 0.02, 0.025, { x: cx + 0.15, y: r.y + r.h * 0.5, z: 0.42, ry: 0.85 });
      } else {
        const doorMat: MaterialKey = (ci + ri) % 4 === 0 ? 'safetyYellow' : 'archLight';
        b.box(doorMat, 0.33, r.h - 0.02, 0.03, { x: cx, y: r.y + r.h * 0.5, z: 0.295 });
        b.box('archTrim', 0.04, 0.02, 0.02, { x: cx + 0.11, y: r.y + r.h * 0.5, z: 0.315 });
      }
    }
  }

  return b.build(kind);
}

function buildPickup(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Order pickup point with counter, parcel rack & fitting booth (~2.44 x 1.48 x 2.15, facade +Z)
  b.boxBase('archPlinth', 2.44, 0.06, 1.48, 0, 0, 0);

  // Front service counter
  b.boxBase('archWhite', 1.56, 0.88, 0.56, -0.32, 0.06, 0.36);
  b.box('teal', 1.58, 0.16, 0.58, { x: -0.32, y: 0.54, z: 0.36 });
  b.boxBase('wood', 1.64, 0.06, 0.64, -0.32, 0.94, 0.36);

  // Staff monitor & parcels on counter
  addMonitor(b, -0.78, 1.0, 0.28, 0.38, 0.24, 0.25);
  b.boxBase('cardboard', 0.32, 0.24, 0.26, -0.14, 1.0, 0.38);
  b.boxBase('cardboardDark', 0.24, 0.18, 0.22, 0.22, 1.0, 0.4);

  // Overhead pickup sign supported by twin posts
  for (const px of [-1.06, 0.42]) {
    b.cylinder('darkSteel', 0.025, 0.025, 1.12, 8, { x: px, y: 1.54, z: 0.36 });
  }
  b.box('deepBlue', 1.62, 0.24, 0.08, { x: -0.32, y: 2.02, z: 0.36 });
  b.box('tealLight', 1.44, 0.1, 0.095, { x: -0.32, y: 2.02, z: 0.36 });

  // Rear parcel storage shelving
  for (const sx of [-1.06, 0.4]) {
    b.boxBase('darkSteel', 0.05, 1.72, 0.42, sx, 0.06, -0.46);
  }
  for (const sy of [0.36, 0.86, 1.36]) {
    b.boxBase('archLight', 1.46, 0.04, 0.4, -0.33, sy, -0.46);
    b.boxBase('cardboard', 0.36, 0.28, 0.32, -0.78, sy + 0.04, -0.46);
    b.boxBase('cardboardDark', 0.38, 0.32, 0.32, -0.32, sy + 0.04, -0.46);
    b.boxBase('cardboard', 0.32, 0.24, 0.3, 0.12, sy + 0.04, -0.46);
  }

  // Side fitting booth with curtain & mirror on right (+X)
  b.boxBase('deepBlue', 0.68, 1.9, 0.06, 0.82, 0.06, -0.62);
  b.boxBase('deepBlue', 0.06, 1.9, 0.88, 1.14, 0.06, -0.18);
  b.box('darkGlass', 0.44, 1.24, 0.03, { x: 0.82, y: 1.02, z: -0.57 });
  b.box('teal', 0.26, 1.68, 0.04, { x: 0.62, y: 0.96, z: 0.24 });

  return b.build(kind);
}

function buildVending(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Snack & beverage vending machine (~1.04 x 0.82 x 1.88, facade +Z)
  for (const fx of [-0.42, 0.42]) {
    for (const fz of [-0.32, 0.32]) {
      b.cylinder('rubber', 0.045, 0.05, 0.06, 8, { x: fx, y: 0.03, z: fz });
    }
  }
  b.boxBase('navyDark', 1.0, 1.82, 0.78, 0, 0.06, 0);
  // Orange side trim accent
  b.boxBase('industrialOrange', 0.05, 1.82, 0.8, -0.5, 0.06, 0);
  b.boxBase('industrialOrange', 0.05, 1.82, 0.8, 0.5, 0.06, 0);
  // Top glowing header
  b.box('deepBlue', 0.98, 0.18, 0.04, { x: 0, y: 1.76, z: 0.39 });
  b.box('tealLight', 0.84, 0.08, 0.05, { x: 0, y: 1.76, z: 0.395 });

  // Left glass showcase with 4 rows of snacks
  b.box('archLight', 0.64, 1.1, 0.08, { x: -0.13, y: 1.08, z: 0.34 });
  const snackMats: MaterialKey[] = ['safetyYellow', 'medicalRed', 'teal', 'industrialOrange', 'archWhite'];
  for (let r = 0; r < 4; r += 1) {
    const sy = 0.62 + r * 0.26;
    b.box('darkSteel', 0.6, 0.02, 0.14, { x: -0.13, y: sy, z: 0.35 });
    for (let c = 0; c < 4; c += 1) {
      const sx = -0.35 + c * 0.145;
      const mat = snackMats[(r * 2 + c) % snackMats.length];
      if (r === 0) {
        b.cylinder(mat, 0.038, 0.038, 0.14, 8, { x: sx, y: sy + 0.08, z: 0.35 });
      } else {
        b.boxBase(mat, 0.1, 0.15, 0.08, sx, sy + 0.01, 0.35);
      }
    }
  }
  b.box('darkGlass', 0.64, 1.1, 0.025, { x: -0.13, y: 1.08, z: 0.405 });

  // Right control & payment column
  b.box('steel', 0.22, 0.72, 0.03, { x: 0.34, y: 1.16, z: 0.395 });
  b.box('tealLight', 0.16, 0.12, 0.02, { x: 0.34, y: 1.42, z: 0.41 });
  b.box('archWhite', 0.16, 0.22, 0.02, { x: 0.34, y: 1.18, z: 0.41 });
  b.box('darkSteel', 0.14, 0.08, 0.03, { x: 0.34, y: 0.94, z: 0.41 });

  // Bottom dispense chute with flap
  b.box('darkSteel', 0.64, 0.26, 0.1, { x: -0.13, y: 0.32, z: 0.36 });
  b.box('steel', 0.56, 0.16, 0.02, { x: -0.13, y: 0.35, z: 0.41, rx: -0.22 });

  return b.build(kind);
}

/* ============================================================================
 * 2. БАНК, ОФИС И СВЯЗЬ (8)
 * ============================================================================ */

function buildAtm(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Bank ATM kiosk (~0.88 x 0.78 x 1.74, facade +Z)
  b.boxBase('navyDark', 0.82, 0.88, 0.72, 0, 0, 0);
  b.boxBase('archWhite', 0.78, 0.66, 0.64, 0, 0.88, -0.04);
  // Privacy hood side fins & top lightbox
  for (const fx of [-0.41, 0.41]) {
    b.boxBase('deepBlue', 0.05, 0.84, 0.78, fx, 0.88, 0.03);
  }
  b.boxBase('deepBlue', 0.88, 0.2, 0.8, 0, 1.54, 0.04);
  b.box('headlight', 0.72, 0.1, 0.03, { x: 0, y: 1.64, z: 0.445 });

  // Recessed screen & angled keypad deck
  b.box('navyDark', 0.64, 0.42, 0.06, { x: 0, y: 1.28, z: 0.28, rx: -0.18 });
  b.box('tealLight', 0.46, 0.32, 0.02, { x: -0.05, y: 1.28, z: 0.315, rx: -0.18 });
  // Card slot with glowing bezel & receipt slot
  b.box('tealLight', 0.1, 0.06, 0.04, { x: 0.25, y: 1.36, z: 0.31 });
  b.box('darkSteel', 0.08, 0.02, 0.05, { x: 0.25, y: 1.36, z: 0.32 });
  b.box('darkSteel', 0.1, 0.03, 0.04, { x: 0.25, y: 1.18, z: 0.31 });

  // Metallic PIN pad shelf
  b.box('archLight', 0.76, 0.12, 0.28, { x: 0, y: 0.94, z: 0.32, rx: 0.22 });
  b.box('steel', 0.32, 0.03, 0.18, { x: -0.08, y: 1.01, z: 0.34, rx: 0.22 });

  // Cash dispenser shutter with green bills peeking out
  b.box('darkSteel', 0.36, 0.09, 0.06, { x: -0.06, y: 0.74, z: 0.36 });
  b.box('foliageLight', 0.24, 0.02, 0.1, { x: -0.06, y: 0.74, z: 0.41 });

  return b.build(kind);
}

function buildTeller(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Bank teller counter window (~2.02 x 1.24 x 2.1, facade +Z)
  b.boxBase('navyDark', 1.96, 0.12, 0.78, 0, 0, 0.18);
  b.boxBase('archWhite', 1.92, 0.84, 0.74, 0, 0.12, 0.18);
  b.boxBase('wood', 2.02, 0.07, 0.86, 0, 0.96, 0.2);

  // Armored glass partition with steel mullions & speaking grille
  for (const px of [-0.94, 0.94]) {
    b.boxBase('steel', 0.07, 1.04, 0.08, px, 1.03, 0.34);
  }
  b.boxBase('darkGlass', 1.82, 0.92, 0.035, 0, 1.08, 0.34);
  b.cylinder('steel', 0.09, 0.09, 0.05, 12, { x: 0, y: 1.54, z: 0.34, rx: Math.PI * 0.5 });
  // Stainless steel pass-through cash tray
  b.box('steel', 0.46, 0.05, 0.34, { x: 0, y: 1.04, z: 0.38 });
  b.box('darkSteel', 0.36, 0.02, 0.24, { x: 0, y: 1.06, z: 0.38 });

  // Top header canopy with window number indicator
  b.boxBase('deepBlue', 2.02, 0.18, 0.3, 0, 1.96, 0.32);
  b.box('tealLight', 0.44, 0.1, 0.04, { x: 0, y: 2.05, z: 0.475 });

  // Inside workstation: monitor, banknote counter & chair
  addMonitor(b, -0.44, 1.03, 0.02, 0.38, 0.24, 0.2);
  b.boxBase('darkSteel', 0.26, 0.18, 0.22, 0.46, 1.03, 0.04);
  b.box('foliageLight', 0.16, 0.04, 0.08, { x: 0.46, y: 1.22, z: 0.04 });
  addSwivelChair(b, 0.02, -0.42, 0, 'navyDark');

  return b.build(kind);
}

function buildVault(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Heavy bank safe / vault (~1.46 x 1.24 x 1.66, facade +Z)
  b.boxBase('navyDark', 1.44, 0.14, 1.22, 0, 0, 0);
  b.boxBase('darkSteel', 1.38, 1.48, 1.14, 0, 0.14, -0.02);
  // Reinforced outer doorframe & top bezel
  b.box('navyDark', 1.42, 1.52, 0.08, { x: 0, y: 0.88, z: 0.54 });
  // Thick armored steel door slab
  b.box('steel', 1.14, 1.28, 0.12, { x: 0, y: 0.88, z: 0.6 });

  // Massive right-side hinges
  for (const hy of [0.46, 1.3]) {
    b.cylinder('darkSteel', 0.06, 0.06, 0.22, 10, { x: 0.62, y: hy, z: 0.62 });
    b.box('steel', 0.16, 0.08, 0.08, { x: 0.56, y: hy, z: 0.64 });
  }
  // Exposed locking bolts on left edge
  for (const by of [0.44, 0.72, 1.04, 1.32]) {
    b.cylinder('steel', 0.032, 0.032, 0.1, 8, { x: -0.58, y: by, z: 0.6, rz: Math.PI * 0.5 });
  }

  // Spoked vault wheel handle in center
  const wx = 0.06;
  const wy = 0.88;
  const wz = 0.72;
  b.cylinder('navyDark', 0.1, 0.1, 0.1, 10, { x: wx, y: wy, z: wz - 0.04, rx: Math.PI * 0.5 });
  b.cylinder('safetyYellow', 0.06, 0.06, 0.06, 10, { x: wx, y: wy, z: wz + 0.02, rx: Math.PI * 0.5 });
  const rimSegs = 12;
  const rWheel = 0.24;
  for (let i = 0; i < rimSegs; i += 1) {
    const a1 = (i / rimSegs) * Math.PI * 2;
    const a2 = ((i + 1) / rimSegs) * Math.PI * 2;
    addTube(b, 'steel', wx + Math.cos(a1) * rWheel, wy + Math.sin(a1) * rWheel, wz, wx + Math.cos(a2) * rWheel, wy + Math.sin(a2) * rWheel, wz, 0.022, 6);
  }
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI;
    addTube(b, 'steel', wx - Math.cos(a) * rWheel, wy - Math.sin(a) * rWheel, wz, wx + Math.cos(a) * rWheel, wy + Math.sin(a) * rWheel, wz, 0.018, 6);
  }

  // Combination dial above-left of wheel
  b.cylinder('navyDark', 0.085, 0.085, 0.05, 12, { x: -0.32, y: 1.18, z: 0.67, rx: Math.PI * 0.5 });
  b.cylinder('archWhite', 0.055, 0.055, 0.06, 10, { x: -0.32, y: 1.18, z: 0.68, rx: Math.PI * 0.5 });

  return b.build(kind);
}

function buildCubicle(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Operator office cubicle (~1.74 x 1.56 x 1.38, open side +Z)
  // U-shaped acoustic partition walls
  b.boxBase('archLight', 1.72, 1.34, 0.08, 0, 0, -0.72);
  b.box('teal', 1.62, 0.92, 0.095, { x: 0, y: 0.78, z: -0.72 });
  b.boxBase('archTrim', 1.74, 0.05, 0.1, 0, 1.34, -0.72);

  for (const sx of [-0.84, 0.84]) {
    b.boxBase('archLight', 0.08, 1.34, 1.48, sx, 0, 0);
    b.box('teal', 0.095, 0.92, 1.38, { x: sx, y: 0.78, z: 0 });
    b.boxBase('archTrim', 0.1, 0.05, 1.5, sx, 1.34, 0);
  }

  // L-shaped wooden desk
  b.boxBase('wood', 1.6, 0.05, 0.62, 0, 0.72, -0.36);
  b.boxBase('wood', 0.54, 0.05, 0.76, -0.53, 0.72, 0.32);
  // Desk legs & drawer pedestal
  b.boxBase('darkSteel', 0.05, 0.72, 0.52, 0.74, 0, -0.36);
  b.boxBase('darkSteel', 0.05, 0.72, 0.05, -0.76, 0, 0.64);
  b.boxBase('archWhite', 0.42, 0.72, 0.54, 0.52, 0, -0.36);
  for (const dy of [0.18, 0.38, 0.58]) {
    b.box('steel', 0.16, 0.02, 0.03, { x: 0.52, y: dy, z: -0.08 });
  }

  // Dual monitors, keyboard & desk lamp
  addMonitor(b, -0.22, 0.77, -0.48, 0.42, 0.25, 0.15);
  addMonitor(b, 0.24, 0.77, -0.48, 0.42, 0.25, -0.15);
  b.boxBase('darkSteel', 0.36, 0.02, 0.14, 0, 0.77, -0.22);
  b.boxBase('navyDark', 0.14, 0.05, 0.16, -0.56, 0.77, 0.24);
  // Desk lamp
  b.cylinder('darkSteel', 0.07, 0.08, 0.03, 8, { x: 0.64, y: 0.785, z: -0.52 });
  addTube(b, 'steel', 0.64, 0.8, -0.52, 0.58, 1.14, -0.46, 0.012);
  b.cone('headlight', 0.08, 0.1, 8, { x: 0.56, y: 1.12, z: -0.42, rx: 0.35 });

  // Operator swivel chair
  addSwivelChair(b, -0.02, 0.18, Math.PI, 'deepBlue');

  return b.build(kind);
}

function buildMeeting(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Conference meeting room set (~2.64 x 1.78 x 1.72, facade +Z)
  b.boxBase('archPlinth', 2.6, 0.04, 1.74, 0, 0, 0);

  // Large wooden conference table with center cable trough
  b.boxBase('wood', 1.88, 0.06, 0.92, 0, 0.72, 0.14);
  b.box('darkSteel', 1.1, 0.065, 0.16, { x: 0, y: 0.75, z: 0.14 });
  for (const lx of [-0.62, 0.62]) {
    b.boxBase('darkSteel', 0.1, 0.72, 0.62, lx, 0.04, 0.14);
  }
  // Conference speakerphone & laptops on table
  b.cylinder('navyDark', 0.11, 0.12, 0.04, 6, { x: 0, y: 0.8, z: 0.14 });
  b.box('steel', 0.28, 0.018, 0.2, { x: -0.52, y: 0.79, z: 0.38 });
  b.box('tealLight', 0.26, 0.18, 0.015, { x: -0.52, y: 0.88, z: 0.29, rx: -0.25 });
  b.box('steel', 0.28, 0.018, 0.2, { x: 0.48, y: 0.79, z: -0.08 });
  b.box('tealLight', 0.26, 0.18, 0.015, { x: 0.48, y: 0.88, z: 0.01, rx: 0.25 });

  // 6 chairs around table
  for (const cx of [-0.56, 0, 0.56]) {
    addSwivelChair(b, cx, 0.68, Math.PI, 'deepBlue');
  }
  for (const cx of [-0.48, 0.48]) {
    addSwivelChair(b, cx, -0.34, 0, 'deepBlue');
  }
  addSwivelChair(b, 1.08, 0.14, -Math.PI * 0.5, 'teal');

  // Presentation display stand at rear (-Z) facing +Z
  b.boxBase('darkSteel', 0.76, 0.04, 0.34, 0, 0.04, -0.72);
  for (const px of [-0.24, 0.24]) {
    b.cylinder('darkSteel', 0.025, 0.025, 1.1, 8, { x: px, y: 0.6, z: -0.74 });
  }
  b.box('navyDark', 1.42, 0.82, 0.06, { x: 0, y: 1.3, z: -0.74 });
  b.box('tealLight', 1.32, 0.72, 0.02, { x: 0, y: 1.3, z: -0.705 });
  // Bar chart bars on screen
  b.box('deepBlue', 0.16, 0.24, 0.025, { x: -0.34, y: 1.16, z: -0.698 });
  b.box('safetyYellow', 0.16, 0.42, 0.025, { x: -0.1, y: 1.25, z: -0.698 });
  b.box('industrialOrange', 0.16, 0.34, 0.025, { x: 0.14, y: 1.21, z: -0.698 });
  b.box('deepBlue', 0.16, 0.52, 0.025, { x: 0.38, y: 1.3, z: -0.698 });

  return b.build(kind);
}

function buildPrinter(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Floor-standing office multifunction copier (~0.98 x 0.82 x 1.18, facade +Z)
  for (const cx of [-0.32, 0.32]) {
    for (const cz of [-0.28, 0.28]) {
      addCaster(b, cx, cz, 0.036);
    }
  }
  // Main white body & navy side panels
  b.boxBase('archWhite', 0.76, 0.84, 0.68, -0.04, 0.08, 0);
  b.boxBase('navyDark', 0.78, 0.18, 0.7, -0.04, 0.08, 0);

  // 3 front paper drawer trays with handles
  for (let i = 0; i < 3; i += 1) {
    const ty = 0.14 + i * 0.18;
    b.boxBase('archLight', 0.64, 0.14, 0.04, -0.04, ty, 0.34);
    b.box('archTrim', 0.22, 0.03, 0.03, { x: -0.04, y: ty + 0.07, z: 0.37 });
  }

  // Recessed output bin with white paper stack
  b.box('darkSteel', 0.64, 0.18, 0.22, { x: -0.04, y: 0.8, z: 0.25 });
  b.box('archWhite', 0.34, 0.04, 0.24, { x: -0.1, y: 0.74, z: 0.28 });

  // Top scanner bed & automatic document feeder (ADF)
  b.boxBase('archLight', 0.8, 0.12, 0.72, -0.04, 0.92, 0);
  b.boxBase('navyDark', 0.54, 0.11, 0.56, -0.12, 1.04, -0.02);
  b.box('archLight', 0.34, 0.03, 0.42, { x: 0.22, y: 1.08, z: -0.02, rz: -0.2 });

  // Angled touchscreen control panel on front-right
  b.box('navyDark', 0.34, 0.14, 0.18, { x: 0.18, y: 1.0, z: 0.38, rx: 0.42 });
  b.box('tealLight', 0.2, 0.03, 0.12, { x: 0.14, y: 1.06, z: 0.39, rx: 0.42 });
  b.cylinder('teal', 0.025, 0.025, 0.03, 8, { x: 0.29, y: 1.04, z: 0.41, rx: 0.42 });

  // Side finisher output tray on left (-X)
  b.box('darkSteel', 0.22, 0.03, 0.46, { x: -0.5, y: 0.76, z: 0, rz: 0.24 });
  b.box('archWhite', 0.18, 0.02, 0.32, { x: -0.5, y: 0.785, z: 0, rz: 0.24 });

  return b.build(kind);
}

function buildTicket(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Queue ticket dispenser kiosk (~0.68 x 0.58 x 1.56, facade +Z)
  b.boxBase('darkSteel', 0.64, 0.05, 0.56, 0, 0, 0);
  // Sleek tilted pedestal totem
  b.boxBase('archWhite', 0.44, 1.38, 0.2, 0, 0.05, -0.04);
  for (const sx of [-0.23, 0.23]) {
    b.boxBase('deepBlue', 0.04, 1.42, 0.24, sx, 0.05, -0.04);
  }
  b.boxBase('safetyYellow', 0.5, 0.09, 0.26, 0, 1.47, -0.02);

  // Large vertical touchscreen with queue menu buttons
  b.box('navyDark', 0.38, 0.58, 0.04, { x: 0, y: 1.08, z: 0.07, rx: -0.1 });
  b.box('tealLight', 0.32, 0.5, 0.02, { x: 0, y: 1.08, z: 0.095, rx: -0.1 });
  for (const by of [1.2, 1.08, 0.96]) {
    b.box('archWhite', 0.24, 0.06, 0.025, { x: 0, y: by, z: 0.105, rx: -0.1 });
  }

  // Ticket output mouth with protruding paper ticket & barcode reader
  b.box('navyDark', 0.36, 0.14, 0.1, { x: 0, y: 0.66, z: 0.1 });
  b.box('darkSteel', 0.16, 0.03, 0.04, { x: -0.06, y: 0.66, z: 0.15 });
  b.box('archWhite', 0.1, 0.11, 0.01, { x: -0.06, y: 0.62, z: 0.18, rx: 0.35 });
  b.box('darkGlass', 0.09, 0.07, 0.04, { x: 0.1, y: 0.66, z: 0.15 });

  return b.build(kind);
}

function buildTurnstile(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Access control tripod turnstile lane (~1.56 x 0.98 x 1.06, passage along Z)
  b.boxBase('archPlinth', 1.56, 0.04, 0.98, 0, 0, 0);

  // Left main tripod housing cabinet
  b.boxBase('steel', 0.32, 0.94, 0.88, -0.56, 0.04, 0);
  b.boxBase('navyDark', 0.34, 0.06, 0.92, -0.56, 0.98, 0);
  // Card reader & LED status arrows on top and front
  b.box('darkGlass', 0.16, 0.02, 0.18, { x: -0.56, y: 1.05, z: 0.26 });
  b.box('tealLight', 0.12, 0.08, 0.03, { x: -0.56, y: 0.86, z: 0.45 });
  b.box('medicalRed', 0.12, 0.08, 0.03, { x: -0.56, y: 0.86, z: -0.45 });

  // Tripod hub & 3 chrome barrier arms
  b.cylinder('darkSteel', 0.075, 0.075, 0.12, 10, { x: -0.36, y: 0.82, z: 0, rz: Math.PI * 0.5 });
  addTube(b, 'steel', -0.32, 0.82, 0, 0.34, 0.82, 0, 0.022);
  addTube(b, 'steel', -0.32, 0.82, 0, -0.14, 0.4, 0.36, 0.022);
  addTube(b, 'steel', -0.32, 0.82, 0, -0.14, 0.4, -0.36, 0.022);

  // Right guide railing & glass side wing
  b.boxBase('steel', 0.24, 0.94, 0.88, 0.58, 0.04, 0);
  b.boxBase('navyDark', 0.26, 0.06, 0.92, 0.58, 0.98, 0);
  b.box('tealLight', 0.12, 0.08, 0.03, { x: 0.58, y: 0.86, z: 0.45 });
  b.box('darkGlass', 0.04, 0.66, 0.52, { x: 0.42, y: 0.62, z: 0 });

  return b.build(kind);
}

/* ============================================================================
 * 3. МЕДИЦИНА И АПТЕКА (8)
 * ============================================================================ */

function buildAmbulance(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Emergency ambulance van (~2.46 x 1.12 x 1.4, oriented along +X)
  for (const wx of [-0.72, 0.72]) {
    b.wheelZ(wx, 0.46, 0.21, 0.14);
    b.wheelZ(wx, -0.46, 0.21, 0.14);
  }
  // Chassis & bumpers
  b.boxBase('darkSteel', 2.34, 0.14, 0.94, 0, 0.18, 0);
  b.box('darkSteel', 0.08, 0.14, 1.04, { x: 1.2, y: 0.28, z: 0 });
  b.box('steel', 0.12, 0.06, 1.02, { x: -1.2, y: 0.24, z: 0 });

  // Rear patient box module
  b.boxBase('archWhite', 1.56, 0.98, 1.04, -0.38, 0.32, 0);
  // Sloped front cab & hood (+X)
  b.extrudeZ(
    'archWhite',
    [
      [0.4, 0.32],
      [1.18, 0.32],
      [1.18, 0.68],
      [0.92, 0.78],
      [0.74, 1.16],
      [0.4, 1.16],
    ],
    0.98,
    { x: 0, y: 0, z: 0 },
  );
  // Windshield & cab side windows
  b.box('darkGlass', 0.04, 0.36, 0.84, { x: 0.85, y: 0.96, z: 0, rz: 0.42 });
  b.box('darkGlass', 0.34, 0.3, 1.0, { x: 0.62, y: 0.94, z: 0 });
  // Grille, headlights & rear lights
  b.box('navyDark', 0.04, 0.18, 0.54, { x: 1.18, y: 0.5, z: 0 });
  b.box('headlight', 0.05, 0.12, 0.16, { x: 1.18, y: 0.52, z: 0.36 });
  b.box('headlight', 0.05, 0.12, 0.16, { x: 1.18, y: 0.52, z: -0.36 });
  b.box('medicalRed', 0.04, 0.18, 0.12, { x: -1.17, y: 0.56, z: 0.38 });
  b.box('medicalRed', 0.04, 0.18, 0.12, { x: -1.17, y: 0.56, z: -0.38 });

  // Signature medical red side stripes & 3D red crosses
  b.box('medicalRed', 1.58, 0.12, 1.06, { x: -0.38, y: 0.6, z: 0 });
  addCross(b, 'medicalRed', -0.44, 0.94, 0.535, 0.36, 0.11, 0.03, 'z');
  addCross(b, 'medicalRed', -0.44, 0.94, -0.535, 0.36, 0.11, 0.03, 'z');
  addCross(b, 'medicalRed', -0.44, 1.315, 0, 0.42, 0.12, 0.03, 'y');

  // Roof emergency lightbar
  b.box('steel', 0.16, 0.05, 0.72, { x: 0.56, y: 1.21, z: 0 });
  b.box('deepBlue', 0.14, 0.09, 0.24, { x: 0.56, y: 1.28, z: 0.22 });
  b.box('medicalRed', 0.14, 0.09, 0.24, { x: 0.56, y: 1.28, z: -0.22 });
  b.box('tealLight', 0.14, 0.09, 0.18, { x: 0.56, y: 1.28, z: 0 });

  return b.build(kind);
}

function buildBed(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Hospital clinical bed with IV pole & monitor (~2.14 x 1.08 x 1.46, facade +Z)
  for (const cx of [-0.84, 0.84]) {
    for (const cz of [-0.38, 0.38]) {
      addCaster(b, cx, cz, 0.05);
    }
  }
  // Undercarriage & scissor lift mechanism
  b.boxBase('darkSteel', 1.76, 0.06, 0.78, 0, 0.12, 0);
  b.boxBase('steel', 1.24, 0.28, 0.54, 0, 0.18, 0);
  b.boxBase('archLight', 1.94, 0.08, 0.88, 0, 0.46, 0);

  // Headboard & footboard with teal hospital trim
  b.boxBase('archWhite', 0.07, 0.62, 0.92, -0.96, 0.46, 0);
  b.box('teal', 0.08, 0.12, 0.84, { x: -0.96, y: 0.94, z: 0 });
  b.boxBase('archWhite', 0.07, 0.46, 0.92, 0.96, 0.46, 0);
  b.box('teal', 0.08, 0.1, 0.84, { x: 0.96, y: 0.82, z: 0 });

  // Mattress with slightly elevated backrest, pillow & folded blanket
  b.boxBase('archWhite', 1.24, 0.16, 0.82, 0.28, 0.54, 0);
  b.box('archWhite', 0.62, 0.16, 0.82, { x: -0.58, y: 0.72, z: 0, rz: -0.34 });
  b.box('archLight', 0.26, 0.1, 0.56, { x: -0.68, y: 0.86, z: 0, rz: -0.34 });
  b.boxBase('teal', 0.72, 0.18, 0.85, 0.46, 0.54, 0);

  // Foldable side safety rails
  for (const rz of [-0.46, 0.46]) {
    addTube(b, 'steel', -0.54, 0.86, rz, 0.36, 0.86, rz, 0.016);
    for (const rx of [-0.48, -0.1, 0.28]) {
      addTube(b, 'steel', rx, 0.52, rz, rx, 0.86, rz, 0.014);
    }
  }

  // IV drip stand & hanging saline bag at head-left
  b.cylinder('steel', 0.018, 0.02, 1.12, 8, { x: -0.88, y: 1.04, z: -0.46 });
  addTube(b, 'steel', -0.98, 1.58, -0.46, -0.78, 1.58, -0.46, 0.012);
  b.box('tealLight', 0.08, 0.16, 0.04, { x: -0.8, y: 1.44, z: -0.46 });

  // Bedside vital signs monitor on arm
  b.box('navyDark', 0.28, 0.22, 0.08, { x: -0.54, y: 1.18, z: -0.5, ry: 0.3 });
  b.box('tealLight', 0.22, 0.16, 0.02, { x: -0.52, y: 1.18, z: -0.455, ry: 0.3 });

  return b.build(kind);
}

function buildScanner(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // MRI / CT medical scanner (~2.18 x 1.72 x 1.94, patient table extending to +Z)
  b.boxBase('archPlinth', 1.88, 0.08, 0.94, 0, 0, -0.38);

  // Gantry ring built from 16 radial segments around an open bore tunnel
  const segCount = 16;
  const centerY = 1.04;
  const ringZ = -0.38;
  const rInner = 0.46;
  const rOuter = 0.88;
  const rMid = (rInner + rOuter) * 0.5;
  const thick = rOuter - rInner;
  const segLen = (2 * Math.PI * rMid) / segCount + 0.06;

  for (let i = 0; i < segCount; i += 1) {
    const a = (i / segCount) * Math.PI * 2;
    const x = Math.cos(a) * rMid;
    const y = centerY + Math.sin(a) * rMid;
    b.box('archWhite', thick, segLen, 0.84, { x, y, z: ringZ, rz: a });
    // Glowing teal bore accent ring on front face
    const bx = Math.cos(a) * (rInner + 0.03);
    const by = centerY + Math.sin(a) * (rInner + 0.03);
    b.box('tealLight', 0.05, segLen * 0.72, 0.05, { x: bx, y: by, z: ringZ + 0.43, rz: a });
  }
  // Base cheek supports flanking the gantry ring
  b.boxBase('archLight', 0.42, 0.56, 0.84, -0.68, 0.08, ringZ);
  b.boxBase('archLight', 0.42, 0.56, 0.84, 0.68, 0.08, ringZ);
  // Gantry control panel on right cheek
  b.box('darkGlass', 0.24, 0.18, 0.03, { x: 0.64, y: 1.24, z: ringZ + 0.43 });

  // Patient motorized table extending toward +Z
  b.boxBase('archWhite', 0.58, 0.62, 1.08, 0, 0, 0.48);
  b.box('darkSteel', 0.48, 0.06, 1.38, { x: 0, y: 0.66, z: 0.36 });
  b.box('teal', 0.54, 0.08, 1.56, { x: 0, y: 0.74, z: 0.26 });
  b.box('archLight', 0.32, 0.08, 0.24, { x: 0, y: 0.81, z: -0.34 });

  return b.build(kind);
}

function buildDental(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Dental treatment chair & delivery unit (~1.56 x 1.38 x 1.72, facade +Z)
  b.boxBase('archLight', 0.72, 0.08, 0.92, -0.1, 0, 0.02);
  b.boxBase('darkSteel', 0.24, 0.36, 0.32, -0.1, 0.08, -0.06);

  // Ergonomic reclined dental chair (teal upholstery)
  b.box('teal', 0.56, 0.12, 0.56, { x: -0.1, y: 0.5, z: 0.12 });
  // Leg rest angled down (+Z)
  b.box('teal', 0.5, 0.1, 0.46, { x: -0.1, y: 0.38, z: 0.54, rx: 0.42 });
  b.box('darkSteel', 0.44, 0.06, 0.16, { x: -0.1, y: 0.24, z: 0.74, rx: 0.42 });
  // Reclined backrest (-Z) & contoured headrest
  b.box('teal', 0.52, 0.12, 0.62, { x: -0.1, y: 0.7, z: -0.36, rx: -0.58 });
  b.box('archWhite', 0.28, 0.1, 0.2, { x: -0.1, y: 0.94, z: -0.66, rx: -0.45 });
  // Armrests
  for (const ax of [-0.42, 0.22]) {
    b.box('archWhite', 0.09, 0.07, 0.44, { x: ax, y: 0.64, z: 0.04 });
  }

  // Side cuspidor & delivery column (+X)
  b.boxBase('archWhite', 0.34, 0.78, 0.42, 0.46, 0.08, -0.06);
  b.cylinder('archLight', 0.15, 0.1, 0.14, 12, { x: 0.46, y: 0.92, z: 0.04 });
  b.cylinder('steel', 0.015, 0.015, 0.16, 8, { x: 0.56, y: 1.0, z: 0.04 });

  // Articulated instrument tray arm over patient lap
  addTube(b, 'steel', 0.46, 0.84, 0.1, 0.28, 0.96, 0.44, 0.02);
  b.box('archWhite', 0.42, 0.06, 0.28, { x: 0.14, y: 0.98, z: 0.48 });
  b.box('tealLight', 0.16, 0.02, 0.1, { x: 0.22, y: 1.02, z: 0.48 });
  for (let i = 0; i < 3; i += 1) {
    b.cylinder('steel', 0.012, 0.012, 0.16, 6, { x: -0.02 + i * 0.05, y: 1.02, z: 0.46, rx: Math.PI * 0.5 });
  }

  // Overhead articulated operating lamp
  addTube(b, 'steel', 0.46, 0.86, -0.14, 0.46, 1.56, -0.14, 0.022);
  addTube(b, 'steel', 0.46, 1.56, -0.14, 0.02, 1.66, 0.06, 0.018);
  b.box('archWhite', 0.28, 0.08, 0.22, { x: -0.06, y: 1.58, z: 0.08, rx: 0.28 });
  b.box('headlight', 0.22, 0.03, 0.16, { x: -0.06, y: 1.53, z: 0.1, rx: 0.28 });

  // Foot pedal on floor
  b.cylinder('darkSteel', 0.09, 0.1, 0.04, 10, { x: -0.58, y: 0.02, z: -0.24 });

  return b.build(kind);
}

function buildLab(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Laboratory workbench with microscope, reagent rack & fume shield (~2.12 x 1.02 x 1.74, facade +Z)
  // Steel frame & white under-bench cabinets
  b.boxBase('darkSteel', 2.04, 0.06, 0.92, 0, 0, 0);
  b.boxBase('archWhite', 0.68, 0.78, 0.84, -0.64, 0.06, 0);
  b.boxBase('archWhite', 0.68, 0.78, 0.84, 0.64, 0.06, 0);
  for (const cx of [-0.64, 0.64]) {
    for (const dy of [0.24, 0.48, 0.7]) {
      b.box('steel', 0.22, 0.025, 0.03, { x: cx, y: dy, z: 0.43 });
    }
  }
  // Chemical-resistant dark countertop
  b.boxBase('navyDark', 2.12, 0.07, 0.98, 0, 0.84, 0);

  // Upper reagent shelf bridge
  for (const px of [-0.94, 0.94]) {
    b.boxBase('steel', 0.05, 0.78, 0.06, px, 0.91, -0.34);
  }
  b.boxBase('archLight', 1.94, 0.04, 0.26, 0, 1.38, -0.34);
  b.boxBase('archLight', 1.94, 0.04, 0.26, 0, 1.66, -0.34);
  // Reagent bottles & flasks on top shelves
  const chemMats: MaterialKey[] = ['tealLight', 'safetyYellow', 'medicalRed', 'deepBlue', 'foliageLight'];
  for (let i = 0; i < 8; i += 1) {
    const rx = -0.78 + i * 0.22;
    b.cylinder(chemMats[i % chemMats.length], 0.038, 0.042, 0.16, 8, { x: rx, y: 1.5, z: -0.34 });
    b.cylinder('archWhite', 0.022, 0.022, 0.04, 8, { x: rx, y: 1.59, z: -0.34 });
  }

  // Microscope on left
  b.boxBase('darkSteel', 0.22, 0.05, 0.26, -0.62, 0.91, 0.1);
  addTube(b, 'steel', -0.62, 0.96, 0.02, -0.62, 1.24, 0.08, 0.024);
  b.cylinder('darkSteel', 0.028, 0.024, 0.18, 8, { x: -0.62, y: 1.3, z: 0.14, rx: 0.55 });
  b.box('navyDark', 0.16, 0.02, 0.16, { x: -0.62, y: 1.06, z: 0.14 });

  // Test tube rack in center
  b.boxBase('steel', 0.3, 0.08, 0.1, -0.08, 0.91, 0.14);
  for (let i = 0; i < 5; i += 1) {
    b.cylinder(i % 2 === 0 ? 'tealLight' : 'industrialOrange', 0.016, 0.016, 0.16, 8, {
      x: -0.18 + i * 0.05,
      y: 1.04,
      z: 0.14,
    });
  }

  // Built-in lab sink & gooseneck faucet on right
  b.box('steel', 0.42, 0.03, 0.34, { x: 0.64, y: 0.915, z: 0.1 });
  b.box('darkSteel', 0.34, 0.035, 0.26, { x: 0.64, y: 0.92, z: 0.1 });
  addTube(b, 'steel', 0.64, 0.92, -0.12, 0.64, 1.2, -0.12, 0.014);
  addTube(b, 'steel', 0.64, 1.2, -0.12, 0.64, 1.18, 0.04, 0.014);

  // Protective glass sneeze/fume shield over middle section
  b.box('darkGlass', 0.72, 0.42, 0.025, { x: -0.06, y: 1.14, z: 0.36, rx: -0.18 });

  return b.build(kind);
}

function buildPharmacy(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Pharmacy medicine cabinet (~1.76 x 0.72 x 2.02, facade +Z)
  b.boxBase('archPlinth', 1.74, 0.1, 0.68, 0, 0, 0);
  b.boxBase('archWhite', 1.7, 1.64, 0.64, 0, 0.1, 0);
  b.boxBase('teal', 1.74, 0.06, 0.68, 0, 1.74, 0);

  // Bottom medicine drawers (2 rows x 3 columns)
  for (let col = 0; col < 3; col += 1) {
    const dx = -0.52 + col * 0.52;
    for (let row = 0; row < 2; row += 1) {
      const dy = 0.18 + row * 0.26;
      b.boxBase('archLight', 0.48, 0.22, 0.04, dx, dy, 0.32);
      b.box('steel', 0.16, 0.025, 0.03, { x: dx, y: dy + 0.11, z: 0.35 });
    }
  }

  // Upper glass display vitrines with medicine boxes
  b.box('archLight', 1.56, 0.92, 0.08, { x: 0, y: 1.22, z: 0.26 });
  const medMats: MaterialKey[] = ['medicalRed', 'teal', 'safetyYellow', 'deepBlue', 'archWhite'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const sy = 0.84 + shelf * 0.29;
    b.box('archTrim', 1.56, 0.025, 0.18, { x: 0, y: sy, z: 0.26 });
    for (let slot = 0; slot < 8; slot += 1) {
      const mx = -0.66 + slot * 0.19;
      b.boxBase(medMats[(shelf * 3 + slot) % medMats.length], 0.13, 0.17, 0.12, mx, sy + 0.015, 0.26);
    }
  }
  for (const gx of [-0.4, 0.4]) {
    b.box('teal', 0.76, 0.96, 0.03, { x: gx, y: 1.22, z: 0.32 });
    b.box('darkGlass', 0.68, 0.86, 0.04, { x: gx, y: 1.22, z: 0.325 });
    b.box('steel', 0.025, 0.22, 0.05, { x: gx + (gx < 0 ? 0.32 : -0.32), y: 1.22, z: 0.355 });
  }

  // Illuminated green pharmacy cross header sign
  b.boxBase('archWhite', 0.84, 0.26, 0.18, 0, 1.8, 0.22);
  addCross(b, 'foliageLight', 0, 1.93, 0.32, 0.2, 0.065, 0.04, 'z');
  b.box('tealLight', 0.2, 0.08, 0.03, { x: -0.28, y: 1.93, z: 0.315 });
  b.box('tealLight', 0.2, 0.08, 0.03, { x: 0.28, y: 1.93, z: 0.315 });

  return b.build(kind);
}

function buildStretcher(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Emergency medical wheeled stretcher (~1.98 x 0.76 x 0.96, oriented along +X)
  for (const cx of [-0.66, 0.66]) {
    for (const cz of [-0.28, 0.28]) {
      addCaster(b, cx, cz, 0.065);
    }
  }
  // Bottom wheel chassis & X-scissor lifting frame
  for (const sz of [-0.28, 0.28]) {
    addTube(b, 'steel', -0.68, 0.16, sz, 0.68, 0.16, sz, 0.02);
    addTube(b, 'steel', -0.64, 0.16, sz, 0.64, 0.68, sz, 0.022);
    addTube(b, 'steel', 0.64, 0.16, sz, -0.64, 0.68, sz, 0.022);
  }
  // Crossbars & lower oxygen cylinder
  addTube(b, 'darkSteel', 0, 0.42, -0.28, 0, 0.42, 0.28, 0.022);
  b.cylinder('teal', 0.075, 0.075, 0.56, 10, { x: -0.1, y: 0.25, z: 0, rz: Math.PI * 0.5 });
  b.cylinder('steel', 0.03, 0.03, 0.1, 8, { x: 0.22, y: 0.25, z: 0, rz: Math.PI * 0.5 });

  // Upper stretcher bed frame & orange emergency mattress
  b.boxBase('steel', 1.88, 0.05, 0.64, 0, 0.68, 0);
  b.boxBase('industrialOrange', 1.32, 0.11, 0.6, 0.24, 0.73, 0);
  b.box('industrialOrange', 0.54, 0.11, 0.6, { x: -0.64, y: 0.85, z: 0, rz: -0.26 });
  // Safety straps
  for (const sx of [-0.14, 0.42]) {
    b.box('navyDark', 0.08, 0.13, 0.63, { x: sx, y: 0.79, z: 0 });
  }
  // Folding side guard rails & end push handles
  for (const rz of [-0.34, 0.34]) {
    addTube(b, 'steel', -0.46, 0.94, rz, 0.46, 0.94, rz, 0.015);
    addTube(b, 'steel', -0.42, 0.72, rz, -0.42, 0.94, rz, 0.014);
    addTube(b, 'steel', 0.42, 0.72, rz, 0.42, 0.94, rz, 0.014);
  }
  addTube(b, 'rubber', -0.96, 0.76, -0.24, -0.96, 0.76, 0.24, 0.02);
  addTube(b, 'rubber', 0.96, 0.74, -0.24, 0.96, 0.74, 0.24, 0.02);

  return b.build(kind);
}

function buildWheelchair(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Mobility wheelchair (~0.78 x 0.94 x 0.98, facing +Z)
  // Two large rear spoked wheels (oriented with axle along X -> build manually along X)
  for (const side of [-1, 1]) {
    const wx = side * 0.34;
    const r = 0.3;
    const segs = 14;
    for (let i = 0; i < segs; i += 1) {
      const a1 = (i / segs) * Math.PI * 2;
      const a2 = ((i + 1) / segs) * Math.PI * 2;
      addTube(
        b,
        'rubber',
        wx,
        r + Math.sin(a1) * (r - 0.02),
        -0.12 + Math.cos(a1) * (r - 0.02),
        wx,
        r + Math.sin(a2) * (r - 0.02),
        -0.12 + Math.cos(a2) * (r - 0.02),
        0.022,
        6,
      );
      // Push-rim slightly outward
      addTube(
        b,
        'steel',
        wx + side * 0.032,
        r + Math.sin(a1) * (r - 0.06),
        -0.12 + Math.cos(a1) * (r - 0.06),
        wx + side * 0.032,
        r + Math.sin(a2) * (r - 0.06),
        -0.12 + Math.cos(a2) * (r - 0.06),
        0.012,
        5,
      );
    }
    b.cylinder('darkSteel', 0.04, 0.04, 0.06, 8, { x: wx, y: r, z: -0.12, rz: Math.PI * 0.5 });
    for (let s = 0; s < 6; s += 1) {
      const a = (s / 6) * Math.PI;
      addTube(
        b,
        'steel',
        wx,
        r - Math.sin(a) * (r - 0.04),
        -0.12 - Math.cos(a) * (r - 0.04),
        wx,
        r + Math.sin(a) * (r - 0.04),
        -0.12 + Math.cos(a) * (r - 0.04),
        0.008,
        5,
      );
    }
    // Front small caster wheels
    b.cylinder('rubber', 0.08, 0.08, 0.035, 10, { x: side * 0.26, y: 0.08, z: 0.3, rz: Math.PI * 0.5 });
    b.cylinder('steel', 0.04, 0.04, 0.042, 8, { x: side * 0.26, y: 0.08, z: 0.3, rz: Math.PI * 0.5 });

    // Side tubular frame, armrest & rear push handle
    addTube(b, 'steel', side * 0.26, 0.14, 0.3, side * 0.26, 0.48, 0.24, 0.018);
    addTube(b, 'steel', side * 0.26, 0.48, 0.24, side * 0.26, 0.48, -0.24, 0.018);
    addTube(b, 'steel', side * 0.26, 0.3, -0.12, side * 0.26, 0.92, -0.26, 0.018);
    addTube(b, 'steel', side * 0.26, 0.68, -0.24, side * 0.26, 0.68, 0.2, 0.018);
    addTube(b, 'steel', side * 0.26, 0.68, 0.2, side * 0.26, 0.48, 0.2, 0.016);
    b.box('rubber', 0.055, 0.04, 0.34, { x: side * 0.26, y: 0.71, z: -0.02 });
    addTube(b, 'rubber', side * 0.26, 0.92, -0.26, side * 0.26, 0.92, -0.38, 0.022);
    // Footrest support & footplate
    addTube(b, 'darkSteel', side * 0.24, 0.46, 0.24, side * 0.2, 0.15, 0.42, 0.014);
    b.box('darkSteel', 0.16, 0.025, 0.14, { x: side * 0.14, y: 0.14, z: 0.42 });
  }
  // Cross-brace under seat
  addTube(b, 'darkSteel', -0.24, 0.28, 0.02, 0.24, 0.46, 0.02, 0.014);
  addTube(b, 'darkSteel', 0.24, 0.28, 0.02, -0.24, 0.46, 0.02, 0.014);
  // Seat cushion & sling backrest
  b.box('deepBlue', 0.48, 0.06, 0.46, { x: 0, y: 0.5, z: 0.0 });
  b.box('deepBlue', 0.48, 0.42, 0.06, { x: 0, y: 0.72, z: -0.23, rx: -0.1 });

  return b.build(kind);
}

/* ============================================================================
 * 4. ГОСТИНИЦЫ, УСЛУГИ И ДОСУГ (8)
 * ============================================================================ */

function buildHotel(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Multi-story hotel building (~2.84 x 2.04 x 3.6, facade +Z)
  b.boxBase('archPlinth', 2.84, 0.12, 2.04, 0, 0, 0);
  // Lobby ground floor
  b.boxBase('archLight', 2.52, 0.68, 1.64, 0, 0.12, -0.08);
  b.box('darkGlass', 1.88, 0.54, 0.06, { x: 0, y: 0.44, z: 0.74 });
  // Portico entrance canopy with warm under-lights
  b.box('navyDark', 1.38, 0.12, 0.58, { x: 0, y: 0.8, z: 0.94 });
  b.box('headlight', 1.2, 0.03, 0.42, { x: 0, y: 0.73, z: 0.94 });
  for (const px of [-0.6, 0.6]) {
    b.cylinder('steel', 0.04, 0.04, 0.68, 8, { x: px, y: 0.46, z: 1.16 });
    // Decorative entrance planters
    b.boxBase('wood', 0.24, 0.22, 0.24, px * 1.48, 0.12, 0.94);
    b.icosahedron('foliage', 0.16, 0, { x: px * 1.48, y: 0.46, z: 0.94 });
  }

  // 4 upper guestroom floors (y = 0.8..3.16)
  b.boxBase('archWhite', 2.56, 2.36, 1.68, 0, 0.8, -0.08);
  b.boxBase('archTrim', 2.66, 0.12, 1.78, 0, 3.16, -0.08);

  // Rhythmic hotel windows & balconies on front facade
  for (let floor = 0; floor < 4; floor += 1) {
    const fy = 1.08 + floor * 0.56;
    b.box('archLight', 2.6, 0.05, 0.18, { x: 0, y: fy - 0.18, z: 0.8 });
    for (let col = 0; col < 4; col += 1) {
      const wx = -0.9 + col * 0.6;
      b.box('darkGlass', 0.42, 0.36, 0.05, { x: wx, y: fy + 0.02, z: 0.76 });
      b.box('wood', 0.44, 0.14, 0.03, { x: wx, y: fy - 0.1, z: 0.88 });
    }
    // Side windows
    for (const sx of [-1.29, 1.29]) {
      for (const wz of [-0.46, 0.24]) {
        b.box('darkGlass', 0.04, 0.34, 0.4, { x: sx, y: fy + 0.02, z: wz });
      }
    }
  }

  // Rooftop hotel crown sign with stars & penthouse unit
  b.boxBase('deepBlue', 1.46, 0.3, 0.18, 0, 3.28, 0.68);
  b.box('headlight', 1.26, 0.1, 0.04, { x: 0, y: 3.43, z: 0.78 });
  for (let s = -2; s <= 2; s += 1) {
    b.box('safetyYellow', 0.08, 0.08, 0.05, { x: s * 0.22, y: 3.63, z: 0.72, rz: Math.PI * 0.25 });
  }
  b.boxBase('archLight', 0.96, 0.36, 0.76, -0.44, 3.28, -0.34);

  return b.build(kind);
}

function buildHotelBed(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Hotel bedroom suite vignette (~2.44 x 2.02 x 1.24, facade +Z)
  b.boxBase('archLight', 2.4, 0.03, 1.98, 0, 0, 0);
  b.boxBase('teal', 2.04, 0.035, 1.66, 0, 0.01, 0.08);

  // Wide wooden headboard wall panel
  b.boxBase('wood', 2.28, 1.18, 0.1, 0, 0.03, -0.82);
  b.box('archTrim', 2.28, 0.04, 0.12, { x: 0, y: 1.22, z: -0.82 });

  // Double bed frame, crisp white duvet, navy bed runner & pillows
  b.boxBase('wood', 1.48, 0.24, 1.56, 0, 0.03, -0.02);
  b.boxBase('archWhite', 1.42, 0.26, 1.48, 0, 0.27, -0.02);
  b.box('deepBlue', 1.46, 0.27, 0.44, { x: 0, y: 0.41, z: 0.44 });
  for (const px of [-0.36, 0.36]) {
    b.box('archLight', 0.54, 0.14, 0.34, { x: px, y: 0.59, z: -0.54, rx: 0.22 });
  }

  // Twin bedside nightstands with warm glowing lamps
  for (const nx of [-0.98, 0.98]) {
    b.boxBase('wood', 0.38, 0.46, 0.38, nx, 0.03, -0.56);
    b.box('steel', 0.14, 0.025, 0.03, { x: nx, y: 0.34, z: -0.36 });
    b.cylinder('steel', 0.022, 0.04, 0.22, 8, { x: nx, y: 0.6, z: -0.56 });
    b.cylinder('headlight', 0.09, 0.12, 0.16, 10, { x: nx, y: 0.78, z: -0.56 });
  }

  // Foot bench
  b.boxBase('navyDark', 1.14, 0.1, 0.32, 0, 0.3, 0.84);
  for (const bx of [-0.48, 0.48]) {
    b.boxBase('wood', 0.06, 0.27, 0.26, bx, 0.03, 0.84);
  }

  return b.build(kind);
}

function buildBarber(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Barber station: rotating chair, lit mirror console & barber pole (~1.42 x 1.38 x 1.92, facade +Z)
  // Rear vanity mirror cabinet (-Z)
  b.boxBase('navyDark', 1.18, 0.78, 0.36, 0, 0, -0.48);
  b.boxBase('wood', 1.24, 0.05, 0.42, 0, 0.78, -0.46);
  // Mirror with illuminated vertical light strips
  b.boxBase('darkSteel', 0.96, 1.04, 0.06, 0, 0.83, -0.6);
  b.box('darkGlass', 0.82, 0.94, 0.03, { x: 0, y: 1.35, z: -0.565 });
  for (const lx of [-0.46, 0.46]) {
    b.box('headlight', 0.04, 0.92, 0.04, { x: lx, y: 1.35, z: -0.56 });
  }
  // Bottles & hairdryer on vanity
  b.cylinder('teal', 0.032, 0.032, 0.14, 8, { x: -0.4, y: 0.9, z: -0.42 });
  b.cylinder('safetyYellow', 0.028, 0.028, 0.12, 8, { x: -0.3, y: 0.89, z: -0.42 });
  b.cylinder('darkSteel', 0.035, 0.03, 0.16, 8, { x: 0.36, y: 0.88, z: -0.42, rz: Math.PI * 0.5 });

  // Classic red barber chair in front
  b.cylinder('steel', 0.3, 0.32, 0.05, 14, { x: 0, y: 0.025, z: 0.24 });
  b.cylinder('steel', 0.06, 0.07, 0.38, 10, { x: 0, y: 0.24, z: 0.24 });
  b.box('medicalRed', 0.54, 0.12, 0.5, { x: 0, y: 0.48, z: 0.24 });
  b.box('medicalRed', 0.52, 0.48, 0.12, { x: 0, y: 0.74, z: 0.46, rx: 0.16 });
  b.box('medicalRed', 0.24, 0.14, 0.1, { x: 0, y: 1.08, z: 0.5, rx: 0.16 });
  for (const ax of [-0.3, 0.3]) {
    b.box('steel', 0.05, 0.05, 0.46, { x: ax, y: 0.68, z: 0.24 });
    b.box('steel', 0.04, 0.2, 0.04, { x: ax, y: 0.58, z: 0.04 });
  }
  // Chrome footrest toward mirror (-Z)
  addTube(b, 'steel', -0.2, 0.46, 0.02, -0.2, 0.16, -0.1, 0.016);
  addTube(b, 'steel', 0.2, 0.46, 0.02, 0.2, 0.16, -0.1, 0.016);
  b.box('steel', 0.44, 0.03, 0.14, { x: 0, y: 0.15, z: -0.12 });

  // Iconic barber pole on right side
  b.cylinder('steel', 0.08, 0.09, 0.08, 10, { x: 0.64, y: 1.02, z: -0.52 });
  const poleColors: MaterialKey[] = ['medicalRed', 'archWhite', 'deepBlue', 'archWhite', 'medicalRed'];
  for (let i = 0; i < poleColors.length; i += 1) {
    b.cylinder(poleColors[i], 0.065, 0.065, 0.11, 10, { x: 0.64, y: 1.12 + i * 0.11, z: -0.52 });
  }
  b.sphere('steel', 0.08, 10, 8, { x: 0.64, y: 1.69, z: -0.52 });

  return b.build(kind);
}

function buildLaundry(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Laundromat station: stacked washer/dryer, single washer & folding table (~2.04 x 0.94 x 1.66, facade +Z)
  b.boxBase('archPlinth', 2.02, 0.08, 0.9, 0, 0, 0);

  // Helper inline for a front-load washing machine drum
  const addWasher = (x: number, yBottom: number, drumColor: MaterialKey): void => {
    b.boxBase('archWhite', 0.62, 0.76, 0.68, x, yBottom, -0.02);
    b.box('navyDark', 0.58, 0.12, 0.04, { x, y: yBottom + 0.68, z: 0.32 });
    b.box('tealLight', 0.14, 0.06, 0.02, { x: x - 0.16, y: yBottom + 0.68, z: 0.345 });
    b.cylinder('steel', 0.032, 0.032, 0.04, 8, { x: x + 0.14, y: yBottom + 0.68, z: 0.34, rx: Math.PI * 0.5 });
    // Circular glass porthole door
    b.cylinder('steel', 0.22, 0.22, 0.06, 14, { x, y: yBottom + 0.34, z: 0.33, rx: Math.PI * 0.5 });
    b.cylinder('darkGlass', 0.17, 0.17, 0.07, 14, { x, y: yBottom + 0.34, z: 0.335, rx: Math.PI * 0.5 });
    b.box(drumColor, 0.16, 0.12, 0.04, { x: x - 0.02, y: yBottom + 0.31, z: 0.32 });
  };

  // Stacked washer + dryer tower on left
  addWasher(-0.64, 0.08, 'teal');
  addWasher(-0.64, 0.86, 'industrialOrange');

  // Single heavy-duty washer in center
  addWasher(0.04, 0.08, 'safetyYellow');
  // Detergent bottle on top
  b.boxBase('deepBlue', 0.14, 0.22, 0.1, 0.04, 0.84, 0.02);

  // Folding table & laundry basket on right
  b.boxBase('wood', 0.62, 0.05, 0.68, 0.68, 0.8, -0.02);
  for (const lx of [0.42, 0.94]) {
    for (const lz of [-0.3, 0.26]) {
      b.boxBase('darkSteel', 0.04, 0.72, 0.04, lx, 0.08, lz);
    }
  }
  // Laundry basket with folded clothes
  b.boxBase('archLight', 0.42, 0.24, 0.34, 0.68, 0.85, -0.02);
  b.boxBase('teal', 0.34, 0.08, 0.26, 0.68, 1.04, -0.02);
  b.boxBase('archWhite', 0.32, 0.07, 0.24, 0.68, 1.12, -0.02);

  return b.build(kind);
}

function buildCinema(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Cinema hall vignette: wide screen & tiered red seats (~2.92 x 2.34 x 2.08, facade +Z)
  b.boxBase('navyDark', 2.9, 0.12, 2.32, 0, 0, 0);

  // Wide cinema screen wall at rear (-Z) facing +Z
  b.boxBase('rubber', 2.86, 1.88, 0.14, 0, 0.12, -1.08);
  b.box('archWhite', 2.28, 1.24, 0.04, { x: 0, y: 1.16, z: -0.99 });
  b.box('headlight', 2.16, 1.12, 0.02, { x: 0, y: 1.16, z: -0.975 });
  // Red stage curtains & side loudspeakers
  for (const sx of [-1.28, 1.28]) {
    b.boxBase('medicalRed', 0.26, 1.82, 0.14, sx, 0.12, -0.96);
    b.box('darkSteel', 0.22, 0.44, 0.18, { x: sx * 0.96, y: 1.38, z: -0.86 });
  }

  // 2 tiered rows of plush red cinema seats facing the screen (-Z)
  const rows: ReadonlyArray<{ z: number; stepH: number }> = [
    { z: 0.12, stepH: 0.12 },
    { z: 0.82, stepH: 0.34 },
  ];
  for (const row of rows) {
    b.boxBase('darkSteel', 2.66, row.stepH, 0.66, 0, 0.12, row.z);
    for (let c = 0; c < 4; c += 1) {
      const sx = -0.84 + c * 0.56;
      const baseY = 0.12 + row.stepH;
      b.boxBase('navyDark', 0.1, 0.24, 0.1, sx, baseY, row.z);
      b.boxBase('medicalRed', 0.44, 0.1, 0.42, sx, baseY + 0.24, row.z - 0.04);
      b.box('medicalRed', 0.44, 0.48, 0.12, { x: sx, y: baseY + 0.52, z: row.z + 0.14, rx: 0.12 });
      b.box('navyDark', 0.07, 0.2, 0.38, { x: sx - 0.25, y: baseY + 0.36, z: row.z });
      b.box('navyDark', 0.07, 0.2, 0.38, { x: sx + 0.25, y: baseY + 0.36, z: row.z });
    }
  }

  return b.build(kind);
}

function buildGym(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Commercial running treadmill (~0.92 x 1.78 x 1.44, console at -Z, belt toward +Z)
  // Running deck & rubber belt
  b.boxBase('darkSteel', 0.82, 0.12, 1.56, 0, 0.04, 0.06);
  for (const fx of [-0.36, 0.36]) {
    for (const fz of [-0.62, 0.72]) {
      b.cylinder('rubber', 0.05, 0.05, 0.04, 8, { x: fx, y: 0.02, z: fz });
    }
  }
  b.boxBase('rubber', 0.6, 0.03, 1.38, 0, 0.16, 0.12);
  // Side footrest rails
  for (const rx of [-0.36, 0.36]) {
    b.boxBase('archTrim', 0.1, 0.04, 1.38, rx, 0.16, 0.12);
  }
  // Front motor hood cover with orange sport accent
  b.boxBase('navyDark', 0.84, 0.22, 0.36, 0, 0.12, -0.68);
  b.box('industrialOrange', 0.86, 0.06, 0.38, { x: 0, y: 0.28, z: -0.68 });

  // Twin angled upright masts & side handlebars
  for (const mx of [-0.36, 0.36]) {
    addTube(b, 'darkSteel', mx, 0.22, -0.68, mx, 1.24, -0.46, 0.032);
    addTube(b, 'rubber', mx, 0.98, -0.5, mx, 0.94, 0.04, 0.026);
  }
  // Crossbar & heart-rate grip sensors
  addTube(b, 'darkSteel', -0.36, 1.06, -0.46, 0.36, 1.06, -0.46, 0.022);
  b.box('steel', 0.24, 0.035, 0.04, { x: 0, y: 1.07, z: -0.44 });

  // Angled fitness console with glowing screen & water bottle
  b.box('navyDark', 0.78, 0.36, 0.12, { x: 0, y: 1.26, z: -0.44, rx: -0.52 });
  b.box('tealLight', 0.44, 0.24, 0.02, { x: 0, y: 1.28, z: -0.38, rx: -0.52 });
  b.box('safetyYellow', 0.08, 0.05, 0.02, { x: -0.28, y: 1.22, z: -0.37, rx: -0.52 });
  b.box('medicalRed', 0.08, 0.05, 0.02, { x: 0.28, y: 1.22, z: -0.37, rx: -0.52 });
  b.cylinder('teal', 0.04, 0.04, 0.16, 8, { x: 0.32, y: 1.18, z: -0.48 });

  return b.build(kind);
}

function buildClassroom(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Classroom setup: chalkboard, lectern & student desks (~2.64 x 2.12 x 1.88, facade +Z)
  b.boxBase('archPlinth', 2.6, 0.04, 2.08, 0, 0, 0);

  // Rear wall chalkboard with wooden frame & chalk tray (-Z)
  b.boxBase('archWhite', 2.54, 1.82, 0.08, 0, 0.04, -0.98);
  b.box('wood', 1.88, 0.96, 0.06, { x: -0.1, y: 1.28, z: -0.92 });
  b.box('foliage', 1.76, 0.84, 0.07, { x: -0.1, y: 1.28, z: -0.915 });
  b.box('archWhite', 1.76, 0.04, 0.1, { x: -0.1, y: 0.82, z: -0.88 });

  // Teacher's podium / lectern on front-right near board
  b.boxBase('wood', 0.46, 0.98, 0.4, 0.96, 0.04, -0.58);
  b.box('wood', 0.52, 0.04, 0.44, { x: 0.96, y: 1.04, z: -0.56, rx: 0.2 });
  b.box('steel', 0.24, 0.02, 0.18, { x: 0.96, y: 1.08, z: -0.56, rx: 0.2 });

  // 2 rows x 2 student desks with chairs & notebooks
  for (const rz of [0.02, 0.68]) {
    for (const rx of [-0.62, 0.46]) {
      // Desk
      b.boxBase('wood', 0.82, 0.04, 0.44, rx, 0.68, rz);
      b.boxBase('archLight', 0.72, 0.1, 0.36, rx, 0.56, rz);
      for (const lx of [-0.36, 0.36]) {
        for (const lz of [-0.18, 0.18]) {
          b.boxBase('darkSteel', 0.035, 0.64, 0.035, rx + lx, 0.04, rz + lz);
        }
      }
      // Notebook on desk
      b.boxBase('archWhite', 0.22, 0.02, 0.16, rx - 0.14, 0.72, rz);
      // Student chair behind desk (+Z)
      const cz = rz + 0.34;
      b.boxBase('teal', 0.36, 0.04, 0.34, rx, 0.42, cz);
      b.boxBase('teal', 0.36, 0.28, 0.04, rx, 0.5, cz + 0.16);
      for (const lx of [-0.15, 0.15]) {
        b.boxBase('darkSteel', 0.028, 0.38, 0.028, rx + lx, 0.04, cz - 0.14);
        b.boxBase('darkSteel', 0.028, 0.68, 0.028, rx + lx, 0.04, cz + 0.15);
      }
    }
  }

  return b.build(kind);
}

function buildStage(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Event stage with truss rig, spotlights & PA speakers (~3.14 x 2.22 x 2.48, facade +Z)
  b.boxBase('navyDark', 3.04, 0.44, 1.92, 0, 0, -0.06);
  b.boxBase('wood', 2.98, 0.06, 1.86, 0, 0.44, -0.06);
  // Front access steps (+Z)
  b.boxBase('navyDark', 0.92, 0.15, 0.24, 0, 0, 1.02);
  b.boxBase('navyDark', 0.92, 0.3, 0.22, 0, 0, 0.84);

  // Twin aluminum truss towers & overhead lighting bridge
  for (const tx of [-1.36, 1.36]) {
    for (const tz of [-0.66, -0.44]) {
      b.cylinder('steel', 0.024, 0.024, 1.92, 8, { x: tx, y: 1.44, z: tz });
    }
    for (let i = 0; i < 6; i += 1) {
      const y1 = 0.54 + i * 0.3;
      addTube(b, 'steel', tx, y1, -0.66, tx, y1 + 0.3, -0.44, 0.014);
      addTube(b, 'steel', tx, y1 + 0.3, -0.66, tx, y1, -0.44, 0.014);
    }
  }
  // Overhead horizontal truss beam
  for (const ty of [2.22, 2.4]) {
    for (const tz of [-0.66, -0.44]) {
      b.cylinder('steel', 0.024, 0.024, 2.76, 8, { x: 0, y: ty, z: tz, rz: Math.PI * 0.5 });
    }
  }
  for (let i = 0; i < 8; i += 1) {
    const x1 = -1.32 + i * 0.33;
    addTube(b, 'steel', x1, 2.22, -0.44, x1 + 0.33, 2.4, -0.44, 0.014);
    addTube(b, 'steel', x1 + 0.33, 2.22, -0.66, x1, 2.4, -0.66, 0.014);
  }

  // 5 hanging stage spotlights with colored lenses
  const lampMats: MaterialKey[] = ['headlight', 'tealLight', 'safetyYellow', 'tealLight', 'headlight'];
  for (let i = 0; i < 5; i += 1) {
    const lx = -0.96 + i * 0.48;
    b.cylinder('darkSteel', 0.06, 0.075, 0.16, 8, { x: lx, y: 2.12, z: -0.42, rx: 0.48 });
    b.cylinder(lampMats[i], 0.06, 0.06, 0.03, 8, { x: lx, y: 2.06, z: -0.36, rx: 0.48 });
  }

  // PA loudspeaker stacks on left & right of stage
  for (const sx of [-1.22, 1.22]) {
    b.boxBase('rubber', 0.42, 0.78, 0.4, sx, 0.5, 0.46);
    b.box('darkSteel', 0.34, 0.66, 0.04, { x: sx, y: 0.9, z: 0.67 });
    b.cylinder('archTrim', 0.11, 0.11, 0.04, 10, { x: sx, y: 0.74, z: 0.68, rx: Math.PI * 0.5 });
    b.cylinder('archTrim', 0.08, 0.08, 0.04, 10, { x: sx, y: 1.06, z: 0.68, rx: Math.PI * 0.5 });
  }
  // Center microphone stand & wedge monitors
  b.cylinder('darkSteel', 0.12, 0.13, 0.03, 10, { x: 0, y: 0.515, z: 0.24 });
  b.cylinder('steel', 0.014, 0.014, 1.06, 8, { x: 0, y: 1.04, z: 0.24 });
  b.sphere('darkSteel', 0.038, 8, 6, { x: 0, y: 1.58, z: 0.26 });
  for (const wx of [-0.46, 0.46]) {
    b.box('rubber', 0.34, 0.18, 0.24, { x: wx, y: 0.58, z: 0.64, rx: -0.38 });
  }

  return b.build(kind);
}

/* ============================================================================
 * 5. АВТОСЕРВИС И ДОСТАВКА (8)
 * ============================================================================ */

function buildCarLift(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Two-post hydraulic automotive lift (~2.52 x 1.48 x 2.58, facade +Z)
  for (const px of [-1.14, 1.14]) {
    // Heavy bolted baseplates
    b.boxBase('darkSteel', 0.44, 0.05, 0.58, px, 0, 0);
    // Vertical blue lift column
    b.boxBase('deepBlue', 0.24, 2.42, 0.28, px, 0.05, 0);
    b.box('navyDark', 0.16, 2.28, 0.06, { x: px, y: 1.22, z: 0.13 });
    // Sliding lift carriage at mid-height
    b.box('safetyYellow', 0.3, 0.42, 0.34, { x: px, y: 0.88, z: 0 });
  }
  // Overhead synchronization crossbar
  b.boxBase('deepBlue', 2.52, 0.14, 0.22, 0, 2.44, 0);
  b.box('safetyYellow', 2.1, 0.06, 0.24, { x: 0, y: 2.51, z: 0 });

  // Hydraulic power pack & motor on right column
  b.boxBase('navyDark', 0.2, 0.34, 0.22, 1.36, 1.12, 0.06);
  b.cylinder('steel', 0.08, 0.08, 0.3, 10, { x: 1.36, y: 1.62, z: 0.06 });
  b.box('medicalRed', 0.06, 0.06, 0.04, { x: 1.36, y: 1.24, z: 0.18 });

  // 4 articulated telescopic swing arms with rubber lifting pads
  const armSpecs: ReadonlyArray<{ sx: number; ex: number; ez: number }> = [
    { sx: -1.04, ex: -0.34, ez: 0.56 },
    { sx: -1.04, ex: -0.34, ez: -0.56 },
    { sx: 1.04, ex: 0.34, ez: 0.56 },
    { sx: 1.04, ex: 0.34, ez: -0.56 },
  ];
  for (const arm of armSpecs) {
    addTube(b, 'safetyYellow', arm.sx, 0.78, 0, arm.ex, 0.78, arm.ez, 0.042, 6);
    b.cylinder('darkSteel', 0.05, 0.05, 0.08, 8, { x: arm.ex, y: 0.83, z: arm.ez });
    b.cylinder('rubber', 0.09, 0.09, 0.04, 10, { x: arm.ex, y: 0.89, z: arm.ez });
  }

  return b.build(kind);
}

function buildWashBay(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Automatic gantry car wash bay (~2.82 x 2.18 x 2.38, drive-through along Z)
  b.boxBase('archPlinth', 2.8, 0.06, 2.16, 0, 0, 0);
  // Central floor drainage grate & guide rails
  b.boxBase('darkSteel', 0.42, 0.02, 1.96, 0, 0.06, 0);
  for (const rx of [-1.24, 1.24]) {
    b.boxBase('steel', 0.09, 0.04, 2.08, rx, 0.06, 0);
  }

  // Portal gantry arch legs & overhead canopy
  for (const gx of [-1.18, 1.18]) {
    b.boxBase('archWhite', 0.36, 1.94, 0.96, gx, 0.1, 0);
    b.box('teal', 0.38, 0.24, 0.98, { x: gx, y: 1.62, z: 0 });
  }
  b.boxBase('archWhite', 2.74, 0.42, 1.02, 0, 1.96, 0);
  b.box('deepBlue', 2.78, 0.14, 1.06, { x: 0, y: 2.3, z: 0 });
  // Traffic status lights on front fascia (+Z)
  b.box('navyDark', 0.74, 0.2, 0.05, { x: 0, y: 2.12, z: 0.52 });
  b.box('tealLight', 0.24, 0.1, 0.06, { x: -0.18, y: 2.12, z: 0.53 });
  b.box('safetyYellow', 0.24, 0.1, 0.06, { x: 0.18, y: 2.12, z: 0.53 });

  // Twin vertical rotary wash brushes
  for (const bx of [-0.72, 0.72]) {
    b.cylinder('steel', 0.04, 0.04, 1.72, 8, { x: bx, y: 1.08, z: 0 });
    for (let ring = 0; ring < 7; ring += 1) {
      b.cylinder(ring % 2 === 0 ? 'deepBlue' : 'tealLight', 0.26, 0.26, 0.18, 12, {
        x: bx,
        y: 0.36 + ring * 0.22,
        z: 0,
      });
    }
  }
  // Overhead horizontal rotary roof brush
  b.cylinder('steel', 0.04, 0.04, 1.88, 8, { x: 0, y: 1.66, z: -0.22, rz: Math.PI * 0.5 });
  for (let seg = 0; seg < 6; seg += 1) {
    b.cylinder(seg % 2 === 0 ? 'teal' : 'archLight', 0.22, 0.22, 0.24, 12, {
      x: -0.75 + seg * 0.3,
      y: 1.66,
      z: -0.22,
      rz: Math.PI * 0.5,
    });
  }

  return b.build(kind);
}

function buildTire(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Tire service station: changer, wheel balancer & tire stack (~2.14 x 1.24 x 1.56, facade +Z)
  b.boxBase('archPlinth', 2.12, 0.04, 1.22, 0, 0, 0);

  // Left: tire mounting / demounting machine (red/orange)
  b.boxBase('medicalRed', 0.64, 0.66, 0.64, -0.66, 0.04, 0.02);
  b.cylinder('darkSteel', 0.28, 0.28, 0.05, 12, { x: -0.66, y: 0.73, z: 0.04 });
  // Mounted tire on turntable
  b.cylinder('rubber', 0.26, 0.26, 0.16, 14, { x: -0.66, y: 0.84, z: 0.04 });
  b.cylinder('steel', 0.15, 0.15, 0.17, 10, { x: -0.66, y: 0.84, z: 0.04 });
  // Vertical bead-breaker mast & swing arm
  b.boxBase('darkSteel', 0.12, 0.84, 0.12, -0.66, 0.7, -0.24);
  b.box('steel', 0.1, 0.08, 0.42, { x: -0.66, y: 1.44, z: -0.06 });
  b.cylinder('steel', 0.025, 0.025, 0.46, 8, { x: -0.66, y: 1.2, z: 0.12 });

  // Center: wheel balancing machine (deepBlue)
  b.boxBase('deepBlue', 0.58, 0.78, 0.54, 0.12, 0.04, -0.04);
  b.box('navyDark', 0.44, 0.24, 0.16, { x: 0.12, y: 0.94, z: -0.18, rx: -0.25 });
  b.box('tealLight', 0.34, 0.14, 0.03, { x: 0.12, y: 0.95, z: -0.09, rx: -0.25 });
  // Horizontal balancing spindle with wheel & protective hood
  b.cylinder('steel', 0.03, 0.03, 0.34, 8, { x: 0.5, y: 0.62, z: 0.04, rz: Math.PI * 0.5 });
  b.cylinder('rubber', 0.24, 0.24, 0.15, 14, { x: 0.52, y: 0.62, z: 0.04, rz: Math.PI * 0.5 });
  b.cylinder('steel', 0.13, 0.13, 0.16, 10, { x: 0.52, y: 0.62, z: 0.04, rz: Math.PI * 0.5 });
  b.box('darkSteel', 0.26, 0.06, 0.52, { x: 0.52, y: 0.94, z: 0.04 });

  // Right: stack of 3 spare tires
  for (let i = 0; i < 3; i += 1) {
    const ty = 0.13 + i * 0.19;
    b.cylinder('rubber', 0.25, 0.25, 0.18, 14, { x: 0.74, y: ty, z: -0.34 });
    b.cylinder('darkSteel', 0.13, 0.13, 0.185, 10, { x: 0.74, y: ty, z: -0.34 });
  }

  return b.build(kind);
}

function buildEvCharger(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // DC fast EV charging station (~1.22 x 0.86 x 1.92, facade +Z)
  b.boxBase('archPlinth', 1.2, 0.1, 0.84, 0, 0, 0);
  // Protective safety bollards flanking charger
  b.bollard(-0.46, 0.1, 0.28, 0.48, 0.048);
  b.bollard(0.46, 0.1, 0.28, 0.48, 0.048);

  // Main sleek white & navy charger totem
  b.boxBase('archWhite', 0.56, 1.72, 0.36, 0, 0.1, -0.06);
  b.boxBase('navyDark', 0.42, 1.54, 0.06, 0, 0.18, 0.11);
  // Glowing teal side light strips & top status bar
  for (const sx of [-0.29, 0.29]) {
    b.box('tealLight', 0.03, 1.56, 0.06, { x: sx, y: 0.98, z: 0.08 });
  }
  b.box('foliageLight', 0.52, 0.08, 0.38, { x: 0, y: 1.86, z: -0.06 });

  // Touchscreen & RFID badge zone
  b.box('tealLight', 0.28, 0.34, 0.025, { x: 0, y: 1.28, z: 0.145 });
  b.box('darkGlass', 0.18, 0.12, 0.025, { x: 0, y: 0.94, z: 0.145 });

  // Charging gun holster & looped heavy cable on right side
  b.box('darkSteel', 0.08, 0.18, 0.12, { x: 0.32, y: 1.12, z: -0.02 });
  b.box('teal', 0.12, 0.16, 0.08, { x: 0.36, y: 1.18, z: 0.02, rz: -0.25 });
  addTube(b, 'rubber', 0.36, 1.1, 0.02, 0.42, 0.64, -0.04, 0.024);
  addTube(b, 'rubber', 0.42, 0.64, -0.04, 0.28, 0.46, -0.08, 0.024);

  return b.build(kind);
}

function buildParking(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Marked parking bay with wheel stop, P-sign & bollard (~2.62 x 1.86 x 1.88, entry +Z)
  b.boxBase('darkSteel', 2.6, 0.04, 1.84, 0, 0, 0);

  // White painted bay boundary lines
  for (const lx of [-1.18, 1.18]) {
    b.boxBase('archWhite', 0.08, 0.012, 1.66, lx, 0.04, 0.04);
  }
  b.boxBase('archWhite', 2.44, 0.012, 0.08, 0, 0.04, -0.78);

  // Painted "P" symbol in center of stall
  b.boxBase('archWhite', 0.09, 0.012, 0.68, -0.16, 0.04, 0.18);
  b.boxBase('archWhite', 0.32, 0.012, 0.09, 0, 0.04, -0.12);
  b.boxBase('archWhite', 0.32, 0.012, 0.09, 0, 0.04, 0.18);
  b.boxBase('archWhite', 0.09, 0.012, 0.34, 0.16, 0.04, 0.03);

  // Rubber wheel stop bumper with safety-yellow reflective stripes
  b.boxBase('rubber', 1.68, 0.12, 0.18, 0, 0.04, -0.58);
  for (const sx of [-0.56, 0, 0.56]) {
    b.boxBase('safetyYellow', 0.24, 0.13, 0.19, sx, 0.04, -0.58);
  }

  // Blue "P" parking sign on steel pole at rear-left (-X, -Z)
  b.cylinder('steel', 0.032, 0.036, 1.56, 8, { x: -0.96, y: 0.82, z: -0.78 });
  b.box('deepBlue', 0.44, 0.44, 0.05, { x: -0.96, y: 1.64, z: -0.76 });
  b.box('archWhite', 0.38, 0.38, 0.055, { x: -0.96, y: 1.64, z: -0.76 });
  b.box('deepBlue', 0.32, 0.32, 0.06, { x: -0.96, y: 1.64, z: -0.76 });
  // Raised white "P" on sign face
  b.box('archWhite', 0.05, 0.22, 0.07, { x: -1.02, y: 1.64, z: -0.76 });
  b.box('archWhite', 0.12, 0.045, 0.07, { x: -0.95, y: 1.725, z: -0.76 });
  b.box('archWhite', 0.12, 0.045, 0.07, { x: -0.95, y: 1.635, z: -0.76 });
  b.box('archWhite', 0.045, 0.12, 0.07, { x: -0.9, y: 1.68, z: -0.76 });

  // Corner safety bollard
  b.bollard(1.04, 0.04, -0.72, 0.52, 0.046);

  return b.build(kind);
}

function buildVan(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Courier delivery van (~2.44 x 1.08 x 1.44, oriented along +X)
  for (const wx of [-0.72, 0.72]) {
    b.wheelZ(wx, 0.44, 0.2, 0.13);
    b.wheelZ(wx, -0.44, 0.2, 0.13);
  }
  b.boxBase('darkSteel', 2.32, 0.12, 0.9, 0, 0.18, 0);
  // Streamlined delivery van profile
  b.extrudeZ(
    'archWhite',
    [
      [-1.18, 0.3],
      [1.18, 0.3],
      [1.18, 0.66],
      [0.88, 0.76],
      [0.64, 1.24],
      [-1.18, 1.24],
    ],
    0.98,
    { x: 0, y: 0, z: 0 },
  );
  // Signature courier orange livery stripe & lower navy trim
  b.box('industrialOrange', 2.36, 0.14, 1.0, { x: 0, y: 0.62, z: 0 });
  b.box('navyDark', 2.34, 0.14, 1.0, { x: 0, y: 0.37, z: 0 });

  // Windshield, cab windows & side mirrors
  b.box('darkGlass', 0.04, 0.42, 0.84, { x: 0.77, y: 0.98, z: 0, rz: 0.46 });
  b.box('darkGlass', 0.36, 0.32, 1.0, { x: 0.52, y: 0.96, z: 0 });
  for (const mz of [-0.54, 0.54]) {
    b.box('darkSteel', 0.08, 0.14, 0.05, { x: 0.74, y: 0.88, z: mz });
  }
  // Sliding door track & handle
  b.box('darkSteel', 0.84, 0.03, 1.01, { x: -0.34, y: 0.72, z: 0 });
  // Headlights, grille & taillights
  b.box('navyDark', 0.04, 0.16, 0.54, { x: 1.19, y: 0.48, z: 0 });
  b.box('headlight', 0.05, 0.12, 0.16, { x: 1.19, y: 0.52, z: 0.34 });
  b.box('headlight', 0.05, 0.12, 0.16, { x: 1.19, y: 0.52, z: -0.34 });
  b.box('medicalRed', 0.04, 0.2, 0.11, { x: -1.19, y: 0.58, z: 0.38 });
  b.box('medicalRed', 0.04, 0.2, 0.11, { x: -1.19, y: 0.58, z: -0.38 });

  // Roof rack rails & strapped parcel box on top
  for (const rz of [-0.38, 0.38]) {
    b.box('steel', 1.44, 0.04, 0.04, { x: -0.3, y: 1.28, z: rz });
  }
  b.boxBase('cardboard', 0.48, 0.22, 0.42, -0.44, 1.26, 0);

  return b.build(kind);
}

function buildScooter(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // Delivery motor scooter with thermal box (~1.52 x 0.62 x 1.12, oriented along +X)
  b.wheelZ(0.48, 0, 0.18, 0.11);
  b.wheelZ(-0.46, 0, 0.18, 0.11);

  // Step-through floorboard & rear body cowling
  b.boxBase('navyDark', 0.56, 0.08, 0.32, 0.06, 0.18, 0);
  b.boxBase('industrialOrange', 0.64, 0.34, 0.34, -0.34, 0.24, 0);
  // Front leg shield & fender
  b.box('industrialOrange', 0.16, 0.56, 0.36, { x: 0.38, y: 0.54, z: 0, rz: 0.24 });
  b.box('industrialOrange', 0.28, 0.06, 0.16, { x: 0.48, y: 0.38, z: 0 });
  // Fork tubes
  addTube(b, 'steel', 0.48, 0.18, 0.07, 0.34, 0.84, 0.07, 0.018);
  addTube(b, 'steel', 0.48, 0.18, -0.07, 0.34, 0.84, -0.07, 0.018);

  // Headlight nacelle, handlebars & mini windscreen
  b.box('industrialOrange', 0.18, 0.14, 0.26, { x: 0.34, y: 0.88, z: 0 });
  b.cylinder('headlight', 0.065, 0.065, 0.04, 10, { x: 0.44, y: 0.88, z: 0, rz: Math.PI * 0.5 });
  b.box('darkGlass', 0.03, 0.22, 0.28, { x: 0.38, y: 1.04, z: 0, rz: 0.25 });
  b.cylinder('darkSteel', 0.018, 0.018, 0.58, 8, { x: 0.3, y: 0.88, z: 0, rx: Math.PI * 0.5 });
  b.cylinder('rubber', 0.024, 0.024, 0.14, 8, { x: 0.3, y: 0.88, z: 0.25, rx: Math.PI * 0.5 });
  b.cylinder('rubber', 0.024, 0.024, 0.14, 8, { x: 0.3, y: 0.88, z: -0.25, rx: Math.PI * 0.5 });

  // Long cushioned seat & rear courier thermal delivery box
  b.boxBase('rubber', 0.56, 0.12, 0.28, -0.2, 0.58, 0);
  b.boxBase('darkSteel', 0.46, 0.04, 0.42, -0.58, 0.62, 0);
  b.boxBase('safetyYellow', 0.46, 0.44, 0.44, -0.58, 0.66, 0);
  b.box('tealLight', 0.48, 0.07, 0.46, { x: -0.58, y: 0.88, z: 0 });
  b.box('medicalRed', 0.04, 0.08, 0.14, { x: -0.68, y: 0.46, z: 0 });

  return b.build(kind);
}

function buildBike(kind: string): THREE.Group {
  const b = new ModelBuilder();
  // City / courier bicycle (~1.54 x 0.56 x 1.04, oriented along +X)
  const rWheel = 0.29;
  addSpokedWheel(b, -0.46, 0, rWheel, 0.045, 6);
  addSpokedWheel(b, 0.46, 0, rWheel, 0.045, 6);

  // Classic diamond tubular frame (teal)
  const bbX = -0.06;
  const bbY = 0.28;
  const seatTopX = -0.22;
  const seatTopY = 0.72;
  const headTopX = 0.32;
  const headTopY = 0.74;
  const headBotX = 0.36;
  const headBotY = 0.56;

  addTube(b, 'teal', bbX, bbY, 0, seatTopX, seatTopY, 0, 0.02);
  addTube(b, 'teal', bbX, bbY, 0, headBotX, headBotY, 0, 0.022);
  addTube(b, 'teal', seatTopX, seatTopY - 0.04, 0, headTopX, headTopY, 0, 0.018);
  addTube(b, 'teal', headTopX, headTopY + 0.04, 0, headBotX, headBotY, 0, 0.022);
  // Rear triangle stays
  for (const sz of [-0.045, 0.045]) {
    addTube(b, 'teal', bbX, bbY, sz * 0.5, -0.46, rWheel, sz, 0.014);
    addTube(b, 'teal', seatTopX, seatTopY - 0.04, sz * 0.5, -0.46, rWheel, sz, 0.014);
    // Front fork blades
    addTube(b, 'teal', headBotX, headBotY, sz * 0.5, 0.46, rWheel, sz, 0.015);
  }

  // Crankset, chainring & pedals
  b.cylinder('darkSteel', 0.085, 0.085, 0.025, 10, { x: bbX, y: bbY, z: 0.045, rx: Math.PI * 0.5 });
  addTube(b, 'steel', bbX, bbY, 0.06, bbX + 0.06, bbY - 0.11, 0.08, 0.012);
  b.box('rubber', 0.08, 0.025, 0.07, { x: bbX + 0.06, y: bbY - 0.11, z: 0.12 });
  addTube(b, 'steel', bbX, bbY, -0.06, bbX - 0.06, bbY + 0.11, -0.08, 0.012);
  b.box('rubber', 0.08, 0.025, 0.07, { x: bbX - 0.06, y: bbY + 0.11, z: -0.12 });

  // Seatpost & saddle
  addTube(b, 'steel', seatTopX, seatTopY, 0, seatTopX - 0.04, 0.84, 0, 0.014);
  b.box('rubber', 0.22, 0.055, 0.12, { x: seatTopX - 0.04, y: 0.86, z: 0 });

  // Stem, handlebars, grips & headlight
  addTube(b, 'steel', headTopX, headTopY, 0, headTopX - 0.02, 0.92, 0, 0.016);
  b.cylinder('steel', 0.014, 0.014, 0.52, 8, { x: headTopX - 0.02, y: 0.92, z: 0, rx: Math.PI * 0.5 });
  b.cylinder('rubber', 0.02, 0.02, 0.12, 8, { x: headTopX - 0.02, y: 0.92, z: 0.22, rx: Math.PI * 0.5 });
  b.cylinder('rubber', 0.02, 0.02, 0.12, 8, { x: headTopX - 0.02, y: 0.92, z: -0.22, rx: Math.PI * 0.5 });
  b.cylinder('headlight', 0.032, 0.032, 0.05, 8, { x: headTopX + 0.06, y: 0.84, z: 0, rz: Math.PI * 0.5 });

  // Rear luggage rack & courier bag
  b.box('darkSteel', 0.34, 0.025, 0.16, { x: -0.48, y: 0.64, z: 0 });
  addTube(b, 'darkSteel', -0.46, rWheel, 0.05, -0.58, 0.64, 0.06, 0.01);
  addTube(b, 'darkSteel', -0.46, rWheel, -0.05, -0.58, 0.64, -0.06, 0.01);
  b.boxBase('cardboardDark', 0.28, 0.2, 0.22, -0.48, 0.66, 0);

  return b.build(kind);
}

/* ============================================================================
 * REGISTRY & PUBLIC ENTRYPOINT
 * ============================================================================ */

type BusinessModelKind =
  | 'shop'
  | 'shelf'
  | 'cart'
  | 'selfCheckout'
  | 'fridge'
  | 'locker'
  | 'pickup'
  | 'vending'
  | 'atm'
  | 'teller'
  | 'vault'
  | 'cubicle'
  | 'meeting'
  | 'printer'
  | 'ticket'
  | 'turnstile'
  | 'ambulance'
  | 'bed'
  | 'scanner'
  | 'dental'
  | 'lab'
  | 'pharmacy'
  | 'stretcher'
  | 'wheelchair'
  | 'hotel'
  | 'hotelBed'
  | 'barber'
  | 'laundry'
  | 'cinema'
  | 'gym'
  | 'classroom'
  | 'stage'
  | 'carLift'
  | 'washBay'
  | 'tire'
  | 'evCharger'
  | 'parking'
  | 'van'
  | 'scooter'
  | 'bike';

const BUSINESS_BUILDERS: Record<BusinessModelKind, (kind: string) => THREE.Group> = {
  shop: buildShop,
  shelf: buildShelf,
  cart: buildCart,
  selfCheckout: buildSelfCheckout,
  fridge: buildFridge,
  locker: buildLocker,
  pickup: buildPickup,
  vending: buildVending,
  atm: buildAtm,
  teller: buildTeller,
  vault: buildVault,
  cubicle: buildCubicle,
  meeting: buildMeeting,
  printer: buildPrinter,
  ticket: buildTicket,
  turnstile: buildTurnstile,
  ambulance: buildAmbulance,
  bed: buildBed,
  scanner: buildScanner,
  dental: buildDental,
  lab: buildLab,
  pharmacy: buildPharmacy,
  stretcher: buildStretcher,
  wheelchair: buildWheelchair,
  hotel: buildHotel,
  hotelBed: buildHotelBed,
  barber: buildBarber,
  laundry: buildLaundry,
  cinema: buildCinema,
  gym: buildGym,
  classroom: buildClassroom,
  stage: buildStage,
  carLift: buildCarLift,
  washBay: buildWashBay,
  tire: buildTire,
  evCharger: buildEvCharger,
  parking: buildParking,
  van: buildVan,
  scooter: buildScooter,
  bike: buildBike,
};

function buildFallback(kind: string): THREE.Group {
  const b = new ModelBuilder();
  b.boxBase('archPlinth', 1.1, 0.08, 1.1, 0, 0, 0);
  b.boxBase('archWhite', 0.88, 0.72, 0.88, 0, 0.08, 0);
  b.box('teal', 0.92, 0.12, 0.92, { x: 0, y: 0.78, z: 0 });
  return b.build(kind || 'business');
}

/**
 * Creates a procedural low-poly Three.js 3D business/service model for the requested kind.
 * Coordinate conventions: Y up, base at y = 0, centered in XZ, facade on +Z, vehicles along +X.
 */
export function createBusinessModel(kind: string): THREE.Group {
  const key = kind.trim();
  const builder = (BUSINESS_BUILDERS as Record<string, ((name: string) => THREE.Group) | undefined>)[key];
  if (builder) {
    return builder(key);
  }
  return buildFallback(key);
}
