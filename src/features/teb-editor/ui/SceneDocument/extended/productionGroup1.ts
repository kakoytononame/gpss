import type { ModelBuilder } from '../objectsBuilder';
import {
  bed,
  carShell,
  cncPanel,
  drumRoll,
  gantry,
  pallet,
  pipe,
  robotArm,
  rollerBed,
  rollers,
  spindle,
  statusLight,
  torus,
  vat,
  wheelRow,
  workTable,
} from './productionHelpers';

export function buildProductionGroup1(b: ModelBuilder, index: number): void {
  switch (index) {
    case 0: {
      // Фрезерный станок
      bed(b, 1.5, 0.24, 1.35, 'navyDark');
      b.boxBase('deepBlue', 0.72, 1.78, 0.56, 0, 0.24, -0.36);
      b.boxBase('archWhite', 0.68, 0.44, 0.88, 0, 1.56, -0.02);
      b.boxBase('darkSteel', 0.54, 0.46, 0.62, 0, 0.24, 0.14);
      b.boxBase('steel', 1.18, 0.12, 0.44, 0, 0.7, 0.2);
      b.boxBase('darkSteel', 0.3, 0.12, 0.22, 0, 0.82, 0.2);
      b.boxBase('industrialOrange', 0.18, 0.09, 0.14, 0, 0.94, 0.2);
      spindle(b, 0, 1.56, 0.2, 0.46, 0.08);
      for (const sx of [-0.66, 0.66]) {
        torus(b, 'steel', 0.09, 0.018, Math.PI * 2, { x: sx, y: 0.75, z: 0.2, ry: Math.PI * 0.5 });
      }
      cncPanel(b, 0.76, 1.3, 0.36, -0.35);
      statusLight(b, 0.22, 2.02, -0.36);
      return;
    }
    case 1: {
      // Карусельный станок
      bed(b, 2.1, 0.28, 1.9, 'navyDark');
      b.cylinder('darkSteel', 0.76, 0.82, 0.24, 16, { x: 0, y: 0.4, z: 0.12 });
      b.cylinder('steel', 0.7, 0.7, 0.08, 16, { x: 0, y: 0.56, z: 0.12 });
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        b.box('archTrim', 0.22, 0.12, 0.12, { x: Math.cos(a) * 0.44, y: 0.66, z: 0.12 + Math.sin(a) * 0.44, ry: -a });
      }
      b.cylinder('industrialOrange', 0.32, 0.32, 0.26, 14, { x: 0, y: 0.73, z: 0.12 });
      gantry(b, 2.05, 2.25, 0.52, 'deepBlue', 'archWhite', 0, 0.28, -0.22);
      b.boxBase('archLight', 1.72, 0.24, 0.32, 0, 1.56, 0.04);
      spindle(b, -0.32, 1.56, 0.12, 0.62, 0.085);
      spindle(b, 0.34, 1.56, 0.12, 0.52, 0.075);
      cncPanel(b, 1.08, 1.28, 0.52, -0.4);
      return;
    }
    case 2: {
      // Зубофрезерный станок
      bed(b, 1.85, 0.28, 1.35, 'navyDark');
      b.boxBase('deepBlue', 0.62, 1.72, 0.78, -0.52, 0.28, -0.05);
      b.boxBase('archWhite', 0.44, 0.64, 0.58, -0.1, 1.05, 0.05);
      b.cylinder('steel', 0.11, 0.11, 0.42, 10, { x: 0.12, y: 1.24, z: 0.05, rz: 0.35 });
      b.cylinder('darkSteel', 0.42, 0.46, 0.34, 14, { x: 0.44, y: 0.45, z: 0.05 });
      b.cylinder('steel', 0.32, 0.32, 0.18, 16, { x: 0.44, y: 0.72, z: 0.05 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        b.box('steel', 0.07, 0.16, 0.05, { x: 0.44 + Math.cos(a) * 0.34, y: 0.72, z: 0.05 + Math.sin(a) * 0.34, ry: -a });
      }
      b.boxBase('archTrim', 0.14, 1.12, 0.14, 0.44, 0.82, -0.38);
      b.boxBase('archTrim', 0.16, 0.12, 0.52, 0.44, 1.82, -0.18);
      cncPanel(b, 0.92, 1.22, 0.42, -0.3);
      return;
    }
    case 3: {
      // Круглошлифовальный станок
      bed(b, 2.55, 0.66, 1.24, 'deepBlue');
      b.boxBase('steel', 2.25, 0.1, 0.44, 0, 0.66, 0.26);
      b.boxBase('archWhite', 0.44, 0.5, 0.42, -0.82, 0.76, 0.26);
      b.boxBase('archWhite', 0.32, 0.42, 0.36, 0.86, 0.76, 0.26);
      b.cylinder('steel', 0.08, 0.08, 1.32, 12, { x: 0.02, y: 1.0, z: 0.26, rz: Math.PI * 0.5 });
      b.boxBase('navyDark', 0.76, 0.62, 0.62, 0, 0.66, -0.26);
      b.cylinder('archWhite', 0.34, 0.34, 0.18, 14, { x: 0, y: 1.02, z: -0.02, rz: Math.PI * 0.5 });
      b.cylinder('safetyYellow', 0.28, 0.28, 0.1, 14, { x: 0, y: 1.02, z: 0.08, rz: Math.PI * 0.5 });
      for (const sx of [-0.45, 0.45]) {
        torus(b, 'steel', 0.11, 0.02, Math.PI * 2, { x: sx, y: 0.52, z: 0.64 });
      }
      cncPanel(b, 1.1, 1.22, 0.46, -0.35);
      return;
    }
    case 4: {
      // Плоскошлифовальный станок
      bed(b, 1.8, 0.64, 1.25, 'archLight');
      b.boxBase('darkSteel', 1.45, 0.12, 0.46, 0, 0.64, 0.2);
      b.boxBase('navyDark', 0.86, 0.08, 0.34, 0, 0.76, 0.2);
      b.boxBase('deepBlue', 0.56, 1.38, 0.48, 0, 0.64, -0.34);
      b.boxBase('archWhite', 0.44, 0.42, 0.56, 0, 1.24, -0.02);
      b.cylinder('industrialOrange', 0.26, 0.26, 0.14, 14, { x: 0, y: 1.16, z: 0.26, rx: Math.PI * 0.5 });
      b.box('archTrim', 0.58, 0.28, 0.18, { x: 0, y: 1.26, z: 0.26 });
      torus(b, 'steel', 0.12, 0.02, Math.PI * 2, { x: -0.58, y: 0.52, z: 0.64 });
      cncPanel(b, 0.88, 1.26, 0.32, -0.25);
      return;
    }
    case 5: {
      // Расточной станок
      bed(b, 2.75, 0.32, 1.48, 'navyDark');
      b.boxBase('deepBlue', 0.68, 2.05, 0.68, -0.96, 0.32, 0);
      b.boxBase('archWhite', 0.62, 0.56, 0.62, -0.56, 1.18, 0);
      b.cylinder('steel', 0.075, 0.075, 1.48, 12, { x: 0.18, y: 1.44, z: 0, rz: Math.PI * 0.5 });
      b.boxBase('darkSteel', 0.88, 0.42, 0.88, 0.14, 0.32, 0);
      b.boxBase('steel', 0.94, 0.1, 0.94, 0.14, 0.74, 0);
      b.boxBase('archTrim', 0.56, 0.52, 0.56, 0.14, 0.84, 0);
      b.boxBase('deepBlue', 0.34, 1.56, 0.44, 1.06, 0.32, 0);
      b.cylinder('darkSteel', 0.14, 0.14, 0.38, 10, { x: 1.06, y: 1.44, z: 0, rz: Math.PI * 0.5 });
      cncPanel(b, -0.45, 1.16, 0.68, -0.15);
      return;
    }
    case 6: {
      // Ленточная пила по металлу
      bed(b, 1.9, 0.62, 1.08, 'navyDark');
      b.boxBase('steel', 1.65, 0.08, 0.54, 0, 0.62, 0.08);
      b.boxBase('darkSteel', 0.24, 0.24, 0.42, -0.32, 0.7, 0.08);
      b.boxBase('darkSteel', 0.24, 0.24, 0.42, 0.32, 0.7, 0.08);
      b.cylinder('steel', 0.09, 0.09, 1.85, 10, { x: 0, y: 0.82, z: 0.08, rz: Math.PI * 0.5 });
      b.box('industrialOrange', 1.48, 0.24, 0.34, { x: 0.04, y: 1.32, z: -0.02, rz: -0.24 });
      b.cylinder('archWhite', 0.26, 0.26, 0.16, 12, { x: -0.58, y: 1.46, z: 0.06, rx: Math.PI * 0.5 });
      b.cylinder('archWhite', 0.26, 0.26, 0.16, 12, { x: 0.66, y: 1.16, z: 0.06, rx: Math.PI * 0.5 });
      b.box('steel', 1.24, 0.05, 0.02, { x: 0.04, y: 1.1, z: 0.08, rz: -0.24 });
      rollers(b, -1.3, -0.95, 0.72, 0.08, 0.42, 3);
      return;
    }
    case 7: {
      // Долбёжный станок
      bed(b, 1.35, 0.28, 1.45, 'navyDark');
      b.boxBase('deepBlue', 0.68, 1.88, 0.64, 0, 0.28, -0.34);
      b.box('archWhite', 0.42, 0.88, 0.36, { x: 0, y: 1.66, z: 0.12, rx: 0.12 });
      b.box('steel', 0.12, 0.56, 0.14, { x: 0, y: 1.18, z: 0.2, rx: 0.12 });
      b.cylinder('darkSteel', 0.44, 0.48, 0.38, 14, { x: 0, y: 0.47, z: 0.22 });
      b.cylinder('steel', 0.4, 0.4, 0.08, 14, { x: 0, y: 0.7, z: 0.22 });
      b.cylinder('archTrim', 0.22, 0.22, 0.18, 12, { x: 0, y: 0.83, z: 0.22 });
      torus(b, 'steel', 0.12, 0.02, Math.PI * 2, { x: 0.42, y: 0.62, z: 0.22, ry: Math.PI * 0.5 });
      return;
    }
    case 8: {
      // Трубогиб
      bed(b, 2.2, 0.68, 0.96, 'deepBlue');
      b.boxBase('archWhite', 1.35, 0.22, 0.44, -0.32, 0.68, 0);
      b.cylinder('darkSteel', 0.24, 0.26, 0.36, 14, { x: 0.68, y: 0.86, z: 0 });
      b.cylinder('safetyYellow', 0.22, 0.22, 0.12, 14, { x: 0.68, y: 1.08, z: 0 });
      b.box('industrialOrange', 0.68, 0.12, 0.16, { x: 0.92, y: 1.02, z: 0.24, ry: -0.6 });
      pipe(b, 'steel', -1.25, 1.08, 0.22, 0.68, 1.08, 0.22, 0.045, 10);
      torus(b, 'steel', 0.22, 0.045, Math.PI * 0.65, { x: 0.68, y: 1.08, z: 0, rx: Math.PI * 0.5 });
      pipe(b, 'steel', 0.9, 1.08, 0, 1.15, 1.08, -0.45, 0.045, 10);
      cncPanel(b, -0.92, 1.24, 0.44, 0.25);
      return;
    }
    case 9: {
      // Резьбонарезной станок
      bed(b, 1.55, 0.66, 0.94, 'navyDark');
      b.boxBase('teal', 0.58, 0.58, 0.52, -0.42, 0.66, 0);
      b.cylinder('steel', 0.2, 0.22, 0.26, 12, { x: -0.02, y: 0.98, z: 0, rz: Math.PI * 0.5 });
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        b.box('safetyYellow', 0.14, 0.07, 0.07, { x: 0.1, y: 0.98 + Math.cos(a) * 0.15, z: Math.sin(a) * 0.15 });
      }
      b.boxBase('darkSteel', 0.34, 0.34, 0.38, 0.42, 0.66, 0);
      pipe(b, 'steel', -0.02, 0.98, 0, 0.98, 0.98, 0, 0.05, 10);
      torus(b, 'industrialOrange', 0.14, 0.022, Math.PI * 2, { x: 0.42, y: 1.16, z: 0, rx: Math.PI * 0.5 });
      return;
    }
    case 10: {
      // Гильотина
      b.boxBase('deepBlue', 2.65, 1.72, 0.92, 0, 0, -0.22);
      b.boxBase('archWhite', 2.45, 0.42, 0.24, 0, 1.12, 0.28);
      b.box('safetyYellow', 2.32, 0.18, 0.06, { x: 0, y: 0.98, z: 0.42, rz: -0.05 });
      b.boxBase('darkSteel', 2.55, 0.12, 0.64, 0, 0.72, 0.24);
      for (const sx of [-0.95, 0, 0.95]) {
        b.boxBase('steel', 0.09, 0.06, 0.78, sx, 0.78, 0.68);
        b.boxBase('darkSteel', 0.07, 0.78, 0.07, sx, 0, 0.96);
      }
      b.boxBase('steel', 2.1, 0.03, 0.72, 0, 0.84, 0.62);
      cncPanel(b, 1.38, 1.32, 0.35, -0.35);
      return;
    }
    case 11: {
      // Листогиб
      b.boxBase('archWhite', 2.55, 2.24, 0.88, 0, 0, -0.24);
      b.boxBase('deepBlue', 2.45, 0.62, 0.48, 0, 0, 0.18);
      b.boxBase('darkSteel', 2.35, 0.14, 0.16, 0, 0.62, 0.34);
      b.boxBase('industrialOrange', 2.38, 0.52, 0.22, 0, 1.36, 0.32);
      b.box('darkSteel', 2.32, 0.22, 0.08, { x: 0, y: 1.24, z: 0.34 });
      for (const sx of [-0.88, 0.88]) {
        b.cylinder('steel', 0.11, 0.11, 0.66, 10, { x: sx, y: 2.1, z: 0.16 });
        b.boxBase('steel', 0.08, 0.06, 0.62, sx, 0.66, 0.62);
      }
      cncPanel(b, 1.35, 1.4, 0.48, -0.35);
      statusLight(b, -1.1, 2.24, -0.2);
      return;
    }
    case 12: {
      // Координатный пресс
      bed(b, 2.6, 0.68, 1.95, 'navyDark');
      b.boxBase('archWhite', 0.96, 1.35, 1.15, 0, 0.68, -0.34);
      b.boxBase('deepBlue', 0.92, 0.42, 0.85, 0, 1.48, 0.18);
      b.cylinder('darkSteel', 0.58, 0.58, 0.16, 16, { x: 0, y: 0.86, z: 0.22 });
      b.boxBase('archLight', 2.5, 0.08, 1.28, 0, 0.68, 0.28);
      b.boxBase('steel', 1.65, 0.025, 0.92, 0.1, 0.77, 0.32);
      b.boxBase('industrialOrange', 2.35, 0.12, 0.16, 0, 0.86, -0.2);
      cncPanel(b, 1.32, 1.32, 0.72, -0.45);
      return;
    }
    case 13: {
      // Вальцы для листа
      bed(b, 2.45, 0.24, 1.12, 'navyDark');
      b.boxBase('deepBlue', 0.36, 1.18, 0.86, -0.96, 0.24, 0);
      b.boxBase('deepBlue', 0.36, 1.18, 0.86, 0.96, 0.24, 0);
      b.boxBase('darkSteel', 0.42, 0.52, 0.52, -1.32, 0.42, 0);
      drumRoll(b, 0, 0.88, -0.18, 0.13, 1.72, 'steel', 'darkSteel', 'x');
      drumRoll(b, 0, 0.88, 0.18, 0.13, 1.72, 'steel', 'darkSteel', 'x');
      drumRoll(b, 0, 1.14, 0, 0.14, 1.72, 'steel', 'darkSteel', 'x');
      b.box('archLight', 1.48, 0.025, 0.68, { x: 0, y: 0.98, z: 0.44, rx: 0.22 });
      cncPanel(b, 1.3, 1.14, 0.38, -0.35);
      return;
    }
    case 14: {
      // Плазменный стол
      workTable(b, 0, 0, 0, 2.95, 0.76, 1.85, 'darkSteel', 'navyDark');
      for (let i = -5; i <= 5; i++) {
        b.boxBase('archTrim', 0.03, 0.06, 1.72, i * 0.24, 0.76, 0);
      }
      b.boxBase('steel', 2.45, 0.025, 1.48, 0, 0.83, 0);
      gantry(b, 0.28, 0.86, 2.02, 'industrialOrange', 'safetyYellow', -0.25, 0.76, 0);
      b.box('darkSteel', 0.24, 0.34, 0.28, { x: -0.25, y: 1.24, z: 0.18 });
      b.cylinder('tealLight', 0.04, 0.015, 0.24, 8, { x: -0.25, y: 0.96, z: 0.18 });
      cncPanel(b, 1.38, 1.24, 0.78, -0.5);
      return;
    }
    case 15: {
      // Гидроабразивный станок
      vat(b, -0.2, 0, 0, 2.45, 0.84, 1.78, 'deepBlue', 'teal');
      for (let i = -4; i <= 4; i++) {
        b.boxBase('steel', 0.03, 0.05, 1.56, -0.2 + i * 0.24, 0.78, 0);
      }
      gantry(b, 0.26, 0.92, 1.94, 'archWhite', 'teal', -0.1, 0.82, 0);
      b.cylinder('steel', 0.05, 0.02, 0.44, 10, { x: -0.1, y: 1.12, z: 0.1 });
      b.cylinder('safetyYellow', 0.12, 0.05, 0.26, 10, { x: -0.1, y: 1.48, z: -0.08 });
      b.boxBase('archLight', 0.62, 1.12, 0.78, 1.38, 0, -0.2);
      b.cylinder('navyDark', 0.16, 0.16, 0.46, 10, { x: 1.38, y: 1.35, z: -0.2 });
      cncPanel(b, 1.38, 1.26, 0.56, -0.4);
      return;
    }
    case 16: {
      // Правильная машина
      bed(b, 2.35, 0.54, 1.22, 'navyDark');
      b.boxBase('deepBlue', 1.55, 0.82, 1.06, 0, 0.54, 0);
      for (let i = -2; i <= 2; i++) {
        drumRoll(b, i * 0.24, 0.88, 0, 0.07, 0.92, 'steel', 'darkSteel', 'z');
        drumRoll(b, i * 0.24, 1.06, 0, 0.07, 0.92, 'steel', 'darkSteel', 'z');
      }
      b.boxBase('archWhite', 1.62, 0.24, 1.12, 0, 1.36, 0);
      b.boxBase('steel', 2.75, 0.03, 0.76, 0, 0.96, 0);
      rollers(b, -1.32, -0.86, 0.9, 0, 0.82, 3);
      rollers(b, 0.86, 1.32, 0.9, 0, 0.82, 3);
      return;
    }
    case 17: {
      // Разматыватель рулонов
      bed(b, 1.55, 0.24, 1.35, 'navyDark');
      b.boxBase('deepBlue', 0.52, 1.34, 0.88, -0.44, 0.24, 0);
      b.cylinder('darkSteel', 0.18, 0.18, 0.96, 12, { x: 0.22, y: 1.02, z: 0, rz: Math.PI * 0.5 });
      drumRoll(b, 0.26, 1.02, 0, 0.56, 0.76, 'steel', 'darkSteel', 'x');
      b.box('steel', 0.95, 0.025, 0.72, { x: 0.62, y: 0.52, z: 0.42, rx: 0.18 });
      pipe(b, 'industrialOrange', -0.35, 1.52, 0, 0.26, 1.66, 0, 0.055, 8);
      drumRoll(b, 0.26, 1.62, 0, 0.08, 0.68, 'rubber', 'darkSteel', 'x');
      return;
    }
    case 18: {
      // Штамп вырубки
      bed(b, 1.55, 0.28, 1.45, 'navyDark');
      b.boxBase('deepBlue', 1.24, 2.05, 0.62, 0, 0.28, -0.32);
      b.boxBase('deepBlue', 1.24, 0.56, 0.74, 0, 0.28, 0.28);
      b.boxBase('archWhite', 1.18, 0.68, 0.86, 0, 1.68, 0.08);
      b.cylinder('safetyYellow', 0.42, 0.42, 0.16, 16, { x: 0.72, y: 2.05, z: -0.18, rz: Math.PI * 0.5 });
      b.boxBase('steel', 0.88, 0.14, 0.58, 0, 0.84, 0.28);
      b.boxBase('industrialOrange', 0.84, 0.18, 0.54, 0, 1.38, 0.28);
      for (const sx of [-0.36, 0.36]) {
        b.cylinder('steel', 0.035, 0.035, 0.56, 8, { x: sx, y: 1.2, z: 0.08 });
      }
      return;
    }
    case 19: {
      // Пачка листового металла
      for (const sx of [-0.95, 0, 0.95]) {
        b.boxBase('wood', 0.14, 0.12, 1.22, sx, 0, 0);
      }
      for (let i = 0; i < 8; i++) {
        b.boxBase(i % 2 === 0 ? 'steel' : 'archLight', 2.38, 0.045, 1.26, 0, 0.12 + i * 0.052, 0);
      }
      for (const sx of [-0.72, 0.72]) {
        b.box('navyDark', 0.06, 0.46, 1.3, { x: sx, y: 0.34, z: 0 });
      }
      return;
    }
    case 20: {
      // Робот сварки
      const tip = robotArm(b, -0.28, 0, -0.15, 1.05, 1.68, 'industrialOrange', 'safetyYellow', 1);
      pipe(b, 'darkSteel', tip.tx, tip.ty, tip.tz, tip.tx + 0.18, tip.ty - 0.18, tip.tz + 0.14, 0.025, 8);
      b.sphere('tealLight', 0.05, 8, 6, { x: tip.tx + 0.2, y: tip.ty - 0.2, z: tip.tz + 0.16 });
      b.boxBase('navyDark', 0.52, 0.72, 0.58, -0.95, 0, -0.35);
      drumRoll(b, -0.95, 0.92, -0.35, 0.18, 0.12, 'industrialOrange', 'darkSteel', 'z');
      b.cylinder('deepBlue', 0.11, 0.11, 1.25, 10, { x: -1.18, y: 0.625, z: 0.18 });
      workTable(b, 0.42, 0, 0.52, 0.92, 0.74, 0.76, 'darkSteel');
      return;
    }
    case 21: {
      // Контактная сварка
      bed(b, 1.05, 0.2, 1.25, 'navyDark');
      b.boxBase('deepBlue', 0.84, 1.56, 0.78, 0, 0.2, -0.18);
      b.boxBase('archWhite', 0.36, 0.36, 0.56, 0, 1.32, 0.34);
      b.boxBase('archWhite', 0.36, 0.26, 0.54, 0, 0.72, 0.34);
      b.cylinder('industrialOrange', 0.045, 0.03, 0.28, 10, { x: 0, y: 1.18, z: 0.52 });
      b.cylinder('industrialOrange', 0.03, 0.045, 0.24, 10, { x: 0, y: 0.92, z: 0.52 });
      b.box('steel', 0.18, 0.06, 0.28, { x: 0, y: 0.16, z: 0.58, rx: 0.2 });
      statusLight(b, 0.26, 1.76, -0.18);
      return;
    }
    case 22: {
      // Сварочный позиционер
      bed(b, 1.25, 0.2, 1.15, 'navyDark');
      b.boxBase('industrialOrange', 0.68, 0.76, 0.68, 0, 0.2, -0.12);
      b.cylinder('darkSteel', 0.16, 0.16, 0.42, 12, { x: 0, y: 1.02, z: 0.06, rx: 0.55 });
      b.cylinder('steel', 0.58, 0.58, 0.09, 16, { x: 0, y: 1.18, z: 0.22, rx: 0.55 });
      b.box('archTrim', 0.52, 0.16, 0.52, { x: 0, y: 1.28, z: 0.28, rx: 0.55 });
      for (const sx of [-0.36, 0.36]) {
        b.box('safetyYellow', 0.14, 0.09, 0.1, { x: sx, y: 1.24, z: 0.26, rx: 0.55 });
      }
      return;
    }
    case 23: {
      // Вращатель труб
      for (const sx of [-0.95, 0.95]) {
        b.boxBase('safetyYellow', 0.42, 0.24, 1.28, sx, 0, 0);
        drumRoll(b, sx, 0.42, -0.36, 0.2, 0.24, 'rubber', 'darkSteel', 'x');
        drumRoll(b, sx, 0.42, 0.36, 0.2, 0.24, 'rubber', 'darkSteel', 'x');
      }
      b.cylinder('steel', 0.38, 0.38, 2.75, 16, { x: 0, y: 0.84, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('industrialOrange', 0.4, 0.4, 0.08, 16, { x: 0, y: 0.84, z: 0, rz: Math.PI * 0.5 });
      return;
    }
    case 24: {
      // Стол с кондуктором
      workTable(b, 0, 0, 0, 2.2, 0.82, 1.25, 'darkSteel', 'navyDark');
      for (const sx of [-0.72, 0, 0.72]) {
        for (const sz of [-0.38, 0.38]) {
          b.boxBase('safetyYellow', 0.1, 0.32, 0.1, sx, 0.82, sz);
          b.box('medicalRed', 0.18, 0.05, 0.05, { x: sx, y: 1.12, z: sz * 0.8 });
        }
      }
      b.boxBase('steel', 1.65, 0.12, 0.14, 0, 0.9, 0);
      b.boxBase('steel', 0.14, 0.12, 0.84, -0.55, 0.9, 0);
      b.boxBase('steel', 0.14, 0.12, 0.84, 0.55, 0.9, 0);
      return;
    }
    case 25: {
      // Робот крепежа
      const tip = robotArm(b, 0, 0, -0.2, 0.92, 1.56, 'deepBlue', 'archWhite', 1);
      b.cylinder('teal', 0.055, 0.04, 0.28, 10, { x: tip.tx, y: tip.ty - 0.1, z: tip.tz });
      b.boxBase('archLight', 0.42, 0.54, 0.36, 0.74, 0, -0.15);
      b.cylinder('steel', 0.14, 0.14, 0.14, 10, { x: 0.74, y: 0.62, z: -0.15 });
      workTable(b, 0, 0, 0.62, 1.05, 0.78, 0.62, 'archLight');
      return;
    }
    case 26: {
      // Вибропитатель метизов
      b.boxBase('navyDark', 0.88, 0.72, 0.88, -0.32, 0, 0);
      b.cylinder('darkSteel', 0.32, 0.36, 0.22, 14, { x: -0.32, y: 0.83, z: 0 });
      b.cylinder('steel', 0.42, 0.36, 0.34, 16, { x: -0.32, y: 1.11, z: 0 });
      b.cylinder('archTrim', 0.34, 0.3, 0.3, 16, { x: -0.32, y: 1.14, z: 0 });
      b.boxBase('steel', 1.02, 0.08, 0.16, 0.48, 1.02, 0);
      b.boxBase('darkSteel', 0.12, 1.02, 0.24, 0.78, 0, 0);
      return;
    }
    case 27: {
      // Станция клёпки
      bed(b, 1.18, 0.24, 1.12, 'navyDark');
      b.boxBase('archWhite', 0.68, 1.65, 0.58, 0, 0.24, -0.22);
      b.boxBase('deepBlue', 0.46, 0.42, 0.64, 0, 1.38, 0.16);
      b.boxBase('darkSteel', 0.34, 0.68, 0.42, 0, 0.24, 0.26);
      b.cylinder('steel', 0.055, 0.04, 0.34, 10, { x: 0, y: 1.24, z: 0.38 });
      b.cylinder('safetyYellow', 0.14, 0.06, 0.26, 10, { x: 0, y: 1.98, z: 0.24 });
      cncPanel(b, 0.64, 1.22, 0.24, -0.35);
      return;
    }
    case 28: {
      // Сборочный стапель
      bed(b, 2.9, 0.22, 1.32, 'safetyYellow', 'darkSteel');
      for (const sx of [-1.15, -0.38, 0.38, 1.15]) {
        b.boxBase('deepBlue', 0.14, 0.92, 0.18, sx, 0.22, -0.44);
        b.boxBase('deepBlue', 0.14, 0.92, 0.18, sx, 0.22, 0.44);
        b.boxBase('industrialOrange', 0.18, 0.14, 0.24, sx, 1.14, -0.44);
        b.boxBase('industrialOrange', 0.18, 0.14, 0.24, sx, 1.14, 0.44);
      }
      b.boxBase('steel', 2.55, 0.16, 0.96, 0, 1.22, 0);
      return;
    }
    case 29: {
      // Пневматическая отвёртка
      b.boxBase('navyDark', 0.64, 0.1, 0.64, -0.58, 0, -0.25);
      b.cylinder('deepBlue', 0.06, 0.07, 2.05, 10, { x: -0.58, y: 1.12, z: -0.25 });
      pipe(b, 'safetyYellow', -0.58, 2.04, -0.25, 0.42, 1.96, 0.12, 0.04, 8);
      b.cylinder('industrialOrange', 0.12, 0.12, 0.18, 10, { x: 0.36, y: 1.84, z: 0.1, rx: Math.PI * 0.5 });
      pipe(b, 'rubber', 0.36, 1.72, 0.1, 0.36, 1.16, 0.1, 0.018, 6);
      b.cylinder('teal', 0.055, 0.05, 0.28, 10, { x: 0.36, y: 1.02, z: 0.1 });
      b.cylinder('steel', 0.02, 0.015, 0.16, 8, { x: 0.36, y: 0.82, z: 0.1 });
      workTable(b, 0.32, 0, 0.15, 1.08, 0.76, 0.72, 'wood');
      return;
    }
    case 30: {
      // Каркас кузова
      b.boxBase('darkSteel', 2.85, 0.18, 1.48, 0, 0.14, 0);
      wheelRow(b, [-1.15, 1.15], 0.62, 0.14, 0.08);
      carShell(b, 0, 0.32, 0, 'steel', true);
      return;
    }
    case 31: {
      // Шасси автомобиля
      wheelRow(b, [-0.96, 0.96], 0.66, 0.34, 0.22);
      b.boxBase('darkSteel', 2.72, 0.16, 0.78, 0, 0.32, 0);
      b.cylinder('steel', 0.05, 0.05, 1.32, 8, { x: -0.96, y: 0.34, z: 0, rx: Math.PI * 0.5 });
      b.cylinder('steel', 0.05, 0.05, 1.32, 8, { x: 0.96, y: 0.34, z: 0, rx: Math.PI * 0.5 });
      b.boxBase('archTrim', 0.68, 0.44, 0.56, 0.88, 0.48, 0);
      b.cylinder('steel', 0.04, 0.04, 1.75, 8, { x: -0.1, y: 0.42, z: 0, rz: Math.PI * 0.5 });
      pipe(b, 'darkSteel', 0.45, 0.48, 0.28, 0.1, 0.96, 0.28, 0.028, 8);
      torus(b, 'rubber', 0.16, 0.025, Math.PI * 2, { x: 0.08, y: 0.98, z: 0.28, ry: Math.PI * 0.5 });
      return;
    }
    case 32: {
      // Подвес кузова
      gantry(b, 3.1, 2.95, 0.42, 'safetyYellow', 'navyDark', 0, 0, -0.78);
      b.boxBase('deepBlue', 0.24, 0.22, 1.4, 0, 2.72, -0.18);
      for (const sx of [-0.72, 0.72]) {
        pipe(b, 'industrialOrange', sx, 2.72, 0.22, sx, 1.24, 0.22, 0.045, 8);
        b.boxBase('industrialOrange', 0.14, 0.1, 1.48, sx, 1.18, 0.22);
      }
      carShell(b, 0, 1.28, 0.22, 'archWhite', false);
      return;
    }
    case 33: {
      // Окрасочный робот
      const tip = robotArm(b, -0.36, 0, -0.25, 1.22, 1.92, 'archWhite', 'deepBlue', 1);
      b.cone('teal', 0.09, 0.2, 10, { x: tip.tx, y: tip.ty - 0.08, z: tip.tz + 0.12, rx: Math.PI * 0.42 });
      b.boxBase('archLight', 0.46, 1.35, 0.46, -1.05, 0, -0.35);
      for (let i = 0; i < 3; i++) {
        b.cylinder(['medicalRed', 'safetyYellow', 'teal'][i] as 'medicalRed' | 'safetyYellow' | 'teal', 0.11, 0.11, 0.42, 10, {
          x: -1.05,
          y: 1.56,
          z: -0.52 + i * 0.18,
        });
      }
      return;
    }
    case 34: {
      // Линия сборки двигателя
      rollerBed(b, 3.1, 1.06, 0.68, 0, 'deepBlue');
      for (const sx of [-0.78, 0.78]) {
        b.boxBase('darkSteel', 0.72, 0.08, 0.68, sx, 0.74, 0);
        b.boxBase('steel', 0.56, 0.42, 0.42, sx, 0.82, 0);
        b.boxBase('archTrim', 0.52, 0.16, 0.46, sx, 1.24, 0);
        b.cylinder('industrialOrange', 0.08, 0.08, 0.06, 10, { x: sx + 0.3, y: 1.02, z: 0, rz: Math.PI * 0.5 });
      }
      gantry(b, 0.24, 1.72, 1.28, 'safetyYellow', 'navyDark', 0, 0.68, 0);
      return;
    }
    case 35: {
      // Двигатель автомобиля
      bed(b, 1.35, 0.18, 1.08, 'navyDark');
      b.boxBase('darkSteel', 0.14, 0.72, 0.14, -0.46, 0.18, 0);
      b.boxBase('darkSteel', 0.14, 0.72, 0.14, 0.46, 0.18, 0);
      b.boxBase('steel', 0.96, 0.52, 0.56, 0, 0.64, 0);
      b.box('archTrim', 0.92, 0.22, 0.28, { x: 0, y: 1.24, z: -0.18, rx: -0.38 });
      b.box('archTrim', 0.92, 0.22, 0.28, { x: 0, y: 1.24, z: 0.18, rx: 0.38 });
      b.boxBase('medicalRed', 0.82, 0.14, 0.34, 0, 1.32, 0);
      b.cylinder('rubber', 0.13, 0.13, 0.07, 12, { x: 0.52, y: 0.82, z: 0, rz: Math.PI * 0.5 });
      b.cylinder('steel', 0.09, 0.09, 0.08, 12, { x: 0.52, y: 1.08, z: 0.14, rz: Math.PI * 0.5 });
      return;
    }
    case 36: {
      // Батарея электромобиля
      wheelRow(b, [-0.95, 0.95], 0.58, 0.12, 0.08);
      b.boxBase('darkSteel', 2.35, 0.12, 1.36, 0, 0.18, 0);
      b.boxBase('navyDark', 2.15, 0.24, 1.22, 0, 0.3, 0);
      for (let i = -2; i <= 2; i++) {
        for (const sz of [-0.32, 0.32]) {
          b.boxBase('teal', 0.36, 0.14, 0.48, i * 0.4, 0.54, sz);
        }
      }
      b.boxBase('industrialOrange', 1.98, 0.06, 0.1, 0, 0.62, 0);
      b.boxBase('safetyYellow', 0.22, 0.16, 0.28, 1.04, 0.54, 0);
      return;
    }
    case 37: {
      // Штабель колёс
      pallet(b, 0, 0, 0, 1.85, 1.25);
      for (const [cx, cz] of [
        [-0.56, -0.26],
        [0.02, 0.26],
        [0.58, -0.24],
      ]) {
        for (let i = 0; i < 4; i++) {
          const y = 0.24 + i * 0.22;
          b.cylinder('rubber', 0.3, 0.3, 0.2, 14, { x: cx, y, z: cz });
          b.cylinder('steel', 0.17, 0.17, 0.21, 10, { x: cx, y, z: cz });
        }
      }
      return;
    }
    case 38: {
      // Стенд схода-развала
      for (const sx of [-1.22, 1.22]) {
        for (const sz of [-0.74, 0.74]) {
          b.boxBase('deepBlue', 0.16, 2.05, 0.16, sx, 0, sz);
        }
      }
      for (const sz of [-0.52, 0.52]) {
        b.boxBase('darkSteel', 2.95, 0.12, 0.44, 0, 0.56, sz);
      }
      b.boxBase('archWhite', 0.18, 2.15, 0.18, 1.56, 0, 0);
      b.boxBase('safetyYellow', 0.16, 0.18, 1.72, 1.56, 1.98, 0);
      for (const sz of [-0.74, 0.74]) {
        b.box('navyDark', 0.22, 0.22, 0.22, { x: 1.5, y: 2.07, z: sz });
      }
      cncPanel(b, 1.52, 1.26, 0.84, -0.5);
      return;
    }
    case 39: {
      // Тормозной стенд
      b.boxBase('archPlinth', 2.35, 0.14, 1.38, -0.2, 0, 0);
      for (const sz of [-0.36, 0.36]) {
        b.boxBase('darkSteel', 1.85, 0.16, 0.56, -0.2, 0.06, sz);
        drumRoll(b, -0.45, 0.22, sz, 0.14, 0.52, 'rubber', 'steel', 'z');
        drumRoll(b, 0.05, 0.22, sz, 0.14, 0.52, 'rubber', 'steel', 'z');
      }
      b.boxBase('deepBlue', 0.48, 1.48, 0.46, 1.24, 0, -0.22);
      b.box('tealLight', 0.36, 0.28, 0.04, { x: 1.24, y: 1.24, z: 0.02 });
      statusLight(b, 1.24, 1.48, -0.22);
      return;
    }
  }
}
