import type { ModelBuilder } from '../objectsBuilder';
import { cabinet, conveyor, hmi, hopper, HPI, legs, motor, pallet, pipeX, pipeY, rack, sack, vat, type AgroPartBuilder } from './agroHelpers';

// 120–129 Макароны и выпечка
function pastaPress(b: ModelBuilder): void {
  b.boxBase('steel', 1.55, 1.05, 0.96, -0.22, 0, 0);
  hopper(b, 'steel', 0.56, 0.28, 0.52, -0.32, 1.05, 0, 4);
  b.cylinder('steel', 0.18, 0.2, 0.68, 12, { x: 0.58, y: 0.78, z: 0, rz: HPI });
  b.cylinder('safetyYellow', 0.21, 0.21, 0.08, 12, { x: 0.94, y: 0.78, z: 0, rz: HPI });
  for (let i = 0; i < 5; i += 1) {
    b.cylinder('safetyYellow', 0.014, 0.014, 0.42, 6, { x: 0.98, y: 0.52, z: -0.12 + i * 0.06 });
  }
  hmi(b, -0.22, 0.88, 0.5, 0, 0.75);
}

function noodleCutter(b: ModelBuilder): void {
  conveyor(b, 2.4, 0.72, 0.86, 'steel', 'archWhite');
  b.boxBase('steel', 0.72, 0.64, 0.84, 0, 0.86, 0);
  b.boxBase('safetyYellow', 0.92, 0.03, 0.52, -0.68, 0.86, 0);
  for (let i = 0; i < 6; i += 1) {
    b.boxBase('safetyYellow', 0.92, 0.03, 0.04, 0.68, 0.86, -0.2 + i * 0.08);
  }
  b.cylinder('darkSteel', 0.12, 0.12, 0.68, 10, { x: 0, y: 1.04, z: 0, rx: HPI });
  hmi(b, 0, 1.38, 0.44, 0, 0.7);
}

function pastaDryer(b: ModelBuilder): void {
  cabinet(b, 1.95, 2.35, 1.25, 'archLight', 'darkGlass', 0.12);
  for (let i = 0; i < 5; i += 1) {
    b.boxBase('safetyYellow', 0.92, 0.05, 0.76, -0.18, 0.56 + i * 0.28, 0.42);
  }
  b.boxBase('steel', 1.65, 0.34, 0.96, 0, 2.35, 0);
  b.cylinder('deepBlue', 0.22, 0.22, 0.26, 10, { x: -0.45, y: 2.52, z: 0.48, rx: HPI });
}

function doughSheeter(b: ModelBuilder): void {
  conveyor(b, 3.15, 0.78, 0.86, 'steel', 'archWhite');
  b.boxBase('steel', 0.68, 0.82, 0.92, 0, 0.86, 0);
  b.cylinder('steel', 0.11, 0.11, 0.74, 10, { x: 0, y: 1.04, z: 0, rx: HPI });
  b.boxBase('skin', 0.95, 0.03, 0.56, 0.82, 0.86, 0);
  b.boxBase('skin', 0.52, 0.08, 0.48, -0.78, 0.86, 0);
  b.cylinder('medicalRed', 0.03, 0.03, 0.42, 6, { x: 0.18, y: 1.56, z: 0.44, rz: -0.5 });
}

function doughRounder(b: ModelBuilder): void {
  b.boxBase('steel', 1.05, 0.32, 1.05, 0, 0, 0);
  b.cylinder('steel', 0.42, 0.54, 1.18, 16, { x: 0, y: 0.91, z: 0 });
  for (let i = 0; i < 5; i += 1) {
    const a = i * 1.1;
    const y = 0.48 + i * 0.22;
    const r = 0.54 - i * 0.025;
    b.cylinder('darkSteel', r + 0.04, r + 0.04, 0.04, 14, { x: 0, y, z: 0 });
    b.sphere('skin', 0.075, 8, 6, { x: Math.cos(a) * r, y: y + 0.06, z: Math.sin(a) * r });
  }
  b.cylinder('steel', 0.18, 0.18, 0.16, 10, { x: 0, y: 1.58, z: 0 });
}

function baguetteMoulder(b: ModelBuilder): void {
  legs(b, 0.72, 0.42, 0.76, 0.032, 'steel');
  b.boxBase('steel', 1.65, 0.52, 0.88, 0, 0.76, 0);
  hopper(b, 'steel', 0.48, 0.24, 0.42, -0.45, 1.28, 0, 4);
  b.box('archWhite', 1.12, 0.05, 0.68, { x: 0.35, y: 0.92, z: 0, rz: -0.18 });
  for (let i = 0; i < 3; i += 1) {
    b.cylinder('cardboard', 0.055, 0.055, 0.52, 8, { x: 0.32 + i * 0.24, y: 0.96 - i * 0.04, z: 0, rx: HPI });
  }
}

function rotaryOven(b: ModelBuilder): void {
  cabinet(b, 1.78, 2.48, 1.65, 'steel', 'darkGlass', 0.1);
  b.boxBase('steel', 1.88, 0.24, 0.48, 0, 2.48, 0.86);
  for (let i = 0; i < 5; i += 1) {
    b.boxBase('cardboard', 0.78, 0.06, 0.56, -0.16, 0.54 + i * 0.3, 0.58);
  }
  pipeY(b, 0, 2.72, 3.18, -0.35, 0.12, 'darkSteel');
}

function spiralCooler(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.75, 0.12, 1.75, 0, 0, 0);
  b.cylinder('steel', 0.34, 0.34, 2.55, 14, { x: 0, y: 1.38, z: 0 });
  for (let i = 0; i < 5; i += 1) {
    const y = 0.48 + i * 0.44;
    b.cylinder('archLight', 0.84, 0.84, 0.05, 18, { x: 0, y, z: 0 });
    for (let k = 0; k < 6; k += 1) {
      const a = (k / 6) * Math.PI * 2 + i * 0.3;
      b.box('cardboard', 0.22, 0.11, 0.14, { x: Math.cos(a) * 0.62, y: y + 0.08, z: Math.sin(a) * 0.62, ry: -a });
    }
  }
  motor(b, 0, 2.76, 0, 'deepBlue', 0.85);
}

function breadSlicer(b: ModelBuilder): void {
  b.boxBase('archWhite', 0.92, 0.92, 0.86, 0, 0, 0);
  b.box('steel', 0.84, 0.06, 0.66, { x: 0, y: 1.06, z: -0.06, rx: 0.28 });
  for (let i = 0; i < 9; i += 1) {
    b.box('darkSteel', 0.012, 0.42, 0.03, { x: -0.32 + i * 0.08, y: 1.18, z: 0.06 });
  }
  b.box('cardboard', 0.46, 0.16, 0.22, { x: 0, y: 1.04, z: 0.22 });
  b.cylinder('medicalRed', 0.035, 0.035, 0.44, 6, { x: 0.48, y: 1.24, z: 0.18, rz: -0.45 });
}

function breadPacker(b: ModelBuilder): void {
  conveyor(b, 2.65, 0.72, 0.86, 'steel', 'rubber');
  b.boxBase('deepBlue', 0.96, 0.92, 0.88, 0.05, 0.86, 0);
  b.box('darkGlass', 0.78, 0.56, 0.92, { x: 0.05, y: 1.32, z: 0 });
  for (const bx of [-0.92, -0.48, 0.78, 1.12]) {
    b.boxBase('cardboard', 0.34, 0.16, 0.22, bx, 0.86, 0);
  }
  hmi(b, 0.46, 1.48, 0.46, 0, 0.72);
}

// 130–139 Шоколад и сладости
function cocoaRoaster(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.45, 0.56, 1.08, -0.38, 0, 0);
  b.cylinder('industrialOrange', 0.46, 0.46, 1.28, 16, { x: -0.38, y: 1.02, z: 0, rz: HPI });
  hopper(b, 'steel', 0.42, 0.16, 0.48, -0.58, 1.48, 0, 12);
  b.cylinder('steel', 0.56, 0.56, 0.42, 16, { x: 0.76, y: 0.48, z: 0 });
  b.cylinder('bark', 0.52, 0.52, 0.06, 16, { x: 0.76, y: 0.68, z: 0 });
  pipeY(b, -0.18, 1.48, 2.68, -0.24, 0.1, 'darkSteel');
}

function cocoaMill(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.35, 0.28, 1.05, 0, 0, 0);
  b.cylinder('steel', 0.44, 0.44, 1.26, 16, { x: -0.18, y: 0.91, z: 0 });
  b.cylinder('bark', 0.38, 0.38, 0.08, 14, { x: -0.18, y: 1.54, z: 0 });
  motor(b, 0.52, 0.62, 0, 'deepBlue', 1.05);
  pipeY(b, -0.72, 0.42, 1.62, 0, 0.05, 'steel');
  pipeX(b, -0.72, -0.18, 1.62, 0, 0.05, 'steel');
}

function concheMachine(b: ModelBuilder): void {
  b.boxBase('darkSteel', 2.05, 0.38, 1.28, 0, 0, 0);
  b.boxBase('steel', 1.88, 0.88, 1.15, 0, 0.38, 0);
  b.boxBase('bark', 1.72, 0.14, 0.98, 0, 1.14, 0);
  b.cylinder('darkSteel', 0.08, 0.08, 1.76, 10, { x: 0, y: 1.22, z: 0, rz: HPI });
  b.boxBase('steel', 1.45, 0.22, 0.96, 0, 1.68, 0);
  for (const x of [-0.65, 0.65]) pipeY(b, x, 1.24, 1.71, -0.36, 0.055, 'darkSteel');
  pipeY(b, 0, 1.9, 2.48, 0, 0.11, 'steel');
  motor(b, -1.16, 0.88, 0, 'deepBlue', 1.05);
}

function temperingMachine(b: ModelBuilder): void {
  b.boxBase('steel', 1.18, 0.26, 1.05, 0, 0, 0);
  for (let i = 0; i < 6; i += 1) {
    b.cylinder(i % 2 === 0 ? 'steel' : 'archLight', 0.36, 0.36, 0.24, 16, { x: -0.12, y: 0.4 + i * 0.26, z: 0 });
  }
  pipeY(b, 0.42, 0.26, 1.96, -0.18, 0.04, 'teal');
  pipeY(b, 0.42, 0.26, 1.96, 0.18, 0.04, 'medicalRed');
  hmi(b, 0.46, 1.38, 0.42, 0, 0.78);
}

function chocolateMolds(b: ModelBuilder): void {
  rack(b, 1.85, 1.75, 0.85, 5, 'steel', 'archLight');
  for (let l = 0; l < 5; l += 1) {
    const y = 0.2 + l * 0.38;
    for (let i = 0; i < 4; i += 1) {
      b.boxBase(i % 2 === 0 ? 'bark' : 'cardboardDark', 0.34, 0.06, 0.62, -0.62 + i * 0.41, y, 0);
    }
  }
}

function depositingHead(b: ModelBuilder): void {
  conveyor(b, 2.55, 0.78, 0.84, 'steel', 'rubber');
  for (const sx of [-0.55, 0.55]) {
    b.boxBase('steel', 0.12, 1.35, 0.88, sx, 0.84, 0);
  }
  hopper(b, 'steel', 0.62, 0.32, 0.56, 0, 1.62, 0, 4);
  for (let i = 0; i < 5; i += 1) {
    b.cone('steel', 0.036, 0.24, 8, { x: -0.32 + i * 0.16, y: 1.46, z: 0, rx: Math.PI });
  }
  for (const mx of [-0.82, 0, 0.82]) {
    b.boxBase('bark', 0.48, 0.08, 0.52, mx, 0.84, 0);
  }
}

function caramelCooker(b: ModelBuilder): void {
  vat(b, 'industrialOrange', 0.56, 0.88, 0.42, -0.62, 0, true);
  pipeY(b, -0.62, 1.56, 2.18, 0, 0.09, 'steel');
  legs(b, 0.62, 0.48, 0.82, 0.032, 'steel', 0.58, 0);
  b.boxBase('steel', 1.45, 0.1, 1.12, 0.58, 0.82, 0);
  b.boxBase('industrialOrange', 1.05, 0.06, 0.78, 0.58, 0.92, 0);
}

function coolingTunnel(b: ModelBuilder): void {
  conveyor(b, 3.45, 0.82, 0.86, 'steel', 'archWhite');
  b.boxBase('archWhite', 2.45, 0.68, 0.96, 0, 0.88, 0);
  b.boxBase('deepBlue', 2.48, 0.1, 0.98, 0, 1.48, 0);
  b.boxBase('steel', 0.78, 0.42, 0.64, 0, 1.58, 0);
  hmi(b, -0.92, 1.32, 0.5, 0, 0.72);
}

function creamWhipper(b: ModelBuilder): void {
  b.boxBase('archWhite', 0.96, 1.68, 0.82, -0.22, 0, 0);
  b.boxBase('archWhite', 0.88, 0.36, 0.72, 0.16, 1.42, 0);
  b.cylinder('steel', 0.36, 0.28, 0.64, 14, { x: 0.34, y: 0.58, z: 0 });
  b.sphere('archWhite', 0.32, 10, 8, { x: 0.34, y: 0.92, z: 0 });
  pipeY(b, 0.34, 0.98, 1.44, 0, 0.032, 'steel');
  hmi(b, -0.22, 1.36, 0.42, 0, 0.72);
}

function cakeDecorator(b: ModelBuilder): void {
  b.boxBase('steel', 1.45, 0.86, 1.05, 0, 0, 0);
  b.cylinder('archLight', 0.36, 0.36, 0.08, 16, { x: -0.1, y: 0.9, z: 0 });
  b.cylinder('archWhite', 0.28, 0.28, 0.18, 14, { x: -0.1, y: 1.03, z: 0 });
  b.cylinder('skin', 0.2, 0.2, 0.14, 14, { x: -0.1, y: 1.19, z: 0 });
  b.sphere('medicalRed', 0.045, 6, 6, { x: -0.1, y: 1.3, z: 0 });
  b.boxBase('steel', 0.14, 0.98, 0.18, -0.58, 0.86, -0.32);
  b.boxBase('steel', 0.78, 0.12, 0.14, -0.22, 1.72, -0.32);
  b.cone('steel', 0.055, 0.28, 8, { x: -0.1, y: 1.56, z: 0, rx: Math.PI });
  hmi(b, 0.48, 1.24, 0.42, 0, 0.72);
}

// 140–149 Соки и консервы
function fruitWasher(b: ModelBuilder): void {
  legs(b, 1.12, 0.48, 0.46, 0.036, 'steel');
  b.boxBase('steel', 2.45, 0.64, 1.15, -0.22, 0.46, 0);
  b.boxBase('tealLight', 2.3, 0.08, 1.0, -0.22, 0.98, 0);
  for (let i = 0; i < 8; i += 1) {
    b.sphere(i % 2 === 0 ? 'medicalRed' : 'industrialOrange', 0.085, 6, 6, { x: -1.05 + i * 0.25, y: 1.05, z: ((i % 3) - 1) * 0.22 });
  }
  b.box('steel', 1.15, 0.14, 0.68, { x: 1.12, y: 1.08, z: 0, rz: 0.48 });
}

function fruitCrusher(b: ModelBuilder): void {
  legs(b, 0.58, 0.48, 0.78, 0.038, 'steel');
  b.boxBase('steel', 1.25, 0.56, 1.02, 0, 0.78, 0);
  hopper(b, 'steel', 0.62, 0.28, 0.66, 0, 1.34, 0, 4);
  motor(b, 0.76, 1.06, 0, 'deepBlue', 0.95);
  b.boxBase('industrialOrange', 0.68, 0.42, 0.62, 0, 0.06, 0);
}

function beltJuicePress(b: ModelBuilder): void {
  b.boxBase('steel', 2.75, 0.22, 1.12, 0, 0, 0);
  b.boxBase('industrialOrange', 2.25, 0.14, 0.88, 0, 0.22, 0);
  for (const sx of [-1.25, 1.25]) {
    b.boxBase('steel', 0.1, 1.48, 0.96, sx, 0.22, 0);
  }
  for (let i = 0; i < 6; i += 1) {
    b.cylinder('steel', 0.14, 0.14, 0.86, 12, { x: -0.95 + i * 0.38, y: 0.72 + (i % 2) * 0.42, z: 0, rx: HPI });
  }
  b.boxBase('deepBlue', 2.32, 0.05, 0.78, 0, 0.92, 0);
  hopper(b, 'steel', 0.42, 0.22, 0.44, -1.02, 1.48, 0, 4);
}

function juiceCollector(b: ModelBuilder): void {
  vat(b, 'steel', 0.58, 1.48, 0.38, -0.72, 0, true);
  vat(b, 'steel', 0.58, 1.48, 0.38, 0.72, 0, true);
  pipeX(b, -0.72, 0.72, 2.08, 0, 0.05, 'steel');
  pipeX(b, -0.72, 0.72, 0.56, 0.48, 0.045, 'steel');
  motor(b, 0, 0.38, 0.52, 'deepBlue', 0.85);
}

function syrupBlendingStation(b: ModelBuilder): void {
  b.boxBase('steel', 2.45, 0.12, 1.25, 0, 0, 0);
  vat(b, 'steel', 0.42, 1.05, 0.24, -0.75, -0.1, true);
  vat(b, 'steel', 0.48, 1.22, 0.24, 0.25, -0.1, true);
  motor(b, 0.25, 1.72, -0.1, 'deepBlue', 0.75);
  pipeX(b, -0.75, 0.25, 1.46, -0.1, 0.04, 'steel');
  hmi(b, 0.96, 1.18, 0.36, 0, 0.82);
}

function canWasher(b: ModelBuilder): void {
  conveyor(b, 2.85, 0.68, 0.86, 'steel', 'rubber');
  b.boxBase('steel', 1.75, 0.96, 0.88, 0, 0.86, 0);
  b.box('darkGlass', 1.35, 0.46, 0.9, { x: 0, y: 1.36, z: 0 });
  pipeY(b, 0, 1.82, 2.38, 0, 0.1, 'steel');
  for (const cx of [-1.18, -0.98, 0.98, 1.18]) {
    b.cylinder('steel', 0.065, 0.065, 0.16, 10, { x: cx, y: 0.94, z: 0 });
  }
}

function canFiller(b: ModelBuilder): void {
  conveyor(b, 2.65, 0.64, 0.86, 'steel', 'rubber');
  b.cylinder('steel', 0.52, 0.52, 0.76, 16, { x: 0, y: 1.88, z: 0 });
  b.cylinder('steel', 0.18, 0.22, 0.74, 12, { x: 0, y: 1.24, z: 0 });
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    b.cylinder('steel', 0.025, 0.025, 0.26, 6, { x: Math.cos(a) * 0.34, y: 1.36, z: Math.sin(a) * 0.34 });
  }
  for (let i = 0; i < 7; i += 1) {
    b.cylinder('safetyYellow', 0.06, 0.06, 0.16, 10, { x: -1.05 + i * 0.35, y: 0.94, z: 0 });
  }
}

function canSeamer(b: ModelBuilder): void {
  b.boxBase('deepBlue', 1.15, 0.92, 0.96, 0, 0, 0);
  b.boxBase('steel', 0.82, 1.12, 0.72, -0.08, 0.92, -0.06);
  b.cylinder('steel', 0.24, 0.24, 0.42, 12, { x: 0.08, y: 1.36, z: 0.14 });
  b.cylinder('steel', 0.09, 0.09, 0.72, 10, { x: 0.48, y: 1.66, z: 0.14 });
  b.cylinder('medicalRed', 0.075, 0.075, 0.18, 10, { x: 0.08, y: 1.02, z: 0.14 });
  hmi(b, -0.42, 1.44, 0.42, 0, 0.72);
}

function cookingAutoclave(b: ModelBuilder): void {
  for (const sx of [-0.72, 0.72]) {
    b.boxBase('darkSteel', 0.24, 0.48, 1.25, sx, 0, 0);
  }
  b.cylinder('steel', 0.68, 0.68, 2.25, 16, { x: 0, y: 1.08, z: 0, rz: HPI });
  b.cylinder('darkSteel', 0.72, 0.72, 0.12, 16, { x: 1.16, y: 1.08, z: 0, rz: HPI });
  b.cylinder('medicalRed', 0.24, 0.24, 0.06, 10, { x: 1.26, y: 1.08, z: 0, rz: HPI });
  pipeY(b, -0.35, 1.76, 2.24, 0, 0.06, 'steel');
  b.cylinder('archWhite', 0.1, 0.1, 0.05, 10, { x: 0.35, y: 1.88, z: 0, rx: HPI });
}

function cannedPallet(b: ModelBuilder): void {
  pallet(b, 1.65, 1.35, 0, 0, 0);
  for (let tier = 0; tier < 3; tier += 1) {
    const y = 0.11 + tier * 0.28;
    b.boxBase('cardboard', 1.48, 0.08, 1.18, 0, y, 0);
    for (let ix = -2; ix <= 2; ix += 1) {
      for (let iz = -2; iz <= 2; iz += 1) {
        const mat = (ix + tier) % 2 === 0 ? 'medicalRed' : 'safetyYellow';
        b.cylinder(mat, 0.1, 0.1, 0.2, 8, { x: ix * 0.26, y: y + 0.14, z: iz * 0.21 });
        b.cylinder('steel', 0.102, 0.102, 0.02, 8, { x: ix * 0.26, y: y + 0.24, z: iz * 0.21 });
      }
    }
  }
}

// 150–159 Чай и кофе
function coffeeBeanBags(b: ModelBuilder): void {
  pallet(b, 1.7, 1.32, 0, 0, 0);
  for (const [sx, sy, sz] of [
    [-0.42, 0.11, -0.32],
    [0.42, 0.11, -0.32],
    [-0.42, 0.11, 0.32],
    [0.42, 0.11, 0.32],
    [0, 0.32, -0.2],
  ]) {
    sack(b, 'cardboard', sx, sy, sz, false);
  }
  sack(b, 'cardboardDark', 0.25, 0.32, 0.24, true);
  b.cone('bark', 0.19, 0.14, 10, { x: 0.25, y: 0.96, z: 0.24 });
}

function coffeeRoaster(b: ModelBuilder): void {
  b.boxBase('navyDark', 1.35, 0.62, 0.98, -0.45, 0, 0);
  b.cylinder('navyDark', 0.44, 0.44, 1.18, 16, { x: -0.45, y: 1.02, z: 0, rz: HPI });
  b.cylinder('industrialOrange', 0.47, 0.47, 0.12, 16, { x: 0.12, y: 1.02, z: 0, rz: HPI });
  hopper(b, 'industrialOrange', 0.38, 0.14, 0.48, -0.38, 1.48, 0, 12);
  b.cylinder('steel', 0.58, 0.58, 0.46, 16, { x: 0.72, y: 0.56, z: 0 });
  b.cylinder('bark', 0.54, 0.54, 0.06, 16, { x: 0.72, y: 0.78, z: 0 });
  b.cylinder('darkSteel', 0.24, 0.24, 1.35, 12, { x: -1.18, y: 1.56, z: -0.25 });
  pipeX(b, -1.18, -0.45, 2.02, -0.25, 0.08, 'darkSteel');
}

function beanCooler(b: ModelBuilder): void {
  b.cylinder('darkSteel', 0.96, 1.02, 0.54, 18, { x: 0, y: 0.27, z: 0 });
  b.cylinder('steel', 1.04, 1.04, 0.34, 18, { x: 0, y: 0.71, z: 0 });
  b.cylinder('bark', 0.96, 0.96, 0.06, 18, { x: 0, y: 0.82, z: 0 });
  b.cylinder('steel', 0.08, 0.08, 0.34, 10, { x: 0, y: 0.98, z: 0 });
  b.box('steel', 1.82, 0.06, 0.06, { x: 0, y: 0.98, z: 0 });
  b.box('steel', 0.06, 0.06, 1.82, { x: 0, y: 0.98, z: 0 });
  b.cylinder('deepBlue', 0.26, 0.26, 0.28, 10, { x: 1.15, y: 0.32, z: 0, rx: HPI });
}

function coffeeGrinder(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.15, 0.46, 0.98, 0, 0, 0);
  b.boxBase('navyDark', 0.92, 0.88, 0.84, 0, 0.46, 0);
  hopper(b, 'steel', 0.52, 0.2, 0.62, 0, 1.34, 0, 12);
  b.cylinder('steel', 0.24, 0.24, 0.42, 12, { x: 0, y: 0.24, z: 0.44 });
  b.cylinder('bark', 0.21, 0.21, 0.06, 12, { x: 0, y: 0.44, z: 0.44 });
  hmi(b, 0.48, 1.04, 0.32, 0.4, 0.7);
}

function capsuleMachine(b: ModelBuilder): void {
  conveyor(b, 2.45, 0.66, 0.86, 'steel', 'archLight');
  b.boxBase('steel', 1.05, 1.15, 0.84, 0, 0.86, 0);
  b.box('darkGlass', 0.86, 0.62, 0.88, { x: 0, y: 1.36, z: 0 });
  for (let i = 0; i < 6; i += 1) {
    b.cylinder(i % 2 === 0 ? 'medicalRed' : 'safetyYellow', 0.045, 0.032, 0.09, 8, { x: -0.95 + i * 0.38, y: 0.91, z: 0 });
  }
  hmi(b, 0.42, 1.48, 0.46, 0, 0.72);
}

function teaRoller(b: ModelBuilder): void {
  b.cylinder('darkSteel', 0.78, 0.84, 0.58, 16, { x: 0, y: 0.29, z: 0 });
  b.cylinder('steel', 0.86, 0.86, 0.14, 16, { x: 0, y: 0.65, z: 0 });
  b.cylinder('foliage', 0.78, 0.78, 0.06, 16, { x: 0, y: 0.74, z: 0 });
  b.cylinder('steel', 0.52, 0.52, 0.68, 14, { x: 0, y: 1.08, z: 0 });
  for (const sx of [-0.68, 0.68]) {
    b.boxBase('darkSteel', 0.1, 1.32, 0.1, sx, 0.68, 0);
  }
  b.boxBase('darkSteel', 1.48, 0.1, 0.22, 0, 1.92, 0);
  pipeY(b, 0, 1.42, 2.18, 0, 0.045, 'steel');
}

function teaDryer(b: ModelBuilder): void {
  b.boxBase('archLight', 2.25, 1.72, 1.18, 0.2, 0, 0);
  b.box('foliage', 1.18, 0.12, 0.66, { x: -1.18, y: 0.86, z: 0, rz: 0.58 });
  for (let i = 0; i < 3; i += 1) {
    b.box('darkSteel', 0.56, 1.24, 0.04, { x: -0.45 + i * 0.65, y: 0.88, z: 0.6 });
  }
  pipeY(b, 0.2, 1.72, 2.48, 0, 0.14, 'steel');
  b.boxBase('industrialOrange', 0.52, 0.88, 0.76, 1.56, 0.1, 0);
}

function teaSeparator(b: ModelBuilder): void {
  legs(b, 0.92, 0.48, 0.58, 0.036, 'foliage');
  for (let i = 0; i < 3; i += 1) {
    b.box('steel', 2.05, 0.14, 1.02, { x: 0, y: 0.72 + i * 0.34, z: 0, rz: 0.14 });
    b.box('foliageLight', 1.92, 0.04, 0.9, { x: 0, y: 0.8 + i * 0.34, z: 0, rz: 0.14 });
  }
  hopper(b, 'foliage', 0.48, 0.22, 0.46, 0.68, 1.66, 0, 4);
  for (let i = 0; i < 3; i += 1) {
    b.box('steel', 0.38, 0.06, 0.28, { x: -1.12, y: 0.54 + i * 0.32, z: -0.28 + i * 0.28, rz: 0.35 });
  }
}

function teabagPacker(b: ModelBuilder): void {
  b.boxBase('steel', 1.58, 1.38, 1.05, -0.15, 0, 0);
  b.cylinder('archWhite', 0.26, 0.26, 0.18, 14, { x: -0.52, y: 1.66, z: -0.18, rx: HPI });
  b.cylinder('safetyYellow', 0.16, 0.16, 0.14, 12, { x: 0.08, y: 1.62, z: -0.18, rx: HPI });
  conveyor(b, 1.15, 0.52, 0.82, 'steel', 'rubber', 0.98, 0);
  for (const bx of [0.78, 1.16]) {
    b.boxBase('foliage', 0.22, 0.14, 0.14, bx, 0.82, 0);
  }
  hmi(b, -0.15, 1.18, 0.54, 0, 0.72);
}

function teaBoxes(b: ModelBuilder): void {
  pallet(b, 1.65, 1.3, 0, 0, 0);
  for (let l = 0; l < 3; l += 1) {
    const y = 0.11 + l * 0.34;
    for (const bx of [-0.46, 0, 0.46]) {
      for (const bz of [-0.32, 0.32]) {
        const mat = (l + (bx > 0 ? 1 : 0)) % 2 === 0 ? 'foliage' : 'foliageLight';
        b.boxBase(mat, 0.42, 0.3, 0.52, bx, y, bz);
        b.box('safetyYellow', 0.43, 0.06, 0.53, { x: bx, y: y + 0.16, z: bz });
      }
    }
  }
}

export const AGRO_BAKERY_SWEET_BUILDERS: ReadonlyArray<AgroPartBuilder> = [
  pastaPress,
  noodleCutter,
  pastaDryer,
  doughSheeter,
  doughRounder,
  baguetteMoulder,
  rotaryOven,
  spiralCooler,
  breadSlicer,
  breadPacker,
  cocoaRoaster,
  cocoaMill,
  concheMachine,
  temperingMachine,
  chocolateMolds,
  depositingHead,
  caramelCooker,
  coolingTunnel,
  creamWhipper,
  cakeDecorator,
  fruitWasher,
  fruitCrusher,
  beltJuicePress,
  juiceCollector,
  syrupBlendingStation,
  canWasher,
  canFiller,
  canSeamer,
  cookingAutoclave,
  cannedPallet,
  coffeeBeanBags,
  coffeeRoaster,
  beanCooler,
  coffeeGrinder,
  capsuleMachine,
  teaRoller,
  teaDryer,
  teaSeparator,
  teabagPacker,
  teaBoxes,
];
