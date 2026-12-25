import type { ModelBuilder } from '../objectsBuilder';
import {
  bottle,
  conveyor,
  hmi,
  hopper,
  HPI,
  hTank,
  legs,
  motor,
  pallet,
  pipeX,
  pipeY,
  rack,
  sack,
  truckChassis,
  vat,
  type AgroPartBuilder,
} from './agroHelpers';

// 80–89 Молокопереработка
function milkReceivingPost(b: ModelBuilder): void {
  b.boxBase('steel', 1.95, 0.12, 1.15, 0, 0, 0);
  vat(b, 'steel', 0.34, 0.86, 0.32, -0.42, 0, true);
  motor(b, 0.25, 0.32, 0.16, 'deepBlue', 1.0);
  pipeX(b, -0.1, 0.72, 0.56, 0.16, 0.045, 'steel');
  pipeY(b, 0.65, 0.12, 1.38, -0.22, 0.045, 'steel');
  b.boxBase('deepBlue', 0.42, 0.48, 0.24, 0.65, 1.12, -0.22);
  hmi(b, 0.65, 1.38, -0.08, 0, 0.8);
  b.cylinder('rubber', 0.036, 0.036, 0.78, 8, { x: -0.98, y: 0.48, z: 0.24, rz: 0.45 });
}

function creamSeparator(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.05, 0.14, 1.05, 0, 0, 0);
  b.cylinder('steel', 0.34, 0.44, 0.96, 14, { x: 0, y: 0.62, z: 0 });
  b.cylinder('steel', 0.48, 0.42, 0.46, 16, { x: 0, y: 1.32, z: 0 });
  b.cone('steel', 0.46, 0.34, 16, { x: 0, y: 1.72, z: 0 });
  pipeX(b, 0.2, 0.78, 1.56, -0.12, 0.042, 'steel');
  pipeX(b, 0.2, 0.78, 1.38, 0.14, 0.036, 'safetyYellow');
  pipeY(b, 0, 1.88, 2.22, 0, 0.05, 'steel');
  motor(b, -0.52, 0.46, 0, 'deepBlue', 0.9);
}

function homogenizer(b: ModelBuilder): void {
  b.boxBase('steel', 1.55, 1.08, 1.12, -0.12, 0, 0);
  b.boxBase('darkSteel', 0.32, 0.48, 0.86, 0.72, 0.52, 0);
  for (const pz of [-0.26, 0, 0.26]) {
    b.cylinder('steel', 0.075, 0.075, 0.42, 10, { x: 0.72, y: 1.14, z: pz });
    b.cylinder('archWhite', 0.07, 0.07, 0.04, 10, { x: 0.72, y: 1.4, z: pz, rx: HPI });
  }
  pipeX(b, 0.72, 1.15, 0.68, 0, 0.045, 'steel');
  hmi(b, -0.1, 0.88, 0.58, 0, 0.8);
}

function butterChurn(b: ModelBuilder): void {
  for (const sx of [-0.88, 0.88]) {
    b.boxBase('darkSteel', 0.16, 1.28, 0.82, sx, 0, 0);
  }
  b.cylinder('steel', 0.56, 0.56, 1.48, 16, { x: 0, y: 1.18, z: 0, rz: HPI });
  b.cylinder('darkSteel', 0.22, 0.22, 0.08, 12, { x: 0, y: 1.18, z: 0.55, rx: HPI });
  b.cylinder('safetyYellow', 0.14, 0.14, 0.06, 10, { x: 0, y: 1.18, z: 0.58, rx: HPI });
  motor(b, -1.16, 1.18, 0, 'deepBlue', 0.95);
}

function curdVat(b: ModelBuilder): void {
  legs(b, 1.15, 0.52, 0.42, 0.04, 'steel');
  b.boxBase('steel', 2.65, 0.72, 1.25, 0, 0.42, 0);
  b.boxBase('archWhite', 2.48, 0.14, 1.08, 0, 1.02, 0);
  for (const sx of [-1.22, 1.22]) {
    pipeY(b, sx, 1.14, 1.88, 0, 0.04, 'steel');
  }
  b.boxBase('steel', 2.62, 0.12, 0.16, 0, 1.82, 0);
  b.boxBase('deepBlue', 0.42, 0.24, 0.26, -0.25, 1.72, 0);
  pipeY(b, -0.25, 1.08, 1.72, 0, 0.025, 'steel');
}

function cheesePress(b: ModelBuilder): void {
  legs(b, 1.15, 0.42, 0.72, 0.036, 'steel');
  b.boxBase('steel', 2.55, 0.12, 0.96, 0, 0.72, 0);
  for (const sx of [-1.2, 1.2]) {
    b.boxBase('steel', 0.1, 0.78, 0.92, sx, 0.84, 0);
  }
  b.cylinder('deepBlue', 0.08, 0.08, 0.56, 10, { x: -1.48, y: 1.18, z: 0, rz: HPI });
  pipeX(b, -1.2, -0.85, 1.18, 0, 0.04, 'steel');
  for (let i = 0; i < 4; i += 1) {
    const x = -0.72 + i * 0.48;
    b.cylinder('safetyYellow', 0.24, 0.24, 0.34, 12, { x, y: 1.12, z: 0, rz: HPI });
    b.boxBase('steel', 0.04, 0.56, 0.62, x + 0.22, 0.84, 0);
  }
}

function cheeseMolds(b: ModelBuilder): void {
  rack(b, 1.95, 1.85, 0.88, 4, 'steel', 'archLight');
  for (let l = 0; l < 4; l += 1) {
    const y = 0.2 + l * 0.53;
    for (let i = 0; i < 4; i += 1) {
      const x = -0.66 + i * 0.44;
      const mat = l % 2 === 0 ? 'archWhite' : 'safetyYellow';
      b.cylinder(mat, 0.16, 0.16, 0.24, 12, { x, y: y + 0.12, z: 0 });
    }
  }
}

function brineVat(b: ModelBuilder): void {
  b.boxBase('archPlinth', 2.65, 0.16, 1.65, 0, 0, 0);
  b.boxBase('steel', 2.52, 0.92, 1.52, 0, 0.16, 0);
  b.boxBase('tealLight', 2.34, 0.08, 1.34, 0, 0.96, 0);
  for (const [cx, cz] of [
    [-0.65, -0.28],
    [0, -0.25],
    [0.65, -0.28],
    [-0.45, 0.28],
    [0.42, 0.26],
  ]) {
    b.cylinder('safetyYellow', 0.2, 0.2, 0.14, 12, { x: cx, y: 1.04, z: cz });
  }
  pipeY(b, 1.32, 0.16, 1.02, -0.45, 0.045, 'steel');
}

function yogurtFiller(b: ModelBuilder): void {
  conveyor(b, 2.55, 0.74, 0.86, 'steel', 'archLight');
  b.boxBase('steel', 1.05, 1.18, 0.88, 0, 0.86, 0);
  hopper(b, 'steel', 0.42, 0.16, 0.52, -0.18, 2.04, 0, 12);
  b.cylinder('safetyYellow', 0.16, 0.16, 0.36, 10, { x: 0.32, y: 2.24, z: 0, rx: HPI });
  for (let i = 0; i < 6; i += 1) {
    b.cylinder('archWhite', 0.065, 0.05, 0.14, 8, { x: -1.0 + i * 0.4, y: 0.93, z: 0 });
    b.cylinder('deepBlue', 0.068, 0.068, 0.02, 8, { x: -1.0 + i * 0.4, y: 1.01, z: 0 });
  }
  hmi(b, 0.42, 1.52, 0.46, 0, 0.78);
}

function milkPackaging(b: ModelBuilder): void {
  pallet(b, 1.65, 1.3, 0, 0, 0);
  for (const [bx, bz] of [
    [-0.4, -0.32],
    [0.4, -0.32],
    [-0.4, 0.32],
    [0.4, 0.32],
  ]) {
    b.boxBase('cardboard', 0.68, 0.18, 0.52, bx, 0.11, bz);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const px = bx + dx * 0.18;
        const pz = bz + dz * 0.14;
        b.boxBase('archWhite', 0.12, 0.32, 0.11, px, 0.16, pz);
        b.boxBase('deepBlue', 0.122, 0.1, 0.112, px, 0.32, pz);
        b.cylinder('deepBlue', 0.024, 0.024, 0.03, 6, { x: px, y: 0.495, z: pz });
      }
    }
  }
}

// 90–99 Масло и семена
function seedHopper(b: ModelBuilder): void {
  legs(b, 0.68, 0.68, 1.15, 0.055, 'darkSteel');
  hopper(b, 'steel', 1.05, 0.24, 0.85, 0, 0.62, 0, 4);
  b.boxBase('steel', 1.48, 1.55, 1.48, 0, 1.47, 0);
  b.cone('steel', 1.08, 0.48, 4, { x: 0, y: 3.26, z: 0, ry: Math.PI * 0.25 });
  b.boxBase('safetyYellow', 0.08, 2.85, 0.36, 0.82, 0.1, 0);
}

function seedHuller(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.35, 0.46, 1.1, 0, 0, 0);
  b.cylinder('deepBlue', 0.48, 0.48, 0.92, 14, { x: -0.1, y: 0.92, z: 0 });
  hopper(b, 'steel', 0.44, 0.18, 0.52, -0.1, 1.38, 0, 10);
  motor(b, 0.52, 0.72, 0, 'safetyYellow', 0.95);
  pipeY(b, -0.68, 0.46, 1.92, 0, 0.1, 'steel');
  b.box('steel', 0.46, 0.08, 0.36, { x: 0.48, y: 0.42, z: 0.36, rz: -0.4 });
}

function seedRollerMill(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.68, 0.26, 1.22, 0, 0, 0);
  b.boxBase('deepBlue', 1.52, 1.18, 1.08, 0, 0.26, 0);
  for (const rz of [-0.22, 0.22]) {
    b.cylinder('steel', 0.2, 0.2, 1.12, 14, { x: 0, y: 1.05, z: rz, rz: HPI });
  }
  hopper(b, 'steel', 0.68, 0.32, 0.54, 0, 1.44, 0, 4);
  for (const hz of [-0.58, 0.58]) {
    b.cylinder('safetyYellow', 0.12, 0.12, 0.05, 10, { x: 0.58, y: 0.96, z: hz, rx: HPI });
  }
}

function seedRoaster(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.45, 0.24, 1.45, 0, 0, 0);
  for (let i = 0; i < 4; i += 1) {
    b.cylinder(i % 2 === 0 ? 'darkSteel' : 'steel', 0.68, 0.68, 0.44, 16, { x: 0, y: 0.46 + i * 0.48, z: 0 });
    b.cylinder('industrialOrange', 0.71, 0.71, 0.05, 16, { x: 0, y: 0.68 + i * 0.48, z: 0 });
  }
  pipeY(b, 0, 2.2, 2.82, 0, 0.08, 'darkSteel');
  motor(b, 0, 2.86, 0, 'deepBlue', 0.95);
  pipeY(b, 0.78, 0.24, 2.15, 0, 0.055, 'industrialOrange');
}

function screwOilPress(b: ModelBuilder): void {
  b.boxBase('darkSteel', 2.45, 0.52, 0.96, 0, 0, 0);
  motor(b, -0.95, 0.86, 0, 'deepBlue', 1.25);
  b.cylinder('steel', 0.24, 0.24, 1.32, 12, { x: 0.25, y: 0.88, z: 0, rz: HPI });
  for (let i = 0; i < 5; i += 1) {
    b.cylinder('darkSteel', 0.27, 0.27, 0.04, 12, { x: -0.25 + i * 0.25, y: 0.88, z: 0, rz: HPI });
  }
  hopper(b, 'steel', 0.46, 0.18, 0.56, -0.32, 1.12, 0, 4);
  b.boxBase('safetyYellow', 1.12, 0.14, 0.56, 0.25, 0.52, 0);
  b.cone('darkSteel', 0.16, 0.26, 10, { x: 1.04, y: 0.88, z: 0, rz: -HPI });
}

function oilFilterPress(b: ModelBuilder): void {
  b.boxBase('deepBlue', 2.55, 0.14, 1.05, 0, 0, 0);
  b.boxBase('deepBlue', 0.22, 1.18, 0.96, -1.12, 0.14, 0);
  b.boxBase('deepBlue', 0.22, 1.18, 0.96, 1.12, 0.14, 0);
  for (const sz of [-0.42, 0.42]) {
    pipeX(b, -1.12, 1.12, 0.88, sz, 0.045, 'steel');
  }
  for (let i = 0; i < 9; i += 1) {
    b.boxBase(i % 2 === 0 ? 'archWhite' : 'darkSteel', 0.12, 0.76, 0.76, -0.76 + i * 0.16, 0.46, 0);
  }
  b.cylinder('steel', 0.07, 0.07, 0.52, 10, { x: 0.82, y: 0.86, z: 0, rz: HPI });
  b.boxBase('safetyYellow', 1.85, 0.14, 0.74, -0.1, 0.14, 0);
}

function oilCollector(b: ModelBuilder): void {
  hTank(b, 'steel', 0.62, 1.85, 0.96, -0.1, 0);
  pipeY(b, 0.92, 0.36, 1.52, 0.38, 0.025, 'safetyYellow');
  motor(b, 1.08, 0.32, 0, 'deepBlue', 0.85);
  pipeX(b, 0.76, 1.12, 0.56, 0, 0.04, 'steel');
}

function refiningColumn(b: ModelBuilder): void {
  b.boxBase('archPlinth', 1.45, 0.2, 1.45, -0.1, 0, 0);
  b.cylinder('steel', 0.46, 0.46, 3.15, 16, { x: -0.1, y: 1.78, z: 0 });
  for (let i = 0; i < 5; i += 1) {
    b.cylinder('darkSteel', 0.52, 0.52, 0.05, 16, { x: -0.1, y: 0.68 + i * 0.58, z: 0 });
  }
  b.sphere('steel', 0.46, 12, 8, { x: -0.1, y: 3.35, z: 0 });
  b.cylinder('deepBlue', 0.24, 0.24, 1.45, 12, { x: 0.78, y: 1.15, z: 0 });
  pipeX(b, 0.34, 0.78, 1.65, 0, 0.055, 'steel');
  pipeY(b, 0.78, 1.88, 3.35, 0, 0.055, 'steel');
  pipeX(b, -0.1, 0.78, 3.35, 0, 0.055, 'steel');
}

function oilFiller(b: ModelBuilder): void {
  conveyor(b, 2.75, 0.64, 0.86, 'steel', 'rubber');
  b.boxBase('steel', 1.12, 1.24, 0.84, 0, 0.86, 0);
  hTank(b, 'steel', 0.26, 0.82, 2.28, 0, 0);
  for (let i = 0; i < 6; i += 1) {
    bottle(b, -1.05 + i * 0.42, 0.86, 0, 'safetyYellow', 'medicalRed', 1.1);
  }
  hmi(b, 0.48, 1.54, 0.44, 0, 0.75);
}

function oilCanisters(b: ModelBuilder): void {
  pallet(b, 1.65, 1.3, 0, 0, 0);
  for (let tier = 0; tier < 2; tier += 1) {
    const y = 0.11 + tier * 0.54;
    for (const cx of [-0.46, 0, 0.46]) {
      for (const cz of [-0.32, 0.32]) {
        b.boxBase('safetyYellow', 0.36, 0.48, 0.26, cx, y, cz);
        b.cylinder('medicalRed', 0.045, 0.045, 0.05, 8, { x: cx + 0.08, y: y + 0.505, z: cz });
      }
    }
  }
}

// 100–109 Сахар и сироп
function beetSlicer(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.35, 0.46, 1.25, 0, 0, 0);
  b.cylinder('deepBlue', 0.54, 0.54, 0.72, 16, { x: 0, y: 0.82, z: 0 });
  hopper(b, 'steel', 0.62, 0.36, 0.64, 0, 1.18, 0, 12);
  b.boxBase('safetyYellow', 0.46, 0.44, 0.08, 0, 0.62, 0.56);
  b.box('steel', 0.56, 0.08, 0.42, { x: 0.68, y: 0.36, z: 0, rz: -0.35 });
  motor(b, -0.78, 0.64, 0, 'deepBlue', 0.95);
}

function sugarDiffuser(b: ModelBuilder): void {
  for (const sx of [-0.95, 0.95]) {
    b.boxBase('darkSteel', 0.28, 0.64, 1.35, sx, 0, 0);
  }
  b.cylinder('steel', 0.68, 0.68, 2.75, 16, { x: 0, y: 1.24, z: 0, rz: HPI - 0.12 });
  for (const rx of [-0.92, 0.92]) {
    b.cylinder('industrialOrange', 0.73, 0.73, 0.14, 16, { x: rx, y: 1.24 + rx * 0.12, z: 0, rz: HPI - 0.12 });
  }
  hopper(b, 'steel', 0.44, 0.2, 0.48, -1.22, 1.72, 0, 4);
  pipeY(b, 1.26, 0.2, 1.48, 0, 0.12, 'steel');
}

function pulpPress(b: ModelBuilder): void {
  b.boxBase('darkSteel', 2.45, 0.46, 1.15, 0, 0, 0);
  b.cylinder('steel', 0.38, 0.38, 1.42, 14, { x: 0.15, y: 0.92, z: 0, rz: HPI });
  hopper(b, 'deepBlue', 0.52, 0.26, 0.58, -0.35, 1.28, 0, 4);
  motor(b, -0.95, 0.88, 0, 'deepBlue', 1.35);
  b.boxBase('tealLight', 1.25, 0.12, 0.72, 0.15, 0.46, 0);
  b.box('steel', 0.42, 0.18, 0.46, { x: 1.05, y: 0.82, z: 0 });
}

function juiceTank(b: ModelBuilder): void {
  vat(b, 'steel', 0.78, 1.65, 0.46, 0, 0, true);
  motor(b, 0, 2.48, 0, 'deepBlue', 0.85);
  b.cylinder('darkGlass', 0.14, 0.14, 0.06, 10, { x: 0, y: 1.35, z: 0.78, rx: HPI });
  pipeX(b, 0.76, 1.18, 0.82, 0, 0.055, 'steel');
  pipeY(b, 1.18, 0.08, 0.86, 0, 0.055, 'steel');
}

function syrupKettle(b: ModelBuilder): void {
  legs(b, 0.62, 0.62, 0.54, 0.045, 'darkSteel');
  b.cylinder('industrialOrange', 0.74, 0.66, 0.86, 16, { x: 0, y: 0.96, z: 0 });
  b.cylinder('steel', 0.76, 0.76, 0.34, 16, { x: 0, y: 1.56, z: 0 });
  b.sphere('steel', 0.72, 14, 8, { x: 0, y: 1.72, z: 0 });
  pipeY(b, 0, 2.38, 2.86, 0, 0.11, 'steel');
  pipeX(b, 0.68, 1.05, 0.74, 0, 0.05, 'steel');
  b.cylinder('medicalRed', 0.08, 0.08, 0.04, 8, { x: 0.96, y: 0.86, z: 0 });
}

function sugarVacuumPan(b: ModelBuilder): void {
  vat(b, 'steel', 0.76, 1.95, 0.52, -0.15, 0, false, true);
  for (let i = 0; i < 3; i += 1) {
    b.cylinder('darkGlass', 0.11, 0.11, 0.06, 10, { x: -0.15, y: 1.05 + i * 0.45, z: 0.76, rx: HPI });
  }
  pipeY(b, -0.15, 2.95, 3.45, 0, 0.14, 'steel');
  pipeX(b, -0.15, 0.92, 3.42, 0, 0.11, 'steel');
  pipeY(b, 0.92, 0.08, 3.45, 0, 0.1, 'darkSteel');
}

function sugarCentrifuge(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.35, 0.22, 1.25, 0, 0, 0);
  b.cylinder('archLight', 0.56, 0.56, 0.96, 16, { x: 0, y: 0.7, z: 0 });
  for (const sx of [-0.58, 0.58]) {
    b.boxBase('darkSteel', 0.1, 1.85, 0.1, sx, 0.22, 0);
  }
  b.boxBase('darkSteel', 1.28, 0.12, 0.42, 0, 2.02, 0);
  b.cylinder('deepBlue', 0.24, 0.24, 0.56, 12, { x: 0, y: 2.38, z: 0 });
  pipeY(b, 0, 1.18, 2.1, 0, 0.06, 'steel');
  b.box('archWhite', 0.42, 0.08, 0.36, { x: 0, y: 0.36, z: 0.68, rx: 0.35 });
}

function sugarDryer(b: ModelBuilder): void {
  for (const sx of [-0.88, 0.88]) {
    b.boxBase('darkSteel', 0.24, 0.56, 1.18, sx, 0, 0);
  }
  b.cylinder('steel', 0.54, 0.54, 2.35, 16, { x: -0.1, y: 1.06, z: 0, rz: HPI });
  b.boxBase('industrialOrange', 0.52, 1.12, 0.92, -1.42, 0.1, 0);
  b.cylinder('deepBlue', 0.28, 0.28, 0.88, 12, { x: 1.22, y: 1.68, z: 0 });
  b.cone('deepBlue', 0.28, 0.48, 12, { x: 1.22, y: 1.0, z: 0, rx: Math.PI });
}

function sugarDoser(b: ModelBuilder): void {
  legs(b, 0.55, 0.55, 1.48, 0.04, 'darkSteel');
  b.boxBase('steel', 1.22, 0.1, 1.22, 0, 1.46, 0);
  hopper(b, 'steel', 0.68, 0.18, 0.82, 0, 1.56, 0, 4);
  b.cylinder('steel', 0.12, 0.1, 0.48, 10, { x: 0, y: 1.22, z: 0 });
  sack(b, 'archWhite', 0, 0.02, 0, true);
  hmi(b, 0.52, 1.28, 0.56, 0, 0.78);
}

function sugarBags(b: ModelBuilder): void {
  pallet(b, 1.75, 1.35, 0, 0, 0);
  for (let l = 0; l < 3; l += 1) {
    const y = 0.11 + l * 0.21;
    for (const sx of [-0.42, 0.42]) {
      for (const sz of [-0.32, 0.32]) {
        sack(b, 'archWhite', sx, y, sz, false);
        b.box('deepBlue', 0.24, 0.02, 0.12, { x: sx, y: y + 0.21, z: sz });
      }
    }
  }
  sack(b, 'archWhite', 0, 0.74, 0, true);
}

// 110–119 Крупа и мука
function destoner(b: ModelBuilder): void {
  legs(b, 0.72, 0.48, 0.62, 0.036, 'darkSteel');
  b.box('deepBlue', 1.75, 0.36, 1.08, { x: 0, y: 0.88, z: 0, rz: 0.18 });
  b.box('steel', 1.62, 0.08, 0.96, { x: 0, y: 1.08, z: 0, rz: 0.18 });
  hopper(b, 'steel', 0.68, 0.22, 0.56, 0, 1.28, 0, 4);
  pipeY(b, 0, 1.84, 2.38, 0, 0.11, 'steel');
  b.box('steel', 0.38, 0.08, 0.34, { x: -0.96, y: 0.58, z: 0, rz: 0.4 });
  b.box('steel', 0.38, 0.08, 0.34, { x: 0.96, y: 0.92, z: 0, rz: -0.4 });
}

function grainWasher(b: ModelBuilder): void {
  b.boxBase('steel', 2.05, 0.68, 0.96, -0.2, 0, 0);
  b.cylinder('steel', 0.32, 0.32, 1.55, 14, { x: -0.25, y: 0.88, z: 0, rz: HPI });
  b.cylinder('deepBlue', 0.34, 0.34, 1.75, 14, { x: 0.96, y: 0.96, z: 0 });
  pipeX(b, 0.45, 0.85, 0.92, 0, 0.09, 'steel');
  hopper(b, 'steel', 0.36, 0.16, 0.42, -0.88, 1.18, 0, 4);
  b.boxBase('tealLight', 1.1, 0.06, 0.62, -0.25, 0.66, 0);
}

function grainHuller(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.45, 0.32, 1.05, 0, 0, 0);
  b.boxBase('deepBlue', 1.28, 1.12, 0.96, 0, 0.32, 0);
  b.cylinder('safetyYellow', 0.36, 0.36, 0.72, 14, { x: 0, y: 0.98, z: 0, rx: HPI });
  hopper(b, 'steel', 0.48, 0.2, 0.48, 0, 1.44, 0, 4);
  b.boxBase('steel', 0.34, 1.32, 0.38, 0.82, 0.32, 0);
}

function plansifter(b: ModelBuilder): void {
  for (const sx of [-1.02, 1.02]) {
    for (const sz of [-0.72, 0.72]) {
      b.boxBase('darkSteel', 0.09, 2.55, 0.09, sx, 0, sz);
    }
  }
  b.boxBase('darkSteel', 2.15, 0.1, 1.54, 0, 2.48, 0);
  b.boxBase('archWhite', 1.56, 1.52, 1.12, 0, 0.56, 0);
  for (let i = 0; i < 6; i += 1) {
    b.boxBase('wood', 1.6, 0.04, 1.16, 0, 0.72 + i * 0.24, 0);
  }
  for (const rx of [-0.52, 0.52]) {
    pipeY(b, rx, 2.08, 2.48, -0.26, 0.06, 'archLight');
    pipeY(b, rx, 2.08, 2.48, 0.26, 0.06, 'archLight');
  }
}

function flourRollerMill(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.85, 0.22, 1.32, 0, 0, 0);
  b.boxBase('archWhite', 1.72, 1.26, 1.18, 0, 0.22, 0);
  b.box('deepBlue', 1.74, 0.34, 1.22, { x: 0, y: 0.58, z: 0 });
  for (const cx of [-0.45, 0.45]) {
    b.cylinder('darkGlass', 0.16, 0.16, 0.52, 12, { x: cx, y: 1.74, z: 0 });
    b.cylinder('steel', 0.18, 0.18, 0.06, 12, { x: cx, y: 2.02, z: 0 });
  }
  hmi(b, 0, 1.18, 0.62, 0, 0.78);
}

function flourSifter(b: ModelBuilder): void {
  b.cylinder('darkSteel', 0.52, 0.56, 0.44, 16, { x: 0, y: 0.22, z: 0 });
  b.cylinder('steel', 0.58, 0.58, 0.58, 16, { x: 0, y: 0.76, z: 0 });
  b.cylinder('safetyYellow', 0.61, 0.61, 0.06, 16, { x: 0, y: 0.88, z: 0 });
  b.cone('steel', 0.58, 0.28, 16, { x: 0, y: 1.19, z: 0 });
  pipeX(b, 0.54, 0.96, 0.78, 0, 0.08, 'steel');
  pipeX(b, -0.92, -0.54, 0.62, 0, 0.06, 'archWhite');
}

function flourPneumatic(b: ModelBuilder): void {
  b.boxBase('darkSteel', 2.25, 0.14, 1.15, 0, 0, 0);
  motor(b, -0.78, 0.44, 0, 'deepBlue', 1.3);
  b.cylinder('steel', 0.28, 0.28, 0.72, 12, { x: 0, y: 0.52, z: 0 });
  b.cylinder('archLight', 0.34, 0.34, 1.12, 14, { x: 0.78, y: 1.32, z: 0 });
  b.cone('archLight', 0.34, 0.46, 14, { x: 0.78, y: 0.54, z: 0, rx: Math.PI });
  pipeX(b, -0.45, 0.78, 1.98, 0, 0.065, 'steel');
  pipeY(b, -0.45, 0.52, 1.98, 0, 0.065, 'steel');
  pipeY(b, 0.78, 1.88, 2.02, 0, 0.065, 'steel');
}

function flourSilo(b: ModelBuilder): void {
  legs(b, 0.64, 0.64, 1.15, 0.055, 'darkSteel');
  b.cone('archWhite', 0.88, 0.82, 16, { x: 0, y: 0.92, z: 0, rx: Math.PI });
  b.cylinder('archWhite', 0.88, 0.88, 1.85, 16, { x: 0, y: 2.24, z: 0 });
  b.cone('archLight', 0.88, 0.38, 16, { x: 0, y: 3.36, z: 0 });
  b.cylinder('deepBlue', 0.22, 0.22, 0.32, 10, { x: 0, y: 3.68, z: 0 });
  pipeX(b, 0, 1.05, 0.42, 0, 0.08, 'steel');
}

function flourMixer(b: ModelBuilder): void {
  legs(b, 0.96, 0.46, 0.68, 0.04, 'darkSteel');
  b.boxBase('steel', 2.05, 0.82, 0.98, -0.1, 0.68, 0);
  b.cylinder('steel', 0.48, 0.48, 2.05, 14, { x: -0.1, y: 0.76, z: 0, rz: HPI });
  b.boxBase('archLight', 1.85, 0.08, 0.86, -0.1, 1.5, 0);
  motor(b, 1.06, 1.08, 0, 'deepBlue', 1.15);
  b.cylinder('steel', 0.14, 0.14, 0.32, 10, { x: -0.1, y: 0.36, z: 0 });
}

function flourTruck(b: ModelBuilder): void {
  truckChassis(b, 3.45, 1.68, 'deepBlue', 0.34);
  b.cylinder('archWhite', 0.68, 0.68, 2.08, 16, { x: -0.46, y: 1.62, z: 0, rz: HPI });
  for (const cx of [-1.08, -0.46, 0.16]) {
    b.cone('archLight', 0.36, 0.48, 12, { x: cx, y: 0.98, z: 0, rx: Math.PI });
    b.cylinder('darkSteel', 0.16, 0.16, 0.1, 10, { x: cx, y: 2.34, z: 0 });
  }
  b.boxBase('steel', 1.9, 0.06, 0.46, -0.46, 2.3, 0);
}

export const AGRO_DAIRY_OIL_SUGAR_BUILDERS: ReadonlyArray<AgroPartBuilder> = [
  milkReceivingPost,
  creamSeparator,
  homogenizer,
  butterChurn,
  curdVat,
  cheesePress,
  cheeseMolds,
  brineVat,
  yogurtFiller,
  milkPackaging,
  seedHopper,
  seedHuller,
  seedRollerMill,
  seedRoaster,
  screwOilPress,
  oilFilterPress,
  oilCollector,
  refiningColumn,
  oilFiller,
  oilCanisters,
  beetSlicer,
  sugarDiffuser,
  pulpPress,
  juiceTank,
  syrupKettle,
  sugarVacuumPan,
  sugarCentrifuge,
  sugarDryer,
  sugarDoser,
  sugarBags,
  destoner,
  grainWasher,
  grainHuller,
  plansifter,
  flourRollerMill,
  flourSifter,
  flourPneumatic,
  flourSilo,
  flourMixer,
  flourTruck,
];
