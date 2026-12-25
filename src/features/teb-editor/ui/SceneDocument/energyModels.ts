import * as THREE from 'three';
import { ModelBuilder, type MaterialKey, type Transform } from './objectsBuilder';

const UP_VEC = new THREE.Vector3(0, 1, 0);
const UNIT_SCALE = new THREE.Vector3(1, 1, 1);

/** Cylinder connecting two 3D points (useful for trusses, struts, pipes, booms). */
function addPipe(
  b: ModelBuilder,
  mat: MaterialKey,
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number,
  radius: number,
  radialSegments = 8,
): void {
  const start = new THREE.Vector3(x1, y1, z1);
  const end = new THREE.Vector3(x2, y2, z2);
  const delta = new THREE.Vector3().subVectors(end, start);
  const length = delta.length();
  if (length < 1e-5) {
    return;
  }
  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(UP_VEC, delta.normalize());
  const geo = new THREE.CylinderGeometry(radius, radius, length, radialSegments);
  geo.applyMatrix4(new THREE.Matrix4().compose(mid, quat, UNIT_SCALE));
  b.addGeometry(mat, geo);
}

/** Hollow cylinder or frustum built via LatheGeometry, centered at y = 0 before transform. */
function addHollowCyl(
  b: ModelBuilder,
  mat: MaterialKey,
  rOuterBot: number,
  rOuterTop: number,
  rInnerBot: number,
  rInnerTop: number,
  height: number,
  segs: number,
  t?: Transform,
): void {
  const half = height * 0.5;
  const pts = [
    new THREE.Vector2(rInnerBot, -half),
    new THREE.Vector2(rOuterBot, -half),
    new THREE.Vector2(rOuterTop, half),
    new THREE.Vector2(rInnerTop, half),
    new THREE.Vector2(rInnerBot, -half),
  ];
  b.addGeometry(mat, new THREE.LatheGeometry(pts, segs), t);
}

/** Torus or partial pipe elbow. */
function addTorus(
  b: ModelBuilder,
  mat: MaterialKey,
  radius: number,
  tube: number,
  radialSegs: number,
  tubularSegs: number,
  arc = Math.PI * 2,
  t?: Transform,
): void {
  b.addGeometry(mat, new THREE.TorusGeometry(radius, tube, radialSegs, tubularSegs, arc), t);
}

/** Valve handwheel oriented perpendicular to axis ('x' | 'y' | 'z'). */
function addHandwheel(b: ModelBuilder, mat: MaterialKey, x: number, y: number, z: number, radius: number, axis: 'x' | 'y' | 'z'): void {
  const tube = Math.max(0.018, radius * 0.14);
  const t: Transform = axis === 'y' ? { x, y, z, rx: Math.PI * 0.5 } : axis === 'x' ? { x, y, z, ry: Math.PI * 0.5 } : { x, y, z };
  addTorus(b, mat, radius, tube, 6, 12, Math.PI * 2, t);
  const spokeLen = radius * 1.9;
  const spokeThick = tube * 1.1;
  if (axis === 'y') {
    b.box(mat, spokeLen, spokeThick, spokeThick, { x, y, z });
    b.box(mat, spokeThick, spokeThick, spokeLen, { x, y, z });
  } else if (axis === 'x') {
    b.box(mat, spokeThick, spokeLen, spokeThick, { x, y, z });
    b.box(mat, spokeThick, spokeThick, spokeLen, { x, y, z });
  } else {
    b.box(mat, spokeLen, spokeThick, spokeThick, { x, y, z });
    b.box(mat, spokeThick, spokeLen, spokeThick, { x, y, z });
  }
}

/** Pipe flange disk aligned along axis ('x' | 'y' | 'z'). */
function addFlange(b: ModelBuilder, mat: MaterialKey, x: number, y: number, z: number, radius: number, thickness: number, axis: 'x' | 'y' | 'z'): void {
  const t: Transform = axis === 'x' ? { x, y, z, rz: Math.PI * 0.5 } : axis === 'z' ? { x, y, z, rx: Math.PI * 0.5 } : { x, y, z };
  b.cylinder(mat, radius, radius, thickness, 12, t);
}

/** Vertical steel ladder facing +Z (default) or +X. */
function addLadder(b: ModelBuilder, mat: MaterialKey, x: number, yBottom: number, yTop: number, z: number, width = 0.24, facing: 'z' | 'x' = 'z'): void {
  const h = yTop - yBottom;
  const cy = (yBottom + yTop) * 0.5;
  const half = width * 0.5;
  const rungs = Math.max(2, Math.floor(h / 0.24));
  if (facing === 'z') {
    b.box(mat, 0.025, h, 0.025, { x: x - half, y: cy, z });
    b.box(mat, 0.025, h, 0.025, { x: x + half, y: cy, z });
    for (let i = 1; i <= rungs; i += 1) {
      const ry = yBottom + (i / (rungs + 1)) * h;
      b.box(mat, width, 0.02, 0.02, { x, y: ry, z });
    }
  } else {
    b.box(mat, 0.025, h, 0.025, { x, y: cy, z: z - half });
    b.box(mat, 0.025, h, 0.025, { x, y: cy, z: z + half });
    for (let i = 1; i <= rungs; i += 1) {
      const ry = yBottom + (i / (rungs + 1)) * h;
      b.box(mat, 0.02, 0.02, width, { x, y: ry, z });
    }
  }
}

/** Horizontal pressure vessel aligned along X with hemispherical heads. */
function addVesselX(
  b: ModelBuilder,
  bodyMat: MaterialKey,
  capMat: MaterialKey,
  cx: number,
  cy: number,
  cz: number,
  cylLen: number,
  radius: number,
  segs = 14,
): void {
  b.cylinder(bodyMat, radius, radius, cylLen, segs, { x: cx, y: cy, z: cz, rz: Math.PI * 0.5 });
  b.sphere(capMat, radius, segs, 10, { x: cx - cylLen * 0.5, y: cy, z: cz });
  b.sphere(capMat, radius, segs, 10, { x: cx + cylLen * 0.5, y: cy, z: cz });
}

/** Rectangular safety railing around (cx, cz) standing on yBase. */
function addRailingRect(b: ModelBuilder, mat: MaterialKey, cx: number, yBase: number, cz: number, w: number, d: number, h = 0.28): void {
  const hw = w * 0.5;
  const hd = d * 0.5;
  for (const sx of [-hw, hw]) {
    for (const sz of [-hd, hd]) {
      b.boxBase(mat, 0.025, h, 0.025, cx + sx, yBase, cz + sz);
    }
  }
  for (const ry of [yBase + h * 0.5, yBase + h]) {
    b.box(mat, w, 0.022, 0.022, { x: cx, y: ry, z: cz + hd });
    b.box(mat, w, 0.022, 0.022, { x: cx, y: ry, z: cz - hd });
    b.box(mat, 0.022, 0.022, d, { x: cx + hw, y: ry, z: cz });
    b.box(mat, 0.022, 0.022, d, { x: cx - hw, y: ry, z: cz });
  }
}

// ============================================================================
// 1. НЕФТЕДОБЫЧА (8)
// ============================================================================

/** 1. pumpjack — Станок-качалка (~2.7 x 1.2 x 2.35) */
function buildPumpjack(b: ModelBuilder): void {
  // Concrete pad and heavy steel skid
  b.boxBase('archPlinth', 2.6, 0.12, 1.16, 0, 0, 0);
  b.boxBase('navyDark', 2.26, 0.14, 0.66, -0.06, 0.12, 0);

  // A-frame Samson post (4 inclined legs + top saddle bearing)
  for (const sz of [-0.26, 0.26]) {
    addPipe(b, 'safetyYellow', -0.45, 0.24, sz, 0.02, 1.56, sz * 0.55, 0.048, 8);
    addPipe(b, 'safetyYellow', 0.42, 0.24, sz, 0.02, 1.56, sz * 0.55, 0.048, 8);
    b.box('safetyYellow', 0.56, 0.05, 0.05, { x: -0.02, y: 0.88, z: sz * 0.78 });
  }
  b.box('darkSteel', 0.28, 0.14, 0.42, { x: 0.02, y: 1.58, z: 0 });

  // Tilted walking beam
  b.box('safetyYellow', 2.1, 0.18, 0.2, { x: -0.02, y: 1.72, z: 0, rz: 0.18 });
  b.box('navyDark', 1.9, 0.05, 0.24, { x: -0.02, y: 1.82, z: 0, rz: 0.18 });

  // Horsehead on +X end of walking beam
  b.extrudeZ(
    'industrialOrange',
    [
      [-0.14, -0.44],
      [0.12, -0.42],
      [0.26, -0.14],
      [0.24, 0.22],
      [0.06, 0.44],
      [-0.14, 0.4],
    ],
    0.26,
    { x: 1.02, y: 1.84, z: 0 },
  );

  // Polished rod, bridle cable, and wellhead stuffing box at +X
  b.cylinder('steel', 0.026, 0.026, 1.62, 8, { x: 1.2, y: 1.06, z: 0 });
  b.cylinder('medicalRed', 0.09, 0.1, 0.24, 10, { x: 1.2, y: 0.24, z: 0 });
  addFlange(b, 'darkSteel', 1.2, 0.36, 0, 0.13, 0.04, 'y');

  // Rear gearbox, electric motor, crank arm, counterweights, and pitman rods (-X)
  b.boxBase('darkSteel', 0.48, 0.48, 0.48, -0.78, 0.26, 0);
  b.cylinder('teal', 0.16, 0.16, 0.38, 10, { x: -0.78, y: 0.44, z: 0.42, rx: Math.PI * 0.5 });
  for (const sz of [-0.34, 0.34]) {
    // Crank arm + heavy counterweight slab
    b.box('navyDark', 0.66, 0.12, 0.07, { x: -0.82, y: 0.56, z: sz, rz: -0.45 });
    b.box('industrialOrange', 0.32, 0.34, 0.1, { x: -1.04, y: 0.44, z: sz, rz: -0.45 });
    // Pitman arm connecting crank to equalizer on walking beam
    addPipe(b, 'steel', -0.64, 0.72, sz, -0.96, 1.54, sz * 0.6, 0.032, 8);
  }
  b.box('darkSteel', 0.14, 0.12, 0.48, { x: -0.96, y: 1.54, z: 0 });
}

/** 2. derrick — Буровая вышка (~1.9 x 1.9 x 3.92) */
function buildDerrick(b: ModelBuilder): void {
  // Substructure foundation and elevated drill floor
  b.boxBase('archPlinth', 1.84, 0.12, 1.84, 0, 0, 0);
  for (const sx of [-0.72, 0.72]) {
    for (const sz of [-0.72, 0.72]) {
      b.boxBase('darkSteel', 0.14, 0.56, 0.14, sx, 0.12, sz);
    }
  }
  b.boxBase('navyDark', 1.72, 0.12, 1.72, 0, 0.68, 0);
  addRailingRect(b, 'safetyYellow', 0, 0.8, 0, 1.66, 1.66, 0.26);

  // Tapered 4-leg lattice derrick tower from y = 0.80 to y = 3.68
  const tiers = [
    { y: 0.8, r: 0.64 },
    { y: 1.52, r: 0.52 },
    { y: 2.24, r: 0.4 },
    { y: 2.96, r: 0.29 },
    { y: 3.68, r: 0.2 },
  ];
  for (let i = 0; i < tiers.length - 1; i += 1) {
    const a = tiers[i];
    const c = tiers[i + 1];
    const legMat: MaterialKey = i >= 3 ? 'medicalRed' : 'archWhite';
    const braceMat: MaterialKey = i >= 3 ? 'medicalRed' : 'steel';
    const corners: ReadonlyArray<readonly [number, number]> = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    for (let k = 0; k < 4; k += 1) {
      const [sx, sz] = corners[k];
      const [nx, nz] = corners[(k + 1) % 4];
      // Corner legs
      addPipe(b, legMat, sx * a.r, a.y, sz * a.r, sx * c.r, c.y, sz * c.r, 0.036, 6);
      // Horizontal girth at top of bay
      addPipe(b, braceMat, sx * c.r, c.y, sz * c.r, nx * c.r, c.y, nz * c.r, 0.022, 6);
      // X-bracing on each face
      addPipe(b, braceMat, sx * a.r, a.y, sz * a.r, nx * c.r, c.y, nz * c.r, 0.018, 6);
      addPipe(b, braceMat, nx * a.r, a.y, nz * a.r, sx * c.r, c.y, sz * c.r, 0.018, 6);
    }
  }

  // Crown block at top
  b.boxBase('industrialOrange', 0.48, 0.16, 0.48, 0, 3.68, 0);
  b.cylinder('darkSteel', 0.11, 0.11, 0.18, 10, { x: 0, y: 3.84, z: 0, rz: Math.PI * 0.5 });

  // Rotary table, drill string, and traveling block
  b.cylinder('industrialOrange', 0.26, 0.28, 0.12, 12, { x: 0, y: 0.86, z: 0 });
  b.cylinder('steel', 0.04, 0.04, 2.8, 8, { x: 0, y: 1.56, z: 0 });
  b.box('safetyYellow', 0.22, 0.34, 0.2, { x: 0, y: 2.52, z: 0 });

  // Access stairs on +Z and side pipe rack
  addLadder(b, 'safetyYellow', 0.6, 0.12, 0.8, 0.88, 0.26, 'z');
  b.boxBase('darkSteel', 0.38, 0.32, 0.56, -0.44, 0.8, 0.44);
}

/** 3. wellhead — Устье скважины / фонтанная арматура (~1.45 x 1.25 x 1.92) */
function buildWellhead(b: ModelBuilder): void {
  // Concrete cellar slab and yellow corner bollards
  b.boxBase('archPlinth', 1.4, 0.12, 1.2, 0, 0, 0);
  for (const bx of [-0.58, 0.58]) {
    for (const bz of [-0.48, 0.48]) {
      b.bollard(bx, 0.12, bz, 0.42, 0.04);
    }
  }

  // Casing head spool and flanges
  b.cylinder('darkSteel', 0.22, 0.26, 0.26, 12, { x: 0, y: 0.25, z: 0 });
  addFlange(b, 'navyDark', 0, 0.39, 0, 0.27, 0.05, 'y');

  // Vertical Christmas tree master valves & cross
  b.cylinder('deepBlue', 0.12, 0.12, 1.18, 12, { x: 0, y: 1.0, z: 0 });
  for (const fy of [0.58, 0.86, 1.22, 1.52]) {
    addFlange(b, 'navyDark', 0, fy, 0, 0.18, 0.045, 'y');
  }
  // Valve bodies along stem
  b.box('deepBlue', 0.24, 0.2, 0.26, { x: 0, y: 0.72, z: 0 });
  b.box('deepBlue', 0.24, 0.22, 0.26, { x: 0, y: 1.04, z: 0 });

  // Left and right wing arms along X
  b.cylinder('deepBlue', 0.085, 0.085, 1.16, 10, { x: 0, y: 1.04, z: 0, rz: Math.PI * 0.5 });
  for (const sx of [-0.42, 0.42]) {
    addFlange(b, 'navyDark', sx * 0.65, 1.04, 0, 0.14, 0.04, 'x');
    b.box('deepBlue', 0.18, 0.2, 0.2, { x: sx, y: 1.04, z: 0 });
    addFlange(b, 'navyDark', sx * 1.35, 1.04, 0, 0.13, 0.04, 'x');
    // Choke elbow going down to flowline
    b.cylinder('steel', 0.055, 0.055, 0.56, 8, { x: sx * 1.4, y: 0.76, z: 0 });
    b.boxBase('darkSteel', 0.16, 0.16, 0.16, sx * 1.4, 0.36, 0);
  }

  // Prominent red/yellow handwheels facing +Z and -X/+X
  b.cylinder('steel', 0.025, 0.025, 0.24, 8, { x: 0, y: 0.72, z: 0.2, rx: Math.PI * 0.5 });
  addHandwheel(b, 'medicalRed', 0, 0.72, 0.32, 0.14, 'z');
  b.cylinder('steel', 0.025, 0.025, 0.24, 8, { x: 0, y: 1.38, z: 0.2, rx: Math.PI * 0.5 });
  addHandwheel(b, 'medicalRed', 0, 1.38, 0.32, 0.13, 'z');
  b.cylinder('steel', 0.022, 0.022, 0.22, 8, { x: -0.42, y: 1.04, z: 0.18, rx: Math.PI * 0.5 });
  addHandwheel(b, 'safetyYellow', -0.42, 1.04, 0.29, 0.12, 'z');
  b.cylinder('steel', 0.022, 0.022, 0.22, 8, { x: 0.42, y: 1.04, z: 0.18, rx: Math.PI * 0.5 });
  addHandwheel(b, 'safetyYellow', 0.42, 1.04, 0.29, 0.12, 'z');

  // Top tree cap & pressure gauge
  b.cylinder('steel', 0.06, 0.08, 0.18, 10, { x: 0, y: 1.64, z: 0 });
  b.cylinder('archWhite', 0.09, 0.09, 0.05, 12, { x: 0, y: 1.82, z: 0.02, rx: Math.PI * 0.5 });
  b.cylinder('tealLight', 0.065, 0.065, 0.055, 10, { x: 0, y: 1.82, z: 0.025, rx: Math.PI * 0.5 });
}

/** 4. oilPump — Насосная станция (~2.25 x 1.3 x 1.45) */
function buildOilPump(b: ModelBuilder): void {
  // Heavy steel skid base
  b.boxBase('navyDark', 2.2, 0.16, 1.24, 0, 0, 0);
  b.boxBase('archPlinth', 2.04, 0.04, 1.08, 0, 0.16, 0);

  // Finned electric drive motor (-X)
  b.boxBase('darkSteel', 0.68, 0.14, 0.52, -0.56, 0.2, -0.06);
  b.cylinder('deepBlue', 0.28, 0.28, 0.72, 14, { x: -0.56, y: 0.6, z: -0.06, rz: Math.PI * 0.5 });
  for (let i = -3; i <= 3; i += 1) {
    b.cylinder('navyDark', 0.3, 0.3, 0.03, 14, { x: -0.56 + i * 0.09, y: 0.6, z: -0.06, rz: Math.PI * 0.5 });
  }
  b.boxBase('deepBlue', 0.2, 0.18, 0.22, -0.56, 0.86, -0.06);

  // Yellow coupling guard & drive shaft
  b.cylinder('safetyYellow', 0.14, 0.14, 0.3, 10, { x: -0.04, y: 0.6, z: -0.06, rz: Math.PI * 0.5 });

  // Centrifugal pump volute casing (+X)
  b.boxBase('darkSteel', 0.38, 0.18, 0.44, 0.36, 0.2, -0.06);
  b.cylinder('teal', 0.32, 0.32, 0.24, 14, { x: 0.36, y: 0.64, z: -0.06, rz: Math.PI * 0.5 });
  b.cylinder('teal', 0.16, 0.22, 0.28, 12, { x: 0.62, y: 0.64, z: -0.06, rz: Math.PI * 0.5 });
  // Suction intake flange (+X) & vertical discharge pipe
  addFlange(b, 'steel', 0.78, 0.64, -0.06, 0.2, 0.05, 'x');
  b.cylinder('steel', 0.1, 0.1, 0.46, 10, { x: 0.36, y: 1.06, z: -0.06 });
  addFlange(b, 'darkSteel', 0.36, 1.3, -0.06, 0.17, 0.05, 'y');
  // Discharge header elbow towards -Z
  b.cylinder('steel', 0.085, 0.085, 0.34, 10, { x: 0.36, y: 1.18, z: -0.24, rx: Math.PI * 0.5 });
  addHandwheel(b, 'medicalRed', 0.56, 1.04, -0.06, 0.11, 'x');

  // Control cabinet on front-right (+Z)
  b.boxBase('darkSteel', 0.08, 0.62, 0.08, 0.78, 0.2, 0.36);
  b.boxBase('archWhite', 0.42, 0.56, 0.22, 0.78, 0.72, 0.38);
  b.box('tealLight', 0.24, 0.16, 0.03, { x: 0.78, y: 1.08, z: 0.49 });
  b.cylinder('medicalRed', 0.035, 0.035, 0.04, 8, { x: 0.88, y: 0.86, z: 0.5, rx: Math.PI * 0.5 });
}

/** 5. separator — Сепаратор (~2.7 x 1.25 x 1.78) */
function buildSeparator(b: ModelBuilder): void {
  // Two concrete saddle supports
  for (const sx of [-0.74, 0.74]) {
    b.boxBase('archPlinth', 0.26, 0.56, 0.94, sx, 0, 0);
    b.boxBase('darkSteel', 0.22, 0.1, 0.96, sx, 0.56, 0);
  }

  // Main horizontal pressure vessel
  addVesselX(b, 'archLight', 'archWhite', 0, 1.02, 0, 1.72, 0.44, 16);
  for (const rx of [-0.54, 0, 0.54]) {
    b.cylinder('deepBlue', 0.455, 0.455, 0.08, 16, { x: rx, y: 1.02, z: 0, rz: Math.PI * 0.5 });
  }

  // Water boot underneath (-X side)
  b.cylinder('archLight', 0.18, 0.18, 0.44, 12, { x: -0.34, y: 0.46, z: 0 });
  b.sphere('archWhite', 0.18, 10, 8, { x: -0.34, y: 0.24, z: 0 });
  b.cylinder('steel', 0.05, 0.05, 0.36, 8, { x: -0.14, y: 0.3, z: 0.18, rz: Math.PI * 0.5 });

  // Top inlet nozzle, gas outlet, and safety relief valve
  b.cylinder('steel', 0.09, 0.09, 0.26, 10, { x: -0.58, y: 1.54, z: 0 });
  addFlange(b, 'darkSteel', -0.58, 1.67, 0, 0.15, 0.04, 'y');
  b.cylinder('steel', 0.08, 0.08, 0.3, 10, { x: 0.58, y: 1.56, z: 0 });
  addFlange(b, 'darkSteel', 0.58, 1.71, 0, 0.14, 0.04, 'y');
  b.cylinder('industrialOrange', 0.055, 0.065, 0.24, 8, { x: 0.08, y: 1.56, z: 0 });

  // Front (+Z) sight glass level gauge & pressure transmitter
  b.cylinder('darkSteel', 0.032, 0.032, 0.54, 8, { x: 0.22, y: 1.02, z: 0.49 });
  b.box('tealLight', 0.04, 0.38, 0.03, { x: 0.22, y: 1.02, z: 0.52 });
  b.box('darkSteel', 0.04, 0.04, 0.14, { x: 0.22, y: 1.24, z: 0.44 });
  b.box('darkSteel', 0.04, 0.04, 0.14, { x: 0.22, y: 0.8, z: 0.44 });

  // Maintenance catwalk & ladder on +Z
  b.boxBase('darkSteel', 0.96, 0.05, 0.34, 0, 1.46, 0.42);
  addRailingRect(b, 'safetyYellow', 0, 1.51, 0.42, 0.92, 0.3, 0.24);
  addLadder(b, 'safetyYellow', -0.44, 0, 1.48, 0.58, 0.22, 'z');
}

/** 6. pipeline — Трубопровод (~3.2 x 1.15 x 1.22, along X) */
function buildPipeline(b: ModelBuilder): void {
  // 3 concrete pipe sleepers with steel clamps
  for (const sx of [-1.22, 0, 1.22]) {
    b.boxBase('archPlinth', 0.24, 0.32, 1.06, sx, 0, 0);
    b.boxBase('darkSteel', 0.18, 0.06, 0.94, sx, 0.32, 0);
  }

  // Primary large trunk pipeline (+Z side, industrialOrange)
  b.cylinder('industrialOrange', 0.22, 0.22, 3.16, 14, { x: 0, y: 0.6, z: 0.22, rz: Math.PI * 0.5 });
  for (const fx of [-1.54, -0.62, 0.62, 1.54]) {
    addFlange(b, 'darkSteel', fx, 0.6, 0.22, 0.28, 0.06, 'x');
  }

  // Secondary parallel pipeline (-Z side, teal)
  b.cylinder('teal', 0.15, 0.15, 3.16, 12, { x: 0, y: 0.53, z: -0.26, rz: Math.PI * 0.5 });
  for (const fx of [-1.54, 0, 1.54]) {
    addFlange(b, 'steel', fx, 0.53, -0.26, 0.2, 0.05, 'x');
  }

  // Overhead U-loop expansion / crossover bridge in the center
  b.cylinder('steel', 0.075, 0.075, 0.46, 10, { x: -0.34, y: 0.88, z: 0.22 });
  b.cylinder('steel', 0.075, 0.075, 0.46, 10, { x: 0.34, y: 0.88, z: 0.22 });
  b.cylinder('steel', 0.075, 0.075, 0.76, 10, { x: 0, y: 1.1, z: 0.22, rz: Math.PI * 0.5 });
  addHandwheel(b, 'medicalRed', 0, 1.22, 0.22, 0.11, 'y');

  // Instrumentation marker post on +Z
  b.boxBase('safetyYellow', 0.07, 0.94, 0.07, 0.86, 0, 0.52);
  b.box('navyDark', 0.22, 0.16, 0.04, { x: 0.86, y: 0.88, z: 0.55 });
  b.box('tealLight', 0.14, 0.08, 0.02, { x: 0.86, y: 0.88, z: 0.57 });
}

/** 7. valve — Задвижка (~1.55 x 1.05 x 1.58) */
function buildValve(b: ModelBuilder): void {
  // Concrete plinth & support cradle
  b.boxBase('archPlinth', 1.36, 0.12, 0.96, 0, 0, 0);
  b.boxBase('darkSteel', 0.44, 0.22, 0.56, 0, 0.12, 0);

  // Horizontal pipe spool along X with bolted end flanges
  b.cylinder('steel', 0.21, 0.21, 1.44, 14, { x: 0, y: 0.56, z: 0, rz: Math.PI * 0.5 });
  addFlange(b, 'darkSteel', -0.7, 0.56, 0, 0.31, 0.08, 'x');
  addFlange(b, 'darkSteel', 0.7, 0.56, 0, 0.31, 0.08, 'x');

  // Heavy cast gate valve body & bonnet
  b.box('deepBlue', 0.42, 0.56, 0.54, { x: 0, y: 0.58, z: 0 });
  addFlange(b, 'navyDark', 0, 0.88, 0, 0.28, 0.06, 'y');
  b.cylinder('deepBlue', 0.17, 0.22, 0.26, 12, { x: 0, y: 1.04, z: 0 });

  // Yoke arms & rising threaded steel stem
  for (const sx of [-0.14, 0.14]) {
    b.box('navyDark', 0.05, 0.36, 0.07, { x: sx, y: 1.24, z: 0 });
  }
  b.box('navyDark', 0.34, 0.07, 0.1, { x: 0, y: 1.42, z: 0 });
  b.cylinder('steel', 0.036, 0.036, 0.46, 10, { x: 0, y: 1.34, z: 0 });

  // Large iconic red handwheel on top
  addHandwheel(b, 'medicalRed', 0, 1.49, 0, 0.29, 'y');

  // Side bypass line & pressure gauge on +Z
  addPipe(b, 'steel', -0.44, 0.56, 0.26, 0.44, 0.56, 0.26, 0.04, 8);
  addPipe(b, 'steel', -0.44, 0.56, 0.18, -0.44, 0.56, 0.26, 0.04, 8);
  addPipe(b, 'steel', 0.44, 0.56, 0.18, 0.44, 0.56, 0.26, 0.04, 8);
  addHandwheel(b, 'safetyYellow', 0, 0.56, 0.38, 0.09, 'z');
}

/** 8. flare — Факельная установка (~1.75 x 1.6 x 3.92) */
function buildFlare(b: ModelBuilder): void {
  // Base pad & knockout drum (-X)
  b.boxBase('archPlinth', 1.66, 0.12, 1.48, 0, 0, 0);
  b.boxBase('darkSteel', 0.14, 0.22, 0.42, -0.58, 0.12, 0);
  b.boxBase('darkSteel', 0.14, 0.22, 0.42, -0.18, 0.12, 0);
  addVesselX(b, 'archLight', 'archWhite', -0.38, 0.52, 0, 0.56, 0.2, 12);

  // Feed pipe from knockout drum to flare stack
  addPipe(b, 'steel', -0.02, 0.56, 0, 0.34, 0.56, 0, 0.065, 8);

  // Tall vertical flare stack at x = 0.34 with aviation red/white bands
  const stackX = 0.34;
  b.cylinder('darkSteel', 0.12, 0.15, 0.9, 12, { x: stackX, y: 0.57, z: 0 });
  b.cylinder('archWhite', 0.1, 0.12, 0.72, 12, { x: stackX, y: 1.38, z: 0 });
  b.cylinder('medicalRed', 0.09, 0.1, 0.68, 12, { x: stackX, y: 2.08, z: 0 });
  b.cylinder('archWhite', 0.085, 0.09, 0.64, 12, { x: stackX, y: 2.74, z: 0 });
  b.cylinder('darkSteel', 0.11, 0.09, 0.32, 12, { x: stackX, y: 3.22, z: 0 });

  // 3-leg lattice support frame around lower/mid stack
  const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
  const rBot = 0.44;
  const rTop = 0.22;
  for (let i = 0; i < 3; i += 1) {
    const a1 = angles[i];
    const a2 = angles[(i + 1) % 3];
    const x1b = stackX + Math.cos(a1) * rBot;
    const z1b = Math.sin(a1) * rBot;
    const x1t = stackX + Math.cos(a1) * rTop;
    const z1t = Math.sin(a1) * rTop;
    const x2b = stackX + Math.cos(a2) * rBot;
    const z2b = Math.sin(a2) * rBot;
    const x2t = stackX + Math.cos(a2) * rTop;
    const z2t = Math.sin(a2) * rTop;
    addPipe(b, 'steel', x1b, 0.12, z1b, x1t, 2.72, z1t, 0.024, 6);
    addPipe(b, 'steel', x1t, 2.72, z1t, x2t, 2.72, z2t, 0.018, 6);
    addPipe(b, 'steel', (x1b + x1t) * 0.5, 1.42, (z1b + z1t) * 0.5, (x2b + x2t) * 0.5, 1.42, (z2b + z2t) * 0.5, 0.018, 6);
    addPipe(b, 'steel', x1b, 0.12, z1b, (x2b + x2t) * 0.5, 1.42, (z2b + z2t) * 0.5, 0.014, 6);
  }

  // Stylized multi-layer flame at the flare tip
  b.cone('industrialOrange', 0.18, 0.54, 10, { x: stackX, y: 3.64, z: 0 });
  b.cone('headlight', 0.11, 0.38, 10, { x: stackX, y: 3.58, z: 0.02 });
  b.sphere('headlight', 0.11, 8, 8, { x: stackX, y: 3.44, z: 0 });
}

// ============================================================================
// 2. НПЗ И НЕФТЕБАЗА (8)
// ============================================================================

/** 9. distiller — Ректификационная колонна (~1.85 x 1.65 x 3.94) */
function buildDistiller(b: ModelBuilder): void {
  // Concrete pedestal & conical steel skirt
  b.boxBase('archPlinth', 1.68, 0.16, 1.54, 0, 0, 0);
  b.cylinder('darkSteel', 0.42, 0.48, 0.46, 16, { x: -0.1, y: 0.39, z: 0 });

  // Stepped distillation column (lower wide section -> transition -> upper narrow section)
  b.cylinder('steel', 0.42, 0.42, 1.48, 16, { x: -0.1, y: 1.36, z: 0 });
  b.cylinder('archLight', 0.31, 0.42, 0.28, 16, { x: -0.1, y: 2.24, z: 0 });
  b.cylinder('steel', 0.31, 0.31, 1.24, 16, { x: -0.1, y: 3.0, z: 0 });
  b.sphere('archLight', 0.31, 14, 10, { x: -0.1, y: 3.62, z: 0 });

  // 3 service platforms with yellow handrails
  const platSpecs = [
    { y: 1.26, r: 0.62 },
    { y: 2.22, r: 0.58 },
    { y: 3.24, r: 0.5 },
  ];
  for (const p of platSpecs) {
    b.cylinder('darkSteel', p.r, p.r, 0.05, 14, { x: -0.1, y: p.y, z: 0 });
    addTorus(b, 'safetyYellow', p.r - 0.02, 0.018, 6, 16, Math.PI * 2, {
      x: -0.1,
      y: p.y + 0.24,
      z: 0,
      rx: Math.PI * 0.5,
    });
  }

  // Vertical ladder on +Z
  addLadder(b, 'safetyYellow', -0.1, 0.16, 3.3, 0.58, 0.22, 'z');

  // Overhead vapor line going down +X side into side condenser drum
  addPipe(b, 'deepBlue', -0.1, 3.88, 0, 0.52, 3.88, 0, 0.065, 8);
  addPipe(b, 'deepBlue', 0.52, 3.88, 0, 0.52, 0.92, 0, 0.065, 8);
  b.cylinder('teal', 0.18, 0.18, 0.88, 12, { x: 0.52, y: 0.58, z: 0.16, rx: Math.PI * 0.5 });
  b.boxBase('darkSteel', 0.14, 0.42, 0.68, 0.52, 0.16, 0.16);
}

/** 10. heater — Трубчатая печь (~2.2 x 1.65 x 3.68) */
function buildHeater(b: ModelBuilder): void {
  // Steel leg frame & burner floor
  b.boxBase('archPlinth', 2.08, 0.12, 1.56, 0, 0, 0);
  for (const sx of [-0.78, 0.78]) {
    for (const sz of [-0.52, 0.52]) {
      b.boxBase('darkSteel', 0.14, 0.44, 0.14, sx, 0.12, sz);
    }
  }

  // Main radiant firebox chamber with structural ribs
  b.boxBase('archLight', 1.84, 1.24, 1.24, 0, 0.56, 0);
  for (const rx of [-0.92, -0.32, 0.32, 0.92]) {
    b.boxBase('darkSteel', 0.08, 1.28, 1.3, rx, 0.54, 0);
  }
  // Burner ports on +Z facade with orange glow indicators
  for (const bx of [-0.58, 0, 0.58]) {
    b.box('navyDark', 0.28, 0.24, 0.08, { x: bx, y: 0.84, z: 0.64 });
    b.box('industrialOrange', 0.16, 0.12, 0.04, { x: bx, y: 0.84, z: 0.68 });
  }

  // Tapered convection hood & tall chimney stack
  b.cylinder('archTrim', 0.38, 0.72, 0.56, 4, { x: 0, y: 2.08, z: 0, ry: Math.PI * 0.25 });
  b.cylinder('navyDark', 0.24, 0.28, 1.32, 12, { x: 0, y: 3.0, z: 0 });
  b.cylinder('medicalRed', 0.25, 0.25, 0.22, 12, { x: 0, y: 3.42, z: 0 });

  // External process coil headers on +Z upper face & fuel gas manifold
  for (const py of [1.18, 1.38, 1.58]) {
    b.cylinder('steel', 0.055, 0.055, 1.66, 8, { x: 0, y: py, z: 0.69, rz: Math.PI * 0.5 });
  }
  b.cylinder('safetyYellow', 0.05, 0.05, 1.56, 8, { x: 0, y: 0.42, z: 0.64, rz: Math.PI * 0.5 });

  // Upper inspection platform & ladder
  b.boxBase('darkSteel', 1.94, 0.05, 0.34, 0, 1.8, 0.72);
  addRailingRect(b, 'safetyYellow', 0, 1.85, 0.72, 1.9, 0.3, 0.24);
  addLadder(b, 'safetyYellow', 0.86, 0.12, 1.84, 0.88, 0.22, 'z');
}

/** 11. exchanger — Теплообменник (~2.45 x 1.15 x 1.48) */
function buildExchanger(b: ModelBuilder): void {
  // Base pads and two saddle legs
  b.boxBase('archPlinth', 2.34, 0.1, 1.04, 0, 0, 0);
  for (const sx of [-0.66, 0.66]) {
    b.boxBase('darkSteel', 0.2, 0.46, 0.76, sx, 0.1, 0);
  }

  // Main cylindrical shell along X
  b.cylinder('teal', 0.38, 0.38, 1.56, 16, { x: 0, y: 0.82, z: 0, rz: Math.PI * 0.5 });

  // Heavy bolted channel headers & flanges at both ends
  for (const sx of [-0.8, 0.8]) {
    addFlange(b, 'navyDark', sx, 0.82, 0, 0.46, 0.08, 'x');
    b.cylinder('navyDark', 0.4, 0.4, 0.3, 16, { x: sx * 1.19, y: 0.82, z: 0, rz: Math.PI * 0.5 });
    b.sphere('darkSteel', 0.38, 12, 10, { x: sx * 1.32, y: 0.82, z: 0 });
  }

  // 4 flanged process nozzles (shell side & tube side)
  for (const nx of [-0.52, 0.52]) {
    b.cylinder('steel', 0.095, 0.095, 0.32, 10, { x: nx, y: 1.3, z: 0 });
    addFlange(b, 'darkSteel', nx, 1.45, 0, 0.16, 0.045, 'y');
  }
  b.cylinder('industrialOrange', 0.08, 0.08, 0.28, 10, { x: -0.96, y: 1.28, z: 0 });
  addFlange(b, 'darkSteel', -0.96, 1.42, 0, 0.14, 0.04, 'y');
  b.cylinder('industrialOrange', 0.08, 0.08, 0.26, 10, { x: 0.96, y: 0.34, z: 0.14 });

  // External cooling rib bands & front pressure gauge
  for (const rx of [-0.26, 0, 0.26]) {
    b.cylinder('steel', 0.4, 0.4, 0.04, 16, { x: rx, y: 0.82, z: 0, rz: Math.PI * 0.5 });
  }
  b.cylinder('archWhite', 0.08, 0.08, 0.04, 10, { x: 0, y: 1.02, z: 0.42, rx: Math.PI * 0.5 });
  b.cylinder('tealLight', 0.055, 0.055, 0.045, 10, { x: 0, y: 1.02, z: 0.425, rx: Math.PI * 0.5 });
}

/** 12. oilTank — Резервуар нефти (~2.45 x 2.45 x 2.18) */
function buildOilTank(b: ModelBuilder): void {
  // Circular concrete ring foundation
  b.cylinder('archPlinth', 1.18, 1.22, 0.14, 20, { x: 0, y: 0.07, z: 0 });

  // Large vertical cylindrical tank body (RVS)
  b.cylinder('archWhite', 1.08, 1.08, 1.56, 20, { x: 0, y: 0.92, z: 0 });
  // Deep-blue corporate band & top stiffening wind girder
  b.cylinder('deepBlue', 1.095, 1.095, 0.22, 20, { x: 0, y: 1.38, z: 0 });
  b.cylinder('archTrim', 1.11, 1.11, 0.05, 20, { x: 0, y: 1.68, z: 0 });

  // Shallow conical roof + central breather vent & safety railing ring
  b.cone('archLight', 1.1, 0.3, 20, { x: 0, y: 1.85, z: 0 });
  b.cylinder('darkSteel', 0.1, 0.12, 0.18, 10, { x: 0, y: 2.06, z: 0 });
  addTorus(b, 'safetyYellow', 1.02, 0.02, 6, 20, Math.PI * 2, {
    x: 0,
    y: 1.9,
    z: 0,
    rx: Math.PI * 0.5,
  });

  // External stair/ladder on +X/+Z and foam pipe
  addLadder(b, 'safetyYellow', 0.72, 0.14, 1.78, 0.86, 0.24, 'z');
  addPipe(b, 'medicalRed', -0.78, 0.14, 0.82, -0.78, 1.72, 0.82, 0.036, 8);

  // Front intake/discharge manifold with valve at base (+Z)
  b.cylinder('steel', 0.09, 0.09, 0.38, 10, { x: 0, y: 0.34, z: 1.12, rx: Math.PI * 0.5 });
  addFlange(b, 'darkSteel', 0, 0.34, 1.24, 0.14, 0.04, 'z');
  addHandwheel(b, 'medicalRed', 0, 0.52, 1.18, 0.11, 'y');
}

/** 13. gasSphere — Газгольдер (~2.3 x 2.3 x 2.78) */
function buildGasSphere(b: ModelBuilder): void {
  // Base concrete ring pads
  b.cylinder('archPlinth', 1.06, 1.1, 0.1, 16, { x: 0, y: 0.05, z: 0 });

  // Large spherical LPG tank centered at y = 1.54
  const cy = 1.54;
  const r = 0.94;
  b.sphere('archWhite', r, 20, 14, { x: 0, y: cy, z: 0 });
  // Equatorial teal accent band
  addTorus(b, 'teal', r + 0.01, 0.045, 8, 24, Math.PI * 2, { x: 0, y: cy, z: 0, rx: Math.PI * 0.5 });

  // 8 tubular support legs with cross-bracing
  const legCount = 8;
  for (let i = 0; i < legCount; i += 1) {
    const a = (i / legCount) * Math.PI * 2;
    const na = ((i + 1) / legCount) * Math.PI * 2;
    const xTop = Math.cos(a) * (r * 0.96);
    const zTop = Math.sin(a) * (r * 0.96);
    const xBot = Math.cos(a) * 0.96;
    const zBot = Math.sin(a) * 0.96;
    addPipe(b, 'darkSteel', xBot, 0.1, zBot, xTop, cy, zTop, 0.055, 8);
    // Horizontal ring brace at mid-leg height
    const nxBot = Math.cos(na) * 0.96;
    const nzBot = Math.sin(na) * 0.96;
    addPipe(b, 'steel', xBot, 0.72, zBot, nxBot, 0.72, nzBot, 0.024, 6);
  }

  // Top service platform, handrail, and pressure relief valves
  b.cylinder('darkSteel', 0.42, 0.42, 0.05, 12, { x: 0, y: cy + r + 0.04, z: 0 });
  addTorus(b, 'safetyYellow', 0.4, 0.018, 6, 14, Math.PI * 2, {
    x: 0,
    y: cy + r + 0.24,
    z: 0,
    rx: Math.PI * 0.5,
  });
  b.cylinder('industrialOrange', 0.05, 0.05, 0.24, 8, { x: -0.1, y: cy + r + 0.16, z: 0 });
  b.cylinder('industrialOrange', 0.05, 0.05, 0.24, 8, { x: 0.1, y: cy + r + 0.16, z: 0 });

  // Bottom discharge pipe & front curved ladder support
  b.cylinder('steel', 0.08, 0.08, 0.56, 10, { x: 0, y: 0.36, z: 0 });
  b.cylinder('steel', 0.08, 0.08, 0.88, 10, { x: 0, y: 0.28, z: 0.42, rx: Math.PI * 0.5 });
  addHandwheel(b, 'medicalRed', 0, 0.44, 0.76, 0.1, 'y');
  addLadder(b, 'safetyYellow', 0.54, 0.1, 2.5, 0.84, 0.2, 'z');
}

/** 14. loadingArm — Наливная эстакада (~2.65 x 1.55 x 2.56) */
function buildLoadingArm(b: ModelBuilder): void {
  // Concrete island & elevated operator platform
  b.boxBase('archPlinth', 2.56, 0.14, 1.06, 0, 0, -0.18);
  for (const sx of [-1.06, 0, 1.06]) {
    b.boxBase('darkSteel', 0.12, 2.24, 0.12, sx, 0.14, -0.46);
    b.boxBase('darkSteel', 0.1, 1.12, 0.1, sx, 0.14, 0.22);
  }
  b.boxBase('archLight', 2.34, 0.08, 0.84, 0, 1.24, -0.12);
  addRailingRect(b, 'safetyYellow', 0, 1.32, -0.12, 2.3, 0.78, 0.28);

  // Overhead canopy roof
  b.boxBase('deepBlue', 2.6, 0.14, 1.22, 0, 2.36, -0.1);
  b.box('safetyYellow', 2.62, 0.05, 0.04, { x: 0, y: 2.42, z: 0.52 });
  for (const lx of [-0.7, 0.7]) {
    b.box('headlight', 0.32, 0.04, 0.08, { x: lx, y: 2.34, z: 0.18 });
  }

  // Two articulated loading arms reaching out toward +Z
  for (const ax of [-0.58, 0.58]) {
    // Riser pipe & swivel joint
    b.cylinder('steel', 0.075, 0.075, 1.48, 10, { x: ax, y: 0.88, z: -0.26 });
    b.sphere('industrialOrange', 0.11, 10, 8, { x: ax, y: 1.62, z: -0.26 });
    // Primary boom reaching forward (+Z) and upward
    addPipe(b, 'industrialOrange', ax, 1.62, -0.26, ax, 1.92, 0.42, 0.055, 8);
    // Counterweight arm extending backward (-Z)
    addPipe(b, 'darkSteel', ax, 1.62, -0.26, ax, 1.5, -0.62, 0.032, 8);
    b.cylinder('navyDark', 0.09, 0.09, 0.14, 10, { x: ax, y: 1.48, z: -0.66, rz: Math.PI * 0.5 });
    // Drop pipe dipping down into tanker hatch on +Z
    b.sphere('steel', 0.08, 8, 8, { x: ax, y: 1.92, z: 0.42 });
    addPipe(b, 'steel', ax, 1.92, 0.42, ax, 1.18, 0.58, 0.045, 8);
    b.cone('safetyYellow', 0.1, 0.12, 10, { x: ax, y: 1.14, z: 0.59 });
  }

  // Ground feed manifold & end access ladder
  b.cylinder('teal', 0.09, 0.09, 2.36, 10, { x: 0, y: 0.34, z: -0.26, rz: Math.PI * 0.5 });
  addLadder(b, 'safetyYellow', -1.24, 0.14, 1.28, -0.12, 0.24, 'x');
}

/** 15. tanker — Автоцистерна (~3.15 x 1.26 x 1.56, vehicle along +X) */
function buildTanker(b: ModelBuilder): void {
  // 6 wheels (front steer + rear tandem axles)
  for (const wx of [0.98, -0.48, -0.98]) {
    b.wheelZ(wx, 0.5, 0.24, 0.15);
    b.wheelZ(wx, -0.5, 0.24, 0.15);
  }

  // Main chassis frame & side safety rails
  b.boxBase('darkSteel', 2.86, 0.14, 0.82, -0.02, 0.26, 0);
  b.boxBase('safetyYellow', 1.18, 0.08, 1.06, 0.22, 0.28, 0);

  // Cab-over-engine front cab (+X)
  b.boxBase('industrialOrange', 0.82, 1.02, 1.08, 1.06, 0.4, 0);
  b.box('darkGlass', 0.05, 0.4, 0.94, { x: 1.47, y: 1.1, z: 0 });
  b.box('darkGlass', 0.42, 0.36, 1.1, { x: 1.14, y: 1.1, z: 0 });
  // Grille, bumper, headlights & roof beacon
  b.box('darkSteel', 0.1, 0.16, 1.14, { x: 1.48, y: 0.4, z: 0 });
  b.box('navyDark', 0.04, 0.24, 0.68, { x: 1.48, y: 0.68, z: 0 });
  b.box('headlight', 0.05, 0.1, 0.15, { x: 1.49, y: 0.52, z: 0.38 });
  b.box('headlight', 0.05, 0.1, 0.15, { x: 1.49, y: 0.52, z: -0.38 });
  b.cylinder('safetyYellow', 0.055, 0.06, 0.09, 8, { x: 1.18, y: 1.46, z: 0 });

  // Cylindrical fuel tank (-X) with hemispherical ends & red hazard stripe
  addVesselX(b, 'steel', 'archLight', -0.44, 0.92, 0, 1.66, 0.48, 16);
  b.cylinder('medicalRed', 0.49, 0.49, 0.26, 16, { x: -0.44, y: 0.92, z: 0, rz: Math.PI * 0.5 });

  // Top walkway & 3 fill hatches
  b.boxBase('darkSteel', 1.5, 0.05, 0.34, -0.44, 1.4, 0);
  for (const hx of [-0.96, -0.44, 0.08]) {
    b.cylinder('navyDark', 0.1, 0.1, 0.09, 10, { x: hx, y: 1.46, z: 0 });
  }
  // Rear bumper & taillights
  b.box('medicalRed', 0.05, 0.09, 0.16, { x: -1.46, y: 0.38, z: 0.38 });
  b.box('medicalRed', 0.05, 0.09, 0.16, { x: -1.46, y: 0.38, z: -0.38 });
}

/** 16. tankCar — Вагон-цистерна (~3.45 x 1.24 x 1.78, along X) */
function buildTankCar(b: ModelBuilder): void {
  // Short railway track segment on y = 0 (wooden sleepers + steel rails)
  for (let i = -5; i <= 5; i += 1) {
    b.boxBase('wood', 0.12, 0.06, 1.06, i * 0.31, 0, 0);
  }
  for (const rz of [-0.36, 0.36]) {
    b.boxBase('steel', 3.44, 0.06, 0.05, 0, 0.06, rz);
  }

  // Two 2-axle rail bogies & steel wheels resting on rail top (y = 0.12)
  for (const bx of [-0.98, 0.98]) {
    b.boxBase('darkSteel', 0.72, 0.14, 0.88, bx, 0.24, 0);
    for (const dx of [-0.24, 0.24]) {
      for (const wz of [-0.36, 0.36]) {
        b.cylinder('darkSteel', 0.16, 0.16, 0.07, 12, { x: bx + dx, y: 0.28, z: wz, rx: Math.PI * 0.5 });
        b.cylinder('steel', 0.08, 0.08, 0.09, 8, { x: bx + dx, y: 0.28, z: wz, rx: Math.PI * 0.5 });
      }
    }
  }

  // Underframe center sill, end platforms, and couplers
  b.boxBase('navyDark', 3.1, 0.14, 0.88, 0, 0.42, 0);
  for (const ex of [-1.62, 1.62]) {
    b.box('darkSteel', 0.18, 0.12, 0.16, { x: ex, y: 0.48, z: 0 });
  }
  addRailingRect(b, 'safetyYellow', 1.44, 0.56, 0, 0.22, 0.84, 0.32);

  // Large horizontal rail tank boiler
  addVesselX(b, 'navyDark', 'darkSteel', 0, 1.04, 0, 2.08, 0.5, 16);
  // Wide yellow stripe & saddle bands
  b.cylinder('safetyYellow', 0.51, 0.51, 0.18, 16, { x: 0, y: 1.04, z: 0, rz: Math.PI * 0.5 });
  for (const sx of [-0.94, 0.94]) {
    b.boxBase('darkSteel', 0.22, 0.22, 0.86, sx, 0.56, 0);
  }

  // Top manway dome, pressure relief & side ladder (+Z)
  b.cylinder('archLight', 0.22, 0.24, 0.24, 12, { x: 0, y: 1.6, z: 0 });
  b.cylinder('industrialOrange', 0.18, 0.18, 0.06, 12, { x: 0, y: 1.74, z: 0 });
  addLadder(b, 'safetyYellow', 0, 0.56, 1.56, 0.54, 0.22, 'z');
}

// ============================================================================
// 3. ЭНЕРГЕТИКА (8) — часть 1 (4 модели)
// ============================================================================

/** 17. windTurbine — Ветрогенератор (~2.1 x 1.4 x 3.92, rotor facing +Z) */
function buildWindTurbine(b: ModelBuilder): void {
  // Octagonal concrete foundation & steel entrance door
  b.cylinder('archPlinth', 0.56, 0.64, 0.18, 8, { x: 0, y: 0.09, z: 0 });
  b.box('darkSteel', 0.16, 0.34, 0.06, { x: 0, y: 0.36, z: 0.22 });

  // Tall slender tapered tubular tower
  b.cylinder('teal', 0.2, 0.24, 0.56, 14, { x: 0, y: 0.46, z: 0 });
  b.cylinder('archWhite', 0.1, 0.2, 2.02, 14, { x: 0, y: 1.75, z: 0 });

  // Streamlined nacelle facing +Z
  const hubY = 2.86;
  b.box('archWhite', 0.32, 0.3, 0.72, { x: 0, y: hubY, z: -0.06 });
  b.box('archTrim', 0.26, 0.16, 0.14, { x: 0, y: hubY + 0.02, z: -0.44 });
  b.cylinder('medicalRed', 0.035, 0.035, 0.08, 8, { x: 0, y: hubY + 0.19, z: -0.3 });

  // Rotor hub nose cone (+Z)
  b.cone('archWhite', 0.14, 0.28, 12, { x: 0, y: hubY, z: 0.42, rx: Math.PI * 0.5 });

  // 3 long aerodynamic blades spaced 120° apart in XY plane (max top y ≈ 3.92)
  const bladeLen = 1.02;
  for (let i = 0; i < 3; i += 1) {
    const angle = (i * Math.PI * 2) / 3 + 0.18;
    const dx = Math.sin(angle);
    const dy = Math.cos(angle);
    // Main white blade body
    const midR = 0.48;
    b.box('archWhite', 0.095, bladeLen * 0.82, 0.03, {
      x: dx * midR,
      y: hubY + dy * midR,
      z: 0.34,
      rz: -angle,
    });
    // Red aviation tip
    const tipR = 0.94;
    b.box('medicalRed', 0.065, bladeLen * 0.22, 0.025, {
      x: dx * tipR,
      y: hubY + dy * tipR,
      z: 0.34,
      rz: -angle,
    });
  }
}

/** 18. solarPanel — Солнечная батарея (~2.45 x 1.55 x 1.48, tilted toward +Z) */
function buildSolarPanel(b: ModelBuilder): void {
  // Concrete footings & steel A-frame tracker supports
  for (const sx of [-0.82, 0, 0.82]) {
    b.boxBase('archPlinth', 0.24, 0.12, 0.88, sx, 0, 0);
    b.boxBase('darkSteel', 0.07, 0.58, 0.07, sx, 0.12, 0.28);
    b.boxBase('darkSteel', 0.07, 0.98, 0.07, sx, 0.12, -0.28);
    addPipe(b, 'steel', sx, 0.68, 0.28, sx, 1.08, -0.28, 0.032, 8);
  }
  b.box('steel', 2.18, 0.06, 0.06, { x: 0, y: 0.88, z: 0 });

  // Tilted photovoltaic array facing +Z (pitch rx = 0.58 rad)
  const tilt = 0.58;
  b.box('steel', 2.38, 0.05, 1.32, { x: 0, y: 0.94, z: 0.02, rx: tilt });
  b.box('darkGlass', 2.28, 0.04, 1.22, { x: 0, y: 0.965, z: 0.035, rx: tilt });

  // Crisp aluminum cell grid dividers over the dark glass
  for (const gx of [-0.76, 0, 0.76]) {
    b.box('steel', 0.03, 0.045, 1.24, { x: gx, y: 0.97, z: 0.04, rx: tilt });
  }
  b.box('steel', 2.3, 0.045, 0.03, { x: 0, y: 0.97, z: 0.04, rx: tilt });

  // Inverter box mounted on rear center post
  b.boxBase('archWhite', 0.38, 0.42, 0.18, 0, 0.28, -0.38);
  b.box('tealLight', 0.12, 0.08, 0.03, { x: 0, y: 0.54, z: -0.48 });
}

/** 19. powerTower — Опора ЛЭП (~2.3 x 1.35 x 3.92) */
function buildPowerTower(b: ModelBuilder): void {
  // 4 concrete footings
  for (const sx of [-0.56, 0.56]) {
    for (const sz of [-0.56, 0.56]) {
      b.boxBase('archPlinth', 0.24, 0.14, 0.24, sx, 0, sz);
    }
  }

  // Tapered 4-leg steel lattice body
  const levels = [
    { y: 0.14, r: 0.54 },
    { y: 0.96, r: 0.42 },
    { y: 1.78, r: 0.31 },
    { y: 2.54, r: 0.22 },
    { y: 3.3, r: 0.16 },
  ];
  const corners: ReadonlyArray<readonly [number, number]> = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (let i = 0; i < levels.length - 1; i += 1) {
    const a = levels[i];
    const c = levels[i + 1];
    for (let k = 0; k < 4; k += 1) {
      const [sx, sz] = corners[k];
      const [nx, nz] = corners[(k + 1) % 4];
      addPipe(b, 'steel', sx * a.r, a.y, sz * a.r, sx * c.r, c.y, sz * c.r, 0.028, 6);
      addPipe(b, 'archTrim', sx * c.r, c.y, sz * c.r, nx * c.r, c.y, nz * c.r, 0.018, 6);
      addPipe(b, 'archTrim', sx * a.r, a.y, sz * a.r, nx * c.r, c.y, nz * c.r, 0.015, 6);
      addPipe(b, 'archTrim', nx * a.r, a.y, nz * a.r, sx * c.r, c.y, sz * c.r, 0.015, 6);
    }
  }

  // Ground-wire peak spire at top
  for (const [sx, sz] of corners) {
    addPipe(b, 'steel', sx * 0.16, 3.3, sz * 0.16, 0, 3.9, 0, 0.022, 6);
  }

  // Two tiers of triangular cross-arms along X + suspension insulator strings
  const arms = [
    { y: 2.48, span: 1.12, h: 0.28 },
    { y: 3.18, span: 0.88, h: 0.24 },
  ];
  for (const arm of arms) {
    b.box('steel', arm.span * 2, 0.05, 0.08, { x: 0, y: arm.y, z: 0 });
    for (const side of [-1, 1]) {
      addPipe(b, 'archTrim', side * 0.2, arm.y + arm.h, 0, side * arm.span, arm.y, 0, 0.02, 6);
      addPipe(b, 'archTrim', side * 0.2, arm.y - 0.12, 0, side * arm.span, arm.y, 0, 0.018, 6);
      // Ceramic/glass insulator string hanging down
      const ix = side * (arm.span - 0.04);
      b.cylinder('darkSteel', 0.018, 0.018, 0.34, 6, { x: ix, y: arm.y - 0.18, z: 0 });
      for (let d = 0; d < 4; d += 1) {
        b.cylinder('teal', 0.065, 0.065, 0.032, 10, { x: ix, y: arm.y - 0.08 - d * 0.07, z: 0 });
      }
    }
  }
}

/** 20. transformer — Трансформатор (~2.25 x 1.6 x 2.08) */
function buildTransformer(b: ModelBuilder): void {
  // Concrete oil-containment basin & rails
  b.boxBase('archPlinth', 2.2, 0.12, 1.54, 0, 0, 0);
  b.boxBase('darkSteel', 1.76, 0.08, 0.1, 0, 0.12, 0.42);
  b.boxBase('darkSteel', 1.76, 0.08, 0.1, 0, 0.12, -0.42);

  // Main transformer tank
  b.boxBase('archTrim', 1.38, 1.08, 0.94, 0, 0.2, 0);
  b.boxBase('navyDark', 1.44, 0.08, 1.0, 0, 1.28, 0);

  // Side cooling radiator fin banks (-X and +X)
  for (const side of [-1, 1]) {
    for (let i = -3; i <= 3; i += 1) {
      b.box('darkSteel', 0.28, 0.88, 0.035, { x: side * 0.84, y: 0.74, z: i * 0.115 });
    }
    b.cylinder('darkSteel', 0.05, 0.05, 0.24, 8, { x: side * 0.74, y: 1.08, z: 0, rz: Math.PI * 0.5 });
    b.cylinder('darkSteel', 0.05, 0.05, 0.24, 8, { x: side * 0.74, y: 0.4, z: 0, rz: Math.PI * 0.5 });
  }

  // Elevated cylindrical oil conservator tank on top (-Z side)
  b.box('darkSteel', 0.06, 0.36, 0.06, { x: -0.34, y: 1.52, z: -0.28 });
  b.box('darkSteel', 0.06, 0.36, 0.06, { x: 0.34, y: 1.52, z: -0.28 });
  b.cylinder('archLight', 0.18, 0.18, 1.04, 14, { x: 0, y: 1.72, z: -0.28, rz: Math.PI * 0.5 });

  // 3 tall ribbed HV porcelain bushings (+Z side) + 3 LV bushings
  for (const bx of [-0.42, 0, 0.42]) {
    b.cylinder('bark', 0.045, 0.065, 0.66, 10, { x: bx, y: 1.66, z: 0.16, rx: 0.18 });
    for (let r = 0; r < 4; r += 1) {
      b.cylinder('bark', 0.085, 0.085, 0.035, 10, { x: bx, y: 1.48 + r * 0.13, z: 0.13 + r * 0.025, rx: 0.18 });
    }
    b.cylinder('steel', 0.024, 0.024, 0.12, 8, { x: bx, y: 2.02, z: 0.22 });
  }

  // Front control marshalling cabinet (+Z)
  b.boxBase('archWhite', 0.46, 0.58, 0.2, 0, 0.46, 0.56);
  b.box('safetyYellow', 0.12, 0.12, 0.03, { x: 0, y: 0.86, z: 0.67 });
}

// ============================================================================
// 3. ЭНЕРГЕТИКА (8) — часть 2 (4 модели)
// ============================================================================

/** 21. generator — Дизель-генератор (~2.55 x 1.25 x 1.62) */
function buildGenerator(b: ModelBuilder): void {
  // Heavy steel fuel-tank base skid
  b.boxBase('navyDark', 2.48, 0.24, 1.18, 0, 0, 0);

  // Soundproof yellow genset canopy
  b.boxBase('safetyYellow', 2.34, 1.02, 1.08, 0, 0.24, 0);
  b.boxBase('darkSteel', 2.38, 0.08, 1.12, 0, 1.26, 0);

  // Side inspection doors & dark intake louver panels on +Z / -Z
  for (const dx of [-0.56, 0.04, 0.64]) {
    b.box('archTrim', 0.48, 0.72, 0.04, { x: dx, y: 0.74, z: 0.54 });
    b.box('darkSteel', 0.04, 0.14, 0.05, { x: dx + 0.18, y: 0.74, z: 0.56 });
  }
  // Front radiator exhaust grille (-X)
  b.box('darkSteel', 0.06, 0.76, 0.84, { x: -1.18, y: 0.76, z: 0 });
  for (let i = 0; i < 6; i += 1) {
    b.box('navyDark', 0.08, 0.04, 0.78, { x: -1.19, y: 0.46 + i * 0.12, z: 0 });
  }

  // Control panel window & E-stop on +X/+Z corner
  b.box('navyDark', 0.34, 0.44, 0.06, { x: 0.94, y: 0.86, z: 0.54 });
  b.box('tealLight', 0.2, 0.14, 0.04, { x: 0.94, y: 0.96, z: 0.56 });
  b.cylinder('medicalRed', 0.035, 0.035, 0.05, 8, { x: 0.94, y: 0.74, z: 0.57, rx: Math.PI * 0.5 });

  // Roof exhaust silencer & upright stack with rain cap
  b.cylinder('steel', 0.13, 0.13, 0.94, 12, { x: -0.24, y: 1.44, z: 0, rz: Math.PI * 0.5 });
  b.cylinder('darkSteel', 0.06, 0.06, 0.32, 10, { x: 0.34, y: 1.46, z: 0 });
  b.cone('darkSteel', 0.09, 0.05, 10, { x: 0.34, y: 1.63, z: 0 });
}

/** 22. battery — Блок аккумуляторов / BESS (~2.65 x 1.32 x 1.88) */
function buildBattery(b: ModelBuilder): void {
  // Concrete foundation pad
  b.boxBase('archPlinth', 2.6, 0.12, 1.28, 0, 0, 0);

  // Main white containerized BESS enclosure with navy corner posts & teal stripe
  b.boxBase('archWhite', 2.44, 1.42, 1.12, 0, 0.12, 0);
  b.box('teal', 2.46, 0.14, 1.14, { x: 0, y: 1.38, z: 0 });
  for (const sx of [-1.2, 1.2]) {
    for (const sz of [-0.54, 0.54]) {
      b.boxBase('navyDark', 0.1, 1.46, 0.1, sx, 0.12, sz);
    }
  }

  // 4 front modular battery cabinet bays on +Z with glowing charge indicators
  for (let i = 0; i < 4; i += 1) {
    const bx = -0.84 + i * 0.56;
    b.box('archLight', 0.48, 1.06, 0.05, { x: bx, y: 0.74, z: 0.56 });
    b.box('darkSteel', 0.36, 0.16, 0.06, { x: bx, y: 0.34, z: 0.57 });
    // Vertical LED SOC bar
    b.box('tealLight', 0.05, 0.32, 0.04, { x: bx + 0.16, y: 0.96, z: 0.58 });
    b.box('darkSteel', 0.035, 0.18, 0.06, { x: bx - 0.16, y: 0.74, z: 0.59 });
  }

  // External HVAC liquid-cooling chiller unit on +X end
  b.boxBase('darkSteel', 0.24, 1.12, 0.92, 1.3, 0.2, 0);
  b.cylinder('navyDark', 0.28, 0.28, 0.08, 14, { x: 1.42, y: 0.96, z: 0, rz: Math.PI * 0.5 });
  b.cylinder('teal', 0.08, 0.08, 0.1, 10, { x: 1.43, y: 0.96, z: 0, rz: Math.PI * 0.5 });

  // Roof busbar junction box & HVAC vents
  b.boxBase('archTrim', 1.66, 0.24, 0.74, -0.16, 1.54, 0);
  b.box('safetyYellow', 0.32, 0.14, 0.32, { x: 0.88, y: 1.61, z: 0 });
}

/** 23. coolingTower — Градирня (~2.45 x 2.45 x 3.65) */
function buildCoolingTower(b: ModelBuilder): void {
  // Circular concrete water collection basin with visible teal water inside
  addHollowCyl(b, 'archPlinth', 1.2, 1.2, 1.06, 1.06, 0.36, 22, { x: 0, y: 0.18, z: 0 });
  b.cylinder('teal', 1.07, 1.07, 0.24, 22, { x: 0, y: 0.12, z: 0 });

  // Ring of inclined V-columns supporting the hyperboloid shell (air intake gap)
  const colPairs = 12;
  const rBase = 1.12;
  const rShellBot = 1.06;
  for (let i = 0; i < colPairs; i += 1) {
    const a1 = (i / colPairs) * Math.PI * 2;
    const aMid = ((i + 0.5) / colPairs) * Math.PI * 2;
    const a2 = ((i + 1) / colPairs) * Math.PI * 2;
    addPipe(b, 'archLight', Math.cos(a1) * rBase, 0.34, Math.sin(a1) * rBase, Math.cos(aMid) * rShellBot, 0.78, Math.sin(aMid) * rShellBot, 0.036, 6);
    addPipe(b, 'archLight', Math.cos(a2) * rBase, 0.34, Math.sin(a2) * rBase, Math.cos(aMid) * rShellBot, 0.78, Math.sin(aMid) * rShellBot, 0.036, 6);
  }

  // Hollow hyperboloid concrete shell via LatheGeometry from y = 0.74 to y = 3.58
  const yBot = 0.74;
  const yTop = 3.58;
  const yWaist = 2.74;
  const rWaist = 0.62;
  const steps = 10;
  const wall = 0.08;
  const hyperR = (y: number): number => {
    const dy = (y - yWaist) / 1.46;
    return rWaist * Math.sqrt(1 + dy * dy);
  };
  const outerPts: THREE.Vector2[] = [];
  const innerPts: THREE.Vector2[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const y = yBot + (i / steps) * (yTop - yBot);
    const r = hyperR(y);
    outerPts.push(new THREE.Vector2(r, y));
    innerPts.push(new THREE.Vector2(Math.max(0.2, r - wall), y));
  }
  const profile: THREE.Vector2[] = [innerPts[0], ...outerPts, ...innerPts.slice().reverse()];
  b.addGeometry('archLight', new THREE.LatheGeometry(profile, 24));

  // Aviation warning red/white ring at the upper rim
  const rRim = hyperR(yTop - 0.14);
  addHollowCyl(b, 'medicalRed', rRim + 0.02, rRim + 0.03, rRim - 0.01, rRim - 0.01, 0.22, 24, {
    x: 0,
    y: yTop - 0.14,
    z: 0,
  });

  // Side feed water riser pipe (+Z/+X)
  addPipe(b, 'deepBlue', 1.24, 0.12, 0.24, 1.12, 1.05, 0.24, 0.07, 8);
  addFlange(b, 'darkSteel', 1.24, 0.24, 0.24, 0.12, 0.04, 'y');
}

/** 24. turbine — Турбина (~2.85 x 1.48 x 1.66, along X) */
function buildTurbine(b: ModelBuilder): void {
  // Concrete turbine pedestal table
  b.boxBase('archPlinth', 2.78, 0.28, 1.34, 0, 0, 0);
  b.boxBase('darkSteel', 2.52, 0.12, 1.08, 0, 0.28, 0);

  // High-pressure (HP) & low-pressure (LP) steam turbine casings (-X to center)
  b.cylinder('deepBlue', 0.32, 0.32, 0.62, 14, { x: -0.84, y: 0.78, z: 0, rz: Math.PI * 0.5 });
  b.cylinder('archLight', 0.48, 0.36, 0.88, 14, { x: -0.1, y: 0.82, z: 0, rz: Math.PI * 0.5 });
  // Horizontal split casing flange
  b.box('navyDark', 1.56, 0.08, 1.02, { x: -0.44, y: 0.8, z: 0 });

  // Overhead arched crossover steam pipes
  for (const cz of [-0.18, 0.18]) {
    addTorus(b, 'steel', 0.4, 0.065, 8, 14, Math.PI, { x: -0.5, y: 1.16, z: cz });
  }
  // Main steam inlet manifold (-X)
  b.cylinder('industrialOrange', 0.1, 0.1, 0.54, 10, { x: -1.16, y: 1.08, z: 0 });
  addFlange(b, 'darkSteel', -1.16, 1.36, 0, 0.16, 0.05, 'y');

  // Coupling shaft & coaxial teal electric generator (+X)
  b.cylinder('steel', 0.12, 0.12, 0.32, 12, { x: 0.44, y: 0.8, z: 0, rz: Math.PI * 0.5 });
  b.cylinder('teal', 0.38, 0.38, 0.78, 14, { x: 0.94, y: 0.8, z: 0, rz: Math.PI * 0.5 });
  b.boxBase('navyDark', 0.62, 0.22, 0.56, 0.94, 1.16, 0);

  // Front oil console & control gauge stand (+Z)
  b.boxBase('archWhite', 0.44, 0.58, 0.24, 0.12, 0.28, 0.58);
  b.box('tealLight', 0.26, 0.16, 0.03, { x: 0.12, y: 0.68, z: 0.71 });
}

// ============================================================================
// 4. ХИМИЯ И КОММУНАЛЬНЫЕ СИСТЕМЫ (8)
// ============================================================================

/** 25. reactor — Реактор с мешалкой (~1.75 x 1.75 x 2.66) */
function buildReactor(b: ModelBuilder): void {
  // 4-column structural steel frame & elevated deck
  b.boxBase('archPlinth', 1.68, 0.1, 1.68, 0, 0, 0);
  for (const sx of [-0.72, 0.72]) {
    for (const sz of [-0.72, 0.72]) {
      b.boxBase('darkSteel', 0.1, 1.78, 0.1, sx, 0.1, sz);
    }
  }
  b.boxBase('archTrim', 1.56, 0.07, 1.56, 0, 1.84, 0);
  addRailingRect(b, 'safetyYellow', 0, 1.91, 0, 1.52, 1.52, 0.28);

  // Vertical jacketed chemical reactor vessel in center
  b.cylinder('teal', 0.54, 0.54, 1.02, 18, { x: 0, y: 1.16, z: 0 });
  b.sphere('steel', 0.52, 16, 12, { x: 0, y: 1.66, z: 0 });
  b.sphere('steel', 0.52, 16, 12, { x: 0, y: 0.66, z: 0 });
  // Bottom discharge nozzle & valve
  b.cylinder('darkSteel', 0.07, 0.07, 0.24, 10, { x: 0, y: 0.22, z: 0 });
  addHandwheel(b, 'medicalRed', 0, 0.24, 0.24, 0.1, 'z');

  // Front sight glass port (+Z)
  b.cylinder('navyDark', 0.14, 0.14, 0.14, 12, { x: 0, y: 1.24, z: 0.52, rx: Math.PI * 0.5 });
  b.cylinder('tealLight', 0.09, 0.09, 0.15, 10, { x: 0, y: 1.24, z: 0.53, rx: Math.PI * 0.5 });

  // Tall top agitator drive (lantern pedestal + gearbox + electric motor)
  b.cylinder('darkSteel', 0.14, 0.18, 0.28, 12, { x: 0, y: 2.08, z: 0 });
  b.cylinder('deepBlue', 0.17, 0.17, 0.36, 12, { x: 0, y: 2.4, z: 0 });
  b.box('navyDark', 0.16, 0.14, 0.16, { x: 0.18, y: 2.42, z: 0 });

  // Reagent feed pipes on top & access ladder
  b.cylinder('industrialOrange', 0.045, 0.045, 0.34, 8, { x: -0.32, y: 2.04, z: 0.18 });
  b.cylinder('steel', 0.045, 0.045, 0.34, 8, { x: 0.32, y: 2.04, z: -0.18 });
  addLadder(b, 'safetyYellow', 0.56, 0.1, 1.9, 0.82, 0.22, 'z');
}

/** 26. compressor — Компрессор (~2.15 x 1.25 x 1.48) */
function buildCompressor(b: ModelBuilder): void {
  // Base feet & horizontal blue air receiver tank
  for (const fx of [-0.62, 0.62]) {
    b.boxBase('darkSteel', 0.18, 0.22, 0.72, fx, 0, 0);
  }
  addVesselX(b, 'deepBlue', 'deepBlue', 0, 0.46, 0, 1.38, 0.32, 16);

  // Top mounting deck plate
  b.boxBase('darkSteel', 1.42, 0.06, 0.64, 0, 0.78, 0);

  // Electric drive motor (-X)
  b.cylinder('navyDark', 0.2, 0.2, 0.54, 12, { x: -0.38, y: 1.02, z: 0, rz: Math.PI * 0.5 });
  b.boxBase('navyDark', 0.16, 0.12, 0.16, -0.38, 1.2, 0);

  // Yellow belt-drive safety guard connecting motor and compressor flywheel (+Z)
  b.box('safetyYellow', 0.76, 0.32, 0.12, { x: 0.04, y: 1.04, z: 0.28 });
  b.cylinder('safetyYellow', 0.19, 0.19, 0.12, 12, { x: 0.4, y: 1.04, z: 0.28, rx: Math.PI * 0.5 });

  // V-twin finned piston compressor cylinders (+X)
  b.boxBase('darkSteel', 0.32, 0.26, 0.32, 0.4, 0.84, -0.02);
  for (const tilt of [-0.46, 0.46]) {
    const cx = 0.4 + Math.sin(tilt) * 0.18;
    const cy = 1.2 + Math.cos(tilt) * 0.08;
    b.cylinder('darkSteel', 0.11, 0.11, 0.34, 10, { x: cx, y: cy, z: -0.02, rz: -tilt });
    b.cylinder('steel', 0.12, 0.12, 0.07, 10, {
      x: cx + Math.sin(tilt) * 0.12,
      y: cy + Math.cos(tilt) * 0.14,
      z: -0.02,
      rz: -tilt,
    });
  }

  // Discharge intercooler tube, pressure gauge & red outlet valve
  addPipe(b, 'industrialOrange', 0.48, 1.32, -0.18, 0.48, 0.62, -0.22, 0.032, 8);
  b.cylinder('archWhite', 0.08, 0.08, 0.04, 10, { x: -0.08, y: 0.96, z: 0.36, rx: Math.PI * 0.5 });
  addHandwheel(b, 'medicalRed', 0.88, 0.52, 0.18, 0.09, 'z');
}

/** 27. filter — Напорный фильтр (~1.95 x 1.3 x 2.28) */
function buildFilter(b: ModelBuilder): void {
  // Skid baseplate
  b.boxBase('archPlinth', 1.9, 0.12, 1.24, 0, 0, 0);

  // Twin vertical pressurized media filter vessels
  for (const vx of [-0.46, 0.46]) {
    for (const lx of [-0.26, 0.26]) {
      for (const lz of [-0.26, 0.26]) {
        b.cylinder('darkSteel', 0.04, 0.04, 0.38, 8, { x: vx + lx, y: 0.31, z: lz - 0.08 });
      }
    }
    b.cylinder('deepBlue', 0.38, 0.38, 1.16, 16, { x: vx, y: 1.06, z: -0.08 });
    b.sphere('teal', 0.38, 14, 10, { x: vx, y: 1.64, z: -0.08 });
    b.sphere('deepBlue', 0.38, 14, 10, { x: vx, y: 0.48, z: -0.08 });
    // Top bolted manway cover & vent valve
    b.cylinder('navyDark', 0.14, 0.14, 0.14, 10, { x: vx, y: 2.04, z: -0.08 });
    addFlange(b, 'steel', vx, 2.12, -0.08, 0.18, 0.04, 'y');
    // Side inspection hatch on +Z
    b.cylinder('navyDark', 0.12, 0.12, 0.1, 10, { x: vx, y: 1.14, z: 0.3, rx: Math.PI * 0.5 });
  }

  // Frontal steel piping manifold (+Z) with 4 red gate-valve handwheels & gauges
  b.cylinder('steel', 0.065, 0.065, 1.56, 10, { x: 0, y: 1.52, z: 0.44, rz: Math.PI * 0.5 });
  b.cylinder('steel', 0.065, 0.065, 1.56, 10, { x: 0, y: 0.52, z: 0.44, rz: Math.PI * 0.5 });
  for (const vx of [-0.46, 0.46]) {
    addPipe(b, 'steel', vx, 1.52, 0.44, vx, 1.52, 0.28, 0.055, 8);
    addPipe(b, 'steel', vx, 0.52, 0.44, vx, 0.52, 0.28, 0.055, 8);
    addHandwheel(b, 'medicalRed', vx, 1.52, 0.56, 0.1, 'z');
    addHandwheel(b, 'medicalRed', vx, 0.52, 0.56, 0.1, 'z');
  }
  b.cylinder('archWhite', 0.075, 0.075, 0.04, 10, { x: 0, y: 1.66, z: 0.48, rx: Math.PI * 0.5 });
  b.cylinder('tealLight', 0.05, 0.05, 0.045, 10, { x: 0, y: 1.66, z: 0.485, rx: Math.PI * 0.5 });
}

/** 28. clarifier — Отстойник (~2.56 x 2.56 x 1.38) */
function buildClarifier(b: ModelBuilder): void {
  // Circular concrete settling basin wall
  addHollowCyl(b, 'archPlinth', 1.26, 1.26, 1.12, 1.12, 0.62, 24, { x: 0, y: 0.31, z: 0 });
  // Inner effluent weir channel ring
  addHollowCyl(b, 'archLight', 1.12, 1.12, 1.02, 1.02, 0.52, 24, { x: 0, y: 0.26, z: 0 });
  // Clarified water surface
  b.cylinder('teal', 1.04, 1.04, 0.46, 24, { x: 0, y: 0.23, z: 0 });

  // Central feedwell cylinder & drive pier
  b.cylinder('archLight', 0.24, 0.28, 0.88, 14, { x: 0, y: 0.44, z: 0 });
  b.cylinder('deepBlue', 0.16, 0.18, 0.24, 12, { x: 0, y: 1.18, z: 0 });
  b.boxBase('safetyYellow', 0.24, 0.18, 0.24, 0, 0.88, 0);

  // Radial rotating truss bridge from center to +X rim with yellow handrails
  b.boxBase('steel', 1.28, 0.06, 0.34, 0.62, 0.72, 0);
  addRailingRect(b, 'safetyYellow', 0.62, 0.78, 0, 1.24, 0.32, 0.26);
  // Submerged scraper truss arm extending to -X
  addPipe(b, 'darkSteel', 0, 0.56, 0, -0.96, 0.48, 0, 0.032, 6);
  addPipe(b, 'darkSteel', -0.48, 0.52, -0.18, -0.48, 0.52, 0.18, 0.025, 6);

  // Rim access stairs on +Z
  b.boxBase('darkSteel', 0.34, 0.62, 0.22, 0, 0, 1.32);
}

/** 29. waterTower — Водонапорная башня (~1.95 x 1.95 x 3.92) */
function buildWaterTower(b: ModelBuilder): void {
  // 4 concrete corner piers
  for (const sx of [-0.74, 0.74]) {
    for (const sz of [-0.74, 0.74]) {
      b.boxBase('archPlinth', 0.3, 0.18, 0.3, sx, 0, sz);
    }
  }

  // 4 inclined steel support legs with 3 tiers of horizontal & X cross-bracing
  const tiers = [
    { y: 0.18, r: 0.72 },
    { y: 0.96, r: 0.65 },
    { y: 1.74, r: 0.58 },
    { y: 2.52, r: 0.51 },
  ];
  const corners: ReadonlyArray<readonly [number, number]> = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (let i = 0; i < tiers.length - 1; i += 1) {
    const a = tiers[i];
    const c = tiers[i + 1];
    for (let k = 0; k < 4; k += 1) {
      const [sx, sz] = corners[k];
      const [nx, nz] = corners[(k + 1) % 4];
      addPipe(b, 'darkSteel', sx * a.r, a.y, sz * a.r, sx * c.r, c.y, sz * c.r, 0.044, 8);
      addPipe(b, 'steel', sx * c.r, c.y, sz * c.r, nx * c.r, c.y, nz * c.r, 0.026, 6);
      addPipe(b, 'steel', sx * a.r, a.y, sz * a.r, nx * c.r, c.y, nz * c.r, 0.018, 6);
      addPipe(b, 'steel', nx * a.r, a.y, nz * a.r, sx * c.r, c.y, sz * c.r, 0.018, 6);
    }
  }

  // Central insulated water riser pipe & vertical access ladder
  b.cylinder('archLight', 0.18, 0.2, 2.38, 12, { x: 0, y: 1.36, z: 0 });
  addLadder(b, 'safetyYellow', 0, 0.18, 2.6, 0.24, 0.2, 'z');

  // Elevated cylindrical water tank with conical bottom, walkway, and conical roof
  b.cylinder('deepBlue', 0.76, 0.52, 0.34, 18, { x: 0, y: 2.62, z: 0 });
  b.cylinder('archWhite', 0.78, 0.78, 0.72, 18, { x: 0, y: 3.15, z: 0 });
  b.cylinder('deepBlue', 0.79, 0.79, 0.16, 18, { x: 0, y: 3.24, z: 0 });
  // Perimeter catwalk ring & yellow handrail
  b.cylinder('darkSteel', 0.92, 0.92, 0.05, 18, { x: 0, y: 2.78, z: 0 });
  addTorus(b, 'safetyYellow', 0.9, 0.018, 6, 18, Math.PI * 2, {
    x: 0,
    y: 3.0,
    z: 0,
    rx: Math.PI * 0.5,
  });
  // Conical roof & finial vent
  b.cone('deepBlue', 0.84, 0.34, 18, { x: 0, y: 3.68, z: 0 });
  b.cylinder('steel', 0.05, 0.05, 0.14, 8, { x: 0, y: 3.86, z: 0 });
}

/** 30. boiler — Котёл (~1.65 x 2.35 x 2.28, burner facing +Z) */
function buildBoiler(b: ModelBuilder): void {
  // Base steel frame & saddles
  b.boxBase('archPlinth', 1.56, 0.12, 2.22, 0, 0, 0);
  for (const sz of [-0.62, 0.52]) {
    b.boxBase('darkSteel', 1.12, 0.32, 0.22, 0, 0.12, sz);
  }

  // Horizontal fire-tube industrial boiler shell aligned along Z
  b.cylinder('navyDark', 0.56, 0.56, 1.72, 18, { x: 0, y: 0.94, z: -0.06, rx: Math.PI * 0.5 });
  for (const bz of [-0.66, -0.06, 0.54]) {
    b.cylinder('deepBlue', 0.575, 0.575, 0.08, 18, { x: 0, y: 0.94, z: bz, rx: Math.PI * 0.5 });
  }

  // Front hinged burner door & prominent orange industrial burner assembly (+Z)
  b.cylinder('darkSteel', 0.54, 0.54, 0.12, 16, { x: 0, y: 0.94, z: 0.84, rx: Math.PI * 0.5 });
  b.cylinder('industrialOrange', 0.22, 0.24, 0.32, 12, { x: 0, y: 0.9, z: 1.02, rx: Math.PI * 0.5 });
  b.box('industrialOrange', 0.28, 0.34, 0.22, { x: 0, y: 0.94, z: 1.06 });
  // Glowing combustion sight port & fuel pipe
  b.cylinder('headlight', 0.06, 0.06, 0.04, 10, { x: 0, y: 1.18, z: 0.91, rx: Math.PI * 0.5 });
  b.cylinder('safetyYellow', 0.04, 0.04, 0.52, 8, { x: -0.22, y: 0.72, z: 1.04 });

  // Side control panel cabinet (+X, +Z)
  b.boxBase('archWhite', 0.28, 0.72, 0.42, 0.64, 0.32, 0.52);
  b.box('tealLight', 0.03, 0.18, 0.22, { x: 0.79, y: 0.84, z: 0.52 });

  // Rear flue gas box & tall steel chimney stack (-Z)
  b.boxBase('darkSteel', 0.72, 0.68, 0.36, 0, 0.62, -0.98);
  b.cylinder('steel', 0.18, 0.2, 1.06, 12, { x: 0, y: 1.76, z: -0.98 });

  // Top steam dome & safety valves
  b.cylinder('steel', 0.2, 0.2, 0.24, 12, { x: 0, y: 1.56, z: 0.08 });
  addFlange(b, 'darkSteel', 0, 1.69, 0.08, 0.25, 0.05, 'y');
  b.cylinder('medicalRed', 0.05, 0.05, 0.2, 8, { x: 0.24, y: 1.56, z: -0.34 });
}

/** 31. drums — Бочки (~1.52 x 1.38 x 1.32) */
function buildDrums(b: ModelBuilder): void {
  // Yellow spill-containment pallet with dark steel grating
  b.boxBase('safetyYellow', 1.44, 0.18, 1.32, 0, 0, 0);
  b.boxBase('darkSteel', 1.32, 0.04, 1.2, 0, 0.18, 0);

  const addDrum = (mat: MaterialKey, x: number, yBot: number, z: number): void => {
    const h = 0.76;
    const r = 0.25;
    b.cylinder(mat, r, r, h, 14, { x, y: yBot + h * 0.5, z });
    // Rolling hoops / stiffening ribs
    for (const ry of [0.04, 0.28, 0.5, 0.72]) {
      b.cylinder('darkSteel', r + 0.014, r + 0.014, 0.03, 14, { x, y: yBot + ry, z });
    }
    // Top bungs
    b.cylinder('steel', 0.032, 0.032, 0.03, 8, { x: x + 0.1, y: yBot + h + 0.015, z: z + 0.06 });
    b.cylinder('steel', 0.02, 0.02, 0.03, 8, { x: x - 0.1, y: yBot + h + 0.015, z: z - 0.06 });
  };

  // 4 upright 200L industrial drums in distinct hazard/chemical colors
  addDrum('deepBlue', -0.34, 0.22, -0.3);
  addDrum('teal', 0.34, 0.22, -0.3);
  addDrum('industrialOrange', -0.34, 0.22, 0.3);
  addDrum('medicalRed', 0.34, 0.22, 0.3);

  // Horizontal 5th drum resting on wooden chocks atop the rear pair for an unmistakable silhouette
  b.boxBase('wood', 1.06, 0.05, 0.44, 0, 0.98, -0.24);
  b.cylinder('safetyYellow', 0.22, 0.22, 0.72, 14, { x: 0, y: 1.22, z: -0.24, rz: Math.PI * 0.5 });
  for (const rx of [-0.22, 0.22]) {
    b.cylinder('darkSteel', 0.232, 0.232, 0.03, 14, { x: rx, y: 1.22, z: -0.24, rz: Math.PI * 0.5 });
  }
}

/** 32. ibc — Еврокуб (~1.26 x 1.16 x 1.32) */
function buildIbc(b: ModelBuilder): void {
  // Forklift-accessible dark pallet base
  b.boxBase('rubber', 1.22, 0.04, 1.08, 0, 0, 0);
  for (const bx of [-0.52, 0, 0.52]) {
    for (const bz of [-0.44, 0, 0.44]) {
      b.boxBase('darkSteel', 0.14, 0.1, 0.14, bx, 0.04, bz);
    }
  }
  b.boxBase('darkSteel', 1.22, 0.04, 1.08, 0, 0.14, 0);

  // Translucent-white HDPE cubic tank body
  b.boxBase('archWhite', 1.08, 1.02, 0.94, 0, 0.18, 0);

  // Tubular galvanized steel protective cage around all 4 sides
  const cageW = 1.16;
  const cageD = 1.02;
  for (const ry of [0.24, 0.52, 0.8, 1.08, 1.22]) {
    b.box('steel', cageW, 0.026, 0.026, { x: 0, y: ry, z: cageD * 0.5 });
    b.box('steel', cageW, 0.026, 0.026, { x: 0, y: ry, z: -cageD * 0.5 });
    b.box('steel', 0.026, 0.026, cageD, { x: cageW * 0.5, y: ry, z: 0 });
    b.box('steel', 0.026, 0.026, cageD, { x: -cageW * 0.5, y: ry, z: 0 });
  }
  for (const vx of [-0.56, -0.28, 0, 0.28, 0.56]) {
    b.boxBase('steel', 0.026, 1.04, 0.026, vx, 0.18, cageD * 0.5);
    b.boxBase('steel', 0.026, 1.04, 0.026, vx, 0.18, -cageD * 0.5);
  }
  for (const vz of [-0.26, 0, 0.26]) {
    b.boxBase('steel', 0.026, 1.04, 0.026, cageW * 0.5, 0.18, vz);
    b.boxBase('steel', 0.026, 1.04, 0.026, -cageW * 0.5, 0.18, vz);
  }
  // Top tie bars
  b.box('steel', cageW, 0.026, 0.026, { x: 0, y: 1.22, z: 0.26 });
  b.box('steel', cageW, 0.026, 0.026, { x: 0, y: 1.22, z: -0.26 });

  // Red top fill cap, front label plate (+Z), and bottom butterfly drain valve
  b.cylinder('medicalRed', 0.14, 0.14, 0.08, 12, { x: 0, y: 1.24, z: 0 });
  b.box('deepBlue', 0.44, 0.34, 0.025, { x: 0, y: 0.86, z: 0.525 });
  b.box('archWhite', 0.34, 0.22, 0.03, { x: 0, y: 0.86, z: 0.53 });
  b.cylinder('deepBlue', 0.055, 0.055, 0.14, 10, { x: 0, y: 0.3, z: 0.52, rx: Math.PI * 0.5 });
  b.box('medicalRed', 0.14, 0.03, 0.04, { x: 0, y: 0.38, z: 0.56 });
}

// ============================================================================
// 5. ДОБЫЧА И МЕТАЛЛУРГИЯ (8)
// ============================================================================

/** 33. excavator — Экскаватор (~3.25 x 1.42 x 2.12, boom reaching +X) */
function buildExcavator(b: ModelBuilder): void {
  // Twin crawler tracks along X
  for (const tz of [-0.46, 0.46]) {
    b.boxBase('rubber', 1.48, 0.34, 0.28, -0.32, 0, tz);
    b.cylinder('rubber', 0.17, 0.17, 0.28, 12, { x: -1.06, y: 0.17, z: tz, rx: Math.PI * 0.5 });
    b.cylinder('rubber', 0.17, 0.17, 0.28, 12, { x: 0.42, y: 0.17, z: tz, rx: Math.PI * 0.5 });
    b.box('darkSteel', 1.38, 0.16, 0.3, { x: -0.32, y: 0.17, z: tz });
  }
  // Undercarriage H-frame & slew ring
  b.boxBase('darkSteel', 0.88, 0.18, 0.72, -0.32, 0.18, 0);
  b.cylinder('navyDark', 0.38, 0.4, 0.14, 14, { x: -0.32, y: 0.43, z: 0 });

  // Upper rotating house (safetyYellow) & heavy rear counterweight (-X)
  b.boxBase('safetyYellow', 1.42, 0.46, 1.06, -0.44, 0.5, 0);
  b.boxBase('navyDark', 0.34, 0.44, 1.08, -1.16, 0.5, 0);
  b.cylinder('darkSteel', 0.045, 0.045, 0.42, 8, { x: -0.84, y: 1.14, z: -0.34 });

  // Operator glazed cab on +Z side
  b.boxBase('darkSteel', 0.68, 0.64, 0.46, -0.18, 0.96, 0.28);
  b.box('darkGlass', 0.62, 0.5, 0.48, { x: -0.16, y: 1.28, z: 0.28 });
  b.box('darkGlass', 0.7, 0.5, 0.38, { x: -0.18, y: 1.28, z: 0.28 });
  b.boxBase('safetyYellow', 0.72, 0.06, 0.5, -0.18, 1.6, 0.28);
  b.box('headlight', 0.05, 0.08, 0.14, { x: 0.18, y: 1.54, z: 0.34 });

  // Articulated hydraulic boom (+X upward), stick (down-forward), and toothed bucket
  addPipe(b, 'safetyYellow', -0.02, 0.88, -0.14, 0.68, 1.88, -0.14, 0.11, 8);
  addPipe(b, 'steel', 0.14, 0.74, -0.14, 0.52, 1.44, -0.14, 0.045, 8);
  b.cylinder('darkSteel', 0.12, 0.12, 0.26, 10, { x: 0.68, y: 1.88, z: -0.14, rx: Math.PI * 0.5 });

  // Stick reaching forward and downward
  addPipe(b, 'safetyYellow', 0.68, 1.88, -0.14, 1.24, 0.94, -0.14, 0.085, 8);
  addPipe(b, 'steel', 0.54, 1.98, -0.14, 0.96, 1.42, -0.14, 0.04, 8);

  // Heavy toothed digging bucket
  b.extrudeZ(
    'darkSteel',
    [
      [0, 0.28],
      [0.44, 0.16],
      [0.48, -0.22],
      [0.06, -0.26],
      [-0.14, -0.04],
    ],
    0.46,
    { x: 1.18, y: 0.72, z: -0.14 },
  );
  for (const tz of [-0.3, -0.19, -0.09, 0.02]) {
    b.cone('steel', 0.036, 0.14, 6, { x: 1.16, y: 0.44, z: tz, rz: 1.2 });
  }
}

/** 34. dumpTruck — Карьерный самосвал (~3.25 x 1.92 x 1.98, vehicle along +X) */
function buildDumpTruck(b: ModelBuilder): void {
  // 4 giant mining tires
  for (const wx of [0.84, -0.78]) {
    b.wheelZ(wx, 0.74, 0.46, 0.34, 0.46);
    b.wheelZ(wx, -0.74, 0.46, 0.34, 0.46);
  }

  // Heavy chassis & front radiator grille + diagonal access stair (+X)
  b.boxBase('darkSteel', 2.48, 0.38, 1.16, -0.02, 0.42, 0);
  b.boxBase('safetyYellow', 0.72, 0.64, 1.56, 1.06, 0.56, 0);
  b.box('navyDark', 0.06, 0.48, 0.92, { x: 1.43, y: 0.88, z: 0 });
  b.box('headlight', 0.06, 0.12, 0.18, { x: 1.43, y: 0.74, z: 0.56 });
  b.box('headlight', 0.06, 0.12, 0.18, { x: 1.43, y: 0.74, z: -0.56 });
  addPipe(b, 'steel', 1.44, 0.48, -0.52, 1.44, 1.18, 0.38, 0.032, 6);

  // Upper deck & offset operator cab (+Z side)
  b.boxBase('archTrim', 0.84, 0.08, 1.66, 0.96, 1.2, 0);
  b.boxBase('archWhite', 0.64, 0.58, 0.64, 0.96, 1.28, 0.42);
  b.box('darkGlass', 0.66, 0.32, 0.54, { x: 0.97, y: 1.6, z: 0.42 });
  b.box('darkGlass', 0.52, 0.32, 0.66, { x: 0.96, y: 1.6, z: 0.42 });

  // Massive wedge mining dump bed with canopy overhang over cab
  b.extrudeZ(
    'safetyYellow',
    [
      [-1.56, 0.44],
      [-1.12, 0.0],
      [0.64, 0.0],
      [0.64, 0.92],
      [1.36, 1.06],
      [1.36, 1.18],
      [0.54, 1.16],
      [-1.56, 0.96],
    ],
    1.76,
    { x: -0.02, y: 0.8, z: 0 },
  );
  // Structural side ribs on bed
  for (const rx of [-1.04, -0.52, 0, 0.44]) {
    b.box('industrialOrange', 0.08, 0.74, 1.82, { x: rx, y: 1.32, z: 0 });
  }
  // Heap of mined ore inside dump bed
  b.icosahedron('bark', 0.56, 1, { x: -0.44, y: 1.62, z: 0 });
  b.icosahedron('archPlinth', 0.42, 1, { x: -0.92, y: 1.54, z: 0.22 });
  b.icosahedron('bark', 0.4, 1, { x: 0.02, y: 1.6, z: -0.2 });
}

/** 35. crusher — Дробилка (~2.35 x 1.68 x 2.18) */
function buildCrusher(b: ModelBuilder): void {
  // Heavy steel support stand with discharge chute underneath
  b.boxBase('archPlinth', 2.24, 0.12, 1.56, 0, 0, 0);
  for (const sx of [-0.88, 0.88]) {
    for (const sz of [-0.56, 0.56]) {
      b.boxBase('navyDark', 0.16, 0.66, 0.16, sx, 0.12, sz);
    }
  }
  b.boxBase('darkSteel', 2.04, 0.12, 1.36, 0, 0.78, 0);
  // Discharge chute below frame
  b.cylinder('archTrim', 0.36, 0.24, 0.52, 4, { x: -0.14, y: 0.48, z: 0, ry: Math.PI * 0.25 });

  // Heavy jaw-crusher main housing
  b.boxBase('deepBlue', 1.06, 0.72, 0.96, -0.14, 0.9, 0);
  // Two large yellow flywheels on +Z and -Z sides
  for (const fz of [-0.58, 0.58]) {
    b.cylinder('safetyYellow', 0.44, 0.44, 0.12, 16, { x: -0.14, y: 1.24, z: fz, rx: Math.PI * 0.5 });
    b.cylinder('darkSteel', 0.16, 0.16, 0.15, 10, { x: -0.14, y: 1.24, z: fz, rx: Math.PI * 0.5 });
  }

  // Wide flared orange feed hopper on top with ore rocks
  addHollowCyl(b, 'industrialOrange', 0.46, 0.76, 0.38, 0.68, 0.54, 4, {
    x: -0.14,
    y: 1.88,
    z: 0,
    ry: Math.PI * 0.25,
  });
  b.icosahedron('archPlinth', 0.22, 1, { x: -0.22, y: 1.86, z: 0.08 });
  b.icosahedron('bark', 0.18, 1, { x: 0.02, y: 1.9, z: -0.1 });

  // Side electric drive motor & belt guard (+X)
  b.cylinder('teal', 0.22, 0.22, 0.48, 12, { x: 0.68, y: 1.12, z: -0.12, rx: Math.PI * 0.5 });
  b.box('safetyYellow', 0.88, 0.22, 0.1, { x: 0.28, y: 1.18, z: 0.58, rz: -0.14 });
}

/** 36. hopper — Бункер (~2.15 x 2.15 x 2.88) */
function buildHopper(b: ModelBuilder): void {
  // 4 concrete footings & tall steel support columns (clear drive-through underneath)
  for (const sx of [-0.86, 0.86]) {
    for (const sz of [-0.86, 0.86]) {
      b.boxBase('archPlinth', 0.3, 0.14, 0.3, sx, 0, sz);
      b.boxBase('darkSteel', 0.14, 1.72, 0.14, sx, 0.14, sz);
    }
    // Side diagonal bracing
    addPipe(b, 'steel', sx, 0.24, -0.86, sx, 1.48, 0.86, 0.032, 6);
    addPipe(b, 'steel', sx, 0.24, 0.86, sx, 1.48, -0.86, 0.032, 6);
  }
  // Upper perimeter girder ring
  b.boxBase('navyDark', 1.88, 0.14, 1.88, 0, 1.76, 0);

  // Lower inverted pyramidal discharge cone + yellow slide gate
  b.cylinder('archTrim', 1.14, 0.26, 0.86, 4, { x: 0, y: 1.33, z: 0, ry: Math.PI * 0.25 });
  b.boxBase('safetyYellow', 0.44, 0.16, 0.44, 0, 0.74, 0);

  // Upper prismatic bin body with deep-blue stiffening ribs
  b.boxBase('archLight', 1.68, 0.88, 1.68, 0, 1.9, 0);
  for (const rx of [-0.62, 0, 0.62]) {
    b.box('deepBlue', 0.07, 0.88, 1.74, { x: rx, y: 2.34, z: 0 });
    b.box('deepBlue', 1.74, 0.88, 0.07, { x: 0, y: 2.34, z: rx });
  }
  // Top safety railing & bulk material mound
  addRailingRect(b, 'safetyYellow', 0, 2.78, 0, 1.64, 1.64, 0.22);
  b.cone('cardboardDark', 0.72, 0.34, 8, { x: 0, y: 2.86, z: 0 });

  // Vertical side ladder on +Z
  addLadder(b, 'safetyYellow', 0.62, 0.14, 2.78, 0.94, 0.24, 'z');
}

/** 37. furnace — Доменная печь (~2.75 x 2.25 x 3.94) */
function buildFurnace(b: ModelBuilder): void {
  // Cast-house concrete base & glowing molten iron runner on +Z
  b.boxBase('archPlinth', 2.68, 0.24, 2.16, 0, 0, 0);
  b.boxBase('darkSteel', 0.42, 0.1, 0.86, -0.22, 0.24, 0.68);
  b.box('headlight', 0.18, 0.06, 0.78, { x: -0.22, y: 0.34, z: 0.68 });
  b.box('industrialOrange', 0.26, 0.05, 0.82, { x: -0.22, y: 0.31, z: 0.68 });

  // Main blast furnace shaft (-0.22, 0) : hearth -> bosh -> tapered stack -> throat
  const fx = -0.22;
  b.cylinder('darkSteel', 0.66, 0.68, 0.68, 16, { x: fx, y: 0.58, z: 0 });
  b.cylinder('archTrim', 0.74, 0.66, 0.38, 16, { x: fx, y: 1.11, z: 0 });
  b.cylinder('darkSteel', 0.48, 0.74, 1.56, 16, { x: fx, y: 2.08, z: 0 });
  b.cylinder('navyDark', 0.36, 0.48, 0.42, 16, { x: fx, y: 3.07, z: 0 });

  // Hot-blast bustle pipe ring around lower stack
  addTorus(b, 'medicalRed', 0.78, 0.1, 8, 18, Math.PI * 2, { x: fx, y: 1.04, z: 0, rx: Math.PI * 0.5 });

  // Top bleeder pipes & gas offtakes (uptakes)
  addPipe(b, 'steel', fx - 0.18, 3.24, 0, fx - 0.38, 3.86, 0, 0.07, 8);
  addPipe(b, 'steel', fx + 0.18, 3.24, 0, fx + 0.38, 3.86, 0, 0.07, 8);
  addPipe(b, 'steel', fx - 0.38, 3.86, 0, fx + 0.38, 3.86, 0, 0.07, 8);

  // Two hot-blast Cowper stoves on -X/-Z side
  for (const sz of [-0.52, 0.28]) {
    b.cylinder('archLight', 0.26, 0.26, 2.08, 14, { x: -1.1, y: 1.28, z: sz });
    b.sphere('archWhite', 0.26, 12, 10, { x: -1.1, y: 2.32, z: sz });
  }

  // Iconic inclined skip hoist bridge climbing from +X ground to furnace top
  addPipe(b, 'steel', 1.26, 0.24, -0.22, fx + 0.26, 3.16, -0.22, 0.045, 6);
  addPipe(b, 'steel', 1.26, 0.24, 0.22, fx + 0.26, 3.16, 0.22, 0.045, 6);
  for (let i = 1; i <= 5; i += 1) {
    const t = i / 6;
    const bx = 1.26 + (fx + 0.26 - 1.26) * t;
    const by = 0.24 + (3.16 - 0.24) * t;
    b.box('steel', 0.05, 0.05, 0.46, { x: bx, y: by, z: 0 });
  }
  // Orange skip ore car climbing the incline
  b.box('industrialOrange', 0.32, 0.24, 0.34, { x: 0.62, y: 1.72, z: 0, rz: -1.06 });
}

/** 38. ladle — Литейный ковш (~1.82 x 1.56 x 1.84) */
function buildLadle(b: ModelBuilder): void {
  // Steel transfer stand / cradle on y = 0
  b.boxBase('navyDark', 1.52, 0.14, 1.32, 0, 0, 0);
  for (const sx of [-0.56, 0.56]) {
    b.boxBase('darkSteel', 0.16, 0.24, 1.06, sx, 0.14, 0);
  }

  // Hollow tapered steel foundry ladle shell via LatheGeometry
  addHollowCyl(b, 'darkSteel', 0.48, 0.64, 0.4, 0.56, 1.02, 18, { x: 0, y: 0.72, z: 0 });
  // Refractory-lined bottom & horizontal reinforcing trunnion bands
  b.cylinder('darkSteel', 0.46, 0.46, 0.14, 16, { x: 0, y: 0.26, z: 0 });
  b.cylinder('steel', 0.58, 0.56, 0.09, 18, { x: 0, y: 0.72, z: 0 });
  b.cylinder('archTrim', 0.66, 0.65, 0.08, 18, { x: 0, y: 1.18, z: 0 });

  // Glowing molten metal bath inside the ladle + pouring lip on +Z
  b.cylinder('headlight', 0.53, 0.53, 0.08, 16, { x: 0, y: 1.06, z: 0 });
  b.cylinder('industrialOrange', 0.55, 0.55, 0.05, 16, { x: 0, y: 1.09, z: 0 });
  b.box('darkSteel', 0.26, 0.18, 0.24, { x: 0, y: 1.16, z: 0.64 });
  b.box('industrialOrange', 0.14, 0.06, 0.2, { x: 0, y: 1.24, z: 0.66 });

  // Side trunnion pins & heavy yellow overhead crane lifting bail
  b.cylinder('steel', 0.09, 0.09, 1.58, 10, { x: 0, y: 0.74, z: 0, rz: Math.PI * 0.5 });
  for (const sx of [-0.74, 0.74]) {
    b.box('safetyYellow', 0.1, 0.94, 0.14, { x: sx, y: 1.2, z: 0 });
  }
  b.box('safetyYellow', 1.58, 0.14, 0.16, { x: 0, y: 1.66, z: 0 });
  // Crane hook eye at center top
  addTorus(b, 'darkSteel', 0.1, 0.032, 8, 12, Math.PI * 2, { x: 0, y: 1.78, z: 0 });
}

/** 39. rollingMill — Прокатный стан (~3.25 x 1.56 x 1.86, along X) */
function buildRollingMill(b: ModelBuilder): void {
  // Continuous foundation base & roller table frames along X
  b.boxBase('archPlinth', 3.2, 0.12, 1.46, 0, 0, 0);
  for (const sz of [-0.46, 0.46]) {
    b.boxBase('navyDark', 3.12, 0.44, 0.1, 0, 0.12, sz);
  }
  // Entry and exit conveyor rollers
  for (let i = 0; i < 11; i += 1) {
    const rx = -1.38 + i * 0.276;
    b.cylinder('steel', 0.07, 0.07, 0.84, 10, { x: rx, y: 0.54, z: 0, rx: Math.PI * 0.5 });
  }

  // Two heavy rolling mill housing stands in the center
  for (const sx of [-0.46, 0.46]) {
    for (const sz of [-0.52, 0.52]) {
      b.boxBase('deepBlue', 0.34, 1.44, 0.22, sx, 0.12, sz);
    }
    b.boxBase('deepBlue', 0.34, 0.2, 1.24, sx, 1.38, 0);
    // Upper & lower steel work rolls
    b.cylinder('steel', 0.15, 0.15, 0.92, 14, { x: sx, y: 0.82, z: 0, rx: Math.PI * 0.5 });
    b.cylinder('steel', 0.15, 0.15, 0.92, 14, { x: sx, y: 0.48, z: 0, rx: Math.PI * 0.5 });
    // Yellow screwdown cylinders on top
    for (const sz of [-0.36, 0.36]) {
      b.cylinder('safetyYellow', 0.08, 0.08, 0.28, 10, { x: sx, y: 1.72, z: sz });
    }
  }

  // Glowing hot steel slab entering thick (-X) and exiting thinner (+X)
  b.box('industrialOrange', 1.12, 0.12, 0.62, { x: -0.98, y: 0.66, z: 0 });
  b.box('headlight', 0.92, 0.08, 0.64, { x: 0, y: 0.65, z: 0 });
  b.box('industrialOrange', 1.12, 0.045, 0.66, { x: 0.98, y: 0.635, z: 0 });

  // Drive gearbox on -Z & operator control pulpit on +Z
  b.boxBase('darkSteel', 1.24, 0.56, 0.36, 0, 0.12, -0.78);
  b.boxBase('archWhite', 0.46, 0.64, 0.24, 0, 0.12, 0.66);
  b.box('tealLight', 0.3, 0.16, 0.04, { x: 0, y: 0.62, z: 0.78 });
}

/** 40. steelCoil — Рулон стали (~1.72 x 1.42 x 1.54, eye facing +Z) */
function buildSteelCoil(b: ModelBuilder): void {
  // Heavy steel V-cradle skid with wooden protective chocks
  b.boxBase('navyDark', 1.64, 0.14, 1.32, 0, 0, 0);
  for (const sx of [-0.54, 0.54]) {
    b.box('safetyYellow', 0.24, 0.36, 1.18, { x: sx, y: 0.28, z: 0, rz: sx > 0 ? 0.48 : -0.48 });
    b.box('wood', 0.14, 0.12, 1.14, { x: sx * 0.76, y: 0.34, z: 0, rz: sx > 0 ? 0.48 : -0.48 });
  }

  // Main hollow rolled steel coil centered at y = 0.88, axis along Z (eye clearly visible on +Z)
  const cy = 0.88;
  addHollowCyl(b, 'steel', 0.64, 0.64, 0.28, 0.28, 1.04, 24, { x: 0, y: cy, z: 0, rx: Math.PI * 0.5 });

  // Subtle concentric wrap rings on both +Z and -Z faces for instant readability
  for (const sz of [-0.525, 0.525]) {
    addTorus(b, 'darkSteel', 0.39, 0.014, 6, 20, Math.PI * 2, { x: 0, y: cy, z: sz });
    addTorus(b, 'archLight', 0.51, 0.014, 6, 22, Math.PI * 2, { x: 0, y: cy, z: sz });
  }

  // 3 dark steel circumferential tension straps around the coil
  for (const sz of [-0.34, 0, 0.34]) {
    addHollowCyl(b, 'navyDark', 0.655, 0.655, 0.638, 0.638, 0.05, 24, { x: 0, y: cy, z: sz, rx: Math.PI * 0.5 });
  }

  // Shipping identification tag on +X/+Z flank
  b.box('archWhite', 0.03, 0.24, 0.32, { x: 0.66, y: cy + 0.04, z: 0.16 });
  b.box('industrialOrange', 0.035, 0.06, 0.24, { x: 0.665, y: cy + 0.1, z: 0.16 });
}

// ============================================================================
// REGISTRY & FACTORY (STRICTLY 40 KEYS)
// ============================================================================

const ENERGY_BUILDERS: Record<string, (b: ModelBuilder) => void> = {
  // Нефтедобыча (8)
  pumpjack: buildPumpjack,
  derrick: buildDerrick,
  wellhead: buildWellhead,
  oilPump: buildOilPump,
  separator: buildSeparator,
  pipeline: buildPipeline,
  valve: buildValve,
  flare: buildFlare,

  // НПЗ и нефтебаза (8)
  distiller: buildDistiller,
  heater: buildHeater,
  exchanger: buildExchanger,
  oilTank: buildOilTank,
  gasSphere: buildGasSphere,
  loadingArm: buildLoadingArm,
  tanker: buildTanker,
  tankCar: buildTankCar,

  // Энергетика (8)
  windTurbine: buildWindTurbine,
  solarPanel: buildSolarPanel,
  powerTower: buildPowerTower,
  transformer: buildTransformer,
  generator: buildGenerator,
  battery: buildBattery,
  coolingTower: buildCoolingTower,
  turbine: buildTurbine,

  // Химия и коммунальные системы (8)
  reactor: buildReactor,
  compressor: buildCompressor,
  filter: buildFilter,
  clarifier: buildClarifier,
  waterTower: buildWaterTower,
  boiler: buildBoiler,
  drums: buildDrums,
  ibc: buildIbc,

  // Добыча и металлургия (8)
  excavator: buildExcavator,
  dumpTruck: buildDumpTruck,
  crusher: buildCrusher,
  hopper: buildHopper,
  furnace: buildFurnace,
  ladle: buildLadle,
  rollingMill: buildRollingMill,
  steelCoil: buildSteelCoil,
};

export function createEnergyModel(kind: string): THREE.Group {
  const b = new ModelBuilder();
  const buildFn = ENERGY_BUILDERS[kind];
  if (buildFn) {
    buildFn(b);
  }
  return b.build(kind);
}
