import type { ModelBuilder } from '../objectsBuilder';
import {
  beamFrame,
  cabinet,
  chassis,
  column,
  conveyor,
  cyclone,
  finBank,
  flange,
  furnace,
  gauge,
  handwheel,
  hollowCyl,
  hopper,
  insulator,
  ladder,
  motor,
  pipe,
  pumpVolute,
  railing,
  skid,
  vesselX,
  vesselY,
} from './processHelpers';

export function buildOilGasModel(b: ModelBuilder, index: number): void {
  switch (index) {
    case 0: {
      // Буровой насос (триплексный)
      skid(b, 2.7, 1.45, 0.16);
      b.boxBase('deepBlue', 1.25, 0.85, 0.98, -0.45, 0.16, 0);
      b.cylinder('safetyYellow', 0.44, 0.44, 0.18, 16, { x: -0.95, y: 0.68, z: 0.6, rx: Math.PI * 0.5 });
      for (const sz of [-0.34, 0, 0.34]) {
        b.cylinder('industrialOrange', 0.16, 0.16, 0.65, 12, { x: 0.55, y: 0.56, z: sz, rz: Math.PI * 0.5 });
        b.cylinder('steel', 0.13, 0.13, 0.45, 10, { x: 0.85, y: 0.88, z: sz });
      }
      vesselY(b, 'safetyYellow', 'safetyYellow', 0.85, 1.05, 0, 0.42, 0.2);
      pipe(b, 'steel', 0.85, 0.56, -0.45, 0.85, 0.56, 0.55, 0.07);
      flange(b, 'darkSteel', 0.85, 0.56, 0.58, 0.13, 0.05, 'z');
      break;
    }
    case 1: {
      // Роторный стол
      b.boxBase('archPlinth', 2.2, 0.16, 1.65, 0, 0, 0);
      b.boxBase('deepBlue', 1.55, 0.55, 1.35, -0.18, 0.16, 0);
      b.cylinder('safetyYellow', 0.56, 0.58, 0.24, 18, { x: -0.18, y: 0.83, z: 0 });
      b.boxBase('darkSteel', 0.34, 0.26, 0.34, -0.18, 0.78, 0);
      b.boxBase('steel', 0.18, 0.42, 0.18, -0.18, 0.86, 0);
      b.cylinder('darkSteel', 0.12, 0.12, 0.85, 12, { x: 0.78, y: 0.45, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('industrialOrange', 0.28, 0.28, 0.14, 14, { x: 1.02, y: 0.45, z: 0, rz: Math.PI * 0.5 });
      break;
    }
    case 2: {
      // Верхний привод (top drive)
      b.boxBase('archPlinth', 1.6, 0.14, 1.3, 0, 0, 0);
      for (const sx of [-0.48, 0.48]) b.boxBase('darkSteel', 0.1, 3.4, 0.1, sx, 0.14, -0.35);
      b.boxBase('darkSteel', 1.06, 0.12, 0.12, 0, 3.44, -0.35);
      b.boxBase('safetyYellow', 0.86, 1.15, 0.68, 0, 1.85, 0);
      b.cylinder('industrialOrange', 0.28, 0.28, 0.52, 12, { x: 0, y: 3.2, z: 0 });
      b.cylinder('steel', 0.11, 0.11, 1.25, 10, { x: 0, y: 1.2, z: 0 });
      for (const sx of [-0.26, 0.26]) pipe(b, 'steel', sx, 1.85, 0.08, sx, 0.75, 0.08, 0.035);
      b.boxBase('medicalRed', 0.64, 0.22, 0.32, 0, 0.62, 0.08);
      break;
    }
    case 3: {
      b.cylinder('darkSteel', 0.25, 0.25, 2.21, 16, { y: 1.26 });
      pipe(b, 'steel', 0.92, 0.77, 0.45, 0.92, 0.98, 0.45, 0.034);
      // Блок превенторов (BOP)
      b.boxBase('archPlinth', 1.8, 0.16, 1.4, 0, 0, 0);
      flange(b, 'darkSteel', 0, 0.24, 0, 0.42, 0.12, 'y');
      for (const y of [0.55, 1.15, 1.75]) {
        b.boxBase('medicalRed', 0.72, 0.44, 0.66, 0, y, 0);
        for (const sx of [-0.62, 0.62]) {
          b.cylinder('safetyYellow', 0.13, 0.13, 0.56, 10, { x: sx, y: y + 0.22, z: 0, rz: Math.PI * 0.5 });
        }
      }
      b.cylinder('medicalRed', 0.4, 0.44, 0.72, 16, { x: 0, y: 2.6, z: 0 });
      flange(b, 'steel', 0, 3.0, 0, 0.42, 0.1, 'y');
      pipe(b, 'steel', 0.36, 0.77, 0.25, 0.95, 0.77, 0.45, 0.055);
      handwheel(b, 'safetyYellow', 0.92, 0.98, 0.45, 0.12, 'y');
      break;
    }
    case 4: {
      // Площадка бурильщика
      beamFrame(b, 'darkSteel', 0, 0, 0, 2.7, 0.95, 1.85, 0.1);
      b.boxBase('steel', 2.75, 0.1, 1.9, 0, 0.95, 0);
      railing(b, 'safetyYellow', 0, 1.05, 0, 2.66, 1.82, 0.42);
      b.boxBase('deepBlue', 1.15, 1.5, 1.1, -0.62, 1.05, -0.2);
      b.box('darkGlass', 0.9, 0.62, 0.04, { x: -0.62, y: 1.95, z: 0.36 });
      b.boxBase('archWhite', 0.75, 0.78, 0.48, 0.55, 1.05, 0.25);
      for (const sx of [0.35, 0.55, 0.75]) pipe(b, 'industrialOrange', sx, 1.83, 0.25, sx, 2.15, 0.38, 0.025);
      ladder(b, 'darkSteel', 1.02, 0, 1.05, 0.96, 0.26, 'z');
      break;
    }
    case 5: {
      // Вибросито раствора
      skid(b, 2.4, 1.5, 0.14);
      b.boxBase('deepBlue', 0.62, 1.15, 1.2, -0.78, 0.14, 0);
      b.box('industrialOrange', 1.48, 0.42, 1.16, { x: 0.22, y: 0.85, z: 0, rz: -0.14 });
      for (let i = -3; i <= 3; i++) b.box('steel', 1.38, 0.03, 0.04, { x: 0.22, y: 1.04, z: i * 0.15, rz: -0.14 });
      for (const sz of [-0.36, 0.36]) motor(b, 'safetyYellow', 0.18, 1.28, sz, 0.14, 0.38, 'x');
      b.box('darkSteel', 0.42, 0.16, 1.1, { x: 1.04, y: 0.52, z: 0, rz: -0.35 });
      break;
    }
    case 6: {
      // Циркуляционная ёмкость
      skid(b, 3.25, 1.65, 0.14);
      b.boxBase('teal', 3.05, 1.42, 1.42, 0, 0.14, 0);
      for (const sx of [-0.95, 0, 0.95]) b.boxBase('darkSteel', 0.08, 1.44, 1.46, sx, 0.14, 0);
      b.boxBase('steel', 2.95, 0.07, 0.58, 0, 1.56, 0.35);
      railing(b, 'safetyYellow', 0, 1.63, 0.35, 2.9, 0.56, 0.38);
      for (const sx of [-0.85, 0.85]) {
        motor(b, 'deepBlue', sx, 1.85, -0.25, 0.16, 0.4, 'x');
        b.cylinder('steel', 0.045, 0.045, 0.35, 8, { x: sx, y: 1.68, z: -0.25 });
      }
      ladder(b, 'darkSteel', 1.4, 0.14, 1.6, 0.74, 0.22, 'z');
      break;
    }
    case 7: {
      // Кассета бурильных труб
      skid(b, 3.3, 1.5, 0.12);
      for (const sx of [-1.25, 0, 1.25]) {
        b.boxBase('safetyYellow', 0.12, 1.28, 0.12, sx, 0.12, -0.62);
        b.boxBase('safetyYellow', 0.12, 1.28, 0.12, sx, 0.12, 0.62);
        b.boxBase('darkSteel', 0.14, 0.1, 1.36, sx, 0.12, 0);
      }
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 5; col++) {
          const z = -0.44 + col * 0.22;
          const y = 0.32 + row * 0.21;
          b.cylinder('steel', 0.085, 0.085, 3.15, 10, { x: 0, y, z, rz: Math.PI * 0.5 });
          b.cylinder('industrialOrange', 0.1, 0.1, 0.16, 10, { x: 1.48, y, z, rz: Math.PI * 0.5 });
        }
      }
      break;
    }
    case 8: {
      // Блок цементирования
      skid(b, 3.1, 1.65, 0.15);
      for (const sz of [-0.36, 0.36]) {
        b.cylinder('archWhite', 0.38, 0.18, 0.42, 12, { x: -0.82, y: 0.46, z: sz });
        b.cylinder('archWhite', 0.38, 0.38, 0.95, 12, { x: -0.82, y: 1.14, z: sz });
      }
      b.boxBase('industrialOrange', 0.95, 0.72, 0.95, 0.25, 0.15, 0);
      pumpVolute(b, 'deepBlue', 'steel', 0.82, 0.52, -0.25, 0.24);
      cabinet(b, 'archWhite', 'safetyYellow', 1.1, 0.15, 0.38, 0.55, 1.15, 0.45, true);
      pipe(b, 'steel', -0.45, 0.55, 0, 0.25, 0.55, 0, 0.055);
      break;
    }
    case 9: {
      // Подъёмный агрегат
      chassis(b, 0, 0, 3.1, 1.38, 0.3, 3);
      b.boxBase('industrialOrange', 0.88, 1.05, 1.24, 1.12, 0.52, 0);
      b.box('darkGlass', 0.56, 0.46, 1.26, { x: 1.24, y: 1.22, z: 0 });
      b.cylinder('darkSteel', 0.36, 0.36, 0.85, 14, { x: 0.15, y: 0.92, z: 0, rx: Math.PI * 0.5 });
      for (const sz of [-0.26, 0.26]) {
        pipe(b, 'safetyYellow', -0.95, 0.6, sz, -0.35, 3.55, sz * 0.7, 0.05);
        pipe(b, 'safetyYellow', -0.35, 0.6, sz, -0.35, 3.55, sz * 0.7, 0.045);
      }
      for (let i = 0; i < 6; i++) {
        const y = 0.95 + i * 0.44;
        b.box('safetyYellow', 0.42, 0.05, 0.44, { x: -0.62 + i * 0.04, y, z: 0 });
      }
      b.boxBase('medicalRed', 0.45, 0.32, 0.52, -0.35, 3.45, 0);
      break;
    }
    case 10: {
      // Групповая замерная установка (ГЗУ)
      skid(b, 3.1, 1.8, 0.14);
      b.boxBase('archWhite', 1.65, 1.55, 1.45, 0.55, 0.14, -0.05);
      b.boxBase('deepBlue', 1.72, 0.14, 1.52, 0.55, 1.69, -0.05);
      vesselY(b, 'teal', 'teal', -0.78, 0.14, -0.25, 0.95, 0.34, 0.28);
      for (let i = 0; i < 5; i++) {
        const z = -0.56 + i * 0.28;
        pipe(b, 'steel', -1.45, 0.45, z, -0.28, 0.45, z, 0.04);
        handwheel(b, 'medicalRed', -1.12, 0.64, z, 0.08, 'y');
      }
      cabinet(b, 'archLight', 'deepBlue', 0.55, 0.14, 0.72, 0.62, 1.1, 0.22, true);
      break;
    }
    case 11: {
      // Гидроциклон
      skid(b, 2.4, 1.45, 0.14);
      beamFrame(b, 'darkSteel', 0, 0.14, 0, 2.0, 2.15, 1.1, 0.08);
      for (const sx of [-0.58, 0, 0.58]) {
        cyclone(b, 'teal', 'safetyYellow', sx, 0.52, 0, 0.24, 0.55, 0.85);
      }
      pipe(b, 'deepBlue', -1.05, 1.78, 0.3, 1.05, 1.78, 0.3, 0.075);
      pipe(b, 'steel', -1.05, 0.44, 0, 1.05, 0.44, 0, 0.065);
      flange(b, 'darkSteel', -1.08, 1.78, 0.3, 0.14, 0.05, 'x');
      break;
    }
    case 12: {
      // Электродегидратор
      skid(b, 3.25, 1.75, 0.14);
      vesselX(b, 'archWhite', 'deepBlue', 0, 1.15, 0, 2.05, 0.66, true, 0.14);
      for (const sx of [-0.52, 0.52]) {
        b.boxBase('deepBlue', 0.44, 0.42, 0.44, sx, 1.78, 0);
        insulator(b, sx, 2.2, 0, 0.42, 0.07, 4);
      }
      pipe(b, 'steel', -1.35, 0.55, 0.55, 1.35, 0.55, 0.55, 0.06);
      ladder(b, 'darkSteel', 0, 0.14, 1.8, 0.74, 0.22, 'z');
      break;
    }
    case 13: {
      // Печь подогрева нефти
      skid(b, 3.3, 1.75, 0.14);
      b.cylinder('industrialOrange', 0.68, 0.68, 2.15, 16, { x: -0.25, y: 1.05, z: 0, rz: Math.PI * 0.5 });
      for (const sx of [-0.9, 0.4]) b.boxBase('darkSteel', 0.16, 0.65, 1.1, sx, 0.14, 0);
      b.boxBase('deepBlue', 0.58, 0.56, 0.58, 1.08, 0.72, 0);
      b.cylinder('darkSteel', 0.24, 0.28, 1.85, 12, { x: -1.15, y: 2.35, z: 0 });
      b.cone('darkSteel', 0.34, 0.22, 12, { x: -1.15, y: 3.35, z: 0 });
      for (const sz of [-0.45, 0.45]) pipe(b, 'steel', 0.45, 0.65, sz, 1.45, 0.65, sz, 0.055);
      break;
    }
    case 14: {
      // Буферная ёмкость
      skid(b, 3.0, 1.55, 0.14);
      vesselX(b, 'steel', 'archLight', 0, 1.02, 0, 1.85, 0.58, true, 0.14);
      b.cylinder('darkSteel', 0.22, 0.22, 0.28, 12, { x: -0.45, y: 1.68, z: 0 });
      flange(b, 'steel', -0.45, 1.84, 0, 0.28, 0.05, 'y');
      pipe(b, 'safetyYellow', 0.75, 0.55, 0.56, 0.75, 1.55, 0.56, 0.035);
      b.cylinder('medicalRed', 0.07, 0.07, 0.34, 8, { x: 0.42, y: 1.72, z: 0 });
      gauge(b, 0.1, 1.6, 0.32, 0.11, 0.14);
      break;
    }
    case 15: {
      // Блок дозирования реагентов
      skid(b, 2.55, 1.55, 0.14);
      for (const sx of [-0.72, -0.05]) {
        b.cylinder('teal', 0.3, 0.3, 1.35, 14, { x: sx, y: 0.82, z: -0.25 });
        b.cylinder('darkSteel', 0.32, 0.32, 0.06, 14, { x: sx, y: 1.52, z: -0.25 });
        motor(b, 'safetyYellow', sx, 0.34, 0.36, 0.11, 0.34, 'z');
        pipe(b, 'steel', sx, 0.34, 0.05, sx, 0.34, 0.22, 0.03);
      }
      cabinet(b, 'archWhite', 'teal', 0.78, 0.14, 0.05, 0.68, 1.48, 0.52, true);
      break;
    }
    case 16: {
      // Обессоливатель
      skid(b, 3.25, 1.8, 0.14);
      vesselX(b, 'teal', 'navyDark', -0.1, 1.12, -0.1, 1.95, 0.62, true, 0.14);
      for (const sx of [-0.6, 0, 0.6]) insulator(b, sx - 0.1, 1.72, -0.1, 0.34, 0.06, 3);
      b.boxBase('steel', 1.9, 0.06, 0.46, -0.1, 1.72, 0.58);
      railing(b, 'safetyYellow', -0.1, 1.78, 0.58, 1.86, 0.44, 0.34);
      pipe(b, 'deepBlue', -1.4, 0.45, 0.58, 1.2, 0.45, 0.58, 0.06);
      handwheel(b, 'medicalRed', 1.05, 0.68, 0.58, 0.12, 'y');
      break;
    }
    case 17: {
      // Газовый скруббер
      skid(b, 2.0, 1.7, 0.14);
      vesselY(b, 'deepBlue', 'navyDark', 0, 0.14, 0, 2.05, 0.52, 0.42);
      pipe(b, 'steel', -0.92, 1.55, 0.24, -0.35, 1.55, 0.24, 0.11);
      flange(b, 'darkSteel', -0.94, 1.55, 0.24, 0.18, 0.05, 'x');
      pipe(b, 'steel', 0, 2.95, 0, 0, 3.45, 0, 0.12);
      flange(b, 'darkSteel', 0, 3.45, 0, 0.2, 0.05, 'y');
      ladder(b, 'safetyYellow', 0.45, 0.14, 2.8, 0.48, 0.22, 'z');
      break;
    }
    case 18: {
      // Узел учёта нефти (СИКН)
      skid(b, 3.25, 1.85, 0.14);
      for (const sx of [-1.25, 1.25]) pipe(b, 'deepBlue', sx, 0.52, -0.68, sx, 0.52, 0.68, 0.09);
      for (const sz of [-0.52, 0, 0.52]) {
        pipe(b, 'steel', -1.25, 0.52, sz, 1.25, 0.52, sz, 0.055);
        b.cylinder('industrialOrange', 0.13, 0.13, 0.34, 12, { x: -0.35, y: 0.52, z: sz, rz: Math.PI * 0.5 });
        b.boxBase('safetyYellow', 0.22, 0.24, 0.18, 0.25, 0.54, sz);
        handwheel(b, 'medicalRed', 0.82, 0.72, sz, 0.09, 'y');
      }
      cabinet(b, 'archWhite', 'deepBlue', 0, 0.14, -0.82, 0.75, 1.35, 0.28, true);
      break;
    }
    case 19: {
      for (const z of [-0.46, 0.46]) {
        b.boxBase('darkSteel', 1.76, 0.29, 0.34, -0.14, 0.074, z);
        pipe(b, 'steel', 0.83, 0.56, z, 1.15, 0.56, z, 0.086);
      }
      // Станция закачки воды (КНС)
      skid(b, 3.2, 1.85, 0.14);
      for (const sz of [-0.46, 0.46]) {
        motor(b, 'deepBlue', -0.65, 0.56, sz, 0.26, 0.92, 'x');
        b.cylinder('teal', 0.24, 0.24, 0.85, 14, { x: 0.45, y: 0.56, z: sz, rz: Math.PI * 0.5 });
        pipe(b, 'steel', -0.18, 0.56, sz, 0.05, 0.56, sz, 0.08);
      }
      pipe(b, 'navyDark', 1.15, 0.56, -0.78, 1.15, 0.56, 0.78, 0.1);
      gauge(b, 1.15, 0.66, 0, 0.12, 0.22);
      break;
    }
    case 20: {
      // Газосборный коллектор
      b.boxBase('archPlinth', 3.25, 0.14, 1.35, 0, 0, 0);
      b.cylinder('safetyYellow', 0.22, 0.22, 2.95, 14, { x: 0, y: 0.72, z: -0.1, rz: Math.PI * 0.5 });
      for (const sx of [-1.15, 0, 1.15]) b.boxBase('darkSteel', 0.14, 0.58, 0.44, sx, 0.14, -0.1);
      for (let i = -2; i <= 2; i++) {
        const sx = i * 0.56;
        pipe(b, 'steel', sx, 0.72, -0.1, sx, 0.72, 0.52, 0.065);
        flange(b, 'darkSteel', sx, 0.72, 0.54, 0.12, 0.04, 'z');
        handwheel(b, 'medicalRed', sx, 0.96, 0.28, 0.1, 'y');
      }
      gauge(b, 0, 0.94, -0.1, 0.13, 0.22);
      break;
    }
    case 21: {
      // Газоперекачивающий агрегат (ГПА)
      skid(b, 3.45, 1.9, 0.16);
      b.boxBase('archWhite', 2.05, 1.48, 1.42, -0.25, 0.16, 0);
      b.boxBase('deepBlue', 0.68, 0.92, 1.32, -0.92, 1.64, 0);
      for (let i = 0; i < 4; i++) b.box('darkSteel', 0.04, 0.12, 1.18, { x: -1.27, y: 1.85 + i * 0.18, z: 0 });
      b.cylinder('darkSteel', 0.34, 0.42, 1.1, 14, { x: 0.35, y: 2.18, z: 0 });
      b.cylinder('teal', 0.48, 0.48, 0.68, 16, { x: 1.18, y: 0.85, z: 0, rz: Math.PI * 0.5 });
      pipe(b, 'safetyYellow', 1.18, 1.33, 0, 1.18, 1.85, 0, 0.14);
      flange(b, 'steel', 1.18, 1.85, 0, 0.22, 0.06, 'y');
      break;
    }
    case 22: {
      // Абсорбер осушки
      skid(b, 2.4, 1.75, 0.14);
      column(b, 'archWhite', 'teal', -0.35, 0, 0.42, 3.65, 3, true);
      vesselX(b, 'industrialOrange', 'darkSteel', 0.62, 0.68, 0, 0.85, 0.26, true, 0.14);
      pipe(b, 'safetyYellow', 0.05, 0.85, 0, 0.35, 0.85, 0, 0.06);
      pipe(b, 'steel', -0.35, 3.65, 0, -0.35, 3.92, 0, 0.08);
      break;
    }
    case 23: {
      // Адсорбционная установка
      skid(b, 2.95, 1.65, 0.14);
      vesselY(b, 'archWhite', 'deepBlue', -0.72, 0.14, 0, 1.85, 0.42, 0.32);
      vesselY(b, 'archWhite', 'deepBlue', 0.45, 0.14, 0, 1.85, 0.42, 0.32);
      pipe(b, 'safetyYellow', -0.72, 2.75, 0, 0.45, 2.75, 0, 0.07);
      pipe(b, 'steel', -0.72, 0.52, 0.45, 0.45, 0.52, 0.45, 0.07);
      handwheel(b, 'medicalRed', -0.14, 0.72, 0.45, 0.1, 'y');
      cabinet(b, 'archLight', 'safetyYellow', 1.12, 0.14, 0.15, 0.52, 1.35, 0.48, true);
      break;
    }
    case 24: {
      // Детандер (турбодетандер)
      skid(b, 2.65, 1.55, 0.14);
      b.cylinder('darkSteel', 0.14, 0.14, 1.25, 12, { x: 0, y: 0.78, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('deepBlue', 0.44, 0.32, 0.38, 16, { x: -0.62, y: 0.78, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('teal', 0.38, 0.28, 0.36, 16, { x: 0.62, y: 0.78, z: 0, rz: -Math.PI * 0.5 });
      pipe(b, 'safetyYellow', -0.62, 1.2, 0, -0.62, 1.65, 0, 0.11);
      pipe(b, 'steel', 0.62, 1.14, 0, 0.62, 1.65, 0, 0.1);
      b.boxBase('archWhite', 0.68, 0.52, 0.58, 0, 0.14, 0.36);
      break;
    }
    case 25: {
      for (const x of [-0.91, 0.91]) b.boxBase('darkSteel', 0.13, 0.29, 1.42, x, 0.076, 0);
      // Испаритель СПГ (атмосферный)
      skid(b, 2.8, 1.65, 0.14);
      for (let i = 0; i < 4; i++) {
        const z = -0.54 + i * 0.36;
        finBank(b, 'steel', 'archWhite', 0, 0.34, z, 2.35, 2.65, 0.2, 10);
      }
      pipe(b, 'deepBlue', -1.25, 0.32, -0.62, -1.25, 0.32, 0.62, 0.08);
      pipe(b, 'safetyYellow', 1.25, 2.98, -0.62, 1.25, 2.98, 0.62, 0.08);
      break;
    }
    case 26: {
      // Криогенная ёмкость
      skid(b, 3.25, 1.65, 0.14);
      vesselX(b, 'archWhite', 'archLight', -0.18, 1.05, 0, 1.95, 0.62, true, 0.14);
      b.cylinder('deepBlue', 0.635, 0.635, 0.28, 16, { x: -0.18, y: 1.05, z: 0, rz: Math.PI * 0.5 });
      cabinet(b, 'steel', 'deepBlue', 1.25, 0.14, 0, 0.55, 1.28, 0.85, false);
      for (const sz of [-0.2, 0.2]) pipe(b, 'steel', -0.55, 1.65, sz, -0.55, 2.15, sz, 0.03);
      break;
    }
    case 27: {
      // Газораспределительная станция (ГРС)
      skid(b, 3.35, 2.05, 0.14);
      for (const sz of [-0.42, 0.42]) vesselY(b, 'safetyYellow', 'safetyYellow', -1.15, 0.14, sz, 0.85, 0.24, 0.25);
      for (const sz of [-0.35, 0.35]) {
        pipe(b, 'safetyYellow', -0.9, 0.65, sz, 1.35, 0.65, sz, 0.06);
        b.cylinder('deepBlue', 0.14, 0.14, 0.26, 10, { x: 0.05, y: 0.82, z: sz });
        handwheel(b, 'medicalRed', 0.65, 0.86, sz, 0.1, 'y');
      }
      cabinet(b, 'archWhite', 'safetyYellow', 0.95, 0.14, -0.7, 0.82, 1.48, 0.42, true);
      break;
    }
    case 28: {
      // СПГ-газовоз
      chassis(b, 0, 0, 3.35, 1.42, 0.32, 3);
      b.boxBase('deepBlue', 0.82, 1.15, 1.3, 1.22, 0.55, 0);
      b.box('darkGlass', 0.42, 0.48, 1.32, { x: 1.42, y: 1.26, z: 0 });
      for (const sz of [-0.44, 0.44]) b.box('headlight', 0.05, 0.14, 0.2, { x: 1.64, y: 0.78, z: sz });
      vesselX(b, 'archWhite', 'archLight', -0.42, 1.26, 0, 1.72, 0.54, false);
      b.cylinder('teal', 0.55, 0.55, 0.24, 14, { x: -0.42, y: 1.26, z: 0, rz: Math.PI * 0.5 });
      b.boxBase('steel', 0.32, 0.72, 0.96, -1.52, 0.65, 0);
      break;
    }
    case 29: {
      // Баллонная рампа
      skid(b, 2.45, 1.35, 0.12);
      beamFrame(b, 'darkSteel', 0, 0.12, 0, 2.25, 1.62, 1.05, 0.07);
      for (const sz of [-0.26, 0.26]) {
        for (let i = -2; i <= 2; i++) {
          const sx = i * 0.38;
          b.cylinder('deepBlue', 0.14, 0.14, 1.28, 12, { x: sx, y: 0.76, z: sz });
          b.sphere('deepBlue', 0.14, 10, 8, { x: sx, y: 1.4, z: sz });
          b.cylinder('safetyYellow', 0.04, 0.04, 0.16, 8, { x: sx, y: 1.56, z: sz });
        }
      }
      pipe(b, 'steel', -0.95, 1.66, 0, 0.95, 1.66, 0, 0.045);
      gauge(b, 0.98, 1.66, 0, 0.1, 0.14);
      break;
    }
    case 30: {
      // Вакуумная колонна
      b.cylinder('archPlinth', 0.72, 0.8, 0.22, 14, { x: 0, y: 0.11, z: 0 });
      b.cylinder('steel', 0.36, 0.36, 0.75, 14, { x: 0, y: 0.6, z: 0 });
      b.cylinder('archWhite', 0.64, 0.36, 0.35, 14, { x: 0, y: 1.15, z: 0 });
      b.cylinder('archWhite', 0.64, 0.64, 1.32, 14, { x: 0, y: 1.98, z: 0 });
      b.cylinder('archWhite', 0.38, 0.64, 0.35, 14, { x: 0, y: 2.81, z: 0 });
      b.cylinder('steel', 0.38, 0.38, 0.5, 14, { x: 0, y: 3.24, z: 0 });
      b.sphere('darkSteel', 0.38, 12, 8, { x: 0, y: 3.49, z: 0 });
      for (const ry of [1.42, 2.45]) b.cylinder('safetyYellow', 0.82, 0.82, 0.06, 14, { x: 0, y: ry, z: 0 });
      ladder(b, 'darkSteel', 0, 0.22, 3.4, 0.78, 0.22, 'z');
      break;
    }
    case 31: {
      // Регенератор катализатора
      b.cylinder('archPlinth', 0.95, 1.05, 0.22, 16, { x: -0.2, y: 0.11, z: 0 });
      b.cylinder('archLight', 0.82, 0.72, 1.85, 16, { x: -0.2, y: 1.15, z: 0 });
      b.cylinder('archWhite', 0.48, 0.82, 0.55, 16, { x: -0.2, y: 2.35, z: 0 });
      b.cylinder('darkSteel', 0.42, 0.48, 0.92, 14, { x: -0.2, y: 3.08, z: 0 });
      pipe(b, 'industrialOrange', 0.38, 0.65, 0, 1.25, 2.45, 0, 0.16);
      ladder(b, 'safetyYellow', -0.2, 0.22, 3.4, 0.88, 0.22, 'z');
      break;
    }
    case 32: {
      // Реактор крекинга
      skid(b, 2.2, 1.8, 0.16);
      b.cylinder('steel', 0.22, 0.22, 2.15, 12, { x: -0.55, y: 1.24, z: 0 });
      b.cylinder('industrialOrange', 0.62, 0.52, 1.45, 16, { x: 0.12, y: 2.65, z: 0 });
      b.sphere('darkSteel', 0.62, 12, 8, { x: 0.12, y: 3.38, z: 0 });
      b.cylinder('steel', 0.34, 0.34, 1.75, 14, { x: 0.12, y: 1.05, z: 0 });
      pipe(b, 'industrialOrange', -0.55, 2.3, 0, -0.3, 2.6, 0, 0.16);
      ladder(b, 'safetyYellow', 0.12, 0.16, 3.35, 0.7, 0.22, 'z');
      break;
    }
    case 33: {
      // Коксовая камера
      beamFrame(b, 'archPlinth', 0, 0, 0, 1.65, 1.1, 1.65, 0.16);
      b.cylinder('darkSteel', 0.62, 0.26, 0.62, 14, { x: 0, y: 1.22, z: 0 });
      b.cylinder('archLight', 0.62, 0.62, 1.35, 14, { x: 0, y: 2.2, z: 0 });
      b.sphere('darkSteel', 0.62, 12, 8, { x: 0, y: 2.88, z: 0 });
      beamFrame(b, 'safetyYellow', 0, 2.85, 0, 0.85, 1.05, 0.85, 0.06);
      b.cylinder('steel', 0.07, 0.07, 0.95, 8, { x: 0, y: 3.4, z: 0 });
      break;
    }
    case 34: {
      // Блок гидроочистки
      skid(b, 3.25, 1.85, 0.14);
      vesselY(b, 'deepBlue', 'navyDark', -0.95, 0.14, 0, 1.95, 0.44, 0.35);
      vesselX(b, 'steel', 'darkSteel', 0.45, 0.72, -0.35, 1.35, 0.28, true, 0.14);
      vesselY(b, 'teal', 'teal', 0.95, 0.14, 0.38, 1.25, 0.3, 0.25);
      pipe(b, 'industrialOrange', -0.95, 2.65, 0, 0.45, 1.02, -0.35, 0.06);
      pipe(b, 'steel', 0.95, 0.72, -0.35, 0.95, 0.72, 0.38, 0.055);
      break;
    }
    case 35: {
      // Аппарат воздушного охлаждения (АВО)
      beamFrame(b, 'darkSteel', 0, 0, 0, 3.25, 1.55, 1.85, 0.1);
      finBank(b, 'steel', 'archLight', 0, 1.55, 0, 3.25, 0.38, 1.85, 14);
      for (const sx of [-0.96, 0, 0.96]) {
        hollowCyl(b, 'deepBlue', 0.42, 0.46, 0.36, 0.4, 0.38, 14, { x: sx, y: 2.12, z: 0 });
        b.box('safetyYellow', 0.7, 0.04, 0.12, { x: sx, y: 2.12, z: 0 });
        b.box('safetyYellow', 0.12, 0.04, 0.7, { x: sx, y: 2.12, z: 0 });
      }
      break;
    }
    case 36: {
      // Конденсатор паров
      b.boxBase('archPlinth', 3.15, 0.14, 1.45, 0, 0, 0);
      b.cylinder('steel', 0.48, 0.48, 2.05, 16, { x: 0, y: 1.25, z: 0, rz: Math.PI * 0.5 });
      for (const sx of [-1.18, 1.18]) {
        b.cylinder('deepBlue', 0.54, 0.54, 0.34, 16, { x: sx, y: 1.25, z: 0, rz: Math.PI * 0.5 });
        flange(b, 'darkSteel', sx * 0.88, 1.25, 0, 0.58, 0.06, 'x');
      }
      for (const sx of [-0.75, 0.75]) b.boxBase('darkSteel', 0.16, 0.85, 0.85, sx, 0.14, 0);
      pipe(b, 'industrialOrange', -0.4, 1.73, 0, -0.4, 2.25, 0, 0.16);
      pipe(b, 'teal', 0.4, 0.77, 0, 0.4, 0.25, 0.55, 0.09);
      break;
    }
    case 37: {
      // Установка риформинга
      skid(b, 3.4, 1.85, 0.14);
      for (const sx of [-1.1, -0.32, 0.46]) {
        vesselY(b, 'archWhite', 'industrialOrange', sx, 0.14, -0.2, 1.65, 0.3, 0.28);
      }
      pipe(b, 'steel', -1.1, 2.38, -0.2, 0.46, 2.38, -0.2, 0.065);
      furnace(b, 'darkSteel', 'industrialOrange', 1.22, 0.14, 0.15, 0.72, 1.25, 0.95, 1.15);
      break;
    }
    case 38: {
      // Битумный терминал
      skid(b, 3.2, 1.95, 0.14);
      b.cylinder('darkSteel', 0.78, 0.78, 2.35, 16, { x: -0.68, y: 1.32, z: 0 });
      b.cone('steel', 0.82, 0.35, 16, { x: -0.68, y: 2.68, z: 0 });
      beamFrame(b, 'safetyYellow', 0.88, 0.14, 0, 1.15, 1.85, 1.1, 0.08);
      pipe(b, 'industrialOrange', 0.1, 1.65, 0, 1.25, 2.15, 0.4, 0.075);
      pipe(b, 'industrialOrange', 1.25, 2.15, 0.4, 1.25, 1.15, 0.4, 0.065);
      pumpVolute(b, 'deepBlue', 'steel', 0.45, 0.42, 0.45, 0.2);
      break;
    }
    case 39: {
      // Гранулятор серы
      skid(b, 3.35, 1.55, 0.14);
      conveyor(b, 'darkSteel', 'steel', 0.15, 0.88, 0, 2.65, 0.82, 0, true);
      hopper(b, 'industrialOrange', -0.98, 0.98, 0, 0.45, 0.18, 0.72, 0.2, 4);
      b.boxBase('deepBlue', 0.38, 0.32, 0.95, -0.98, 1.02, 0);
      for (let i = 0; i < 12; i++) {
        b.sphere('safetyYellow', 0.07, 6, 5, { x: -0.55 + i * 0.17, y: 1.0, z: ((i % 3) - 1) * 0.22 });
      }
      b.boxBase('safetyYellow', 0.45, 0.42, 0.78, 1.42, 0.14, 0);
      break;
    }
  }
}
