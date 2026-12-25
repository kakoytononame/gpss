import type { ModelBuilder } from '../objectsBuilder';
import { containerBox, crawlerTracks, drumRoll, forkMast, pipe, railBogie, torus, trackBed, truckCab, wheelRow } from './productionHelpers';

export function buildProductionGroup5(b: ModelBuilder, index: number): void {
  switch (index) {
    case 160: {
      // Седельный тягач
      wheelRow(b, [-1.12, -0.45, 0.96], 0.58, 0.36, 0.22);
      b.boxBase('darkSteel', 3.05, 0.18, 0.96, -0.05, 0.38, 0);
      truckCab(b, 0.88, 0.56, 1.32, 1.24, 1.56, 'deepBlue');
      b.box('archWhite', 0.96, 0.34, 1.24, { x: 0.72, y: 2.26, z: 0, rz: -0.22 });
      b.cylinder('darkSteel', 0.34, 0.34, 0.09, 14, { x: -0.82, y: 0.62, z: 0 });
      b.cylinder('steel', 0.16, 0.16, 0.72, 10, { x: -0.05, y: 0.44, z: 0.58, rz: Math.PI * 0.5 });
      b.cylinder('steel', 0.04, 0.04, 1.85, 8, { x: 0.2, y: 1.56, z: -0.58 });
      return;
    }
    case 161: {
      // Тентованный полуприцеп
      wheelRow(b, [-1.32, -0.82, -0.32], 0.58, 0.34, 0.2);
      b.boxBase('darkSteel', 3.45, 0.16, 1.22, 0, 0.48, 0);
      for (const sz of [-0.46, 0.46]) {
        b.boxBase('darkSteel', 0.1, 0.48, 0.1, 1.05, 0, sz);
      }
      b.boxBase('archWhite', 3.42, 1.72, 1.38, 0, 0.64, 0);
      b.boxBase('deepBlue', 3.44, 0.36, 1.4, 0, 0.64, 0);
      return;
    }
    case 162: {
      // Низкорамная платформа
      wheelRow(b, [-1.35, -0.88, -0.42], 0.58, 0.24, 0.18);
      b.boxBase('industrialOrange', 2.55, 0.16, 1.36, -0.35, 0.32, 0);
      b.boxBase('industrialOrange', 0.92, 0.24, 1.24, 1.18, 0.74, 0);
      pipe(b, 'industrialOrange', 0.82, 0.42, -0.48, 0.92, 0.82, -0.48, 0.09, 6);
      pipe(b, 'industrialOrange', 0.82, 0.42, 0.48, 0.92, 0.82, 0.48, 0.09, 6);
      for (const sz of [-0.42, 0.42]) {
        b.box('safetyYellow', 0.12, 0.82, 0.42, { x: -1.66, y: 0.72, z: sz, rz: 0.24 });
      }
      return;
    }
    case 163: {
      // Автовоз
      wheelRow(b, [-1.25, -0.68], 0.58, 0.32, 0.2);
      b.boxBase('deepBlue', 3.45, 0.14, 1.34, 0, 0.42, 0);
      for (const sx of [-1.45, 0, 1.45]) {
        for (const sz of [-0.62, 0.62]) {
          b.boxBase('deepBlue', 0.08, 1.32, 0.08, sx, 0.56, sz);
        }
      }
      b.boxBase('deepBlue', 3.35, 0.12, 1.32, 0, 1.78, 0);
      b.boxBase('medicalRed', 1.45, 0.36, 1.02, -0.65, 0.56, 0);
      b.boxBase('medicalRed', 0.76, 0.32, 0.92, -0.7, 0.92, 0);
      b.boxBase('archWhite', 1.45, 0.36, 1.02, 0.45, 1.9, 0);
      b.boxBase('archWhite', 0.76, 0.32, 0.92, 0.4, 2.26, 0);
      return;
    }
    case 164: {
      // Манипулятор с кузовом
      wheelRow(b, [-1.1, 1.05], 0.56, 0.34, 0.2);
      b.boxBase('darkSteel', 3.25, 0.16, 1.04, 0, 0.36, 0);
      truckCab(b, 1.12, 0.52, 1.24, 0.92, 1.24, 'archWhite');
      b.boxBase('deepBlue', 1.85, 0.42, 1.34, -0.68, 0.52, 0);
      b.cylinder('industrialOrange', 0.16, 0.18, 0.85, 10, { x: 0.44, y: 0.96, z: 0 });
      pipe(b, 'industrialOrange', 0.44, 1.32, 0, -0.25, 2.15, 0.25, 0.09, 8);
      pipe(b, 'safetyYellow', -0.25, 2.15, 0.25, -1.12, 1.68, 0.38, 0.065, 8);
      return;
    }
    case 165: {
      // Мусоровоз
      wheelRow(b, [-1.12, -0.52, 1.02], 0.58, 0.34, 0.2);
      b.boxBase('darkSteel', 3.15, 0.16, 1.04, 0, 0.36, 0);
      truckCab(b, 1.08, 0.52, 1.26, 0.92, 1.28, 'foliage');
      b.boxBase('archWhite', 1.72, 1.44, 1.36, -0.32, 0.52, 0);
      b.box('foliageLight', 0.78, 1.28, 1.32, { x: -1.42, y: 1.16, z: 0, rz: 0.24 });
      b.cylinder('industrialOrange', 0.07, 0.07, 0.12, 8, { x: 1.18, y: 1.86, z: 0 });
      return;
    }
    case 166: {
      // Мультилифт
      wheelRow(b, [-1.12, -0.52, 1.02], 0.58, 0.34, 0.2);
      b.boxBase('darkSteel', 3.15, 0.16, 1.02, 0, 0.36, 0);
      truckCab(b, 1.08, 0.52, 1.24, 0.92, 1.24, 'safetyYellow');
      pipe(b, 'navyDark', 0.25, 0.62, 0, -0.45, 1.48, 0, 0.08, 8);
      b.box('teal', 1.95, 0.96, 1.28, { x: -0.68, y: 1.24, z: 0, rz: 0.28 });
      return;
    }
    case 167: {
      // Бортовой грузовик
      wheelRow(b, [-1.06, 0.98], 0.56, 0.34, 0.2);
      b.boxBase('darkSteel', 3.15, 0.16, 1.02, 0, 0.36, 0);
      truckCab(b, 1.06, 0.52, 1.24, 0.94, 1.24, 'teal');
      b.boxBase('wood', 2.08, 0.1, 1.34, -0.54, 0.52, 0);
      for (const sz of [-0.64, 0.64]) {
        b.boxBase('archLight', 2.08, 0.46, 0.06, -0.54, 0.62, sz);
      }
      b.boxBase('archLight', 0.06, 0.46, 1.34, -1.55, 0.62, 0);
      b.boxBase('archLight', 0.06, 0.66, 1.34, 0.46, 0.62, 0);
      b.boxBase('cardboard', 0.92, 0.56, 0.92, -0.52, 0.62, 0);
      return;
    }
    case 168: {
      // Прицеп-цистерна
      wheelRow(b, [-1.22, -0.74, -0.26], 0.58, 0.34, 0.2);
      b.boxBase('darkSteel', 3.25, 0.16, 1.12, 0, 0.46, 0);
      for (const sz of [-0.42, 0.42]) {
        b.boxBase('darkSteel', 0.09, 0.46, 0.09, 1.08, 0, sz);
      }
      b.cylinder('steel', 0.62, 0.62, 2.18, 16, { x: 0, y: 1.24, z: 0, rz: Math.PI * 0.5 });
      b.sphere('steel', 0.62, 12, 8, { x: -1.08, y: 1.24, z: 0 });
      b.sphere('steel', 0.62, 12, 8, { x: 1.08, y: 1.24, z: 0 });
      b.boxBase('darkSteel', 2.05, 0.06, 0.42, 0, 1.88, 0);
      for (const sx of [-0.6, 0, 0.6]) {
        b.cylinder('navyDark', 0.14, 0.14, 0.14, 10, { x: sx, y: 1.92, z: 0 });
      }
      return;
    }
    case 169: {
      // Эвакуатор
      wheelRow(b, [-1.05, 1.02], 0.56, 0.32, 0.2);
      b.boxBase('darkSteel', 3.15, 0.16, 1.02, 0, 0.34, 0);
      truckCab(b, 1.08, 0.5, 1.22, 0.9, 1.22, 'safetyYellow');
      b.box('industrialOrange', 0.16, 0.12, 0.72, { x: 1.08, y: 1.78, z: 0 });
      b.box('navyDark', 2.35, 0.12, 1.32, { x: -0.58, y: 0.68, z: 0, rz: 0.16 });
      b.box('medicalRed', 1.45, 0.36, 0.98, { x: -0.52, y: 0.98, z: 0, rz: 0.16 });
      b.box('medicalRed', 0.72, 0.28, 0.88, { x: -0.58, y: 1.26, z: 0, rz: 0.16 });
      return;
    }
    case 170: {
      // Ричстакер
      wheelRow(b, [-0.95, 0.78], 0.68, 0.46, 0.3);
      b.boxBase('medicalRed', 2.25, 0.72, 1.32, -0.15, 0.42, 0);
      b.boxBase('navyDark', 0.68, 0.76, 1.28, -1.05, 0.48, 0);
      b.boxBase('archWhite', 0.82, 0.86, 0.92, -0.05, 1.14, 0);
      b.box('darkGlass', 0.76, 0.56, 0.86, { x: 0.02, y: 1.62, z: 0 });
      pipe(b, 'industrialOrange', -0.92, 1.18, 0, 1.25, 2.75, 0, 0.14, 8);
      b.boxBase('safetyYellow', 0.56, 0.18, 1.56, 1.28, 2.48, 0);
      return;
    }
    case 171: {
      // Портальный погрузчик
      for (const sx of [-1.05, 1.05]) {
        for (const sz of [-0.96, 0.96]) {
          b.wheelZ(sx, sz, 0.3, 0.18);
          b.boxBase('industrialOrange', 0.18, 3.15, 0.18, sx, 0.36, sz);
        }
        b.boxBase('navyDark', 0.22, 0.22, 2.15, sx, 0.32, 0);
      }
      b.boxBase('industrialOrange', 2.45, 0.34, 2.18, 0, 3.32, 0);
      b.boxBase('archWhite', 0.78, 0.62, 0.92, 0.82, 2.86, 0);
      b.box('darkGlass', 0.1, 0.42, 0.78, { x: 1.22, y: 3.18, z: 0 });
      b.boxBase('safetyYellow', 1.85, 0.16, 1.28, 0, 1.98, 0);
      return;
    }
    case 172: {
      // Козловой кран
      for (const sx of [-1.45, 1.45]) {
        b.boxBase('navyDark', 0.28, 0.32, 1.65, sx, 0, 0);
        pipe(b, 'safetyYellow', sx, 0.32, -0.68, sx, 3.45, 0, 0.09, 8);
        pipe(b, 'safetyYellow', sx, 0.32, 0.68, sx, 3.45, 0, 0.09, 8);
      }
      b.boxBase('safetyYellow', 3.45, 0.32, 0.42, 0, 3.35, 0);
      b.boxBase('deepBlue', 0.68, 0.28, 0.56, 0.15, 3.12, 0);
      for (const dx of [-0.24, 0.24]) {
        pipe(b, 'darkSteel', 0.15 + dx, 3.12, 0, 0.15 + dx, 1.85, 0, 0.02, 6);
      }
      b.boxBase('industrialOrange', 1.45, 0.14, 0.92, 0.15, 1.72, 0);
      return;
    }
    case 173: {
      // Причальный перегружатель
      for (const sx of [-0.72, 0.72]) {
        for (const sz of [-0.68, 0.68]) {
          b.boxBase('deepBlue', 0.18, 2.75, 0.18, sx, 0, sz);
        }
        b.boxBase('navyDark', 0.24, 0.22, 1.56, sx, 0, 0);
      }
      b.boxBase('archWhite', 3.52, 0.26, 0.56, 0.15, 2.45, 0);
      b.boxBase('deepBlue', 0.22, 1.12, 0.56, -0.58, 2.72, 0);
      pipe(b, 'steel', -0.58, 3.78, 0, 1.78, 2.68, 0, 0.03, 6);
      pipe(b, 'steel', -0.58, 3.78, 0, -1.48, 2.68, 0, 0.03, 6);
      b.boxBase('industrialOrange', 0.52, 0.22, 0.48, 1.15, 2.25, 0);
      pipe(b, 'darkSteel', 1.15, 2.25, 0, 1.15, 1.35, 0, 0.025, 6);
      b.boxBase('safetyYellow', 0.95, 0.12, 0.68, 1.15, 1.24, 0);
      return;
    }
    case 174: {
      // Терминальный тягач
      wheelRow(b, [-0.88, 0.88], 0.58, 0.36, 0.22);
      b.boxBase('navyDark', 2.65, 0.22, 1.16, 0, 0.36, 0);
      truckCab(b, 0.56, 0.58, 0.86, 0.94, 1.32, 'safetyYellow');
      b.boxBase('industrialOrange', 0.62, 0.46, 0.84, 0.56, 0.58, -0.56);
      b.cylinder('darkSteel', 0.32, 0.32, 0.1, 14, { x: -0.82, y: 0.64, z: 0 });
      pipe(b, 'steel', -0.45, 0.58, 0, -0.82, 0.82, 0, 0.055, 8);
      return;
    }
    case 175: {
      // Контейнерное шасси
      wheelRow(b, [-1.28, -0.82, -0.36], 0.58, 0.34, 0.2);
      for (const sz of [-0.42, 0.42]) {
        b.boxBase('navyDark', 3.45, 0.18, 0.12, 0, 0.48, sz);
      }
      for (const sx of [-1.62, 0, 1.62]) {
        b.boxBase('navyDark', 0.18, 0.16, 1.38, sx, 0.48, 0);
      }
      for (const sx of [-1.62, 1.62]) {
        for (const sz of [-0.64, 0.64]) {
          b.boxBase('safetyYellow', 0.12, 0.14, 0.12, sx, 0.64, sz);
        }
      }
      for (const sz of [-0.42, 0.42]) {
        b.boxBase('darkSteel', 0.08, 0.48, 0.08, 1.02, 0, sz);
      }
      return;
    }
    case 176: {
      // Штабель контейнеров
      containerBox(b, 0, 0, -0.68, 3.15, 1.18, 1.18, 'deepBlue');
      containerBox(b, 0, 0, 0.68, 3.15, 1.18, 1.18, 'industrialOrange');
      containerBox(b, 0, 1.18, -0.68, 3.15, 1.18, 1.18, 'teal');
      return;
    }
    case 177: {
      // Рефконтейнер
      containerBox(b, 0, 0, 0, 3.15, 1.32, 1.28, 'archWhite');
      b.boxBase('deepBlue', 0.22, 1.14, 1.12, 1.56, 0.09, 0);
      b.cylinder('darkSteel', 0.22, 0.22, 0.08, 12, { x: 1.68, y: 0.92, z: -0.26, rz: Math.PI * 0.5 });
      b.cylinder('darkSteel', 0.22, 0.22, 0.08, 12, { x: 1.68, y: 0.92, z: 0.26, rz: Math.PI * 0.5 });
      b.box('tealLight', 0.06, 0.18, 0.34, { x: 1.68, y: 0.36, z: 0 });
      return;
    }
    case 178: {
      // Танк-контейнер
      for (const sx of [-1.45, 1.45]) {
        for (const sz of [-0.58, 0.58]) {
          b.boxBase('deepBlue', 0.1, 1.28, 0.1, sx, 0, sz);
        }
        b.boxBase('deepBlue', 0.1, 0.1, 1.24, sx, 0, 0);
        b.boxBase('deepBlue', 0.1, 0.1, 1.24, sx, 1.18, 0);
      }
      for (const sz of [-0.58, 0.58]) {
        b.boxBase('deepBlue', 3.0, 0.1, 0.1, 0, 0, sz);
        b.boxBase('deepBlue', 3.0, 0.1, 0.1, 0, 1.18, sz);
      }
      b.cylinder('steel', 0.52, 0.52, 2.38, 16, { x: 0, y: 0.64, z: 0, rz: Math.PI * 0.5 });
      b.sphere('steel', 0.52, 12, 8, { x: -1.18, y: 0.64, z: 0 });
      b.sphere('steel', 0.52, 12, 8, { x: 1.18, y: 0.64, z: 0 });
      return;
    }
    case 179: {
      // Спредер
      b.boxBase('safetyYellow', 2.85, 0.24, 0.42, 0, 0.28, 0);
      for (const sx of [-1.36, 1.36]) {
        b.boxBase('safetyYellow', 0.22, 0.28, 1.38, sx, 0.24, 0);
        for (const sz of [-0.66, 0.66]) {
          b.boxBase('navyDark', 0.14, 0.24, 0.14, sx, 0, sz);
          b.box('industrialOrange', 0.18, 0.24, 0.06, { x: sx, y: 0.22, z: sz * 1.12, rx: sz > 0 ? 0.35 : -0.35 });
        }
      }
      b.boxBase('navyDark', 0.68, 0.34, 0.62, 0, 0.52, 0);
      return;
    }
    case 180: {
      // Полувагон
      railBogie(b, -1.02, 0);
      railBogie(b, 1.02, 0);
      b.boxBase('darkSteel', 3.35, 0.14, 1.24, 0, 0.44, 0);
      b.boxBase('industrialOrange', 3.25, 0.96, 1.22, 0, 0.58, 0);
      b.boxBase('bark', 3.06, 0.32, 1.06, 0, 1.32, 0);
      for (let i = -4; i <= 4; i++) {
        b.box('navyDark', 0.06, 0.94, 1.26, { x: i * 0.36, y: 1.06, z: 0 });
      }
      return;
    }
    case 181: {
      // Крытый вагон
      railBogie(b, -1.02, 0);
      railBogie(b, 1.02, 0);
      b.boxBase('darkSteel', 3.35, 0.14, 1.24, 0, 0.44, 0);
      b.boxBase('medicalRed', 3.25, 1.32, 1.26, 0, 0.58, 0);
      b.boxBase('archTrim', 3.3, 0.14, 1.32, 0, 1.9, 0);
      b.boxBase('navyDark', 0.78, 1.12, 1.3, 0, 0.64, 0);
      return;
    }
    case 182: {
      // Хоппер
      railBogie(b, -1.02, 0);
      railBogie(b, 1.02, 0);
      b.boxBase('darkSteel', 3.35, 0.12, 1.18, 0, 0.44, 0);
      b.boxBase('teal', 2.85, 0.96, 1.28, 0, 0.86, 0);
      for (const sx of [-0.55, 0.55]) {
        b.cylinder('teal', 0.56, 0.22, 0.54, 4, { x: sx, y: 0.62, z: 0, ry: Math.PI * 0.25 });
      }
      b.boxBase('archWhite', 2.9, 0.12, 1.32, 0, 1.82, 0);
      return;
    }
    case 183: {
      // Вагон-платформа
      railBogie(b, -1.02, 0);
      railBogie(b, 1.02, 0);
      b.boxBase('navyDark', 3.45, 0.16, 1.28, 0, 0.44, 0);
      b.boxBase('wood', 3.38, 0.06, 1.22, 0, 0.6, 0);
      for (const sz of [-0.62, 0.62]) {
        b.boxBase('deepBlue', 3.38, 0.22, 0.05, 0, 0.66, sz);
      }
      for (const sz of [-0.28, 0.28]) {
        b.cylinder('steel', 0.18, 0.18, 2.95, 12, { x: 0, y: 0.84, z: sz, rz: Math.PI * 0.5 });
      }
      return;
    }
    case 184: {
      // Маневровый тепловоз
      railBogie(b, -0.95, 0);
      railBogie(b, 0.95, 0);
      b.boxBase('navyDark', 3.42, 0.22, 1.32, 0, 0.44, 0);
      b.boxBase('deepBlue', 1.95, 1.02, 0.96, 0.42, 0.66, 0);
      b.boxBase('safetyYellow', 1.97, 0.14, 0.98, 0.42, 0.92, 0);
      b.boxBase('deepBlue', 0.98, 1.56, 1.24, -0.82, 0.66, 0);
      b.box('darkGlass', 1.02, 0.48, 1.12, { x: -0.82, y: 1.82, z: 0 });
      b.boxBase('archWhite', 1.06, 0.1, 1.3, -0.82, 2.22, 0);
      b.box('headlight', 0.06, 0.14, 0.14, { x: 1.42, y: 1.44, z: 0 });
      return;
    }
    case 185: {
      // Стрелочный перевод
      trackBed(b, 3.25, 0.96);
      for (const sz of [-0.48, 0.48]) {
        b.box('steel', 2.25, 0.08, 0.05, { x: 0.45, y: 0.11, z: sz + 0.34, ry: -0.28 });
      }
      b.boxBase('navyDark', 0.44, 0.24, 0.36, -0.68, 0, 1.05);
      b.boxBase('safetyYellow', 0.08, 0.58, 0.08, -0.68, 0.24, 1.05);
      return;
    }
    case 186: {
      // Переезд
      trackBed(b, 3.1, 0.96);
      b.boxBase('archPlinth', 1.45, 0.15, 2.15, 0, 0, 0);
      b.boxBase('navyDark', 0.26, 0.92, 0.26, -0.95, 0, 1.02);
      b.box('medicalRed', 1.75, 0.09, 0.07, { x: -0.1, y: 0.88, z: 1.02 });
      b.box('archWhite', 0.42, 0.1, 0.08, { x: -0.42, y: 0.88, z: 1.02 });
      b.box('archWhite', 0.42, 0.1, 0.08, { x: 0.36, y: 0.88, z: 1.02 });
      b.cylinder('steel', 0.05, 0.05, 2.25, 8, { x: 0.95, y: 1.125, z: 1.02 });
      b.box('navyDark', 0.46, 0.22, 0.1, { x: 0.95, y: 1.98, z: 1.02 });
      b.cylinder('medicalRed', 0.07, 0.07, 0.08, 10, { x: 0.82, y: 1.98, z: 1.08, rx: Math.PI * 0.5 });
      b.cylinder('medicalRed', 0.07, 0.07, 0.08, 10, { x: 1.08, y: 1.98, z: 1.08, rx: Math.PI * 0.5 });
      return;
    }
    case 187: {
      // Железнодорожный светофор
      b.boxBase('archPlinth', 0.85, 0.18, 0.85, 0, 0, 0);
      b.cylinder('steel', 0.075, 0.095, 3.15, 10, { x: 0, y: 1.75, z: 0 });
      b.boxBase('navyDark', 0.46, 1.06, 0.24, 0, 2.38, 0.12);
      b.cylinder('medicalRed', 0.1, 0.1, 0.08, 12, { x: 0, y: 3.18, z: 0.24, rx: Math.PI * 0.5 });
      b.cylinder('safetyYellow', 0.1, 0.1, 0.08, 12, { x: 0, y: 2.9, z: 0.24, rx: Math.PI * 0.5 });
      b.cylinder('tealLight', 0.1, 0.1, 0.08, 12, { x: 0, y: 2.62, z: 0.24, rx: Math.PI * 0.5 });
      b.boxBase('archLight', 0.56, 0.96, 0.48, 0.68, 0, -0.18);
      return;
    }
    case 188: {
      // Тупиковый упор
      trackBed(b, 2.45, 0.96);
      for (const sz of [-0.48, 0.48]) {
        pipe(b, 'medicalRed', -0.45, 0.14, sz, 0.55, 1.02, sz, 0.06, 8);
        pipe(b, 'medicalRed', 0.98, 0.14, sz, 0.55, 1.02, sz, 0.06, 8);
      }
      b.boxBase('safetyYellow', 0.24, 0.36, 1.48, 0.45, 0.78, 0);
      b.boxBase('medicalRed', 0.26, 0.14, 1.5, 0.45, 0.89, 0);
      return;
    }
    case 189: {
      // Вагоноопрокидыватель
      b.boxBase('archPlinth', 3.25, 0.16, 2.25, 0, 0, 0);
      for (const sx of [-1.25, 0, 1.25]) {
        torus(b, 'safetyYellow', 1.08, 0.11, Math.PI * 2, { x: sx, y: 1.32, z: 0, ry: Math.PI * 0.5 }, 8, 18);
        b.boxBase('navyDark', 0.24, 0.42, 1.48, sx, 0.16, 0);
      }
      for (const ang of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
        b.box('deepBlue', 2.85, 0.14, 0.14, { x: 0, y: 1.32 + Math.cos(ang) * 1.06, z: Math.sin(ang) * 1.06 });
      }
      b.box('industrialOrange', 2.45, 0.88, 1.06, { x: 0, y: 1.24, z: 0, rx: 0.45 });
      return;
    }
    case 190: {
      // Бульдозер
      crawlerTracks(b, 2.05, 0.62, 0.56, 0.34);
      b.boxBase('safetyYellow', 1.68, 0.72, 1.02, -0.1, 0.48, 0);
      b.boxBase('navyDark', 0.92, 0.82, 0.96, -0.45, 1.2, 0);
      b.box('darkGlass', 0.76, 0.56, 0.9, { x: -0.42, y: 1.62, z: 0 });
      b.boxBase('safetyYellow', 0.98, 0.1, 1.02, -0.45, 2.02, 0);
      for (const sz of [-0.62, 0.62]) {
        pipe(b, 'darkSteel', -0.45, 0.38, sz, 1.22, 0.44, sz, 0.06, 8);
      }
      b.box('safetyYellow', 0.22, 0.88, 1.96, { x: 1.34, y: 0.48, z: 0, rz: 0.16 });
      return;
    }
    case 191: {
      // Колёсный погрузчик
      wheelRow(b, [-0.88, 0.56], 0.62, 0.44, 0.28);
      b.boxBase('safetyYellow', 1.85, 0.62, 1.04, -0.22, 0.42, 0);
      b.boxBase('navyDark', 0.88, 0.88, 0.94, -0.15, 1.04, 0);
      b.box('darkGlass', 0.76, 0.62, 0.88, { x: -0.12, y: 1.52, z: 0 });
      for (const sz of [-0.46, 0.46]) {
        pipe(b, 'darkSteel', 0.22, 1.06, sz, 1.36, 0.66, sz, 0.065, 8);
      }
      b.box('industrialOrange', 0.62, 0.58, 1.58, { x: 1.52, y: 0.44, z: 0, rz: -0.25 });
      return;
    }
    case 192: {
      // Автогрейдер
      wheelRow(b, [-1.25, -0.68, 1.22], 0.54, 0.34, 0.2);
      b.boxBase('safetyYellow', 1.35, 0.68, 0.96, -0.95, 0.46, 0);
      b.boxBase('navyDark', 0.78, 0.86, 0.88, -0.35, 1.14, 0);
      b.box('darkGlass', 0.68, 0.58, 0.82, { x: -0.32, y: 1.62, z: 0 });
      pipe(b, 'safetyYellow', -0.25, 1.05, 0, 1.22, 0.66, 0, 0.11, 8);
      b.cylinder('darkSteel', 0.36, 0.36, 0.1, 12, { x: 0.38, y: 0.52, z: 0 });
      b.box('safetyYellow', 0.16, 0.42, 1.62, { x: 0.38, y: 0.28, z: 0, ry: 0.45 });
      return;
    }
    case 193: {
      // Дорожный каток
      wheelRow(b, [-0.88], 0.58, 0.44, 0.28);
      b.boxBase('safetyYellow', 1.38, 0.64, 1.04, -0.58, 0.46, 0);
      b.boxBase('navyDark', 0.82, 0.86, 0.92, -0.45, 1.1, 0);
      b.box('darkGlass', 0.72, 0.58, 0.86, { x: -0.42, y: 1.58, z: 0 });
      b.boxBase('safetyYellow', 0.95, 0.22, 1.48, 0.78, 0.58, 0);
      drumRoll(b, 0.86, 0.52, 0, 0.52, 1.36, 'steel', 'darkSteel', 'z');
      return;
    }
    case 194: {
      // Асфальтоукладчик
      crawlerTracks(b, 1.75, 0.56, 0.44, 0.26);
      b.boxBase('industrialOrange', 1.52, 0.68, 1.18, -0.15, 0.44, 0);
      b.boxBase('navyDark', 1.05, 0.56, 1.62, 0.88, 0.38, 0);
      b.boxBase('archWhite', 0.96, 0.08, 1.24, -0.35, 2.02, 0);
      for (const sz of [-0.52, 0.52]) {
        b.boxBase('darkSteel', 0.06, 0.92, 0.06, -0.35, 1.12, sz);
      }
      b.boxBase('safetyYellow', 0.48, 0.32, 2.15, -1.18, 0.08, 0);
      return;
    }
    case 195: {
      // Автокран
      wheelRow(b, [-1.12, -0.52, 1.05], 0.58, 0.34, 0.2);
      b.boxBase('navyDark', 3.15, 0.2, 1.14, 0, 0.36, 0);
      truckCab(b, 1.08, 0.56, 1.22, 0.88, 1.04, 'safetyYellow');
      b.boxBase('safetyYellow', 1.32, 0.68, 1.04, -0.48, 0.56, 0);
      b.boxBase('navyDark', 0.64, 0.64, 0.48, -0.25, 1.12, 0.48);
      pipe(b, 'industrialOrange', -0.92, 1.18, 0, 1.28, 3.45, 0, 0.13, 8);
      pipe(b, 'darkSteel', 1.28, 3.45, 0, 1.28, 2.05, 0, 0.025, 6);
      b.boxBase('safetyYellow', 0.22, 0.28, 0.18, 1.28, 1.78, 0);
      return;
    }
    case 196: {
      // Сваебойная установка
      crawlerTracks(b, 2.15, 0.68, 0.52, 0.34);
      b.boxBase('deepBlue', 1.65, 0.72, 1.22, -0.22, 0.48, 0);
      b.boxBase('archWhite', 0.86, 0.84, 0.72, -0.1, 1.2, 0.38);
      b.boxBase('safetyYellow', 0.28, 3.68, 0.28, 0.96, 0.18, 0);
      pipe(b, 'darkSteel', -0.25, 1.24, 0, 0.96, 2.75, 0, 0.06, 8);
      b.boxBase('industrialOrange', 0.38, 0.76, 0.38, 1.16, 2.15, 0);
      b.boxBase('archPlinth', 0.24, 1.85, 0.24, 1.16, 0, 0);
      return;
    }
    case 197: {
      // Телескопический погрузчик
      wheelRow(b, [-0.88, 0.72], 0.58, 0.38, 0.24);
      b.boxBase('industrialOrange', 2.05, 0.58, 1.08, -0.1, 0.38, 0);
      b.boxBase('navyDark', 0.86, 0.88, 0.62, -0.05, 0.96, 0.24);
      b.box('darkGlass', 0.74, 0.58, 0.58, { x: 0.0, y: 1.46, z: 0.24 });
      pipe(b, 'industrialOrange', -0.92, 0.88, -0.18, 1.05, 2.25, -0.18, 0.11, 8);
      forkMast(b, 1.08, 1.85, -0.18, 0.65, 0.82, 1.85, 1);
      return;
    }
    case 198: {
      // Ножничный подъёмник
      wheelRow(b, [-0.68, 0.68], 0.44, 0.18, 0.12);
      b.boxBase('deepBlue', 1.68, 0.34, 0.96, 0, 0.16, 0);
      for (let l = 0; l < 3; l++) {
        const y0 = 0.5 + l * 0.62;
        const y1 = y0 + 0.62;
        for (const sz of [-0.36, 0.36]) {
          pipe(b, 'safetyYellow', -0.66, y0, sz, 0.66, y1, sz, 0.035, 6);
          pipe(b, 'safetyYellow', 0.66, y0, sz, -0.66, y1, sz, 0.035, 6);
        }
      }
      b.boxBase('navyDark', 1.78, 0.1, 0.98, 0, 2.36, 0);
      for (const sx of [-0.86, 0.86]) {
        for (const sz of [-0.46, 0.46]) {
          b.boxBase('safetyYellow', 0.04, 0.88, 0.04, sx, 2.46, sz);
        }
      }
      for (const sy of [2.9, 3.32]) {
        b.box('safetyYellow', 1.74, 0.04, 0.04, { x: 0, y: sy, z: -0.46 });
        b.box('safetyYellow', 1.74, 0.04, 0.04, { x: 0, y: sy, z: 0.46 });
        b.box('safetyYellow', 0.04, 0.04, 0.94, { x: -0.86, y: sy, z: 0 });
        b.box('safetyYellow', 0.04, 0.04, 0.94, { x: 0.86, y: sy, z: 0 });
      }
      return;
    }
    case 199: {
      // Коленчатый подъёмник
      wheelRow(b, [-0.72, 0.72], 0.54, 0.28, 0.18);
      b.boxBase('navyDark', 1.78, 0.32, 1.12, -0.15, 0.26, 0);
      b.boxBase('industrialOrange', 1.18, 0.54, 0.96, -0.25, 0.58, 0);
      pipe(b, 'safetyYellow', -0.65, 0.96, 0, 0.18, 2.08, 0, 0.08, 8);
      pipe(b, 'safetyYellow', 0.18, 2.08, 0, -0.48, 2.88, 0, 0.075, 8);
      pipe(b, 'industrialOrange', -0.48, 2.88, 0, 0.88, 2.98, 0, 0.065, 8);
      b.boxBase('navyDark', 0.78, 0.1, 0.92, 1.06, 2.74, 0);
      for (const sx of [0.68, 1.44]) {
        for (const sz of [-0.44, 0.44]) {
          b.boxBase('safetyYellow', 0.04, 0.78, 0.04, sx, 2.84, sz);
        }
      }
      b.box('safetyYellow', 0.78, 0.04, 0.04, { x: 1.06, y: 3.6, z: -0.44 });
      b.box('safetyYellow', 0.78, 0.04, 0.04, { x: 1.06, y: 3.6, z: 0.44 });
      b.box('safetyYellow', 0.04, 0.04, 0.9, { x: 0.68, y: 3.6, z: 0 });
      b.box('safetyYellow', 0.04, 0.04, 0.9, { x: 1.44, y: 3.6, z: 0 });
      return;
    }
  }
}
