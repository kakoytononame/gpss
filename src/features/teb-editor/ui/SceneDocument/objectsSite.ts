import type * as THREE from 'three';
import { ModelBuilder } from './objectsBuilder';

/**
 * Service / reception counter with desktop monitor (~1.74 x 0.94 x 1.32, facade on +Z).
 */
export function createCounter(): THREE.Group {
  const b = new ModelBuilder();

  // Recessed kickplate
  b.boxBase('navyDark', 1.62, 0.12, 0.72, 0, 0, 0);
  // Main white architectural counter body
  b.boxBase('archWhite', 1.68, 0.76, 0.78, 0, 0.12, 0);
  // Teal front accent inlay (+Z)
  b.box('teal', 1.54, 0.12, 0.04, { x: 0, y: 0.64, z: 0.39 });
  // Wood countertop
  b.boxBase('wood', 1.74, 0.06, 0.86, 0, 0.88, 0);
  // Raised front customer transaction ledge (+Z side)
  b.boxBase('archLight', 1.18, 0.14, 0.22, 0, 0.94, 0.3);

  // Widescreen monitor facing operator (-Z) with sleek back visible from +Z
  b.boxBase('darkSteel', 0.2, 0.03, 0.18, -0.14, 0.94, -0.02);
  b.boxBase('darkSteel', 0.06, 0.14, 0.05, -0.14, 0.97, -0.02);
  b.box('navyDark', 0.56, 0.34, 0.04, { x: -0.14, y: 1.2, z: -0.02, rx: 0.08 });
  b.box('tealLight', 0.5, 0.28, 0.02, { x: -0.14, y: 1.2, z: -0.04, rx: 0.08 });

  // Keyboard & card terminal / scanner
  b.boxBase('darkSteel', 0.36, 0.02, 0.14, -0.14, 0.94, -0.24);
  b.boxBase('navyDark', 0.16, 0.08, 0.18, 0.44, 0.94, 0.04);
  b.box('tealLight', 0.1, 0.03, 0.08, { x: 0.44, y: 1.02, z: 0.04, rx: 0.25 });

  return b.build('counter');
}

/**
 * Stylized low-poly visitor / person (~1.15 units tall, facing +Z).
 */
export function createPeople(): THREE.Group {
  const b = new ModelBuilder();

  // Shoes & legs (y = 0 .. 0.50)
  for (const sx of [-0.085, 0.085]) {
    b.boxBase('rubber', 0.1, 0.06, 0.16, sx, 0, 0.02);
    b.cylinder('navyDark', 0.055, 0.045, 0.44, 8, { x: sx, y: 0.28, z: 0 });
  }

  // Torso jacket (y = 0.50 .. 0.86)
  b.boxBase('teal', 0.3, 0.36, 0.18, 0, 0.5, 0);
  // Crisp white collar accent on +Z
  b.box('archWhite', 0.11, 0.09, 0.03, { x: 0, y: 0.81, z: 0.085 });

  // Arms & hands
  for (const sx of [-0.2, 0.2]) {
    const tilt = sx < 0 ? 0.08 : -0.08;
    b.cylinder('teal', 0.046, 0.04, 0.3, 8, { x: sx, y: 0.69, z: 0, rz: tilt });
    b.sphere('skin', 0.04, 6, 5, { x: sx * 1.06, y: 0.51, z: 0.01 });
  }

  // Neck, low-poly head & hair cap (top at y = 1.15)
  b.cylinder('skin', 0.045, 0.048, 0.06, 8, { x: 0, y: 0.89, z: 0 });
  b.icosahedron('skin', 0.11, 1, { x: 0, y: 1.02, z: 0 });
  b.sphere('navyDark', 0.112, 8, 5, { x: 0, y: 1.055, z: -0.015 });

  return b.build('people');
}

/**
 * Fuel dispenser pump (~1.24 x 0.84 x 1.72, facade on +Z)
 * with concrete island, safety bollards, illuminated digital display, and hose/nozzle.
 */
export function createFuel(): THREE.Group {
  const b = new ModelBuilder();

  // Concrete island curb & protective bollards
  b.boxBase('archPlinth', 1.24, 0.12, 0.84, 0, 0, 0);
  b.bollard(-0.5, 0.12, 0.3, 0.36, 0.04);
  b.bollard(0.5, 0.12, 0.3, 0.36, 0.04);

  // Dispenser cabinet
  b.boxBase('navyDark', 0.72, 0.48, 0.46, 0, 0.12, 0);
  b.boxBase('archWhite', 0.68, 0.88, 0.42, 0, 0.6, 0);
  // Top brand header canopy
  b.boxBase('deepBlue', 0.82, 0.22, 0.5, 0, 1.48, 0);
  b.box('industrialOrange', 0.84, 0.06, 0.52, { x: 0, y: 1.52, z: 0 });

  // Front & rear recessed digital displays (+Z and -Z)
  for (const sz of [0.21, -0.21]) {
    b.box('darkGlass', 0.48, 0.34, 0.03, { x: 0, y: 1.18, z: sz });
    b.box('tealLight', 0.38, 0.12, 0.04, { x: 0, y: 1.24, z: sz });
    b.box('archLight', 0.38, 0.16, 0.03, { x: 0, y: 0.84, z: sz });
  }

  // Side nozzle holster, rubber hose & orange nozzle (+X side)
  b.box('darkSteel', 0.08, 0.24, 0.14, { x: 0.37, y: 1.04, z: 0.04 });
  b.box('industrialOrange', 0.07, 0.16, 0.09, { x: 0.42, y: 1.08, z: 0.04 });
  b.cylinder('steel', 0.018, 0.015, 0.14, 6, { x: 0.43, y: 1.2, z: 0.04, rz: -0.35 });
  // Stylized looped rubber hose
  b.cylinder('rubber', 0.026, 0.026, 0.54, 8, { x: 0.42, y: 0.76, z: 0.04 });
  b.cylinder('rubber', 0.026, 0.026, 0.54, 8, { x: 0.39, y: 0.76, z: -0.06 });
  b.cylinder('rubber', 0.026, 0.026, 0.12, 8, { x: 0.4, y: 0.49, z: -0.01, rx: Math.PI * 0.5 });

  return b.build('fuel');
}

/**
 * Roadway barrier gate (~2.22 x 0.62 x 1.14, facade on +Z)
 * with yellow/orange control housing, red-white striped boom arm, and end catch post.
 */
export function createGate(): THREE.Group {
  const b = new ModelBuilder();

  // Concrete base & heavy-duty barrier housing (left side, x = -0.82)
  b.boxBase('archPlinth', 0.54, 0.06, 0.56, -0.82, 0, 0);
  b.boxBase('safetyYellow', 0.34, 0.92, 0.34, -0.82, 0.06, 0);
  b.box('industrialOrange', 0.24, 0.62, 0.04, { x: -0.82, y: 0.48, z: 0.17 });
  b.boxBase('deepBlue', 0.38, 0.1, 0.38, -0.82, 0.98, 0);
  // Top warning beacon
  b.cylinder('medicalRed', 0.055, 0.06, 0.09, 8, { x: -0.82, y: 1.12, z: 0 });

  // Pivot hub on front (+Z)
  b.cylinder('darkSteel', 0.085, 0.085, 0.08, 10, { x: -0.82, y: 0.82, z: 0.2, rx: Math.PI * 0.5 });

  // Alternating white & red striped barrier boom extending along +X
  const segmentCount = 7;
  const segLen = 0.26;
  const startX = -0.78;
  for (let i = 0; i < segmentCount; i += 1) {
    const mat = i % 2 === 0 ? 'archWhite' : 'medicalRed';
    b.box(mat, segLen, 0.08, 0.045, {
      x: startX + (i + 0.5) * segLen,
      y: 0.82,
      z: 0.21,
    });
  }

  // Far-end support catch post (+X)
  b.boxBase('archPlinth', 0.24, 0.05, 0.24, 0.96, 0, 0.21);
  b.cylinder('darkSteel', 0.035, 0.04, 0.74, 8, { x: 0.96, y: 0.42, z: 0.21 });
  b.box('darkSteel', 0.06, 0.08, 0.11, { x: 0.96, y: 0.8, z: 0.21 });

  return b.build('gate');
}

/**
 * Stylized architectural low-poly tree (~1.5 x 1.5 x 2.34)
 * with planter curb, tapered trunk, branches, and faceted multi-crown foliage.
 */
export function createTree(): THREE.Group {
  const b = new ModelBuilder();

  // Architectural planter curb
  b.cylinder('archPlinth', 0.44, 0.46, 0.12, 10, { x: 0, y: 0.06, z: 0 });
  b.cylinder('bark', 0.36, 0.36, 0.03, 10, { x: 0, y: 0.12, z: 0 });

  // Tapered trunk & twin branches
  b.cylinder('bark', 0.09, 0.15, 1.06, 7, { x: 0, y: 0.64, z: 0 });
  b.cylinder('bark', 0.045, 0.07, 0.46, 6, { x: 0.14, y: 1.08, z: 0.06, rz: -0.58 });
  b.cylinder('bark', 0.045, 0.065, 0.42, 6, { x: -0.15, y: 1.04, z: -0.08, rz: 0.54 });

  // Multi-layered faceted low-poly foliage canopy
  b.icosahedron('foliage', 0.56, 1, { x: 0, y: 1.52, z: 0 });
  b.icosahedron('foliage', 0.42, 1, { x: -0.36, y: 1.38, z: -0.16 });
  b.icosahedron('foliage', 0.4, 1, { x: 0.34, y: 1.42, z: 0.2 });
  b.icosahedron('foliageLight', 0.46, 1, { x: 0.06, y: 1.88, z: -0.04 });

  return b.build('tree');
}
