import type * as THREE from 'three';
import { ModelBuilder } from './objectsBuilder';

/**
 * CNC machining center (~1.9 x 1.35 x 1.7, facade on +Z)
 * with enclosed chamber, visible spindle, swiveled control panel, and signal tower.
 */
export function createMachine(): THREE.Group {
  const b = new ModelBuilder();

  // Leveling feet
  for (const fx of [-0.74, 0.62]) {
    for (const fz of [-0.5, 0.5]) {
      b.cylinder('rubber', 0.06, 0.07, 0.06, 8, { x: fx, y: 0.03, z: fz });
    }
  }

  // Heavy dark-navy machine bed
  b.boxBase('navyDark', 1.68, 0.24, 1.2, -0.06, 0.06, 0);

  // Main CNC enclosure body
  b.boxBase('archWhite', 1.44, 1.18, 1.14, -0.16, 0.3, 0);
  // Deep-blue side & upper trim accents
  b.boxBase('deepBlue', 1.48, 0.16, 1.18, -0.16, 1.34, 0);
  b.boxBase('archLight', 1.24, 0.14, 0.96, -0.16, 1.5, 0);
  // Left chip/coolant module
  b.boxBase('darkSteel', 0.26, 0.54, 0.72, -0.96, 0.06, -0.08);
  b.boxBase('teal', 0.28, 0.08, 0.74, -0.96, 0.6, -0.08);

  // Recessed front machining window (+Z) with visible interior spindle & table
  b.box('darkSteel', 0.94, 0.72, 0.14, { x: -0.16, y: 0.92, z: 0.52 });
  // Interior spindle head & workpiece
  b.cylinder('steel', 0.08, 0.06, 0.28, 8, { x: -0.16, y: 1.08, z: 0.56 });
  b.cylinder('teal', 0.05, 0.05, 0.08, 8, { x: -0.16, y: 0.91, z: 0.56 });
  b.box('archTrim', 0.44, 0.07, 0.16, { x: -0.16, y: 0.68, z: 0.56 });
  // Protective dark glass sliding door pane & handle
  b.box('darkGlass', 0.86, 0.64, 0.03, { x: -0.16, y: 0.92, z: 0.59 });
  b.box('steel', 0.035, 0.34, 0.06, { x: 0.22, y: 0.9, z: 0.62 });

  // Operator CNC control panel on front-right (+X, +Z)
  b.box('darkSteel', 0.24, 0.06, 0.06, { x: 0.62, y: 1.06, z: 0.36 });
  b.box('navyDark', 0.36, 0.56, 0.14, { x: 0.74, y: 1.02, z: 0.46, ry: -0.26 });
  // Glowing display screen
  b.box('tealLight', 0.26, 0.2, 0.03, { x: 0.72, y: 1.14, z: 0.53, ry: -0.26 });
  // Keypad block & red E-stop button
  b.box('archLight', 0.26, 0.16, 0.03, { x: 0.72, y: 0.92, z: 0.53, ry: -0.26 });
  b.cylinder('medicalRed', 0.035, 0.035, 0.04, 8, { x: 0.81, y: 0.8, z: 0.51, rx: Math.PI * 0.5, rz: 0.26 });

  // 3-tier status tower light on top
  b.cylinder('steel', 0.025, 0.025, 0.16, 8, { x: 0.36, y: 1.58, z: -0.32 });
  b.cylinder('tealLight', 0.045, 0.045, 0.07, 8, { x: 0.36, y: 1.69, z: -0.32 });
  b.cylinder('safetyYellow', 0.045, 0.045, 0.07, 8, { x: 0.36, y: 1.76, z: -0.32 });
  b.cylinder('industrialOrange', 0.045, 0.045, 0.07, 8, { x: 0.36, y: 1.83, z: -0.32 });

  return b.build('machine');
}

/**
 * 6-axis industrial robotic arm (~1.2 x 1.3 x 1.85, reaching toward +Z)
 * with heavy bolted pedestal, articulated orange/yellow links, and parallel gripper.
 */
export function createRobot(): THREE.Group {
  const b = new ModelBuilder();

  // Floor anchor plate & safety ring
  b.boxBase('archPlinth', 0.96, 0.08, 0.96, 0, 0, 0);
  b.cylinder('safetyYellow', 0.42, 0.44, 0.05, 12, { x: 0, y: 0.105, z: 0 });
  b.cylinder('navyDark', 0.33, 0.36, 0.28, 12, { x: 0, y: 0.27, z: 0 });

  // Rotating waist turret
  b.cylinder('industrialOrange', 0.26, 0.28, 0.26, 12, { x: 0, y: 0.54, z: 0 });
  b.box('darkSteel', 0.22, 0.22, 0.3, { x: 0, y: 0.62, z: -0.06 });

  // Shoulder joint drum
  b.cylinder('darkSteel', 0.16, 0.16, 0.34, 12, { x: 0, y: 0.68, z: 0, rz: Math.PI * 0.5 });

  // Lower arm angled upward and slightly backward (-Z)
  b.box('safetyYellow', 0.18, 0.74, 0.18, { x: 0, y: 1.02, z: -0.1, rx: -0.28 });
  // Side hydraulic piston detail
  b.cylinder('steel', 0.035, 0.035, 0.5, 8, { x: 0.14, y: 0.96, z: -0.08, rx: -0.28 });

  // Elbow joint housing
  b.cylinder('darkSteel', 0.13, 0.13, 0.3, 12, { x: 0, y: 1.36, z: -0.2, rz: Math.PI * 0.5 });
  b.box('industrialOrange', 0.2, 0.22, 0.26, { x: 0, y: 1.38, z: -0.24 });

  // Forearm reaching forward (+Z)
  b.box('safetyYellow', 0.15, 0.15, 0.68, { x: 0, y: 1.32, z: 0.14, rx: 0.18 });
  b.box('archWhite', 0.12, 0.05, 0.44, { x: 0, y: 1.4, z: 0.1, rx: 0.18 });

  // Wrist assembly & teal servo collar
  b.cylinder('darkSteel', 0.09, 0.09, 0.18, 10, { x: 0, y: 1.24, z: 0.48, rz: Math.PI * 0.5 });
  b.cylinder('teal', 0.075, 0.075, 0.12, 10, { x: 0, y: 1.15, z: 0.54, rx: 0.35 });
  b.cylinder('steel', 0.06, 0.06, 0.08, 10, { x: 0, y: 1.06, z: 0.57, rx: 0.35 });

  // Two-finger parallel gripper
  b.box('darkSteel', 0.24, 0.06, 0.08, { x: 0, y: 1.01, z: 0.59, rx: 0.35 });
  b.box('steel', 0.04, 0.18, 0.05, { x: -0.09, y: 0.91, z: 0.62, rx: 0.35 });
  b.box('steel', 0.04, 0.18, 0.05, { x: 0.09, y: 0.91, z: 0.62, rx: 0.35 });

  return b.build('robot');
}

/**
 * Roller conveyor belt (exact length 3.0 along X, height ~0.60, width ~0.84)
 * with 3 leg frames, deep-blue side channels, 13 steel rollers, and drive motor.
 */
export function createBelt(): THREE.Group {
  const b = new ModelBuilder();

  // 3 H-frame support legs along X
  for (const lx of [-1.24, 0, 1.24]) {
    for (const lz of [-0.36, 0.36]) {
      b.boxBase('darkSteel', 0.07, 0.5, 0.07, lx, 0.02, lz);
      b.boxBase('rubber', 0.12, 0.02, 0.12, lx, 0, lz);
    }
    // Crossbar brace between left & right legs
    b.box('darkSteel', 0.05, 0.05, 0.68, { x: lx, y: 0.2, z: 0 });
  }

  // Twin longitudinal deep-blue side channels (total length 3.0)
  for (const sz of [-0.38, 0.38]) {
    b.box('deepBlue', 2.94, 0.13, 0.07, { x: 0, y: 0.525, z: sz });
    // Safety-yellow end caps (completing exact 3.0 length)
    b.box('safetyYellow', 0.03, 0.13, 0.075, { x: -1.485, y: 0.525, z: sz });
    b.box('safetyYellow', 0.03, 0.13, 0.075, { x: 1.485, y: 0.525, z: sz });
  }

  // 13 polished steel rollers (top at y = 0.545 + 0.055 = 0.60)
  const rollerCount = 13;
  const span = 2.7;
  for (let i = 0; i < rollerCount; i += 1) {
    const rx = -span * 0.5 + (i / (rollerCount - 1)) * span;
    b.cylinder('steel', 0.055, 0.055, 0.7, 10, { x: rx, y: 0.545, z: 0, rx: Math.PI * 0.5 });
  }

  // Side drive motor & gearbox
  b.box('navyDark', 0.18, 0.16, 0.16, { x: -0.62, y: 0.38, z: 0.4 });
  b.cylinder('teal', 0.08, 0.08, 0.24, 10, { x: -0.44, y: 0.38, z: 0.44, rz: Math.PI * 0.5 });

  return b.build('belt');
}

/**
 * Warehouse pallet rack (~2.1 x 0.96 x 2.02, facade on +Z)
 * with blue upright frames, orange load beams, 3 tiers, and assorted cargo boxes.
 */
export function createRack(): THREE.Group {
  const b = new ModelBuilder();

  // 4 upright deep-blue steel columns & floor baseplates
  for (const ux of [-0.98, 0.98]) {
    for (const uz of [-0.42, 0.42]) {
      b.boxBase('darkSteel', 0.12, 0.03, 0.12, ux, 0, uz);
      b.boxBase('deepBlue', 0.07, 2.0, 0.07, ux, 0.03, uz);
    }
    // Side horizontal & diagonal bracing
    for (const by of [0.35, 0.98, 1.62]) {
      b.box('deepBlue', 0.04, 0.04, 0.78, { x: ux, y: by, z: 0 });
    }
    b.box('deepBlue', 0.035, 0.035, 0.94, { x: ux, y: 0.66, z: 0, rx: 0.65 });
    b.box('deepBlue', 0.035, 0.035, 0.94, { x: ux, y: 1.3, z: 0, rx: -0.65 });
  }

  // 3 shelf tiers: orange beams + light-gray decking
  const shelfHeights = [0.16, 0.78, 1.4];
  for (const sy of shelfHeights) {
    b.box('industrialOrange', 1.94, 0.08, 0.05, { x: 0, y: sy, z: 0.42 });
    b.box('industrialOrange', 1.94, 0.08, 0.05, { x: 0, y: sy, z: -0.42 });
    b.box('archLight', 1.9, 0.03, 0.82, { x: 0, y: sy + 0.035, z: 0 });
  }

  // Tier 1 boxes (resting on y = 0.21)
  b.boxBase('cardboard', 0.56, 0.42, 0.62, -0.58, 0.21, 0.02);
  b.boxBase('cardboardDark', 0.48, 0.36, 0.58, 0.02, 0.21, -0.02);
  b.boxBase('teal', 0.52, 0.32, 0.6, 0.6, 0.21, 0.03);

  // Tier 2 boxes (resting on y = 0.83)
  b.boxBase('cardboardDark', 0.52, 0.4, 0.6, -0.6, 0.83, -0.03);
  b.boxBase('cardboard', 0.44, 0.44, 0.56, -0.06, 0.83, 0.02);
  b.boxBase('cardboard', 0.56, 0.34, 0.62, 0.54, 0.83, -0.01);

  // Tier 3 boxes (resting on y = 1.45)
  b.boxBase('deepBlue', 0.5, 0.34, 0.58, -0.56, 1.45, 0.01);
  b.boxBase('cardboard', 0.58, 0.42, 0.62, 0.08, 1.45, -0.02);
  b.boxBase('cardboardDark', 0.42, 0.3, 0.54, 0.66, 1.45, 0.03);

  return b.build('rack');
}

/**
 * Loaded wooden Euro-pallet (~1.3 x 1.0 x 1.05)
 * with stringers, spacer blocks, top slats, stacked cardboard boxes, and straps.
 */
export function createPallet(): THREE.Group {
  const b = new ModelBuilder();

  // Bottom runners (3 along X)
  for (const rz of [-0.42, 0, 0.42]) {
    b.boxBase('wood', 1.26, 0.03, 0.12, 0, 0, rz);
  }
  // 9 spacer blocks
  for (const bx of [-0.54, 0, 0.54]) {
    for (const bz of [-0.42, 0, 0.42]) {
      b.boxBase('wood', 0.14, 0.08, 0.12, bx, 0.03, bz);
    }
  }
  // 5 top deck slats
  for (const sz of [-0.42, -0.21, 0, 0.21, 0.42]) {
    b.boxBase('wood', 1.26, 0.03, 0.14, 0, 0.11, sz);
  }

  // Stacked cargo resting on y = 0.14
  b.boxBase('cardboard', 0.58, 0.44, 0.46, -0.29, 0.14, -0.22);
  b.boxBase('cardboardDark', 0.54, 0.44, 0.44, 0.3, 0.14, -0.22);
  b.boxBase('cardboardDark', 0.56, 0.38, 0.42, -0.28, 0.14, 0.25);
  b.boxBase('cardboard', 0.52, 0.42, 0.42, 0.3, 0.14, 0.25);

  // Top layer boxes
  b.boxBase('teal', 0.48, 0.3, 0.44, -0.22, 0.58, -0.18);
  b.boxBase('cardboard', 0.46, 0.34, 0.42, 0.28, 0.58, -0.16);

  // Dark cargo strapping bands
  b.box('navyDark', 0.03, 0.46, 0.92, { x: -0.29, y: 0.37, z: 0 });
  b.box('navyDark', 0.03, 0.46, 0.92, { x: 0.3, y: 0.37, z: 0 });

  return b.build('pallet');
}
