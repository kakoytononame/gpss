import type { ModelBuilder } from '../objectsBuilder';
import {
  boxesStack,
  cncPanel,
  conveyorBelt,
  drumRoll,
  forkMast,
  gantry,
  pallet,
  pipe,
  rackBay,
  rollerBed,
  rollers,
  statusLight,
  wheelRow,
  workTable,
} from './productionHelpers';

export function buildProductionGroup4(b: ModelBuilder, index: number): void {
  switch (index) {
    case 120: {
      // Роликовый поворот
      const cx = -0.85;
      const cz = -0.85;
      const steps = 11;
      for (let i = 0; i < steps; i++) {
        const a = (i / (steps - 1)) * Math.PI * 0.5;
        const rx = cx + Math.cos(a) * 1.15;
        const rz = cz + Math.sin(a) * 1.15;
        b.cylinder('steel', 0.038, 0.032, 0.78, 8, { x: rx, y: 0.72, z: rz, rx: Math.PI * 0.5, rz: a });
        if (i % 5 === 0) {
          for (const rr of [0.74, 1.56]) {
            b.boxBase('darkSteel', 0.06, 0.68, 0.06, cx + Math.cos(a) * rr, 0, cz + Math.sin(a) * rr);
          }
        }
        if (i < steps - 1) {
          const a2 = ((i + 1) / (steps - 1)) * Math.PI * 0.5;
          for (const rr of [0.74, 1.56]) {
            pipe(b, 'deepBlue', cx + Math.cos(a) * rr, 0.72, cz + Math.sin(a) * rr, cx + Math.cos(a2) * rr, 0.72, cz + Math.sin(a2) * rr, 0.045, 6);
          }
        }
      }
      return;
    }
    case 121: {
      // Ленточный подъём
      conveyorBelt(b, 2.85, 0.82, 0.48, 1.52, 'deepBlue', 'rubber');
      for (let i = -3; i <= 3; i++) {
        const t = (i + 3) / 6;
        const px = -1.1 + t * 2.2;
        const py = 0.64 + t * 0.82;
        b.box('safetyYellow', 0.04, 0.05, 0.76, { x: px, y: py, z: 0, rz: 0.35 });
      }
      return;
    }
    case 122: {
      // Цепной транспортёр
      for (const lx of [-1.25, 0, 1.25]) {
        for (const lz of [-0.46, 0.46]) {
          b.boxBase('darkSteel', 0.07, 0.62, 0.07, lx, 0, lz);
        }
        b.box('darkSteel', 0.06, 0.06, 0.96, { x: lx, y: 0.56, z: 0 });
      }
      for (const sz of [-0.42, 0, 0.42]) {
        b.boxBase('deepBlue', 2.85, 0.1, 0.09, 0, 0.62, sz);
        b.boxBase('steel', 2.9, 0.04, 0.05, 0, 0.72, sz);
        b.cylinder('industrialOrange', 0.075, 0.075, 0.06, 10, { x: -1.44, y: 0.67, z: sz, rx: Math.PI * 0.5 });
        b.cylinder('industrialOrange', 0.075, 0.075, 0.06, 10, { x: 1.44, y: 0.67, z: sz, rx: Math.PI * 0.5 });
      }
      b.cylinder('navyDark', 0.12, 0.12, 0.32, 10, { x: -1.25, y: 0.42, z: -0.62, rx: Math.PI * 0.5 });
      return;
    }
    case 123: {
      // Пластинчатая лента
      for (const lx of [-1.2, 0, 1.2]) {
        for (const lz of [-0.42, 0.42]) {
          b.boxBase('darkSteel', 0.07, 0.62, 0.07, lx, 0, lz);
        }
      }
      for (const sz of [-0.46, 0.46]) {
        b.boxBase('navyDark', 2.95, 0.16, 0.06, 0, 0.62, sz);
      }
      for (let i = -8; i <= 8; i++) {
        b.boxBase(i % 2 === 0 ? 'steel' : 'archLight', 0.15, 0.04, 0.84, i * 0.17, 0.72, 0);
      }
      return;
    }
    case 124: {
      // Поворотный стол
      b.cylinder('navyDark', 0.82, 0.88, 0.34, 16, { x: 0, y: 0.17, z: 0 });
      b.cylinder('safetyYellow', 0.86, 0.86, 0.08, 16, { x: 0, y: 0.38, z: 0 });
      b.boxBase('deepBlue', 1.48, 0.14, 1.04, 0, 0.42, 0);
      rollers(b, -0.64, 0.64, 0.58, 0, 0.88, 6);
      b.boxBase('cardboard', 0.72, 0.46, 0.68, 0, 0.62, 0);
      return;
    }
    case 125: {
      // Телескопический конвейер
      b.boxBase('navyDark', 1.38, 0.78, 0.96, -0.95, 0, 0);
      b.boxBase('deepBlue', 1.48, 0.24, 0.88, -0.9, 0.78, 0);
      b.boxBase('deepBlue', 1.25, 0.2, 0.8, 0.18, 0.82, 0);
      b.boxBase('safetyYellow', 1.15, 0.16, 0.72, 1.12, 0.86, 0);
      b.boxBase('rubber', 3.15, 0.04, 0.66, 0.05, 1.02, 0);
      return;
    }
    case 126: {
      // Поперечный трансфер
      rollerBed(b, 2.55, 0.96, 0.74, 0, 'deepBlue');
      for (const sx of [-0.32, 0, 0.32]) {
        b.boxBase('industrialOrange', 0.09, 0.16, 1.38, sx, 0.66, 0);
        b.boxBase('rubber', 0.07, 0.04, 1.34, sx, 0.82, 0);
      }
      b.boxBase('cardboard', 0.54, 0.42, 0.52, 0, 0.86, 0.18);
      return;
    }
    case 127: {
      // Спиральный конвейер
      b.cylinder('navyDark', 0.42, 0.46, 2.75, 14, { x: 0, y: 1.375, z: 0 });
      b.boxBase('archPlinth', 1.95, 0.1, 1.95, 0, 0, 0);
      const segs = 28;
      for (let i = 0; i < segs; i++) {
        const t = i / (segs - 1);
        const a = t * Math.PI * 3.5;
        const y = 0.34 + t * 2.15;
        b.box('deepBlue', 0.52, 0.08, 0.24, { x: Math.cos(a) * 0.74, y, z: Math.sin(a) * 0.74, ry: -a });
        b.box('steel', 0.44, 0.03, 0.18, { x: Math.cos(a) * 0.74, y: y + 0.05, z: Math.sin(a) * 0.74, ry: -a });
      }
      return;
    }
    case 128: {
      // Подвесной монорельс
      for (const sx of [-1.42, 1.42]) {
        b.boxBase('safetyYellow', 0.16, 2.85, 0.16, sx, 0, -0.58);
        b.boxBase('safetyYellow', 0.16, 0.18, 0.88, sx, 2.68, -0.22);
      }
      b.boxBase('navyDark', 3.2, 0.2, 0.16, 0, 2.52, 0.14);
      b.boxBase('industrialOrange', 0.42, 0.24, 0.28, 0.15, 2.28, 0.14);
      pipe(b, 'darkSteel', 0.15, 2.28, 0.14, 0.15, 1.56, 0.14, 0.03, 6);
      b.boxBase('steel', 0.56, 0.46, 0.48, 0.15, 1.1, 0.14);
      return;
    }
    case 129: {
      // Отсекатель потока
      rollerBed(b, 2.45, 0.92, 0.74, 0, 'deepBlue');
      b.cylinder('industrialOrange', 0.07, 0.07, 0.36, 10, { x: -0.35, y: 0.94, z: -0.44 });
      b.box('safetyYellow', 0.96, 0.22, 0.07, { x: 0.06, y: 0.94, z: -0.14, ry: -0.62 });
      for (const sz of [-0.46, 0.46]) {
        b.boxBase('navyDark', 0.08, 0.34, 0.08, -0.82, 0.74, sz);
      }
      return;
    }
    case 130: {
      // Рохля
      for (const sz of [-0.22, 0.22]) {
        b.boxBase('safetyYellow', 1.18, 0.07, 0.14, 0.24, 0.08, sz);
        b.wheelZ(0.72, sz, 0.055, 0.08);
      }
      b.boxBase('safetyYellow', 0.28, 0.38, 0.56, -0.44, 0.12, 0);
      b.cylinder('darkSteel', 0.08, 0.08, 0.42, 10, { x: -0.52, y: 0.36, z: 0 });
      b.wheelZ(-0.52, -0.09, 0.1, 0.06);
      b.wheelZ(-0.52, 0.09, 0.1, 0.06);
      pipe(b, 'darkSteel', -0.52, 0.52, 0, -0.78, 1.24, 0, 0.025, 8);
      b.box('rubber', 0.06, 0.06, 0.32, { x: -0.78, y: 1.26, z: 0 });
      return;
    }
    case 131: {
      // Электроштабелёр
      b.boxBase('industrialOrange', 0.72, 0.86, 0.76, -0.46, 0.12, 0);
      wheelRow(b, [-0.62], 0.28, 0.12, 0.08);
      for (const sz of [-0.28, 0.28]) {
        b.boxBase('darkSteel', 1.05, 0.08, 0.1, 0.36, 0.06, sz);
        b.wheelZ(0.82, sz, 0.055, 0.07);
      }
      forkMast(b, -0.06, 0.1, 0, 2.25, 0.96, 0.78, 1);
      pipe(b, 'darkSteel', -0.78, 0.78, 0, -1.04, 1.28, 0, 0.025, 8);
      b.box('navyDark', 0.09, 0.09, 0.36, { x: -1.04, y: 1.3, z: 0 });
      return;
    }
    case 132: {
      // Ричтрак
      b.boxBase('deepBlue', 1.18, 0.68, 1.06, -0.42, 0.14, 0);
      wheelRow(b, [-0.72], 0.42, 0.14, 0.1);
      for (const sz of [-0.44, 0.44]) {
        b.boxBase('darkSteel', 1.08, 0.14, 0.12, 0.56, 0.08, sz);
        b.wheelZ(1.02, sz, 0.09, 0.09);
      }
      b.boxBase('navyDark', 0.46, 0.54, 0.46, -0.52, 0.82, -0.18);
      for (const sx of [-0.94, 0.08]) {
        for (const sz of [-0.46, 0.46]) {
          b.boxBase('darkSteel', 0.06, 1.48, 0.06, sx, 0.82, sz);
        }
      }
      b.boxBase('safetyYellow', 1.1, 0.08, 0.98, -0.43, 2.26, 0);
      forkMast(b, 0.24, 0.14, 0, 2.95, 1.02, 1.12, 1);
      return;
    }
    case 133: {
      // Узкопроходный погрузчик
      b.boxBase('safetyYellow', 1.35, 0.66, 0.98, -0.48, 0.14, 0);
      wheelRow(b, [-0.88, 0.05], 0.42, 0.14, 0.1);
      b.boxBase('darkSteel', 0.14, 3.25, 0.54, 0.26, 0.14, 0);
      b.boxBase('navyDark', 0.86, 1.18, 0.88, -0.22, 1.24, 0);
      b.box('darkGlass', 0.74, 0.68, 0.82, { x: -0.22, y: 1.92, z: 0 });
      b.boxBase('industrialOrange', 0.16, 0.18, 0.92, 0.42, 1.42, 0);
      for (const sz of [-0.22, 0.22]) {
        b.boxBase('steel', 0.95, 0.05, 0.09, 0.92, 1.42, sz);
      }
      return;
    }
    case 134: {
      // Сборщик заказов
      b.boxBase('teal', 0.96, 0.86, 0.82, 0.82, 0.12, 0);
      b.boxBase('darkSteel', 0.56, 0.12, 0.78, 0.14, 0.12, 0);
      b.boxBase('navyDark', 0.1, 0.92, 0.76, 0.36, 0.24, 0);
      wheelRow(b, [1.02, -0.96], 0.32, 0.11, 0.08);
      for (const sz of [-0.24, 0.24]) {
        b.boxBase('safetyYellow', 1.65, 0.09, 0.15, -0.78, 0.1, sz);
      }
      pallet(b, -0.82, 0.19, 0, 1.35, 0.8);
      boxesStack(b, -0.82, 0.32, 0, 2, 1, 2, 0.52, 0.36, 0.62);
      return;
    }
    case 135: {
      // Тягач склада
      wheelRow(b, [-0.68, 0.68], 0.44, 0.22, 0.14);
      b.boxBase('safetyYellow', 1.85, 0.52, 0.92, 0, 0.2, 0);
      b.boxBase('navyDark', 0.54, 0.44, 0.72, 0.56, 0.72, 0);
      b.boxBase('darkSteel', 0.44, 0.48, 0.48, -0.22, 0.72, 0);
      b.cylinder('industrialOrange', 0.06, 0.06, 0.12, 8, { x: -0.72, y: 0.78, z: 0 });
      b.boxBase('darkSteel', 0.24, 0.14, 0.22, -1.02, 0.32, 0);
      b.box('headlight', 0.05, 0.1, 0.14, { x: 0.94, y: 0.52, z: -0.3 });
      b.box('headlight', 0.05, 0.1, 0.14, { x: 0.94, y: 0.52, z: 0.3 });
      return;
    }
    case 136: {
      // Складской прицеп
      wheelRow(b, [-0.72, 0.72], 0.52, 0.18, 0.12);
      b.boxBase('deepBlue', 2.05, 0.12, 1.12, -0.1, 0.22, 0);
      b.boxBase('wood', 1.98, 0.04, 1.04, -0.1, 0.34, 0);
      for (const sx of [-1.08, 0.88]) {
        b.boxBase('safetyYellow', 0.06, 0.64, 1.08, sx, 0.38, 0);
      }
      pipe(b, 'darkSteel', 0.92, 0.28, 0, 1.56, 0.36, 0, 0.035, 8);
      boxesStack(b, -0.1, 0.38, 0, 3, 2, 2, 0.48, 0.36, 0.42);
      return;
    }
    case 137: {
      // Кран-штабелёр
      b.boxBase('steel', 2.95, 0.1, 0.22, 0, 0, 0);
      b.boxBase('navyDark', 1.35, 0.34, 0.72, 0, 0.1, 0);
      b.boxBase('safetyYellow', 0.26, 3.35, 0.26, -0.22, 0.44, 0);
      b.boxBase('safetyYellow', 0.26, 3.35, 0.26, 0.38, 0.44, 0);
      b.boxBase('deepBlue', 0.96, 0.22, 0.26, 0.08, 3.68, 0);
      b.boxBase('industrialOrange', 0.88, 0.22, 0.88, 0.08, 1.62, 0);
      pallet(b, 0.08, 1.84, 0, 0.84, 0.84);
      b.boxBase('cardboard', 0.74, 0.56, 0.74, 0.08, 1.97, 0);
      return;
    }
    case 138: {
      // Платформенная тележка
      wheelRow(b, [-0.56, 0.56], 0.34, 0.1, 0.06);
      b.boxBase('deepBlue', 1.36, 0.08, 0.78, 0, 0.16, 0);
      b.boxBase('rubber', 1.28, 0.02, 0.72, 0, 0.24, 0);
      for (const sz of [-0.32, 0.32]) {
        b.cylinder('steel', 0.024, 0.024, 0.86, 8, { x: -0.62, y: 0.66, z: sz });
      }
      b.cylinder('steel', 0.024, 0.024, 0.68, 8, { x: -0.62, y: 1.08, z: 0, rx: Math.PI * 0.5 });
      b.boxBase('cardboard', 0.52, 0.42, 0.54, 0.18, 0.26, 0);
      return;
    }
    case 139: {
      // Мобильный подъёмный стол
      wheelRow(b, [-0.52, 0.52], 0.34, 0.09, 0.06);
      b.boxBase('navyDark', 1.24, 0.08, 0.74, 0, 0.14, 0);
      for (const sz of [-0.28, 0.28]) {
        pipe(b, 'safetyYellow', -0.46, 0.22, sz, 0.46, 1.06, sz, 0.032, 6);
        pipe(b, 'safetyYellow', 0.46, 0.22, sz, -0.46, 1.06, sz, 0.032, 6);
      }
      b.boxBase('industrialOrange', 1.26, 0.08, 0.76, 0, 1.06, 0);
      for (const sz of [-0.32, 0.32]) {
        b.cylinder('darkSteel', 0.024, 0.024, 0.92, 8, { x: -0.58, y: 0.68, z: sz });
      }
      b.cylinder('darkSteel', 0.024, 0.024, 0.66, 8, { x: -0.58, y: 1.14, z: 0, rx: Math.PI * 0.5 });
      return;
    }
    case 140: {
      // Глубинный стеллаж
      for (const sx of [-0.95, 0.95]) {
        for (const sz of [-0.95, 0, 0.95]) {
          b.boxBase('deepBlue', 0.1, 3.1, 0.1, sx, 0, sz);
        }
        for (const sy of [1.05, 2.05, 2.95]) {
          b.boxBase('industrialOrange', 0.18, 0.09, 2.02, sx + (sx > 0 ? -0.1 : 0.1), sy, 0);
        }
      }
      b.boxBase('deepBlue', 2.0, 0.1, 0.1, 0, 3.0, -0.95);
      b.boxBase('deepBlue', 2.0, 0.1, 0.1, 0, 3.0, 0.95);
      for (const sy of [1.14, 2.14]) {
        pallet(b, 0, sy, -0.45, 1.48, 0.85);
        b.boxBase('cardboard', 1.32, 0.68, 0.76, 0, sy + 0.13, -0.45);
      }
      return;
    }
    case 141: {
      // Консольный стеллаж
      for (const sx of [-0.95, 0, 0.95]) {
        b.boxBase('deepBlue', 0.16, 0.14, 1.32, sx, 0, 0);
        b.boxBase('deepBlue', 0.16, 2.68, 0.2, sx, 0.14, 0);
        for (const sy of [0.82, 1.56, 2.3]) {
          b.boxBase('industrialOrange', 0.1, 0.09, 1.24, sx, sy, 0);
        }
      }
      for (const sy of [0.91, 1.65]) {
        for (const sz of [-0.42, 0.42]) {
          b.cylinder('steel', 0.075, 0.075, 2.75, 10, { x: 0, y: sy + 0.08, z: sz, rz: Math.PI * 0.5 });
        }
      }
      return;
    }
    case 142: {
      // Гравитационная полка
      rackBay(b, 0, 0, 0, 2.25, 2.35, 1.38, 3, 'deepBlue', 'safetyYellow');
      for (const sy of [0.68, 1.38, 2.08]) {
        b.box('steel', 2.12, 0.06, 1.34, { x: 0, y: sy, z: 0, rx: 0.14 });
        for (const sx of [-0.66, 0, 0.66]) {
          b.box('cardboard', 0.48, 0.34, 0.46, { x: sx, y: sy + 0.22, z: 0.32, rx: 0.14 });
          b.box('cardboardDark', 0.48, 0.34, 0.46, { x: sx, y: sy + 0.3, z: -0.26, rx: 0.14 });
        }
      }
      return;
    }
    case 143: {
      // Мезонин
      for (const sx of [-1.22, 0, 1.22]) {
        for (const sz of [-0.88, 0.88]) {
          b.boxBase('deepBlue', 0.14, 1.85, 0.14, sx, 0, sz);
        }
      }
      b.boxBase('archPlinth', 2.68, 0.14, 1.98, 0, 1.85, 0);
      for (const sz of [-0.94, 0.94]) {
        b.boxBase('safetyYellow', 2.64, 0.05, 0.05, 0, 2.75, sz);
        b.boxBase('safetyYellow', 2.64, 0.05, 0.05, 0, 2.35, sz);
      }
      for (const sx of [-1.28, 1.28]) {
        b.boxBase('safetyYellow', 0.05, 0.85, 0.05, sx, 1.99, -0.94);
        b.boxBase('safetyYellow', 0.05, 0.85, 0.05, sx, 1.99, 0.94);
      }
      for (let i = 0; i < 6; i++) {
        b.boxBase('steel', 0.56, 0.05, 0.24, 1.56, 0.26 + i * 0.29, 0.72 - i * 0.26);
      }
      return;
    }
    case 144: {
      // Вертикальный лифт склада
      b.boxBase('archWhite', 1.85, 3.45, 1.48, 0, 0, 0);
      b.boxBase('deepBlue', 1.9, 0.28, 1.52, 0, 3.22, 0);
      b.boxBase('navyDark', 1.42, 0.72, 0.22, 0, 0.82, 0.72);
      b.boxBase('steel', 1.28, 0.08, 0.54, 0, 0.82, 0.86);
      b.boxBase('teal', 0.36, 0.24, 0.36, -0.32, 0.9, 0.86);
      b.boxBase('safetyYellow', 0.36, 0.24, 0.36, 0.22, 0.9, 0.86);
      cncPanel(b, 0.92, 1.38, 0.74, -0.25);
      return;
    }
    case 145: {
      // Шаттл стеллажа
      for (const sz of [-0.48, 0.48]) {
        b.boxBase('darkSteel', 2.15, 0.14, 0.1, 0, 0, sz);
      }
      b.boxBase('industrialOrange', 1.18, 0.22, 0.94, 0, 0.12, 0);
      b.boxBase('steel', 1.06, 0.08, 0.84, 0, 0.34, 0);
      b.boxBase('navyDark', 0.12, 0.18, 0.88, 0.62, 0.14, 0);
      b.box('tealLight', 0.04, 0.06, 0.22, { x: 0.68, y: 0.24, z: 0 });
      return;
    }
    case 146: {
      // Ячеистый шкаф
      b.boxBase('navyDark', 1.65, 2.05, 0.68, 0, 0, 0);
      const cols = 4;
      const rows = 5;
      const mats = ['deepBlue', 'teal', 'safetyYellow', 'medicalRed'] as const;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          b.boxBase(mats[(r + c) % mats.length], 0.34, 0.28, 0.56, (c - 1.5) * 0.38, 0.16 + r * 0.36, 0.1);
        }
      }
      return;
    }
    case 147: {
      // Европоддон
      pallet(b, 0, 0, 0, 1.6, 1.1);
      return;
    }
    case 148: {
      // Сетчатая тара
      for (const sx of [-0.62, 0.62]) {
        for (const sz of [-0.44, 0.44]) {
          b.boxBase('darkSteel', 0.09, 0.14, 0.09, sx, 0, sz);
          b.boxBase('deepBlue', 0.06, 1.04, 0.06, sx, 0.14, sz);
        }
      }
      b.boxBase('wood', 1.34, 0.06, 0.98, 0, 0.14, 0);
      for (const sy of [0.46, 0.78, 1.12]) {
        b.box('steel', 1.3, 0.03, 0.03, { x: 0, y: sy, z: -0.46 });
        b.box('steel', 1.3, 0.03, 0.03, { x: 0, y: sy, z: 0.46 });
        b.box('steel', 0.03, 0.03, 0.94, { x: -0.64, y: sy, z: 0 });
        b.box('steel', 0.03, 0.03, 0.94, { x: 0.64, y: sy, z: 0 });
      }
      for (let i = -2; i <= 2; i++) {
        b.boxBase('steel', 0.025, 0.96, 0.025, i * 0.24, 0.2, -0.46);
        b.boxBase('steel', 0.025, 0.96, 0.025, i * 0.24, 0.2, 0.46);
      }
      return;
    }
    case 149: {
      // Пластиковый лоток
      for (let i = 0; i < 3; i++) {
        const y = i * 0.36;
        const m = i % 2 === 0 ? 'deepBlue' : 'teal';
        b.boxBase(m, 0.96, 0.32, 0.68, 0, y, 0);
        b.boxBase('navyDark', 0.86, 0.06, 0.58, 0, y + 0.28, 0);
        for (const sx of [-0.49, 0.49]) {
          b.box('archWhite', 0.03, 0.08, 0.24, { x: sx, y: y + 0.22, z: 0 });
        }
      }
      return;
    }
    case 150: {
      // Разгрузочная рампа
      b.boxBase('archPlinth', 1.15, 0.98, 1.75, 1.02, 0, 0);
      b.box('darkSteel', 2.2, 0.12, 1.72, { x: -0.56, y: 0.54, z: 0, rz: 0.42 });
      for (const sz of [-0.88, 0.88]) {
        b.box('safetyYellow', 2.2, 0.16, 0.08, { x: -0.56, y: 0.66, z: sz, rz: 0.42 });
        b.boxBase('safetyYellow', 1.15, 0.18, 0.08, 1.02, 0.98, sz);
      }
      return;
    }
    case 151: {
      // Доклевеллер
      b.boxBase('navyDark', 2.25, 0.36, 1.85, 0, 0, 0);
      b.box('darkSteel', 2.05, 0.1, 1.65, { x: -0.05, y: 0.52, z: 0, rz: 0.18 });
      b.box('safetyYellow', 0.34, 0.08, 1.65, { x: 1.08, y: 0.66, z: 0, rz: -0.08 });
      for (const sz of [-0.86, 0.86]) {
        b.boxBase('rubber', 0.18, 0.52, 0.14, 1.14, 0.06, sz);
      }
      return;
    }
    case 152: {
      // Рукав дока
      b.boxBase('archLight', 2.45, 2.75, 0.42, 0, 0, -0.35);
      b.boxBase('navyDark', 1.88, 2.28, 0.46, 0, 0, -0.22);
      b.boxBase('rubber', 0.48, 2.65, 0.58, -1.02, 0, 0.12);
      b.boxBase('rubber', 0.48, 2.65, 0.58, 1.02, 0, 0.12);
      b.boxBase('rubber', 2.52, 0.64, 0.62, 0, 2.15, 0.14);
      for (const sx of [-1.02, 1.02]) {
        b.box('safetyYellow', 0.08, 1.45, 0.04, { x: sx, y: 1.1, z: 0.42 });
      }
      return;
    }
    case 153: {
      // Пост обмера груза
      rollerBed(b, 2.45, 0.96, 0.74, 0, 'deepBlue');
      gantry(b, 0.24, 1.48, 1.18, 'archWhite', 'deepBlue', 0, 0.74, 0);
      b.boxBase('navyDark', 0.36, 0.18, 0.36, 0, 1.98, 0);
      b.cylinder('tealLight', 0.08, 0.26, 0.78, 8, { x: 0, y: 1.56, z: 0 });
      b.boxBase('cardboard', 0.56, 0.42, 0.52, 0, 0.8, 0);
      cncPanel(b, 0.92, 1.38, 0.68, -0.45);
      return;
    }
    case 154: {
      // Тоннель считывания кодов
      conveyorBelt(b, 2.85, 0.82, 0.76, 0.76, 'darkSteel', 'rubber');
      gantry(b, 0.95, 1.18, 1.06, 'navyDark', 'deepBlue', 0, 0.76, 0);
      for (const sx of [-0.28, 0.28]) {
        b.box('tealLight', 0.14, 0.05, 0.72, { x: sx, y: 1.72, z: 0 });
      }
      b.boxBase('cardboard', 0.46, 0.36, 0.44, -0.78, 0.82, 0);
      b.boxBase('cardboardDark', 0.42, 0.32, 0.4, 0.82, 0.82, 0);
      statusLight(b, 0.36, 1.94, -0.36);
      return;
    }
    case 155: {
      // Лотковый сортировщик
      b.boxBase('deepBlue', 3.15, 0.68, 1.24, 0, 0, 0);
      for (let i = -3; i <= 3; i++) {
        const tilt = i === 1 ? 0.36 : 0;
        b.box('archWhite', 0.36, 0.06, 0.94, { x: i * 0.42, y: 0.82, z: 0, rx: tilt });
        if (i % 2 === 0) {
          b.box('cardboard', 0.28, 0.22, 0.38, { x: i * 0.42, y: 0.96, z: 0, rx: tilt });
        }
      }
      return;
    }
    case 156: {
      // Сбросной жёлоб
      b.boxBase('darkSteel', 0.12, 1.85, 0.12, -1.12, 0, -0.42);
      b.boxBase('darkSteel', 0.12, 1.85, 0.12, -1.12, 0, 0.42);
      b.boxBase('darkSteel', 0.12, 0.48, 0.12, 1.12, 0, -0.42);
      b.boxBase('darkSteel', 0.12, 0.48, 0.12, 1.12, 0, 0.42);
      b.box('steel', 2.75, 0.08, 0.96, { x: 0, y: 1.18, z: 0, rz: -0.52 });
      for (const sz of [-0.48, 0.48]) {
        b.box('deepBlue', 2.75, 0.24, 0.06, { x: 0, y: 1.28, z: sz, rz: -0.52 });
      }
      b.box('cardboard', 0.44, 0.32, 0.42, { x: 0.25, y: 1.22, z: 0, rz: -0.52 });
      return;
    }
    case 157: {
      // Ролл-контейнер
      wheelRow(b, [-0.38, 0.38], 0.36, 0.08, 0.05);
      b.boxBase('deepBlue', 0.96, 0.08, 0.88, 0, 0.12, 0);
      for (const sx of [-0.45, 0.45]) {
        for (const sz of [-0.41, 0.41]) {
          b.cylinder('steel', 0.022, 0.022, 1.65, 8, { x: sx, y: 1.02, z: sz });
        }
        for (const sy of [0.56, 1.02, 1.48, 1.82]) {
          b.box('steel', 0.025, 0.025, 0.82, { x: sx, y: sy, z: 0 });
        }
      }
      for (const sy of [0.56, 1.02, 1.48, 1.82]) {
        b.box('steel', 0.9, 0.025, 0.025, { x: 0, y: sy, z: -0.41 });
      }
      boxesStack(b, 0, 0.2, 0, 2, 1, 3, 0.38, 0.36, 0.56);
      return;
    }
    case 158: {
      // Стол комплектации
      workTable(b, 0, 0, 0, 2.05, 0.82, 1.02, 'wood', 'darkSteel');
      for (const sx of [-0.96, 0.96]) {
        b.boxBase('darkSteel', 0.06, 1.18, 0.06, sx, 0.82, -0.44);
      }
      b.boxBase('archLight', 1.98, 0.06, 0.38, 0, 1.68, -0.28);
      boxesStack(b, -0.45, 1.74, -0.28, 3, 1, 1, 0.28, 0.24, 0.28);
      drumRoll(b, 0.56, 1.24, -0.32, 0.14, 0.68, 'archWhite', 'cardboardDark', 'x');
      b.boxBase('cardboard', 0.48, 0.34, 0.42, -0.32, 0.82, 0.12);
      cncPanel(b, 0.72, 1.22, -0.18, -0.25);
      return;
    }
    case 159: {
      // Сканер склада
      b.boxBase('navyDark', 0.68, 0.1, 0.68, 0, 0, 0);
      b.boxBase('deepBlue', 0.22, 1.42, 0.24, 0, 0.1, -0.1);
      b.box('navyDark', 0.58, 0.42, 0.14, { x: 0, y: 1.54, z: 0.02, rx: -0.24 });
      b.box('tealLight', 0.46, 0.28, 0.03, { x: 0, y: 1.56, z: 0.1, rx: -0.24 });
      b.boxBase('archLight', 0.62, 0.06, 0.42, 0, 1.06, 0.18);
      b.box('industrialOrange', 0.09, 0.22, 0.16, { x: 0.18, y: 1.2, z: 0.26, rx: 0.3 });
      return;
    }
  }
}
