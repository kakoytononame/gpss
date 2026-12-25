import type { ModelBuilder } from '../objectsBuilder';
import {
  basin,
  beamFrame,
  cabinet,
  chassis,
  column,
  conveyor,
  cyclone,
  drumX,
  flange,
  hollowCyl,
  hopper,
  ladder,
  motor,
  pipe,
  pumpVolute,
  skid,
  stackGrid,
  vesselY,
} from './processHelpers';

export function buildMetalsChemModel(b: ModelBuilder, index: number): void {
  switch (index) {
    case 120: {
      // Агломерационная лента
      skid(b, 3.4, 1.65, 0.14);
      conveyor(b, 'darkSteel', 'industrialOrange', 0, 1.02, 0, 3.1, 1.05, 0, true);
      b.boxBase('archLight', 0.95, 0.85, 1.28, -0.82, 1.12, 0);
      b.cylinder('darkSteel', 0.16, 0.18, 0.65, 10, { x: -0.82, y: 2.28, z: 0 });
      for (const sx of [-0.75, 0.05, 0.85]) hopper(b, 'darkSteel', sx, 0.18, 0, 0.36, 0.16, 0.72, 0, 4);
      break;
    }
    case 121: {
      // Коксовая батарея
      b.boxBase('archPlinth', 3.35, 0.18, 1.85, 0, 0, 0);
      b.boxBase('cardboardDark', 3.05, 1.85, 1.35, 0, 0.18, 0);
      for (let i = -3; i <= 3; i++) {
        b.boxBase('darkSteel', 0.24, 1.48, 0.08, i * 0.4, 0.32, 0.68);
        b.box('industrialOrange', 0.06, 1.25, 0.09, { x: i * 0.4, y: 1.06, z: 0.69 });
      }
      b.boxBase('deepBlue', 0.85, 0.58, 0.85, -0.45, 2.03, 0);
      pipe(b, 'darkSteel', -1.25, 2.03, -0.45, 1.25, 2.03, -0.45, 0.14);
      for (const sx of [-0.8, 0, 0.8]) pipe(b, 'steel', sx, 2.03, -0.45, sx, 2.65, -0.45, 0.07);
      break;
    }
    case 122: {
      // Миксер чугуна
      b.boxBase('archPlinth', 3.25, 0.18, 1.95, 0, 0, 0);
      for (const sx of [-0.88, 0.88]) b.boxBase('darkSteel', 0.38, 0.92, 1.55, sx, 0.18, 0);
      drumX(b, 'navyDark', 0, 1.42, 0, 0.86, 2.25, true);
      b.cylinder('industrialOrange', 0.34, 0.38, 0.45, 12, { x: -0.55, y: 2.38, z: 0 });
      b.box('industrialOrange', 0.42, 0.38, 0.65, { x: 0.55, y: 1.48, z: 0.92 });
      break;
    }
    case 123: {
      // Кислородный конвертер
      b.boxBase('archPlinth', 2.45, 0.18, 1.85, 0, 0, 0);
      for (const sx of [-0.95, 0.95]) b.boxBase('darkSteel', 0.34, 1.55, 0.95, sx, 0.18, 0);
      b.cylinder('steel', 0.18, 0.18, 2.15, 12, { x: 0, y: 1.45, z: 0, rz: Math.PI * 0.5 });
      b.sphere('navyDark', 0.78, 16, 10, { x: 0, y: 1.28, z: 0 });
      b.cylinder('navyDark', 0.48, 0.78, 0.75, 16, { x: 0, y: 1.92, z: 0 });
      b.cylinder('industrialOrange', 0.46, 0.46, 0.16, 14, { x: 0, y: 2.34, z: 0 });
      pipe(b, 'steel', 0, 2.35, 0, 0, 3.65, 0, 0.08);
      break;
    }
    case 124: {
      // Дуговая печь (ДСП)
      b.boxBase('archPlinth', 2.55, 0.18, 2.25, 0, 0, 0);
      b.cylinder('darkSteel', 1.05, 1.02, 1.25, 18, { x: -0.15, y: 0.82, z: 0 });
      b.cylinder('archLight', 1.08, 1.08, 0.24, 18, { x: -0.15, y: 1.54, z: 0 });
      b.box('industrialOrange', 0.55, 0.28, 0.38, { x: -0.15, y: 1.05, z: 1.08 });
      b.boxBase('safetyYellow', 0.42, 2.55, 0.42, 1.05, 0.18, -0.35);
      for (const [ex, ez] of [
        [-0.35, -0.2],
        [0.05, -0.2],
        [-0.15, 0.22],
      ] as const) {
        b.cylinder('rubber', 0.08, 0.08, 1.75, 10, { x: ex, y: 2.38, z: ez });
        pipe(b, 'industrialOrange', 1.05, 2.55, -0.35, ex, 2.55, ez, 0.045);
      }
      break;
    }
    case 125: {
      // Вакууматор стали (RH)
      beamFrame(b, 'darkSteel', 0, 0, 0, 2.35, 3.25, 1.75, 0.12);
      b.cylinder('navyDark', 0.62, 0.54, 0.95, 16, { x: 0, y: 0.48, z: 0 });
      b.cylinder('headlight', 0.56, 0.56, 0.06, 14, { x: 0, y: 0.96, z: 0 });
      for (const sx of [-0.24, 0.24]) b.cylinder('steel', 0.14, 0.14, 0.85, 12, { x: sx, y: 1.38, z: 0 });
      b.cylinder('archLight', 0.56, 0.56, 1.35, 16, { x: 0, y: 2.42, z: 0 });
      b.sphere('darkSteel', 0.56, 12, 8, { x: 0, y: 3.1, z: 0 });
      break;
    }
    case 126: {
      // Печь-ковш
      for (const sz of [-0.52, 0.52]) b.boxBase('darkSteel', 2.4, 0.08, 0.09, 0, 0, sz);
      chassis(b, -0.25, 0, 1.65, 1.08, 0.2, 2);
      b.cylinder('industrialOrange', 0.62, 0.54, 1.05, 16, { x: -0.25, y: 0.92, z: 0 });
      b.cylinder('archWhite', 0.68, 0.68, 0.18, 16, { x: -0.25, y: 1.56, z: 0 });
      b.boxBase('deepBlue', 0.38, 2.65, 0.48, 0.95, 0.08, 0);
      for (const sz of [-0.2, 0, 0.2]) {
        b.cylinder('rubber', 0.055, 0.055, 1.45, 8, { x: -0.25, y: 2.25, z: sz });
        pipe(b, 'steel', 0.95, 2.45, sz, -0.25, 2.45, sz, 0.04);
      }
      break;
    }
    case 127: {
      // Машина непрерывного литья (МНЛЗ)
      beamFrame(b, 'darkSteel', -0.95, 0, 0, 1.25, 2.55, 1.35, 0.1);
      b.boxBase('industrialOrange', 0.95, 0.52, 0.82, -0.95, 2.55, 0);
      b.boxBase('deepBlue', 0.48, 0.52, 0.68, -0.95, 1.98, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 5) * Math.PI * 0.5;
        const rx = -0.95 + (1 - Math.cos(a)) * 1.15;
        const ry = 1.85 - Math.sin(a) * 1.15;
        b.cylinder('steel', 0.11, 0.11, 0.92, 10, { x: rx, y: ry, z: 0, rx: Math.PI * 0.5 });
      }
      conveyor(b, 'darkSteel', 'industrialOrange', 0.85, 0.65, 0, 1.45, 0.68, 0, true);
      break;
    }
    case 128: {
      // Стальной сляб
      for (const sx of [-0.95, 0, 0.95]) b.boxBase('wood', 0.18, 0.16, 1.45, sx, 0, 0);
      for (let i = 0; i < 3; i++) {
        b.boxBase('darkSteel', 2.65, 0.26, 1.32, 0, 0.16 + i * 0.3, 0);
        b.box('archWhite', 0.35, 0.12, 0.02, { x: 0.85, y: 0.29 + i * 0.3, z: 0.67 });
      }
      break;
    }
    case 129: {
      // Склад заготовок
      b.boxBase('archPlinth', 3.25, 0.12, 1.85, 0, 0, 0);
      for (const sx of [-1.15, 0, 1.15]) {
        b.boxBase('safetyYellow', 0.14, 1.35, 0.14, sx, 0.12, -0.78);
        b.boxBase('safetyYellow', 0.14, 1.35, 0.14, sx, 0.12, 0.78);
      }
      stackGrid(b, 'steel', 0, 0.14, 0, 2.95, 0.18, 0.2, 1, 5, 4, 0.07);
      break;
    }
    case 130: {
      // Электролизная ванна
      b.boxBase('archPlinth', 3.25, 0.18, 1.75, 0, 0, 0);
      b.boxBase('navyDark', 2.85, 0.78, 1.45, 0, 0.18, 0);
      b.boxBase('archLight', 2.65, 0.58, 1.25, 0, 0.96, 0);
      beamFrame(b, 'darkSteel', 0, 0.96, 0, 2.95, 1.15, 1.42, 0.09);
      for (let i = -3; i <= 3; i++) {
        b.cylinder('industrialOrange', 0.04, 0.04, 0.65, 8, { x: i * 0.36, y: 1.78, z: 0 });
      }
      pipe(b, 'industrialOrange', -1.55, 0.75, 0.78, 1.55, 0.75, 0.78, 0.07);
      break;
    }
    case 131: {
      // Анодная рама
      b.boxBase('archPlinth', 2.55, 0.12, 1.45, 0, 0, 0);
      beamFrame(b, 'safetyYellow', 0, 0.12, 0, 2.25, 1.85, 1.15, 0.09);
      for (let i = -2; i <= 2; i++) {
        b.boxBase('rubber', 0.32, 0.78, 0.78, i * 0.4, 0.24, 0);
        b.cylinder('steel', 0.04, 0.04, 0.95, 8, { x: i * 0.4, y: 1.45, z: 0 });
      }
      break;
    }
    case 132: {
      // Катодный пакет
      b.boxBase('wood', 2.15, 0.14, 1.55, 0, 0, 0);
      for (let i = -5; i <= 5; i++) {
        b.boxBase('industrialOrange', 0.05, 1.15, 1.18, i * 0.17, 0.14, 0);
        b.boxBase('steel', 0.04, 0.06, 1.38, i * 0.17, 1.29, 0);
      }
      break;
    }
    case 133: {
      // Плавильный тигель
      b.boxBase('archPlinth', 1.95, 0.16, 1.75, 0, 0, 0);
      for (const sz of [-0.72, 0.72]) b.boxBase('darkSteel', 0.24, 1.25, 0.22, 0, 0.16, sz);
      hollowCyl(b, 'deepBlue', 0.68, 0.68, 0.48, 0.48, 1.28, 16, { x: 0, y: 0.96, z: 0 });
      b.cylinder('headlight', 0.46, 0.46, 0.22, 14, { x: 0, y: 1.42, z: 0 });
      b.box('industrialOrange', 0.42, 0.18, 0.24, { x: 0.68, y: 1.52, z: 0 });
      break;
    }
    case 134: {
      // Индукционная печь
      skid(b, 2.35, 1.75, 0.16);
      hollowCyl(b, 'archWhite', 0.54, 0.54, 0.42, 0.42, 1.28, 16, { x: -0.25, y: 0.92, z: 0 });
      b.cylinder('industrialOrange', 0.4, 0.4, 0.18, 14, { x: -0.25, y: 1.42, z: 0 });
      for (let i = 0; i < 6; i++) {
        hollowCyl(b, 'industrialOrange', 0.62, 0.62, 0.55, 0.55, 0.09, 16, { x: -0.25, y: 0.42 + i * 0.18, z: 0 });
      }
      cabinet(b, 'deepBlue', 'safetyYellow', 0.82, 0.16, 0, 0.65, 1.45, 0.92, true);
      break;
    }
    case 135: {
      // Печь обжига
      b.cylinder('archPlinth', 1.05, 1.15, 0.22, 16, { x: 0, y: 0.11, z: 0 });
      b.cylinder('cardboardDark', 0.92, 0.95, 2.35, 16, { x: 0, y: 1.4, z: 0 });
      for (const y of [0.75, 1.45, 2.15]) {
        b.cylinder('darkSteel', 0.96, 0.96, 0.08, 16, { x: 0, y, z: 0 });
        b.box('industrialOrange', 0.28, 0.18, 0.22, { x: 0.98, y, z: 0 });
      }
      b.cone('darkSteel', 0.95, 0.55, 16, { x: 0, y: 2.85, z: 0 });
      b.cylinder('steel', 0.26, 0.26, 0.75, 12, { x: 0, y: 3.45, z: 0 });
      break;
    }
    case 136: {
      // Карусель разливки
      b.cylinder('archPlinth', 1.28, 1.35, 0.18, 20, { x: 0, y: 0.09, z: 0 });
      b.cylinder('darkSteel', 1.15, 1.15, 0.26, 20, { x: 0, y: 0.68, z: 0 });
      b.cylinder('deepBlue', 0.38, 0.42, 0.72, 14, { x: 0, y: 0.54, z: 0 });
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        b.box(i < 3 ? 'headlight' : 'steel', 0.36, 0.14, 0.22, { x: Math.cos(a) * 0.82, y: 0.88, z: Math.sin(a) * 0.82, ry: -a });
      }
      b.box('industrialOrange', 0.85, 0.22, 0.26, { x: 1.15, y: 1.15, z: 0, rz: 0.22 });
      break;
    }
    case 137: {
      // Пакет алюминиевых слитков
      b.boxBase('wood', 1.85, 0.12, 1.45, 0, 0, 0);
      for (let l = 0; l < 5; l++) {
        const rot = l % 2 === 1;
        for (let i = -2; i <= 2; i++) {
          b.box('steel', rot ? 0.24 : 1.52, 0.16, rot ? 1.22 : 0.2, {
            x: rot ? i * 0.32 : 0,
            y: 0.2 + l * 0.18,
            z: rot ? 0 : i * 0.25,
          });
        }
      }
      for (const sx of [-0.52, 0.52]) b.box('deepBlue', 0.05, 0.96, 1.28, { x: sx, y: 0.6, z: 0 });
      break;
    }
    case 138: {
      // Волочильный барабан
      skid(b, 2.35, 1.55, 0.14);
      b.boxBase('deepBlue', 1.35, 0.85, 1.15, -0.25, 0.14, 0);
      b.cylinder('steel', 0.44, 0.48, 0.75, 16, { x: -0.25, y: 1.36, z: 0 });
      for (let i = 0; i < 5; i++) {
        hollowCyl(b, 'industrialOrange', 0.52, 0.52, 0.46, 0.46, 0.08, 16, { x: -0.25, y: 1.08 + i * 0.12, z: 0 });
      }
      b.boxBase('safetyYellow', 0.48, 0.58, 0.52, 0.82, 0.48, 0);
      pipe(b, 'industrialOrange', 0.2, 1.25, 0, 1.15, 0.78, 0, 0.025);
      break;
    }
    case 139: {
      // Пресс экструзии профиля
      skid(b, 3.45, 1.55, 0.16);
      b.cylinder('deepBlue', 0.52, 0.52, 1.15, 16, { x: -1.05, y: 0.88, z: 0, rz: Math.PI * 0.5 });
      b.boxBase('darkSteel', 0.28, 1.18, 1.18, -0.35, 0.16, 0);
      b.boxBase('darkSteel', 0.28, 1.18, 1.18, 0.68, 0.16, 0);
      for (const sy of [0.45, 1.22]) {
        for (const sz of [-0.45, 0.45]) pipe(b, 'steel', -0.35, sy, sz, 0.68, sy, sz, 0.055);
      }
      b.cylinder('industrialOrange', 0.34, 0.34, 0.65, 14, { x: 0.16, y: 0.85, z: 0, rz: Math.PI * 0.5 });
      b.boxBase('steel', 0.95, 0.12, 0.55, 1.25, 0.72, 0);
      break;
    }
    case 140: {
      // Растворный бак
      skid(b, 1.95, 1.85, 0.14);
      b.cylinder('teal', 0.72, 0.72, 1.65, 16, { x: 0, y: 0.96, z: 0 });
      b.boxBase('darkSteel', 1.65, 0.12, 0.28, 0, 1.82, 0);
      motor(b, 'deepBlue', 0, 2.15, 0, 0.2, 0.44, 'x');
      b.cylinder('steel', 0.05, 0.05, 0.45, 8, { x: 0, y: 1.9, z: 0 });
      pipe(b, 'archWhite', 0, 0.35, 0.78, 0, 1.65, 0.78, 0.035);
      break;
    }
    case 141: {
      // Барабанный кристаллизатор
      skid(b, 2.75, 1.65, 0.14);
      basin(b, 'deepBlue', 'tealLight', 0, 0.14, 0, 2.25, 0.62, 1.25, 0.1);
      drumX(b, 'archWhite', 0, 1.05, 0, 0.52, 1.75, true);
      b.box('safetyYellow', 1.72, 0.08, 0.24, { x: 0, y: 1.05, z: 0.64, rx: 0.35 });
      motor(b, 'navyDark', -1.12, 0.95, 0, 0.18, 0.42, 'x');
      break;
    }
    case 142: {
      b.cylinder('darkSteel', 0.37, 0.46, 0.25, 14, { x: -0.25, y: 0.198 });
      // Выпарной аппарат
      skid(b, 2.25, 1.75, 0.14);
      b.cylinder('steel', 0.38, 0.38, 1.35, 14, { x: -0.25, y: 0.95, z: 0 });
      b.cylinder('archWhite', 0.68, 0.38, 0.45, 16, { x: -0.25, y: 1.85, z: 0 });
      b.cylinder('archWhite', 0.68, 0.68, 1.05, 16, { x: -0.25, y: 2.6, z: 0 });
      b.sphere('steel', 0.68, 14, 8, { x: -0.25, y: 3.12, z: 0 });
      pipe(b, 'teal', 0.45, 0.55, 0, 0.45, 2.25, 0, 0.12);
      pipe(b, 'teal', -0.25, 0.55, 0, 0.45, 0.55, 0, 0.12);
      pipe(b, 'teal', -0.25, 2.25, 0, 0.45, 2.25, 0, 0.12);
      break;
    }
    case 143: {
      // Абсорбционная башня
      skid(b, 2.35, 1.85, 0.14);
      column(b, 'teal', 'archWhite', -0.25, 0, 0.48, 3.65, 3, true);
      pumpVolute(b, 'deepBlue', 'steel', 0.72, 0.44, 0, 0.22);
      pipe(b, 'safetyYellow', 0.72, 0.68, 0, 0.72, 3.15, 0, 0.055);
      pipe(b, 'safetyYellow', 0.72, 3.15, 0, -0.25, 3.15, 0, 0.055);
      break;
    }
    case 144: {
      // Нейтрализатор
      skid(b, 2.35, 1.75, 0.14);
      vesselY(b, 'archWhite', 'safetyYellow', -0.2, 0.14, 0, 1.45, 0.56, 0.35);
      motor(b, 'deepBlue', -0.2, 2.68, 0, 0.18, 0.38, 'x');
      pipe(b, 'medicalRed', -0.95, 2.35, 0.2, -0.45, 2.35, 0.2, 0.045);
      pipe(b, 'teal', -0.95, 2.35, -0.2, -0.45, 2.35, -0.2, 0.045);
      cabinet(b, 'archLight', 'safetyYellow', 0.78, 0.14, 0, 0.48, 1.25, 0.42, true);
      break;
    }
    case 145: {
      // Центрифуга (вертикальная)
      b.cylinder('archPlinth', 1.05, 1.12, 0.16, 16, { x: 0, y: 0.08, z: 0 });
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        b.cylinder('darkSteel', 0.1, 0.12, 0.68, 10, { x: Math.cos(a) * 0.72, y: 0.5, z: Math.sin(a) * 0.72 });
      }
      b.cylinder('steel', 0.68, 0.68, 0.85, 16, { x: 0, y: 1.05, z: 0 });
      b.cylinder('deepBlue', 0.72, 0.72, 0.16, 16, { x: 0, y: 1.56, z: 0 });
      motor(b, 'teal', 0.85, 0.65, 0, 0.2, 0.45, 'x');
      break;
    }
    case 146: {
      // Дозатор порошка
      skid(b, 2.35, 1.45, 0.14);
      hopper(b, 'steel', -0.45, 0.45, 0, 0.58, 0.18, 1.15, 0.52, 4);
      b.cylinder('deepBlue', 0.16, 0.16, 1.45, 12, { x: 0.25, y: 0.78, z: 0, rz: Math.PI * 0.5 });
      motor(b, 'safetyYellow', -0.78, 0.78, 0, 0.15, 0.36, 'x');
      flange(b, 'steel', 0.98, 0.78, 0, 0.22, 0.05, 'x');
      b.boxBase('archWhite', 0.52, 0.48, 0.52, 0.98, 0.14, 0);
      break;
    }
    case 147: {
      // Сушильная башня (распылительная)
      b.cylinder('archPlinth', 1.18, 1.25, 0.18, 18, { x: -0.25, y: 0.09, z: 0 });
      b.cylinder('archWhite', 0.95, 0.24, 1.05, 18, { x: -0.25, y: 0.72, z: 0 });
      b.cylinder('archWhite', 0.95, 0.95, 1.65, 18, { x: -0.25, y: 2.05, z: 0 });
      b.cone('steel', 0.98, 0.38, 18, { x: -0.25, y: 3.06, z: 0 });
      cyclone(b, 'steel', 'deepBlue', 1.02, 0.65, 0, 0.32, 0.72, 0.85);
      pipe(b, 'industrialOrange', 0.55, 2.35, 0, 1.02, 2.05, 0, 0.14);
      ladder(b, 'darkSteel', -0.25, 0.18, 2.95, 1.02, 0.22, 'z');
      break;
    }
    case 148: {
      // Кислотный поддон (spill pallet + 4 бочки)
      b.boxBase('safetyYellow', 1.85, 0.24, 1.85, 0, 0, 0);
      b.boxBase('darkSteel', 1.72, 0.05, 1.72, 0, 0.24, 0);
      for (const sx of [-0.42, 0.42]) {
        for (const sz of [-0.42, 0.42]) {
          b.cylinder('deepBlue', 0.32, 0.32, 0.96, 14, { x: sx, y: 0.77, z: sz });
          b.cylinder('safetyYellow', 0.33, 0.33, 0.08, 14, { x: sx, y: 0.77, z: sz });
        }
      }
      break;
    }
    case 149: {
      // Узел затаривания (биг-бэг)
      b.boxBase('archPlinth', 2.05, 0.12, 1.85, 0, 0, 0);
      beamFrame(b, 'deepBlue', 0, 0.12, 0, 1.65, 2.55, 1.55, 0.1);
      hopper(b, 'steel', 0, 2.05, 0, 0.62, 0.22, 0.72, 0, 4);
      b.boxBase('archWhite', 1.02, 1.15, 1.02, 0, 0.24, 0);
      for (const sx of [-0.45, 0.45]) for (const sz of [-0.45, 0.45]) pipe(b, 'safetyYellow', sx, 1.38, sz, sx * 1.3, 2.25, sz * 1.3, 0.02);
      b.boxBase('wood', 1.25, 0.12, 1.25, 0, 0.12, 0);
      break;
    }
    case 150: {
      // Экструдер пластика
      skid(b, 3.35, 1.35, 0.14);
      b.boxBase('deepBlue', 0.78, 0.95, 0.85, -1.1, 0.14, 0);
      hopper(b, 'steel', -0.45, 1.05, 0, 0.38, 0.12, 0.72, 0, 4);
      b.cylinder('steel', 0.14, 0.14, 1.95, 12, { x: 0.28, y: 0.92, z: 0, rz: Math.PI * 0.5 });
      for (let i = 0; i < 4; i++) {
        b.cylinder('industrialOrange', 0.2, 0.2, 0.24, 12, { x: -0.15 + i * 0.38, y: 0.92, z: 0, rz: Math.PI * 0.5 });
      }
      b.boxBase('darkSteel', 0.34, 0.45, 0.48, 1.32, 0.72, 0);
      break;
    }
    case 151: {
      // Полимеризатор
      skid(b, 2.15, 1.85, 0.16);
      vesselY(b, 'deepBlue', 'navyDark', 0, 0.16, 0, 1.75, 0.62, 0.38);
      b.cylinder('steel', 0.66, 0.66, 1.15, 16, { x: 0, y: 1.98, z: 0 });
      motor(b, 'safetyYellow', 0, 3.35, 0, 0.24, 0.48, 'x');
      pipe(b, 'industrialOrange', 0.65, 2.45, 0, 1.02, 2.45, 0, 0.06);
      break;
    }
    case 152: {
      // Каландр
      skid(b, 2.65, 1.75, 0.16);
      for (const sz of [-0.62, 0.62]) b.boxBase('deepBlue', 0.95, 2.15, 0.24, -0.15, 0.16, sz);
      for (let i = 0; i < 4; i++) {
        b.cylinder('steel', 0.22, 0.22, 1.12, 16, { x: -0.15 + (i % 2) * 0.16, y: 0.62 + i * 0.48, z: 0, rx: Math.PI * 0.5 });
      }
      b.box('archWhite', 1.15, 0.04, 0.95, { x: 0.68, y: 1.05, z: 0, rz: -0.15 });
      break;
    }
    case 153: {
      // Резиносмеситель (Бенбери)
      skid(b, 2.65, 1.65, 0.16);
      b.boxBase('darkSteel', 1.05, 1.05, 1.05, 0.35, 0.16, 0);
      b.boxBase('industrialOrange', 0.72, 0.95, 0.72, 0.35, 1.21, 0);
      b.cylinder('safetyYellow', 0.22, 0.22, 0.85, 12, { x: 0.35, y: 2.58, z: 0 });
      motor(b, 'deepBlue', -0.78, 0.68, 0, 0.34, 0.88, 'x');
      break;
    }
    case 154: {
      // Вулканизатор (автоклав)
      skid(b, 3.15, 1.65, 0.14);
      b.cylinder('navyDark', 0.62, 0.62, 1.92, 16, { x: -0.18, y: 0.96, z: 0, rz: Math.PI * 0.5 });
      b.sphere('navyDark', 0.62, 12, 8, { x: -1.14, y: 0.96, z: 0 });
      flange(b, 'safetyYellow', 0.78, 0.96, 0, 0.7, 0.12, 'x');
      b.cylinder('steel', 0.62, 0.62, 0.12, 16, { x: 1.08, y: 0.96, z: 0.42, ry: 0.7 });
      for (const sz of [-0.28, 0.28]) b.boxBase('steel', 0.85, 0.05, 0.06, 1.05, 0.14, sz);
      break;
    }
    case 155: {
      // Линия выдува плёнки
      skid(b, 2.65, 1.55, 0.14);
      b.cylinder('deepBlue', 0.16, 0.16, 0.95, 12, { x: -0.78, y: 0.65, z: 0, rz: Math.PI * 0.5 });
      beamFrame(b, 'darkSteel', 0.35, 0.14, 0, 1.35, 3.55, 1.25, 0.08);
      b.cylinder('industrialOrange', 0.28, 0.34, 0.45, 14, { x: 0.35, y: 0.42, z: 0 });
      b.cylinder('archWhite', 0.42, 0.28, 2.35, 16, { x: 0.35, y: 1.85, z: 0 });
      for (const sx of [0.22, 0.48]) b.cylinder('safetyYellow', 0.11, 0.11, 1.05, 12, { x: sx, y: 3.35, z: 0, rx: Math.PI * 0.5 });
      break;
    }
    case 156: {
      // Гранулятор пластика
      skid(b, 2.05, 1.45, 0.14);
      b.boxBase('teal', 1.15, 0.95, 0.98, 0, 0.14, 0);
      hopper(b, 'safetyYellow', 0, 1.09, 0, 0.58, 0.32, 0.85, 0, 4);
      motor(b, 'deepBlue', -0.72, 0.58, 0, 0.2, 0.42, 'x');
      b.boxBase('archWhite', 0.62, 0.45, 0.62, 0.68, 0.14, 0);
      break;
    }
    case 157: {
      // Сушилка гранул
      skid(b, 2.15, 1.45, 0.14);
      b.cylinder('steel', 0.48, 0.18, 0.68, 14, { x: -0.35, y: 0.88, z: 0 });
      b.cylinder('steel', 0.48, 0.48, 1.25, 14, { x: -0.35, y: 1.84, z: 0 });
      b.cylinder('darkSteel', 0.08, 0.08, 0.72, 8, { x: -0.35, y: 0.5, z: 0 });
      b.boxBase('industrialOrange', 0.65, 0.95, 0.65, 0.62, 0.14, 0);
      pipe(b, 'safetyYellow', 0.62, 1.08, 0, 0.05, 1.08, 0, 0.075);
      break;
    }
    case 158: {
      // Бобина плёнки
      b.boxBase('archPlinth', 2.05, 0.12, 1.45, 0, 0, 0);
      for (const sz of [-0.58, 0.58]) b.boxBase('deepBlue', 0.28, 1.25, 0.14, 0, 0.12, sz);
      b.cylinder('steel', 0.09, 0.09, 1.35, 10, { x: 0, y: 1.05, z: 0, rx: Math.PI * 0.5 });
      b.cylinder('archWhite', 0.62, 0.62, 1.02, 18, { x: 0, y: 1.05, z: 0, rx: Math.PI * 0.5 });
      b.cylinder('teal', 0.22, 0.22, 1.06, 12, { x: 0, y: 1.05, z: 0, rx: Math.PI * 0.5 });
      break;
    }
    case 159: {
      // Пакет полимерного сырья
      b.boxBase('wood', 1.85, 0.14, 1.45, 0, 0, 0);
      stackGrid(b, 'archWhite', 0, 0.14, 0, 0.52, 0.2, 0.42, 3, 3, 5, 0.04);
      b.boxBase('teal', 1.68, 0.05, 1.36, 0, 1.26, 0);
      break;
    }
  }
}
