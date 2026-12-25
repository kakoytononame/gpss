import type { ModelBuilder } from '../objectsBuilder';
import { bed, cncPanel, drumRoll, gantry, hopper, pallet, pipe, rollerBed, statusLight, torus, truckCab, vat, wheelRow, workTable } from './productionHelpers';

export function buildProductionGroup2(b: ModelBuilder, index: number): void {
  switch (index) {
    case 40: {
      // Опока
      b.boxBase('darkSteel', 1.48, 0.36, 1.18, 0, 0, 0);
      b.boxBase('archTrim', 1.48, 0.36, 1.18, 0, 0.38, 0);
      b.boxBase('cardboardDark', 1.32, 0.68, 1.02, 0, 0.08, 0);
      b.cylinder('darkSteel', 0.14, 0.08, 0.12, 10, { x: 0, y: 0.78, z: 0 });
      for (const sx of [-0.82, 0.82]) {
        b.cylinder('steel', 0.055, 0.055, 0.22, 10, { x: sx, y: 0.2, z: 0, rz: Math.PI * 0.5 });
        b.cylinder('steel', 0.055, 0.055, 0.22, 10, { x: sx, y: 0.56, z: 0, rz: Math.PI * 0.5 });
      }
      for (const sz of [-0.62, 0.62]) {
        b.boxBase('steel', 1.52, 0.06, 0.08, 0, 0.35, sz);
      }
      return;
    }
    case 41: {
      // Формовочная машина
      bed(b, 1.75, 0.28, 1.45, 'navyDark');
      b.boxBase('deepBlue', 0.56, 2.2, 0.62, -0.58, 0.28, 0);
      b.boxBase('archWhite', 1.28, 0.34, 0.86, 0.18, 1.92, 0);
      b.cylinder('steel', 0.14, 0.14, 0.44, 12, { x: 0.26, y: 1.72, z: 0 });
      b.boxBase('darkSteel', 0.96, 0.12, 0.78, 0.26, 1.44, 0);
      b.boxBase('archTrim', 0.98, 0.28, 0.82, 0.26, 0.28, 0);
      b.boxBase('cardboardDark', 0.86, 0.32, 0.72, 0.26, 0.56, 0);
      hopper(b, 0.26, 2.26, 0, 0.48, 0.18, 0.62, 'industrialOrange');
      return;
    }
    case 42: {
      // Стержневой автомат
      bed(b, 1.65, 0.24, 1.35, 'navyDark');
      gantry(b, 1.45, 2.15, 0.56, 'deepBlue', 'archWhite', 0, 0.24, 0);
      b.cylinder('industrialOrange', 0.32, 0.28, 0.78, 14, { x: 0, y: 2.55, z: 0 });
      b.boxBase('steel', 0.56, 0.52, 0.52, -0.22, 0.82, 0);
      b.boxBase('steel', 0.56, 0.52, 0.52, 0.22, 0.82, 0);
      b.boxBase('darkSteel', 1.12, 0.54, 0.64, 0, 0.24, 0);
      cncPanel(b, 0.88, 1.24, 0.48, -0.35);
      return;
    }
    case 43: {
      // Заливочная машина
      b.boxBase('darkSteel', 1.95, 0.22, 1.35, 0, 0.14, 0);
      wheelRow(b, [-0.72, 0.72], 0.58, 0.14, 0.1);
      b.boxBase('deepBlue', 0.28, 1.18, 0.28, -0.52, 0.36, 0);
      b.boxBase('deepBlue', 0.28, 1.18, 0.28, 0.52, 0.36, 0);
      b.cylinder('darkSteel', 0.44, 0.38, 0.96, 14, { x: 0, y: 1.16, z: 0.08, rx: 0.28 });
      b.cylinder('industrialOrange', 0.36, 0.36, 0.06, 14, { x: 0, y: 1.62, z: 0.2, rx: 0.28 });
      b.box('safetyYellow', 0.18, 0.12, 0.34, { x: 0, y: 1.56, z: 0.56, rx: 0.28 });
      torus(b, 'steel', 0.22, 0.028, Math.PI * 2, { x: 0.74, y: 1.24, z: 0, ry: Math.PI * 0.5 });
      return;
    }
    case 44: {
      // Выбивная решётка
      b.boxBase('navyDark', 2.05, 0.48, 1.48, 0, 0, 0);
      for (const sx of [-0.88, 0.88]) {
        for (const sz of [-0.6, 0.6]) {
          b.cylinder('safetyYellow', 0.08, 0.08, 0.26, 8, { x: sx, y: 0.61, z: sz });
        }
      }
      b.boxBase('industrialOrange', 2.18, 0.22, 1.56, 0, 0.74, 0);
      for (let i = -5; i <= 5; i++) {
        b.boxBase('steel', 0.06, 0.08, 1.38, i * 0.18, 0.96, 0);
      }
      b.boxBase('darkSteel', 0.95, 0.32, 0.78, 0, 1.04, 0);
      return;
    }
    case 45: {
      // Дробемётная камера
      b.boxBase('navyDark', 1.68, 2.38, 1.52, -0.15, 0, 0);
      b.boxBase('archTrim', 0.62, 1.72, 0.08, -0.5, 0.24, 0.78);
      b.boxBase('archTrim', 0.62, 1.72, 0.08, 0.18, 0.24, 0.78);
      b.boxBase('safetyYellow', 0.32, 2.95, 0.32, 0.88, 0, -0.25);
      b.boxBase('deepBlue', 0.54, 0.54, 0.54, -0.15, 2.38, 0);
      b.cylinder('industrialOrange', 0.24, 0.24, 0.32, 12, { x: -1.08, y: 1.48, z: 0, rz: Math.PI * 0.5 });
      b.boxBase('archLight', 0.48, 1.62, 0.58, 0.96, 0, 0.42);
      return;
    }
    case 46: {
      // Смеситель песка
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        b.boxBase('darkSteel', 0.14, 0.56, 0.14, Math.cos(a) * 0.78, 0, Math.sin(a) * 0.78);
      }
      b.cylinder('deepBlue', 1.02, 0.98, 0.56, 18, { x: 0, y: 0.84, z: 0 });
      b.cylinder('cardboardDark', 0.92, 0.92, 0.12, 18, { x: 0, y: 1.08, z: 0 });
      b.cylinder('navyDark', 0.22, 0.24, 0.82, 12, { x: 0, y: 1.38, z: 0 });
      b.cylinder('steel', 0.08, 0.08, 1.48, 10, { x: 0, y: 1.24, z: 0, rz: Math.PI * 0.5 });
      drumRoll(b, -0.52, 1.24, 0, 0.28, 0.22, 'darkSteel', 'steel', 'x');
      drumRoll(b, 0.52, 1.24, 0, 0.28, 0.22, 'darkSteel', 'steel', 'x');
      return;
    }
    case 47: {
      // Пресс-форма
      b.boxBase('darkSteel', 1.32, 0.14, 1.12, 0, 0, 0);
      b.boxBase('steel', 1.16, 0.36, 0.96, 0, 0.14, 0);
      b.boxBase('archTrim', 0.68, 0.12, 0.56, 0, 0.5, 0);
      b.boxBase('steel', 1.16, 0.34, 0.96, 0, 0.76, 0);
      b.boxBase('darkSteel', 1.32, 0.14, 1.12, 0, 1.1, 0);
      for (const sx of [-0.48, 0.48]) {
        for (const sz of [-0.38, 0.38]) {
          b.cylinder('steel', 0.04, 0.04, 0.96, 10, { x: sx, y: 0.62, z: sz });
        }
      }
      for (const sz of [-0.52, 0.52]) {
        b.cylinder('teal', 0.03, 0.03, 0.14, 8, { x: -0.25, y: 0.32, z: sz, rx: Math.PI * 0.5 });
        b.cylinder('industrialOrange', 0.03, 0.03, 0.14, 8, { x: 0.25, y: 0.92, z: sz, rx: Math.PI * 0.5 });
      }
      return;
    }
    case 48: {
      // Термическая печь
      b.boxBase('navyDark', 2.15, 1.98, 1.56, 0, 0, -0.18);
      b.boxBase('archTrim', 2.22, 0.16, 1.62, 0, 1.98, -0.18);
      b.boxBase('industrialOrange', 1.24, 0.88, 0.08, 0, 0.44, 0.6);
      b.boxBase('darkSteel', 1.36, 0.98, 0.14, 0, 1.05, 0.66);
      b.boxBase('steel', 1.22, 0.24, 0.72, 0, 0.14, 0.76);
      b.cylinder('darkSteel', 0.18, 0.2, 0.86, 12, { x: -0.62, y: 2.55, z: -0.45 });
      cncPanel(b, 1.2, 1.22, 0.56, -0.3);
      return;
    }
    case 49: {
      // Закалочная ванна
      vat(b, -0.22, 0, 0, 1.98, 1.12, 1.48, 'navyDark', 'teal');
      b.boxBase('steel', 1.32, 0.42, 0.96, -0.22, 1.18, 0);
      b.boxBase('deepBlue', 0.36, 2.15, 0.36, 1.08, 0, -0.28);
      b.boxBase('safetyYellow', 1.45, 0.16, 0.22, 0.42, 2.02, -0.28);
      pipe(b, 'darkSteel', -0.22, 2.02, -0.28, -0.22, 1.6, 0, 0.03, 6);
      b.boxBase('archLight', 0.52, 0.92, 0.68, 1.12, 0, 0.36);
      return;
    }
    case 50: {
      // Лесовоз
      wheelRow(b, [-1.2, -0.58, 1.05], 0.56, 0.34, 0.2);
      b.boxBase('darkSteel', 3.25, 0.16, 0.92, -0.05, 0.36, 0);
      truckCab(b, 1.08, 0.52, 1.16, 0.96, 1.24, 'industrialOrange');
      for (const sx of [-1.45, -0.65, 0.15]) {
        for (const sz of [-0.56, 0.56]) {
          b.boxBase('safetyYellow', 0.09, 1.18, 0.09, sx, 0.52, sz);
        }
      }
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3 - (r % 2); c++) {
          const cz = (c - (2 - (r % 2)) * 0.5) * 0.3;
          b.cylinder('bark', 0.14, 0.14, 2.25, 10, { x: -0.58, y: 0.72 + r * 0.26, z: cz, rz: Math.PI * 0.5 });
        }
      }
      return;
    }
    case 51: {
      // Склад брёвен
      for (const sx of [-0.95, 0.95]) {
        b.boxBase('darkSteel', 0.14, 0.14, 1.92, sx, 0, 0);
        for (const sz of [-0.92, 0.92]) {
          b.boxBase('safetyYellow', 0.1, 1.32, 0.1, sx, 0.14, sz);
        }
      }
      const rows = [5, 4, 3, 2];
      rows.forEach((cnt, r) => {
        for (let c = 0; c < cnt; c++) {
          const cz = (c - (cnt - 1) * 0.5) * 0.32;
          b.cylinder(c % 2 === 0 ? 'bark' : 'wood', 0.15, 0.15, 2.75, 10, {
            x: 0,
            y: 0.29 + r * 0.27,
            z: cz,
            rz: Math.PI * 0.5,
          });
        }
      });
      return;
    }
    case 52: {
      // Окорочный станок
      rollerBed(b, 3.05, 0.88, 0.62, 0, 'darkSteel');
      b.boxBase('deepBlue', 0.66, 1.56, 1.18, 0, 0, 0);
      torus(b, 'safetyYellow', 0.34, 0.08, Math.PI * 2, { x: 0, y: 0.88, z: 0, ry: Math.PI * 0.5 });
      b.cylinder('bark', 0.18, 0.18, 1.55, 12, { x: -0.82, y: 0.88, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('wood', 0.16, 0.16, 1.55, 12, { x: 0.82, y: 0.88, z: 0, rz: Math.PI * 0.5 });
      return;
    }
    case 53: {
      // Лесопильная рама
      bed(b, 1.95, 0.28, 1.45, 'navyDark');
      gantry(b, 1.32, 2.45, 0.56, 'teal', 'archWhite', 0, 0.28, 0);
      for (let i = -3; i <= 3; i++) {
        b.box('steel', 0.02, 1.25, 0.12, { x: i * 0.11, y: 1.38, z: 0 });
      }
      drumRoll(b, 0, 0.92, -0.45, 0.14, 0.96, 'darkSteel', 'steel', 'x');
      drumRoll(b, 0, 0.92, 0.45, 0.14, 0.96, 'darkSteel', 'steel', 'x');
      b.cylinder('bark', 0.22, 0.22, 2.55, 12, { x: 0, y: 0.64, z: 0, rx: Math.PI * 0.5 });
      return;
    }
    case 54: {
      // Рейсмус
      bed(b, 1.28, 0.64, 1.12, 'deepBlue');
      b.boxBase('steel', 1.12, 0.1, 1.02, 0, 0.64, 0);
      b.boxBase('archWhite', 1.06, 0.54, 0.72, 0, 0.98, 0);
      b.cylinder('darkSteel', 0.11, 0.14, 0.34, 10, { x: 0, y: 1.66, z: -0.12 });
      b.boxBase('wood', 1.85, 0.07, 0.48, 0, 0.74, 0);
      torus(b, 'steel', 0.12, 0.02, Math.PI * 2, { x: 0.72, y: 0.96, z: 0, ry: Math.PI * 0.5 });
      return;
    }
    case 55: {
      // Фуговальный станок
      b.boxBase('deepBlue', 1.35, 0.68, 0.68, 0, 0, 0);
      b.boxBase('steel', 2.45, 0.1, 0.54, 0, 0.68, 0);
      b.cylinder('darkSteel', 0.06, 0.06, 0.52, 10, { x: 0, y: 0.74, z: 0, rx: Math.PI * 0.5 });
      b.boxBase('archWhite', 1.25, 0.22, 0.06, 0, 0.78, -0.22);
      b.boxBase('safetyYellow', 0.42, 0.05, 0.24, 0, 0.8, 0.08);
      return;
    }
    case 56: {
      // Кромкооблицовщик
      b.boxBase('archWhite', 3.1, 0.92, 0.92, 0, 0, 0);
      b.boxBase('deepBlue', 2.95, 0.42, 0.62, 0, 0.92, -0.06);
      b.boxBase('darkGlass', 2.4, 0.26, 0.04, 0, 1.02, 0.26);
      b.cylinder('steel', 0.34, 0.34, 0.06, 14, { x: -1.24, y: 0.98, z: 0.44 });
      b.cylinder('wood', 0.28, 0.28, 0.05, 14, { x: -1.24, y: 1.04, z: 0.44 });
      b.boxBase('wood', 1.45, 0.04, 0.58, 0.15, 0.92, 0.36);
      cncPanel(b, -1.38, 1.42, 0.46, 0.25);
      return;
    }
    case 57: {
      // Сушильная камера досок
      b.boxBase('archLight', 2.95, 2.35, 2.15, 0, 0, 0);
      b.boxBase('deepBlue', 3.02, 0.18, 2.22, 0, 2.35, 0);
      b.boxBase('navyDark', 2.35, 1.98, 0.1, 0, 0.08, 1.04);
      for (let i = 0; i < 6; i++) {
        b.boxBase(i % 2 === 0 ? 'wood' : 'cardboard', 2.1, 0.22, 1.55, 0, 0.16 + i * 0.28, 0.12);
      }
      b.boxBase('archWhite', 1.15, 2.02, 0.12, -1.25, 0.08, 1.14);
      for (const sx of [-0.75, 0.75]) {
        b.cylinder('darkSteel', 0.28, 0.28, 0.26, 12, { x: sx, y: 2.62, z: 0 });
      }
      return;
    }
    case 58: {
      // Пресс шпона
      bed(b, 2.25, 0.34, 1.45, 'navyDark');
      for (const sx of [-0.98, 0.98]) {
        for (const sz of [-0.58, 0.58]) {
          b.cylinder('steel', 0.065, 0.065, 2.25, 10, { x: sx, y: 1.46, z: sz });
        }
      }
      b.boxBase('deepBlue', 2.2, 0.34, 1.38, 0, 2.42, 0);
      for (let i = 0; i < 6; i++) {
        b.boxBase('steel', 1.88, 0.08, 1.16, 0, 0.72 + i * 0.24, 0);
        b.boxBase('wood', 1.76, 0.04, 1.06, 0, 0.8 + i * 0.24, 0);
      }
      for (const sx of [-0.55, 0.55]) {
        b.cylinder('industrialOrange', 0.14, 0.14, 0.42, 12, { x: sx, y: 0.52, z: 0 });
      }
      return;
    }
    case 59: {
      // Фрезерный стол по дереву
      b.boxBase('deepBlue', 1.18, 0.78, 0.86, 0, 0, 0);
      b.boxBase('archWhite', 1.45, 0.08, 1.02, 0, 0.78, 0);
      b.boxBase('steel', 0.38, 0.02, 0.32, 0, 0.86, 0);
      b.cylinder('industrialOrange', 0.045, 0.035, 0.14, 10, { x: 0, y: 0.93, z: 0 });
      b.boxBase('archTrim', 1.32, 0.18, 0.1, 0, 0.86, -0.18);
      b.cylinder('darkSteel', 0.06, 0.06, 0.26, 8, { x: 0, y: 0.96, z: -0.32, rx: Math.PI * 0.5 });
      return;
    }
    case 60: {
      // Раскроечный центр
      b.boxBase('archWhite', 2.85, 0.86, 1.65, 0, 0, -0.25);
      b.boxBase('steel', 2.95, 0.08, 1.12, 0, 0.82, 0.42);
      b.boxBase('deepBlue', 2.88, 0.38, 0.42, 0, 1.02, -0.05);
      b.boxBase('wood', 2.15, 0.05, 1.18, 0, 0.9, 0.32);
      b.boxBase('safetyYellow', 2.65, 0.08, 0.14, 0, 0.98, 0.16);
      cncPanel(b, 1.42, 1.38, 0.56, -0.4);
      return;
    }
    case 61: {
      // Сверлильно-присадочный станок
      bed(b, 1.85, 0.78, 1.18, 'deepBlue');
      b.boxBase('archWhite', 1.68, 0.1, 0.92, 0, 0.78, 0.05);
      b.boxBase('navyDark', 1.62, 0.36, 0.26, 0, 1.24, -0.12);
      for (let i = -3; i <= 3; i++) {
        b.cylinder('steel', 0.018, 0.012, 0.24, 8, { x: i * 0.18, y: 1.12, z: -0.04 });
      }
      for (const sx of [-0.55, 0.55]) {
        b.cylinder('industrialOrange', 0.06, 0.06, 0.36, 10, { x: sx, y: 1.42, z: 0.12 });
      }
      b.boxBase('wood', 1.28, 0.04, 0.64, 0, 0.88, 0.08);
      return;
    }
    case 62: {
      // Вайма
      b.boxBase('navyDark', 2.55, 0.18, 0.92, 0, 0, 0);
      b.box('deepBlue', 2.45, 1.86, 0.14, { x: 0, y: 1.08, z: -0.14, rx: -0.16 });
      for (const sx of [-0.95, -0.32, 0.32, 0.95]) {
        b.box('safetyYellow', 0.1, 1.92, 0.16, { x: sx, y: 1.1, z: -0.06, rx: -0.16 });
        b.cylinder('industrialOrange', 0.055, 0.055, 0.42, 8, { x: sx, y: 1.95, z: -0.18, rx: -0.16 });
      }
      b.box('wood', 1.75, 1.22, 0.08, { x: 0, y: 0.92, z: 0.04, rx: -0.16 });
      return;
    }
    case 63: {
      // Лакокрасочный пост
      b.boxBase('archWhite', 2.45, 2.28, 0.48, 0, 0, -0.78);
      b.boxBase('archLight', 0.12, 2.28, 1.56, -1.16, 0, -0.18);
      b.boxBase('archLight', 0.12, 2.28, 1.56, 1.16, 0, -0.18);
      b.boxBase('deepBlue', 2.45, 0.24, 1.62, 0, 2.28, -0.18);
      b.boxBase('teal', 1.95, 1.45, 0.08, 0, 0.48, -0.52);
      b.cylinder('darkSteel', 0.26, 0.28, 0.62, 12, { x: 0, y: 2.82, z: -0.45 });
      b.cylinder('darkSteel', 0.22, 0.28, 0.72, 12, { x: 0, y: 0.36, z: 0.28 });
      b.boxBase('wood', 0.92, 0.05, 0.62, 0, 0.74, 0.28);
      return;
    }
    case 64: {
      // Стенд сборки шкафов
      workTable(b, -0.15, 0, 0.05, 2.15, 0.72, 1.15, 'wood', 'deepBlue');
      b.boxBase('archWhite', 1.35, 1.15, 0.56, -0.15, 0.72, -0.05);
      b.boxBase('archLight', 1.24, 1.04, 0.5, -0.15, 0.78, 0.02);
      for (const sx of [-0.92, 0.62]) {
        b.boxBase('industrialOrange', 0.1, 1.28, 0.14, sx, 0.72, -0.05);
      }
      b.boxBase('safetyYellow', 0.48, 0.96, 0.52, 1.22, 0, 0.1);
      return;
    }
    case 65: {
      // Стойка мебельных щитов
      b.boxBase('navyDark', 2.15, 0.14, 1.24, 0, 0.12, 0);
      wheelRow(b, [-0.88, 0.88], 0.52, 0.12, 0.08);
      for (const sx of [-0.82, 0, 0.82]) {
        pipe(b, 'deepBlue', sx, 0.26, -0.54, sx, 1.88, 0, 0.04, 6);
        pipe(b, 'deepBlue', sx, 0.26, 0.54, sx, 1.88, 0, 0.04, 6);
      }
      for (let i = 0; i < 3; i++) {
        b.box(i === 1 ? 'archWhite' : 'wood', 1.98, 1.56, 0.05, { x: 0, y: 1.06, z: 0.26 + i * 0.09, rx: -0.22 });
        b.box(i === 0 ? 'cardboard' : 'archLight', 1.98, 1.56, 0.05, { x: 0, y: 1.06, z: -0.26 - i * 0.09, rx: 0.22 });
      }
      return;
    }
    case 66: {
      // Палета фасадов
      pallet(b, 0, 0, 0, 1.56, 1.08);
      for (let i = 0; i < 6; i++) {
        b.boxBase(i % 2 === 0 ? 'archWhite' : 'archLight', 0.62, 0.06, 0.92, -0.36, 0.13 + i * 0.08, 0);
        b.boxBase(i % 2 === 0 ? 'wood' : 'cardboard', 0.62, 0.06, 0.92, 0.36, 0.13 + i * 0.08, 0);
      }
      return;
    }
    case 67: {
      // Корпус шкафа
      b.boxBase('wood', 1.38, 0.1, 0.64, 0, 0, 0);
      b.boxBase('wood', 1.38, 0.08, 0.64, 0, 2.02, 0);
      b.boxBase('wood', 0.08, 2.02, 0.64, -0.65, 0.04, 0);
      b.boxBase('wood', 0.08, 2.02, 0.64, 0.65, 0.04, 0);
      b.boxBase('cardboard', 1.24, 1.94, 0.05, 0, 0.08, -0.29);
      b.boxBase('wood', 0.06, 1.94, 0.56, 0, 0.08, 0);
      for (const sy of [0.58, 1.06, 1.54]) {
        b.boxBase('wood', 0.6, 0.05, 0.54, 0.32, sy, 0.02);
      }
      b.cylinder('steel', 0.02, 0.02, 0.58, 8, { x: -0.32, y: 1.72, z: 0, rz: Math.PI * 0.5 });
      b.boxBase('archWhite', 0.58, 0.22, 0.52, -0.32, 0.12, 0.04);
      b.boxBase('archWhite', 0.58, 0.22, 0.52, -0.32, 0.38, 0.04);
      return;
    }
    case 68: {
      // Диван
      for (const sx of [-1.02, 1.02]) {
        for (const sz of [-0.42, 0.42]) {
          b.boxBase('bark', 0.08, 0.16, 0.08, sx, 0, sz);
        }
      }
      b.boxBase('teal', 2.24, 0.24, 0.96, 0, 0.16, 0);
      b.boxBase('teal', 0.24, 0.48, 0.96, -1.0, 0.4, 0);
      b.boxBase('teal', 0.24, 0.48, 0.96, 1.0, 0.4, 0);
      b.boxBase('teal', 2.0, 0.64, 0.24, 0, 0.4, -0.36);
      for (const sx of [-0.58, 0, 0.58]) {
        b.boxBase('archLight', 0.55, 0.18, 0.68, sx, 0.4, 0.12);
        b.box('archWhite', 0.54, 0.42, 0.16, { x: sx, y: 0.78, z: -0.18, rx: -0.16 });
      }
      return;
    }
    case 69: {
      // Мебельный фургон
      wheelRow(b, [-1.08, 0.96], 0.58, 0.34, 0.2);
      b.boxBase('darkSteel', 3.15, 0.16, 1.04, -0.05, 0.34, 0);
      truckCab(b, 1.06, 0.5, 1.24, 0.92, 1.26, 'deepBlue');
      b.boxBase('archWhite', 2.18, 1.62, 1.38, -0.52, 0.52, 0);
      b.boxBase('archLight', 2.2, 0.12, 1.4, -0.52, 2.08, 0);
      b.box('steel', 0.08, 0.76, 1.28, { x: -1.66, y: 0.72, z: 0, rz: 0.24 });
      return;
    }
    case 70: {
      // Кипы хлопка
      for (const sx of [-0.72, 0.72]) {
        b.boxBase('wood', 0.16, 0.1, 1.24, sx, 0, 0);
      }
      for (const [cx, cy, cz] of [
        [-0.56, 0.1, 0],
        [0.56, 0.1, 0],
        [0, 0.84, 0],
      ]) {
        b.boxBase('archWhite', 0.96, 0.72, 1.18, cx, cy, cz);
        for (const sz of [-0.34, 0, 0.34]) {
          b.box('darkSteel', 0.99, 0.74, 0.03, { x: cx, y: cy + 0.36, z: cz + sz });
        }
      }
      return;
    }
    case 71: {
      // Чесальная машина
      bed(b, 2.65, 0.36, 1.24, 'navyDark');
      drumRoll(b, -0.96, 0.86, 0, 0.32, 0.96, 'archWhite', 'darkSteel', 'z');
      drumRoll(b, -0.1, 1.04, 0, 0.58, 1.04, 'deepBlue', 'steel', 'z');
      drumRoll(b, 0.72, 0.88, 0, 0.28, 0.98, 'steel', 'darkSteel', 'z');
      b.cylinder('teal', 0.28, 0.26, 0.78, 12, { x: 1.28, y: 0.39, z: 0 });
      b.cylinder('archWhite', 0.24, 0.24, 0.08, 12, { x: 1.28, y: 0.8, z: 0 });
      return;
    }
    case 72: {
      // Прядильная машина
      b.boxBase('archWhite', 3.05, 0.86, 0.76, 0, 0, 0);
      b.boxBase('deepBlue', 0.42, 1.48, 0.82, -1.32, 0, 0);
      b.boxBase('steel', 2.48, 0.08, 0.42, 0.16, 1.56, 0);
      for (let i = -4; i <= 4; i++) {
        b.cylinder('archLight', 0.075, 0.09, 0.28, 10, { x: 0.16 + i * 0.26, y: 1.38, z: 0 });
        b.cylinder('teal', 0.04, 0.055, 0.22, 8, { x: 0.16 + i * 0.26, y: 0.98, z: 0.26 });
      }
      return;
    }
    case 73: {
      // Красильная ванна
      vat(b, 0, 0, 0, 2.15, 1.02, 1.32, 'steel', 'deepBlue');
      for (const sx of [-0.92, 0.92]) {
        b.boxBase('darkSteel', 0.12, 0.86, 0.16, sx, 1.02, 0);
      }
      drumRoll(b, 0, 1.72, 0, 0.22, 1.76, 'archTrim', 'steel', 'x');
      b.boxBase('teal', 1.48, 0.86, 0.05, 0, 0.92, 0.18);
      b.boxBase('teal', 1.48, 0.86, 0.05, 0, 0.92, -0.18);
      return;
    }
    case 74: {
      // Раскройный стол
      workTable(b, 0, 0, 0, 3.05, 0.84, 1.52, 'archWhite', 'darkSteel');
      b.boxBase('teal', 2.42, 0.04, 1.28, 0.12, 0.84, 0);
      drumRoll(b, -1.36, 1.08, 0, 0.16, 1.32, 'deepBlue', 'steel', 'z');
      b.boxBase('safetyYellow', 0.18, 0.24, 1.56, 0.35, 0.88, 0);
      b.cylinder('medicalRed', 0.09, 0.09, 0.05, 10, { x: 0.45, y: 0.98, z: 0.25, rx: Math.PI * 0.5 });
      return;
    }
    case 75: {
      // Оверлок
      workTable(b, 0, 0, 0, 1.32, 0.78, 0.76, 'wood', 'darkSteel');
      b.box('steel', 0.32, 0.04, 0.24, { x: 0, y: 0.16, z: 0.12, rx: 0.2 });
      b.boxBase('archWhite', 0.44, 0.34, 0.32, -0.05, 0.78, 0);
      b.boxBase('teal', 0.26, 0.18, 0.24, 0.18, 0.78, 0.06);
      b.cylinder('steel', 0.018, 0.018, 0.72, 6, { x: -0.44, y: 1.14, z: -0.22 });
      for (const [dx, dz] of [
        [-0.08, -0.08],
        [0.08, -0.08],
        [-0.08, 0.08],
        [0.08, 0.08],
      ]) {
        b.cone('medicalRed', 0.045, 0.16, 8, { x: -0.44 + dx, y: 0.92, z: -0.22 + dz });
      }
      return;
    }
    case 76: {
      // Гладильный пресс
      b.boxBase('navyDark', 1.48, 0.76, 0.88, 0, 0, 0);
      b.boxBase('archLight', 1.38, 0.14, 0.68, 0, 0.76, 0.06);
      b.box('deepBlue', 1.36, 0.14, 0.66, { x: 0, y: 1.24, z: -0.18, rx: -0.42 });
      for (const sx of [-0.52, 0.52]) {
        pipe(b, 'steel', sx, 0.76, -0.34, sx, 1.26, -0.34, 0.035, 8);
      }
      b.cylinder('steel', 0.18, 0.18, 0.52, 12, { x: 0.96, y: 0.42, z: -0.18 });
      return;
    }
    case 77: {
      // Стойка лекал
      wheelRow(b, [-0.72, 0.72], 0.34, 0.08, 0.06);
      b.boxBase('darkSteel', 1.65, 0.08, 0.76, 0, 0.12, 0);
      for (const sx of [-0.76, 0.76]) {
        b.cylinder('steel', 0.03, 0.03, 1.72, 8, { x: sx, y: 1.04, z: 0 });
      }
      b.cylinder('steel', 0.03, 0.03, 1.56, 8, { x: 0, y: 1.88, z: 0, rz: Math.PI * 0.5 });
      for (let i = -3; i <= 3; i++) {
        b.boxBase(i % 2 === 0 ? 'cardboard' : 'archLight', 0.03, 0.92 + (Math.abs(i) % 2) * 0.18, 0.56, i * 0.2, 0.82, 0);
      }
      return;
    }
    case 78: {
      // Колодки обуви
      wheelRow(b, [-0.66, 0.66], 0.38, 0.09, 0.06);
      b.boxBase('deepBlue', 1.52, 0.08, 0.84, 0, 0.14, 0);
      for (const sx of [-0.7, 0.7]) {
        for (const sz of [-0.36, 0.36]) {
          b.boxBase('darkSteel', 0.05, 1.38, 0.05, sx, 0.22, sz);
        }
      }
      for (const sy of [0.22, 0.78, 1.34]) {
        b.boxBase('archLight', 1.44, 0.05, 0.78, 0, sy, 0);
        for (let i = -2; i <= 2; i++) {
          for (const sz of [-0.18, 0.18]) {
            b.boxBase('wood', 0.12, 0.14, 0.28, i * 0.26, sy + 0.05, sz);
            b.boxBase('wood', 0.11, 0.12, 0.14, i * 0.26, sy + 0.19, sz - 0.06);
          }
        }
      }
      return;
    }
    case 79: {
      // Пресс приклейки подошв
      b.boxBase('deepBlue', 1.48, 0.82, 0.96, 0, 0, 0);
      gantry(b, 1.36, 1.08, 0.42, 'archWhite', 'navyDark', 0, 0.82, -0.06);
      for (const sx of [-0.34, 0.34]) {
        b.boxBase('rubber', 0.36, 0.16, 0.58, sx, 0.82, 0.06);
        b.boxBase('bark', 0.22, 0.14, 0.42, sx, 0.98, 0.06);
        b.cylinder('steel', 0.045, 0.045, 0.54, 10, { x: sx, y: 1.48, z: 0.06 });
        b.boxBase('industrialOrange', 0.24, 0.08, 0.38, sx, 1.18, 0.06);
      }
      statusLight(b, 0.56, 1.9, -0.06);
      return;
    }
  }
}
