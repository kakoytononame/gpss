import type { ModelBuilder } from '../objectsBuilder';
import { auger, axle, crate, discGang, hitch, hmi, hopper, HPI, motor, pallet, pipeX, pipeY, pipeZ, tree, type AgroPartBuilder } from './agroHelpers';

// 0–9 Полевые работы
function plow(b: ModelBuilder): void {
  hitch(b, -1.15, 0.52, 'medicalRed');
  b.box('medicalRed', 2.4, 0.14, 0.14, { x: 0.05, y: 0.62, z: 0, ry: -0.34 });
  for (let i = 0; i < 4; i += 1) {
    const px = -0.78 + i * 0.56;
    const pz = -0.3 + i * 0.22;
    b.box('medicalRed', 0.08, 0.56, 0.08, { x: px, y: 0.34, z: pz, rz: -0.15 });
    b.box('steel', 0.34, 0.24, 0.05, { x: px + 0.08, y: 0.14, z: pz + 0.12, ry: 0.45, rx: 0.2 });
    b.box('darkSteel', 0.26, 0.05, 0.12, { x: px + 0.02, y: 0.03, z: pz + 0.05 });
  }
  b.wheelZ(1.18, 0.42, 0.24, 0.14);
  b.box('darkSteel', 0.08, 0.42, 0.08, { x: 1.18, y: 0.44, z: 0.34 });
}

function discHarrow(b: ModelBuilder): void {
  hitch(b, -1.35, 0.48, 'deepBlue');
  b.boxBase('deepBlue', 2.4, 0.12, 1.85, 0, 0.56, 0);
  b.boxBase('archLight', 2.1, 0.06, 1.55, 0, 0.62, 0);
  discGang(b, -0.62, 0.28, 2.25, 8, 0.28);
  discGang(b, 0.62, 0.28, 2.25, 8, 0.28);
  axle(b, 0.05, 0.72, 0.26, 0.16);
}

function seeder(b: ModelBuilder): void {
  hitch(b, -1.15, 0.5, 'darkSteel');
  b.boxBase('medicalRed', 1.25, 0.76, 2.2, 0, 0.72, 0);
  b.boxBase('archLight', 1.3, 0.08, 2.26, 0, 1.48, 0);
  b.boxBase('darkSteel', 1.4, 0.1, 2.32, 0, 0.62, 0);
  axle(b, -0.1, 1.24, 0.38, 0.2);
  for (let i = 0; i < 7; i += 1) {
    const z = -0.96 + i * 0.32;
    b.cylinder('rubber', 0.032, 0.032, 0.56, 6, { x: 0.36, y: 0.42, z, rz: -0.35 });
    b.cylinder('steel', 0.15, 0.15, 0.03, 10, { x: 0.56, y: 0.16, z, rx: HPI });
  }
}

function cultivator(b: ModelBuilder): void {
  hitch(b, -1.3, 0.52, 'foliage');
  b.boxBase('foliage', 1.9, 0.1, 2.2, -0.1, 0.62, 0);
  for (const rowX of [-0.75, -0.15, 0.45]) {
    for (let i = 0; i < 6; i += 1) {
      const z = -0.95 + i * 0.38;
      b.box('darkSteel', 0.05, 0.52, 0.05, { x: rowX, y: 0.36, z, rz: 0.25 });
      b.cone('steel', 0.07, 0.14, 4, { x: rowX + 0.06, y: 0.07, z, rz: -HPI });
    }
  }
  b.cylinder('darkSteel', 0.22, 0.22, 2.25, 8, { x: 1.05, y: 0.24, z: 0, rx: HPI });
  b.box('foliage', 0.4, 0.06, 0.06, { x: 0.9, y: 0.46, z: -1.14, rz: -0.45 });
  b.box('foliage', 0.4, 0.06, 0.06, { x: 0.9, y: 0.46, z: 1.14, rz: -0.45 });
}

function fieldSprayer(b: ModelBuilder): void {
  hitch(b, -1.35, 0.52, 'darkSteel');
  b.boxBase('darkSteel', 2.0, 0.12, 1.1, 0, 0.58, 0);
  axle(b, 0.15, 0.72, 0.44, 0.22);
  b.cylinder('safetyYellow', 0.52, 0.52, 1.45, 14, { x: -0.05, y: 1.18, z: 0, rz: HPI });
  b.cylinder('archWhite', 0.2, 0.2, 0.14, 10, { x: -0.05, y: 1.72, z: 0 });
  b.boxBase('deepBlue', 0.12, 0.12, 2.72, 1.05, 0.92, 0);
  for (let i = 0; i < 9; i += 1) {
    const z = -1.28 + i * 0.32;
    b.cone('tealLight', 0.035, 0.09, 6, { x: 1.1, y: 0.86, z, rx: Math.PI });
  }
}

function fertilizerSpreader(b: ModelBuilder): void {
  hitch(b, -0.82, 0.52, 'darkSteel');
  b.boxBase('darkSteel', 1.1, 0.1, 1.25, 0, 0.42, 0);
  for (const lz of [-0.54, 0.54]) {
    b.boxBase('darkSteel', 0.08, 0.42, 0.08, -0.42, 0, lz);
    b.boxBase('darkSteel', 0.08, 0.42, 0.08, 0.42, 0, lz);
  }
  hopper(b, 'industrialOrange', 0.78, 0.26, 0.82, 0, 0.52, -0.34);
  hopper(b, 'industrialOrange', 0.78, 0.26, 0.82, 0, 0.52, 0.34);
  for (const dz of [-0.34, 0.34]) {
    b.cylinder('steel', 0.24, 0.24, 0.04, 12, { x: 0.16, y: 0.48, z: dz });
    b.box('steel', 0.42, 0.04, 0.04, { x: 0.16, y: 0.52, z: dz, ry: 0.6 });
  }
}

function roundBaler(b: ModelBuilder): void {
  hitch(b, -1.45, 0.48, 'darkSteel');
  axle(b, 0.1, 0.92, 0.44, 0.26);
  b.boxBase('foliage', 1.8, 1.38, 1.56, 0.1, 0.54, 0);
  b.cylinder('safetyYellow', 0.66, 0.66, 1.46, 14, { x: 0.56, y: 1.16, z: 0, rx: HPI });
  b.boxBase('darkSteel', 0.56, 0.32, 1.5, -1.0, 0.16, 0);
  b.cylinder('steel', 0.16, 0.16, 1.46, 10, { x: -1.12, y: 0.24, z: 0, rx: HPI });
  b.boxBase('archWhite', 1.2, 0.12, 1.42, -0.05, 1.92, 0);
}

function hayMower(b: ModelBuilder): void {
  hitch(b, -1.05, 0.52, 'darkSteel');
  b.boxBase('safetyYellow', 0.92, 0.18, 2.35, 0.1, 0.28, 0);
  b.boxBase('darkSteel', 0.98, 0.08, 2.4, 0.1, 0.14, 0);
  for (let i = 0; i < 5; i += 1) {
    const z = -0.96 + i * 0.48;
    b.cylinder('steel', 0.2, 0.2, 0.05, 10, { x: 0.12, y: 0.1, z });
  }
  b.box('medicalRed', 0.28, 0.56, 0.28, { x: -0.45, y: 0.64, z: -0.85 });
  b.cylinder('darkSteel', 0.045, 0.045, 1.6, 8, { x: -0.35, y: 0.62, z: 0, rx: HPI });
}

function hayTedder(b: ModelBuilder): void {
  hitch(b, -1.05, 0.48, 'medicalRed');
  b.boxBase('medicalRed', 0.16, 0.12, 2.5, 0.1, 0.56, 0);
  for (let i = 0; i < 4; i += 1) {
    const z = -0.96 + i * 0.64;
    b.wheelZ(0.1, z, 0.14, 0.08);
    b.cylinder('medicalRed', 0.12, 0.12, 0.34, 8, { x: 0.1, y: 0.4, z });
    for (let t = 0; t < 4; t += 1) {
      const a = (t / 4) * Math.PI * 2 + i * 0.4;
      b.box('safetyYellow', 0.54, 0.03, 0.03, { x: 0.1, y: 0.26, z, ry: a });
    }
  }
}

function baleTrailer(b: ModelBuilder): void {
  hitch(b, -1.48, 0.42, 'darkSteel');
  b.boxBase('darkSteel', 2.86, 0.12, 1.85, 0.08, 0.56, 0);
  b.boxBase('wood', 2.8, 0.06, 1.78, 0.08, 0.68, 0);
  axle(b, -0.78, 0.92, 0.32, 0.2);
  axle(b, 0.88, 0.92, 0.32, 0.2);
  for (const ex of [-1.32, 1.48]) {
    b.boxBase('darkSteel', 0.06, 1.1, 1.76, ex, 0.74, 0);
  }
  for (const bx of [-0.82, 0.08, 0.96]) {
    b.cylinder('safetyYellow', 0.44, 0.44, 1.56, 12, { x: bx, y: 1.18, z: 0, rx: HPI });
  }
  b.cylinder('cardboard', 0.42, 0.42, 1.56, 12, { x: -0.36, y: 1.92, z: 0, rx: HPI });
  b.cylinder('cardboard', 0.42, 0.42, 1.56, 12, { x: 0.52, y: 1.92, z: 0, rx: HPI });
}

// 10–19 Овощеводство и сад
function potatoPlanter(b: ModelBuilder): void {
  hitch(b, -1.15, 0.48, 'deepBlue');
  b.boxBase('darkSteel', 1.6, 0.12, 1.65, 0, 0.52, 0);
  axle(b, -0.1, 0.92, 0.32, 0.18);
  hopper(b, 'deepBlue', 0.85, 0.42, 0.86, -0.05, 0.64, 0);
  for (const sz of [-0.45, 0.45]) {
    b.box('darkSteel', 0.08, 0.44, 0.08, { x: 0.55, y: 0.32, z: sz });
    b.cylinder('steel', 0.22, 0.22, 0.03, 10, { x: 0.72, y: 0.22, z: sz - 0.14, rx: HPI, ry: 0.35 });
    b.cylinder('steel', 0.22, 0.22, 0.03, 10, { x: 0.72, y: 0.22, z: sz + 0.14, rx: HPI, ry: -0.35 });
  }
}

function potatoHarvester(b: ModelBuilder): void {
  hitch(b, -1.45, 0.46, 'darkSteel');
  axle(b, 0.55, 0.82, 0.38, 0.22);
  b.box('industrialOrange', 2.2, 0.48, 0.08, { x: 0.05, y: 0.78, z: -0.68, rz: 0.26 });
  b.box('industrialOrange', 2.2, 0.48, 0.08, { x: 0.05, y: 0.78, z: 0.68, rz: 0.26 });
  for (let i = 0; i < 12; i += 1) {
    const t = i / 11;
    b.cylinder('steel', 0.022, 0.022, 1.28, 6, { x: -0.92 + t * 1.95, y: 0.32 + t * 0.54, z: 0, rx: HPI });
  }
  b.box('steel', 0.46, 0.05, 1.28, { x: -1.12, y: 0.12, z: 0, rz: 0.32 });
  b.boxBase('cardboard', 0.58, 0.46, 1.1, 1.15, 0.45, 0);
}

function dripIrrigationBed(b: ModelBuilder): void {
  b.boxBase('archPlinth', 3.2, 0.08, 2.3, 0, 0, 0);
  pipeZ(b, -1.42, 0.16, -0.95, 0.95, 0.045, 'deepBlue');
  b.cylinder('medicalRed', 0.07, 0.07, 0.04, 8, { x: -1.42, y: 0.28, z: 0.95 });
  for (const bz of [-0.72, 0, 0.72]) {
    b.boxBase('bark', 2.75, 0.18, 0.48, 0.1, 0.08, bz);
    pipeX(b, -1.38, 1.44, 0.28, bz, 0.02, 'rubber');
    for (let i = 0; i < 6; i += 1) {
      const px = -1.02 + i * 0.46;
      b.icosahedron(i % 2 === 0 ? 'foliage' : 'foliageLight', 0.15, 0, { x: px, y: 0.4, z: bz });
    }
  }
}

function irrigationReel(b: ModelBuilder): void {
  axle(b, -0.25, 0.78, 0.34, 0.2);
  b.boxBase('deepBlue', 1.45, 0.12, 1.2, -0.25, 0.38, 0);
  b.cylinder('industrialOrange', 0.72, 0.72, 0.06, 16, { x: -0.25, y: 1.22, z: -0.44, rx: HPI });
  b.cylinder('industrialOrange', 0.72, 0.72, 0.06, 16, { x: -0.25, y: 1.22, z: 0.44, rx: HPI });
  b.cylinder('rubber', 0.58, 0.58, 0.82, 16, { x: -0.25, y: 1.22, z: 0, rx: HPI });
  pipeX(b, 0.25, 1.25, 0.14, 0, 0.04, 'rubber');
  b.boxBase('steel', 0.45, 0.08, 0.55, 1.25, 0, 0);
  pipeY(b, 1.25, 0.08, 0.98, 0, 0.035, 'steel');
  b.cylinder('teal', 0.03, 0.045, 0.56, 8, { x: 1.42, y: 1.08, z: 0, rz: -1.1 });
}

function vegetableColdFrame(b: ModelBuilder): void {
  b.boxBase('wood', 3.0, 0.26, 2.0, 0, 0, 0);
  b.boxBase('bark', 2.84, 0.14, 1.84, 0, 0.14, 0);
  for (const bz of [-0.45, 0.45]) {
    for (let i = 0; i < 5; i += 1) {
      b.icosahedron('foliageLight', 0.14, 0, { x: -1.04 + i * 0.52, y: 0.38, z: bz });
    }
  }
  for (let i = 0; i < 5; i += 1) {
    const x = -1.36 + i * 0.68;
    b.cylinder('steel', 0.025, 0.025, 0.85, 6, { x, y: 0.68, z: -0.94, rx: 0.25 });
    b.cylinder('steel', 0.025, 0.025, 0.85, 6, { x, y: 0.68, z: 0.94, rx: -0.25 });
    b.box('steel', 0.03, 0.03, 1.48, { x, y: 1.08, z: 0 });
  }
  b.box('archWhite', 2.9, 0.04, 1.38, { x: 0, y: 1.1, z: -0.28, rx: -0.35 });
  b.box('darkGlass', 2.9, 0.03, 0.96, { x: 0, y: 0.78, z: 0.62, rx: 0.65 });
}

function appleOrchard(b: ModelBuilder): void {
  b.boxBase('foliage', 3.25, 0.06, 2.35, 0, 0, 0);
  b.boxBase('wood', 3.15, 0.04, 0.44, 0, 0.06, 0);
  tree(b, -1.0, -0.58, 1.9, 'medicalRed');
  tree(b, 0.05, -0.58, 2.05, 'medicalRed');
  tree(b, 1.05, -0.58, 1.85, 'medicalRed');
  tree(b, -0.52, 0.58, 1.95, 'medicalRed');
  tree(b, 0.62, 0.58, 1.9, 'medicalRed');
}

function orchardPlatform(b: ModelBuilder): void {
  axle(b, -0.85, 0.68, 0.26, 0.18);
  axle(b, 0.85, 0.68, 0.26, 0.18);
  b.boxBase('deepBlue', 2.2, 0.48, 1.18, 0, 0.32, 0);
  for (const sx of [-0.75, 0.75]) {
    b.box('darkSteel', 0.08, 1.15, 0.08, { x: sx, y: 1.25, z: -0.45, rz: 0.35 });
    b.box('darkSteel', 0.08, 1.15, 0.08, { x: sx, y: 1.25, z: 0.45, rz: -0.35 });
  }
  b.boxBase('safetyYellow', 2.45, 0.1, 1.65, 0, 1.68, 0);
  for (const sz of [-0.78, 0.78]) {
    b.boxBase('safetyYellow', 2.45, 0.05, 0.05, 0, 2.52, sz);
    b.boxBase('safetyYellow', 2.45, 0.04, 0.04, 0, 2.12, sz);
  }
  for (const sx of [-1.18, 0, 1.18]) {
    for (const sz of [-0.78, 0.78]) {
      b.boxBase('safetyYellow', 0.05, 0.86, 0.05, sx, 1.74, sz);
    }
  }
  crate(b, 0.72, 0.46, 0.68, 0, 1.78, 0, 'wood', 'medicalRed');
}

function vineyardTrellis(b: ModelBuilder): void {
  b.boxBase('bark', 3.2, 0.06, 2.1, 0, 0, 0);
  for (const rz of [-0.58, 0.58]) {
    for (let i = 0; i < 4; i += 1) {
      b.cylinder('wood', 0.045, 0.055, 1.72, 8, { x: -1.35 + i * 0.9, y: 0.88, z: rz });
    }
    for (const wy of [0.72, 1.18, 1.58]) {
      pipeX(b, -1.35, 1.35, wy, rz, 0.012, 'steel');
    }
    for (let i = 0; i < 6; i += 1) {
      const vx = -1.12 + i * 0.45;
      b.icosahedron(i % 2 === 0 ? 'foliage' : 'foliageLight', 0.24, 0, { x: vx, y: 1.22, z: rz });
      b.sphere('deepBlue', 0.065, 6, 6, { x: vx + 0.06, y: 0.94, z: rz + 0.14 });
    }
  }
}

function berryHarvester(b: ModelBuilder): void {
  for (const sideZ of [-0.95, 0.95]) {
    b.wheelZ(-0.95, sideZ, 0.36, 0.22);
    b.wheelZ(0.95, sideZ, 0.36, 0.22);
    b.boxBase('medicalRed', 2.4, 1.45, 0.44, 0, 0.46, sideZ);
  }
  b.boxBase('medicalRed', 2.3, 0.48, 2.34, 0, 1.88, 0);
  b.boxBase('darkGlass', 0.85, 0.76, 0.95, 0.65, 2.36, -0.45);
  b.boxBase('archWhite', 0.92, 0.08, 1.02, 0.65, 3.12, -0.45);
  for (let i = 0; i < 4; i += 1) {
    b.cylinder('safetyYellow', 0.03, 0.03, 1.1, 6, { x: -0.3 + i * 0.22, y: 1.15, z: 0 });
  }
  crate(b, 0.56, 0.34, 0.42, -0.6, 2.36, 0.45, 'wood', 'deepBlue');
}

function appleCrates(b: ModelBuilder): void {
  pallet(b, 1.65, 1.35, 0, 0, 0);
  const positions: Array<[number, number, number]> = [
    [-0.42, 0.11, -0.32],
    [0.42, 0.11, -0.32],
    [-0.42, 0.11, 0.32],
    [0.42, 0.11, 0.32],
    [-0.36, 0.57, 0],
    [0.36, 0.57, 0],
  ];
  for (const [cx, cy, cz] of positions) {
    crate(b, 0.72, 0.44, 0.56, cx, cy, cz, 'wood');
    for (const [dx, dz, m] of [
      [-0.18, -0.1, 'medicalRed'],
      [0.02, -0.08, 'medicalRed'],
      [0.18, -0.1, 'foliageLight'],
      [-0.14, 0.1, 'foliageLight'],
      [0.08, 0.1, 'medicalRed'],
      [0.2, 0.08, 'medicalRed'],
    ] as const) {
      b.sphere(m, 0.08, 6, 6, { x: cx + dx, y: cy + 0.34, z: cz + dz });
    }
  }
}

// 20–29 Зернохранилище
function truckScale(b: ModelBuilder): void {
  b.boxBase('archPlinth', 3.55, 0.16, 2.0, 0, 0, 0);
  b.boxBase('darkSteel', 2.6, 0.1, 1.72, 0, 0.16, 0);
  b.box('archLight', 0.48, 0.1, 1.72, { x: -1.52, y: 0.12, z: 0, rz: 0.28 });
  b.box('archLight', 0.48, 0.1, 1.72, { x: 1.52, y: 0.12, z: 0, rz: -0.28 });
  for (const sz of [-0.9, 0.9]) {
    b.boxBase('safetyYellow', 2.55, 0.14, 0.09, 0, 0.24, sz);
  }
  b.cylinder('darkSteel', 0.045, 0.045, 1.48, 8, { x: 0.9, y: 0.74, z: 1.12 });
  hmi(b, 0.9, 1.52, 1.12, 0, 1.15);
}

function grainSampler(b: ModelBuilder): void {
  b.boxBase('archPlinth', 0.95, 0.22, 0.95, -0.95, 0, 0);
  b.cylinder('deepBlue', 0.16, 0.2, 2.55, 12, { x: -0.95, y: 1.48, z: 0 });
  b.boxBase('safetyYellow', 2.1, 0.16, 0.18, 0.05, 2.66, 0);
  b.boxBase('darkSteel', 0.34, 0.24, 0.28, 0.92, 2.54, 0);
  b.cylinder('steel', 0.04, 0.028, 1.95, 8, { x: 0.92, y: 1.56, z: 0 });
  hmi(b, -0.62, 1.28, 0.22, 0.3, 0.8);
}

function truckDumper(b: ModelBuilder): void {
  b.boxBase('archPlinth', 3.4, 0.24, 2.2, 0, 0, 0);
  b.boxBase('darkSteel', 0.72, 0.06, 1.75, 1.18, 0.24, 0);
  b.box('steel', 2.35, 0.14, 1.76, { x: -0.25, y: 0.66, z: 0, rz: -0.34 });
  for (const sz of [-0.72, 0.72]) {
    b.cylinder('safetyYellow', 0.065, 0.075, 1.15, 8, { x: -0.82, y: 0.68, z: sz, rz: 0.25 });
  }
  b.boxBase('medicalRed', 0.12, 0.44, 1.76, 0.82, 0.24, 0);
  hmi(b, -1.42, 1.15, 0.95, 0, 0.85);
}

function bucketElevator(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.1, 0.48, 0.92, 0, 0, 0);
  hopper(b, 'deepBlue', 0.46, 0.22, 0.42, -0.58, 0.22, 0);
  b.boxBase('steel', 0.32, 3.1, 0.34, -0.22, 0.48, 0);
  b.boxBase('steel', 0.32, 3.1, 0.34, 0.22, 0.48, 0);
  b.boxBase('deepBlue', 0.96, 0.46, 0.68, 0, 3.52, 0);
  motor(b, -0.56, 3.68, 0, 'safetyYellow', 0.9);
  b.cylinder('steel', 0.09, 0.09, 1.15, 10, { x: 0.76, y: 3.1, z: 0, rz: -0.78 });
}

function grainDryer(b: ModelBuilder): void {
  b.boxBase('archPlinth', 1.65, 0.22, 1.55, -0.15, 0, 0);
  b.boxBase('steel', 1.38, 3.05, 1.32, -0.15, 0.22, 0);
  for (let i = 0; i < 6; i += 1) {
    b.boxBase('darkSteel', 1.44, 0.07, 1.38, -0.15, 0.56 + i * 0.44, 0);
  }
  b.cone('steel', 0.92, 0.62, 4, { x: -0.15, y: 3.58, z: 0, ry: Math.PI * 0.25 });
  b.boxBase('industrialOrange', 0.76, 1.25, 0.86, 0.95, 0.22, 0);
  b.cylinder('deepBlue', 0.34, 0.34, 0.38, 12, { x: 0.95, y: 1.74, z: 0, rx: HPI });
}

function grainCleaner(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.9, 0.62, 1.3, -0.1, 0, 0);
  b.boxBase('deepBlue', 1.72, 0.95, 1.18, -0.1, 0.62, 0);
  hopper(b, 'steel', 0.56, 0.24, 0.52, -0.1, 1.56, 0);
  b.cylinder('safetyYellow', 0.3, 0.3, 0.88, 12, { x: 1.05, y: 1.62, z: 0 });
  b.cone('safetyYellow', 0.3, 0.55, 12, { x: 1.05, y: 0.9, z: 0, rx: Math.PI });
  pipeX(b, 0.58, 1.02, 1.88, 0, 0.09, 'steel');
  b.box('steel', 0.52, 0.08, 0.36, { x: -1.06, y: 0.62, z: -0.28, rz: 0.42 });
  b.box('steel', 0.52, 0.08, 0.36, { x: -1.06, y: 0.62, z: 0.28, rz: 0.42 });
}

function siloGallery(b: ModelBuilder): void {
  for (const sx of [-1.25, 1.25]) {
    for (const sz of [-0.45, 0.45]) {
      b.boxBase('darkSteel', 0.12, 2.35, 0.12, sx, 0, sz);
    }
    b.boxBase('darkSteel', 0.1, 0.1, 0.96, sx, 1.15, 0);
  }
  b.boxBase('archLight', 3.45, 1.08, 1.16, 0, 2.35, 0);
  b.boxBase('deepBlue', 3.55, 0.12, 1.28, 0, 3.42, 0);
  for (let i = 0; i < 4; i += 1) {
    b.box('darkGlass', 0.55, 0.42, 0.04, { x: -1.14 + i * 0.76, y: 2.94, z: 0.58 });
  }
  for (const px of [-0.65, 0.65]) {
    b.cylinder('steel', 0.12, 0.12, 1.05, 10, { x: px, y: 1.88, z: 0, rz: 0.28 });
  }
}

function aerationFloor(b: ModelBuilder): void {
  b.boxBase('archPlinth', 2.8, 0.12, 2.1, -0.2, 0, 0);
  for (let i = 0; i < 6; i += 1) {
    b.boxBase('darkSteel', 2.6, 0.24, 0.08, -0.2, 0.12, -0.82 + i * 0.33);
  }
  b.boxBase('steel', 2.66, 0.06, 1.96, -0.2, 0.36, 0);
  for (let i = 0; i < 8; i += 1) {
    b.boxBase('archTrim', 0.04, 0.02, 1.88, -1.36 + i * 0.33, 0.42, 0);
  }
  b.cylinder('deepBlue', 0.34, 0.34, 0.32, 12, { x: 1.38, y: 0.44, z: 0, rx: HPI });
  b.boxBase('steel', 0.32, 0.24, 0.34, 1.15, 0.18, 0);
}

function grainAuger(b: ModelBuilder): void {
  axle(b, -0.15, 0.62, 0.28, 0.16);
  b.box('darkSteel', 0.07, 1.35, 0.07, { x: -0.05, y: 0.88, z: -0.45, rz: -0.24 });
  b.box('darkSteel', 0.07, 1.35, 0.07, { x: -0.05, y: 0.88, z: 0.45, rz: -0.24 });
  auger(b, 3.15, 0.11, 0.52, 'steel', 0.05, 0.28);
}

function grainBigBag(b: ModelBuilder): void {
  pallet(b, 2.1, 1.25, 0, 0, 0);
  for (const [bx, open] of [
    [-0.52, false],
    [0.52, true],
  ] as const) {
    b.boxBase('archWhite', 0.86, 1.08, 0.86, bx, 0.11, 0);
    for (const dx of [-0.36, 0.36]) {
      for (const dz of [-0.36, 0.36]) {
        b.boxBase('deepBlue', 0.05, 0.24, 0.05, bx + dx, 1.18, dz);
      }
    }
    if (open) {
      b.cone('safetyYellow', 0.38, 0.26, 10, { x: bx, y: 1.31, z: 0 });
    } else {
      b.cylinder('archLight', 0.18, 0.22, 0.18, 8, { x: bx, y: 1.26, z: 0 });
    }
  }
}

// 30–39 Корма и сенаж
function silageTrench(b: ModelBuilder): void {
  b.boxBase('archPlinth', 3.2, 0.1, 2.4, 0, 0, 0);
  for (const sz of [-1.08, 1.08]) {
    b.boxBase('archLight', 3.1, 1.25, 0.22, 0, 0.1, sz);
  }
  b.boxBase('archLight', 0.22, 1.25, 2.38, -1.44, 0.1, 0);
  b.boxBase('cardboardDark', 2.7, 0.96, 1.94, 0.08, 0.1, 0);
  b.box('rubber', 2.45, 0.12, 1.98, { x: -0.02, y: 1.1, z: 0 });
  for (const tx of [-0.85, 0, 0.85]) {
    for (const tz of [-0.52, 0.52]) {
      b.cylinder('rubber', 0.2, 0.2, 0.12, 10, { x: tx, y: 1.22, z: tz });
    }
  }
}

function strawStack(b: ModelBuilder): void {
  pallet(b, 3.0, 2.0, 0, 0, 0);
  b.boxBase('safetyYellow', 2.75, 1.22, 1.76, 0, 0.11, 0);
  b.cylinder('safetyYellow', 0.88, 0.88, 2.75, 12, { x: 0, y: 1.33, z: 0, rz: HPI });
  for (const rx of [-0.95, 0, 0.95]) {
    b.box('cardboardDark', 0.05, 1.26, 1.8, { x: rx, y: 0.74, z: 0 });
  }
}

function hayBale(b: ModelBuilder): void {
  for (const bx of [-0.58, 0.58]) {
    b.cylinder('safetyYellow', 0.54, 0.54, 1.26, 14, { x: bx, y: 0.54, z: 0, rx: HPI });
    b.cylinder('cardboardDark', 0.55, 0.55, 0.06, 14, { x: bx, y: 0.54, z: -0.35, rx: HPI });
    b.cylinder('cardboardDark', 0.55, 0.55, 0.06, 14, { x: bx, y: 0.54, z: 0.35, rx: HPI });
  }
  b.cylinder('cardboard', 0.52, 0.52, 1.26, 14, { x: 0, y: 1.44, z: 0, rx: HPI });
}

function strawShredder(b: ModelBuilder): void {
  hitch(b, -1.45, 0.48, 'darkSteel');
  axle(b, 0.15, 0.82, 0.34, 0.2);
  b.boxBase('medicalRed', 1.85, 1.05, 1.38, 0.25, 0.44, 0);
  b.cylinder('safetyYellow', 0.44, 0.44, 1.1, 12, { x: 0.48, y: 1.25, z: 0, rx: HPI });
  b.box('safetyYellow', 0.34, 0.96, 0.34, { x: -0.78, y: 1.56, z: 0, rz: 0.25 });
  b.box('safetyYellow', 0.48, 0.26, 0.34, { x: -1.04, y: 2.02, z: 0, rz: -0.32 });
}

function feedMixer(b: ModelBuilder): void {
  hitch(b, -1.4, 0.48, 'darkSteel');
  axle(b, 0.15, 0.84, 0.36, 0.22);
  hopper(b, 'foliage', 0.98, 0.68, 1.22, 0.05, 0.48, 0, 12);
  b.cone('steel', 0.42, 0.95, 8, { x: 0.05, y: 1.1, z: 0 });
  b.box('darkSteel', 0.56, 0.08, 0.48, { x: 0.1, y: 0.72, z: 0.92, rx: 0.35 });
}

function feedPelletizer(b: ModelBuilder): void {
  b.boxBase('darkSteel', 1.85, 0.46, 1.15, 0, 0, 0);
  b.cylinder('deepBlue', 0.42, 0.46, 0.92, 12, { x: -0.35, y: 0.92, z: 0 });
  b.cylinder('steel', 0.18, 0.18, 1.05, 10, { x: 0.08, y: 1.66, z: 0, rz: HPI });
  pipeY(b, -0.29, 1.33, 1.63, 0, 0.14, 'steel');
  b.boxBase('darkSteel', 0.36, 0.21, 0.23, 0.51, 0.46, 0);
  pipeX(b, 0.02, 0.4, 0.76, 0, 0.05, 'steel');
  hopper(b, 'steel', 0.44, 0.2, 0.48, 0.52, 1.78, 0);
  motor(b, 0.48, 0.76, 0, 'safetyYellow', 1.1);
  b.box('steel', 0.44, 0.06, 0.32, { x: -0.82, y: 0.52, z: 0, rz: 0.45 });
}

function feedDispenser(b: ModelBuilder): void {
  hitch(b, -1.45, 0.46, 'darkSteel');
  axle(b, -0.3, 0.78, 0.34, 0.2);
  axle(b, 0.85, 0.78, 0.34, 0.2);
  b.boxBase('industrialOrange', 2.1, 1.18, 1.38, 0.25, 0.46, 0);
  b.boxBase('darkSteel', 0.58, 0.22, 1.95, -0.96, 0.48, 0.12);
  b.boxBase('rubber', 0.42, 0.05, 1.82, -0.96, 0.7, 0.12);
}

function hayBarn(b: ModelBuilder): void {
  b.boxBase('archPlinth', 3.3, 0.1, 2.3, 0, 0, 0);
  for (const sx of [-1.48, 0, 1.48]) {
    for (const sz of [-0.98, 0.98]) {
      b.boxBase('wood', 0.12, 2.35, 0.12, sx, 0.1, sz);
    }
  }
  b.box('medicalRed', 3.5, 0.09, 1.42, { x: 0, y: 2.78, z: -0.58, rx: -0.42 });
  b.box('medicalRed', 3.5, 0.09, 1.42, { x: 0, y: 2.78, z: 0.58, rx: 0.42 });
  for (const bx of [-0.75, 0.05, 0.85]) {
    b.boxBase('safetyYellow', 0.72, 0.62, 1.32, bx, 0.1, 0);
    b.boxBase('cardboard', 0.68, 0.56, 1.24, bx, 0.72, 0);
  }
}

function feedTable(b: ModelBuilder): void {
  b.boxBase('archPlinth', 3.3, 0.12, 1.9, 0, 0, 0);
  b.boxBase('archLight', 3.1, 0.28, 0.14, 0, 0.12, -0.25);
  b.boxBase('safetyYellow', 2.95, 0.24, 0.72, 0, 0.12, 0.34);
  for (let i = 0; i < 6; i += 1) {
    const x = -1.4 + i * 0.56;
    b.cylinder('steel', 0.032, 0.032, 1.15, 8, { x, y: 0.72, z: -0.25 });
    if (i < 5) {
      b.cylinder('steel', 0.022, 0.022, 0.82, 6, { x: x + 0.22, y: 0.8, z: -0.25, rz: 0.28 });
    }
  }
  pipeX(b, -1.45, 1.45, 1.26, -0.25, 0.032, 'steel');
  pipeX(b, -1.45, 1.45, 0.42, -0.25, 0.028, 'steel');
}

function herdDrinker(b: ModelBuilder): void {
  for (const sx of [-1.05, 0, 1.05]) {
    b.boxBase('darkSteel', 0.1, 0.44, 0.62, sx, 0, 0);
  }
  b.boxBase('steel', 2.6, 0.36, 0.72, 0, 0.44, 0);
  b.boxBase('tealLight', 2.2, 0.06, 0.56, -0.12, 0.72, 0);
  b.boxBase('steel', 0.32, 0.46, 0.68, 1.14, 0.46, 0);
  pipeX(b, -1.32, 1.32, 0.96, 0, 0.025, 'steel');
  pipeY(b, -1.28, 0.76, 0.96, 0, 0.025, 'steel');
  pipeY(b, 1.28, 0.76, 0.96, 0, 0.025, 'steel');
}

export const AGRO_FIELD_BUILDERS: ReadonlyArray<AgroPartBuilder> = [
  plow,
  discHarrow,
  seeder,
  cultivator,
  fieldSprayer,
  fertilizerSpreader,
  roundBaler,
  hayMower,
  hayTedder,
  baleTrailer,
  potatoPlanter,
  potatoHarvester,
  dripIrrigationBed,
  irrigationReel,
  vegetableColdFrame,
  appleOrchard,
  orchardPlatform,
  vineyardTrellis,
  berryHarvester,
  appleCrates,
  truckScale,
  grainSampler,
  truckDumper,
  bucketElevator,
  grainDryer,
  grainCleaner,
  siloGallery,
  aerationFloor,
  grainAuger,
  grainBigBag,
  silageTrench,
  strawStack,
  hayBale,
  strawShredder,
  feedMixer,
  feedPelletizer,
  feedDispenser,
  hayBarn,
  feedTable,
  herdDrinker,
];
