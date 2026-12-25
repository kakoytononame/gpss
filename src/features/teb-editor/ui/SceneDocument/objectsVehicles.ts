import type * as THREE from 'three';
import { ModelBuilder } from './objectsBuilder';

/**
 * Counterbalance industrial forklift (~1.98 x 1.0 x 1.56, oriented along +X)
 * with ROPS cage, hydraulic mast, steel forks, and safety beacon.
 */
export function createForklift(): THREE.Group {
  const b = new ModelBuilder();

  // Front drive wheels (larger) & rear steer wheels (smaller)
  b.wheelZ(0.18, 0.42, 0.21, 0.14);
  b.wheelZ(0.18, -0.42, 0.21, 0.14);
  b.wheelZ(-0.64, 0.38, 0.16, 0.12);
  b.wheelZ(-0.64, -0.38, 0.16, 0.12);

  // Counterweight chassis & main yellow body
  b.boxBase('navyDark', 1.16, 0.18, 0.74, -0.26, 0.14, 0);
  b.boxBase('safetyYellow', 1.14, 0.38, 0.78, -0.26, 0.32, 0);
  // Raised rear engine hood / counterweight
  b.boxBase('safetyYellow', 0.5, 0.2, 0.74, -0.62, 0.7, 0);
  b.box('darkSteel', 0.06, 0.14, 0.56, { x: -0.88, y: 0.76, z: 0 });
  // Taillights
  b.box('medicalRed', 0.04, 0.08, 0.1, { x: -0.84, y: 0.54, z: 0.26 });
  b.box('medicalRed', 0.04, 0.08, 0.1, { x: -0.84, y: 0.54, z: -0.26 });

  // Operator seat & steering column
  b.boxBase('rubber', 0.28, 0.1, 0.3, -0.34, 0.7, 0);
  b.boxBase('rubber', 0.08, 0.32, 0.3, -0.46, 0.76, 0);
  b.cylinder('darkSteel', 0.025, 0.025, 0.38, 8, { x: 0.1, y: 0.84, z: 0, rz: 0.38 });
  b.cylinder('rubber', 0.11, 0.11, 0.03, 10, { x: 0.02, y: 1.0, z: 0, rz: 0.38 });

  // ROPS overhead protective cage (4 pillars + roof frame)
  for (const pz of [-0.34, 0.34]) {
    b.box('darkSteel', 0.05, 0.78, 0.05, { x: -0.58, y: 1.08, z: pz });
    b.box('darkSteel', 0.05, 0.82, 0.05, { x: 0.14, y: 1.08, z: pz, rz: 0.16 });
    b.box('darkSteel', 0.76, 0.05, 0.05, { x: -0.24, y: 1.46, z: pz });
  }
  for (const rx of [-0.54, -0.34, -0.14, 0.06]) {
    b.box('darkSteel', 0.04, 0.04, 0.68, { x: rx, y: 1.46, z: 0 });
  }
  // Amber roof warning beacon
  b.cylinder('industrialOrange', 0.055, 0.06, 0.09, 8, { x: -0.5, y: 1.53, z: 0 });

  // Front vertical mast (+X)
  for (const mz of [-0.26, 0.26]) {
    b.boxBase('darkSteel', 0.08, 1.32, 0.08, 0.4, 0.14, mz);
  }
  // Hydraulic lift cylinder & crossbeams
  b.cylinder('steel', 0.04, 0.04, 1.12, 8, { x: 0.38, y: 0.76, z: 0 });
  b.box('darkSteel', 0.06, 0.07, 0.56, { x: 0.4, y: 1.38, z: 0 });
  b.box('darkSteel', 0.06, 0.34, 0.64, { x: 0.47, y: 0.34, z: 0 });

  // Twin steel forks extending forward along +X
  for (const fz of [-0.2, 0.2]) {
    b.box('steel', 0.05, 0.26, 0.09, { x: 0.51, y: 0.24, z: fz });
    b.box('steel', 0.64, 0.04, 0.09, { x: 0.82, y: 0.11, z: fz });
  }

  return b.build('forklift');
}

/**
 * Box cargo truck (~2.34 x 1.12 x 1.46, oriented along +X)
 * with deep-blue cab-over-engine front, white insulated box body, teal stripe, and 6 wheels.
 */
export function createTruck(): THREE.Group {
  const b = new ModelBuilder();

  // 6 wheels (front axle + rear tandem axles)
  for (const wx of [0.72, -0.44, -0.88]) {
    b.wheelZ(wx, 0.48, 0.21, 0.14);
    b.wheelZ(wx, -0.48, 0.21, 0.14);
  }

  // Chassis rails & side fuel tank
  b.boxBase('darkSteel', 2.16, 0.12, 0.78, -0.02, 0.22, 0);
  b.cylinder('steel', 0.1, 0.1, 0.44, 8, { x: 0.16, y: 0.28, z: 0.44, rz: Math.PI * 0.5 });

  // Cab-over-engine front cab (+X)
  b.boxBase('deepBlue', 0.72, 0.94, 1.0, 0.78, 0.34, 0);
  // Roof aerodynamic fairing
  b.extrudeZ(
    'deepBlue',
    [
      [-0.24, 0],
      [0.24, 0],
      [-0.24, 0.16],
    ],
    0.92,
    { x: 0.68, y: 1.28, z: 0 },
  );

  // Wrap-around dark windshield & side cab windows
  b.box('darkGlass', 0.04, 0.38, 0.88, { x: 1.14, y: 0.98, z: 0 });
  b.box('darkGlass', 0.38, 0.34, 1.02, { x: 0.86, y: 0.98, z: 0 });

  // Front grille, bumper, headlights & mirrors
  b.box('darkSteel', 0.08, 0.14, 1.06, { x: 1.14, y: 0.34, z: 0 });
  b.box('navyDark', 0.04, 0.22, 0.62, { x: 1.14, y: 0.6, z: 0 });
  b.box('headlight', 0.05, 0.1, 0.14, { x: 1.15, y: 0.46, z: 0.36 });
  b.box('headlight', 0.05, 0.1, 0.14, { x: 1.15, y: 0.46, z: -0.36 });
  for (const mz of [-0.56, 0.56]) {
    b.box('darkSteel', 0.04, 0.2, 0.08, { x: 1.06, y: 0.96, z: mz });
  }

  // Insulated white cargo container (-X)
  b.boxBase('archWhite', 1.54, 1.08, 1.08, -0.4, 0.36, 0);
  // Teal accent stripe & subtle vertical side ribs
  b.box('teal', 1.56, 0.14, 1.1, { x: -0.4, y: 0.74, z: 0 });
  for (const rx of [-0.92, -0.4, 0.12]) {
    b.box('archLight', 0.05, 1.06, 1.1, { x: rx, y: 0.9, z: 0 });
  }
  // Rear door trim & taillights
  b.box('archTrim', 0.04, 0.96, 0.96, { x: -1.17, y: 0.9, z: 0 });
  b.box('medicalRed', 0.05, 0.09, 0.14, { x: -1.16, y: 0.34, z: 0.38 });
  b.box('medicalRed', 0.05, 0.09, 0.14, { x: -1.16, y: 0.34, z: -0.38 });

  return b.build('truck');
}

/**
 * Modern low-poly passenger car (~2.12 x 1.02 x 0.86, oriented along +X)
 * with sculpted teal body, dark greenhouse glass, headlights, and 4 wheels.
 */
export function createCar(): THREE.Group {
  const b = new ModelBuilder();

  // 4 wheels resting on y = 0
  for (const wx of [0.64, -0.64]) {
    b.wheelZ(wx, 0.46, 0.19, 0.13);
    b.wheelZ(wx, -0.46, 0.19, 0.13);
  }

  // Dark lower chassis skirt & bumpers
  b.boxBase('darkSteel', 2.08, 0.1, 0.92, 0, 0.14, 0);

  // Main sculpted lower body (extruded side profile along Z)
  b.extrudeZ(
    'teal',
    [
      [-1.04, 0.22],
      [1.04, 0.22],
      [1.02, 0.44],
      [0.64, 0.5],
      [-0.98, 0.52],
      [-1.04, 0.44],
    ],
    0.94,
    { x: 0, y: 0, z: 0 },
  );

  // Cabin greenhouse roof (extruded trapezoid)
  b.extrudeZ(
    'teal',
    [
      [-0.68, 0.5],
      [0.48, 0.5],
      [0.16, 0.84],
      [-0.44, 0.84],
    ],
    0.82,
    { x: 0, y: 0, z: 0 },
  );

  // Dark reflective windshield, rear window & side windows
  b.box('darkGlass', 0.05, 0.34, 0.74, { x: 0.32, y: 0.67, z: 0, rz: 0.74 });
  b.box('darkGlass', 0.05, 0.3, 0.74, { x: -0.56, y: 0.67, z: 0, rz: -0.62 });
  b.extrudeZ(
    'darkGlass',
    [
      [-0.56, 0.53],
      [0.36, 0.53],
      [0.12, 0.8],
      [-0.38, 0.8],
    ],
    0.84,
    { x: 0, y: 0, z: 0 },
  );

  // Side mirrors
  for (const mz of [-0.5, 0.5]) {
    b.box('teal', 0.08, 0.06, 0.08, { x: 0.34, y: 0.54, z: mz });
  }

  // Front grille, headlights & rear taillights
  b.box('rubber', 0.04, 0.11, 0.44, { x: 1.04, y: 0.32, z: 0 });
  b.box('headlight', 0.04, 0.08, 0.16, { x: 1.04, y: 0.38, z: 0.32 });
  b.box('headlight', 0.04, 0.08, 0.16, { x: 1.04, y: 0.38, z: -0.32 });
  b.box('medicalRed', 0.04, 0.08, 0.18, { x: -1.04, y: 0.4, z: 0.32 });
  b.box('medicalRed', 0.04, 0.08, 0.18, { x: -1.04, y: 0.4, z: -0.32 });

  return b.build('car');
}
