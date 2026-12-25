import type { ModelBuilder } from '../objectsBuilder';
import {
  beamFrame,
  cabinet,
  chassis,
  conveyor,
  cyclone,
  drumX,
  fanHousing,
  flange,
  furnace,
  gauge,
  hollowCyl,
  hopper,
  insulator,
  ladder,
  motor,
  pipe,
  skid,
  stackGrid,
} from './processHelpers';

export function buildMaterialsControlModel(b: ModelBuilder, index: number): void {
  switch (index) {
    case 160: {
      // Стекловаренная печь
      furnace(b, 'cardboardDark', 'headlight', 0, 0, 0, 2.35, 1.55, 1.55, 1.25);
      b.cylinder('archLight', 0.78, 0.78, 2.38, 12, { x: 0, y: 1.72, z: 0, rz: Math.PI * 0.5 });
      for (const sx of [-1.28, 1.28]) b.boxBase('archPlinth', 0.45, 1.35, 1.25, sx, 0.16, 0);
      break;
    }
    case 161: {
      // Флоат-ванна
      skid(b, 3.45, 1.65, 0.14);
      b.boxBase('darkSteel', 2.85, 0.85, 1.35, -0.15, 0.14, 0);
      b.boxBase('archLight', 2.75, 0.42, 1.25, -0.15, 0.99, 0);
      for (let i = -3; i <= 3; i++) b.boxBase('industrialOrange', 0.14, 0.24, 1.48, -0.15 + i * 0.36, 0.72, 0);
      b.box('tealLight', 0.95, 0.05, 0.95, { x: 1.35, y: 0.68, z: 0 });
      break;
    }
    case 162: {
      // Стеклодувная машина (IS-машина)
      skid(b, 3.15, 1.55, 0.14);
      for (let i = 0; i < 4; i++) {
        const sx = -1.05 + i * 0.65;
        b.boxBase('deepBlue', 0.52, 1.35, 0.88, sx, 0.14, -0.18);
        b.cylinder('industrialOrange', 0.14, 0.18, 0.42, 10, { x: sx, y: 1.7, z: -0.18 });
      }
      conveyor(b, 'darkSteel', 'steel', 0, 0.52, 0.48, 2.85, 0.36, 0, true);
      for (let i = -4; i <= 4; i++) b.cylinder('tealLight', 0.055, 0.065, 0.24, 8, { x: i * 0.28, y: 0.72, z: 0.48 });
      break;
    }
    case 163: {
      // Стеллаж листового стекла (пирамида)
      b.boxBase('deepBlue', 2.45, 0.16, 1.65, 0, 0, 0);
      for (const sx of [-0.95, 0, 0.95]) {
        pipe(b, 'safetyYellow', sx, 0.16, -0.68, sx, 1.95, -0.06, 0.055);
        pipe(b, 'safetyYellow', sx, 0.16, 0.68, sx, 1.95, 0.06, 0.055);
      }
      pipe(b, 'safetyYellow', -1.05, 1.95, 0, 1.05, 1.95, 0, 0.06);
      b.box('tealLight', 2.15, 1.62, 0.08, { x: 0, y: 1.04, z: 0.38, rx: -0.32 });
      b.box('darkGlass', 2.15, 1.62, 0.08, { x: 0, y: 1.04, z: -0.38, rx: 0.32 });
      break;
    }
    case 164: {
      // Пресс плитки
      skid(b, 2.75, 1.65, 0.16);
      beamFrame(b, 'deepBlue', -0.25, 0.16, 0, 1.65, 2.25, 1.25, 0.14);
      b.cylinder('safetyYellow', 0.36, 0.36, 0.62, 14, { x: -0.25, y: 2.08, z: 0 });
      b.boxBase('industrialOrange', 1.15, 0.24, 0.92, -0.25, 1.38, 0);
      b.boxBase('darkSteel', 1.22, 0.48, 0.98, -0.25, 0.16, 0);
      conveyor(b, 'steel', 'archLight', 0.88, 0.68, 0, 1.05, 0.78, 0, true);
      b.boxBase('cardboard', 0.38, 0.05, 0.38, 1.05, 0.76, 0);
      break;
    }
    case 165: {
      // Глазуровочная линия
      skid(b, 3.25, 1.55, 0.14);
      conveyor(b, 'steel', 'archLight', 0, 0.78, 0, 3.0, 0.75, 0, true);
      b.boxBase('archWhite', 1.15, 0.98, 1.02, 0, 0.78, 0);
      b.box('darkGlass', 0.75, 0.45, 0.04, { x: 0, y: 1.32, z: 0.52 });
      b.cylinder('teal', 0.28, 0.28, 0.85, 12, { x: -0.85, y: 0.56, z: -0.52 });
      pipe(b, 'steel', -0.85, 0.98, -0.52, 0, 1.55, 0, 0.04);
      break;
    }
    case 166: {
      // Туннельная печь
      b.boxBase('archPlinth', 3.45, 0.14, 1.85, 0, 0, 0);
      for (const sz of [-0.62, 0.62]) b.boxBase('cardboardDark', 3.15, 1.45, 0.28, 0, 0.14, sz);
      b.boxBase('archLight', 3.15, 0.32, 1.52, 0, 1.59, 0);
      for (const sz of [-0.32, 0.32]) b.boxBase('darkSteel', 3.35, 0.06, 0.07, 0, 0.14, sz);
      for (let i = -2; i <= 2; i++) b.cylinder('industrialOrange', 0.08, 0.08, 0.42, 8, { x: i * 0.55, y: 2.12, z: 0 });
      b.cylinder('darkSteel', 0.22, 0.26, 0.92, 12, { x: -1.15, y: 2.35, z: 0 });
      break;
    }
    case 167: {
      // Форма керамики
      b.boxBase('darkSteel', 1.95, 0.12, 1.45, 0, 0, 0);
      for (const sx of [-0.78, 0.78]) for (const sz of [-0.52, 0.52]) b.boxBase('darkSteel', 0.09, 0.68, 0.09, sx, 0.12, sz);
      b.boxBase('wood', 1.85, 0.1, 1.35, 0, 0.78, 0);
      b.boxBase('archWhite', 0.62, 0.82, 0.85, -0.34, 0.88, 0);
      b.boxBase('archLight', 0.62, 0.82, 0.85, 0.34, 0.88, 0);
      b.cylinder('industrialOrange', 0.18, 0.08, 0.22, 12, { x: 0, y: 1.8, z: 0 });
      for (const sz of [-0.44, 0.44]) b.box('deepBlue', 0.48, 0.1, 0.06, { x: 0, y: 1.28, z: sz });
      break;
    }
    case 168: {
      // Вагонетка обжига
      for (const sz of [-0.48, 0.48]) b.boxBase('darkSteel', 2.45, 0.07, 0.08, 0, 0, sz);
      chassis(b, 0, 0, 2.05, 1.02, 0.2, 2);
      b.boxBase('cardboardDark', 1.95, 0.26, 1.15, 0, 0.42, 0);
      beamFrame(b, 'archLight', 0, 0.68, 0, 1.75, 1.18, 0.95, 0.07);
      stackGrid(b, 'industrialOrange', 0, 0.72, 0, 0.32, 0.18, 0.26, 4, 3, 4, 0.06);
      break;
    }
    case 169: {
      // Палета плитки
      b.boxBase('wood', 1.85, 0.14, 1.45, 0, 0, 0);
      stackGrid(b, 'cardboard', 0, 0.14, 0, 0.48, 0.14, 0.56, 3, 2, 6, 0.05);
      for (const sx of [-0.78, 0.78]) for (const sz of [-0.58, 0.58]) b.boxBase('safetyYellow', 0.07, 1.02, 0.07, sx, 0.14, sz);
      break;
    }
    case 170: {
      // Приёмный бункер щебня
      b.boxBase('archPlinth', 2.65, 0.14, 2.05, 0, 0, 0);
      hopper(b, 'deepBlue', 0, 0.14, 0, 1.15, 0.45, 1.35, 0.85, 4);
      b.cone('archPlinth', 0.78, 0.42, 10, { x: 0, y: 2.38, z: 0 });
      b.box('industrialOrange', 1.25, 0.28, 0.68, { x: 0.42, y: 0.62, z: 0, rz: -0.12 });
      break;
    }
    case 171: {
      // Сырьевая мельница (вертикальная валковая)
      b.cylinder('archPlinth', 1.05, 1.12, 0.2, 16, { x: 0, y: 0.1, z: 0 });
      b.cylinder('archLight', 0.88, 0.88, 1.85, 16, { x: 0, y: 1.12, z: 0 });
      b.cylinder('deepBlue', 0.72, 0.92, 0.85, 16, { x: 0, y: 2.48, z: 0 });
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        pipe(b, 'safetyYellow', Math.cos(a) * 1.12, 0.35, Math.sin(a) * 1.12, Math.cos(a) * 0.92, 1.45, Math.sin(a) * 0.92, 0.11);
      }
      pipe(b, 'steel', 0, 2.9, 0, 0, 3.45, 0, 0.22);
      break;
    }
    case 172: {
      // Вращающаяся печь
      b.boxBase('archPlinth', 3.45, 0.16, 1.55, 0, 0, 0);
      for (const sx of [-0.95, 0.95]) b.boxBase('darkSteel', 0.36, 0.78, 1.15, sx, 0.16, 0);
      b.cylinder('industrialOrange', 0.56, 0.56, 2.95, 18, { x: 0, y: 1.25, z: 0, rz: Math.PI * 0.5 - 0.08 });
      for (const sx of [-0.95, 0.95]) {
        b.cylinder('steel', 0.66, 0.66, 0.18, 18, { x: sx, y: 1.25 - sx * 0.08, z: 0, rz: Math.PI * 0.5 - 0.08 });
      }
      b.boxBase('deepBlue', 0.52, 1.45, 1.05, 1.42, 0.16, 0);
      break;
    }
    case 173: {
      // Колосниковый холодильник
      skid(b, 3.25, 1.75, 0.14);
      b.boxBase('archLight', 2.85, 1.18, 1.25, 0, 0.68, 0);
      for (let i = -2; i <= 2; i++) {
        fanHousing(b, 'deepBlue', i * 0.56, 0.42, 0.68, 0.2, 0.26);
      }
      b.cylinder('darkSteel', 0.28, 0.34, 0.85, 12, { x: -0.75, y: 2.28, z: 0 });
      break;
    }
    case 174: {
      // Силос цемента
      for (const sx of [-0.62, 0.62]) for (const sz of [-0.62, 0.62]) b.boxBase('darkSteel', 0.14, 1.35, 0.14, sx, 0, sz);
      b.cylinder('archWhite', 0.84, 0.24, 0.85, 18, { x: 0, y: 1.18, z: 0 });
      b.cylinder('archWhite', 0.84, 0.84, 1.95, 18, { x: 0, y: 2.58, z: 0 });
      b.cylinder('deepBlue', 0.34, 0.34, 0.35, 12, { x: 0, y: 3.72, z: 0 });
      ladder(b, 'safetyYellow', 0, 0, 3.55, 0.9, 0.22, 'z');
      break;
    }
    case 175: {
      // Весы заполнителей
      b.boxBase('archPlinth', 2.65, 0.12, 1.55, 0, 0, 0);
      beamFrame(b, 'safetyYellow', 0, 0.12, 0, 2.35, 1.85, 1.25, 0.09);
      hopper(b, 'steel', 0, 0.95, 0, 0.72, 0.34, 0.85, 0, 4);
      conveyor(b, 'deepBlue', 'rubber', 0, 0.52, 0, 2.25, 0.65, 0, false);
      b.box('darkGlass', 0.46, 0.26, 0.06, { x: 0.95, y: 1.52, z: 0.65 });
      break;
    }
    case 176: {
      // Бетонный узел (БСУ)
      beamFrame(b, 'deepBlue', -0.35, 0, 0, 1.85, 1.75, 1.55, 0.12);
      b.boxBase('archWhite', 1.75, 1.15, 1.45, -0.35, 1.75, 0);
      hopper(b, 'safetyYellow', -0.35, 0.95, 0, 0.58, 0.24, 0.82, 0, 4);
      b.cylinder('archLight', 0.45, 0.45, 2.65, 14, { x: 1.12, y: 2.05, z: 0 });
      b.cylinder('archLight', 0.45, 0.16, 0.55, 14, { x: 1.12, y: 0.48, z: 0 });
      pipe(b, 'steel', 1.12, 0.72, 0, 0.25, 2.35, 0, 0.09);
      break;
    }
    case 177: {
      // Бетононасос
      chassis(b, 0, 0, 2.85, 1.32, 0.28, 2);
      b.boxBase('safetyYellow', 1.55, 0.88, 1.12, 0.38, 0.48, 0);
      hopper(b, 'industrialOrange', -0.95, 0.52, 0, 0.58, 0.28, 0.72, 0, 4);
      for (const sz of [-0.22, 0.22]) b.cylinder('steel', 0.11, 0.11, 0.85, 10, { x: -0.25, y: 0.68, z: sz, rz: Math.PI * 0.5 });
      pipe(b, 'medicalRed', -1.25, 0.65, 0, -1.65, 0.95, 0, 0.09);
      break;
    }
    case 178: {
      // Форма ЖБИ
      b.boxBase('archPlinth', 3.05, 0.12, 1.85, 0, 0, 0);
      b.boxBase('deepBlue', 2.75, 0.48, 1.52, 0, 0.12, 0);
      b.boxBase('archLight', 2.48, 0.36, 1.25, 0, 0.26, 0);
      for (let i = -4; i <= 4; i++) b.boxBase('darkSteel', 0.03, 0.03, 1.18, i * 0.26, 0.63, 0);
      for (let j = -2; j <= 2; j++) b.boxBase('darkSteel', 2.38, 0.03, 0.03, 0, 0.65, j * 0.24);
      break;
    }
    case 179: {
      // Пакет бетонных плит
      for (let l = 0; l < 4; l++) {
        const y = l * 0.32;
        for (const sx of [-1.05, 1.05]) b.boxBase('wood', 0.14, 0.08, 1.38, sx, y, 0);
        b.boxBase('archLight', 2.95, 0.22, 1.35, 0, y + 0.08, 0);
        for (let i = -2; i <= 2; i++) {
          b.cylinder('darkSteel', 0.065, 0.065, 2.98, 8, { x: 0, y: y + 0.19, z: i * 0.24, rz: Math.PI * 0.5 });
        }
      }
      break;
    }
    case 180: {
      // Рукавный фильтр
      beamFrame(b, 'darkSteel', 0, 0, 0, 2.25, 1.25, 1.65, 0.1);
      hopper(b, 'deepBlue', 0, 0.32, 0, 1.08, 0.28, 0.95, 0, 4);
      b.boxBase('archWhite', 2.15, 1.85, 1.55, 0, 1.25, 0);
      b.boxBase('deepBlue', 2.22, 0.24, 1.62, 0, 3.1, 0);
      pipe(b, 'safetyYellow', -1.05, 3.42, 0, 1.05, 3.42, 0, 0.08);
      ladder(b, 'safetyYellow', 0.85, 0, 3.15, 0.86, 0.22, 'z');
      break;
    }
    case 181: {
      // Циклон пыли
      beamFrame(b, 'darkSteel', 0, 0, 0, 1.65, 2.15, 1.65, 0.1);
      cyclone(b, 'industrialOrange', 'steel', 0, 0.72, 0, 0.64, 1.15, 1.25);
      b.boxBase('darkSteel', 0.78, 0.62, 0.78, 0, 0, 0);
      break;
    }
    case 182: {
      // Электрофильтр
      beamFrame(b, 'darkSteel', 0, 0, 0, 3.15, 1.05, 1.85, 0.1);
      for (const sx of [-0.95, 0, 0.95]) hopper(b, 'steel', sx, 0.22, 0, 0.48, 0.16, 0.85, 0, 4);
      b.boxBase('archLight', 2.85, 1.65, 1.75, 0, 1.05, 0);
      for (const sx of [-0.85, 0, 0.85]) {
        b.boxBase('deepBlue', 0.45, 0.35, 0.45, sx, 2.7, 0);
        insulator(b, sx, 3.05, 0, 0.32, 0.06, 3);
      }
      b.cylinder('steel', 0.38, 0.65, 0.42, 4, { x: -1.62, y: 1.85, z: 0, rz: Math.PI * 0.5, rx: Math.PI * 0.25 });
      break;
    }
    case 183: {
      // Мокрый скруббер
      skid(b, 2.55, 1.65, 0.14);
      b.cylinder('teal', 0.62, 0.62, 2.45, 16, { x: 0.38, y: 1.38, z: 0 });
      b.cylinder('steel', 0.26, 0.26, 0.75, 12, { x: 0.38, y: 2.95, z: 0 });
      b.cylinder('deepBlue', 0.36, 0.18, 0.65, 12, { x: -0.78, y: 1.75, z: 0 });
      b.cylinder('deepBlue', 0.18, 0.36, 0.65, 12, { x: -0.78, y: 1.1, z: 0 });
      pipe(b, 'steel', -0.78, 0.78, 0, 0.15, 0.78, 0, 0.16);
      break;
    }
    case 184: {
      b.boxBase('darkSteel', 0.43, 0.41, 0.35, -0.68, 0.076, 0);
      b.boxBase('darkSteel', 0.59, 0.29, 0.42, 0.25, 0.076, 0);
      // Радиальный вентилятор
      skid(b, 2.15, 1.55, 0.14);
      fanHousing(b, 'deepBlue', 0.25, 0.92, 0, 0.68, 0.58);
      flange(b, 'steel', 0.62, 1.8, 0, 0.36, 0.06, 'y');
      motor(b, 'teal', -0.68, 0.65, 0, 0.26, 0.68, 'x');
      b.cylinder('safetyYellow', 0.14, 0.14, 0.36, 10, { x: -0.18, y: 0.75, z: 0, rz: Math.PI * 0.5 });
      break;
    }
    case 185: {
      // Осевой вентилятор
      skid(b, 1.85, 1.55, 0.14);
      hollowCyl(b, 'teal', 0.68, 0.68, 0.6, 0.6, 1.05, 18, { x: 0, y: 0.95, z: 0, rz: Math.PI * 0.5 });
      for (const sx of [-0.52, 0.52]) flange(b, 'steel', sx, 0.95, 0, 0.78, 0.06, 'x');
      b.cylinder('deepBlue', 0.22, 0.22, 0.68, 12, { x: 0, y: 0.95, z: 0, rz: Math.PI * 0.5 });
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        b.box('safetyYellow', 0.08, 0.42, 0.14, { x: 0.12, y: 0.95 + Math.cos(a) * 0.32, z: Math.sin(a) * 0.32, rx: a + 0.4 });
      }
      break;
    }
    case 186: {
      // Приточная установка (AHU)
      skid(b, 3.35, 1.55, 0.14);
      b.boxBase('archWhite', 3.05, 1.48, 1.28, 0, 0.14, 0);
      for (const sx of [-0.75, 0, 0.75]) b.boxBase('deepBlue', 0.06, 1.48, 1.31, sx, 0.14, 0);
      for (let i = 0; i < 5; i++) b.box('darkSteel', 0.05, 0.12, 1.05, { x: -1.55, y: 0.45 + i * 0.22, z: 0 });
      b.boxBase('steel', 0.75, 0.52, 0.75, 1.05, 1.62, 0);
      break;
    }
    case 187: {
      // Воздуховод с отводом
      b.boxBase('archPlinth', 2.45, 0.12, 1.95, 0, 0, 0);
      for (const sx of [-0.65, 0.45]) b.boxBase('darkSteel', 0.08, 0.85, 0.85, sx, 0.12, -0.25);
      b.boxBase('steel', 1.75, 0.78, 0.78, -0.25, 0.95, -0.25);
      b.boxBase('steel', 0.78, 0.78, 1.35, 0.25, 0.95, 0.42);
      b.boxBase('deepBlue', 0.08, 0.88, 0.88, -1.14, 0.9, -0.25);
      b.boxBase('deepBlue', 0.88, 0.88, 0.08, 0.25, 0.9, 1.12);
      break;
    }
    case 188: {
      // Шумоглушитель
      skid(b, 2.45, 1.55, 0.14);
      b.boxBase('steel', 1.95, 1.25, 1.25, 0, 0.25, 0);
      for (const sx of [-0.98, 0.98]) b.boxBase('deepBlue', 0.08, 1.38, 1.38, sx, 0.19, 0);
      for (let i = -2; i <= 2; i++) {
        b.boxBase('archWhite', 1.85, 1.1, 0.12, 0, 0.32, i * 0.24);
      }
      break;
    }
    case 189: {
      // Зонт аспирации
      beamFrame(b, 'darkSteel', 0, 0, 0, 2.45, 1.85, 1.75, 0.09);
      b.cylinder('steel', 0.38, 1.28, 0.85, 4, { x: 0, y: 2.25, z: 0, ry: Math.PI * 0.25 });
      b.cylinder('deepBlue', 0.34, 0.34, 0.95, 12, { x: 0, y: 3.12, z: 0 });
      flange(b, 'steel', 0, 3.6, 0, 0.44, 0.06, 'y');
      break;
    }
    case 190: {
      // Манометр
      b.boxBase('archPlinth', 1.15, 0.14, 1.15, 0, 0, 0);
      b.cylinder('steel', 0.12, 0.16, 0.55, 8, { x: 0, y: 0.42, z: 0 });
      gauge(b, 0, 0.68, 0, 0.62, 0.36);
      break;
    }
    case 191: {
      for (const x of [-0.43, 0.43]) b.boxBase('darkSteel', 0.13, 0.38, 0.28, x, 0.14, 0);
      // Расходомер
      b.boxBase('archPlinth', 1.95, 0.14, 1.25, 0, 0, 0);
      b.cylinder('deepBlue', 0.22, 0.22, 1.25, 14, { x: 0, y: 0.68, z: 0, rz: Math.PI * 0.5 });
      for (const sx of [-0.62, 0.62]) flange(b, 'steel', sx, 0.68, 0, 0.36, 0.08, 'x');
      b.cylinder('steel', 0.08, 0.08, 0.42, 10, { x: 0, y: 1.05, z: 0 });
      b.boxBase('industrialOrange', 0.52, 0.48, 0.42, 0, 1.25, 0);
      b.box('darkGlass', 0.36, 0.24, 0.04, { x: 0, y: 1.52, z: 0.22 });
      break;
    }
    case 192: {
      // Термопара
      b.boxBase('archPlinth', 1.25, 0.14, 1.25, 0, 0, 0);
      flange(b, 'steel', 0, 0.58, 0, 0.38, 0.1, 'y');
      b.cylinder('steel', 0.06, 0.06, 1.35, 10, { x: 0, y: 0.82, z: 0 });
      for (let i = 0; i < 4; i++) b.cylinder('darkSteel', 0.16, 0.16, 0.04, 12, { x: 0, y: 1.05 + i * 0.12, z: 0 });
      b.cylinder('deepBlue', 0.24, 0.24, 0.38, 14, { x: 0, y: 1.68, z: 0 });
      b.cylinder('industrialOrange', 0.26, 0.26, 0.1, 14, { x: 0, y: 1.9, z: 0 });
      pipe(b, 'steel', 0.24, 1.68, 0, 0.55, 1.68, 0, 0.045);
      break;
    }
    case 193: {
      // Уровнемер (радарный)
      b.boxBase('archPlinth', 1.45, 0.14, 1.45, 0, 0, 0);
      b.cylinder('darkSteel', 0.52, 0.52, 0.12, 16, { x: 0, y: 1.15, z: 0 });
      for (const sx of [-0.45, 0.45]) b.boxBase('darkSteel', 0.08, 1.02, 0.08, sx, 0.14, 0);
      b.cylinder('steel', 0.12, 0.34, 0.62, 14, { x: 0, y: 0.78, z: 0 });
      b.cylinder('steel', 0.1, 0.1, 0.42, 12, { x: 0, y: 1.42, z: 0 });
      b.cylinder('safetyYellow', 0.28, 0.28, 0.42, 14, { x: 0, y: 1.82, z: 0 });
      b.box('darkGlass', 0.26, 0.22, 0.05, { x: 0, y: 1.85, z: 0.28 });
      break;
    }
    case 194: {
      // Датчик вибрации
      b.boxBase('archPlinth', 1.55, 0.14, 1.25, 0, 0, 0);
      b.boxBase('darkSteel', 0.95, 0.52, 0.75, -0.15, 0.14, 0);
      b.cylinder('steel', 0.24, 0.24, 0.85, 14, { x: -0.15, y: 0.65, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('safetyYellow', 0.16, 0.18, 0.48, 6, { x: -0.15, y: 1.14, z: 0 });
      b.cylinder('steel', 0.09, 0.09, 0.24, 10, { x: -0.15, y: 1.48, z: 0 });
      pipe(b, 'rubber', -0.15, 1.58, 0, 0.55, 1.18, 0, 0.03);
      b.boxBase('deepBlue', 0.38, 0.48, 0.32, 0.55, 0.72, 0);
      break;
    }
    case 195: {
      for (const x of [-0.39, 0.39]) b.boxBase('darkSteel', 0.15, 0.33, 0.23, x, 0.14, 0);
      // Пневмопривод
      b.boxBase('archPlinth', 1.85, 0.14, 1.25, 0, 0, 0);
      b.cylinder('deepBlue', 0.18, 0.18, 1.15, 14, { x: 0, y: 0.58, z: 0, rz: Math.PI * 0.5 });
      for (const sx of [-0.58, 0.58]) flange(b, 'steel', sx, 0.58, 0, 0.3, 0.07, 'x');
      b.cylinder('steel', 0.1, 0.1, 0.36, 10, { x: 0, y: 0.94, z: 0 });
      drumX(b, 'archLight', 0, 1.32, 0, 0.28, 1.05, true);
      b.boxBase('safetyYellow', 0.24, 0.24, 0.24, 0, 1.6, 0);
      b.boxBase('industrialOrange', 0.32, 0.24, 0.18, 0, 1.22, 0.34);
      break;
    }
    case 196: {
      // Операторская панель (HMI)
      b.boxBase('darkSteel', 0.95, 0.12, 0.85, 0, 0, 0);
      b.cylinder('steel', 0.1, 0.12, 1.25, 12, { x: 0, y: 0.74, z: -0.1 });
      b.box('archWhite', 1.18, 0.82, 0.22, { x: 0, y: 1.58, z: 0.05, rx: -0.32 });
      b.box('darkGlass', 0.96, 0.56, 0.04, { x: 0, y: 1.62, z: 0.16, rx: -0.32 });
      b.box('tealLight', 0.42, 0.18, 0.05, { x: -0.18, y: 1.68, z: 0.17, rx: -0.32 });
      b.cylinder('medicalRed', 0.07, 0.07, 0.08, 10, { x: 0.38, y: 1.28, z: 0.24, rx: 1.2 });
      break;
    }
    case 197: {
      // Шкаф ПЛК
      b.boxBase('archPlinth', 1.45, 0.12, 1.15, 0, 0, 0);
      cabinet(b, 'archLight', 'teal', 0, 0.12, 0, 1.15, 2.25, 0.85, false);
      b.box('darkGlass', 0.85, 1.55, 0.04, { x: 0, y: 1.38, z: 0.44 });
      for (let row = 0; row < 3; row++) {
        b.box('steel', 0.76, 0.05, 0.04, { x: 0, y: 0.92 + row * 0.44, z: 0.45 });
        for (let col = -2; col <= 2; col++) {
          b.box(col === -2 ? 'safetyYellow' : 'deepBlue', 0.12, 0.26, 0.06, { x: col * 0.15, y: 0.92 + row * 0.44, z: 0.46 });
        }
      }
      break;
    }
    case 198: {
      // Световая колонна
      b.cylinder('darkSteel', 0.42, 0.46, 0.14, 14, { x: 0, y: 0.07, z: 0 });
      b.cylinder('steel', 0.07, 0.08, 1.55, 12, { x: 0, y: 0.92, z: 0 });
      b.cylinder('darkSteel', 0.18, 0.18, 0.16, 14, { x: 0, y: 1.76, z: 0 });
      const segs: Array<'archWhite' | 'tealLight' | 'safetyYellow' | 'medicalRed'> = ['archWhite', 'tealLight', 'safetyYellow', 'medicalRed'];
      segs.forEach((mat, i) => {
        b.cylinder(mat, 0.16, 0.16, 0.26, 14, { x: 0, y: 1.98 + i * 0.28, z: 0 });
      });
      b.cylinder('darkSteel', 0.17, 0.17, 0.12, 14, { x: 0, y: 3.04, z: 0 });
      break;
    }
    case 199: {
      // Пульт диспетчера
      b.boxBase('darkSteel', 2.85, 0.12, 1.35, 0, 0, 0);
      b.boxBase('archWhite', 2.65, 0.85, 0.98, 0, 0.12, -0.05);
      b.boxBase('navyDark', 2.75, 0.1, 1.15, 0, 0.97, 0.05);
      for (const [sx, ry] of [
        [-0.85, 0.26],
        [0, 0],
        [0.85, -0.26],
      ] as const) {
        b.box('darkSteel', 0.76, 0.52, 0.08, { x: sx, y: 1.42, z: -0.28, ry });
        b.box('darkGlass', 0.68, 0.44, 0.09, { x: sx, y: 1.42, z: -0.27, ry });
        b.box('tealLight', 0.44, 0.16, 0.1, { x: sx, y: 1.46, z: -0.26, ry });
      }
      b.boxBase('darkSteel', 0.65, 0.06, 0.26, 0, 1.07, 0.32);
      b.cylinder('medicalRed', 0.06, 0.06, 0.07, 10, { x: 0.92, y: 1.1, z: 0.32 });
      break;
    }
  }
}
