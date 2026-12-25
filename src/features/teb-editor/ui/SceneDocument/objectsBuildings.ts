import type * as THREE from 'three';
import { ModelBuilder } from './objectsBuilder';

/**
 * Industrial factory hall (~4.0 x 3.0 footprint, facade on +Z)
 * with sawtooth roof bays, clerestory skylights, twin chimneys, loading gate, and bollards.
 */
export function createFactory(): THREE.Group {
  const b = new ModelBuilder();

  // Concrete plinth (4.0 x 3.0)
  b.boxBase('archPlinth', 4.0, 0.14, 3.0, 0, 0, 0);

  // Main architectural hall
  b.boxBase('archWhite', 3.74, 1.38, 2.66, 0, 0.14, -0.02);
  // Deep-blue lower wainscot band & upper roof fascia
  b.boxBase('deepBlue', 3.78, 0.24, 2.7, 0, 0.14, -0.02);
  b.boxBase('archTrim', 3.82, 0.09, 2.74, 0, 1.46, -0.02);

  // Corner pilasters
  for (const sx of [-1.86, 1.86]) {
    for (const sz of [-1.34, 1.3]) {
      b.boxBase('archLight', 0.12, 1.38, 0.12, sx, 0.14, sz);
    }
  }

  // Sawtooth roof: 4 bays along X with vertical dark-glass clerestory windows facing +X
  const bayCount = 4;
  const bayW = 0.9;
  const startX = -1.8;
  const roofY = 1.55;
  const peakH = 0.56;
  const roofDepth = 2.58;

  for (let i = 0; i < bayCount; i += 1) {
    const x0 = startX + i * bayW;
    const cx = x0 + bayW * 0.5;
    b.extrudeZ(
      'archLight',
      [
        [-bayW * 0.5, 0],
        [bayW * 0.5, 0],
        [bayW * 0.5, peakH],
      ],
      roofDepth,
      { x: cx, y: roofY, z: -0.02 },
    );
    // Clerestory skylight glass on the vertical +X face of each bay
    b.box('darkGlass', 0.03, peakH * 0.68, roofDepth - 0.2, {
      x: x0 + bayW + 0.005,
      y: roofY + peakH * 0.46,
      z: -0.02,
    });
    // Vertical mullion dividers
    for (const mz of [-0.75, 0, 0.75]) {
      b.box('archTrim', 0.04, peakH * 0.72, 0.05, {
        x: x0 + bayW + 0.01,
        y: roofY + peakH * 0.46,
        z: -0.02 + mz,
      });
    }
  }

  // Twin industrial chimneys at rear-left (-X, -Z)
  const stacks: ReadonlyArray<{ x: number; z: number; h: number; r: number }> = [
    { x: -1.46, z: -1.12, h: 2.72, r: 0.16 },
    { x: -1.04, z: -1.12, h: 2.34, r: 0.13 },
  ];
  for (const s of stacks) {
    b.boxBase('archPlinth', s.r * 2.7, 0.24, s.r * 2.7, s.x, 0.14, s.z);
    b.cylinder('archLight', s.r * 0.82, s.r, s.h - 0.14, 10, { x: s.x, y: 0.14 + (s.h - 0.14) * 0.5, z: s.z });
    // Industrial orange warning bands near top
    b.cylinder('industrialOrange', s.r * 0.85, s.r * 0.87, 0.18, 10, { x: s.x, y: s.h - 0.24, z: s.z });
    b.cylinder('darkSteel', s.r * 0.9, s.r * 0.9, 0.07, 10, { x: s.x, y: s.h, z: s.z });
  }

  // Front facade (+Z, wall face at z = 1.31)
  // Wide industrial roller gate
  b.boxBase('deepBlue', 1.36, 1.12, 0.1, -0.58, 0.14, 1.32);
  b.boxBase('archLight', 1.18, 1.02, 0.06, -0.58, 0.14, 1.35);
  // Horizontal roller shutter slats
  for (let y = 0.28; y <= 1.06; y += 0.16) {
    b.box('archTrim', 1.16, 0.025, 0.075, { x: -0.58, y, z: 1.355 });
  }
  // Entrance canopy above loading gate
  b.box('deepBlue', 1.54, 0.08, 0.42, { x: -0.58, y: 1.3, z: 1.48 });
  // Safety bollards flanking gate
  b.bollard(-1.32, 0.14, 1.44, 0.34, 0.042);
  b.bollard(0.16, 0.14, 1.44, 0.34, 0.042);

  // Personnel door on right front
  b.boxBase('teal', 0.46, 0.84, 0.08, 1.36, 0.14, 1.32);
  b.boxBase('darkGlass', 0.3, 0.36, 0.09, 1.36, 0.56, 1.325);
  b.box('archTrim', 0.56, 0.06, 0.24, { x: 1.36, y: 1.02, z: 1.4 });

  // Front industrial windows
  for (const wx of [0.5, 0.92]) {
    b.box('darkGlass', 0.34, 0.44, 0.06, { x: wx, y: 0.96, z: 1.32 });
    b.box('archTrim', 0.38, 0.04, 0.08, { x: wx, y: 0.73, z: 1.325 });
  }

  // Side windows (-X and +X walls)
  for (const wz of [-0.72, 0, 0.72]) {
    b.box('darkGlass', 0.06, 0.42, 0.48, { x: -1.87, y: 0.96, z: wz });
    b.box('darkGlass', 0.06, 0.42, 0.48, { x: 1.87, y: 0.96, z: wz });
  }

  // External HVAC & ductwork on +X side
  b.boxBase('darkSteel', 0.26, 0.56, 0.64, 1.92, 0.14, -0.82);
  b.cylinder('steel', 0.06, 0.06, 0.92, 8, { x: 1.94, y: 1.14, z: -0.82 });

  return b.build('factory');
}

/**
 * Logistics warehouse hangar (~4.0 x 3.0 footprint, facade on +Z)
 * with pitched gable roof, twin loading docks, bumpers, bollards, and rooftop vents.
 */
export function createWarehouse(): THREE.Group {
  const b = new ModelBuilder();

  // Concrete plinth with front loading apron
  b.boxBase('archPlinth', 4.0, 0.14, 3.0, 0, 0, 0);

  // Main hangar hall
  b.boxBase('archWhite', 3.76, 1.28, 2.54, 0, 0.14, -0.08);
  // Deep-blue lower cladding band
  b.boxBase('deepBlue', 3.8, 0.32, 2.58, 0, 0.14, -0.08);

  // Vertical ribbed facade pilasters
  for (const px of [-1.86, -1.24, -0.62, 0, 0.62, 1.24, 1.86]) {
    b.boxBase('archLight', 0.08, 1.28, 0.08, px, 0.14, -1.36);
  }

  // Gabled roof (triangular prism extruded along X)
  const roofH = 0.68;
  const roofHalfD = 1.38;
  b.extrudeZ(
    'archLight',
    [
      [-roofHalfD, 0],
      [roofHalfD, 0],
      [0, roofH],
    ],
    3.86,
    { x: 0, y: 1.42, z: -0.08, ry: Math.PI * 0.5 },
  );
  // Steel ridge cap & eave trim
  b.box('deepBlue', 3.9, 0.08, 0.16, { x: 0, y: 2.1, z: -0.08 });
  b.box('archTrim', 3.9, 0.07, 0.08, { x: 0, y: 1.42, z: 1.28 });
  b.box('archTrim', 3.9, 0.07, 0.08, { x: 0, y: 1.42, z: -1.44 });

  // Roof skylight strips on front slope
  const slopeAngle = Math.atan2(roofH, roofHalfD);
  for (const sx of [-1.05, 0, 1.05]) {
    b.box('darkGlass', 0.72, 0.04, 0.36, { x: sx, y: 1.78, z: 0.54, rx: slopeAngle });
    b.box('darkGlass', 0.72, 0.04, 0.36, { x: sx, y: 1.78, z: -0.7, rx: -slopeAngle });
  }

  // Rooftop exhaust vents
  for (const vx of [-0.7, 0.7]) {
    b.cylinder('steel', 0.12, 0.1, 0.18, 8, { x: vx, y: 2.2, z: -0.08 });
    b.cylinder('darkSteel', 0.16, 0.16, 0.05, 8, { x: vx, y: 2.3, z: -0.08 });
  }

  // Front loading bays (+Z, wall face at z = 1.19)
  for (const bx of [-1.05, 0.18]) {
    b.boxBase('deepBlue', 1.06, 1.04, 0.08, bx, 0.14, 1.21);
    b.boxBase('archLight', 0.92, 0.94, 0.06, bx, 0.14, 1.23);
    for (let y = 0.28; y <= 0.96; y += 0.17) {
      b.box('archTrim', 0.9, 0.025, 0.075, { x: bx, y, z: 1.235 });
    }
    // Rubber dock bumpers
    b.boxBase('rubber', 0.08, 0.24, 0.12, bx - 0.5, 0.14, 1.28);
    b.boxBase('rubber', 0.08, 0.24, 0.12, bx + 0.5, 0.14, 1.28);
  }

  // Continuous loading dock canopy
  b.box('deepBlue', 2.48, 0.08, 0.44, { x: -0.44, y: 1.26, z: 1.4 });
  // Safety bollards
  b.bollard(-1.66, 0.14, 1.38, 0.34, 0.04);
  b.bollard(-0.44, 0.14, 1.38, 0.34, 0.04);
  b.bollard(0.78, 0.14, 1.38, 0.34, 0.04);

  // Side office section on right front (+X, +Z)
  b.boxBase('teal', 0.42, 0.78, 0.08, 1.46, 0.14, 1.21);
  b.box('darkGlass', 0.46, 0.36, 0.08, { x: 1.08, y: 0.92, z: 1.21 });

  return b.build('warehouse');
}

/**
 * Hospital / medical pavilion (~4.0 x 3.0 footprint, facade on +Z)
 * with clean white-gray facade, entrance portico, red medical cross emblem, and roof pad.
 */
export function createHospital(): THREE.Group {
  const b = new ModelBuilder();

  // Architectural plinth & front entry ramp/steps
  b.boxBase('archPlinth', 4.0, 0.14, 3.0, 0, 0, 0);
  b.boxBase('archLight', 1.48, 0.05, 0.5, 0, 0.14, 1.22);

  // Main two-story white pavilion
  b.boxBase('archWhite', 3.68, 1.76, 2.34, 0, 0.14, -0.1);
  // Crisp teal horizontal accent band & roof parapet
  b.boxBase('teal', 3.74, 0.1, 2.4, 0, 1.02, -0.1);
  b.boxBase('archLight', 3.78, 0.12, 2.44, 0, 1.84, -0.1);

  // Rooftop mechanical penthouse (left-rear)
  b.boxBase('archLight', 1.46, 0.44, 1.18, -0.92, 1.94, -0.32);
  b.boxBase('archTrim', 1.52, 0.06, 1.24, -0.92, 2.38, -0.32);

  // Roof helipad / medical cross marker (right side, readable from top-down)
  b.cylinder('archTrim', 0.56, 0.56, 0.04, 16, { x: 0.96, y: 1.98, z: -0.1 });
  b.cylinder('archWhite', 0.48, 0.48, 0.045, 16, { x: 0.96, y: 1.985, z: -0.1 });
  b.box('medicalRed', 0.48, 0.055, 0.15, { x: 0.96, y: 1.995, z: -0.1 });
  b.box('medicalRed', 0.15, 0.055, 0.48, { x: 0.96, y: 1.995, z: -0.1 });

  // Front entrance portico (+Z, wall face at z = 1.07)
  b.box('archLight', 1.38, 0.14, 0.64, { x: 0, y: 0.96, z: 1.36 });
  b.box('teal', 1.42, 0.05, 0.68, { x: 0, y: 1.04, z: 1.36 });
  // Portico columns
  b.boxBase('archWhite', 0.12, 0.78, 0.12, -0.58, 0.14, 1.58);
  b.boxBase('archWhite', 0.12, 0.78, 0.12, 0.58, 0.14, 1.58);

  // Wide glass double entrance doors
  b.boxBase('teal', 0.88, 0.76, 0.08, 0, 0.14, 1.08);
  b.boxBase('darkGlass', 0.74, 0.68, 0.09, 0, 0.18, 1.09);
  b.box('archWhite', 0.04, 0.68, 0.1, { x: 0, y: 0.52, z: 1.095 });

  // Prominent medical cross emblem on upper front facade (+Z)
  b.box('archWhite', 0.76, 0.64, 0.08, { x: 0, y: 1.48, z: 1.1 });
  b.box('medicalRed', 0.46, 0.15, 0.1, { x: 0, y: 1.48, z: 1.12 });
  b.box('medicalRed', 0.15, 0.46, 0.1, { x: 0, y: 1.48, z: 1.12 });

  // Neat two-story window grid on left and right wings (+Z)
  for (const wx of [-1.42, -0.96, 0.96, 1.42]) {
    b.box('darkGlass', 0.34, 0.4, 0.06, { x: wx, y: 0.62, z: 1.08 });
    b.box('darkGlass', 0.34, 0.4, 0.06, { x: wx, y: 1.46, z: 1.08 });
  }

  // Side windows (-X and +X)
  for (const wz of [-0.74, -0.1, 0.54]) {
    b.box('darkGlass', 0.06, 0.38, 0.42, { x: -1.85, y: 0.62, z: wz });
    b.box('darkGlass', 0.06, 0.38, 0.42, { x: -1.85, y: 1.46, z: wz });
    b.box('darkGlass', 0.06, 0.38, 0.42, { x: 1.85, y: 0.62, z: wz });
    b.box('darkGlass', 0.06, 0.38, 0.42, { x: 1.85, y: 1.46, z: wz });
  }

  return b.build('hospital');
}
