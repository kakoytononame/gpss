import type { ModelBuilder } from '../objectsBuilder';
import {
  basin,
  beamFrame,
  cabinet,
  finBank,
  flange,
  gauge,
  handwheel,
  hollowCyl,
  insulator,
  ladder,
  motor,
  pipe,
  pumpVolute,
  railing,
  skid,
  torus,
  vesselX,
  vesselY,
} from './processHelpers';

export function buildUtilitiesModel(b: ModelBuilder, index: number): void {
  switch (index) {
    case 40: {
      // Фланцевый отвод 90°
      b.boxBase('archPlinth', 1.75, 0.14, 1.55, 0, 0, 0);
      b.boxBase('darkSteel', 0.24, 0.36, 0.34, -0.35, 0.14, 0);
      torus(b, 'deepBlue', 0.68, 0.22, Math.PI * 0.5, { x: -0.52, y: 0.48, z: 0 }, 12, 16);
      flange(b, 'steel', 0.16, 0.48, 0, 0.36, 0.09, 'y');
      flange(b, 'steel', -0.52, 1.16, 0, 0.36, 0.09, 'x');
      break;
    }
    case 41: {
      // Тройник трубопровода
      b.boxBase('archPlinth', 2.0, 0.14, 1.55, 0, 0, 0);
      b.boxBase('darkSteel', 0.3, 0.45, 0.3, 0, 0.14, 0);
      b.cylinder('deepBlue', 0.22, 0.22, 1.48, 14, { x: 0, y: 0.78, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('deepBlue', 0.2, 0.2, 0.72, 14, { x: 0, y: 0.78, z: 0.36, rx: Math.PI * 0.5 });
      for (const sx of [-0.74, 0.74]) flange(b, 'steel', sx, 0.78, 0, 0.36, 0.09, 'x');
      flange(b, 'steel', 0, 0.78, 0.72, 0.34, 0.09, 'z');
      break;
    }
    case 42: {
      // Крестовина труб
      b.boxBase('archPlinth', 1.95, 0.14, 1.95, 0, 0, 0);
      b.boxBase('darkSteel', 0.34, 0.45, 0.34, 0, 0.14, 0);
      b.cylinder('teal', 0.21, 0.21, 1.48, 14, { x: 0, y: 0.78, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('teal', 0.21, 0.21, 1.48, 14, { x: 0, y: 0.78, z: 0, rx: Math.PI * 0.5 });
      b.sphere('teal', 0.28, 12, 8, { x: 0, y: 0.78, z: 0 });
      for (const s of [-0.74, 0.74]) {
        flange(b, 'steel', s, 0.78, 0, 0.34, 0.09, 'x');
        flange(b, 'steel', 0, 0.78, s, 0.34, 0.09, 'z');
      }
      break;
    }
    case 43: {
      // Переход диаметра
      b.boxBase('archPlinth', 2.0, 0.14, 1.35, 0, 0, 0);
      b.boxBase('darkSteel', 0.22, 0.42, 0.48, -0.5, 0.14, 0);
      b.boxBase('darkSteel', 0.22, 0.56, 0.32, 0.5, 0.14, 0);
      b.cylinder('industrialOrange', 0.32, 0.16, 1.35, 16, { x: 0, y: 0.82, z: 0, rz: Math.PI * 0.5 });
      flange(b, 'steel', -0.68, 0.82, 0, 0.46, 0.09, 'x');
      flange(b, 'steel', 0.68, 0.82, 0, 0.28, 0.09, 'x');
      break;
    }
    case 44: {
      // Сильфонный компенсатор
      b.boxBase('archPlinth', 2.0, 0.14, 1.35, 0, 0, 0);
      for (const sx of [-0.62, 0.62]) {
        b.boxBase('darkSteel', 0.16, 0.45, 0.48, sx, 0.14, 0);
        flange(b, 'deepBlue', sx, 0.82, 0, 0.42, 0.09, 'x');
      }
      b.cylinder('steel', 0.24, 0.24, 1.24, 16, { x: 0, y: 0.82, z: 0, rz: Math.PI * 0.5 });
      for (let i = -4; i <= 4; i++) {
        b.cylinder('archWhite', 0.31, 0.31, 0.06, 16, { x: i * 0.11, y: 0.82, z: 0, rz: Math.PI * 0.5 });
      }
      for (const sy of [-0.34, 0.34]) {
        for (const sz of [-0.34, 0.34]) pipe(b, 'safetyYellow', -0.68, 0.82 + sy, sz, 0.68, 0.82 + sy, sz, 0.025);
      }
      break;
    }
    case 45: {
      // Шаровой кран
      b.boxBase('archPlinth', 1.95, 0.14, 1.35, 0, 0, 0);
      b.boxBase('darkSteel', 0.28, 0.42, 0.38, 0, 0.14, 0);
      b.cylinder('deepBlue', 0.2, 0.2, 1.32, 14, { x: 0, y: 0.78, z: 0, rz: Math.PI * 0.5 });
      b.sphere('deepBlue', 0.38, 14, 10, { x: 0, y: 0.78, z: 0 });
      for (const sx of [-0.66, 0.66]) flange(b, 'steel', sx, 0.78, 0, 0.34, 0.09, 'x');
      b.cylinder('steel', 0.09, 0.11, 0.44, 10, { x: 0, y: 1.28, z: 0 });
      b.box('safetyYellow', 0.82, 0.09, 0.12, { x: 0.32, y: 1.52, z: 0 });
      break;
    }
    case 46: {
      for (const x of [-0.51, 0.51]) b.boxBase('darkSteel', 0.12, 0.46, 0.24, x, 0.14, 0);
      // Обратный клапан
      b.boxBase('archPlinth', 2.0, 0.14, 1.35, 0, 0, 0);
      b.cylinder('teal', 0.2, 0.2, 1.38, 14, { x: 0, y: 0.75, z: 0, rz: Math.PI * 0.5 });
      for (const sx of [-0.69, 0.69]) flange(b, 'steel', sx, 0.75, 0, 0.34, 0.09, 'x');
      b.cylinder('teal', 0.32, 0.34, 0.58, 14, { x: 0, y: 0.92, z: 0, rz: -0.35 });
      b.cylinder('darkSteel', 0.38, 0.38, 0.09, 14, { x: 0.1, y: 1.2, z: 0, rz: -0.35 });
      b.box('safetyYellow', 0.45, 0.08, 0.04, { x: -0.05, y: 0.75, z: 0.24 });
      b.cone('safetyYellow', 0.12, 0.22, 4, { x: 0.24, y: 0.75, z: 0.24, rz: -Math.PI * 0.5 });
      break;
    }
    case 47: {
      for (const x of [-0.47, 0.47]) b.boxBase('darkSteel', 0.12, 0.41, 0.22, x, 0.14, 0);
      // Регулятор давления
      b.boxBase('archPlinth', 2.0, 0.14, 1.35, 0, 0, 0);
      b.cylinder('deepBlue', 0.18, 0.18, 1.38, 14, { x: 0, y: 0.68, z: 0, rz: Math.PI * 0.5 });
      for (const sx of [-0.69, 0.69]) flange(b, 'steel', sx, 0.68, 0, 0.32, 0.08, 'x');
      b.cylinder('steel', 0.08, 0.12, 0.52, 10, { x: 0, y: 1.05, z: 0 });
      b.cylinder('industrialOrange', 0.44, 0.44, 0.18, 16, { x: 0, y: 1.38, z: 0 });
      b.cylinder('industrialOrange', 0.18, 0.24, 0.26, 12, { x: 0, y: 1.58, z: 0 });
      pipe(b, 'safetyYellow', 0.45, 0.68, 0.15, 0.45, 1.38, 0.15, 0.025);
      gauge(b, 0.45, 0.84, 0.18, 0.12, 0.16);
      break;
    }
    case 48: {
      for (const x of [-1, 1]) b.boxBase('darkSteel', 0.13, 0.48, 0.21, x, 0.073, -0.25);
      pipe(b, 'steel', 0, 0.62, -0.25, 0, 1.05, -0.25, 0.043);
      for (const x of [-0.36, 0.36]) pipe(b, 'steel', x, 0.62, 0.48, x, 0.92, 0.48, 0.035);
      // Узел байпаса
      skid(b, 2.8, 1.55, 0.14);
      pipe(b, 'deepBlue', -1.25, 0.62, -0.25, 1.25, 0.62, -0.25, 0.13);
      for (const sx of [-1.25, 1.25]) flange(b, 'steel', sx, 0.62, -0.25, 0.24, 0.06, 'x');
      handwheel(b, 'medicalRed', 0, 1.05, -0.25, 0.18, 'y');
      pipe(b, 'teal', -0.78, 0.62, -0.25, -0.78, 0.62, 0.48, 0.075);
      pipe(b, 'teal', 0.78, 0.62, -0.25, 0.78, 0.62, 0.48, 0.075);
      pipe(b, 'teal', -0.78, 0.62, 0.48, 0.78, 0.62, 0.48, 0.075);
      for (const sx of [-0.36, 0.36]) handwheel(b, 'safetyYellow', sx, 0.92, 0.48, 0.12, 'y');
      break;
    }
    case 49: {
      // Камера запуска скребка
      skid(b, 3.25, 1.45, 0.14);
      b.cylinder('safetyYellow', 0.32, 0.32, 1.65, 14, { x: -0.45, y: 0.85, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('safetyYellow', 0.32, 0.2, 0.42, 14, { x: 0.58, y: 0.85, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('deepBlue', 0.2, 0.2, 0.75, 14, { x: 1.15, y: 0.85, z: 0, rz: Math.PI * 0.5 });
      flange(b, 'darkSteel', -1.3, 0.85, 0, 0.4, 0.12, 'x');
      b.box('medicalRed', 0.08, 0.52, 0.1, { x: -1.38, y: 0.95, z: 0.18 });
      for (const sx of [-0.95, 0.15]) b.boxBase('darkSteel', 0.14, 0.58, 0.58, sx, 0.14, 0);
      pipe(b, 'steel', 0.2, 0.85, 0.22, 0.75, 0.45, 0.52, 0.065);
      gauge(b, -0.45, 1.17, 0, 0.11, 0.16);
      break;
    }
    case 50: {
      // Паровой коллектор
      skid(b, 3.15, 1.45, 0.14);
      vesselX(b, 'archWhite', 'steel', 0, 0.88, 0, 2.35, 0.34, true, 0.14);
      for (let i = -2; i <= 2; i++) {
        const sx = i * 0.48;
        pipe(b, 'industrialOrange', sx, 1.22, 0, sx, 1.72, 0, 0.065);
        flange(b, 'steel', sx, 1.74, 0, 0.13, 0.04, 'y');
        handwheel(b, 'medicalRed', sx, 1.48, 0.22, 0.1, 'z');
      }
      pipe(b, 'steel', 0.95, 0.54, 0, 0.95, 0.25, 0.45, 0.045);
      break;
    }
    case 51: {
      // Деаэратор
      skid(b, 3.1, 1.65, 0.14);
      vesselX(b, 'archWhite', 'deepBlue', 0, 0.98, 0, 1.95, 0.54, true, 0.14);
      b.cylinder('deepBlue', 0.38, 0.38, 1.35, 14, { x: -0.35, y: 2.15, z: 0 });
      b.sphere('steel', 0.38, 12, 8, { x: -0.35, y: 2.82, z: 0 });
      pipe(b, 'steel', -0.35, 3.2, 0, -0.35, 3.55, 0, 0.08);
      ladder(b, 'safetyYellow', 0.45, 0.14, 2.75, 0.56, 0.22, 'z');
      gauge(b, 0.65, 1.52, 0, 0.11, 0.15);
      break;
    }
    case 52: {
      // Экономайзер
      skid(b, 2.45, 1.75, 0.14);
      b.boxBase('darkSteel', 1.85, 2.05, 1.25, 0, 0.14, 0);
      for (let i = 0; i < 6; i++) {
        const y = 0.45 + i * 0.28;
        b.cylinder('industrialOrange', 0.07, 0.07, 2.15, 10, { x: 0, y, z: 0.32, rz: Math.PI * 0.5 });
        b.cylinder('industrialOrange', 0.07, 0.07, 2.15, 10, { x: 0, y, z: -0.32, rz: Math.PI * 0.5 });
      }
      b.cylinder('steel', 0.45, 0.62, 0.52, 4, { x: 0, y: 2.45, z: 0, ry: Math.PI * 0.25 });
      break;
    }
    case 53: {
      // Пункт теплоснабжения (ИТП)
      skid(b, 3.1, 1.8, 0.14);
      for (const sx of [-0.95, -0.22]) {
        finBank(b, 'deepBlue', 'steel', sx, 0.14, -0.28, 0.48, 1.28, 0.68, 7);
      }
      vesselY(b, 'medicalRed', 'medicalRed', 0.55, 0.14, -0.35, 0.85, 0.3, 0.18);
      for (const sx of [-0.65, 0.15]) pumpVolute(b, 'teal', 'steel', sx, 0.42, 0.42, 0.18);
      cabinet(b, 'archWhite', 'deepBlue', 1.15, 0.14, 0.2, 0.52, 1.45, 0.48, true);
      pipe(b, 'industrialOrange', -1.1, 1.25, -0.28, 0.55, 1.25, -0.28, 0.055);
      break;
    }
    case 54: {
      // Конденсатный бак
      skid(b, 2.55, 1.65, 0.14);
      vesselY(b, 'archLight', 'steel', -0.35, 0.14, 0, 1.55, 0.58, 0.24);
      pipe(b, 'steel', -0.35, 2.45, 0, -0.35, 3.05, 0, 0.07);
      for (const sz of [-0.32, 0.32]) {
        pumpVolute(b, 'deepBlue', 'steel', 0.72, 0.44, sz, 0.18);
        pipe(b, 'teal', 0.2, 0.44, sz, 0.55, 0.44, sz, 0.05);
      }
      pipe(b, 'safetyYellow', -0.35, 0.48, 0.64, -0.35, 1.85, 0.64, 0.03);
      break;
    }
    case 55: {
      // Питательный насос (многоступенчатый)
      skid(b, 3.15, 1.4, 0.16);
      motor(b, 'deepBlue', -0.82, 0.62, 0, 0.34, 1.05, 'x');
      b.cylinder('darkSteel', 0.11, 0.11, 0.32, 10, { x: -0.14, y: 0.62, z: 0, rz: Math.PI * 0.5 });
      for (let i = 0; i < 6; i++) {
        b.cylinder('steel', 0.28, 0.28, 0.14, 14, { x: 0.16 + i * 0.16, y: 0.62, z: 0, rz: Math.PI * 0.5 });
      }
      flange(b, 'darkSteel', 0.06, 0.62, 0, 0.36, 0.07, 'x');
      flange(b, 'darkSteel', 1.1, 0.62, 0, 0.36, 0.07, 'x');
      pipe(b, 'industrialOrange', 0.92, 0.9, 0, 0.92, 1.42, 0, 0.11);
      flange(b, 'steel', 0.92, 1.44, 0, 0.18, 0.05, 'y');
      break;
    }
    case 56: {
      // Тепловой насос
      skid(b, 2.85, 1.75, 0.14);
      b.boxBase('archWhite', 2.55, 0.72, 1.42, 0, 0.14, 0);
      b.box('teal', 2.35, 0.92, 0.12, { x: 0, y: 1.28, z: -0.45, rx: 0.28 });
      b.box('teal', 2.35, 0.92, 0.12, { x: 0, y: 1.28, z: 0.45, rx: -0.28 });
      b.boxBase('darkSteel', 2.55, 0.14, 1.44, 0, 1.72, 0);
      for (const sx of [-0.62, 0.62]) {
        hollowCyl(b, 'deepBlue', 0.44, 0.46, 0.38, 0.4, 0.28, 14, { x: sx, y: 2.0, z: 0 });
        b.box('steel', 0.72, 0.04, 0.12, { x: sx, y: 2.0, z: 0 });
      }
      break;
    }
    case 57: {
      // Тепловая сеть (П-образный компенсатор)
      for (const sx of [-1.25, 1.25]) {
        b.boxBase('archPlinth', 0.42, 0.18, 1.1, sx, 0, 0);
        b.boxBase('darkSteel', 0.14, 1.65, 0.85, sx, 0.18, 0);
      }
      for (const sz of [-0.28, 0.28]) {
        pipe(b, 'archLight', -1.65, 1.88, sz, -0.68, 1.88, sz, 0.12);
        pipe(b, 'archLight', 0.68, 1.88, sz, 1.65, 1.88, sz, 0.12);
        pipe(b, 'archLight', -0.68, 1.88, sz, -0.68, 3.05, sz, 0.12);
        pipe(b, 'archLight', 0.68, 1.88, sz, 0.68, 3.05, sz, 0.12);
        pipe(b, 'archLight', -0.68, 3.05, sz, 0.68, 3.05, sz, 0.12);
      }
      break;
    }
    case 58: {
      // Дымовая труба
      b.cylinder('archPlinth', 0.85, 0.96, 0.26, 16, { x: 0, y: 0.13, z: 0 });
      const bands: Array<[number, number, 'archWhite' | 'medicalRed']> = [
        [0.26, 0.72, 'archWhite'],
        [0.98, 0.72, 'medicalRed'],
        [1.7, 0.72, 'archWhite'],
        [2.42, 0.72, 'medicalRed'],
        [3.14, 0.72, 'archWhite'],
      ];
      bands.forEach(([y0, h, mat], idx) => {
        const rBot = 0.56 - idx * 0.06;
        const rTop = 0.56 - (idx + 1) * 0.06;
        b.cylinder(mat, rTop, rBot, h, 16, { x: 0, y: y0 + h * 0.5, z: 0 });
      });
      b.boxBase('darkSteel', 0.72, 0.52, 0.58, -0.65, 0.26, 0);
      ladder(b, 'darkSteel', 0, 0.26, 3.7, 0.58, 0.2, 'z');
      break;
    }
    case 59: {
      // Теплоаккумулятор
      b.cylinder('archPlinth', 1.02, 1.08, 0.18, 18, { x: 0, y: 0.09, z: 0 });
      b.cylinder('archWhite', 0.92, 0.92, 2.75, 18, { x: 0, y: 1.56, z: 0 });
      b.sphere('industrialOrange', 0.92, 16, 10, { x: 0, y: 2.93, z: 0 });
      for (const y of [0.85, 1.65, 2.45]) gauge(b, 0.98, y, 0.22, 0.09, 0.1);
      pipe(b, 'medicalRed', -0.92, 2.55, 0, -1.25, 2.55, 0, 0.075);
      pipe(b, 'deepBlue', -0.92, 0.55, 0, -1.25, 0.55, 0, 0.075);
      ladder(b, 'darkSteel', 0, 0.18, 2.95, 0.98, 0.22, 'z');
      break;
    }
    case 60: {
      // Комплектное распредустройство (КРУ)
      b.boxBase('archPlinth', 3.25, 0.14, 1.5, 0, 0, 0);
      for (let i = 0; i < 4; i++) {
        const sx = -1.14 + i * 0.76;
        cabinet(b, 'archLight', 'deepBlue', sx, 0.14, 0, 0.72, 2.15, 1.15, i % 2 === 0);
      }
      b.boxBase('darkSteel', 3.05, 0.34, 0.65, 0, 2.29, -0.15);
      for (const sz of [-0.28, 0, 0.28]) pipe(b, 'industrialOrange', -1.55, 2.46, sz - 0.15, 1.55, 2.46, sz - 0.15, 0.035);
      break;
    }
    case 61: {
      // Выключатель высокого напряжения
      b.boxBase('archPlinth', 2.85, 0.14, 1.45, 0, 0, 0);
      b.boxBase('darkSteel', 2.55, 0.16, 0.85, 0, 0.85, 0);
      for (const sx of [-1.15, 1.15]) b.boxBase('darkSteel', 0.14, 0.72, 0.72, sx, 0.14, 0);
      for (const sx of [-0.88, 0, 0.88]) {
        insulator(b, sx, 1.01, 0, 1.55, 0.12, 7);
        b.cylinder('archWhite', 0.11, 0.11, 0.95, 12, { x: sx, y: 2.68, z: 0, rx: Math.PI * 0.5 });
        b.boxBase('steel', 0.22, 0.24, 0.22, sx, 2.56, 0);
      }
      cabinet(b, 'archLight', 'safetyYellow', 0, 0.14, 0.42, 0.56, 0.82, 0.36, false);
      break;
    }
    case 62: {
      // Разъединитель
      b.boxBase('archPlinth', 2.65, 0.14, 1.55, 0, 0, 0);
      b.boxBase('darkSteel', 2.35, 0.14, 0.85, 0, 0.88, 0);
      for (const sx of [-1.05, 1.05]) b.boxBase('darkSteel', 0.12, 0.74, 0.65, sx, 0.14, 0);
      for (const sx of [-0.78, 0, 0.78]) {
        for (const sz of [-0.36, 0.36]) insulator(b, sx, 1.02, sz, 1.05, 0.09, 6);
        pipe(b, 'industrialOrange', sx, 2.1, -0.36, sx, 2.48, -0.06, 0.032);
        pipe(b, 'industrialOrange', sx, 2.1, 0.36, sx, 2.48, 0.06, 0.032);
      }
      break;
    }
    case 63: {
      // Изолятор линии
      b.boxBase('archPlinth', 1.35, 0.14, 1.35, 0, 0, 0);
      b.boxBase('darkSteel', 0.95, 0.14, 0.34, 0, 0.14, 0);
      b.cylinder('steel', 0.22, 0.28, 0.28, 12, { x: 0, y: 0.42, z: 0 });
      insulator(b, 0, 0.56, 0, 2.25, 0.26, 9);
      torus(b, 'steel', 0.38, 0.03, Math.PI * 2, { x: 0, y: 0.75, z: 0, rx: Math.PI * 0.5 });
      torus(b, 'steel', 0.38, 0.03, Math.PI * 2, { x: 0, y: 2.7, z: 0, rx: Math.PI * 0.5 });
      pipe(b, 'industrialOrange', -1.2, 2.88, 0, 1.2, 2.88, 0, 0.045);
      break;
    }
    case 64: {
      // Кабельный барабан
      b.boxBase('archPlinth', 2.0, 0.12, 1.55, 0, 0, 0);
      for (const sz of [-0.58, 0.58]) {
        pipe(b, 'deepBlue', -0.62, 0.12, sz, 0, 1.25, sz, 0.055);
        pipe(b, 'deepBlue', 0.62, 0.12, sz, 0, 1.25, sz, 0.055);
      }
      b.cylinder('steel', 0.06, 0.06, 1.38, 10, { x: 0, y: 1.22, z: 0, rx: Math.PI * 0.5 });
      for (const sz of [-0.42, 0.42]) {
        b.cylinder('wood', 0.88, 0.88, 0.09, 18, { x: 0, y: 1.22, z: sz, rx: Math.PI * 0.5 });
      }
      b.cylinder('rubber', 0.68, 0.68, 0.76, 18, { x: 0, y: 1.22, z: 0, rx: Math.PI * 0.5 });
      break;
    }
    case 65: {
      // Опора шин
      b.boxBase('archPlinth', 2.8, 0.16, 1.5, 0, 0, 0);
      for (const sz of [-0.52, 0.52]) {
        b.boxBase('steel', 0.18, 2.15, 0.18, 0, 0.16, sz);
      }
      b.boxBase('darkSteel', 0.24, 0.18, 1.55, 0, 2.25, 0);
      for (const sz of [-0.55, 0, 0.55]) {
        insulator(b, 0, 2.43, sz, 0.68, 0.09, 4);
        pipe(b, 'industrialOrange', -1.55, 3.16, sz, 1.55, 3.16, sz, 0.045);
      }
      break;
    }
    case 66: {
      // Релейный шкаф
      b.boxBase('archPlinth', 1.4, 0.12, 1.15, 0, 0, 0);
      cabinet(b, 'archWhite', 'deepBlue', 0, 0.12, 0, 1.05, 2.25, 0.78, false);
      b.box('darkGlass', 0.78, 1.55, 0.04, { x: 0, y: 1.35, z: 0.4 });
      for (let i = 0; i < 4; i++) {
        b.box('navyDark', 0.64, 0.24, 0.05, { x: 0, y: 0.82 + i * 0.36, z: 0.42 });
        b.box('tealLight', 0.22, 0.09, 0.06, { x: -0.14, y: 0.84 + i * 0.36, z: 0.43 });
      }
      break;
    }
    case 67: {
      // Щит учёта энергии
      b.boxBase('archPlinth', 1.35, 0.12, 0.95, 0, 0, 0);
      for (const sx of [-0.42, 0.42]) b.boxBase('darkSteel', 0.09, 1.85, 0.09, sx, 0.12, 0);
      b.boxBase('archLight', 1.05, 1.18, 0.42, 0, 0.88, 0);
      for (const sx of [-0.28, 0, 0.28]) {
        b.box('darkGlass', 0.2, 0.28, 0.04, { x: sx, y: 1.65, z: 0.22 });
        b.box('tealLight', 0.14, 0.07, 0.05, { x: sx, y: 1.7, z: 0.23 });
      }
      b.box('medicalRed', 0.24, 0.18, 0.06, { x: 0, y: 1.18, z: 0.22 });
      break;
    }
    case 68: {
      // Банк конденсаторов
      b.boxBase('archPlinth', 2.75, 0.14, 1.55, 0, 0, 0);
      for (const sx of [-1.1, 1.1]) for (const sz of [-0.55, 0.55]) insulator(b, sx, 0.14, sz, 0.42, 0.08, 3);
      beamFrame(b, 'steel', 0, 0.56, 0, 2.35, 1.85, 1.25, 0.07);
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 6; col++) {
          b.boxBase('deepBlue', 0.26, 0.44, 0.82, -0.9 + col * 0.36, 0.64 + row * 0.58, 0);
        }
      }
      pipe(b, 'industrialOrange', -1.15, 2.48, 0, 1.15, 2.48, 0, 0.035);
      break;
    }
    case 69: {
      // Молниеотвод
      b.boxBase('archPlinth', 1.45, 0.2, 1.45, 0, 0, 0);
      for (const sx of [-0.48, 0.48]) {
        for (const sz of [-0.48, 0.48]) {
          pipe(b, 'steel', sx, 0.2, sz, sx * 0.25, 3.05, sz * 0.25, 0.035);
        }
      }
      for (let i = 0; i < 6; i++) {
        const y = 0.55 + i * 0.45;
        const w = 0.88 - i * 0.11;
        b.box('darkSteel', w, 0.035, w, { x: 0, y, z: 0 });
      }
      b.cone('steel', 0.09, 0.9, 10, { x: 0, y: 3.5, z: 0 });
      break;
    }
    case 70: {
      // Гидроагрегат
      b.cylinder('archPlinth', 1.18, 1.25, 0.22, 18, { x: 0, y: 0.11, z: 0 });
      torus(b, 'deepBlue', 0.68, 0.28, Math.PI * 1.75, { x: 0, y: 0.54, z: 0, rx: Math.PI * 0.5 }, 10, 16);
      b.cylinder('steel', 0.24, 0.24, 0.95, 14, { x: 0, y: 1.05, z: 0 });
      b.cylinder('teal', 0.98, 0.98, 0.92, 18, { x: 0, y: 1.78, z: 0 });
      b.box('safetyYellow', 1.85, 0.18, 0.28, { x: 0, y: 2.34, z: 0 });
      b.box('safetyYellow', 0.28, 0.18, 1.85, { x: 0, y: 2.34, z: 0 });
      b.cylinder('navyDark', 0.38, 0.42, 0.45, 14, { x: 0, y: 2.65, z: 0 });
      break;
    }
    case 71: {
      // Малая ГЭС
      basin(b, 'archPlinth', 'teal', -0.95, 0, 0, 1.25, 0.85, 1.85, 0.14);
      basin(b, 'archPlinth', 'tealLight', 1.05, 0, 0, 1.15, 0.45, 1.85, 0.12);
      b.boxBase('archWhite', 1.15, 1.55, 1.65, 0.05, 0.14, 0);
      b.boxBase('deepBlue', 1.22, 0.16, 1.74, 0.05, 1.69, 0);
      b.boxBase('safetyYellow', 0.14, 0.92, 1.25, -0.58, 0.45, 0);
      b.cylinder('steel', 0.34, 0.34, 0.48, 14, { x: 0.05, y: 2.02, z: 0 });
      break;
    }
    case 72: {
      // Водосбросная плотина
      b.boxBase('archPlinth', 3.2, 0.22, 2.05, 0, 0, 0);
      for (const sx of [-1.25, 0, 1.25]) b.boxBase('archLight', 0.38, 2.05, 1.65, sx, 0.22, -0.1);
      b.boxBase('archWhite', 3.15, 0.18, 0.65, 0, 2.27, -0.35);
      railing(b, 'safetyYellow', 0, 2.45, -0.35, 3.05, 0.58, 0.32);
      for (const sx of [-0.62, 0.62]) {
        b.box('deepBlue', 0.86, 0.85, 0.22, { x: sx, y: 1.55, z: -0.35 });
        b.box('tealLight', 0.84, 1.15, 0.28, { x: sx, y: 0.72, z: 0.18, rx: -0.52 });
      }
      b.boxBase('teal', 2.8, 0.24, 0.75, 0, 0.22, 0.62);
      break;
    }
    case 73: {
      // Парогенератор
      skid(b, 3.0, 1.7, 0.14);
      vesselX(b, 'archWhite', 'navyDark', 0, 1.02, 0, 1.95, 0.56, true, 0.14);
      vesselX(b, 'deepBlue', 'deepBlue', 0, 2.05, 0, 1.55, 0.34, false);
      for (const sx of [-0.52, 0, 0.52]) pipe(b, 'steel', sx, 1.52, 0, sx, 1.75, 0, 0.09);
      for (const sx of [-0.3, 0.3]) b.cylinder('medicalRed', 0.06, 0.06, 0.35, 8, { x: sx, y: 2.55, z: 0 });
      pipe(b, 'industrialOrange', 0.92, 2.05, 0, 1.38, 2.05, 0, 0.1);
      break;
    }
    case 74: {
      // Солнечный коллектор
      b.boxBase('archPlinth', 2.6, 0.12, 1.75, 0, 0, 0);
      for (const sx of [-1.05, 1.05]) {
        b.boxBase('darkSteel', 0.08, 1.65, 0.08, sx, 0.12, -0.55);
        b.boxBase('darkSteel', 0.08, 0.62, 0.08, sx, 0.12, 0.65);
      }
      b.box('steel', 2.25, 0.08, 1.52, { x: 0, y: 1.15, z: 0.05, rx: 0.68 });
      for (let i = -5; i <= 5; i++) {
        b.cylinder('navyDark', 0.055, 0.055, 1.42, 8, { x: i * 0.19, y: 1.22, z: 0.05, rx: 0.68 + Math.PI * 0.5 });
      }
      vesselX(b, 'archWhite', 'deepBlue', 0, 1.95, -0.52, 1.85, 0.24, false);
      break;
    }
    case 75: {
      // Инвертор
      b.boxBase('archPlinth', 2.15, 0.14, 1.35, 0, 0, 0);
      cabinet(b, 'archWhite', 'teal', 0, 0.14, 0, 1.65, 2.05, 0.92, true);
      finBank(b, 'darkSteel', 'steel', -0.9, 0.45, 0, 0.16, 1.45, 0.72, 4);
      finBank(b, 'darkSteel', 'steel', 0.9, 0.45, 0, 0.16, 1.45, 0.72, 4);
      b.box('safetyYellow', 0.22, 0.22, 0.06, { x: 0.45, y: 0.95, z: 0.48 });
      break;
    }
    case 76: {
      // Биогазовый купол
      b.cylinder('archPlinth', 1.24, 1.28, 1.24, 20, { x: 0, y: 0.62, z: 0 });
      b.sphere('foliage', 1.18, 18, 10, { x: 0, y: 1.24, z: 0 });
      b.boxBase('darkSteel', 0.65, 0.78, 0.65, 1.22, 0, 0);
      pipe(b, 'safetyYellow', 0.85, 1.05, 0.55, 1.42, 1.05, 0.55, 0.075);
      ladder(b, 'steel', 0, 0, 1.18, 1.28, 0.22, 'z');
      break;
    }
    case 77: {
      // Волновой генератор
      basin(b, 'archPlinth', 'teal', 0, 0, 0, 3.25, 0.42, 1.75, 0.12);
      for (const sx of [-0.92, 0, 0.92]) {
        b.cylinder('medicalRed', 0.3, 0.3, 0.78, 14, { x: sx, y: 0.62, z: 0, rz: Math.PI * 0.5 + (sx === 0 ? 0.15 : -0.1) });
      }
      for (const sx of [-0.46, 0.46]) {
        b.box('safetyYellow', 0.28, 0.36, 0.48, { x: sx, y: 0.68, z: 0 });
        b.cylinder('steel', 0.06, 0.06, 0.55, 8, { x: sx, y: 0.95, z: 0.24, rz: Math.PI * 0.5 });
      }
      break;
    }
    case 78: {
      // Мачта анемометра
      b.boxBase('archPlinth', 1.35, 0.16, 1.35, 0, 0, 0);
      b.cylinder('steel', 0.055, 0.085, 3.55, 10, { x: 0, y: 1.94, z: 0 });
      for (const a of [0, 2.09, 4.19]) {
        pipe(b, 'darkSteel', Math.cos(a) * 0.62, 0.16, Math.sin(a) * 0.62, 0, 2.55, 0, 0.014, 6);
      }
      pipe(b, 'steel', -0.42, 3.55, 0, 0.42, 3.55, 0, 0.024);
      for (const a of [0, 2.09, 4.19]) {
        b.sphere('industrialOrange', 0.08, 8, 6, { x: 0.42 + Math.cos(a) * 0.16, y: 3.68, z: Math.sin(a) * 0.16 });
      }
      b.box('safetyYellow', 0.28, 0.16, 0.03, { x: -0.48, y: 3.66, z: 0 });
      b.box('navyDark', 0.42, 0.32, 0.05, { x: 0, y: 1.15, z: 0.18, rx: -0.5 });
      break;
    }
    case 79: {
      // Маховичный накопитель
      b.cylinder('archPlinth', 0.96, 1.04, 0.22, 18, { x: -0.25, y: 0.11, z: 0 });
      b.cylinder('navyDark', 0.82, 0.82, 1.65, 18, { x: -0.25, y: 1.04, z: 0 });
      b.cylinder('steel', 0.86, 0.86, 0.14, 18, { x: -0.25, y: 1.88, z: 0 });
      b.cylinder('teal', 0.56, 0.56, 0.38, 16, { x: -0.25, y: 2.14, z: 0 });
      b.cylinder('safetyYellow', 0.24, 0.24, 0.28, 12, { x: -0.25, y: 2.46, z: 0 });
      cabinet(b, 'archWhite', 'deepBlue', 0.95, 0, 0, 0.65, 1.55, 0.65, true);
      break;
    }
  }
}
