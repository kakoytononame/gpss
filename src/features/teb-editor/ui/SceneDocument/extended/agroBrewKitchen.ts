import type { ModelBuilder } from '../objectsBuilder';
import {
  bottle,
  cabinet,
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
  vat,
  workTable,
  type AgroPartBuilder,
} from './agroHelpers';

// 160–169 Пивоварение и розлив
function maltMill(b: ModelBuilder): void {
  legs(b, 0.56, 0.44, 0.58, 0.036, 'darkSteel');
  b.boxBase('deepBlue', 1.25, 0.62, 0.96, 0, 0.58, 0);
  hopper(b, 'steel', 0.56, 0.24, 0.64, 0, 1.2, 0, 4);
  b.cone('safetyYellow', 0.42, 0.16, 8, { x: 0, y: 1.88, z: 0 });
  motor(b, 0.78, 0.88, 0, 'safetyYellow', 0.9);
  b.cylinder('steel', 0.08, 0.08, 0.96, 8, { x: -0.68, y: 0.52, z: 0, rz: 0.78 });
}

function mashTun(b: ModelBuilder): void {
  vat(b, 'industrialOrange', 0.88, 1.48, 0.44, 0, 0, true);
  b.cylinder('darkGlass', 0.24, 0.24, 0.08, 12, { x: 0, y: 1.28, z: 0.88, rx: HPI });
  motor(b, 0, 2.34, 0, 'deepBlue', 0.9);
  pipeY(b, 0.42, 2.15, 2.78, -0.2, 0.09, 'steel');
}

function brewKettle(b: ModelBuilder): void {
  vat(b, 'industrialOrange', 0.84, 1.38, 0.46, 0, 0, false, true);
  b.cylinder('industrialOrange', 0.22, 0.28, 1.12, 14, { x: 0, y: 2.86, z: 0 });
  b.boxBase('darkSteel', 0.36, 0.32, 0.08, 0, 1.12, 0.84);
  pipeX(b, 0.82, 1.22, 0.66, 0, 0.06, 'steel');
}

function whirlpool(b: ModelBuilder): void {
  vat(b, 'steel', 0.96, 1.05, 0.42, 0, 0, true);
  pipeX(b, -1.35, -0.78, 0.92, 0.52, 0.06, 'steel');
  pipeY(b, -1.35, 0.08, 0.94, 0.52, 0.06, 'steel');
  b.cylinder('darkSteel', 0.26, 0.26, 0.08, 12, { x: 0, y: 1.82, z: 0.22 });
}

function brightBeerTank(b: ModelBuilder): void {
  hTank(b, 'steel', 0.68, 2.15, 1.05, 0, 0);
  b.cylinder('darkSteel', 0.26, 0.26, 0.08, 12, { x: 1.36, y: 1.05, z: 0, rz: HPI });
  b.cylinder('archWhite', 0.09, 0.09, 0.04, 10, { x: 1.32, y: 1.48, z: 0.28, rx: HPI });
  pipeX(b, 1.12, 1.48, 0.66, 0, 0.04, 'steel');
}

function kegWasher(b: ModelBuilder): void {
  b.boxBase('steel', 2.05, 0.86, 1.08, 0, 0, 0);
  for (const kx of [-0.46, 0.46]) {
    b.cylinder('steel', 0.24, 0.24, 0.62, 14, { x: kx, y: 1.22, z: 0 });
    b.cylinder('deepBlue', 0.25, 0.25, 0.06, 14, { x: kx, y: 1.22, z: 0 });
    b.cylinder('darkSteel', 0.08, 0.08, 0.12, 8, { x: kx, y: 0.9, z: 0 });
  }
  hmi(b, 0.82, 1.18, 0.56, 0, 0.78);
}

function beerKegs(b: ModelBuilder): void {
  pallet(b, 1.68, 1.28, 0, 0, 0);
  for (const kx of [-0.48, 0, 0.48]) {
    for (const kz of [-0.3, 0.3]) {
      b.cylinder('steel', 0.2, 0.2, 0.64, 14, { x: kx, y: 0.43, z: kz });
      b.cylinder('darkSteel', 0.21, 0.21, 0.05, 14, { x: kx, y: 0.26, z: kz });
      b.cylinder('darkSteel', 0.21, 0.21, 0.05, 14, { x: kx, y: 0.6, z: kz });
      b.cylinder(kx > 0 ? 'medicalRed' : 'deepBlue', 0.205, 0.205, 0.08, 14, { x: kx, y: 0.43, z: kz });
    }
  }
}

function bottleRinser(b: ModelBuilder): void {
  conveyor(b, 2.75, 0.62, 0.86, 'steel', 'rubber');
  b.cylinder('steel', 0.58, 0.58, 0.14, 16, { x: 0, y: 1.48, z: 0 });
  b.cylinder('steel', 0.18, 0.22, 0.72, 12, { x: 0, y: 1.22, z: 0 });
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    b.cylinder('foliage', 0.042, 0.042, 0.24, 8, { x: Math.cos(a) * 0.46, y: 1.26, z: Math.sin(a) * 0.46 });
  }
  for (const bx of [-1.05, -0.78, 0.78, 1.05]) {
    bottle(b, bx, 0.86, 0, 'foliage', 'safetyYellow', 1.05);
  }
}

function bottleInspector(b: ModelBuilder): void {
  conveyor(b, 2.65, 0.64, 0.86, 'steel', 'rubber');
  b.boxBase('navyDark', 0.92, 0.96, 0.86, 0, 0.86, 0);
  b.boxBase('tealLight', 0.52, 0.42, 0.06, 0, 1.02, -0.34);
  for (let i = 0; i < 6; i += 1) {
    bottle(b, -1.02 + i * 0.4, 0.86, 0, 'foliage', 'medicalRed', 1.05);
  }
  hmi(b, 0, 1.98, 0.42, 0, 0.82);
}

function multipackWrapper(b: ModelBuilder): void {
  conveyor(b, 3.1, 0.78, 0.86, 'steel', 'rubber');
  b.boxBase('deepBlue', 1.38, 0.88, 0.96, 0.15, 0.86, 0);
  for (let i = 0; i < 3; i += 1) {
    bottle(b, -1.18 + i * 0.16, 0.86, -0.1, 'foliage', 'safetyYellow', 1.0);
    bottle(b, -1.18 + i * 0.16, 0.86, 0.1, 'foliage', 'safetyYellow', 1.0);
  }
  b.boxBase('archLight', 0.44, 0.34, 0.32, 1.15, 0.86, 0);
  hmi(b, 0.15, 1.48, 0.5, 0, 0.72);
}

// 170–179 Замороженные продукты
function chestFreezer(b: ModelBuilder): void {
  b.boxBase('archWhite', 2.25, 0.86, 1.02, 0, 0, 0);
  b.boxBase('deepBlue', 2.28, 0.1, 1.05, 0, 0.08, 0);
  b.boxBase('darkGlass', 1.04, 0.04, 0.88, -0.54, 0.86, 0);
  b.boxBase('darkGlass', 1.04, 0.04, 0.88, 0.54, 0.88, 0);
  b.boxBase('tealLight', 0.24, 0.08, 0.04, 0.82, 0.68, 0.52);
}

function iceCreamFreezer(b: ModelBuilder): void {
  b.boxBase('steel', 0.92, 1.48, 0.86, 0, 0, 0);
  b.boxBase('archWhite', 0.86, 0.56, 0.82, 0, 1.48, 0);
  b.boxBase('deepBlue', 0.78, 0.22, 0.18, 0, 1.34, 0.46);
  for (const hx of [-0.22, 0, 0.22]) {
    b.cylinder('rubber', 0.022, 0.022, 0.22, 6, { x: hx, y: 1.54, z: 0.54, rx: 0.35 });
  }
  b.boxBase('darkSteel', 0.76, 0.08, 0.24, 0, 0.92, 0.52);
}

function coneWaffleMaker(b: ModelBuilder): void {
  workTable(b, 1.85, 0.96, 0.86, 'steel', true, false);
  for (const wx of [-0.42, 0.36]) {
    b.cylinder('darkSteel', 0.28, 0.28, 0.08, 14, { x: wx, y: 0.9, z: 0 });
    b.cylinder('darkSteel', 0.28, 0.28, 0.07, 14, { x: wx, y: 1.18, z: -0.22, rx: -0.82 });
  }
  b.cone('cardboard', 0.08, 0.24, 8, { x: 0.76, y: 0.98, z: 0.2, rx: Math.PI });
  b.cone('cardboard', 0.08, 0.24, 8, { x: 0.62, y: 0.98, z: 0.24, rx: Math.PI });
}

function popsicleMachine(b: ModelBuilder): void {
  conveyor(b, 2.75, 0.76, 0.86, 'steel', 'tealLight');
  b.boxBase('steel', 1.35, 0.68, 0.88, -0.32, 0.86, 0);
  b.boxBase('deepBlue', 0.56, 0.82, 0.76, 0.58, 0.86, 0);
  for (let i = 0; i < 4; i += 1) {
    const x = 0.96 + i * 0.14;
    b.boxBase('bark', 0.08, 0.14, 0.05, x, 0.94, 0);
    b.boxBase('wood', 0.02, 0.08, 0.02, x, 0.86, 0);
  }
  hmi(b, -0.32, 1.38, 0.46, 0, 0.75);
}

function blastFreezer(b: ModelBuilder): void {
  cabinet(b, 1.92, 2.45, 1.48, 'steel', 'archWhite', 0.12);
  b.boxBase('deepBlue', 1.72, 0.42, 1.24, 0, 2.45, 0);
  for (const fx of [-0.46, 0.46]) {
    b.cylinder('darkSteel', 0.18, 0.18, 0.08, 12, { x: fx, y: 2.66, z: 0.62, rx: HPI });
  }
  b.boxBase('tealLight', 1.1, 0.08, 0.06, -0.1, 2.28, 0.76);
}

function iceStorage(b: ModelBuilder): void {
  b.boxBase('archPlinth', 2.85, 0.14, 2.15, 0, 0, 0);
  b.boxBase('archWhite', 2.65, 2.25, 1.95, 0, 0.14, 0);
  b.boxBase('deepBlue', 2.68, 0.14, 1.98, 0, 2.28, 0);
  b.boxBase('archLight', 1.02, 1.88, 0.12, -0.32, 0.18, 0.98);
  b.boxBase('steel', 0.08, 0.36, 0.08, 0.12, 1.02, 1.06);
  b.boxBase('darkSteel', 0.68, 0.62, 0.46, 1.52, 1.48, 0);
}

function iceBin(b: ModelBuilder): void {
  legs(b, 0.68, 0.68, 1.05, 0.048, 'darkSteel');
  hopper(b, 'steel', 0.96, 0.24, 0.78, 0, 0.64, 0, 4);
  b.boxBase('steel', 1.38, 1.18, 1.38, 0, 1.42, 0);
  b.boxBase('archWhite', 1.24, 0.18, 1.24, 0, 2.48, 0);
  b.cylinder('steel', 0.11, 0.11, 1.05, 10, { x: 0.56, y: 0.56, z: 0, rz: HPI - 0.25 });
}

function insulatedContainer(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.38, 0.1, 1.08, 0, 0.14, 0);
  for (const wx of [-0.54, 0.54]) {
    b.wheelZ(wx, -0.42, 0.08, 0.06);
    b.wheelZ(wx, 0.42, 0.08, 0.06);
  }
  b.boxBase('deepBlue', 1.32, 1.48, 1.02, 0, 0.24, 0);
  b.boxBase('archWhite', 1.36, 0.16, 1.06, 0, 1.72, 0);
  for (const lx of [-0.38, 0.38]) {
    b.boxBase('steel', 0.08, 0.22, 0.06, lx, 1.62, 0.53);
  }
}

function coldDockRamp(b: ModelBuilder): void {
  b.boxBase('archPlinth', 3.1, 0.22, 2.2, 0, 0, 0);
  b.boxBase('archLight', 3.0, 2.65, 0.24, 0, 0.22, -0.96);
  b.boxBase('navyDark', 2.25, 2.35, 0.48, 0, 0.22, -0.68);
  b.boxBase('darkSteel', 2.05, 0.12, 1.48, 0, 0.22, 0.24);
  for (const bx of [-1.25, 1.25]) {
    b.bollard(bx, 0.22, 0.85, 0.72, 0.075);
  }
}

function freezingRack(b: ModelBuilder): void {
  rack(b, 1.75, 2.05, 0.92, 5, 'steel', 'steel');
  for (const wx of [-0.74, 0.74]) {
    b.wheelZ(wx, -0.36, 0.06, 0.05);
    b.wheelZ(wx, 0.36, 0.06, 0.05);
  }
  for (let l = 0; l < 5; l += 1) {
    const y = 0.2 + l * 0.44;
    for (const bx of [-0.46, 0, 0.46]) {
      b.boxBase(l % 2 === 0 ? 'archWhite' : 'tealLight', 0.38, 0.14, 0.72, bx, y, 0);
    }
  }
}

// 180–189 Горячий и холодный цех
function combiOven(b: ModelBuilder): void {
  legs(b, 0.56, 0.46, 0.82, 0.036, 'steel');
  b.boxBase('steel', 1.24, 1.15, 1.02, 0, 0.82, 0);
  b.box('darkGlass', 0.72, 0.86, 0.04, { x: -0.14, y: 1.4, z: 0.52 });
  b.box('steel', 0.04, 0.46, 0.06, { x: 0.26, y: 1.4, z: 0.55 });
  hmi(b, 0.44, 1.42, 0.52, 0, 0.72);
  pipeY(b, 0, 1.97, 2.32, -0.22, 0.065, 'steel');
}

function bainMarie(b: ModelBuilder): void {
  b.boxBase('steel', 2.45, 0.88, 0.98, 0, 0, 0);
  for (let i = 0; i < 4; i += 1) {
    const x = -0.84 + i * 0.56;
    b.boxBase('archLight', 0.48, 0.08, 0.62, x, 0.86, -0.04);
    b.boxBase(i % 2 === 0 ? 'industrialOrange' : 'safetyYellow', 0.4, 0.04, 0.52, x, 0.92, -0.04);
  }
  for (const sx of [-1.15, 1.15]) {
    pipeY(b, sx, 0.88, 1.46, -0.38, 0.024, 'steel');
  }
  b.box('darkGlass', 2.38, 0.04, 0.48, { x: 0, y: 1.46, z: -0.14 });
  pipeX(b, -1.2, 1.2, 0.84, 0.6, 0.025, 'steel');
}

function cookingKettle(b: ModelBuilder): void {
  b.boxBase('steel', 1.25, 0.92, 1.15, 0, 0, 0);
  b.cylinder('steel', 0.48, 0.48, 0.22, 16, { x: 0, y: 1.02, z: 0 });
  b.cylinder('steel', 0.48, 0.48, 0.05, 16, { x: 0, y: 1.46, z: -0.44, rx: -1.1 });
  pipeY(b, -0.42, 0.92, 1.44, -0.44, 0.028, 'steel');
  b.cylinder('darkSteel', 0.14, 0.14, 0.05, 10, { x: 0.68, y: 0.68, z: 0, rz: HPI });
}

function tiltingSkillet(b: ModelBuilder): void {
  for (const sx of [-0.88, 0.88]) {
    b.boxBase('steel', 0.22, 0.96, 0.88, sx, 0, 0);
  }
  b.boxBase('darkSteel', 1.52, 0.36, 0.92, 0, 0.66, 0);
  b.box('steel', 1.52, 0.06, 0.92, { x: 0, y: 1.44, z: -0.46, rx: -1.05 });
  b.cylinder('medicalRed', 0.16, 0.16, 0.05, 10, { x: 1.04, y: 0.78, z: 0.12, rz: HPI });
}

function pizzaOven(b: ModelBuilder): void {
  legs(b, 0.78, 0.56, 0.72, 0.038, 'darkSteel');
  b.boxBase('darkSteel', 1.72, 1.05, 1.25, 0, 0.72, 0);
  for (const dy of [0.96, 1.44]) {
    b.box('headlight', 1.12, 0.24, 0.05, { x: -0.14, y: dy, z: 0.63 });
    b.box('steel', 1.18, 0.04, 0.08, { x: -0.14, y: dy - 0.14, z: 0.65 });
  }
  hmi(b, 0.66, 1.24, 0.64, 0, 0.72);
  pipeY(b, 0, 1.77, 2.28, -0.32, 0.09, 'darkSteel');
}

function verticalGrill(b: ModelBuilder): void {
  b.boxBase('steel', 0.86, 0.84, 0.86, 0, 0, 0);
  b.boxBase('steel', 0.68, 1.08, 0.26, 0, 0.84, -0.28);
  for (let i = 0; i < 3; i += 1) {
    b.boxBase('industrialOrange', 0.48, 0.24, 0.06, 0, 0.96 + i * 0.3, -0.14);
  }
  b.cylinder('steel', 0.02, 0.02, 1.08, 6, { x: 0, y: 1.38, z: 0.12 });
  b.cylinder('bark', 0.2, 0.12, 0.78, 12, { x: 0, y: 1.36, z: 0.12 });
  b.cylinder('steel', 0.32, 0.32, 0.06, 12, { x: 0, y: 0.88, z: 0.12 });
}

function planetaryMixer(b: ModelBuilder): void {
  b.boxBase('archWhite', 0.78, 0.16, 0.92, 0, 0, 0);
  b.boxBase('archWhite', 0.52, 1.38, 0.56, -0.18, 0.16, 0);
  b.boxBase('archWhite', 0.86, 0.34, 0.54, 0.08, 1.24, 0);
  b.cylinder('steel', 0.28, 0.22, 0.52, 14, { x: 0.24, y: 0.56, z: 0 });
  pipeY(b, 0.24, 0.68, 1.24, 0, 0.025, 'steel');
  b.cylinder('medicalRed', 0.05, 0.05, 0.06, 8, { x: 0.12, y: 1.38, z: 0.28, rx: HPI });
}

function foodSlicer(b: ModelBuilder): void {
  workTable(b, 1.35, 0.88, 0.86, 'steel', true, false);
  b.boxBase('steel', 0.68, 0.14, 0.56, 0, 0.86, 0);
  b.cylinder('steel', 0.24, 0.24, 0.03, 14, { x: -0.06, y: 1.18, z: 0, rz: 0.35, rx: HPI });
  b.box('archLight', 0.38, 0.05, 0.32, { x: 0.18, y: 1.12, z: 0.14, rz: 0.35 });
  b.cylinder('medicalRed', 0.05, 0.05, 0.14, 8, { x: 0.28, y: 1.24, z: 0.26 });
}

function refrigeratedTable(b: ModelBuilder): void {
  b.boxBase('steel', 2.55, 0.88, 0.96, 0, 0.08, 0);
  legs(b, 1.18, 0.4, 0.08, 0.03, 'darkSteel');
  b.boxBase('steel', 2.55, 0.16, 0.04, 0, 0.96, -0.46);
  for (let i = 0; i < 3; i += 1) {
    const x = -0.84 + i * 0.64;
    b.boxBase('archLight', 0.56, 0.72, 0.04, x, 0.14, 0.48);
    b.boxBase('darkSteel', 0.04, 0.24, 0.05, x + 0.22, 0.46, 0.51);
  }
  b.boxBase('darkSteel', 0.46, 0.68, 0.04, 1.0, 0.16, 0.48);
}

function vacuumPacker(b: ModelBuilder): void {
  b.boxBase('steel', 1.12, 0.86, 0.92, 0, 0.12, 0);
  for (const wx of [-0.42, 0.42]) {
    b.wheelZ(wx, -0.36, 0.06, 0.05);
    b.wheelZ(wx, 0.36, 0.06, 0.05);
  }
  b.boxBase('darkSteel', 0.92, 0.08, 0.72, 0, 0.94, 0);
  b.boxBase('archWhite', 0.42, 0.09, 0.32, 0, 1.0, 0);
  b.box('darkGlass', 0.98, 0.26, 0.78, { x: 0, y: 1.28, z: -0.34, rx: -0.68 });
  hmi(b, 0, 0.72, 0.48, 0, 0.68);
}

// 190–199 Ресторан и фастфуд
function tableForTwo(b: ModelBuilder): void {
  b.boxBase('darkSteel', 0.52, 0.06, 0.52, 0, 0, 0);
  b.cylinder('darkSteel', 0.055, 0.055, 0.72, 10, { x: 0, y: 0.42, z: 0 });
  b.boxBase('wood', 0.96, 0.06, 0.96, 0, 0.76, 0);
  for (const sx of [-0.78, 0.78]) {
    legs(b, 0.18, 0.18, 0.46, 0.022, 'darkSteel', sx, 0);
    b.boxBase('wood', 0.44, 0.05, 0.44, sx, 0.46, 0);
    b.boxBase('wood', 0.05, 0.46, 0.44, sx + (sx > 0 ? 0.2 : -0.2), 0.5, 0);
  }
  b.cylinder('archWhite', 0.06, 0.05, 0.12, 8, { x: -0.22, y: 0.88, z: 0.18 });
  b.cylinder('medicalRed', 0.06, 0.05, 0.12, 8, { x: 0.22, y: 0.88, z: -0.18 });
}

function barCounter(b: ModelBuilder): void {
  b.boxBase('bark', 2.75, 1.08, 0.86, 0, 0, -0.18);
  b.boxBase('wood', 2.88, 0.08, 1.04, 0, 1.08, -0.1);
  pipeX(b, -1.32, 1.32, 0.24, 0.34, 0.028, 'safetyYellow');
  for (const sx of [-0.68, 0.68]) {
    b.cylinder('darkSteel', 0.22, 0.22, 0.04, 10, { x: sx, y: 0.02, z: 0.62 });
    b.cylinder('darkSteel', 0.036, 0.036, 0.72, 8, { x: sx, y: 0.38, z: 0.62 });
    b.cylinder('medicalRed', 0.21, 0.21, 0.09, 12, { x: sx, y: 0.78, z: 0.62 });
  }
}

function orderCounter(b: ModelBuilder): void {
  b.boxBase('archWhite', 2.85, 0.98, 0.96, 0, 0, 0);
  b.boxBase('medicalRed', 2.88, 0.16, 1.0, 0, 0.14, 0);
  b.boxBase('steel', 2.9, 0.06, 1.04, 0, 0.98, 0);
  for (const px of [-0.72, 0.72]) {
    b.boxBase('navyDark', 0.38, 0.14, 0.34, px, 1.04, 0);
    b.box('tealLight', 0.34, 0.26, 0.04, { x: px, y: 1.32, z: -0.06, rx: -0.25 });
  }
  b.boxBase('safetyYellow', 0.42, 0.04, 0.32, 0, 1.04, 0.18);
}

function orderStatusBoard(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.35, 0.1, 0.68, 0, 0, 0);
  for (const sx of [-0.52, 0.52]) {
    b.cylinder('darkSteel', 0.04, 0.04, 2.05, 8, { x: sx, y: 1.1, z: 0 });
  }
  b.boxBase('navyDark', 1.95, 1.12, 0.12, 0, 1.38, 0);
  b.boxBase('industrialOrange', 0.82, 0.14, 0.04, -0.46, 2.26, 0.06);
  b.boxBase('foliageLight', 0.82, 0.14, 0.04, 0.46, 2.26, 0.06);
  for (let i = 0; i < 3; i += 1) {
    b.boxBase('headlight', 0.72, 0.12, 0.03, -0.46, 1.98 - i * 0.22, 0.06);
    b.boxBase('tealLight', 0.72, 0.12, 0.03, 0.46, 1.98 - i * 0.22, 0.06);
  }
}

function beverageDispenser(b: ModelBuilder): void {
  b.boxBase('steel', 1.35, 0.92, 0.88, 0, 0, 0);
  b.boxBase('navyDark', 1.15, 0.86, 0.66, 0, 0.92, -0.08);
  b.boxBase('medicalRed', 1.08, 0.32, 0.06, 0, 1.44, 0.26);
  for (let i = 0; i < 5; i += 1) {
    b.cylinder('steel', 0.025, 0.02, 0.14, 6, { x: -0.4 + i * 0.2, y: 1.22, z: 0.28 });
  }
  b.boxBase('darkSteel', 1.06, 0.05, 0.28, 0, 0.92, 0.28);
  b.cylinder('archWhite', 0.055, 0.04, 0.16, 8, { x: 0, y: 1.05, z: 0.28 });
}

function popcornMachine(b: ModelBuilder): void {
  b.boxBase('medicalRed', 1.08, 0.82, 0.78, -0.1, 0.18, 0);
  b.wheelZ(-0.46, -0.44, 0.24, 0.08);
  b.wheelZ(-0.46, 0.44, 0.24, 0.08);
  b.boxBase('darkGlass', 0.96, 0.96, 0.72, -0.1, 1.0, 0);
  b.boxBase('medicalRed', 1.08, 0.2, 0.82, -0.1, 1.96, 0);
  b.boxBase('safetyYellow', 0.84, 0.28, 0.6, -0.1, 1.02, 0);
  b.cylinder('steel', 0.18, 0.14, 0.22, 10, { x: -0.1, y: 1.68, z: 0 });
}

function burgerAssemblyStation(b: ModelBuilder): void {
  b.boxBase('steel', 2.45, 0.88, 1.05, 0, 0, 0);
  b.boxBase('archWhite', 2.32, 0.04, 0.42, 0, 0.88, 0.28);
  for (let i = 0; i < 4; i += 1) {
    const x = -0.82 + i * 0.55;
    const mat = i === 0 ? 'foliageLight' : i === 1 ? 'medicalRed' : i === 2 ? 'safetyYellow' : 'bark';
    b.boxBase(mat, 0.42, 0.12, 0.34, x, 0.88, -0.22);
  }
  for (const sx of [-1.14, 1.14]) {
    pipeY(b, sx, 0.88, 1.56, -0.34, 0.03, 'steel');
  }
  b.boxBase('steel', 2.38, 0.08, 0.48, 0, 1.52, -0.22);
}

function trayCart(b: ModelBuilder): void {
  b.boxBase('steel', 0.96, 0.08, 0.82, 0, 0.14, 0);
  for (const wx of [-0.38, 0.38]) {
    b.wheelZ(wx, -0.32, 0.07, 0.05);
    b.wheelZ(wx, 0.32, 0.07, 0.05);
  }
  for (const sx of [-0.44, 0.44]) {
    for (const sz of [-0.36, 0.36]) {
      pipeY(b, sx, 0.22, 1.76, sz, 0.024, 'steel');
    }
  }
  for (let i = 0; i < 7; i += 1) {
    const mat = i % 3 === 0 ? 'medicalRed' : i % 3 === 1 ? 'deepBlue' : 'safetyYellow';
    b.boxBase(mat, 0.78, 0.04, 0.62, 0, 0.34 + i * 0.2, 0);
  }
}

function dishReturnBelt(b: ModelBuilder): void {
  conveyor(b, 3.05, 0.72, 0.88, 'steel', 'archLight');
  b.boxBase('archWhite', 0.86, 1.25, 0.96, 1.15, 0.88, 0);
  for (const tx of [-1.05, -0.32, 0.38]) {
    b.boxBase('deepBlue', 0.46, 0.04, 0.34, tx, 0.88, 0);
    b.cylinder('archWhite', 0.11, 0.09, 0.04, 10, { x: tx - 0.08, y: 0.94, z: 0 });
    b.cylinder('medicalRed', 0.04, 0.035, 0.12, 8, { x: tx + 0.12, y: 0.98, z: 0.06 });
  }
}

function dishReceivingTable(b: ModelBuilder): void {
  workTable(b, 2.35, 1.02, 0.88, 'steel', true, true);
  b.boxBase('rubber', 0.34, 0.04, 0.34, -0.72, 0.89, 0);
  b.boxBase('darkSteel', 0.46, 0.62, 0.46, -0.72, 0.02, 0);
  b.boxBase('darkSteel', 0.62, 0.26, 0.58, 0.08, 0.64, 0);
  pipeY(b, 0.08, 0.88, 1.62, -0.42, 0.024, 'steel');
  b.cylinder('steel', 0.02, 0.02, 0.34, 6, { x: 0.08, y: 1.6, z: -0.25, rx: HPI });
  b.boxBase('deepBlue', 0.52, 0.22, 0.52, 0.78, 0.88, 0);
}

export const AGRO_BREW_KITCHEN_BUILDERS: ReadonlyArray<AgroPartBuilder> = [
  maltMill,
  mashTun,
  brewKettle,
  whirlpool,
  brightBeerTank,
  kegWasher,
  beerKegs,
  bottleRinser,
  bottleInspector,
  multipackWrapper,
  chestFreezer,
  iceCreamFreezer,
  coneWaffleMaker,
  popsicleMachine,
  blastFreezer,
  iceStorage,
  iceBin,
  insulatedContainer,
  coldDockRamp,
  freezingRack,
  combiOven,
  bainMarie,
  cookingKettle,
  tiltingSkillet,
  pizzaOven,
  verticalGrill,
  planetaryMixer,
  foodSlicer,
  refrigeratedTable,
  vacuumPacker,
  tableForTwo,
  barCounter,
  orderCounter,
  orderStatusBoard,
  beverageDispenser,
  popcornMachine,
  burgerAssemblyStation,
  trayCart,
  dishReturnBelt,
  dishReceivingTable,
];
