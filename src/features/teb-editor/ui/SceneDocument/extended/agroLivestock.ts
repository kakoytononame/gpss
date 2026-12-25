import type { ModelBuilder } from '../objectsBuilder';
import { cabinet, conveyor, hmi, hopper, HPI, legs, motor, pallet, pipeX, pipeY, rack, truckChassis, workTable, type AgroPartBuilder } from './agroHelpers';

// 40–49 Молочная ферма
function cowStall(b: ModelBuilder): void {
  b.boxBase('archPlinth', 2.8, 0.1, 2.2, 0, 0, 0);
  b.boxBase('rubber', 2.5, 0.05, 1.85, 0, 0.1, 0.08);
  b.boxBase('wood', 2.55, 0.12, 0.12, 0, 0.15, -0.78);
  for (const sx of [-1.18, 0, 1.18]) {
    pipeY(b, sx, 0.1, 1.22, -0.82, 0.032, 'steel');
    b.cylinder('steel', 0.028, 0.028, 1.65, 8, { x: sx, y: 1.15, z: -0.02, rx: HPI });
    b.cylinder('steel', 0.028, 0.028, 1.55, 8, { x: sx, y: 0.62, z: -0.04, rx: HPI });
    pipeY(b, sx, 0.62, 1.15, 0.78, 0.028, 'steel');
  }
  pipeX(b, -1.2, 1.2, 1.2, -0.82, 0.03, 'steel');
}

function dairyCow(b: ModelBuilder): void {
  for (const lx of [-0.52, 0.52]) {
    for (const lz of [-0.22, 0.22]) {
      b.cylinder('archWhite', 0.06, 0.05, 0.76, 8, { x: lx, y: 0.38, z: lz });
      b.cylinder('rubber', 0.055, 0.06, 0.08, 8, { x: lx, y: 0.04, z: lz });
    }
  }
  b.boxBase('archWhite', 1.48, 0.68, 0.64, 0, 0.72, 0);
  b.box('rubber', 0.52, 0.44, 0.66, { x: -0.22, y: 1.12, z: 0 });
  b.box('rubber', 0.36, 0.32, 0.66, { x: 0.38, y: 1.0, z: 0 });
  b.sphere('skin', 0.18, 8, 6, { x: -0.34, y: 0.68, z: 0 });
  b.box('archWhite', 0.44, 0.34, 0.34, { x: 0.94, y: 1.28, z: 0, rz: -0.22 });
  b.box('skin', 0.14, 0.2, 0.26, { x: 1.18, y: 1.2, z: 0 });
  for (const hz of [-0.18, 0.18]) {
    b.cone('cardboard', 0.04, 0.18, 6, { x: 0.88, y: 1.5, z: hz, rx: hz > 0 ? 0.5 : -0.5 });
  }
  b.cylinder('rubber', 0.022, 0.018, 0.62, 6, { x: -0.78, y: 0.86, z: 0, rz: 0.24 });
}

function milkingCarousel(b: ModelBuilder): void {
  b.cylinder('archPlinth', 1.32, 1.36, 0.18, 20, { x: 0, y: 0.09, z: 0 });
  b.cylinder('steel', 1.26, 1.26, 0.12, 20, { x: 0, y: 0.24, z: 0 });
  b.cylinder('deepBlue', 0.34, 0.38, 2.05, 14, { x: 0, y: 1.25, z: 0 });
  b.cylinder('steel', 1.22, 1.22, 0.08, 20, { x: 0, y: 2.15, z: 0 });
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.cos(a) * 0.82;
    const rz = Math.sin(a) * 0.82;
    b.box('steel', 0.84, 0.05, 0.05, { x: rx, y: 1.18, z: rz, ry: -a });
    b.cylinder('steel', 0.028, 0.028, 1.85, 6, { x: Math.cos(a) * 1.16, y: 1.2, z: Math.sin(a) * 1.16 });
    b.cylinder('tealLight', 0.04, 0.04, 0.24, 6, { x: Math.cos(a + 0.2) * 0.52, y: 0.85, z: Math.sin(a + 0.2) * 0.52 });
  }
}

function milkingRobot(b: ModelBuilder): void {
  b.boxBase('archPlinth', 2.4, 0.1, 1.8, 0, 0, 0);
  for (const sx of [-1.05, 1.05]) {
    for (const sz of [-0.62, 0.42]) {
      pipeY(b, sx, 0.1, 1.78, sz, 0.036, 'steel');
    }
    b.boxBase('steel', 0.05, 0.05, 1.04, sx, 1.76, -0.1);
  }
  pipeX(b, -1.05, 1.05, 1.78, -0.62, 0.034, 'steel');
  pipeX(b, -1.05, 1.05, 1.78, 0.42, 0.034, 'steel');
  b.boxBase('deepBlue', 0.92, 1.56, 0.52, 0, 0.1, 0.68);
  hmi(b, 0, 1.26, 0.96, 0, 0.9);
  b.box('industrialOrange', 0.14, 0.14, 0.65, { x: 0, y: 0.56, z: 0.22, rx: -0.2 });
  b.cylinder('steel', 0.14, 0.14, 0.18, 8, { x: 0, y: 0.64, z: -0.1 });
}

function milkingMachine(b: ModelBuilder): void {
  b.wheelZ(-0.28, -0.34, 0.18, 0.07);
  b.wheelZ(-0.28, 0.34, 0.18, 0.07);
  b.boxBase('darkSteel', 0.95, 0.06, 0.68, 0.05, 0.16, 0);
  b.cylinder('steel', 0.24, 0.26, 0.68, 14, { x: 0.22, y: 0.56, z: 0 });
  b.cylinder('navyDark', 0.16, 0.18, 0.12, 10, { x: 0.22, y: 0.94, z: 0 });
  motor(b, -0.26, 0.38, 0, 'deepBlue', 0.95);
  pipeY(b, -0.42, 0.16, 1.15, -0.28, 0.025, 'steel');
  pipeY(b, -0.42, 0.16, 1.15, 0.28, 0.025, 'steel');
  b.cylinder('steel', 0.025, 0.025, 0.58, 8, { x: -0.42, y: 1.15, z: 0, rx: HPI });
  b.cylinder('rubber', 0.022, 0.022, 0.62, 6, { x: 0.42, y: 0.86, z: 0.22, rz: -0.5 });
}

function milkCollector(b: ModelBuilder): void {
  legs(b, 0.72, 0.38, 0.62, 0.032, 'steel');
  b.boxBase('steel', 1.56, 0.08, 0.86, 0, 0.62, 0);
  b.cylinder('steel', 0.22, 0.22, 1.25, 14, { x: -0.12, y: 0.98, z: 0, rz: HPI });
  b.sphere('darkGlass', 0.28, 12, 10, { x: 0.48, y: 1.24, z: 0 });
  b.cylinder('steel', 0.12, 0.14, 0.16, 10, { x: 0.48, y: 1.56, z: 0 });
  for (let i = 0; i < 4; i += 1) {
    pipeY(b, -0.55 + i * 0.28, 1.16, 1.62, 0, 0.024, 'tealLight');
  }
  pipeX(b, -0.62, 0.42, 1.62, 0, 0.032, 'steel');
}

function milkFilter(b: ModelBuilder): void {
  b.boxBase('darkSteel', 0.86, 0.1, 0.86, 0, 0, 0);
  b.cylinder('steel', 0.22, 0.22, 1.38, 16, { x: -0.1, y: 0.82, z: 0 });
  b.cylinder('darkSteel', 0.26, 0.26, 0.07, 16, { x: -0.1, y: 1.52, z: 0 });
  b.cylinder('archWhite', 0.09, 0.09, 0.05, 10, { x: -0.1, y: 1.66, z: 0, rx: HPI });
  pipeX(b, -0.68, -0.28, 0.56, 0, 0.045, 'steel');
  pipeX(b, 0.08, 0.52, 1.22, 0, 0.045, 'steel');
  b.cylinder('archWhite', 0.11, 0.11, 0.82, 10, { x: 0.34, y: 0.52, z: 0.26 });
}

function calfBarn(b: ModelBuilder): void {
  b.boxBase('archPlinth', 3.2, 0.1, 2.1, 0, 0, 0);
  b.boxBase('wood', 3.0, 1.35, 0.12, 0, 0.1, -0.92);
  for (const sx of [-1.45, -0.48, 0.48, 1.45]) {
    b.boxBase('wood', 0.1, 1.35, 1.85, sx, 0.1, 0);
  }
  b.box('deepBlue', 3.3, 0.08, 1.28, { x: 0, y: 1.72, z: -0.52, rx: -0.35 });
  b.box('deepBlue', 3.3, 0.08, 1.28, { x: 0, y: 1.72, z: 0.52, rx: 0.35 });
  for (const bx of [-0.96, 0, 0.96]) {
    b.boxBase('steel', 0.88, 0.82, 0.05, bx, 0.12, 0.92);
    b.cylinder('safetyYellow', 0.14, 0.11, 0.28, 8, { x: bx, y: 0.62, z: 1.02 });
  }
}

function calfHutch(b: ModelBuilder): void {
  b.boxBase('archPlinth', 2.4, 0.06, 1.8, 0, 0, 0);
  b.boxBase('archWhite', 1.32, 0.78, 1.24, -0.48, 0.06, 0);
  b.cylinder('archWhite', 0.62, 0.62, 1.32, 12, { x: -0.48, y: 0.84, z: 0, rz: HPI });
  b.boxBase('navyDark', 0.08, 0.84, 0.64, 0.16, 0.06, 0);
  for (const sz of [-0.62, 0.62]) {
    b.boxBase('steel', 1.05, 0.05, 0.04, 0.66, 0.78, sz);
    b.boxBase('steel', 1.05, 0.05, 0.04, 0.66, 0.38, sz);
  }
  b.boxBase('steel', 0.04, 0.8, 1.26, 1.18, 0.06, 0);
  b.cylinder('deepBlue', 0.14, 0.11, 0.28, 8, { x: 0.92, y: 0.45, z: 0.45 });
}

function milkTruck(b: ModelBuilder): void {
  truckChassis(b, 3.25, 1.65, 'archWhite', 0.34);
  b.cylinder('steel', 0.62, 0.62, 1.72, 16, { x: -0.42, y: 1.44, z: 0, rz: HPI });
  b.sphere('steel', 0.58, 12, 8, { x: -1.26, y: 1.44, z: 0 });
  b.sphere('steel', 0.58, 12, 8, { x: 0.42, y: 1.44, z: 0 });
  b.boxBase('darkSteel', 1.65, 0.06, 0.46, -0.42, 2.06, 0);
  for (const mx of [-0.96, -0.42, 0.12]) {
    b.cylinder('darkSteel', 0.16, 0.16, 0.12, 10, { x: mx, y: 2.12, z: 0 });
  }
}

// 50–59 Птицеводство и яйца
function poultryHouse(b: ModelBuilder): void {
  b.boxBase('archPlinth', 3.4, 0.12, 2.2, 0, 0, 0);
  b.boxBase('archLight', 2.8, 1.38, 1.9, -0.2, 0.12, 0);
  b.box('deepBlue', 2.95, 0.09, 1.24, { x: -0.2, y: 1.82, z: -0.5, rx: -0.36 });
  b.box('deepBlue', 2.95, 0.09, 1.24, { x: -0.2, y: 1.82, z: 0.5, rx: 0.36 });
  for (let i = 0; i < 4; i += 1) {
    b.box('darkGlass', 0.42, 0.24, 0.04, { x: -1.2 + i * 0.66, y: 1.05, z: 0.96 });
  }
  for (const vx of [-0.85, 0.45]) {
    b.cylinder('steel', 0.16, 0.16, 0.46, 8, { x: vx, y: 2.28, z: 0 });
  }
  b.cylinder('steel', 0.34, 0.34, 1.35, 10, { x: 1.36, y: 1.28, z: -0.42 });
  b.cone('steel', 0.34, 0.42, 10, { x: 1.36, y: 2.16, z: -0.42 });
}

function cageBattery(b: ModelBuilder): void {
  rack(b, 2.75, 2.15, 1.25, 4, 'steel', 'archLight');
  for (let tier = 0; tier < 3; tier += 1) {
    const ty = 0.22 + tier * 0.64;
    b.boxBase('steel', 2.66, 0.46, 0.04, 0, ty, 0.58);
    b.boxBase('industrialOrange', 2.72, 0.12, 0.14, 0, ty + 0.04, 0.66);
    for (let e = 0; e < 7; e += 1) {
      b.sphere('archWhite', 0.045, 6, 6, { x: -1.05 + e * 0.35, y: ty + 0.04, z: 0.52 });
    }
  }
}

function nippleDrinker(b: ModelBuilder): void {
  for (const sx of [-1.25, 1.25]) {
    b.boxBase('darkSteel', 0.34, 0.06, 0.46, sx, 0, 0);
    pipeY(b, sx, 0.06, 1.32, 0, 0.032, 'steel');
  }
  b.boxBase('archWhite', 2.6, 0.06, 0.06, 0, 0.92, 0);
  for (let i = 0; i < 8; i += 1) {
    const x = -1.05 + i * 0.3;
    b.cylinder('steel', 0.014, 0.014, 0.08, 6, { x, y: 0.88, z: 0 });
    b.cylinder('safetyYellow', 0.075, 0.045, 0.06, 8, { x, y: 0.78, z: 0 });
  }
  b.cylinder('deepBlue', 0.1, 0.1, 0.26, 8, { x: -1.25, y: 1.12, z: 0 });
}

function poultryFeeder(b: ModelBuilder): void {
  for (const sx of [-1.25, 1.25]) {
    b.boxBase('darkSteel', 0.36, 0.06, 0.52, sx, 0, 0);
    pipeY(b, sx, 0.06, 1.28, 0, 0.034, 'steel');
  }
  pipeX(b, -1.25, 1.25, 0.98, 0, 0.042, 'steel');
  for (let i = 0; i < 4; i += 1) {
    const x = -0.9 + i * 0.6;
    b.cone('medicalRed', 0.22, 0.36, 10, { x, y: 0.72, z: 0 });
    b.cylinder('safetyYellow', 0.26, 0.22, 0.09, 12, { x, y: 0.48, z: 0 });
  }
  hopper(b, 'steel', 0.36, 0.14, 0.48, -1.25, 1.0, 0);
}

function eggConveyor(b: ModelBuilder): void {
  conveyor(b, 3.1, 0.68, 0.88, 'steel', 'archWhite');
  for (let row = 0; row < 10; row += 1) {
    for (const ez of [-0.14, 0, 0.14]) {
      b.sphere('archWhite', 0.048, 6, 6, { x: -1.2 + row * 0.26, y: 0.92, z: ez });
    }
  }
  b.boxBase('steel', 0.56, 0.84, 0.92, 1.62, 0, 0);
  motor(b, -1.32, 0.52, 0.44, 'deepBlue', 0.75);
}

function eggCandler(b: ModelBuilder): void {
  workTable(b, 1.95, 1.05, 0.86, 'steel', true, false);
  b.boxBase('navyDark', 0.88, 0.62, 0.78, 0, 0.86, -0.04);
  b.boxBase('headlight', 0.72, 0.05, 0.52, 0, 0.88, 0.04);
  for (let i = 0; i < 4; i += 1) {
    b.sphere('archWhite', 0.055, 6, 6, { x: -0.22 + i * 0.15, y: 0.96, z: 0.06 });
  }
  b.boxBase('cardboard', 0.42, 0.14, 0.42, -0.68, 0.86, 0.04);
  b.boxBase('cardboard', 0.42, 0.14, 0.42, 0.68, 0.86, 0.04);
}

function eggSorter(b: ModelBuilder): void {
  conveyor(b, 2.8, 0.62, 0.92, 'steel', 'archWhite', 0, -0.35);
  b.boxBase('deepBlue', 1.15, 0.64, 0.74, -0.15, 0.92, -0.35);
  hmi(b, -0.15, 1.38, 0.06, 0, 0.78);
  for (let i = 0; i < 3; i += 1) {
    const cx = -0.75 + i * 0.75;
    b.boxBase('steel', 0.52, 0.86, 0.95, cx, 0, 0.45);
    b.boxBase('cardboard', 0.36, 0.12, 0.36, cx, 0.86, 0.55);
  }
}

function eggTray(b: ModelBuilder): void {
  pallet(b, 1.55, 1.35, 0, 0, 0);
  for (const [sx, sz] of [
    [-0.36, -0.3],
    [0.36, -0.3],
    [-0.36, 0.3],
    [0.36, 0.3],
  ]) {
    for (let i = 0; i < 5; i += 1) {
      b.boxBase(i % 2 === 0 ? 'cardboard' : 'cardboardDark', 0.58, 0.1, 0.52, sx, 0.11 + i * 0.11, sz);
    }
    for (let gx = -1; gx <= 1; gx += 1) {
      for (let gz = -1; gz <= 1; gz += 1) {
        b.sphere(sx > 0 ? 'skin' : 'archWhite', 0.055, 6, 6, { x: sx + gx * 0.15, y: 0.7, z: sz + gz * 0.13 });
      }
    }
  }
}

function eggPacker(b: ModelBuilder): void {
  conveyor(b, 2.6, 0.78, 0.86, 'steel', 'rubber');
  b.boxBase('steel', 1.08, 1.18, 0.94, 0, 0.86, 0);
  b.box('darkGlass', 0.92, 0.68, 0.96, { x: 0, y: 1.35, z: 0 });
  b.boxBase('industrialOrange', 0.42, 0.28, 0.42, 0, 1.32, 0);
  b.boxBase('cardboard', 0.42, 0.14, 0.34, 0.92, 0.86, 0);
  b.boxBase('cardboard', 0.42, 0.65, 0.36, -0.68, 1.52, -0.36);
  hmi(b, 0.42, 1.48, 0.5, 0, 0.78);
}

function poultryContainer(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.45, 0.08, 1.1, 0, 0.14, 0);
  for (const wx of [-0.56, 0.56]) {
    b.wheelZ(wx, -0.42, 0.08, 0.06);
    b.wheelZ(wx, 0.42, 0.08, 0.06);
  }
  for (let i = 0; i < 4; i += 1) {
    const y = 0.22 + i * 0.36;
    const mat = i % 2 === 0 ? 'safetyYellow' : 'deepBlue';
    b.boxBase(mat, 1.34, 0.32, 0.96, 0, y, 0);
    b.boxBase('archLight', 1.24, 0.04, 0.86, 0, y + 0.32, 0);
  }
}

// 60–69 Рыбное хозяйство
function fishCage(b: ModelBuilder): void {
  b.cylinder('tealLight', 1.24, 1.24, 0.08, 20, { x: 0, y: 0.04, z: 0 });
  b.cylinder('rubber', 1.34, 1.34, 0.14, 20, { x: 0, y: 0.14, z: 0 });
  b.cylinder('teal', 1.16, 1.16, 0.16, 20, { x: 0, y: 0.14, z: 0 });
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    b.cylinder('rubber', 0.032, 0.032, 0.88, 6, { x: Math.cos(a) * 1.22, y: 0.58, z: Math.sin(a) * 1.22 });
  }
  b.cylinder('safetyYellow', 1.24, 1.24, 0.06, 20, { x: 0, y: 1.02, z: 0 });
  b.cylinder('teal', 1.18, 1.18, 0.07, 20, { x: 0, y: 1.02, z: 0 });
}

function fishTank(b: ModelBuilder): void {
  b.cylinder('deepBlue', 1.28, 1.32, 0.96, 20, { x: 0, y: 0.48, z: 0 });
  b.cylinder('tealLight', 1.18, 1.18, 0.08, 20, { x: 0, y: 0.86, z: 0 });
  pipeY(b, 0, 0.86, 1.22, 0, 0.055, 'archWhite');
  pipeY(b, 1.34, 0.06, 1.18, 0, 0.045, 'steel');
  pipeX(b, 0.85, 1.34, 1.14, 0, 0.04, 'steel');
}

function fishFeeder(b: ModelBuilder): void {
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2;
    b.cylinder('darkSteel', 0.034, 0.04, 1.56, 8, { x: Math.cos(a) * 0.48, y: 0.78, z: Math.sin(a) * 0.48 });
  }
  hopper(b, 'safetyYellow', 0.56, 0.14, 0.92, 0, 0.84, 0, 12);
  b.cylinder('steel', 0.22, 0.22, 0.05, 10, { x: 0, y: 0.74, z: 0 });
  b.box('navyDark', 0.62, 0.05, 0.48, { x: 0, y: 2.02, z: 0, rx: 0.35 });
  pipeY(b, 0, 1.76, 2.0, 0, 0.032, 'steel');
}

function fishingTrawler(b: ModelBuilder): void {
  b.boxBase('medicalRed', 2.75, 0.36, 1.18, -0.08, 0, 0);
  b.boxBase('deepBlue', 2.95, 0.52, 1.32, 0, 0.36, 0);
  b.cone('deepBlue', 0.56, 0.62, 4, { x: 1.62, y: 0.62, z: 0, rz: -HPI, ry: Math.PI * 0.25 });
  b.boxBase('archWhite', 0.96, 0.86, 0.92, 0.3, 0.88, 0);
  b.box('darkGlass', 0.98, 0.34, 0.78, { x: 0.31, y: 1.44, z: 0 });
  b.cylinder('safetyYellow', 0.045, 0.055, 0.96, 8, { x: 0.28, y: 2.18, z: 0 });
  b.boxBase('darkSteel', 0.08, 1.2, 0.08, -1.25, 0.88, -0.52);
  b.boxBase('darkSteel', 0.08, 1.2, 0.08, -1.25, 0.88, 0.52);
  b.boxBase('darkSteel', 0.1, 0.1, 1.12, -1.25, 2.02, 0);
  b.cylinder('cardboardDark', 0.26, 0.26, 0.84, 10, { x: -0.78, y: 1.12, z: 0, rx: HPI });
}

function iceMaker(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.35, 0.12, 1.05, 0, 0, 0);
  b.boxBase('steel', 1.28, 0.98, 0.96, 0, 0.12, 0);
  b.box('archWhite', 1.14, 0.06, 0.54, { x: 0, y: 1.12, z: 0.26, rx: 0.42 });
  b.boxBase('archWhite', 1.08, 0.24, 0.48, 0, 0.88, 0.16);
  b.boxBase('steel', 1.18, 0.86, 0.72, 0, 1.1, -0.1);
  b.cylinder('deepBlue', 0.26, 0.26, 0.46, 12, { x: -0.22, y: 1.54, z: -0.1, rz: HPI });
  hmi(b, 0.36, 1.54, 0.28, 0, 0.75);
}

function fishIceBox(b: ModelBuilder): void {
  pallet(b, 1.65, 1.3, 0, 0, 0);
  b.boxBase('archWhite', 0.72, 0.42, 0.54, -0.4, 0.11, -0.32);
  b.boxBase('archWhite', 0.72, 0.42, 0.54, -0.4, 0.55, -0.32);
  b.boxBase('archWhite', 0.72, 0.42, 0.54, 0.4, 0.11, -0.32);
  b.boxBase('archWhite', 0.78, 0.38, 0.58, 0, 0.11, 0.32);
  b.boxBase('archLight', 0.68, 0.12, 0.48, 0, 0.42, 0.32);
  for (let i = 0; i < 4; i += 1) {
    b.cylinder('steel', 0.055, 0.03, 0.44, 8, { x: -0.22 + i * 0.15, y: 0.54, z: 0.32, rx: HPI });
  }
}

function fishCuttingTable(b: ModelBuilder): void {
  workTable(b, 2.35, 1.05, 0.9, 'steel', true, true);
  b.boxBase('archWhite', 0.82, 0.04, 0.56, -0.52, 0.9, 0.04);
  b.cylinder('steel', 0.06, 0.035, 0.52, 8, { x: -0.52, y: 0.97, z: 0.04, rz: HPI });
  b.boxBase('darkSteel', 0.62, 0.24, 0.56, 0.68, 0.68, 0);
  pipeY(b, 0.68, 0.9, 1.38, -0.42, 0.025, 'steel');
  b.cylinder('steel', 0.02, 0.02, 0.28, 6, { x: 0.68, y: 1.36, z: -0.28, rx: HPI });
  b.boxBase('deepBlue', 0.46, 0.52, 0.46, 0.05, 0.02, 0.12);
}

function filletingMachine(b: ModelBuilder): void {
  conveyor(b, 2.5, 0.72, 0.88, 'steel', 'teal');
  b.boxBase('steel', 0.96, 0.82, 0.84, 0, 0.88, 0);
  b.box('darkGlass', 0.76, 0.48, 0.88, { x: 0, y: 1.32, z: 0 });
  for (const dz of [-0.12, 0.12]) {
    b.cylinder('steel', 0.18, 0.18, 0.02, 12, { x: 0, y: 1.14, z: dz, rx: HPI });
  }
  hmi(b, 0.52, 1.48, 0.44, 0, 0.75);
}

function smokeChamber(b: ModelBuilder): void {
  cabinet(b, 1.45, 2.35, 1.25, 'steel', 'steel', 0.12);
  b.boxBase('darkSteel', 0.58, 1.32, 0.68, 1.04, 0.12, 0);
  pipeY(b, 0, 2.35, 2.95, -0.15, 0.11, 'darkSteel');
  pipeX(b, 0.7, 1.04, 1.15, 0, 0.06, 'darkSteel');
  b.boxBase('cardboardDark', 0.95, 1.42, 0.08, -0.1, 0.45, 0.66);
}

function fishShowcase(b: ModelBuilder): void {
  b.boxBase('archWhite', 2.45, 0.78, 1.18, 0, 0, 0);
  b.boxBase('deepBlue', 2.48, 0.12, 1.22, 0, 0.08, 0);
  b.box('archLight', 2.32, 0.14, 0.96, { x: 0, y: 0.88, z: -0.02, rx: 0.14 });
  for (let i = 0; i < 6; i += 1) {
    b.cylinder('steel', 0.055, 0.03, 0.44, 8, { x: -0.95 + i * 0.38, y: 0.98, z: 0.02, rx: HPI });
  }
  b.box('darkGlass', 2.4, 0.62, 0.05, { x: 0, y: 1.2, z: 0.54, rx: -0.28 });
  b.box('darkGlass', 2.4, 0.05, 0.54, { x: 0, y: 1.48, z: 0.22 });
}

// 70–79 Мясное производство
function overheadRail(b: ModelBuilder): void {
  for (const sx of [-1.45, 1.45]) {
    for (const sz of [-0.55, 0.55]) {
      b.boxBase('darkSteel', 0.1, 2.75, 0.1, sx, 0, sz);
    }
    b.boxBase('darkSteel', 0.1, 0.1, 1.2, sx, 2.68, 0);
  }
  b.boxBase('steel', 3.25, 0.12, 0.08, 0, 2.54, 0);
  for (const hx of [-0.85, 0, 0.85]) {
    b.cylinder('safetyYellow', 0.08, 0.08, 0.06, 8, { x: hx, y: 2.58, z: 0, rx: HPI });
    pipeY(b, hx, 1.85, 2.52, 0, 0.02, 'steel');
    b.box('steel', 0.14, 0.04, 0.04, { x: hx + 0.05, y: 1.84, z: 0 });
  }
}

function carcassRack(b: ModelBuilder): void {
  b.boxBase('steel', 1.65, 0.08, 0.95, 0, 0.16, 0);
  for (const wx of [-0.68, 0.68]) {
    b.wheelZ(wx, -0.38, 0.08, 0.06);
    b.wheelZ(wx, 0.38, 0.08, 0.06);
  }
  for (const sx of [-0.74, 0.74]) {
    pipeY(b, sx, 0.24, 2.22, 0, 0.036, 'steel');
  }
  pipeX(b, -0.76, 0.76, 2.2, 0, 0.036, 'steel');
  for (const cx of [-0.45, 0, 0.45]) {
    b.cylinder('medicalRed', 0.15, 0.11, 0.96, 10, { x: cx, y: 1.54, z: 0 });
    b.sphere('skin', 0.14, 8, 6, { x: cx, y: 1.98, z: 0 });
    pipeY(b, cx, 2.02, 2.2, 0, 0.018, 'steel');
  }
}

function deboningTable(b: ModelBuilder): void {
  workTable(b, 2.8, 1.25, 0.88, 'steel', false, false);
  b.boxBase('archWhite', 2.7, 0.05, 0.42, 0, 0.88, -0.38);
  b.boxBase('archWhite', 2.7, 0.05, 0.42, 0, 0.88, 0.38);
  b.boxBase('teal', 2.74, 0.06, 0.34, 0, 0.88, 0);
  b.boxBase('medicalRed', 0.34, 0.12, 0.22, -0.5, 0.93, 0.38);
  b.boxBase('medicalRed', 0.32, 0.12, 0.2, 0.42, 0.93, -0.38);
}

function meatSaw(b: ModelBuilder): void {
  b.boxBase('steel', 0.85, 0.88, 0.85, -0.15, 0, 0);
  b.boxBase('steel', 1.15, 0.06, 0.92, 0.05, 0.88, 0);
  b.boxBase('steel', 0.32, 1.28, 0.36, -0.38, 0.94, -0.26);
  b.boxBase('steel', 0.68, 0.42, 0.34, -0.12, 1.92, -0.14);
  b.box('darkSteel', 0.02, 1.02, 0.04, { x: 0.08, y: 1.42, z: 0 });
  b.boxBase('medicalRed', 0.18, 0.24, 0.05, 0.34, 0.94, 0.14);
}

function meatGrinder(b: ModelBuilder): void {
  b.boxBase('steel', 1.12, 1.06, 0.92, -0.25, 0, 0);
  hopper(b, 'steel', 0.58, 0.28, 0.56, -0.25, 1.06, 0);
  b.cylinder('steel', 0.18, 0.2, 0.62, 12, { x: 0.48, y: 0.78, z: 0, rz: HPI });
  b.cylinder('darkSteel', 0.19, 0.19, 0.06, 12, { x: 0.8, y: 0.78, z: 0, rz: HPI });
  b.boxBase('steel', 0.64, 0.52, 0.58, 0.88, 0.1, 0);
  b.boxBase('medicalRed', 0.54, 0.18, 0.48, 0.88, 0.44, 0);
  hmi(b, -0.25, 0.84, 0.48, 0, 0.75);
}

function meatMixer(b: ModelBuilder): void {
  b.boxBase('steel', 1.55, 0.68, 1.02, 0, 0, 0);
  b.boxBase('steel', 1.26, 0.68, 0.88, 0, 0.68, 0);
  b.boxBase('medicalRed', 1.12, 0.28, 0.74, 0, 1.02, 0);
  b.cylinder('darkSteel', 0.06, 0.06, 1.16, 8, { x: 0, y: 1.22, z: -0.14, rz: HPI });
  b.cylinder('darkSteel', 0.06, 0.06, 1.16, 8, { x: 0, y: 1.22, z: 0.14, rz: HPI });
  b.box('steel', 1.24, 0.05, 0.86, { x: 0, y: 1.58, z: -0.44, rx: -0.82 });
  hmi(b, 0.54, 1.02, 0.54, 0, 0.75);
}

function sausageStuffer(b: ModelBuilder): void {
  b.boxBase('steel', 0.96, 1.12, 0.92, -0.18, 0, 0);
  hopper(b, 'steel', 0.54, 0.24, 0.66, -0.18, 1.12, 0, 14);
  b.cylinder('steel', 0.04, 0.06, 0.62, 10, { x: 0.58, y: 0.92, z: 0, rz: HPI });
  b.cylinder('medicalRed', 0.065, 0.065, 0.36, 8, { x: 0.96, y: 0.92, z: 0, rz: HPI });
  hmi(b, -0.18, 0.88, 0.48, 0, 0.8);
}

function sausageClipper(b: ModelBuilder): void {
  legs(b, 0.45, 0.38, 0.82, 0.032, 'steel');
  b.boxBase('steel', 1.05, 0.1, 0.86, 0, 0.82, 0);
  b.boxBase('steel', 0.56, 0.68, 0.46, -0.12, 0.92, -0.1);
  b.cylinder('safetyYellow', 0.22, 0.22, 0.08, 12, { x: -0.12, y: 1.78, z: -0.1, rx: HPI });
  b.cylinder('medicalRed', 0.075, 0.075, 0.78, 10, { x: 0.28, y: 1.06, z: 0.14, rz: HPI });
  b.cylinder('steel', 0.085, 0.085, 0.04, 8, { x: 0.05, y: 1.06, z: 0.14, rz: HPI });
}

function sausageRack(b: ModelBuilder): void {
  b.boxBase('steel', 1.35, 0.08, 1.05, 0, 0.16, 0);
  for (const wx of [-0.52, 0.52]) {
    b.wheelZ(wx, -0.4, 0.08, 0.06);
    b.wheelZ(wx, 0.4, 0.08, 0.06);
  }
  for (const sx of [-0.62, 0.62]) {
    for (const sz of [-0.46, 0.46]) {
      pipeY(b, sx, 0.24, 2.1, sz, 0.028, 'steel');
    }
  }
  for (const ty of [1.18, 1.98]) {
    pipeX(b, -0.62, 0.62, ty, -0.22, 0.022, 'steel');
    pipeX(b, -0.62, 0.62, ty, 0.22, 0.022, 'steel');
    for (let i = 0; i < 5; i += 1) {
      const x = -0.46 + i * 0.23;
      b.cylinder(i % 2 === 0 ? 'medicalRed' : 'industrialOrange', 0.055, 0.055, 0.52, 8, { x, y: ty - 0.3, z: -0.22 });
      b.cylinder(i % 2 === 0 ? 'industrialOrange' : 'medicalRed', 0.055, 0.055, 0.52, 8, { x, y: ty - 0.3, z: 0.22 });
    }
  }
}

function thermalChamber(b: ModelBuilder): void {
  cabinet(b, 2.05, 2.48, 1.48, 'steel', 'archLight', 0.12);
  b.boxBase('steel', 1.75, 0.42, 1.18, 0, 2.48, 0);
  pipeY(b, -0.58, 2.9, 3.38, -0.2, 0.1, 'darkSteel');
  pipeY(b, 0.58, 2.9, 3.38, -0.2, 0.1, 'steel');
  b.box('steel', 0.04, 1.85, 0.04, { x: -0.22, y: 1.32, z: 0.76 });
}

export const AGRO_LIVESTOCK_BUILDERS: ReadonlyArray<AgroPartBuilder> = [
  cowStall,
  dairyCow,
  milkingCarousel,
  milkingRobot,
  milkingMachine,
  milkCollector,
  milkFilter,
  calfBarn,
  calfHutch,
  milkTruck,
  poultryHouse,
  cageBattery,
  nippleDrinker,
  poultryFeeder,
  eggConveyor,
  eggCandler,
  eggSorter,
  eggTray,
  eggPacker,
  poultryContainer,
  fishCage,
  fishTank,
  fishFeeder,
  fishingTrawler,
  iceMaker,
  fishIceBox,
  fishCuttingTable,
  filletingMachine,
  smokeChamber,
  fishShowcase,
  overheadRail,
  carcassRack,
  deboningTable,
  meatSaw,
  meatGrinder,
  meatMixer,
  sausageStuffer,
  sausageClipper,
  sausageRack,
  thermalChamber,
];
