import type * as THREE from 'three';
import { ModelBuilder, type MaterialKey } from './objectsBuilder';

type FoodModelKind =
  | 'greenhouse'
  | 'barn'
  | 'combine'
  | 'grainCart'
  | 'grainMill'
  | 'produceBin'
  | 'field'
  | 'milkTank'
  | 'flourSacks'
  | 'kneader'
  | 'divider'
  | 'proofer'
  | 'breadOven'
  | 'breadRack'
  | 'chocolate'
  | 'cakes'
  | 'pasteurizer'
  | 'cheeseVat'
  | 'cheeseRack'
  | 'brewKettle'
  | 'fermenter'
  | 'bottler'
  | 'capper'
  | 'bottleCrate'
  | 'washer'
  | 'cutter'
  | 'weigher'
  | 'bagger'
  | 'labeler'
  | 'sealer'
  | 'freezer'
  | 'reefer'
  | 'stove'
  | 'fryer'
  | 'grill'
  | 'hood'
  | 'sink'
  | 'dishwasher'
  | 'coffee'
  | 'buffet';

type ModelPartBuilder = (b: ModelBuilder) => void;

const HALF_PI = Math.PI * 0.5;

/** 4 tubular legs with rubber feet standing on y = 0. */
function addCornerLegs(b: ModelBuilder, halfX: number, halfZ: number, height: number, radius = 0.032, mat: MaterialKey = 'steel'): void {
  for (const lx of [-halfX, halfX]) {
    for (const lz of [-halfZ, halfZ]) {
      b.cylinder('rubber', radius * 1.25, radius * 1.35, 0.03, 8, { x: lx, y: 0.015, z: lz });
      b.cylinder(mat, radius, radius, height - 0.03, 8, {
        x: lx,
        y: 0.03 + (height - 0.03) * 0.5,
        z: lz,
      });
    }
  }
}

/** Compact HMI control panel with glowing screen and red E-stop. */
function addControlPanel(b: ModelBuilder, x: number, y: number, z: number, ry = 0, scale = 1): void {
  const w = 0.32 * scale;
  const h = 0.42 * scale;
  const d = 0.1 * scale;
  b.box('navyDark', w, h, d, { x, y, z, ry });
  b.box('tealLight', w * 0.72, h * 0.42, 0.02, {
    x: x + Math.sin(ry) * (d * 0.52),
    y: y + h * 0.16,
    z: z + Math.cos(ry) * (d * 0.52),
    ry,
  });
  b.cylinder('medicalRed', 0.028 * scale, 0.028 * scale, 0.03, 8, {
    x: x + Math.sin(ry) * (d * 0.55) + Math.cos(ry) * (w * 0.24),
    y: y - h * 0.24,
    z: z + Math.cos(ry) * (d * 0.55) - Math.sin(ry) * (w * 0.24),
    rx: HALF_PI,
    rz: -ry,
  });
}

/** Compact conveyor section oriented along X with legs, side rails, and dark belt. */
function addConveyorBed(b: ModelBuilder, length: number, width: number, beltTopY: number, railMat: MaterialKey = 'steel'): void {
  const halfX = length * 0.44;
  const halfZ = width * 0.42;
  addCornerLegs(b, halfX, halfZ, beltTopY - 0.08, 0.028, 'darkSteel');
  b.box('darkSteel', 0.04, 0.04, width * 0.84, { x: -halfX, y: beltTopY * 0.35, z: 0 });
  b.box('darkSteel', 0.04, 0.04, width * 0.84, { x: halfX, y: beltTopY * 0.35, z: 0 });

  for (const sz of [-width * 0.5, width * 0.5]) {
    b.box(railMat, length, 0.1, 0.05, { x: 0, y: beltTopY - 0.05, z: sz });
  }
  b.box('rubber', length - 0.06, 0.04, width - 0.08, { x: 0, y: beltTopY - 0.02, z: 0 });
  b.cylinder('steel', 0.04, 0.04, width - 0.06, 8, {
    x: -length * 0.5 + 0.03,
    y: beltTopY - 0.04,
    z: 0,
    rx: HALF_PI,
  });
  b.cylinder('steel', 0.04, 0.04, width - 0.06, 8, {
    x: length * 0.5 - 0.03,
    y: beltTopY - 0.04,
    z: 0,
    rx: HALF_PI,
  });
}

/** Vertical beverage bottle standing on yBottom. */
function addBottle(b: ModelBuilder, x: number, yBottom: number, z: number, bodyMat: MaterialKey, capMat: MaterialKey, scale = 1): void {
  const bodyH = 0.2 * scale;
  const neckH = 0.09 * scale;
  const r = 0.045 * scale;
  b.cylinder(bodyMat, r, r, bodyH, 8, { x, y: yBottom + bodyH * 0.5, z });
  b.cylinder(bodyMat, r * 0.42, r, 0.05 * scale, 8, {
    x,
    y: yBottom + bodyH + 0.025 * scale,
    z,
  });
  b.cylinder(bodyMat, r * 0.4, r * 0.42, neckH, 8, {
    x,
    y: yBottom + bodyH + 0.05 * scale + neckH * 0.5,
    z,
  });
  b.cylinder(capMat, r * 0.48, r * 0.48, 0.03 * scale, 8, {
    x,
    y: yBottom + bodyH + 0.05 * scale + neckH + 0.015 * scale,
    z,
  });
}

// ============================================================================
// 1. ФЕРМА И СЫРЬЁ (8)
// ============================================================================

/** 1. greenhouse — Теплица (~3.1 x 2.1 x 1.95) */
function buildGreenhouse(b: ModelBuilder): void {
  // Concrete perimeter plinth
  b.boxBase('archPlinth', 3.1, 0.16, 2.06, 0, 0, 0);

  // Two interior soil beds with leafy tomato rows visible inside
  for (const bz of [-0.52, 0.52]) {
    b.boxBase('wood', 2.72, 0.14, 0.56, 0, 0.16, bz);
    b.boxBase('bark', 2.64, 0.06, 0.48, 0, 0.28, bz);
    for (let i = 0; i < 6; i += 1) {
      const px = -1.1 + i * 0.44;
      b.icosahedron(i % 2 === 0 ? 'foliage' : 'foliageLight', 0.18, 0, { x: px, y: 0.48, z: bz });
      b.sphere('medicalRed', 0.045, 6, 6, { x: px + 0.06, y: 0.52, z: bz + 0.1 });
      b.sphere('medicalRed', 0.04, 6, 6, { x: px - 0.07, y: 0.46, z: bz - 0.08 });
    }
  }
  // Center concrete walkway
  b.boxBase('archLight', 2.84, 0.03, 0.42, 0, 0.16, 0);

  // Arched steel ribs along X (profile in XY extruded along Z? Here arch spans Z, so ribs are along Z)
  const archProfile: Array<readonly [number, number]> = [
    [-1.0, 0.16],
    [-1.0, 1.08],
    [-0.78, 1.56],
    [-0.36, 1.84],
    [0, 1.92],
    [0.36, 1.84],
    [0.78, 1.56],
    [1.0, 1.08],
    [1.0, 0.16],
    [0.92, 0.16],
    [0.92, 1.06],
    [0.72, 1.5],
    [0.33, 1.76],
    [0, 1.84],
    [-0.33, 1.76],
    [-0.72, 1.5],
    [-0.92, 1.06],
    [-0.92, 0.16],
  ];

  // 5 arched structural ribs rotated so arch spans Z and repeats along X
  for (const rx of [-1.48, -0.74, 0, 0.74, 1.48]) {
    b.extrudeZ('archWhite', archProfile, 0.06, { x: rx, y: 0, z: 0, ry: HALF_PI });
  }

  // Longitudinal purlins & ridge bar
  b.box('steel', 3.04, 0.05, 0.06, { x: 0, y: 1.88, z: 0 });
  for (const sz of [-0.96, 0.96]) {
    b.box('steel', 3.04, 0.05, 0.05, { x: 0, y: 1.06, z: sz });
  }
  for (const sz of [-0.74, 0.74]) {
    b.box('steel', 3.04, 0.04, 0.04, { x: 0, y: 1.52, z: sz });
  }

  // Glazed upper roof panels (angled glass strips leaving sides partly open so plants read clearly)
  b.box('darkGlass', 2.94, 0.03, 0.82, { x: 0, y: 1.7, z: -0.4, rx: -0.44 });
  b.box('darkGlass', 2.94, 0.03, 0.82, { x: 0, y: 1.7, z: 0.4, rx: 0.44 });
  // Raised roof vent flap
  b.box('archWhite', 0.96, 0.04, 0.36, { x: 0.3, y: 1.98, z: 0.12, rx: 0.25 });

  // Front facade (+Z) door frame & glass header
  b.boxBase('archWhite', 0.07, 1.38, 0.07, -0.34, 0.16, 1.0);
  b.boxBase('archWhite', 0.07, 1.38, 0.07, 0.34, 0.16, 1.0);
  b.box('archWhite', 0.74, 0.07, 0.07, { x: 0, y: 1.5, z: 1.0 });
  b.box('darkGlass', 0.6, 1.24, 0.03, { x: 0, y: 0.82, z: 1.0 });
  b.box('steel', 0.03, 0.2, 0.06, { x: 0.22, y: 0.84, z: 1.03 });
}

/** 2. barn — Коровник (~3.3 x 2.3 x 2.55) */
function buildBarn(b: ModelBuilder): void {
  // Foundation pad
  b.boxBase('archPlinth', 3.26, 0.14, 2.26, 0, 0, 0);

  // Gambrel barn main body extruded along Z
  const barnSection: Array<readonly [number, number]> = [
    [-1.18, 0.14],
    [-1.18, 1.28],
    [-0.92, 1.92],
    [0, 2.32],
    [0.92, 1.92],
    [1.18, 1.28],
    [1.18, 0.14],
  ];
  b.extrudeZ('medicalRed', barnSection, 2.08, { x: -0.28, y: 0, z: 0 });

  // Gambrel roof plates overhanging slightly
  const roofPlates: ReadonlyArray<readonly [number, number, number, number]> = [
    [-1.08, 1.62, 0.76, -1.16],
    [-0.48, 2.15, 1.04, -0.4],
    [0.48, 2.15, 1.04, 0.4],
    [1.08, 1.62, 0.76, 1.16],
  ];
  for (const [rx, ry, rw, rz] of roofPlates) {
    b.box('darkSteel', rw, 0.07, 2.24, { x: -0.28 + rx, y: ry, z: 0, rz });
  }

  // White corner trim posts
  for (const cx of [-1.45, 0.89]) {
    for (const cz of [-1.02, 1.02]) {
      b.boxBase('archWhite', 0.08, 1.14, 0.08, cx, 0.14, cz);
    }
  }

  // Front double barn doors with white X-bracing (+Z)
  b.boxBase('archWhite', 1.18, 1.12, 0.06, -0.28, 0.14, 1.05);
  b.boxBase('medicalRed', 0.48, 0.96, 0.04, -0.56, 0.22, 1.07);
  b.boxBase('medicalRed', 0.48, 0.96, 0.04, 0.0, 0.22, 1.07);
  for (const dx of [-0.56, 0.0]) {
    b.box('archWhite', 0.05, 0.98, 0.05, { x: dx, y: 0.7, z: 1.08, rz: 0.46 });
    b.box('archWhite', 0.05, 0.98, 0.05, { x: dx, y: 0.7, z: 1.08, rz: -0.46 });
  }

  // Upper hayloft window (+Z)
  b.box('archWhite', 0.52, 0.44, 0.06, { x: -0.28, y: 1.72, z: 1.05 });
  b.box('darkGlass', 0.38, 0.32, 0.05, { x: -0.28, y: 1.72, z: 1.07 });

  // Roof cupola ventilator
  b.boxBase('archWhite', 0.42, 0.28, 0.42, -0.28, 2.24, 0);
  b.cone('darkSteel', 0.34, 0.22, 4, { x: -0.28, y: 2.63, z: 0, ry: Math.PI * 0.25 });

  // Side feed silo attached on +X
  b.cylinder('steel', 0.44, 0.44, 1.98, 12, { x: 1.24, y: 1.13, z: -0.26 });
  b.sphere('archLight', 0.44, 12, 8, { x: 1.24, y: 2.12, z: -0.26 });
  b.cylinder('archTrim', 0.46, 0.46, 0.06, 12, { x: 1.24, y: 1.48, z: -0.26 });
  b.cylinder('archTrim', 0.46, 0.46, 0.06, 12, { x: 1.24, y: 0.82, z: -0.26 });
}

/** 3. combine — Зерноуборочный комбайн (~3.25 x 2.05 x 2.1, along +X) */
function buildCombine(b: ModelBuilder): void {
  // Large front drive wheels (+X) & smaller rear steer wheels (-X)
  b.wheelZ(0.32, 0.64, 0.42, 0.26);
  b.wheelZ(0.32, -0.64, 0.42, 0.26);
  b.wheelZ(-1.02, 0.56, 0.28, 0.2);
  b.wheelZ(-1.02, -0.56, 0.28, 0.2);

  // Main chassis & green harvester body
  b.boxBase('darkSteel', 2.06, 0.22, 1.06, -0.32, 0.34, 0);
  b.boxBase('foliage', 1.92, 0.72, 1.16, -0.4, 0.56, 0);
  // Signature yellow side stripe & rear engine louver
  b.box('safetyYellow', 1.94, 0.14, 1.18, { x: -0.4, y: 0.94, z: 0 });
  b.box('darkSteel', 0.12, 0.44, 0.92, { x: -1.36, y: 0.88, z: 0 });

  // Open grain hopper on top filled with golden grain
  b.boxBase('foliage', 1.18, 0.42, 1.12, -0.44, 1.28, 0);
  b.box('safetyYellow', 1.04, 0.18, 0.98, { x: -0.44, y: 1.66, z: 0 });
  b.box('cardboard', 0.76, 0.12, 0.72, { x: -0.44, y: 1.76, z: 0 });

  // Elevated panoramic operator cab (+X)
  b.boxBase('foliage', 0.78, 0.74, 0.96, 0.42, 1.18, 0);
  b.box('darkGlass', 0.72, 0.52, 0.88, { x: 0.48, y: 1.56, z: 0 });
  b.boxBase('archWhite', 0.86, 0.08, 1.02, 0.42, 1.92, 0);
  b.cylinder('industrialOrange', 0.055, 0.06, 0.1, 8, { x: 0.38, y: 2.05, z: 0 });
  // Cab headlights
  b.box('headlight', 0.04, 0.08, 0.14, { x: 0.84, y: 1.94, z: 0.3 });
  b.box('headlight', 0.04, 0.08, 0.14, { x: 0.84, y: 1.94, z: -0.3 });

  // Feeder house throat angled down to header
  b.box('darkSteel', 0.68, 0.34, 0.64, { x: 0.88, y: 0.64, z: 0, rz: -0.42 });

  // Wide front grain header & rotating yellow reel (+X)
  b.boxBase('industrialOrange', 0.44, 0.36, 2.02, 1.32, 0.18, 0);
  b.box('steel', 0.14, 0.06, 2.04, { x: 1.56, y: 0.21, z: 0 });
  // Reel axle & 4 horizontal tine bars
  b.cylinder('darkSteel', 0.045, 0.045, 1.96, 8, { x: 1.38, y: 0.68, z: 0, rx: HALF_PI });
  for (let i = 0; i < 4; i += 1) {
    const angle = (i * Math.PI) / 2;
    b.box('safetyYellow', 0.04, 0.04, 1.92, {
      x: 1.38 + Math.cos(angle) * 0.2,
      y: 0.68 + Math.sin(angle) * 0.2,
      z: 0,
    });
  }
  for (const dz of [-0.94, 0, 0.94]) {
    b.cylinder('safetyYellow', 0.22, 0.22, 0.03, 8, { x: 1.38, y: 0.68, z: dz, rx: HALF_PI });
  }

  // Unloading auger pipe extending back-left
  b.cylinder('steel', 0.085, 0.085, 1.35, 8, {
    x: -0.78,
    y: 1.72,
    z: -0.64,
    rz: 1.28,
    ry: 0.35,
  });
}

/** 4. grainCart — Зерновоз (~3.15 x 1.32 x 1.82, along +X) */
function buildGrainCart(b: ModelBuilder): void {
  // 6 heavy truck wheels
  for (const wx of [0.96, -0.34, -0.94]) {
    b.wheelZ(wx, 0.52, 0.25, 0.16);
    b.wheelZ(wx, -0.52, 0.25, 0.16);
  }

  // Chassis frame & fuel tank
  b.boxBase('darkSteel', 2.86, 0.16, 0.86, 0.04, 0.28, 0);
  b.cylinder('steel', 0.12, 0.12, 0.56, 8, { x: 0.26, y: 0.34, z: 0.48, rz: HALF_PI });

  // Front cab (+X)
  b.boxBase('deepBlue', 0.88, 0.94, 1.12, 1.02, 0.44, 0);
  b.boxBase('archWhite', 0.82, 0.12, 1.06, 1.0, 1.38, 0);
  b.box('darkGlass', 0.06, 0.42, 0.96, { x: 1.46, y: 1.06, z: 0 });
  b.box('darkGlass', 0.42, 0.38, 1.14, { x: 1.08, y: 1.06, z: 0 });
  // Grille, bumper & headlights
  b.box('darkSteel', 0.06, 0.28, 0.72, { x: 1.46, y: 0.68, z: 0 });
  b.boxBase('archTrim', 0.16, 0.16, 1.18, 1.46, 0.36, 0);
  b.box('headlight', 0.05, 0.1, 0.16, { x: 1.47, y: 0.62, z: 0.4 });
  b.box('headlight', 0.05, 0.1, 0.16, { x: 1.47, y: 0.62, z: -0.4 });

  // High-walled orange grain hopper body (-X)
  b.boxBase('industrialOrange', 1.94, 0.92, 1.24, -0.52, 0.48, 0);
  // Structural vertical side ribs
  for (const rx of [-1.24, -0.76, -0.28, 0.2]) {
    b.box('archTrim', 0.06, 0.88, 1.28, { x: rx, y: 0.94, z: 0 });
  }
  // Top rim & rolled tarp bar
  b.box('archLight', 1.98, 0.06, 1.28, { x: -0.52, y: 1.42, z: 0 });
  b.cylinder('navyDark', 0.055, 0.055, 1.96, 8, { x: -0.52, y: 1.46, z: -0.62, rz: HALF_PI });

  // Mounded golden grain heap inside body
  const grainHeap: Array<readonly [number, number]> = [
    [-0.9, 0],
    [-0.64, 0.32],
    [0.64, 0.32],
    [0.9, 0],
  ];
  b.extrudeZ('safetyYellow', grainHeap, 1.12, { x: -0.52, y: 1.42, z: 0 });
  b.box('cardboard', 1.1, 0.08, 0.86, { x: -0.52, y: 1.76, z: 0 });
}

/** 5. grainMill — Мукомольная мельница (~2.15 x 1.7 x 2.75) */
function buildGrainMill(b: ModelBuilder): void {
  // Steel base plinth
  b.boxBase('navyDark', 1.96, 0.16, 1.54, 0, 0, 0);

  // Twin roller-mill cabinet on left (-X)
  b.boxBase('archWhite', 1.06, 1.16, 1.18, -0.36, 0.16, 0);
  b.boxBase('deepBlue', 1.1, 0.14, 1.22, -0.36, 1.24, 0);
  // Twin inspection doors & flour spout on +Z
  for (const dx of [-0.62, -0.1]) {
    b.box('steel', 0.38, 0.56, 0.06, { x: dx, y: 0.84, z: 0.6 });
    b.box('darkGlass', 0.24, 0.18, 0.04, { x: dx, y: 0.96, z: 0.63 });
  }
  b.box('steel', 0.24, 0.22, 0.24, { x: -0.36, y: 0.34, z: 0.68 });
  // Flour sack under discharge chute
  b.cylinder('skin', 0.18, 0.22, 0.34, 8, { x: -0.36, y: 0.17, z: 0.72 });

  // Overhead grain feed hopper & sight glass
  b.cylinder('steel', 0.44, 0.18, 0.56, 10, { x: -0.36, y: 1.66, z: 0 });
  b.cylinder('safetyYellow', 0.38, 0.38, 0.08, 10, { x: -0.36, y: 1.94, z: 0 });
  b.cylinder('darkGlass', 0.14, 0.14, 0.22, 10, { x: -0.36, y: 2.08, z: 0 });

  // Vertical cyclone dust separator on right (+X)
  b.cylinder('steel', 0.04, 0.04, 1.56, 8, { x: 0.36, y: 0.94, z: -0.36 });
  b.cylinder('steel', 0.04, 0.04, 1.56, 8, { x: 0.88, y: 0.94, z: 0.28 });
  b.cylinder('teal', 0.36, 0.09, 0.74, 12, { x: 0.62, y: 1.06, z: -0.04 });
  b.cylinder('teal', 0.36, 0.36, 0.84, 12, { x: 0.62, y: 1.85, z: -0.04 });
  b.cylinder('steel', 0.16, 0.16, 0.44, 10, { x: 0.62, y: 2.49, z: -0.04 });

  // Pneumatic transfer pipe arching between mill and cyclone
  b.cylinder('steel', 0.075, 0.075, 1.04, 8, { x: 0.12, y: 2.28, z: -0.04, rz: HALF_PI });
  b.cylinder('steel', 0.075, 0.075, 0.36, 8, { x: -0.36, y: 2.16, z: -0.04 });

  addControlPanel(b, 0.64, 0.96, 0.56, 0, 0.9);
}

/** 6. produceBin — Ящик овощей (~1.38 x 1.18 x 1.05) */
function buildProduceBin(b: ModelBuilder): void {
  // Pallet runners
  for (const rz of [-0.46, 0, 0.46]) {
    b.boxBase('cardboardDark', 1.32, 0.1, 0.12, 0, 0, rz);
  }
  b.boxBase('wood', 1.32, 0.05, 1.12, 0, 0.1, 0);

  // Corner posts
  for (const cx of [-0.61, 0.61]) {
    for (const cz of [-0.51, 0.51]) {
      b.boxBase('cardboardDark', 0.09, 0.72, 0.09, cx, 0.15, cz);
    }
  }
  // Horizontal wooden slats with air gaps
  for (const sy of [0.24, 0.44, 0.64, 0.8]) {
    b.box('wood', 1.32, 0.12, 0.05, { x: 0, y: sy, z: 0.53 });
    b.box('wood', 1.32, 0.12, 0.05, { x: 0, y: sy, z: -0.53 });
    b.box('wood', 0.05, 0.12, 1.1, { x: -0.63, y: sy, z: 0 });
    b.box('wood', 0.05, 0.12, 1.1, { x: 0.63, y: sy, z: 0 });
  }

  // Interior produce bed & colorful mound of vegetables
  b.boxBase('bark', 1.16, 0.56, 0.96, 0, 0.16, 0);
  const veggies: ReadonlyArray<readonly [MaterialKey, number, number, number, number]> = [
    ['medicalRed', -0.36, 0.82, 0.24, 0.16],
    ['medicalRed', -0.14, 0.88, 0.3, 0.14],
    ['industrialOrange', 0.18, 0.86, 0.22, 0.18],
    ['industrialOrange', 0.42, 0.82, 0.16, 0.15],
    ['foliageLight', -0.34, 0.86, -0.18, 0.19],
    ['foliage', -0.02, 0.92, -0.12, 0.18],
    ['safetyYellow', 0.3, 0.88, -0.22, 0.15],
    ['medicalRed', 0.04, 0.95, 0.08, 0.14],
    ['foliageLight', 0.36, 0.84, -0.02, 0.14],
    ['safetyYellow', -0.24, 0.9, 0.04, 0.13],
  ];
  for (const [mat, vx, vy, vz, r] of veggies) {
    b.icosahedron(mat, r, 1, { x: vx, y: vy, z: vz });
  }
}

/** 7. field — Поле зерновых (~3.3 x 2.3 x 0.95) */
function buildField(b: ModelBuilder): void {
  // Fertile dark soil slab with grassy border strip
  b.boxBase('bark', 3.24, 0.14, 2.24, 0, 0, 0);
  b.boxBase('foliage', 3.32, 0.1, 0.14, 0, 0, 1.12);
  b.boxBase('foliage', 3.32, 0.1, 0.14, 0, 0, -1.12);

  // Plowed soil furrows & dense golden wheat rows
  const rowZs = [-0.82, -0.49, -0.16, 0.17, 0.5, 0.83];
  for (let r = 0; r < rowZs.length; r += 1) {
    const rz = rowZs[r];
    b.boxBase('cardboardDark', 3.06, 0.08, 0.18, 0, 0.14, rz);
    for (let i = 0; i < 10; i += 1) {
      const wx = -1.36 + i * 0.3 + ((r % 2) * 0.06 - 0.03);
      const h = 0.48 + ((i + r) % 3) * 0.08;
      b.boxBase('cardboard', 0.22, h * 0.55, 0.14, wx, 0.2, rz);
      b.boxBase('safetyYellow', 0.24, h * 0.5, 0.16, wx, 0.2 + h * 0.5, rz);
    }
  }

  // Corner wooden marker post & irrigation sprinkler riser
  b.cylinder('wood', 0.045, 0.05, 0.82, 6, { x: 1.48, y: 0.45, z: 0.94 });
  b.box('archWhite', 0.28, 0.16, 0.04, { x: 1.48, y: 0.72, z: 0.99 });
  b.cylinder('steel', 0.025, 0.025, 0.78, 8, { x: -1.42, y: 0.49, z: -0.92 });
  b.box('teal', 0.24, 0.04, 0.04, { x: -1.42, y: 0.9, z: -0.92, ry: 0.5 });
}

/** 8. milkTank — Танк-охладитель молока (~2.5 x 1.46 x 1.78) */
function buildMilkTank(b: ModelBuilder): void {
  // 6 adjustable stainless legs under horizontal tank
  for (const lx of [-0.94, -0.22, 0.48]) {
    for (const lz of [-0.46, 0.46]) {
      b.cylinder('darkSteel', 0.045, 0.055, 0.34, 8, { x: lx, y: 0.17, z: lz });
    }
    b.box('darkSteel', 0.08, 0.1, 0.98, { x: lx, y: 0.36, z: 0 });
  }

  // Main horizontal insulated stainless steel cylinder
  b.cylinder('steel', 0.54, 0.54, 1.76, 16, { x: -0.24, y: 0.94, z: 0, rz: HALF_PI });
  b.sphere('steel', 0.54, 12, 10, { x: -1.12, y: 0.94, z: 0 });
  b.sphere('steel', 0.54, 12, 10, { x: 0.64, y: 0.94, z: 0 });
  // Reinforcement bands
  for (const bx of [-0.74, 0.24]) {
    b.cylinder('archLight', 0.555, 0.555, 0.06, 16, { x: bx, y: 0.94, z: 0, rz: HALF_PI });
  }

  // Top manhole hatch & vertical agitator motor
  b.cylinder('archLight', 0.2, 0.22, 0.12, 12, { x: -0.58, y: 1.5, z: 0 });
  b.cylinder('darkSteel', 0.22, 0.22, 0.04, 12, { x: -0.58, y: 1.58, z: 0 });
  b.cylinder('deepBlue', 0.11, 0.12, 0.28, 10, { x: 0.14, y: 1.62, z: 0 });
  b.cylinder('steel', 0.05, 0.05, 0.12, 8, { x: 0.14, y: 1.46, z: 0 });

  // Front milk outlet valve (+Z) & temperature display
  b.cylinder('steel', 0.055, 0.055, 0.24, 8, { x: -0.24, y: 0.48, z: 0.52, rx: HALF_PI });
  b.box('medicalRed', 0.14, 0.04, 0.04, { x: -0.24, y: 0.56, z: 0.62 });
  addControlPanel(b, 0.42, 0.96, 0.56, 0, 0.85);

  // Side refrigeration compressor unit (+X)
  b.boxBase('archWhite', 0.56, 0.68, 0.78, 0.98, 0.18, -0.06);
  b.box('darkSteel', 0.06, 0.48, 0.56, { x: 1.26, y: 0.54, z: -0.06 });
  b.cylinder('steel', 0.04, 0.04, 0.34, 8, { x: 0.82, y: 0.68, z: -0.06, rz: HALF_PI });
}

// ============================================================================
// 2. ПЕКАРНЯ И КОНДИТЕРСКАЯ (8)
// ============================================================================

/** 9. flourSacks — Мешки муки (~1.42 x 1.22 x 1.15) */
function buildFlourSacks(b: ModelBuilder): void {
  // Low wooden pallet
  for (const rz of [-0.44, 0, 0.44]) {
    b.boxBase('wood', 1.36, 0.08, 0.12, 0, 0, rz);
  }
  b.boxBase('wood', 1.36, 0.04, 1.08, 0, 0.08, 0);

  // Bottom layer of 4 plump flour sacks
  const bottomSacks: ReadonlyArray<readonly [number, number, number, MaterialKey]> = [
    [-0.32, 0.26, -0.24, 'archWhite'],
    [0.3, 0.26, -0.24, 'skin'],
    [-0.3, 0.26, 0.22, 'skin'],
    [0.32, 0.26, 0.24, 'archWhite'],
  ];
  for (const [sx, sy, sz, mat] of bottomSacks) {
    b.box(mat, 0.56, 0.26, 0.4, { x: sx, y: sy, z: sz, ry: 0.06 });
    b.box('medicalRed', 0.24, 0.06, 0.41, { x: sx, y: sy + 0.02, z: sz, ry: 0.06 });
  }

  // Second layer of 3 sacks
  b.box('archWhite', 0.56, 0.26, 0.4, { x: -0.26, y: 0.52, z: -0.04, ry: -0.08 });
  b.box('deepBlue', 0.2, 0.06, 0.41, { x: -0.26, y: 0.54, z: -0.04, ry: -0.08 });
  b.box('cardboard', 0.54, 0.25, 0.38, { x: 0.3, y: 0.52, z: -0.08, ry: 0.1 });
  b.box('archWhite', 0.54, 0.24, 0.38, { x: 0.0, y: 0.76, z: -0.1, ry: 0.04 });

  // Standing open flour sack on front-right (+Z) showing white flour peak
  b.cylinder('skin', 0.22, 0.26, 0.58, 10, { x: 0.28, y: 0.41, z: 0.34 });
  b.cylinder('cardboardDark', 0.23, 0.23, 0.05, 10, { x: 0.28, y: 0.66, z: 0.34 });
  b.sphere('archWhite', 0.19, 8, 6, { x: 0.28, y: 0.72, z: 0.34 });
  // Wooden flour scoop stuck in open sack
  b.cylinder('wood', 0.025, 0.025, 0.26, 6, { x: 0.38, y: 0.84, z: 0.38, rz: -0.5 });
}

/** 10. kneader — Тестомес (~1.4 x 1.32 x 1.62) */
function buildKneader(b: ModelBuilder): void {
  // Heavy base footprint
  b.boxBase('navyDark', 1.18, 0.14, 1.24, 0, 0, 0);

  // Rear vertical column (-Z)
  b.boxBase('archWhite', 0.74, 1.16, 0.56, 0, 0.14, -0.3);
  b.box('deepBlue', 0.76, 0.12, 0.58, { x: 0, y: 0.86, z: -0.3 });

  // Overhanging spiral-mixer head extending toward +Z
  b.boxBase('archWhite', 0.72, 0.36, 1.14, 0, 1.22, 0.02);
  b.box('archLight', 0.64, 0.08, 1.06, { x: 0, y: 1.6, z: 0.02 });

  // Large rotating stainless steel mixing bowl (+Z)
  b.cylinder('darkSteel', 0.36, 0.4, 0.12, 12, { x: 0, y: 0.2, z: 0.24 });
  b.cylinder('steel', 0.46, 0.42, 0.56, 16, { x: 0, y: 0.54, z: 0.24 });
  b.cylinder('archLight', 0.48, 0.48, 0.05, 16, { x: 0, y: 0.82, z: 0.24 });

  // Plump mound of light dough inside the bowl
  b.sphere('skin', 0.34, 10, 8, { x: 0, y: 0.72, z: 0.24 });
  b.sphere('skin', 0.2, 8, 6, { x: 0.12, y: 0.84, z: 0.3 });

  // Spiral dough hook descending into dough + wire safety guard bars
  b.cylinder('darkSteel', 0.045, 0.045, 0.44, 8, { x: -0.06, y: 1.02, z: 0.24, rz: 0.18 });
  b.cylinder('darkSteel', 0.04, 0.04, 0.24, 8, { x: 0.04, y: 0.9, z: 0.24, rz: -0.4 });
  for (const gz of [0.1, 0.3, 0.5]) {
    b.box('steel', 0.86, 0.025, 0.025, { x: 0, y: 0.98, z: gz });
  }

  // Front-right timer & E-stop controls
  b.box('navyDark', 0.26, 0.22, 0.06, { x: 0.2, y: 1.4, z: 0.6 });
  b.box('tealLight', 0.16, 0.09, 0.03, { x: 0.2, y: 1.44, z: 0.63 });
  b.cylinder('medicalRed', 0.035, 0.035, 0.04, 8, { x: -0.22, y: 1.4, z: 0.6, rx: HALF_PI });
}

/** 11. divider — Делитель теста (~1.5 x 1.24 x 1.78) */
function buildDivider(b: ModelBuilder): void {
  addCornerLegs(b, 0.52, 0.46, 0.16, 0.035, 'darkSteel');

  // Main stainless/white vertical housing
  b.boxBase('archWhite', 1.12, 1.04, 0.98, -0.06, 0.16, -0.04);
  b.boxBase('steel', 1.16, 0.1, 1.02, -0.06, 1.14, -0.04);
  b.box('deepBlue', 0.08, 0.96, 0.96, { x: -0.62, y: 0.68, z: -0.04 });

  // Conical stainless dough hopper on top filled with dough
  b.cylinder('steel', 0.48, 0.22, 0.52, 12, { x: -0.06, y: 1.5, z: -0.04 });
  b.sphere('skin', 0.36, 10, 8, { x: -0.06, y: 1.68, z: -0.04 });

  // Outfeed mini-conveyor projecting toward +Z with portioned dough balls
  b.box('darkSteel', 0.54, 0.1, 0.58, { x: -0.06, y: 0.72, z: 0.62 });
  b.box('rubber', 0.46, 0.03, 0.54, { x: -0.06, y: 0.78, z: 0.62 });
  for (const bx of [-0.14, 0.04]) {
    for (const bz of [0.46, 0.64, 0.8]) {
      b.sphere('skin', 0.068, 8, 6, { x: bx, y: 0.84, z: bz });
    }
  }

  // Side weight-adjustment handwheel (+X) & control panel
  b.cylinder('steel', 0.03, 0.03, 0.14, 8, { x: 0.56, y: 0.82, z: 0.06, rz: HALF_PI });
  b.cylinder('rubber', 0.14, 0.14, 0.035, 10, { x: 0.63, y: 0.82, z: 0.06, rz: HALF_PI });
  addControlPanel(b, 0.52, 1.06, 0.34, 0.3, 0.8);
}

/** 12. proofer — Расстоечный шкаф (~1.52 x 1.24 x 2.25) */
function buildProofer(b: ModelBuilder): void {
  // Base plinth
  b.boxBase('darkSteel', 1.48, 0.12, 1.18, 0, 0, 0);

  // Main insulated stainless cabinet
  b.boxBase('steel', 1.48, 1.84, 1.14, 0, 0.12, 0);
  // Top humidity/steam generator header
  b.boxBase('archLight', 1.52, 0.28, 1.18, 0, 1.96, 0);
  b.box('deepBlue', 1.54, 0.07, 1.2, { x: 0, y: 1.98, z: 0 });

  // Double glass viewing doors on +Z with visible proofing trays & rising dough
  for (const dx of [-0.36, 0.36]) {
    b.box('archTrim', 0.66, 1.66, 0.06, { x: dx, y: 1.04, z: 0.56 });
    b.box('darkGlass', 0.54, 1.52, 0.04, { x: dx, y: 1.04, z: 0.58 });
    // Interior tray shelves & dough loaves peeking at glass
    for (let t = 0; t < 5; t += 1) {
      const ty = 0.42 + t * 0.29;
      b.box('steel', 0.48, 0.025, 0.04, { x: dx, y: ty, z: 0.56 });
      b.sphere('skin', 0.075, 6, 6, { x: dx - 0.12, y: ty + 0.06, z: 0.56 });
      b.sphere('skin', 0.075, 6, 6, { x: dx + 0.12, y: ty + 0.06, z: 0.56 });
    }
  }
  // Vertical door handles
  b.box('steel', 0.035, 0.42, 0.07, { x: -0.06, y: 1.08, z: 0.62 });
  b.box('steel', 0.035, 0.42, 0.07, { x: 0.06, y: 1.08, z: 0.62 });

  // Digital temperature & humidity display on header
  b.box('navyDark', 0.44, 0.16, 0.05, { x: 0, y: 2.12, z: 0.59 });
  b.box('tealLight', 0.16, 0.08, 0.03, { x: -0.09, y: 2.12, z: 0.62 });
  b.box('headlight', 0.14, 0.08, 0.03, { x: 0.1, y: 2.12, z: 0.62 });
}

/** 13. breadOven — Хлебопекарная печь (~2.28 x 1.52 x 2.38) */
function buildBreadOven(b: ModelBuilder): void {
  // Base proofer/storage stand
  b.boxBase('darkSteel', 2.2, 0.46, 1.4, 0, 0, 0);

  // Main 3-deck bakery oven body
  b.boxBase('steel', 2.24, 1.48, 1.44, 0, 0.46, 0);

  // 3 illuminated baking decks on +Z
  for (let d = 0; d < 3; d += 1) {
    const dy = 0.72 + d * 0.46;
    b.box('darkSteel', 1.56, 0.34, 0.08, { x: -0.22, y: dy, z: 0.71 });
    // Warm lit baking interior visible through glass
    b.box('headlight', 1.38, 0.16, 0.03, { x: -0.22, y: dy + 0.04, z: 0.74 });
    // Golden baked loaves inside each deck
    for (const lx of [-0.62, -0.22, 0.18]) {
      b.box('industrialOrange', 0.28, 0.11, 0.06, { x: lx, y: dy - 0.04, z: 0.75 });
    }
    b.box('darkGlass', 1.42, 0.22, 0.02, { x: -0.22, y: dy + 0.02, z: 0.77 });
    // Full-width deck door handle
    b.box('steel', 1.46, 0.035, 0.08, { x: -0.22, y: dy - 0.12, z: 0.79 });
  }

  // Right-side vertical control column (+X)
  b.boxBase('navyDark', 0.42, 1.42, 0.08, 0.84, 0.48, 0.72);
  for (let d = 0; d < 3; d += 1) {
    const cy = 0.72 + d * 0.46;
    b.box('tealLight', 0.24, 0.1, 0.03, { x: 0.84, y: cy + 0.06, z: 0.77 });
    b.cylinder('industrialOrange', 0.032, 0.032, 0.04, 8, { x: 0.76, y: cy - 0.08, z: 0.77, rx: HALF_PI });
    b.cylinder('steel', 0.032, 0.032, 0.04, 8, { x: 0.92, y: cy - 0.08, z: 0.77, rx: HALF_PI });
  }

  // Top overhanging exhaust hood & flue stack
  const hoodProfile: Array<readonly [number, number]> = [
    [-0.72, 0],
    [0.92, 0],
    [0.92, 0.16],
    [0.64, 0.34],
    [-0.72, 0.34],
  ];
  b.extrudeZ('steel', hoodProfile, 2.28, { x: 0, y: 1.94, z: 0, ry: -HALF_PI });
  b.cylinder('darkSteel', 0.14, 0.14, 0.28, 10, { x: 0, y: 2.32, z: -0.24 });
}

/** 14. breadRack — Тележка с хлебом (~1.04 x 1.18 x 2.02) */
function buildBreadRack(b: ModelBuilder): void {
  // 4 swivel caster wheels
  for (const cx of [-0.42, 0.42]) {
    for (const cz of [-0.48, 0.48]) {
      b.cylinder('rubber', 0.065, 0.065, 0.05, 8, { x: cx, y: 0.065, z: cz, rx: HALF_PI });
      b.box('steel', 0.06, 0.08, 0.06, { x: cx, y: 0.12, z: cz });
    }
  }

  // Tubular stainless steel rack frame
  b.boxBase('steel', 0.96, 0.05, 1.08, 0, 0.15, 0);
  b.boxBase('steel', 0.96, 0.05, 1.08, 0, 1.96, 0);
  for (const ux of [-0.46, 0.46]) {
    for (const uz of [-0.52, 0.52]) {
      b.boxBase('steel', 0.045, 1.82, 0.045, ux, 0.15, uz);
    }
  }

  // 6 baking trays loaded with golden baguettes & boules
  for (let i = 0; i < 6; i += 1) {
    const ty = 0.32 + i * 0.27;
    b.box('darkSteel', 0.86, 0.03, 0.98, { x: 0, y: ty, z: 0 });
    if (i % 2 === 0) {
      // 3 long crusty baguettes
      for (const bx of [-0.26, 0, 0.26]) {
        b.box('industrialOrange', 0.14, 0.09, 0.82, { x: bx, y: ty + 0.06, z: 0 });
        b.box('wood', 0.11, 0.04, 0.78, { x: bx, y: ty + 0.11, z: 0 });
      }
    } else {
      // 6 round artisan loaves
      for (const bx of [-0.22, 0.22]) {
        for (const bz of [-0.28, 0, 0.28]) {
          b.sphere('cardboardDark', 0.12, 8, 6, { x: bx, y: ty + 0.08, z: bz });
        }
      }
    }
  }
}

/** 15. chocolate — Глазировочная машина (~2.44 x 1.16 x 1.54, along X) */
function buildChocolate(b: ModelBuilder): void {
  // Stainless conveyor frame along X
  addConveyorBed(b, 2.36, 0.78, 0.82, 'steel');

  // Central chocolate tempering tank & enrobing curtain housing
  b.boxBase('archWhite', 0.84, 0.62, 0.96, 0, 0.18, 0);
  b.boxBase('bark', 0.74, 0.14, 0.84, 0, 0.76, 0);
  // Overhead enrobing hood arch
  b.boxBase('steel', 0.12, 0.64, 0.86, -0.36, 0.82, 0);
  b.boxBase('steel', 0.12, 0.64, 0.86, 0.36, 0.82, 0);
  b.boxBase('industrialOrange', 0.88, 0.16, 0.92, 0, 1.38, 0);

  // Falling liquid chocolate waterfall curtain
  b.box('bark', 0.07, 0.56, 0.62, { x: -0.06, y: 1.1, z: 0 });
  b.box('bark', 0.07, 0.56, 0.62, { x: 0.1, y: 1.1, z: 0 });

  // Uncoated pale biscuits entering from -X
  for (const bx of [-1.02, -0.78, -0.56]) {
    for (const bz of [-0.18, 0, 0.18]) {
      b.cylinder('skin', 0.065, 0.065, 0.05, 8, { x: bx, y: 0.845, z: bz });
    }
  }
  // Glossy chocolate-coated treats exiting to +X
  for (const bx of [0.56, 0.78, 1.02]) {
    for (const bz of [-0.18, 0, 0.18]) {
      b.cylinder('bark', 0.07, 0.07, 0.06, 8, { x: bx, y: 0.85, z: bz });
    }
  }

  // Front-side pump & temperature controller
  addControlPanel(b, 0, 0.58, 0.54, 0, 0.82);
}

/** 16. cakes — Витрина десертов (~2.04 x 1.08 x 1.52) */
function buildCakes(b: ModelBuilder): void {
  // Lower refrigerated counter base
  b.boxBase('navyDark', 2.0, 0.12, 1.02, 0, 0, 0);
  b.boxBase('wood', 1.98, 0.56, 1.0, 0, 0.12, 0);
  b.box('darkSteel', 1.56, 0.18, 0.04, { x: 0, y: 0.28, z: 0.51 });
  b.boxBase('steel', 2.02, 0.05, 1.04, 0, 0.68, 0);

  // Sloped glass display canopy (extruded profile along X)
  const canopyProfile: Array<readonly [number, number]> = [
    [-0.48, 0],
    [0.5, 0],
    [0.44, 0.42],
    [0.24, 0.76],
    [-0.48, 0.76],
  ];
  // Side glass frame ribs
  for (const rx of [-0.98, 0, 0.98]) {
    b.extrudeZ('steel', canopyProfile, 0.05, { x: rx, y: 0.73, z: 0, ry: HALF_PI });
  }
  // Angled front & top glass panes
  b.box('darkGlass', 1.92, 0.44, 0.03, { x: 0, y: 0.96, z: 0.46, rx: -0.18 });
  b.box('darkGlass', 1.92, 0.4, 0.03, { x: 0, y: 1.32, z: 0.34, rx: -0.6 });
  b.box('archWhite', 1.98, 0.05, 0.72, { x: 0, y: 1.48, z: -0.12 });

  // 2 illuminated interior shelves with colorful cakes & pastries
  b.box('headlight', 1.84, 0.03, 0.08, { x: 0, y: 1.43, z: 0.14 });
  b.box('steel', 1.88, 0.03, 0.62, { x: 0, y: 1.08, z: -0.06 });

  // Lower tier: 3 round layer cakes
  // White strawberry cake
  b.cylinder('archWhite', 0.2, 0.2, 0.16, 12, { x: -0.58, y: 0.81, z: 0.04 });
  b.sphere('medicalRed', 0.045, 6, 6, { x: -0.58, y: 0.92, z: 0.04 });
  // Chocolate cake
  b.cylinder('bark', 0.21, 0.21, 0.18, 12, { x: 0.0, y: 0.82, z: 0.04 });
  b.cylinder('skin', 0.215, 0.215, 0.03, 12, { x: 0.0, y: 0.82, z: 0.04 });
  // Lemon meringue tart
  b.cylinder('safetyYellow', 0.19, 0.18, 0.12, 12, { x: 0.58, y: 0.79, z: 0.04 });
  b.sphere('archWhite', 0.08, 6, 6, { x: 0.58, y: 0.88, z: 0.04 });

  // Upper tier: assorted cupcakes & eclairs
  const pastries: ReadonlyArray<readonly [number, MaterialKey]> = [
    [-0.68, 'medicalRed'],
    [-0.42, 'safetyYellow'],
    [-0.14, 'bark'],
    [0.14, 'archWhite'],
    [0.42, 'industrialOrange'],
    [0.68, 'medicalRed'],
  ];
  for (const [px, mat] of pastries) {
    b.box('cardboard', 0.14, 0.06, 0.14, { x: px, y: 1.13, z: -0.04 });
    b.sphere(mat, 0.07, 6, 6, { x: px, y: 1.19, z: -0.04 });
  }
}

// ============================================================================
// 3. МОЛОКО И НАПИТКИ (8)
// ============================================================================

/** 17. pasteurizer — Пастеризатор (~2.22 x 1.24 x 1.92) */
function buildPasteurizer(b: ModelBuilder): void {
  // Skid base frame
  b.boxBase('steel', 2.16, 0.12, 1.16, 0, 0, 0);

  // Plate heat exchanger on left (-X): twin deep-blue press plates + compressed steel plates
  b.boxBase('deepBlue', 0.14, 1.18, 0.64, -0.88, 0.12, 0.12);
  b.boxBase('deepBlue', 0.12, 1.18, 0.64, -0.08, 0.12, 0.12);
  for (let i = 0; i < 11; i += 1) {
    const px = -0.78 + i * 0.064;
    b.box(i % 2 === 0 ? 'steel' : 'archTrim', 0.032, 1.08, 0.58, { x: px, y: 0.72, z: 0.12 });
  }
  // Top & bottom clamping tie rods
  for (const ry of [0.24, 1.24]) {
    for (const rz of [-0.14, 0.38]) {
      b.cylinder('darkSteel', 0.025, 0.025, 1.02, 8, { x: -0.44, y: ry, z: rz, rz: HALF_PI });
    }
  }

  // Tubular holding coil stack in back (-Z)
  for (let t = 0; t < 4; t += 1) {
    const ty = 0.56 + t * 0.24;
    b.cylinder('steel', 0.05, 0.05, 1.66, 8, { x: 0.1, y: ty, z: -0.34, rz: HALF_PI });
  }

  // Balance tank & sanitary pump on right (+X)
  b.cylinder('steel', 0.24, 0.24, 0.68, 12, { x: 0.58, y: 0.46, z: 0.18 });
  b.cylinder('deepBlue', 0.12, 0.12, 0.28, 10, { x: 0.24, y: 0.28, z: 0.32, rz: HALF_PI });

  // Tall stainless automation cabinet on far right
  b.boxBase('archWhite', 0.44, 1.56, 0.52, 0.84, 0.12, -0.06);
  addControlPanel(b, 0.84, 1.28, 0.22, 0, 0.95);
  // Top vertical vent pipe
  b.cylinder('steel', 0.045, 0.045, 0.52, 8, { x: 0.58, y: 1.06, z: 0.18 });
}

/** 18. cheeseVat — Сырная ванна (~2.14 x 1.62 x 1.76) */
function buildCheeseVat(b: ModelBuilder): void {
  addCornerLegs(b, 0.72, 0.52, 0.32, 0.045, 'darkSteel');

  // Wide oval/rounded stainless steel curd vat
  b.boxBase('steel', 1.24, 0.76, 1.24, 0, 0.32, 0);
  b.cylinder('steel', 0.62, 0.62, 0.76, 14, { x: -0.62, y: 0.7, z: 0 });
  b.cylinder('steel', 0.62, 0.62, 0.76, 14, { x: 0.62, y: 0.7, z: 0 });
  // Top rolled rim
  b.box('archLight', 1.28, 0.06, 1.3, { x: 0, y: 1.09, z: 0 });

  // Creamy cheese curds & whey filling inside vat
  b.boxBase('headlight', 1.14, 0.08, 1.12, 0, 0.98, 0);
  b.cylinder('headlight', 0.56, 0.56, 0.08, 12, { x: -0.58, y: 1.02, z: 0 });
  b.cylinder('headlight', 0.56, 0.56, 0.08, 12, { x: 0.58, y: 1.02, z: 0 });
  // Scattered yellow curd clusters
  for (const [cx, cz] of [
    [-0.45, 0.18],
    [0.12, -0.22],
    [0.52, 0.12],
    [-0.18, 0.26],
  ]) {
    b.sphere('safetyYellow', 0.09, 6, 6, { x: cx, y: 1.06, z: cz });
  }

  // Overhead agitator bridge & twin curd-cutting harp blades
  b.boxBase('steel', 1.98, 0.12, 0.24, 0, 1.32, 0);
  b.boxBase('steel', 0.12, 0.28, 0.22, -0.92, 1.08, 0);
  b.boxBase('steel', 0.12, 0.28, 0.22, 0.92, 1.08, 0);
  b.cylinder('deepBlue', 0.14, 0.14, 0.3, 10, { x: 0, y: 1.59, z: 0 });
  for (const ax of [-0.46, 0.46]) {
    b.cylinder('darkSteel', 0.03, 0.03, 0.42, 8, { x: ax, y: 1.14, z: 0 });
    b.box('steel', 0.26, 0.03, 0.03, { x: ax, y: 1.08, z: 0 });
  }

  // Large front curd discharge valve (+Z) & operator step stool
  b.cylinder('steel', 0.08, 0.08, 0.24, 8, { x: 0, y: 0.44, z: 0.68, rx: HALF_PI });
  b.boxBase('darkSteel', 0.62, 0.24, 0.28, -0.62, 0, 0.72);
}

/** 19. cheeseRack — Стеллаж сыров (~2.08 x 0.96 x 2.12) */
function buildCheeseRack(b: ModelBuilder): void {
  // 4 upright stainless steel frame posts
  for (const ux of [-0.98, 0.98]) {
    for (const uz of [-0.4, 0.4]) {
      b.boxBase('steel', 0.06, 2.08, 0.06, ux, 0, uz);
    }
    b.box('steel', 0.04, 0.04, 0.8, { x: ux, y: 0.16, z: 0 });
    b.box('steel', 0.04, 0.04, 0.8, { x: ux, y: 2.04, z: 0 });
  }

  // 4 wooden aging shelves filled with cheese wheels
  const shelfYs = [0.24, 0.74, 1.24, 1.74];
  for (let s = 0; s < shelfYs.length; s += 1) {
    const sy = shelfYs[s];
    b.boxBase('wood', 1.94, 0.05, 0.82, 0, sy, 0);

    // 4 large round cheese wheels per tier
    for (let i = 0; i < 4; i += 1) {
      const cx = -0.7 + i * 0.465;
      const mat: MaterialKey = (i + s) % 3 === 0 ? 'medicalRed' : (i + s) % 3 === 1 ? 'safetyYellow' : 'industrialOrange';
      b.cylinder(mat, 0.18, 0.18, 0.18, 12, { x: cx, y: sy + 0.14, z: 0.04 });
      // Second stacked wheel on alternating slots
      if ((i + s) % 2 === 0) {
        b.cylinder('safetyYellow', 0.15, 0.15, 0.14, 12, { x: cx, y: sy + 0.3, z: -0.02 });
      }
    }
  }

  // Top batch tag placard
  b.box('archWhite', 0.44, 0.16, 0.04, { x: 0, y: 2.04, z: 0.42 });
}

/** 20. brewKettle — Варочный чан (~1.84 x 1.76 x 2.86) */
function buildBrewKettle(b: ModelBuilder): void {
  // Base masonry/steel ring plinth
  b.cylinder('darkSteel', 0.78, 0.84, 0.24, 14, { x: 0, y: 0.12, z: 0 });

  // Iconic copper brewing kettle body & curved dome
  b.cylinder('industrialOrange', 0.76, 0.76, 1.18, 16, { x: 0, y: 0.83, z: 0 });
  // Decorative darker bronze bands
  b.cylinder('cardboardDark', 0.78, 0.78, 0.07, 16, { x: 0, y: 0.46, z: 0 });
  b.cylinder('cardboardDark', 0.78, 0.78, 0.07, 16, { x: 0, y: 1.38, z: 0 });
  // Copper dome & tapered vapor stack
  b.sphere('industrialOrange', 0.76, 14, 10, { x: 0, y: 1.42, z: 0 });
  b.cylinder('industrialOrange', 0.22, 0.34, 0.42, 12, { x: 0, y: 2.24, z: 0 });
  b.cylinder('steel', 0.18, 0.18, 0.44, 12, { x: 0, y: 2.64, z: 0 });

  // Front circular sight hatch (+Z) with stainless handle
  b.cylinder('steel', 0.26, 0.26, 0.1, 12, { x: 0, y: 1.06, z: 0.74, rx: HALF_PI });
  b.cylinder('darkGlass', 0.18, 0.18, 0.06, 12, { x: 0, y: 1.06, z: 0.78, rx: HALF_PI });
  b.box('steel', 0.22, 0.04, 0.06, { x: 0.2, y: 1.06, z: 0.8 });

  // Side wort transfer pipe & brewing control stand (+X)
  b.cylinder('steel', 0.055, 0.055, 1.24, 8, { x: -0.84, y: 0.86, z: 0 });
  b.cylinder('steel', 0.055, 0.055, 0.22, 8, { x: -0.74, y: 1.44, z: 0, rz: HALF_PI });
  b.cylinder('darkSteel', 0.04, 0.04, 1.02, 8, { x: 0.82, y: 0.51, z: 0.46 });
  addControlPanel(b, 0.82, 1.12, 0.46, -0.3, 0.82);
}

/** 21. fermenter — Бродильный танк (~1.48 x 1.48 x 3.28) */
function buildFermenter(b: ModelBuilder): void {
  // 4 tall stainless tubular legs
  for (const angle of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
    const lx = Math.cos(angle) * 0.54;
    const lz = Math.sin(angle) * 0.54;
    b.cylinder('rubber', 0.06, 0.065, 0.04, 8, { x: lx, y: 0.02, z: lz });
    b.cylinder('steel', 0.045, 0.045, 1.18, 8, { x: lx, y: 0.63, z: lz });
  }

  // Conical bottom (CCT) with yeast dump valve
  b.cylinder('steel', 0.62, 0.08, 0.86, 16, { x: 0, y: 0.82, z: 0 });
  b.cylinder('darkSteel', 0.06, 0.06, 0.24, 8, { x: 0, y: 0.28, z: 0 });
  b.cylinder('steel', 0.045, 0.045, 0.34, 8, { x: 0, y: 0.2, z: 0.16, rx: HALF_PI });

  // Tall vertical cylindrical body with 2 cooling jacket rings
  b.cylinder('steel', 0.62, 0.62, 1.56, 16, { x: 0, y: 2.02, z: 0 });
  b.cylinder('archLight', 0.64, 0.64, 0.34, 16, { x: 0, y: 1.66, z: 0 });
  b.cylinder('archLight', 0.64, 0.64, 0.34, 16, { x: 0, y: 2.34, z: 0 });

  // Top dished dome & pressure relief assembly
  b.sphere('steel', 0.62, 14, 8, { x: 0, y: 2.78, z: 0 });
  b.cylinder('darkSteel', 0.12, 0.14, 0.18, 10, { x: 0, y: 3.18, z: 0 });

  // External CIP blow-off pipe running down the side (+X)
  b.cylinder('steel', 0.035, 0.035, 2.24, 8, { x: 0.72, y: 1.94, z: 0 });
  b.cylinder('steel', 0.035, 0.035, 0.68, 8, { x: 0.38, y: 3.08, z: 0, rz: HALF_PI });

  // Front oval manway hatch & sample tap (+Z)
  b.box('archTrim', 0.38, 0.26, 0.12, { x: 0, y: 1.46, z: 0.6 });
  b.cylinder('medicalRed', 0.03, 0.03, 0.1, 8, { x: 0.24, y: 1.18, z: 0.58, rx: HALF_PI });
}

/** 22. bottler — Линия розлива (~3.16 x 1.32 x 1.96, along X) */
function buildBottler(b: ModelBuilder): void {
  // Long stainless conveyor along X
  addConveyorBed(b, 3.1, 0.72, 0.84, 'steel');

  // Central rotary filling machine enclosure
  b.boxBase('archWhite', 1.32, 0.82, 1.12, 0, 0, 0);
  // Protective safety glazing pillars & front/back dark glass doors
  for (const px of [-0.62, 0.62]) {
    for (const pz of [-0.52, 0.52]) {
      b.boxBase('steel', 0.06, 1.06, 0.06, px, 0.82, pz);
    }
  }
  b.boxBase('deepBlue', 1.34, 0.12, 1.14, 0, 1.84, 0);
  b.box('darkGlass', 1.16, 0.92, 0.03, { x: 0, y: 1.36, z: 0.52 });
  b.box('darkGlass', 1.16, 0.92, 0.03, { x: 0, y: 1.36, z: -0.52 });

  // Rotary turret & overhead stainless liquid manifold tank inside
  b.cylinder('steel', 0.36, 0.36, 0.28, 12, { x: 0, y: 1.56, z: 0 });
  b.cylinder('darkSteel', 0.1, 0.1, 0.66, 10, { x: 0, y: 1.14, z: 0 });
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    b.cylinder('steel', 0.024, 0.024, 0.24, 6, {
      x: Math.cos(a) * 0.28,
      y: 1.32,
      z: Math.sin(a) * 0.28,
    });
  }

  // Empty bottles entering (-X) & filled bottles exiting (+X)
  for (const bx of [-1.36, -1.14, -0.92]) {
    addBottle(b, bx, 0.84, 0, 'tealLight', 'archLight', 0.85);
  }
  for (const bx of [0.92, 1.14, 1.36]) {
    addBottle(b, bx, 0.84, 0, 'foliage', 'safetyYellow', 0.85);
  }

  // Swiveled operator HMI panel (+Z)
  addControlPanel(b, 0.84, 1.32, 0.56, -0.25, 0.88);
}

/** 23. capper — Укупорочная машина (~1.92 x 1.16 x 2.08, along X) */
function buildCapper(b: ModelBuilder): void {
  // Compact conveyor section along X
  addConveyorBed(b, 1.88, 0.68, 0.82, 'steel');

  // Rear heavy gantry column & capping head over conveyor
  b.boxBase('deepBlue', 0.64, 1.48, 0.44, 0, 0, -0.34);
  b.boxBase('steel', 0.56, 0.28, 0.72, 0, 1.34, -0.08);
  // Pneumatic capping spindle cylinder
  b.cylinder('darkSteel', 0.07, 0.07, 0.48, 10, { x: 0, y: 1.36, z: 0.02 });
  b.cylinder('steel', 0.045, 0.055, 0.16, 8, { x: 0, y: 1.14, z: 0.02 });

  // Overhead vibratory cap-sorter bowl feeder & angled cap chute
  b.cylinder('archWhite', 0.34, 0.28, 0.26, 12, { x: -0.34, y: 1.82, z: -0.18 });
  b.cylinder('medicalRed', 0.28, 0.28, 0.06, 12, { x: -0.34, y: 1.94, z: -0.18 });
  b.box('steel', 0.54, 0.06, 0.08, { x: -0.16, y: 1.54, z: -0.06, rz: -0.78 });

  // Bottles along conveyor: uncapped on -X, capped with red caps on +X
  for (const bx of [-0.66, -0.42]) {
    addBottle(b, bx, 0.82, 0, 'foliage', 'foliage', 0.85);
  }
  addBottle(b, 0, 0.82, 0, 'foliage', 'medicalRed', 0.85);
  for (const bx of [0.42, 0.66]) {
    addBottle(b, bx, 0.82, 0, 'foliage', 'medicalRed', 0.85);
  }

  addControlPanel(b, 0.56, 1.24, 0.38, -0.2, 0.8);
}

/** 24. bottleCrate — Ящик бутылок (~1.16 x 0.92 x 0.92) */
function buildBottleCrate(b: ModelBuilder): void {
  const addCrate = (ox: number, oy: number, oz: number, crateMat: MaterialKey, bottleMat: MaterialKey, capMat: MaterialKey) => {
    // Crate floor & 4 slotted walls
    b.boxBase(crateMat, 0.94, 0.05, 0.72, ox, oy, oz);
    b.boxBase(crateMat, 0.94, 0.34, 0.05, ox, oy + 0.05, oz + 0.335);
    b.boxBase(crateMat, 0.94, 0.34, 0.05, ox, oy + 0.05, oz - 0.335);
    b.boxBase(crateMat, 0.05, 0.34, 0.68, ox - 0.445, oy + 0.05, oz);
    b.boxBase(crateMat, 0.05, 0.34, 0.68, ox + 0.445, oy + 0.05, oz);
    // Molded top rim
    b.box(crateMat, 0.98, 0.05, 0.07, { x: ox, y: oy + 0.39, z: oz + 0.335 });
    b.box(crateMat, 0.98, 0.05, 0.07, { x: ox, y: oy + 0.39, z: oz - 0.335 });

    // 4 x 3 grid of bottles inside crate
    for (let ix = 0; ix < 4; ix += 1) {
      for (let iz = 0; iz < 3; iz += 1) {
        addBottle(b, ox - 0.3 + ix * 0.2, oy + 0.05, oz - 0.2 + iz * 0.2, bottleMat, capMat, 1.15);
      }
    }
  };

  // Two stacked crates slightly offset for rich thumbnail silhouette
  addCrate(-0.04, 0, 0.02, 'deepBlue', 'foliage', 'safetyYellow');
  addCrate(0.06, 0.42, -0.04, 'medicalRed', 'teal', 'archWhite');
}

// ============================================================================
// 4. ФАСОВКА И ХОЛОД (8)
// ============================================================================

/** 25. washer — Мойка овощей (~2.54 x 1.28 x 1.62, along X) */
function buildWasher(b: ModelBuilder): void {
  addCornerLegs(b, 1.06, 0.48, 0.42, 0.036, 'darkSteel');

  // Deep stainless bubble-wash bath tank
  b.boxBase('steel', 1.88, 0.56, 1.06, -0.26, 0.42, 0);
  // Bright bubbling water surface
  b.boxBase('tealLight', 1.74, 0.06, 0.92, -0.26, 0.94, 0);

  // Floating vegetables being washed
  const floaters: ReadonlyArray<readonly [MaterialKey, number, number]> = [
    ['industrialOrange', -0.92, -0.18],
    ['medicalRed', -0.64, 0.22],
    ['foliageLight', -0.34, -0.12],
    ['industrialOrange', -0.06, 0.16],
    ['medicalRed', 0.24, -0.2],
    ['foliageLight', 0.46, 0.1],
  ];
  for (const [mat, fx, fz] of floaters) {
    b.icosahedron(mat, 0.1, 0, { x: fx, y: 1.0, z: fz });
  }

  // Overhead spray manifold arch with nozzles
  for (const ax of [-0.72, 0.18]) {
    b.boxBase('deepBlue', 0.06, 0.58, 0.06, ax, 0.96, -0.5);
    b.boxBase('deepBlue', 0.06, 0.58, 0.06, ax, 0.96, 0.5);
    b.cylinder('steel', 0.035, 0.035, 1.04, 8, { x: ax, y: 1.5, z: 0, rx: HALF_PI });
    for (const nz of [-0.28, 0, 0.28]) {
      b.cone('teal', 0.04, 0.08, 6, { x: ax, y: 1.44, z: nz });
    }
  }

  // Inclined mesh discharge elevator conveyor on +X
  b.box('steel', 0.88, 0.12, 0.84, { x: 0.86, y: 1.04, z: 0, rz: 0.44 });
  b.box('darkSteel', 0.84, 0.04, 0.72, { x: 0.86, y: 1.1, z: 0, rz: 0.44 });
  b.boxBase('steel', 0.06, 1.16, 0.82, 1.22, 0, 0);

  // Side recirculation pump
  b.cylinder('deepBlue', 0.12, 0.12, 0.34, 10, { x: -0.62, y: 0.24, z: 0.46, rz: HALF_PI });
}

/** 26. cutter — Овощерезка (~1.46 x 1.18 x 1.66) */
function buildCutter(b: ModelBuilder): void {
  addCornerLegs(b, 0.52, 0.42, 0.62, 0.032, 'steel');

  // Machine table deck & motor housing
  b.boxBase('steel', 1.24, 0.12, 0.96, 0, 0.62, 0);
  b.boxBase('archWhite', 0.64, 0.46, 0.68, -0.22, 0.74, -0.06);

  // Cylindrical rotary blade drum housing
  b.cylinder('darkSteel', 0.28, 0.28, 0.36, 14, { x: 0.22, y: 0.98, z: 0, rx: HALF_PI });
  b.cylinder('steel', 0.22, 0.22, 0.38, 12, { x: 0.22, y: 0.98, z: 0, rx: HALF_PI });

  // Tall angled feed hopper on top with orange pusher handle
  b.box('archWhite', 0.34, 0.48, 0.32, { x: 0.1, y: 1.34, z: 0, rz: 0.22 });
  b.cylinder('industrialOrange', 0.045, 0.045, 0.26, 8, { x: 0.04, y: 1.56, z: 0, rz: 0.22 });

  // Angled discharge chute into teal catch tote below (+X)
  b.box('steel', 0.34, 0.06, 0.3, { x: 0.54, y: 0.72, z: 0, rz: -0.52 });
  b.boxBase('teal', 0.54, 0.36, 0.56, 0.52, 0, 0.02);
  b.boxBase('industrialOrange', 0.46, 0.1, 0.48, 0.52, 0.3, 0.02);
  b.boxBase('foliageLight', 0.24, 0.06, 0.24, 0.46, 0.38, 0.08);

  // Front safety switches (+Z)
  b.box('navyDark', 0.24, 0.18, 0.06, { x: -0.22, y: 1.02, z: 0.32 });
  b.cylinder('medicalRed', 0.032, 0.032, 0.04, 8, { x: -0.14, y: 1.02, z: 0.36, rx: HALF_PI });
}

/** 27. weigher — Весовой дозатор (~1.58 x 1.58 x 2.38) */
function buildWeigher(b: ModelBuilder): void {
  // 4 tall stainless gantry columns
  addCornerLegs(b, 0.68, 0.68, 1.54, 0.04, 'steel');
  // Upper square support ring
  b.box('steel', 1.44, 0.08, 0.08, { x: 0, y: 1.54, z: 0.68 });
  b.box('steel', 1.44, 0.08, 0.08, { x: 0, y: 1.54, z: -0.68 });
  b.box('steel', 0.08, 0.08, 1.44, { x: -0.68, y: 1.54, z: 0 });
  b.box('steel', 0.08, 0.08, 1.44, { x: 0.68, y: 1.54, z: 0 });

  // Central octagonal weigher body
  b.cylinder('steel', 0.46, 0.38, 0.62, 10, { x: 0, y: 1.62, z: 0 });
  // Top vibratory dispersion cone
  b.cone('steel', 0.42, 0.34, 12, { x: 0, y: 2.18, z: 0 });

  // 8 radial weigh buckets arranged around perimeter (iconic multihead silhouette)
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const bx = Math.cos(a) * 0.56;
    const bz = Math.sin(a) * 0.56;
    // Upper feed pan
    b.box('archWhite', 0.22, 0.16, 0.22, { x: bx, y: 1.84, z: bz, ry: -a });
    // Lower weigh hopper angled inward
    b.box('steel', 0.2, 0.28, 0.2, { x: bx * 0.92, y: 1.42, z: bz * 0.92, ry: -a });
  }

  // Lower converging collection funnel
  b.cylinder('steel', 0.56, 0.14, 0.68, 12, { x: 0, y: 0.88, z: 0 });
  b.cylinder('darkSteel', 0.14, 0.14, 0.18, 10, { x: 0, y: 0.46, z: 0 });

  addControlPanel(b, 0.62, 1.18, 0.72, -0.25, 0.9);
}

/** 28. bagger — Фасовочный автомат (~1.54 x 1.44 x 2.52) */
function buildBagger(b: ModelBuilder): void {
  // Base cabinet & stainless vertical frame
  b.boxBase('archWhite', 1.18, 0.56, 1.18, 0, 0, -0.06);
  for (const px of [-0.54, 0.54]) {
    for (const pz of [-0.58, 0.46]) {
      b.boxBase('steel', 0.06, 1.88, 0.06, px, 0.56, pz);
    }
  }
  b.boxBase('deepBlue', 1.22, 0.12, 1.2, 0, 2.38, -0.06);

  // Rear film unwind roll (-Z) with yellow packaging film
  b.cylinder('safetyYellow', 0.26, 0.26, 0.76, 12, { x: 0, y: 1.12, z: -0.58, rz: HALF_PI });
  b.cylinder('darkSteel', 0.06, 0.06, 0.92, 8, { x: 0, y: 1.12, z: -0.58, rz: HALF_PI });
  // Film web tensioning rollers
  b.cylinder('steel', 0.035, 0.035, 0.78, 8, { x: 0, y: 1.62, z: -0.34, rz: HALF_PI });
  b.cylinder('steel', 0.035, 0.035, 0.78, 8, { x: 0, y: 2.08, z: -0.18, rz: HALF_PI });

  // Iconic VFFS forming collar & vertical filling tube
  b.cylinder('steel', 0.32, 0.14, 0.36, 12, { x: 0, y: 2.18, z: 0.12 });
  b.cylinder('steel', 0.13, 0.13, 0.92, 12, { x: 0, y: 1.56, z: 0.12 });

  // Horizontal orange heat-sealing jaws
  b.box('industrialOrange', 0.56, 0.14, 0.12, { x: 0, y: 0.94, z: 0.24 });
  b.box('industrialOrange', 0.56, 0.14, 0.12, { x: 0, y: 0.94, z: 0.0 });

  // Finished pillow bags dropping onto front take-away chute (+Z)
  b.box('darkSteel', 0.54, 0.06, 0.56, { x: 0, y: 0.44, z: 0.62, rx: 0.24 });
  b.box('safetyYellow', 0.24, 0.1, 0.32, { x: -0.06, y: 0.54, z: 0.56, rx: 0.24 });
  b.box('safetyYellow', 0.24, 0.1, 0.32, { x: 0.12, y: 0.46, z: 0.76, rx: 0.24 });

  addControlPanel(b, 0.64, 1.48, 0.44, -0.35, 0.9);
}

/** 29. labeler — Этикетировщик (~2.22 x 1.24 x 1.68, along X) */
function buildLabeler(b: ModelBuilder): void {
  // Inline conveyor along X
  addConveyorBed(b, 2.16, 0.66, 0.82, 'steel');

  // Side vertical labeling head pedestal (-Z side)
  b.boxBase('navyDark', 0.52, 0.84, 0.44, 0, 0, -0.44);
  b.boxBase('steel', 0.08, 0.84, 0.08, 0, 0.84, -0.42);
  b.box('archWhite', 0.76, 0.62, 0.12, { x: 0, y: 1.28, z: -0.34 });

  // Large supply reel of yellow/red labels & rewind reel
  b.cylinder('safetyYellow', 0.24, 0.24, 0.1, 14, { x: -0.22, y: 1.38, z: -0.22, rx: HALF_PI });
  b.cylinder('medicalRed', 0.14, 0.14, 0.11, 12, { x: -0.22, y: 1.38, z: -0.22, rx: HALF_PI });
  b.cylinder('archLight', 0.18, 0.18, 0.1, 12, { x: 0.24, y: 1.34, z: -0.22, rx: HALF_PI });
  // Peel plate & applicator brush extending over conveyor
  b.box('teal', 0.28, 0.12, 0.26, { x: 0.04, y: 1.02, z: -0.06 });

  // Packages traveling along conveyor, gaining red labels after center
  for (const bx of [-0.76, -0.38]) {
    b.boxBase('cardboard', 0.24, 0.26, 0.24, bx, 0.82, 0);
  }
  for (const bx of [0.06, 0.46, 0.82]) {
    b.boxBase('cardboard', 0.24, 0.26, 0.24, bx, 0.82, 0);
    b.box('medicalRed', 0.14, 0.12, 0.02, { x: bx, y: 0.96, z: 0.125 });
  }

  addControlPanel(b, 0.64, 1.22, -0.22, 0.15, 0.78);
}

/** 30. sealer — Запайщик лотков (~2.24 x 1.22 x 1.64, along X) */
function buildSealer(b: ModelBuilder): void {
  // Stainless tray-sealer conveyor along X
  addConveyorBed(b, 2.18, 0.74, 0.84, 'steel');

  // Central heat-seal press housing with 4 guide columns
  b.boxBase('archWhite', 0.92, 0.82, 0.96, 0, 0, 0);
  for (const cx of [-0.42, 0.42]) {
    for (const cz of [-0.42, 0.42]) {
      b.cylinder('steel', 0.032, 0.032, 0.68, 8, { x: cx, y: 1.18, z: cz });
    }
  }
  // Heavy upper sealing press head
  b.boxBase('deepBlue', 0.96, 0.24, 0.98, 0, 1.28, 0);
  b.box('safetyYellow', 0.98, 0.06, 0.06, { x: 0, y: 1.26, z: 0.48 });
  b.box('safetyYellow', 0.98, 0.06, 0.06, { x: 0, y: 1.26, z: -0.48 });

  // Top lidding film roll
  b.cylinder('tealLight', 0.12, 0.12, 0.78, 12, { x: -0.26, y: 1.56, z: 0, rx: HALF_PI });
  b.cylinder('archLight', 0.09, 0.09, 0.78, 10, { x: 0.28, y: 1.56, z: 0, rx: HALF_PI });

  // Open food trays entering (-X) & sealed trays exiting (+X)
  for (const tx of [-0.88, -0.58]) {
    b.boxBase('archWhite', 0.24, 0.08, 0.34, tx, 0.84, 0);
    b.boxBase('medicalRed', 0.16, 0.05, 0.22, tx, 0.89, 0);
  }
  for (const tx of [0.58, 0.88]) {
    b.boxBase('archWhite', 0.24, 0.08, 0.34, tx, 0.84, 0);
    b.box('tealLight', 0.22, 0.02, 0.32, { x: tx, y: 0.925, z: 0 });
  }

  addControlPanel(b, 0.32, 1.38, 0.56, 0, 0.78);
}

/** 31. freezer — Камера заморозки (~2.68 x 2.08 x 2.42) */
function buildFreezer(b: ModelBuilder): void {
  // Insulated modular white cold-room box
  b.boxBase('archPlinth', 2.66, 0.1, 2.04, 0, 0, 0);
  b.boxBase('archWhite', 2.62, 1.94, 1.98, 0, 0.1, 0);

  // Cold-chain blue & teal horizontal stripe bands
  b.box('deepBlue', 2.64, 0.14, 2.0, { x: 0, y: 1.84, z: 0 });
  b.box('teal', 2.64, 0.06, 2.0, { x: 0, y: 1.72, z: 0 });

  // Vertical insulated panel seam ribs
  for (const sx of [-0.86, 0, 0.86]) {
    b.box('archLight', 0.03, 1.92, 2.0, { x: sx, y: 1.06, z: 0 });
  }

  // Thick insulated freezer door on +Z with lever latch & frost window
  b.boxBase('archLight', 0.96, 1.66, 0.12, -0.18, 0.1, 1.02);
  b.box('archTrim', 1.04, 1.72, 0.05, { x: -0.18, y: 0.96, z: 0.99 });
  b.box('darkGlass', 0.34, 0.34, 0.04, { x: -0.18, y: 1.32, z: 1.08 });
  // Heavy cam-action stainless latch handle
  b.box('steel', 0.06, 0.32, 0.09, { x: 0.2, y: 0.92, z: 1.1 });
  // Digital sub-zero temperature readout beside door
  b.box('navyDark', 0.28, 0.18, 0.05, { x: 0.58, y: 1.38, z: 1.0 });
  b.box('tealLight', 0.2, 0.1, 0.03, { x: 0.58, y: 1.38, z: 1.03 });

  // Roof-mounted dual-fan refrigeration condenser unit
  b.boxBase('darkSteel', 1.24, 0.36, 0.86, 0.32, 2.04, -0.18);
  for (const fx of [0.02, 0.62]) {
    b.cylinder('steel', 0.22, 0.22, 0.06, 12, { x: fx, y: 2.4, z: -0.18 });
  }
}

/** 32. reefer — Рефрижератор (~3.36 x 1.34 x 1.98, along +X) */
function buildReefer(b: ModelBuilder): void {
  // 6 wheels (front steer + rear tandem)
  for (const wx of [1.06, -0.44, -1.04]) {
    b.wheelZ(wx, 0.52, 0.24, 0.16);
    b.wheelZ(wx, -0.52, 0.24, 0.16);
  }

  // Chassis rails
  b.boxBase('darkSteel', 3.1, 0.14, 0.84, 0.02, 0.26, 0);

  // White cab-over-engine front cab (+X)
  b.boxBase('archWhite', 0.88, 1.02, 1.14, 1.14, 0.4, 0);
  b.box('darkGlass', 0.06, 0.44, 1.0, { x: 1.58, y: 1.08, z: 0 });
  b.box('darkGlass', 0.42, 0.4, 1.16, { x: 1.22, y: 1.08, z: 0 });
  b.boxBase('deepBlue', 0.16, 0.2, 1.18, 1.56, 0.36, 0);
  b.box('headlight', 0.05, 0.1, 0.18, { x: 1.59, y: 0.62, z: 0.38 });
  b.box('headlight', 0.05, 0.1, 0.18, { x: 1.59, y: 0.62, z: -0.38 });

  // Insulated white reefer box body (-X)
  b.boxBase('archWhite', 2.24, 1.44, 1.26, -0.48, 0.44, 0);
  // Cold-chain blue/teal graphic stripes on both sides
  b.box('deepBlue', 2.26, 0.18, 1.28, { x: -0.48, y: 1.18, z: 0 });
  b.box('teal', 2.26, 0.09, 1.28, { x: -0.48, y: 0.98, z: 0 });

  // Signature front-mounted refrigeration unit overhanging cab roof
  b.boxBase('archLight', 0.42, 0.48, 0.84, 0.78, 1.44, 0);
  b.box('darkSteel', 0.06, 0.34, 0.66, { x: 0.99, y: 1.68, z: 0 });
  b.box('tealLight', 0.04, 0.08, 0.2, { x: 1.0, y: 1.84, z: 0 });

  // Rear lock bars & taillights (-X)
  for (const lz of [-0.28, 0.28]) {
    b.cylinder('steel', 0.022, 0.022, 1.32, 6, { x: -1.62, y: 1.16, z: lz });
  }
  b.box('medicalRed', 0.04, 0.1, 0.16, { x: -1.61, y: 0.56, z: 0.46 });
  b.box('medicalRed', 0.04, 0.1, 0.16, { x: -1.61, y: 0.56, z: -0.46 });
}

// ============================================================================
// 5. ОБЩЕПИТ И КУХНЯ (8)
// ============================================================================

/** 33. stove — Плита (~1.58 x 1.12 x 1.24) */
function buildStove(b: ModelBuilder): void {
  addCornerLegs(b, 0.68, 0.44, 0.18, 0.032, 'darkSteel');

  // Commercial stainless range body
  b.boxBase('steel', 1.54, 0.78, 1.02, 0, 0.18, 0);
  // High rear backsplash & salamander shelf
  b.boxBase('steel', 1.54, 0.3, 0.08, 0, 0.96, -0.47);
  b.box('steel', 1.54, 0.04, 0.24, { x: 0, y: 1.24, z: -0.39 });

  // 6 cast-iron square burner grates with glowing orange burners
  for (const gx of [-0.48, 0, 0.48]) {
    for (const gz of [-0.18, 0.24]) {
      b.boxBase('rubber', 0.38, 0.045, 0.36, gx, 0.96, gz);
      b.cylinder('industrialOrange', 0.09, 0.09, 0.03, 8, { x: gx, y: 0.99, z: gz });
    }
  }

  // Front burner control strip (+Z) with 6 red/black knobs
  b.box('darkSteel', 1.46, 0.14, 0.06, { x: 0, y: 0.86, z: 0.52 });
  for (let i = 0; i < 6; i += 1) {
    const kx = -0.58 + i * 0.232;
    b.cylinder(i % 2 === 0 ? 'medicalRed' : 'rubber', 0.036, 0.036, 0.05, 8, {
      x: kx,
      y: 0.86,
      z: 0.56,
      rx: HALF_PI,
    });
  }

  // Wide lower oven door with window & tubular stainless handle
  b.box('archLight', 1.26, 0.5, 0.05, { x: 0, y: 0.48, z: 0.52 });
  b.box('darkGlass', 0.88, 0.26, 0.03, { x: 0, y: 0.46, z: 0.55 });
  b.cylinder('steel', 0.024, 0.024, 1.18, 8, { x: 0, y: 0.67, z: 0.59, rz: HALF_PI });
}

/** 34. fryer — Фритюрница (~1.16 x 1.08 x 1.36) */
function buildFryer(b: ModelBuilder): void {
  addCornerLegs(b, 0.48, 0.42, 0.18, 0.03, 'darkSteel');

  // Vertical stainless twin-vat fryer cabinet
  b.boxBase('steel', 1.12, 0.82, 0.96, 0, 0.18, 0);
  // Rear flue riser
  b.boxBase('steel', 1.12, 0.36, 0.18, 0, 1.0, -0.39);
  b.box('darkSteel', 0.96, 0.08, 0.12, { x: 0, y: 1.32, z: -0.39 });

  // Twin oil vats filled with golden frying oil
  for (const vx of [-0.27, 0.27]) {
    b.box('darkSteel', 0.44, 0.06, 0.62, { x: vx, y: 0.99, z: 0.06 });
    b.box('safetyYellow', 0.38, 0.04, 0.54, { x: vx, y: 1.01, z: 0.06 });

    // Wire fry basket loaded with golden fries & protruding red handle
    b.box('darkSteel', 0.32, 0.16, 0.42, { x: vx, y: 1.09, z: 0.08 });
    b.box('cardboard', 0.26, 0.09, 0.34, { x: vx, y: 1.14, z: 0.08 });
    b.box('safetyYellow', 0.22, 0.06, 0.28, { x: vx, y: 1.19, z: 0.08 });
    b.cylinder('medicalRed', 0.028, 0.028, 0.36, 8, { x: vx, y: 1.2, z: 0.44, rx: 1.32 });
  }

  // Front cabinet doors & thermostat knobs (+Z)
  b.box('archLight', 0.98, 0.52, 0.04, { x: 0, y: 0.52, z: 0.49 });
  b.box('steel', 0.04, 0.24, 0.06, { x: -0.08, y: 0.58, z: 0.52 });
  b.box('steel', 0.04, 0.24, 0.06, { x: 0.08, y: 0.58, z: 0.52 });
  for (const kx of [-0.28, 0.28]) {
    b.cylinder('rubber', 0.038, 0.038, 0.04, 8, { x: kx, y: 0.88, z: 0.5, rx: HALF_PI });
  }
}

/** 35. grill — Гриль (~1.68 x 1.08 x 1.34) */
function buildGrill(b: ModelBuilder): void {
  addCornerLegs(b, 0.72, 0.42, 0.78, 0.032, 'steel');
  // Lower stainless storage shelf
  b.boxBase('steel', 1.48, 0.05, 0.88, 0, 0.24, 0);

  // Heavy charbroiler firebox body
  b.boxBase('darkSteel', 1.56, 0.28, 0.96, 0, 0.78, 0);
  // Glowing charcoal / infrared bed underneath grates
  b.box('industrialOrange', 1.36, 0.06, 0.72, { x: 0, y: 1.02, z: 0.02 });
  b.box('medicalRed', 0.96, 0.04, 0.48, { x: 0, y: 1.05, z: 0.02 });

  // Ribbed cast-iron grill grates
  for (let i = 0; i < 11; i += 1) {
    const gx = -0.65 + i * 0.13;
    b.box('rubber', 0.04, 0.04, 0.76, { x: gx, y: 1.08, z: 0.02 });
  }

  // Sizzling steaks & grilled veggies on the grate
  b.box('bark', 0.28, 0.06, 0.2, { x: -0.34, y: 1.13, z: 0.06, ry: 0.2 });
  b.box('bark', 0.26, 0.06, 0.22, { x: 0.06, y: 1.13, z: -0.04, ry: -0.15 });
  b.cylinder('medicalRed', 0.06, 0.06, 0.04, 8, { x: 0.44, y: 1.12, z: 0.12 });
  b.cylinder('safetyYellow', 0.06, 0.06, 0.04, 8, { x: 0.46, y: 1.12, z: -0.08 });

  // Rear & side grease splash guards
  b.boxBase('steel', 1.58, 0.28, 0.05, 0, 1.06, -0.46);
  b.boxBase('steel', 0.05, 0.22, 0.94, -0.77, 1.06, 0);
  b.boxBase('steel', 0.05, 0.22, 0.94, 0.77, 1.06, 0);

  // Front temperature dials (+Z)
  for (const kx of [-0.46, -0.16, 0.16, 0.46]) {
    b.cylinder('industrialOrange', 0.036, 0.036, 0.05, 8, { x: kx, y: 0.92, z: 0.5, rx: HALF_PI });
  }
}

/** 36. hood — Вытяжной зонт (~2.22 x 1.24 x 2.72) */
function buildHood(b: ModelBuilder): void {
  // Rear stainless wall-mounting backplate standing on y = 0 so hood sits cleanly at ceiling height
  b.boxBase('archLight', 2.18, 2.32, 0.08, 0, 0, -0.56);
  // Subtle lower wall rail & twin side support brackets
  b.box('steel', 2.18, 0.08, 0.06, { x: 0, y: 0.04, z: -0.51 });
  for (const bx of [-0.94, 0.94]) {
    b.box('darkSteel', 0.06, 0.56, 0.08, { x: bx, y: 1.62, z: -0.48 });
  }

  // Trapezoidal commercial exhaust canopy extruded along X
  const canopySection: Array<readonly [number, number]> = [
    [-0.54, 0],
    [0.62, 0],
    [0.62, 0.16],
    [0.14, 0.58],
    [-0.54, 0.58],
  ];
  b.extrudeZ('steel', canopySection, 2.18, { x: 0, y: 1.78, z: 0, ry: -HALF_PI });

  // Angled stainless baffle grease filters inside canopy underside
  for (let i = 0; i < 4; i += 1) {
    const fx = -0.78 + i * 0.52;
    b.box('darkSteel', 0.46, 0.34, 0.05, { x: fx, y: 1.98, z: -0.32, rx: -0.58 });
    b.box('steel', 0.42, 0.04, 0.06, { x: fx, y: 1.98, z: -0.3, rx: -0.58 });
  }

  // Warm under-hood task lighting strip
  b.box('headlight', 1.88, 0.04, 0.12, { x: 0, y: 1.82, z: 0.28 });

  // Top exhaust duct collar & cylindrical riser
  b.boxBase('archTrim', 0.52, 0.1, 0.52, 0, 2.34, -0.22);
  b.cylinder('steel', 0.2, 0.2, 0.32, 12, { x: 0, y: 2.56, z: -0.22 });
}

/** 37. sink — Мойка посуды (~1.86 x 1.04 x 1.48) */
function buildSink(b: ModelBuilder): void {
  addCornerLegs(b, 0.84, 0.42, 0.86, 0.032, 'steel');
  // Lower slatted drying rack shelf
  b.boxBase('steel', 1.72, 0.04, 0.84, 0, 0.22, 0);

  // Main stainless sink deck & rear backsplash
  b.boxBase('steel', 1.82, 0.36, 0.96, 0, 0.56, 0);
  b.boxBase('steel', 1.82, 0.22, 0.06, 0, 0.92, -0.45);

  // Two recessed wash basins on left/center + ribbed drainboard on right
  for (const bx of [-0.54, 0.08]) {
    b.box('archTrim', 0.52, 0.08, 0.72, { x: bx, y: 0.9, z: 0.02 });
    b.box('tealLight', 0.46, 0.03, 0.66, { x: bx, y: 0.91, z: 0.02 });
    // Underneath drain pipe trap
    b.cylinder('darkSteel', 0.035, 0.035, 0.28, 8, { x: bx, y: 0.42, z: 0 });
  }
  // Right drainboard ribs
  for (let i = 0; i < 4; i += 1) {
    b.box('archLight', 0.44, 0.02, 0.04, { x: 0.64, y: 0.93, z: -0.24 + i * 0.16 });
  }

  // Tall commercial pre-rinse gooseneck sprayer faucet
  b.cylinder('steel', 0.03, 0.03, 0.52, 8, { x: -0.23, y: 1.18, z: -0.36 });
  b.cylinder('darkSteel', 0.045, 0.045, 0.26, 8, { x: -0.23, y: 1.24, z: -0.36 });
  b.cylinder('steel', 0.026, 0.026, 0.28, 8, { x: -0.23, y: 1.44, z: -0.22, rx: HALF_PI });
  b.cone('darkSteel', 0.055, 0.1, 8, { x: -0.23, y: 1.38, z: -0.08, rx: Math.PI });
  // Hot/cold valve handles
  b.box('medicalRed', 0.09, 0.03, 0.03, { x: -0.34, y: 1.0, z: -0.36 });
  b.box('deepBlue', 0.09, 0.03, 0.03, { x: -0.12, y: 1.0, z: -0.36 });
}

/** 38. dishwasher — Посудомоечная машина (~1.42 x 1.12 x 1.92) */
function buildDishwasher(b: ModelBuilder): void {
  addCornerLegs(b, 0.54, 0.44, 0.22, 0.034, 'darkSteel');

  // Lower stainless wash tank & booster cabinet
  b.boxBase('steel', 1.18, 0.68, 0.98, 0, 0.22, 0);
  // Front temperature display & start button (+Z)
  b.box('navyDark', 0.54, 0.16, 0.05, { x: 0, y: 0.74, z: 0.5 });
  b.box('tealLight', 0.22, 0.09, 0.03, { x: -0.1, y: 0.74, z: 0.53 });
  b.cylinder('foliageLight', 0.032, 0.032, 0.04, 8, { x: 0.16, y: 0.74, z: 0.53, rx: HALF_PI });

  // Open pass-through loading zone with blue dish rack & clean white plates
  b.boxBase('deepBlue', 0.88, 0.14, 0.84, 0, 0.9, 0);
  for (let i = 0; i < 6; i += 1) {
    const px = -0.32 + i * 0.128;
    b.cylinder('archWhite', 0.16, 0.16, 0.025, 10, { x: px, y: 1.12, z: 0, rz: HALF_PI });
  }

  // Rear lift guide columns
  for (const gx of [-0.52, 0.52]) {
    b.boxBase('darkSteel', 0.07, 0.92, 0.07, gx, 0.9, -0.44);
  }

  // Iconic raised stainless pass-through hood
  b.boxBase('steel', 1.14, 0.58, 0.96, 0, 1.32, 0);
  b.box('archLight', 1.06, 0.05, 0.88, { x: 0, y: 1.92, z: 0 });

  // Wide wrap-around U-shaped pull handle (+Z & sides)
  b.cylinder('teal', 0.028, 0.028, 1.36, 8, { x: 0, y: 1.42, z: 0.56, rz: HALF_PI });
  b.cylinder('darkSteel', 0.025, 0.025, 0.62, 8, { x: -0.66, y: 1.42, z: 0.26, rx: HALF_PI });
  b.cylinder('darkSteel', 0.025, 0.025, 0.62, 8, { x: 0.66, y: 1.42, z: 0.26, rx: HALF_PI });
}

/** 39. coffee — Кофемашина (~1.34 x 0.98 x 1.42) */
function buildCoffee(b: ModelBuilder): void {
  // Compact cafe bar counter pedestal (resting on y = 0)
  b.boxBase('navyDark', 1.3, 0.1, 0.94, 0, 0, 0);
  b.boxBase('wood', 1.26, 0.66, 0.9, 0, 0.1, 0);
  b.boxBase('archWhite', 1.32, 0.06, 0.96, 0, 0.76, 0);

  // Classic red & chrome 2-group espresso machine body
  b.boxBase('steel', 1.02, 0.48, 0.58, 0, 0.82, -0.06);
  // Iconic red side panels & rear accent
  b.boxBase('medicalRed', 0.1, 0.5, 0.62, -0.48, 0.82, -0.06);
  b.boxBase('medicalRed', 0.1, 0.5, 0.62, 0.48, 0.82, -0.06);
  b.box('medicalRed', 0.96, 0.16, 0.08, { x: 0, y: 1.22, z: 0.22 });

  // Drip tray & grate
  b.boxBase('darkSteel', 0.94, 0.06, 0.22, 0, 0.82, 0.3);

  // Two brew groups with portafilters & white espresso cups
  for (const gx of [-0.24, 0.24]) {
    b.cylinder('steel', 0.075, 0.075, 0.12, 10, { x: gx, y: 1.1, z: 0.28 });
    // Portafilter handle projecting forward (+Z)
    b.cylinder('rubber', 0.024, 0.02, 0.22, 8, { x: gx, y: 1.04, z: 0.4, rx: 1.38 });
    // White espresso cup with dark coffee on drip tray
    b.cylinder('archWhite', 0.055, 0.045, 0.09, 8, { x: gx, y: 0.925, z: 0.3 });
    b.cylinder('bark', 0.046, 0.046, 0.02, 8, { x: gx, y: 0.965, z: 0.3 });
  }

  // Twin steam wands
  for (const sx of [-0.42, 0.42]) {
    b.cylinder('steel', 0.015, 0.015, 0.2, 6, { x: sx, y: 1.04, z: 0.28, rx: 0.35 });
  }

  // Top cup-warmer rail & stacked ceramic cups
  b.box('steel', 0.92, 0.025, 0.025, { x: 0, y: 1.36, z: 0.18 });
  b.box('steel', 0.92, 0.025, 0.025, { x: 0, y: 1.36, z: -0.3 });
  for (const cx of [-0.28, -0.08, 0.12, 0.3]) {
    b.cylinder('archWhite', 0.055, 0.05, 0.09, 8, { x: cx, y: 1.345, z: -0.06 });
  }
}

/** 40. buffet — Линия раздачи (~2.96 x 1.24 x 1.66) */
function buildBuffet(b: ModelBuilder): void {
  // Long cafeteria serving counter
  b.boxBase('navyDark', 2.9, 0.12, 0.88, 0, 0, -0.08);
  b.boxBase('wood', 2.88, 0.72, 0.86, 0, 0.12, -0.08);
  b.boxBase('steel', 2.94, 0.06, 0.94, 0, 0.84, -0.08);

  // Full-length tubular stainless tray slide along +Z facade
  for (const tz of [0.46, 0.56]) {
    b.cylinder('steel', 0.02, 0.02, 2.86, 8, { x: 0, y: 0.84, z: tz, rz: HALF_PI });
  }
  for (const bx of [-1.26, -0.42, 0.42, 1.26]) {
    b.box('steel', 0.04, 0.04, 0.22, { x: bx, y: 0.82, z: 0.48 });
  }

  // 4 recessed bain-marie gastronorm food pans with colorful dishes
  const pans: ReadonlyArray<readonly [number, MaterialKey]> = [
    [-0.92, 'safetyYellow'],
    [-0.3, 'industrialOrange'],
    [0.32, 'foliageLight'],
    [0.94, 'medicalRed'],
  ];
  for (const [px, dishMat] of pans) {
    b.box('darkSteel', 0.52, 0.05, 0.62, { x: px, y: 0.91, z: -0.08 });
    b.box(dishMat, 0.44, 0.05, 0.52, { x: px, y: 0.93, z: -0.08 });
  }

  // Overhead sneeze-guard glass canopy with warm food-warming lights
  for (const sx of [-1.32, 0, 1.32]) {
    b.cylinder('steel', 0.026, 0.026, 0.72, 8, { x: sx, y: 1.24, z: -0.34 });
    b.cylinder('steel', 0.024, 0.024, 0.54, 8, { x: sx, y: 1.24, z: 0.22 });
  }
  b.box('steel', 2.74, 0.06, 0.48, { x: 0, y: 1.6, z: -0.1 });
  b.box('headlight', 2.54, 0.03, 0.14, { x: 0, y: 1.56, z: -0.06 });
  b.box('darkGlass', 2.68, 0.36, 0.03, { x: 0, y: 1.44, z: 0.22, rx: -0.48 });

  // Stack of teal cafeteria trays at left end (-X)
  for (let t = 0; t < 5; t += 1) {
    b.boxBase('teal', 0.38, 0.028, 0.48, -1.36, 0.9 + t * 0.032, -0.08);
  }
}

const FOOD_BUILDERS: Record<FoodModelKind, ModelPartBuilder> = {
  greenhouse: buildGreenhouse,
  barn: buildBarn,
  combine: buildCombine,
  grainCart: buildGrainCart,
  grainMill: buildGrainMill,
  produceBin: buildProduceBin,
  field: buildField,
  milkTank: buildMilkTank,
  flourSacks: buildFlourSacks,
  kneader: buildKneader,
  divider: buildDivider,
  proofer: buildProofer,
  breadOven: buildBreadOven,
  breadRack: buildBreadRack,
  chocolate: buildChocolate,
  cakes: buildCakes,
  pasteurizer: buildPasteurizer,
  cheeseVat: buildCheeseVat,
  cheeseRack: buildCheeseRack,
  brewKettle: buildBrewKettle,
  fermenter: buildFermenter,
  bottler: buildBottler,
  capper: buildCapper,
  bottleCrate: buildBottleCrate,
  washer: buildWasher,
  cutter: buildCutter,
  weigher: buildWeigher,
  bagger: buildBagger,
  labeler: buildLabeler,
  sealer: buildSealer,
  freezer: buildFreezer,
  reefer: buildReefer,
  stove: buildStove,
  fryer: buildFryer,
  grill: buildGrill,
  hood: buildHood,
  sink: buildSink,
  dishwasher: buildDishwasher,
  coffee: buildCoffee,
  buffet: buildBuffet,
};

export function createFoodModel(kind: string): THREE.Group {
  const b = new ModelBuilder();
  const builder = Object.prototype.hasOwnProperty.call(FOOD_BUILDERS, kind) ? FOOD_BUILDERS[kind as FoodModelKind] : undefined;

  if (builder) {
    builder(b);
  } else {
    buildProduceBin(b);
  }

  return b.build(kind);
}
