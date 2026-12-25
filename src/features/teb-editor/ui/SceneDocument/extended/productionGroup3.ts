import type { ModelBuilder } from '../objectsBuilder';
import {
  bed,
  boxesStack,
  cncPanel,
  conveyorBelt,
  drumRoll,
  enclosure,
  gantry,
  pallet,
  pipe,
  rackBay,
  robotArm,
  rollerBed,
  rollers,
  statusLight,
  torus,
  vat,
  wheelRow,
  workTable,
} from './productionHelpers';

export function buildProductionGroup3(b: ModelBuilder, index: number): void {
  switch (index) {
    case 80: {
      // Принтер паяльной пасты
      enclosure(b, 0, 0, 0, 1.85, 1.56, 1.38, 'archWhite', 'deepBlue', 1.25);
      b.boxBase('darkSteel', 1.45, 0.06, 0.65, 0, 0.88, 0.12);
      b.boxBase('steel', 1.15, 0.03, 0.56, 0, 0.94, 0.12);
      b.boxBase('industrialOrange', 0.24, 0.22, 0.62, -0.15, 0.98, 0.12);
      b.boxBase('archLight', 0.42, 0.08, 0.56, -1.12, 0.86, 0.12);
      b.boxBase('archLight', 0.42, 0.08, 0.56, 1.12, 0.86, 0.12);
      cncPanel(b, 0.98, 1.42, 0.62, -0.35);
      statusLight(b, -0.78, 1.56, -0.42);
      return;
    }
    case 81: {
      // Катушки компонентов
      wheelRow(b, [-0.66, 0.66], 0.34, 0.08, 0.06);
      b.boxBase('darkSteel', 1.55, 0.1, 0.78, 0, 0.12, 0);
      for (const sx of [-0.72, 0.72]) {
        b.boxBase('deepBlue', 0.07, 1.36, 0.07, sx, 0.22, -0.28);
        b.boxBase('deepBlue', 0.07, 1.36, 0.07, sx, 0.22, 0.28);
      }
      for (const sy of [0.62, 1.24]) {
        b.cylinder('steel', 0.025, 0.025, 1.46, 8, { x: 0, y: sy, z: 0, rz: Math.PI * 0.5 });
        for (let i = -4; i <= 4; i++) {
          drumRoll(b, i * 0.15, sy, 0, 0.22, 0.06, i % 2 === 0 ? 'archWhite' : 'teal', 'navyDark', 'x');
        }
      }
      return;
    }
    case 82: {
      // Печь оплавления
      b.boxBase('archWhite', 3.25, 0.88, 1.18, 0, 0, 0);
      b.boxBase('deepBlue', 3.15, 0.48, 1.08, 0, 0.88, 0);
      b.boxBase('archLight', 3.05, 0.16, 0.98, 0, 1.36, 0);
      b.boxBase('darkSteel', 3.48, 0.08, 0.48, 0, 0.86, 0);
      for (const sx of [-0.95, 0.95]) {
        b.cylinder('steel', 0.12, 0.12, 0.48, 10, { x: sx, y: 1.76, z: -0.24 });
      }
      cncPanel(b, -1.42, 1.46, 0.62, 0.28);
      statusLight(b, 1.42, 1.52, -0.32);
      return;
    }
    case 83: {
      // Волновая пайка
      b.boxBase('archLight', 2.85, 0.92, 1.28, 0, 0, 0);
      b.box('darkSteel', 3.15, 0.12, 0.48, { x: 0, y: 1.06, z: 0.1, rz: 0.1 });
      b.boxBase('navyDark', 1.45, 0.54, 0.96, 0.15, 0.92, -0.05);
      b.box('darkGlass', 1.24, 0.34, 0.04, { x: 0.15, y: 1.22, z: 0.44 });
      b.boxBase('steel', 0.72, 0.36, 0.56, 0.25, 0.52, 0.12);
      b.cylinder('steel', 0.14, 0.14, 0.52, 10, { x: 0.15, y: 1.72, z: -0.15 });
      return;
    }
    case 84: {
      // Оптическая инспекция плат
      b.boxBase('archWhite', 1.48, 1.52, 1.28, -0.18, 0, 0);
      b.boxBase('deepBlue', 1.52, 0.16, 1.32, -0.18, 1.44, 0);
      b.box('darkGlass', 0.96, 0.56, 0.04, { x: -0.18, y: 1.04, z: 0.65 });
      b.boxBase('foliage', 0.56, 0.04, 0.42, -0.18, 0.88, 0.2);
      b.cylinder('tealLight', 0.18, 0.18, 0.06, 12, { x: -0.18, y: 1.22, z: 0.2 });
      b.boxBase('navyDark', 0.18, 0.2, 0.18, -0.18, 1.26, 0.2);
      cncPanel(b, 0.82, 1.34, 0.42, -0.45);
      return;
    }
    case 85: {
      // Паяльная станция
      workTable(b, 0, 0, 0, 1.65, 0.78, 0.88, 'archLight', 'darkSteel');
      b.boxBase('teal', 1.15, 0.02, 0.62, -0.1, 0.78, 0.04);
      b.boxBase('foliage', 0.36, 0.025, 0.26, -0.12, 0.8, 0.06);
      b.boxBase('deepBlue', 0.28, 0.2, 0.24, 0.52, 0.78, -0.14);
      b.box('tealLight', 0.14, 0.08, 0.02, { x: 0.52, y: 0.9, z: -0.01 });
      pipe(b, 'darkSteel', 0.48, 0.84, 0.12, 0.34, 0.98, 0.16, 0.018, 6);
      b.boxBase('navyDark', 0.24, 0.28, 0.2, -0.58, 0.78, -0.24);
      pipe(b, 'rubber', -0.58, 1.06, -0.24, -0.24, 1.24, -0.02, 0.045, 8);
      return;
    }
    case 86: {
      // Микроскоп сборщика
      workTable(b, 0, 0, 0, 1.42, 0.78, 0.84, 'archWhite', 'darkSteel');
      b.boxBase('navyDark', 0.42, 0.08, 0.44, 0, 0.78, 0.04);
      b.boxBase('foliage', 0.24, 0.02, 0.18, 0, 0.86, 0.08);
      b.cylinder('steel', 0.032, 0.036, 0.56, 10, { x: 0, y: 1.14, z: -0.14 });
      b.boxBase('archLight', 0.16, 0.24, 0.24, 0, 1.18, 0.04);
      b.cylinder('tealLight', 0.08, 0.08, 0.03, 12, { x: 0, y: 1.08, z: 0.08 });
      pipe(b, 'navyDark', -0.05, 1.38, 0.08, -0.05, 1.56, 0.24, 0.026, 8);
      pipe(b, 'navyDark', 0.05, 1.38, 0.08, 0.05, 1.56, 0.24, 0.026, 8);
      return;
    }
    case 87: {
      // Стойка плат
      wheelRow(b, [-0.52, 0.52], 0.32, 0.08, 0.05);
      b.boxBase('darkSteel', 1.24, 0.08, 0.74, 0, 0.12, 0);
      for (const sx of [-0.56, 0.56]) {
        for (const sz of [-0.32, 0.32]) {
          b.boxBase('steel', 0.04, 1.48, 0.04, sx, 0.2, sz);
        }
      }
      b.boxBase('darkSteel', 1.24, 0.06, 0.74, 0, 1.68, 0);
      for (let i = 0; i < 8; i++) {
        b.boxBase(i % 2 === 0 ? 'foliage' : 'foliageLight', 1.04, 0.03, 0.58, 0, 0.32 + i * 0.16, 0);
      }
      return;
    }
    case 88: {
      // Линия кабельных жгутов
      b.boxBase('darkSteel', 2.65, 0.1, 0.92, 0, 0, 0);
      for (const sx of [-1.15, 0, 1.15]) {
        b.boxBase('darkSteel', 0.08, 1.12, 0.08, sx, 0.1, -0.18);
      }
      b.box('archWhite', 2.72, 1.28, 0.08, { x: 0, y: 1.28, z: 0, rx: -0.34 });
      pipe(b, 'medicalRed', -1.1, 1.32, 0.08, 1.05, 1.32, 0.08, 0.024, 6);
      pipe(b, 'safetyYellow', -0.95, 1.48, 0.02, 0.85, 1.18, 0.12, 0.022, 6);
      pipe(b, 'deepBlue', -0.65, 1.12, 0.14, 0.95, 1.54, 0.01, 0.022, 6);
      pipe(b, 'teal', -0.2, 1.32, 0.08, 0.35, 1.02, 0.18, 0.022, 6);
      return;
    }
    case 89: {
      // Обжимной пресс
      workTable(b, 0, 0, 0, 1.35, 0.78, 0.82, 'archLight', 'navyDark');
      b.boxBase('deepBlue', 0.52, 0.72, 0.48, 0, 0.78, -0.08);
      b.boxBase('steel', 0.28, 0.36, 0.26, 0, 0.86, 0.18);
      b.cylinder('industrialOrange', 0.08, 0.08, 0.24, 10, { x: 0, y: 1.36, z: 0.18 });
      drumRoll(b, -0.38, 1.56, -0.06, 0.24, 0.07, 'safetyYellow', 'darkSteel', 'z');
      b.box('safetyYellow', 0.18, 0.06, 0.24, { x: 0.18, y: 0.06, z: 0.38, rx: 0.22 });
      return;
    }
    case 90: {
      // Координатная машина
      for (const sx of [-0.88, 0.88]) {
        for (const sz of [-0.66, 0.66]) {
          b.cylinder('darkSteel', 0.09, 0.11, 0.68, 10, { x: sx, y: 0.34, z: sz });
        }
      }
      b.boxBase('navyDark', 2.05, 0.26, 1.58, -0.12, 0.68, 0);
      gantry(b, 1.88, 1.35, 0.26, 'archWhite', 'deepBlue', -0.12, 0.94, -0.15);
      b.boxBase('archLight', 0.22, 0.92, 0.22, -0.02, 1.46, -0.15);
      b.cylinder('steel', 0.025, 0.015, 0.32, 8, { x: -0.02, y: 1.3, z: -0.15 });
      b.sphere('medicalRed', 0.032, 8, 6, { x: -0.02, y: 1.12, z: -0.15 });
      b.boxBase('archTrim', 0.42, 0.24, 0.36, -0.02, 0.94, -0.15);
      cncPanel(b, 1.24, 1.28, 0.38, -0.45);
      return;
    }
    case 91: {
      // Поверочная плита
      for (const sx of [-0.84, 0.84]) {
        for (const sz of [-0.54, 0.54]) {
          b.boxBase('darkSteel', 0.1, 0.72, 0.1, sx, 0, sz);
        }
      }
      b.boxBase('deepBlue', 1.86, 0.1, 1.26, 0, 0.62, 0);
      b.boxBase('navyDark', 1.98, 0.24, 1.38, 0, 0.72, 0);
      b.boxBase('steel', 0.2, 0.08, 0.16, 0.45, 0.96, 0.12);
      b.boxBase('steel', 0.04, 0.68, 0.04, 0.45, 1.04, 0.12);
      b.boxBase('industrialOrange', 0.28, 0.05, 0.06, 0.34, 1.42, 0.12);
      b.boxBase('steel', 0.36, 0.36, 0.05, -0.42, 0.96, -0.1);
      return;
    }
    case 92: {
      // Лазерный сканер детали
      b.boxBase('navyDark', 0.88, 0.66, 0.88, 0.35, 0, 0);
      b.cylinder('steel', 0.36, 0.38, 0.1, 14, { x: 0.35, y: 0.71, z: 0 });
      b.boxBase('archTrim', 0.34, 0.36, 0.32, 0.35, 0.76, 0);
      b.boxBase('darkSteel', 0.56, 0.08, 0.56, -0.68, 0, 0);
      b.cylinder('steel', 0.045, 0.055, 1.48, 10, { x: -0.68, y: 0.82, z: 0 });
      b.box('deepBlue', 0.34, 0.2, 0.26, { x: -0.52, y: 1.48, z: 0, rz: -0.38 });
      pipe(b, 'medicalRed', -0.36, 1.4, 0, 0.35, 0.94, -0.12, 0.012, 6);
      pipe(b, 'medicalRed', -0.36, 1.4, 0, 0.35, 0.94, 0.12, 0.012, 6);
      return;
    }
    case 93: {
      // Профилометр
      workTable(b, 0, 0, 0, 1.56, 0.78, 0.88, 'archWhite', 'darkSteel');
      b.boxBase('navyDark', 0.78, 0.12, 0.56, -0.18, 0.78, 0);
      b.boxBase('steel', 0.14, 0.68, 0.16, -0.44, 0.9, -0.12);
      b.boxBase('deepBlue', 0.46, 0.14, 0.16, -0.22, 1.24, -0.02);
      b.cylinder('steel', 0.012, 0.008, 0.18, 8, { x: -0.04, y: 1.14, z: -0.02 });
      b.cylinder('archTrim', 0.1, 0.1, 0.34, 12, { x: -0.04, y: 0.98, z: -0.02, rz: Math.PI * 0.5 });
      cncPanel(b, 0.56, 1.12, 0.04, -0.25);
      return;
    }
    case 94: {
      // Контрольные весы
      b.boxBase('darkSteel', 1.12, 0.12, 1.12, 0, 0, 0);
      b.boxBase('steel', 1.06, 0.06, 1.06, 0, 0.12, 0);
      b.boxBase('cardboard', 0.64, 0.44, 0.56, 0, 0.18, 0.06);
      b.cylinder('steel', 0.032, 0.036, 1.38, 10, { x: 0, y: 0.82, z: -0.52 });
      b.box('navyDark', 0.46, 0.28, 0.12, { x: 0, y: 1.54, z: -0.48, rx: -0.25 });
      b.box('tealLight', 0.36, 0.14, 0.03, { x: 0, y: 1.56, z: -0.41, rx: -0.25 });
      return;
    }
    case 95: {
      // Твердомер
      workTable(b, 0, 0, 0, 1.15, 0.78, 0.84, 'archLight', 'navyDark');
      b.boxBase('deepBlue', 0.42, 0.98, 0.52, 0, 0.78, -0.1);
      b.boxBase('archWhite', 0.36, 0.32, 0.48, 0, 1.46, 0.16);
      b.cylinder('steel', 0.04, 0.04, 0.38, 10, { x: 0, y: 0.98, z: 0.24 });
      b.cylinder('steel', 0.12, 0.12, 0.05, 12, { x: 0, y: 1.16, z: 0.24 });
      torus(b, 'steel', 0.14, 0.02, Math.PI * 2, { x: 0, y: 0.88, z: 0.24, rx: Math.PI * 0.5 });
      b.cone('steel', 0.035, 0.14, 8, { x: 0, y: 1.38, z: 0.24, rx: Math.PI });
      b.cylinder('archWhite', 0.12, 0.12, 0.04, 14, { x: 0, y: 1.62, z: 0.42, rx: Math.PI * 0.5 });
      return;
    }
    case 96: {
      // Разрывная машина
      bed(b, 1.45, 0.48, 1.08, 'navyDark');
      for (const sx of [-0.46, 0.46]) {
        b.cylinder('steel', 0.055, 0.055, 2.35, 10, { x: sx, y: 1.65, z: 0 });
      }
      b.boxBase('deepBlue', 1.24, 0.24, 0.52, 0, 2.72, 0);
      b.boxBase('archWhite', 1.22, 0.24, 0.48, 0, 1.72, 0);
      b.boxBase('darkSteel', 0.22, 0.28, 0.22, 0, 1.44, 0);
      b.boxBase('darkSteel', 0.22, 0.28, 0.22, 0, 0.66, 0);
      b.cylinder('industrialOrange', 0.032, 0.032, 0.52, 8, { x: 0, y: 1.2, z: 0 });
      cncPanel(b, 0.98, 1.36, 0.34, -0.4);
      return;
    }
    case 97: {
      // Климатическая камера
      b.boxBase('archWhite', 1.56, 2.28, 1.38, 0, 0, 0);
      b.boxBase('deepBlue', 1.6, 0.34, 1.42, 0, 1.94, 0);
      b.boxBase('archLight', 1.32, 1.68, 0.12, 0, 0.14, 0.68);
      b.box('darkGlass', 0.72, 0.78, 0.04, { x: 0, y: 1.18, z: 0.75 });
      b.box('tealLight', 0.58, 0.04, 0.04, { x: 0, y: 1.5, z: 0.7 });
      b.box('steel', 0.05, 0.42, 0.08, { x: 0.56, y: 1.06, z: 0.78 });
      b.box('tealLight', 0.34, 0.16, 0.04, { x: 0.42, y: 2.12, z: 0.72 });
      return;
    }
    case 98: {
      // Стенд герметичности
      vat(b, -0.28, 0, 0, 1.72, 0.96, 1.26, 'steel', 'tealLight');
      b.boxBase('darkSteel', 1.18, 0.12, 0.82, -0.28, 0.62, 0);
      b.cylinder('archTrim', 0.22, 0.22, 0.62, 12, { x: -0.28, y: 0.88, z: 0, rz: Math.PI * 0.5 });
      b.boxBase('deepBlue', 0.66, 1.68, 0.72, 0.98, 0, -0.08);
      for (const sz of [-0.16, 0.16]) {
        b.cylinder('archWhite', 0.09, 0.09, 0.04, 12, { x: 0.98, y: 1.38, z: 0.3, rx: Math.PI * 0.5 });
        pipe(b, 'industrialOrange', 0.66, 1.24, sz, -0.05, 0.94, sz, 0.018, 6);
      }
      return;
    }
    case 99: {
      // Стеллаж брака
      rackBay(b, 0, 0, 0, 1.95, 2.25, 0.92, 3, 'medicalRed', 'safetyYellow');
      for (const sy of [0.68, 1.36, 2.02]) {
        b.boxBase('darkSteel', 1.84, 0.04, 0.82, 0, sy, 0);
        for (const sx of [-0.56, 0, 0.56]) {
          b.boxBase('medicalRed', 0.46, 0.34, 0.64, sx, sy + 0.04, 0);
        }
      }
      b.boxBase('medicalRed', 0.92, 0.24, 0.06, 0, 2.25, 0.42);
      return;
    }
    case 100: {
      // Гофроагрегат
      bed(b, 3.15, 0.32, 1.36, 'navyDark');
      drumRoll(b, -1.2, 0.92, 0, 0.42, 1.05, 'cardboard', 'darkSteel', 'z');
      drumRoll(b, 1.2, 0.92, 0, 0.42, 1.05, 'cardboardDark', 'darkSteel', 'z');
      b.boxBase('deepBlue', 1.35, 1.42, 1.22, 0, 0.32, 0);
      drumRoll(b, -0.22, 1.12, 0, 0.22, 1.12, 'steel', 'darkSteel', 'z');
      drumRoll(b, 0.22, 1.12, 0, 0.22, 1.12, 'steel', 'darkSteel', 'z');
      b.boxBase('cardboard', 2.45, 0.04, 0.96, 0, 1.48, 0);
      return;
    }
    case 101: {
      // Рулон бумаги
      for (const sz of [-0.42, 0.42]) {
        b.boxBase('wood', 1.45, 0.14, 0.14, 0, 0, sz);
      }
      drumRoll(b, 0, 0.72, 0, 0.64, 1.42, 'archWhite', 'cardboardDark', 'x');
      b.cylinder('archLight', 0.645, 0.645, 0.08, 16, { x: -0.45, y: 0.72, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('archLight', 0.645, 0.645, 0.08, 16, { x: 0.45, y: 0.72, z: 0, rz: Math.PI * 0.5 });
      return;
    }
    case 102: {
      // Высекальный пресс
      bed(b, 2.35, 0.32, 1.45, 'navyDark');
      gantry(b, 1.48, 1.82, 0.88, 'deepBlue', 'archWhite', 0, 0.32, 0);
      b.boxBase('industrialOrange', 1.16, 0.34, 0.72, 0, 1.38, 0);
      b.boxBase('steel', 2.65, 0.08, 1.02, 0, 0.88, 0);
      b.boxBase('cardboard', 0.92, 0.16, 0.78, -0.92, 0.96, 0);
      b.boxBase('cardboardDark', 0.92, 0.16, 0.78, 0.92, 0.96, 0);
      cncPanel(b, 0.98, 1.42, 0.68, -0.35);
      return;
    }
    case 103: {
      // Фальцовщик
      b.boxBase('archWhite', 2.45, 0.92, 1.05, 0, 0, 0);
      b.box('steel', 0.96, 0.06, 0.82, { x: -1.15, y: 1.04, z: 0, rz: -0.22 });
      for (const sx of [-0.32, 0.12, 0.56]) {
        drumRoll(b, sx, 1.06, 0, 0.12, 0.92, 'teal', 'darkSteel', 'z');
        b.box('deepBlue', 0.28, 0.05, 0.86, { x: sx + 0.14, y: 1.24, z: 0, rz: 0.42 });
      }
      b.boxBase('archLight', 0.85, 0.08, 0.76, 1.25, 0.78, 0);
      return;
    }
    case 104: {
      // Брошюровщик
      b.boxBase('navyDark', 3.05, 0.78, 0.96, 0, 0, 0);
      for (let i = -3; i <= 1; i++) {
        b.box('archWhite', 0.38, 0.54, 0.52, { x: i * 0.46, y: 1.06, z: -0.12, rx: -0.24 });
        b.box('archLight', 0.28, 0.18, 0.38, { x: i * 0.46, y: 1.28, z: -0.14, rx: -0.24 });
      }
      b.boxBase('deepBlue', 0.68, 0.86, 0.78, 1.08, 0.78, 0);
      b.boxBase('archWhite', 0.36, 0.12, 0.48, 1.54, 0.78, 0);
      return;
    }
    case 105: {
      // Ламинатор
      b.boxBase('archWhite', 1.95, 0.86, 1.08, 0, 0, 0);
      for (const sx of [-0.88, 0.88]) {
        b.boxBase('deepBlue', 0.18, 0.96, 0.74, sx, 0.86, 0);
      }
      drumRoll(b, 0, 1.56, -0.14, 0.16, 1.56, 'tealLight', 'darkSteel', 'x');
      drumRoll(b, 0, 1.12, -0.14, 0.15, 1.56, 'steel', 'darkSteel', 'x');
      drumRoll(b, 0, 0.96, 0.16, 0.11, 1.56, 'rubber', 'steel', 'x');
      b.boxBase('archLight', 1.48, 0.04, 0.62, 0, 0.88, 0.42);
      return;
    }
    case 106: {
      // Резак бумаги
      b.boxBase('archWhite', 2.05, 0.82, 1.48, 0, 0, 0);
      b.boxBase('steel', 1.96, 0.08, 1.42, 0, 0.82, 0);
      b.boxBase('deepBlue', 1.92, 0.88, 0.42, 0, 0.9, -0.12);
      b.boxBase('safetyYellow', 1.56, 0.14, 0.08, 0, 1.06, 0.12);
      b.boxBase('archWhite', 1.12, 0.24, 0.74, 0, 0.9, 0.26);
      cncPanel(b, 0.72, 1.62, 0.16, -0.15);
      return;
    }
    case 107: {
      // Склейщик коробов
      rollerBed(b, 3.05, 0.96, 0.72, 0, 'deepBlue');
      b.boxBase('archWhite', 1.35, 0.68, 1.06, 0, 0.78, 0);
      b.boxBase('industrialOrange', 0.42, 0.34, 0.36, -0.25, 1.46, 0);
      b.boxBase('cardboard', 0.62, 0.08, 0.56, -1.08, 0.82, 0);
      b.boxBase('cardboard', 0.54, 0.36, 0.48, 1.08, 0.82, 0);
      return;
    }
    case 108: {
      // Стопа картона
      pallet(b, 0, 0, 0, 1.52, 1.12);
      for (let i = 0; i < 10; i++) {
        b.boxBase(i % 2 === 0 ? 'cardboard' : 'cardboardDark', 1.42, 0.09, 1.02, 0, 0.13 + i * 0.095, 0);
      }
      for (const sx of [-0.42, 0.42]) {
        b.box('navyDark', 0.05, 1.02, 1.06, { x: sx, y: 0.62, z: 0 });
      }
      return;
    }
    case 109: {
      // Готовые короба
      pallet(b, 0, 0, 0, 1.48, 1.08);
      boxesStack(b, 0, 0.13, 0, 3, 2, 3, 0.44, 0.36, 0.48, 'cardboard', 'cardboardDark');
      return;
    }
    case 110: {
      // Формирователь короба
      b.boxBase('deepBlue', 2.25, 0.74, 1.24, 0, 0, 0);
      gantry(b, 1.32, 1.26, 0.86, 'archWhite', 'safetyYellow', -0.12, 0.74, 0);
      b.box('cardboard', 0.72, 0.78, 0.24, { x: -0.92, y: 1.06, z: -0.62, rx: -0.22 });
      b.boxBase('cardboard', 0.58, 0.44, 0.52, 0.78, 0.78, 0);
      rollers(b, 0.25, 1.15, 0.76, 0, 0.72, 4);
      return;
    }
    case 111: {
      // Заклейщик коробов
      rollerBed(b, 2.35, 0.88, 0.74, 0, 'navyDark');
      gantry(b, 0.28, 0.96, 1.04, 'deepBlue', 'safetyYellow', 0, 0.74, 0);
      for (const sz of [-0.34, 0.34]) {
        b.boxBase('rubber', 1.18, 0.28, 0.08, 0, 0.84, sz);
      }
      drumRoll(b, 0, 1.56, 0, 0.14, 0.08, 'cardboardDark', 'archWhite', 'z');
      b.boxBase('cardboard', 0.56, 0.42, 0.48, -0.68, 0.8, 0);
      return;
    }
    case 112: {
      // Стреппинг-машина
      rollerBed(b, 2.15, 0.94, 0.76, 0, 'deepBlue');
      gantry(b, 0.22, 1.52, 1.26, 'safetyYellow', 'safetyYellow', 0, 0.76, 0);
      b.boxBase('navyDark', 0.56, 0.76, 0.52, 0, 0, -0.68);
      drumRoll(b, 0, 0.58, -0.96, 0.28, 0.12, 'archWhite', 'teal', 'z');
      b.boxBase('cardboard', 0.62, 0.46, 0.56, 0, 0.82, 0);
      return;
    }
    case 113: {
      // Термоусадочный тоннель
      rollerBed(b, 3.05, 0.88, 0.74, 0, 'darkSteel');
      b.boxBase('deepBlue', 1.65, 1.02, 1.16, 0, 0.68, 0);
      b.boxBase('industrialOrange', 1.68, 0.12, 1.18, 0, 1.62, 0);
      for (const sx of [-0.84, 0.84]) {
        b.boxBase('rubber', 0.04, 0.54, 0.78, sx, 0.82, 0);
      }
      b.cylinder('darkSteel', 0.22, 0.22, 0.24, 12, { x: 0, y: 1.86, z: 0 });
      b.boxBase('cardboard', 0.52, 0.36, 0.46, 1.18, 0.8, 0);
      return;
    }
    case 114: {
      // Робот-палетайзер
      const tip = robotArm(b, -0.58, 0, 0, 1.22, 2.25, 'industrialOrange', 'safetyYellow', 1);
      b.boxBase('darkSteel', 0.62, 0.08, 0.56, tip.tx, tip.ty - 0.06, tip.tz);
      b.boxBase('cardboard', 0.48, 0.34, 0.44, tip.tx, tip.ty - 0.4, tip.tz);
      pallet(b, 0.65, 0, 0.45, 1.2, 0.96);
      boxesStack(b, 0.65, 0.13, 0.45, 2, 2, 2, 0.48, 0.34, 0.42);
      return;
    }
    case 115: {
      // Депалетайзер
      for (const sx of [-0.95, 0.95]) {
        for (const sz of [-0.72, 0.72]) {
          b.boxBase('deepBlue', 0.14, 2.75, 0.14, sx, 0, sz);
        }
      }
      b.boxBase('safetyYellow', 2.04, 0.18, 1.58, 0, 2.62, 0);
      b.boxBase('darkSteel', 1.38, 0.16, 1.06, -0.12, 1.68, 0);
      pipe(b, 'steel', -0.12, 2.62, 0, -0.12, 1.84, 0, 0.06, 8);
      pallet(b, -0.12, 0, 0, 1.24, 0.96);
      boxesStack(b, -0.12, 0.13, 0, 2, 2, 3, 0.52, 0.34, 0.42);
      rollerBed(b, 0.95, 0.92, 0.82, 0, 'archTrim', 1.18, 0);
      return;
    }
    case 116: {
      // Подача пустых палет
      b.boxBase('deepBlue', 1.56, 2.05, 0.14, 0, 0, -0.62);
      for (const sx of [-0.74, 0.74]) {
        b.boxBase('deepBlue', 0.14, 2.05, 1.24, sx, 0, 0);
      }
      b.boxBase('safetyYellow', 1.62, 0.16, 1.28, 0, 2.05, 0);
      for (let i = 0; i < 6; i++) {
        pallet(b, 0, 0.08 + i * 0.18, 0.04, 1.22, 0.88);
      }
      return;
    }
    case 117: {
      // Металлодетектор линии
      conveyorBelt(b, 2.45, 0.68, 0.82, 0.82, 'steel', 'teal');
      gantry(b, 0.42, 0.72, 0.96, 'steel', 'archWhite', 0, 0.82, 0);
      b.box('navyDark', 0.38, 0.24, 0.14, { x: 0, y: 1.72, z: 0.28 });
      b.box('tealLight', 0.24, 0.12, 0.03, { x: 0, y: 1.74, z: 0.36 });
      statusLight(b, 0.16, 1.84, -0.2);
      return;
    }
    case 118: {
      // Принтер этикеток
      rollerBed(b, 2.1, 0.72, 0.76, 0, 'darkSteel', 0, 0.28);
      b.boxBase('navyDark', 0.52, 0.08, 0.52, 0, 0, -0.45);
      b.cylinder('steel', 0.045, 0.05, 1.68, 10, { x: 0, y: 0.92, z: -0.45 });
      b.boxBase('deepBlue', 0.54, 0.58, 0.36, 0, 1.08, -0.32);
      drumRoll(b, -0.14, 1.48, -0.22, 0.17, 0.09, 'archWhite', 'industrialOrange', 'z');
      drumRoll(b, 0.18, 1.32, -0.22, 0.12, 0.09, 'cardboard', 'darkSteel', 'z');
      pipe(b, 'steel', 0, 1.12, -0.14, 0, 1.02, 0.18, 0.025, 8);
      b.boxBase('cardboard', 0.46, 0.38, 0.42, 0.1, 0.82, 0.28);
      return;
    }
    case 119: {
      // Весовая лента
      conveyorBelt(b, 0.82, 0.62, 0.8, 0.8, 'steel', 'rubber');
      b.boxBase('deepBlue', 0.72, 0.72, 0.68, 0, 0, 0);
      b.boxBase('teal', 0.78, 0.06, 0.64, 0, 0.8, 0);
      b.boxBase('darkSteel', 0.78, 0.1, 0.64, -0.92, 0.72, 0);
      b.boxBase('darkSteel', 0.78, 0.1, 0.64, 0.92, 0.72, 0);
      for (const sx of [-1.2, 1.2]) {
        b.boxBase('steel', 0.06, 0.72, 0.06, sx, 0, -0.26);
        b.boxBase('steel', 0.06, 0.72, 0.06, sx, 0, 0.26);
      }
      b.cylinder('steel', 0.03, 0.03, 0.92, 8, { x: 0, y: 1.24, z: -0.38 });
      b.box('navyDark', 0.42, 0.28, 0.1, { x: 0, y: 1.66, z: -0.34 });
      b.box('tealLight', 0.3, 0.14, 0.03, { x: 0, y: 1.68, z: -0.28 });
      b.boxBase('cardboard', 0.36, 0.28, 0.34, 0, 0.86, 0);
      return;
    }
  }
}
