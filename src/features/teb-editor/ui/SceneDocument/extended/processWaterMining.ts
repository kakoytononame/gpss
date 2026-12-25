import type { ModelBuilder } from '../objectsBuilder';
import {
  basin,
  beamFrame,
  cabinet,
  chassis,
  conveyor,
  drumX,
  flange,
  handwheel,
  hollowCyl,
  hopper,
  ladder,
  motor,
  pipe,
  pumpVolute,
  railing,
  roundBasin,
  skid,
  torus,
  vesselY,
} from './processHelpers';

export function buildWaterMiningModel(b: ModelBuilder, index: number): void {
  switch (index) {
    case 80: {
      // Водозаборная решётка
      basin(b, 'archPlinth', 'teal', 0, 0, 0, 2.8, 0.72, 1.55, 0.14);
      for (let i = -4; i <= 4; i++) {
        b.box('steel', 0.05, 1.75, 0.05, { x: 0.15, y: 1.05, z: i * 0.14, rz: 0.35 });
      }
      b.boxBase('deepBlue', 0.55, 0.45, 1.48, 0.55, 1.72, 0);
      b.boxBase('safetyYellow', 0.52, 0.55, 1.1, 1.05, 0.72, 0);
      break;
    }
    case 81: {
      // Песколовка
      basin(b, 'archPlinth', 'teal', 0, 0, 0, 3.2, 0.95, 1.65, 0.14);
      b.boxBase('safetyYellow', 0.58, 0.14, 1.85, -0.35, 0.95, 0);
      railing(b, 'safetyYellow', -0.35, 1.09, 0, 0.54, 1.78, 0.32);
      pipe(b, 'deepBlue', -1.45, 1.08, -0.68, 1.45, 1.08, -0.68, 0.055);
      hopper(b, 'darkSteel', -1.25, 0.12, 0.45, 0.36, 0.14, 0.65, 0.25, 4);
      break;
    }
    case 82: {
      // Аэратор
      roundBasin(b, 'archPlinth', 'teal', 0, 0, 0, 1.25, 0.85, 0.14);
      b.boxBase('steel', 2.65, 0.1, 0.42, 0, 0.85, 0);
      railing(b, 'safetyYellow', 0, 0.95, 0, 2.55, 0.38, 0.3);
      motor(b, 'deepBlue', 0, 1.25, 0, 0.22, 0.48, 'x');
      b.cylinder('steel', 0.06, 0.06, 0.78, 8, { x: 0, y: 0.86, z: 0 });
      torus(b, 'tealLight', 0.46, 0.08, Math.PI * 2, { x: 0, y: 0.72, z: 0, rx: Math.PI * 0.5 });
      break;
    }
    case 83: {
      // Флотатор (DAF)
      skid(b, 3.15, 1.65, 0.14);
      basin(b, 'deepBlue', 'tealLight', -0.15, 0.14, 0, 2.25, 1.25, 1.35, 0.1);
      for (let i = -3; i <= 3; i++) b.box('safetyYellow', 0.08, 0.16, 1.15, { x: -0.15 + i * 0.3, y: 1.44, z: 0 });
      vesselY(b, 'archWhite', 'deepBlue', 1.25, 0.14, -0.35, 0.85, 0.24, 0.18);
      pumpVolute(b, 'teal', 'steel', 1.22, 0.38, 0.35, 0.18);
      break;
    }
    case 84: {
      // Скорый фильтр
      basin(b, 'archPlinth', 'wood', 0, 0, 0, 2.45, 1.35, 1.85, 0.14);
      b.boxBase('teal', 2.15, 0.22, 1.55, 0, 1.02, 0);
      for (const sz of [-0.42, 0.42]) b.boxBase('steel', 2.15, 0.16, 0.22, 0, 1.18, sz);
      pipe(b, 'deepBlue', -1.45, 0.52, 0.52, 1.45, 0.52, 0.52, 0.08);
      handwheel(b, 'medicalRed', 1.32, 0.78, 0.52, 0.12, 'y');
      break;
    }
    case 85: {
      // Мембранная стойка
      skid(b, 2.75, 1.45, 0.14);
      beamFrame(b, 'darkSteel', 0, 0.14, 0, 2.45, 2.05, 1.1, 0.08);
      for (let row = 0; row < 3; row++) {
        for (const sz of [-0.28, 0.28]) {
          b.cylinder('archWhite', 0.16, 0.16, 2.15, 14, { x: 0, y: 0.55 + row * 0.62, z: sz, rz: Math.PI * 0.5 });
          for (const sx of [-1.05, 1.05]) flange(b, 'deepBlue', sx, 0.55 + row * 0.62, sz, 0.19, 0.05, 'x');
        }
      }
      pipe(b, 'teal', -1.15, 0.35, 0, -1.15, 2.05, 0, 0.07);
      pipe(b, 'deepBlue', 1.15, 0.35, 0, 1.15, 2.05, 0, 0.07);
      break;
    }
    case 86: {
      // Блок обратного осмоса
      skid(b, 3.15, 1.65, 0.14);
      for (let i = 0; i < 3; i++) {
        b.cylinder('archWhite', 0.17, 0.17, 2.05, 14, { x: -0.35, y: 0.72 + i * 0.45, z: -0.25, rz: Math.PI * 0.5 });
      }
      b.cylinder('deepBlue', 0.18, 0.18, 0.95, 12, { x: -1.15, y: 0.62, z: 0.42 });
      pumpVolute(b, 'steel', 'teal', 0.05, 0.44, 0.42, 0.2);
      cabinet(b, 'archWhite', 'teal', 1.08, 0.14, 0.05, 0.65, 1.65, 0.62, true);
      break;
    }
    case 87: {
      // УФ-обеззараживатель
      skid(b, 2.75, 1.45, 0.14);
      b.cylinder('steel', 0.36, 0.36, 1.75, 16, { x: -0.25, y: 0.95, z: 0, rz: Math.PI * 0.5 });
      for (const sx of [-0.75, 0.25]) b.boxBase('darkSteel', 0.12, 0.68, 0.68, sx, 0.14, 0);
      pipe(b, 'steel', -0.82, 1.3, 0, -0.82, 1.72, 0, 0.12);
      pipe(b, 'steel', 0.32, 1.3, 0, 0.32, 1.72, 0, 0.12);
      for (const sy of [-0.12, 0.12]) {
        for (const sz of [-0.12, 0.12]) {
          b.cylinder('tealLight', 0.04, 0.04, 0.28, 8, { x: -1.24, y: 0.95 + sy, z: sz, rz: Math.PI * 0.5 });
        }
      }
      cabinet(b, 'archWhite', 'deepBlue', 1.02, 0.14, 0, 0.55, 1.42, 0.58, true);
      break;
    }
    case 88: {
      // Резервуар чистой воды
      b.cylinder('archPlinth', 1.32, 1.38, 0.18, 20, { x: 0, y: 0.09, z: 0 });
      b.cylinder('archWhite', 1.24, 1.24, 1.75, 20, { x: 0, y: 1.05, z: 0 });
      b.cone('deepBlue', 1.28, 0.45, 20, { x: 0, y: 2.15, z: 0 });
      for (const sx of [-0.45, 0.45]) b.cylinder('steel', 0.08, 0.08, 0.28, 8, { x: sx, y: 2.38, z: 0 });
      ladder(b, 'darkSteel', 0, 0.18, 1.95, 1.28, 0.22, 'z');
      pipe(b, 'teal', 1.24, 0.48, 0, 1.58, 0.48, 0, 0.09);
      break;
    }
    case 89: {
      for (const x of [-0.68, 0.68]) {
        b.boxBase('darkSteel', 0.12, 0.52, 0.17, x, 0.076, 0);
        pipe(b, 'steel', x, 0.65, 0, x, 0.96, 0, 0.033);
      }
      // Водомерный узел
      skid(b, 2.55, 1.35, 0.14);
      pipe(b, 'teal', -1.15, 0.65, 0, 1.15, 0.65, 0, 0.09);
      for (const sx of [-1.15, 1.15]) flange(b, 'steel', sx, 0.65, 0, 0.18, 0.06, 'x');
      b.cylinder('deepBlue', 0.22, 0.22, 0.42, 14, { x: 0, y: 0.65, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('archWhite', 0.2, 0.2, 0.14, 14, { x: 0, y: 0.94, z: 0 });
      for (const sx of [-0.68, 0.68]) handwheel(b, 'medicalRed', sx, 0.96, 0, 0.13, 'y');
      pipe(b, 'steel', -0.82, 0.65, 0.44, 0.82, 0.65, 0.44, 0.045);
      pipe(b, 'steel', -0.82, 0.65, 0, -0.82, 0.65, 0.44, 0.045);
      pipe(b, 'steel', 0.82, 0.65, 0, 0.82, 0.65, 0.44, 0.045);
      break;
    }
    case 90: {
      // Канализационная станция (КНС)
      b.cylinder('archPlinth', 1.12, 1.18, 0.95, 18, { x: -0.25, y: 0.48, z: 0 });
      b.cylinder('darkSteel', 0.48, 0.48, 0.12, 14, { x: -0.25, y: 1.0, z: 0 });
      pipe(b, 'safetyYellow', -0.25, 0.95, -0.68, -0.25, 2.45, -0.68, 0.06);
      pipe(b, 'safetyYellow', -0.25, 2.45, -0.68, -0.25, 2.45, 0.12, 0.06);
      pipe(b, 'teal', -0.25, 0.95, 0.45, 0.45, 0.95, 0.45, 0.09);
      cabinet(b, 'archWhite', 'safetyYellow', 1.02, 0, 0, 0.62, 1.55, 0.55, true);
      break;
    }
    case 91: {
      // Первичный отстойник
      roundBasin(b, 'archPlinth', 'bark', 0, 0, 0, 1.32, 0.78, 0.14);
      b.cylinder('archLight', 0.24, 0.24, 1.15, 12, { x: 0, y: 0.58, z: 0 });
      b.boxBase('safetyYellow', 1.45, 0.12, 0.36, 0.62, 0.82, 0);
      railing(b, 'safetyYellow', 0.62, 0.94, 0, 1.4, 0.32, 0.28);
      motor(b, 'deepBlue', 0, 1.24, 0, 0.16, 0.34, 'x');
      break;
    }
    case 92: {
      // Аэротенк
      basin(b, 'archPlinth', 'teal', 0, 0, 0, 3.25, 1.05, 1.95, 0.14);
      b.boxBase('archPlinth', 2.45, 0.95, 0.14, -0.15, 0.14, 0);
      for (let i = -5; i <= 5; i++) {
        for (const sz of [-0.48, 0.48]) {
          b.sphere('tealLight', 0.09, 6, 5, { x: i * 0.24, y: 0.88, z: sz });
        }
      }
      pipe(b, 'deepBlue', -1.55, 1.18, -0.92, 1.55, 1.18, -0.92, 0.075);
      for (const sx of [-0.9, 0, 0.9]) handwheel(b, 'safetyYellow', sx, 1.34, -0.92, 0.08, 'y');
      break;
    }
    case 93: {
      // Вторичный отстойник
      roundBasin(b, 'archPlinth', 'tealLight', 0, 0, 0, 1.32, 0.82, 0.14);
      hollowCyl(b, 'steel', 1.16, 1.16, 1.04, 1.04, 0.18, 20, { x: 0, y: 0.78, z: 0 });
      b.boxBase('steel', 2.68, 0.12, 0.38, 0, 0.86, 0);
      railing(b, 'deepBlue', 0, 0.98, 0, 2.6, 0.34, 0.28);
      b.cylinder('deepBlue', 0.22, 0.22, 0.42, 12, { x: 0, y: 1.18, z: 0 });
      break;
    }
    case 94: {
      b.boxBase('darkSteel', 0.63, 0.32, 0.41, -0.95, 0.075, 0);
      b.boxBase('darkSteel', 0.19, 0.39, 0.29, 0.91, 0.075, 0);
      pipe(b, 'steel', -0.61, 0.58, 0, 0.36, 0.58, 0, 0.09);
      // Иловый насос (шнековый/эксцентриковый)
      skid(b, 2.95, 1.35, 0.14);
      motor(b, 'deepBlue', -0.95, 0.58, 0, 0.28, 0.85, 'x');
      hopper(b, 'teal', -0.05, 0.42, 0, 0.42, 0.18, 0.65, 0, 4);
      b.cylinder('industrialOrange', 0.18, 0.18, 1.15, 14, { x: 0.78, y: 0.58, z: 0, rz: Math.PI * 0.5 });
      flange(b, 'steel', 1.36, 0.58, 0, 0.26, 0.06, 'x');
      break;
    }
    case 95: {
      // Метантенк
      b.cylinder('archPlinth', 1.15, 1.24, 0.22, 18, { x: 0, y: 0.11, z: 0 });
      b.cylinder('archLight', 1.12, 0.78, 0.75, 18, { x: 0, y: 0.58, z: 0 });
      b.cylinder('archWhite', 1.12, 1.12, 1.25, 18, { x: 0, y: 1.58, z: 0 });
      b.cylinder('teal', 0.35, 1.12, 0.85, 18, { x: 0, y: 2.62, z: 0 });
      b.cylinder('safetyYellow', 0.38, 0.38, 0.42, 14, { x: 0, y: 3.24, z: 0 });
      ladder(b, 'darkSteel', 0, 0.22, 2.95, 1.18, 0.22, 'z');
      break;
    }
    case 96: {
      // Ленточный фильтр-пресс
      skid(b, 3.1, 1.55, 0.14);
      beamFrame(b, 'deepBlue', 0, 0.14, 0, 2.8, 1.65, 1.25, 0.1);
      const rolls: Array<[number, number, number]> = [
        [-0.95, 1.38, 0.16],
        [-0.35, 1.15, 0.24],
        [0.25, 0.88, 0.2],
        [0.78, 1.12, 0.18],
        [1.18, 0.72, 0.15],
      ];
      for (const [rx, ry, r] of rolls) {
        b.cylinder('steel', r, r, 1.08, 14, { x: rx, y: ry, z: 0, rx: Math.PI * 0.5 });
      }
      b.box('rubber', 2.25, 0.05, 0.98, { x: 0.05, y: 1.02, z: 0, rz: -0.18 });
      b.boxBase('bark', 0.45, 0.35, 0.95, 1.38, 0.14, 0);
      break;
    }
    case 97: {
      // Декантер (горизонтальная центрифуга)
      skid(b, 3.15, 1.45, 0.16);
      b.cylinder('steel', 0.42, 0.42, 1.45, 16, { x: -0.1, y: 0.88, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('steel', 0.22, 0.42, 0.65, 16, { x: 0.92, y: 0.88, z: 0, rz: Math.PI * 0.5 });
      motor(b, 'deepBlue', -1.12, 0.72, 0, 0.26, 0.62, 'x');
      b.boxBase('safetyYellow', 0.32, 0.52, 0.62, -0.78, 0.16, 0);
      b.boxBase('darkSteel', 0.34, 0.52, 0.62, 1.24, 0.16, 0);
      break;
    }
    case 98: {
      pipe(b, 'steel', -1.57, 0.58, 0, -1.57, 0.82, 0, 0.09);
      // Иловая карта
      basin(b, 'archPlinth', 'bark', 0, 0, 0, 3.25, 0.62, 2.25, 0.16);
      for (let i = -3; i <= 3; i++) b.box('cardboardDark', 0.08, 0.06, 1.82, { x: i * 0.38, y: 0.58, z: 0 });
      pipe(b, 'steel', -1.7, 0.82, 0, -1.2, 0.82, 0, 0.09);
      b.boxBase('darkSteel', 0.45, 0.42, 0.45, 1.45, 0.14, 0);
      break;
    }
    case 99: {
      // Выпускной канал
      b.boxBase('archPlinth', 3.1, 0.18, 2.1, 0, 0, 0);
      for (const sz of [-0.72, 0.72]) {
        b.boxBase('archLight', 2.85, 0.85, 0.24, 0, 0.18, sz);
      }
      b.boxBase('tealLight', 2.85, 0.34, 1.2, 0, 0.18, 0);
      b.boxBase('archPlinth', 0.32, 1.15, 1.68, -1.25, 0.18, 0);
      b.cylinder('darkSteel', 0.42, 0.42, 0.45, 14, { x: -1.15, y: 0.65, z: 0, rz: Math.PI * 0.5 });
      b.boxBase('safetyYellow', 0.08, 0.45, 1.2, 0.35, 0.18, 0);
      break;
    }
    case 100: {
      // Проходческий комбайн
      for (const sz of [-0.58, 0.58]) b.boxBase('rubber', 2.15, 0.42, 0.34, -0.25, 0, sz);
      b.boxBase('safetyYellow', 1.95, 0.68, 1.12, -0.25, 0.42, 0);
      b.box('darkSteel', 0.95, 0.16, 1.48, { x: 0.95, y: 0.25, z: 0, rz: -0.2 });
      pipe(b, 'industrialOrange', 0.25, 0.88, 0, 1.38, 1.35, 0, 0.14);
      b.cone('steel', 0.34, 0.52, 12, { x: 1.56, y: 1.42, z: 0, rz: -1.15 });
      conveyor(b, 'darkSteel', 'rubber', -1.15, 0.98, 0, 1.15, 0.46, -0.28, false);
      break;
    }
    case 101: {
      // Шахтный копёр
      b.boxBase('archPlinth', 2.55, 0.18, 2.05, 0, 0, 0);
      for (const sz of [-0.58, 0.58]) {
        pipe(b, 'darkSteel', -0.85, 0.18, sz, -0.28, 3.25, sz * 0.72, 0.07);
        pipe(b, 'darkSteel', 0.85, 0.18, sz, 0.28, 3.25, sz * 0.72, 0.07);
        pipe(b, 'steel', -0.28, 0.18, sz * 0.72, -0.28, 3.25, sz * 0.72, 0.055);
      }
      b.boxBase('safetyYellow', 1.15, 0.16, 1.05, 0, 3.18, 0);
      for (const sz of [-0.24, 0.24]) {
        b.cylinder('industrialOrange', 0.4, 0.4, 0.12, 16, { x: 0, y: 3.48, z: sz, rx: Math.PI * 0.5 });
      }
      break;
    }
    case 102: {
      // Клеть шахты
      b.boxBase('archPlinth', 1.65, 0.12, 1.45, 0, 0, 0);
      beamFrame(b, 'safetyYellow', 0, 0.12, 0, 1.28, 2.55, 1.05, 0.08);
      b.boxBase('darkSteel', 1.28, 0.1, 1.05, 0, 1.35, 0);
      for (let i = -2; i <= 2; i++) {
        b.boxBase('steel', 0.03, 2.45, 0.03, i * 0.24, 0.18, -0.5);
      }
      b.cone('darkSteel', 0.42, 0.48, 4, { x: 0, y: 2.9, z: 0, ry: Math.PI * 0.25 });
      b.cylinder('steel', 0.05, 0.05, 0.45, 8, { x: 0, y: 3.32, z: 0 });
      break;
    }
    case 103: {
      // Вагонетка рудника
      for (const sz of [-0.42, 0.42]) b.boxBase('darkSteel', 2.2, 0.07, 0.08, 0, 0, sz);
      chassis(b, 0, 0, 1.65, 0.86, 0.22, 2);
      b.cylinder('industrialOrange', 0.56, 0.42, 1.42, 10, { x: 0, y: 0.92, z: 0, rz: Math.PI * 0.5 });
      b.boxBase('industrialOrange', 1.42, 0.42, 1.05, 0, 0.92, 0);
      b.icosahedron('darkSteel', 0.38, 0, { x: -0.25, y: 1.38, z: 0 });
      b.icosahedron('bark', 0.34, 0, { x: 0.25, y: 1.36, z: 0.05 });
      break;
    }
    case 104: {
      // Буровая каретка
      chassis(b, -0.45, 0, 1.85, 1.22, 0.28, 2);
      b.boxBase('safetyYellow', 1.55, 0.62, 1.05, -0.52, 0.48, 0);
      beamFrame(b, 'darkSteel', -0.25, 1.08, 0, 0.72, 0.68, 0.88, 0.05);
      pipe(b, 'industrialOrange', 0.25, 0.85, 0, 0.95, 1.22, 0, 0.09);
      b.box('steel', 1.65, 0.18, 0.22, { x: 0.92, y: 1.28, z: 0, rz: 0.08 });
      pipe(b, 'darkSteel', 1.15, 1.3, 0, 1.78, 1.35, 0, 0.035);
      break;
    }
    case 105: {
      // Шахтный электровоз
      for (const sz of [-0.48, 0.48]) b.boxBase('darkSteel', 3.1, 0.07, 0.08, 0, 0, sz);
      chassis(b, 0, 0, 2.65, 0.98, 0.24, 2);
      b.boxBase('safetyYellow', 1.45, 0.68, 1.08, 0, 0.52, 0);
      for (const sx of [-1.05, 1.05]) {
        b.boxBase('deepBlue', 0.62, 0.88, 1.04, sx, 0.52, 0);
        b.box('darkGlass', 0.06, 0.34, 0.78, { x: sx * 1.3, y: 1.12, z: 0 });
        b.cylinder('headlight', 0.1, 0.1, 0.08, 10, { x: sx * 1.32, y: 0.78, z: 0, rz: Math.PI * 0.5 });
      }
      break;
    }
    case 106: {
      // Крепь выработки
      b.boxBase('archPlinth', 2.85, 0.12, 2.25, 0, 0, 0);
      for (const sz of [-0.45, 0.45]) b.boxBase('darkSteel', 2.65, 0.07, 0.08, 0, 0.12, sz);
      for (let i = -1; i <= 1; i++) {
        const sx = i * 0.95;
        b.boxBase('steel', 0.12, 1.15, 0.12, sx, 0.12, -0.92);
        b.boxBase('steel', 0.12, 1.15, 0.12, sx, 0.12, 0.92);
        torus(b, 'steel', 0.92, 0.08, Math.PI, { x: sx, y: 1.25, z: 0, ry: Math.PI * 0.5 }, 8, 14);
      }
      for (const a of [0.4, 1.1, 2.0, 2.7]) {
        pipe(b, 'wood', -1.25, 1.25 + Math.sin(a) * 0.98, Math.cos(a) * 0.98, 1.25, 1.25 + Math.sin(a) * 0.98, Math.cos(a) * 0.98, 0.045);
      }
      break;
    }
    case 107: {
      for (const x of [-1.17, 0.92]) b.boxBase('darkSteel', 0.19, 0.46, 0.47, x, 0.087, 0);
      // Шахтный вентилятор
      skid(b, 3.25, 1.65, 0.16);
      hollowCyl(b, 'deepBlue', 0.62, 0.54, 0.56, 0.48, 0.62, 16, { x: -1.12, y: 0.98, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('safetyYellow', 0.54, 0.54, 1.05, 16, { x: -0.28, y: 0.98, z: 0, rz: Math.PI * 0.5 });
      hollowCyl(b, 'deepBlue', 0.54, 0.72, 0.48, 0.66, 1.18, 16, { x: 0.85, y: 0.98, z: 0, rz: -Math.PI * 0.5 });
      b.cone('steel', 0.24, 0.52, 12, { x: -1.15, y: 0.98, z: 0, rz: Math.PI * 0.5 });
      break;
    }
    case 108: {
      // Погрузочно-доставочная машина (ПДМ)
      chassis(b, -0.2, 0, 2.55, 1.28, 0.34, 2);
      b.boxBase('safetyYellow', 1.45, 0.62, 1.12, -0.78, 0.52, 0);
      b.boxBase('darkSteel', 0.68, 0.82, 0.58, 0.15, 0.52, 0.35);
      b.box('darkGlass', 0.48, 0.38, 0.45, { x: 0.18, y: 1.12, z: 0.38 });
      pipe(b, 'safetyYellow', 0.25, 0.82, -0.35, 1.05, 0.52, -0.35, 0.08);
      pipe(b, 'safetyYellow', 0.25, 0.82, 0.35, 1.05, 0.52, 0.35, 0.08);
      b.box('industrialOrange', 0.78, 0.56, 1.38, { x: 1.28, y: 0.48, z: 0, rz: -0.25 });
      break;
    }
    case 109: {
      // Рудоспуск
      b.boxBase('archPlinth', 2.05, 0.18, 1.85, 0, 0, 0);
      beamFrame(b, 'darkSteel', 0, 0.18, 0, 1.65, 2.45, 1.45, 0.12);
      b.cylinder('archLight', 0.72, 0.36, 1.55, 4, { x: 0, y: 1.82, z: 0, ry: Math.PI * 0.25 });
      for (let i = -3; i <= 3; i++) b.boxBase('steel', 0.06, 0.08, 1.15, i * 0.18, 2.6, 0);
      b.box('industrialOrange', 0.62, 0.42, 0.58, { x: 0.22, y: 0.85, z: 0, rz: -0.32 });
      break;
    }
    case 110: {
      // Щековая дробилка
      skid(b, 2.45, 1.85, 0.16);
      b.boxBase('deepBlue', 1.45, 1.55, 1.28, 0, 0.16, 0);
      b.box('darkSteel', 0.95, 1.15, 0.16, { x: -0.32, y: 1.12, z: 0, rz: 0.12 });
      b.box('industrialOrange', 0.95, 1.15, 0.16, { x: 0.28, y: 1.12, z: 0, rz: -0.18 });
      for (const sz of [-0.76, 0.76]) {
        b.cylinder('safetyYellow', 0.56, 0.56, 0.16, 16, { x: 0.18, y: 1.22, z: sz, rx: Math.PI * 0.5 });
      }
      break;
    }
    case 111: {
      // Конусная дробилка
      skid(b, 2.45, 1.85, 0.16);
      b.cylinder('deepBlue', 0.78, 0.86, 1.15, 16, { x: -0.15, y: 0.74, z: 0 });
      hollowCyl(b, 'safetyYellow', 0.92, 0.72, 0.72, 0.45, 0.65, 16, { x: -0.15, y: 1.62, z: 0 });
      b.cone('steel', 0.42, 0.72, 14, { x: -0.15, y: 1.72, z: 0 });
      b.cylinder('darkSteel', 0.16, 0.16, 0.85, 12, { x: 0.75, y: 0.65, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('industrialOrange', 0.34, 0.34, 0.14, 14, { x: 1.12, y: 0.65, z: 0, rz: Math.PI * 0.5 });
      break;
    }
    case 112: {
      // Шаровая мельница
      b.boxBase('archPlinth', 3.35, 0.18, 1.95, 0, 0, 0);
      for (const sx of [-1.25, 1.25]) b.boxBase('darkSteel', 0.36, 1.05, 1.15, sx, 0.18, 0);
      drumX(b, 'deepBlue', 0, 1.22, 0, 0.78, 2.05, true);
      b.cylinder('safetyYellow', 0.94, 0.94, 0.22, 18, { x: 0.78, y: 1.22, z: 0, rz: Math.PI * 0.5 });
      motor(b, 'teal', 0.78, 0.52, 0.72, 0.24, 0.72, 'x');
      hopper(b, 'industrialOrange', -1.42, 0.95, 0, 0.36, 0.16, 0.55, 0, 4);
      break;
    }
    case 113: {
      // Грохот
      b.boxBase('archPlinth', 2.85, 0.14, 1.65, 0, 0, 0);
      for (const sx of [-0.95, 0.95]) for (const sz of [-0.62, 0.62]) b.cylinder('safetyYellow', 0.08, 0.08, 0.58, 8, { x: sx, y: 0.43, z: sz });
      b.box('deepBlue', 2.35, 0.62, 1.25, { x: 0, y: 1.08, z: 0, rz: -0.24 });
      for (let i = -5; i <= 5; i++) b.box('steel', 0.05, 0.04, 1.14, { x: i * 0.2, y: 1.38 - i * 0.048, z: 0, rz: -0.24 });
      b.cylinder('industrialOrange', 0.2, 0.2, 1.48, 12, { x: 0, y: 1.52, z: 0, rx: Math.PI * 0.5 });
      break;
    }
    case 114: {
      // Спиральный классификатор
      b.boxBase('archPlinth', 3.25, 0.14, 1.55, 0, 0, 0);
      b.boxBase('darkSteel', 0.24, 1.25, 1.15, -1.25, 0.14, 0);
      b.boxBase('darkSteel', 0.24, 0.45, 1.15, 1.25, 0.14, 0);
      b.box('deepBlue', 2.95, 0.52, 1.08, { x: 0, y: 0.98, z: 0, rz: -0.28 });
      pipe(b, 'steel', -1.35, 1.45, 0, 1.35, 0.68, 0, 0.1);
      for (let i = -5; i <= 5; i++) {
        const t = i * 0.24;
        b.cylinder('safetyYellow', 0.36, 0.36, 0.05, 12, { x: t, y: 1.06 - t * 0.28, z: 0, rz: Math.PI * 0.5 - 0.15 });
      }
      break;
    }
    case 115: {
      // Флотационная машина
      skid(b, 3.35, 1.75, 0.14);
      basin(b, 'deepBlue', 'tealLight', 0, 0.14, -0.1, 3.05, 1.05, 1.25, 0.1);
      b.boxBase('steel', 3.05, 0.35, 0.36, 0, 0.72, 0.65);
      for (let i = 0; i < 4; i++) {
        const sx = -1.1 + i * 0.73;
        b.boxBase('darkSteel', 0.12, 0.65, 1.32, sx, 1.19, -0.1);
        motor(b, 'safetyYellow', sx, 1.62, -0.1, 0.16, 0.36, 'x');
        b.cylinder('steel', 0.045, 0.045, 0.65, 8, { x: sx, y: 1.2, z: -0.1 });
      }
      break;
    }
    case 116: {
      // Магнитный барабан
      skid(b, 2.35, 1.65, 0.14);
      beamFrame(b, 'darkSteel', 0, 0.14, 0, 1.85, 1.75, 1.35, 0.09);
      b.cylinder('industrialOrange', 0.48, 0.48, 1.18, 16, { x: 0, y: 1.08, z: 0, rx: Math.PI * 0.5 });
      hopper(b, 'steel', -0.25, 1.55, 0, 0.52, 0.22, 0.62, 0, 4);
      b.box('deepBlue', 0.42, 0.68, 1.12, { x: -0.45, y: 0.48, z: 0, rz: 0.25 });
      b.box('teal', 0.42, 0.68, 1.12, { x: 0.45, y: 0.48, z: 0, rz: -0.25 });
      break;
    }
    case 117: {
      // Сгуститель пульпы
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        b.boxBase('darkSteel', 0.14, 0.85, 0.14, Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1);
      }
      b.cylinder('deepBlue', 1.3, 0.35, 0.55, 18, { x: 0, y: 0.72, z: 0 });
      roundBasin(b, 'deepBlue', 'bark', 0, 0.95, 0, 1.32, 0.72, 0.1);
      b.boxBase('safetyYellow', 2.7, 0.12, 0.36, 0, 1.67, 0);
      railing(b, 'safetyYellow', 0, 1.79, 0, 2.62, 0.32, 0.28);
      b.cylinder('steel', 0.24, 0.24, 0.42, 12, { x: 0, y: 1.98, z: 0 });
      break;
    }
    case 118: {
      // Рудный штабелеукладчик (стакер)
      for (const sz of [-0.62, 0.62]) b.boxBase('darkSteel', 2.8, 0.08, 0.09, -0.35, 0, sz);
      beamFrame(b, 'safetyYellow', -0.65, 0.08, 0, 1.35, 1.25, 1.28, 0.1);
      b.boxBase('deepBlue', 0.85, 0.55, 0.85, -0.65, 1.33, 0);
      conveyor(b, 'industrialOrange', 'rubber', 0.38, 1.75, 0, 2.25, 0.44, 0.42, false);
      b.cone('bark', 0.68, 0.78, 12, { x: 1.15, y: 0.39, z: 0 });
      break;
    }
    case 119: {
      // Шламовый насос
      skid(b, 2.45, 1.55, 0.16);
      b.boxBase('darkSteel', 0.95, 0.55, 0.82, -0.45, 0.16, 0);
      motor(b, 'deepBlue', -0.45, 1.05, 0, 0.28, 0.82, 'x');
      b.cylinder('industrialOrange', 0.52, 0.52, 0.36, 16, { x: 0.65, y: 0.74, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('industrialOrange', 0.18, 0.18, 0.62, 12, { x: 0.65, y: 1.35, z: 0 });
      flange(b, 'steel', 0.65, 1.66, 0, 0.28, 0.06, 'y');
      flange(b, 'steel', 1.08, 0.74, 0, 0.26, 0.06, 'x');
      b.boxBase('safetyYellow', 0.22, 0.72, 0.16, 0.12, 0.58, 0.46);
      break;
    }
  }
}
