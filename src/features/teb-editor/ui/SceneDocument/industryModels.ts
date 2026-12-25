import { ModelBuilder, type MaterialKey } from './objectsBuilder';

export function createIndustryModel(kind: string) {
  const b = new ModelBuilder();
  const navy = 'navyDark',
    blue = 'deepBlue',
    white = 'archWhite',
    grey = 'steel',
    dark = 'darkSteel',
    yellow = 'safetyYellow',
    orange = 'industrialOrange',
    green = 'teal',
    wood = 'wood',
    black = 'rubber',
    glass = 'darkGlass';
  const box = (m: MaterialKey, x: number, y: number, z: number, w: number, h: number, d: number) => b.boxBase(m, w, h, d, x, y, z);
  const post = (m: MaterialKey, x: number, y: number, z: number, r: number, h: number) => b.cylinder(m, r, r, h, 16, { x, y: y + h / 2, z });
  const roll = (m: MaterialKey, x: number, y: number, z: number, r: number, length: number) => b.cylinder(m, r, r, length, 16, { x, y, z, rz: Math.PI / 2 });
  const disk = (m: MaterialKey, x: number, y: number, z: number, r: number, depth: number) => b.cylinder(m, r, r, depth, 20, { x, y, z, rx: Math.PI / 2 });
  function table(w: number, d: number, h: number, top: MaterialKey) {
    for (const x of [-1, 1]) for (const z of [-1, 1]) box(dark, x * (w / 2 - 0.09), 0, z * (d / 2 - 0.09), 0.12, h, 0.12);
    box(top, 0, h - 0.12, 0, w, 0.12, d);
  }
  function display(x: number, y: number, z: number) {
    box(white, x, y, z, 0.48, 0.42, 0.12);
    box(glass, x, y + 0.14, z + 0.065, 0.4, 0.24, 0.02);
    for (let i = 0; i < 3; i++) disk(([green, yellow, 'medicalRed'] as const)[i], x - 0.14 + i * 0.14, y + 0.07, z + 0.07, 0.04, 0.03);
  }
  function frame(w: number, h: number, m: MaterialKey) {
    for (const side of [-1, 1]) {
      box(m, side * (w / 2 - 0.09), 0, 0, 0.18, h, 0.42);
      box(dark, side * (w / 2 - 0.09), 0, 0, 0.32, 0.11, 1.15);
    }
    box(m, 0, h - 0.22, 0, w, 0.22, 0.46);
  }
  function rollers(w: number, h: number) {
    for (const z of [-0.49, 0.49]) box(blue, 0, h - 0.17, z, w, 0.16, 0.12);
    for (let x = -w / 2 + 0.12; x < w / 2; x += 0.22) disk(grey, x, h - 0.06, 0, 0.096, 0.93);
    for (const x of [-w * 0.4, w * 0.4]) for (const z of [-0.43, 0.43]) box(dark, x, 0, z, 0.1, h - 0.13, 0.1);
  }
  function cab(x: number) {
    box(white, x, 0.58, 0, 0.86, 1.15, 1.08);
    box(glass, x + 0.07, 1.08, 0, 0.74, 0.5, 1.1);
    box(blue, x, 1.72, 0, 0.98, 0.11, 1.14);
    for (const z of [-0.4, 0.4]) box('headlight', x + 0.44, 0.78, z, 0.04, 0.13, 0.22);
  }
  switch (kind) {
    case 'lathe':
      box(navy, 0, 0, 0, 2.52, 0.62, 1);
      for (const z of [-0.32, 0.32]) box(grey, 0, 0.62, z, 2.65, 0.12, 0.12);
      box(green, -0.93, 0.74, 0, 0.69, 0.94, 1);
      roll(dark, -0.5, 1.24, 0, 0.32, 0.24);
      roll(grey, 0.13, 1.24, 0, 0.13, 1.2);
      roll(dark, 0.8, 1.24, 0, 0.23, 0.23);
      box(green, 1, 0.74, 0, 0.38, 0.74, 0.72);
      box(blue, 0.06, 0.74, 0.32, 0.55, 0.3, 0.5);
      disk(black, 0.06, 0.9, 0.61, 0.18, 0.1);
      disk(grey, 0.06, 0.9, 0.68, 0.09, 0.08);
      display(-0.93, 1.03, 0.51);
      break;
    case 'press':
      frame(1.86, 2.56, blue);
      box(navy, 0, 0.52, 0, 1.75, 0.24, 1);
      post(yellow, 0, 1.81, 0, 0.33, 0.6);
      post(grey, 0, 1.35, 0, 0.15, 0.46);
      box(yellow, 0, 1.18, 0, 1.4, 0.2, 0.91);
      box(dark, 0, 0.76, 0, 0.72, 0.16, 0.6);
      for (let i = -3; i <= 3; i++) box(black, i * 0.2, 1.18, 0.46, 0.085, 0.2, 0.02);
      display(0.82, 0.83, 0.3);
      break;
    case 'drill':
      box(navy, 0, 0, 0, 1.15, 0.15, 1.3);
      post(grey, 0, 0.15, -0.4, 0.14, 1.93);
      box(blue, 0, 1.78, 0, 0.71, 0.46, 1.36);
      post(dark, 0, 1.45, 0.36, 0.15, 0.33);
      post(grey, 0, 1.09, 0.36, 0.045, 0.36);
      box(green, 0, 0.79, 0, 1, 0.14, 1.1);
      roll(dark, 0.45, 1.91, 0.28, 0.05, 0.4);
      b.sphere(orange, 0.12, 10, 8, { x: 0.69, y: 1.91, z: 0.28 });
      break;
    case 'welder':
      table(2, 1.25, 0.78, dark);
      box(blue, -0.47, 0.78, -0.14, 0.72, 0.68, 0.69);
      display(-0.47, 0.94, 0.22);
      post(green, 1.26, 0.04, -0.3, 0.25, 1.52);
      post(grey, 1.26, 1.56, -0.3, 0.09, 0.14);
      roll(yellow, 1.24, 1.73, -0.3, 0.04, 0.38);
      box(grey, 0.46, 0.78, 0.08, 0.54, 0.12, 0.78);
      b.box(black, 0.13, 0.62, 0.16, { x: 0.42, y: 1.25, z: 0.15, rz: 0.7 });
      b.sphere('tealLight', 0.12, 8, 6, { x: 0.61, y: 0.93, z: 0.15 });
      for (let i = 0; i < 7; i++) b.box(yellow, 0.025, 0.34, 0.026, { x: 0.68 + i * 0.046, y: 1.11, z: 0.13 + i * 0.04, rz: -i * 0.18 });
      break;
    case 'laser':
      box(navy, 0, 0, 0, 2.9, 0.65, 1.7);
      for (let i = -7; i <= 7; i++) box(grey, i * 0.18, 0.65, 0, 0.06, 0.13, 1.5);
      for (const z of [-0.8, 0.8]) box(green, 0, 0.65, z, 2.92, 0.33, 0.13);
      box(white, -0.25, 0.99, 0, 0.35, 0.27, 1.8);
      post(dark, -0.25, 0.85, 0.25, 0.19, 0.54);
      post('medicalRed', -0.25, 0.76, 0.25, 0.025, 0.12);
      display(0.94, 0.91, 0.85);
      break;
    case 'paint':
      box(grey, 0, 0, 0, 2.95, 0.16, 2.2);
      box(white, 0, 0, -1, 2.95, 2.3, 0.19);
      for (const x of [-1.35, 1.35]) {
        box(blue, x, 0, 0, 0.21, 2.3, 2.2);
        for (let i = 0; i < 4; i++) box('headlight', x * 0.91, 1.93, -0.7 + i * 0.48, 0.06, 0.21, 0.33);
      }
      box(white, 0, 2.3, 0, 3.04, 0.24, 2.28);
      post(dark, 0.74, 2.54, -0.48, 0.29, 0.45);
      box(orange, 0, 0.16, 0, 1.54, 0.48, 1);
      box(orange, 0, 0.64, 0, 1, 0.43, 0.98);
      for (let i = 0; i < 5; i++) box(dark, 0, 1.3 + i * 0.16, -0.87, 1.34, 0.08, 0.05);
      break;
    case 'workbench':
      table(2.42, 1.05, 0.87, wood);
      box(blue, 0, 0.87, -0.47, 2.42, 1.13, 0.09);
      for (let i = 0; i < 7; i++) {
        const x = i * 0.29 - 0.85;
        box(grey, x, 1.25, -0.36, 0.055, 0.55, 0.06);
        box(i % 2 ? orange : yellow, x, 1.1, -0.36, 0.12, 0.32, 0.1);
        disk(grey, x, 1.8, -0.35, 0.105, 0.08);
      }
      box(green, -0.8, 0, 0, 0.61, 0.76, 0.81);
      for (let i = 0; i < 3; i++) box(grey, -0.8, 0.15 + 0.21 * i, 0.42, 0.34, 0.055, 0.05);
      break;
    case 'bridgeCrane':
      for (const z of [-0.75, 0.75]) {
        for (const x of [-1.53, 1.53]) {
          box(dark, x, 0, z, 0.32, 0.16, 0.44);
          box(blue, x, 0.16, z, 0.17, 2.46, 0.17);
        }
        box(yellow, 0, 2.6, z, 3.45, 0.26, 0.24);
      }
      box(orange, 0.32, 2.83, 0, 0.6, 0.23, 1.86);
      for (const x of [0.2, 0.44]) post(black, x, 1.28, 0, 0.025, 1.55);
      box(yellow, 0.32, 1, 0, 0.42, 0.3, 0.24);
      disk(dark, 0.32, 0.94, 0, 0.12, 0.1);
      box(blue, -1.03, 1.87, 0.63, 0.66, 0.72, 0.64);
      box(glass, -1.03, 2.14, 0.96, 0.58, 0.34, 0.04);
      break;
    case 'loom':
      table(2.56, 1.65, 0.59, blue);
      for (const x of [-1.15, 1.15]) box(dark, x, 0.59, 0, 0.16, 1.02, 1.5);
      for (let i = 0; i < 18; i++) box(i % 2 ? white : green, (i - 8.5) * 0.11, 0.98, 0, 0.09, 0.035, 1.54);
      roll(white, 0, 0.87, 0.79, 0.19, 2.25);
      roll(green, 0, 1, -0.78, 0.22, 2.2);
      box(wood, 0, 1.59, 0, 2.52, 0.17, 0.13);
      for (let i = -8; i <= 8; i++) box(grey, i * 0.12, 1, 0, 0.026, 0.64, 0.04);
      break;
    case 'sewing':
      table(2.1, 1.15, 0.84, wood);
      box(green, -0.31, 0.84, 0.12, 0.98, 0.04, 0.84);
      box(white, 0.45, 0.84, 0, 0.38, 0.8, 0.44);
      box(white, 0.05, 1.48, 0, 1.24, 0.32, 0.45);
      box(white, -0.45, 1.2, 0, 0.29, 0.36, 0.45);
      post(dark, -0.45, 0.85, 0.13, 0.025, 0.39);
      roll(black, 0.71, 1.61, 0, 0.2, 0.15);
      post(orange, 0.22, 1.8, 0, 0.1, 0.25);
      post(dark, 0.22, 2.05, 0, 0.022, 0.1);
      break;
    case 'fabric':
      box(wood, 0, 0, 0, 2.4, 0.12, 1.5);
      for (let i = 0; i < 6; i++) {
        const z = [-0.5, 0, 0.5, -0.25, 0.25, 0][i],
          y = [0.37, 0.37, 0.37, 0.8, 0.8, 1.23][i];
        roll(([blue, green, yellow, orange, white, 'medicalRed'] as const)[i], 0, y, z, 0.245, 2.1);
        roll(wood, 0, y, z, 0.07, 2.19);
      }
      break;
    case 'garment':
      frame(2.18, 1.98, grey);
      for (let i = 0; i < 7; i++) {
        const x = -0.72 + i * 0.24,
          m = ([blue, green, white, orange] as const)[i % 4];
        post(dark, x, 1.6, 0, 0.028, 0.25);
        box(m, x, 0.34, 0, 0.145, 1.26, 0.62);
        box(m, x, 1.11, 0, 0.15, 0.42, 1.03);
      }
      break;
    case 'saw':
      table(2.45, 1.35, 0.9, green);
      disk(grey, 0.14, 0.95, 0.04, 0.43, 0.052);
      for (let i = 0; i < 10; i++)
        b.box(dark, 0.08, 0.1, 0.07, { x: 0.14 + 0.43 * Math.cos(0.32 * i), y: 0.95 + 0.43 * Math.sin(0.32 * i), z: 0.04, rz: 0.32 * i });
      box(yellow, 0.14, 1.29, 0.04, 0.78, 0.14, 0.16);
      box(wood, 0, 0.9, 0.37, 2.68, 0.14, 0.44);
      display(-0.64, 0.35, 0.55);
      break;
    case 'lumber':
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 4; j++) box((j + i) % 2 ? wood : 'cardboard', 0, i * 0.18, -0.54 + j * 0.36, 2.95, 0.168, 0.34);
      }
      for (const x of [-0.94, 0.94]) box(green, x, 0, 0, 0.08, 1.1, 1.46);
      break;
    case 'paper':
      table(2.75, 1.72, 0.47, dark);
      for (const x of [-0.99, 0, 0.99]) {
        disk(white, x, 1, 0, 0.46, 1.54);
        disk(wood, x, 1, 0, 0.17, 1.62);
        disk(dark, x, 1, 0, 0.09, 1.72);
      }
      box(white, 0, 1.44, 0, 2, 0.04, 1.43);
      for (const z of [-0.86, 0.86]) box(blue, 0, 0.43, z, 2.92, 0.35, 0.12);
      break;
    case 'printing':
      box(navy, 0, 0, 0, 2.94, 0.49, 1.45);
      for (let i = 0; i < 4; i++) {
        const x = -1.05 + i * 0.7;
        box(white, x, 0.49, 0, 0.66, 1.16, 1.42);
        box(glass, x, 0.89, 0.73, 0.52, 0.52, 0.08);
        disk(([green, 'medicalRed', yellow, black] as const)[i], x, 1.17, 0.77, 0.18, 0.07);
        box(blue, x, 1.65, 0, 0.62, 0.09, 1.45);
      }
      break;
    case 'printer3d':
      box(navy, 0, 0, 0, 1.66, 0.35, 1.51);
      for (const x of [-0.74, 0.74]) for (const z of [-0.64, 0.64]) box(blue, x, 0.35, z, 0.12, 1.7, 0.12);
      box(blue, 0, 2, 0, 1.64, 0.13, 1.48);
      box(grey, 0, 0.54, 0, 1.3, 0.09, 1.14);
      for (let i = 0; i < 7; i++) post(orange, 0, 0.63 + i * 0.075, 0, 0.34 - i * 0.019, 0.07);
      roll(grey, 0, 1.55, 0, 0.044, 1.53);
      box(black, 0, 1.32, 0, 0.4, 0.45, 0.4);
      post(yellow, 0, 1.17, 0, 0.07, 0.15);
      disk(dark, 0, 2.4, 0, 0.35, 0.23);
      disk(orange, 0, 2.4, 0, 0.25, 0.25);
      break;
    case 'pcb':
      box('foliage', 0, 0, 0, 2.25, 0.12, 1.64);
      box(black, -0.17, 0.12, 0, 0.85, 0.18, 0.79);
      for (let i = -3; i <= 3; i++) {
        box(grey, i * 0.1 - 0.17, 0.13, 0, 0.055, 0.05, 0.97);
        box(yellow, i * 0.1 - 0.17, 0.12, 0.6, 0.025, 0.014, 0.28);
      }
      for (let i = -2; i <= 2; i++) {
        post(grey, 0.72, 0.12, 0.28 * i, 0.1, 0.33);
        post(blue, 0.72, 0.44, 0.28 * i, 0.075, 0.025);
      }
      for (const z of [-0.51, 0, 0.51]) box(grey, -1, 0.12, z, 0.36, 0.25, 0.34);
      break;
    case 'smt':
      box(white, 0, 0, 0, 2.42, 0.84, 1.54);
      for (const x of [-1.12, 1.12]) box(white, x, 0.84, 0, 0.18, 1.08, 1.48);
      box(glass, 0, 0.84, -0.64, 2.19, 1.03, 0.12);
      box(blue, 0, 1.89, 0, 2.4, 0.22, 1.55);
      roll(grey, 0, 1.58, 0, 0.08, 2.14);
      box(dark, 0.2, 1.26, 0, 0.53, 0.45, 0.44);
      for (let i = -1; i <= 1; i++) post(orange, 0.2 + i * 0.15, 1, 0, 0.04, 0.3);
      box('foliage', 0, 0.84, 0, 1.74, 0.12, 0.56);
      for (let i = 0; i < 8; i++) roll(i % 2 ? dark : grey, i * 0.26 - 0.9, 0.79, 0.92, 0.28, 0.14);
      display(1.11, 1.28, 0.86);
      break;
    case 'tester':
      table(2.4, 1.42, 0.84, grey);
      box(white, -0.57, 0.84, -0.22, 0.96, 0.85, 0.81);
      box(glass, -0.7, 1.03, 0.2, 0.61, 0.49, 0.04);
      for (let i = 0; i < 7; i++) box('tealLight', -0.93 + i * 0.077, 1.24 + Math.sin(i) * 0.12, 0.23, 0.055, 0.1, 0.018);
      for (const y of [1.13, 1.35]) disk(dark, -0.25, y, 0.24, 0.082, 0.08);
      box(blue, 0.53, 0.84, 0.12, 0.94, 0.18, 0.84);
      for (let i = 0; i < 3; i++) {
        post(yellow, 0.3 + i * 0.24, 1.02, 0, 0.035, 0.6);
        post(dark, 0.3 + i * 0.24, 1.62, 0, 0.09, 0.08);
      }
      break;
    case 'molder':
      box(blue, 0, 0, 0, 3.15, 0.59, 1.32);
      box(white, -0.77, 0.59, 0, 1.61, 1.21, 1.29);
      box(glass, -0.8, 0.87, 0.66, 1.17, 0.69, 0.04);
      for (let i = 0; i < 4; i++) roll(i % 2 ? orange : grey, 0.25 + i * 0.32, 1.14, 0, 0.21, 0.33);
      b.cylinder(grey, 0.49, 0.14, 0.82, 12, { x: 1.04, y: 1.75 });
      box(dark, 1.04, 2.14, 0, 0.79, 0.07, 0.8);
      display(0.43, 0.88, 0.62);
      break;
    case 'wrapper':
      post(blue, 0, 0, 0, 1.08, 0.14);
      for (let i = 0; i < 3; i++) box('cardboard', 0, 0.14 + i * 0.44, 0, 1.17, 0.435, 1.17);
      for (let i = 0; i < 5; i++) box(white, 0, 0.34 + i * 0.19, 0, 1.19, 0.065, 1.19);
      box(navy, -1.24, 0, 0, 0.34, 2.47, 0.58);
      post(white, -0.84, 0.75, 0, 0.16, 0.89);
      box(yellow, -1, 0.66, 0, 0.75, 0.1, 0.47);
      display(-1.22, 1.78, 0.31);
      break;
    case 'sorter':
      rollers(3, 0.86);
      for (const x of [-0.95, 0, 0.95]) {
        box(x === 0 ? yellow : 'cardboard', x, 0.9, 0, 0.51, 0.45, 0.43);
        b.box(blue, 0.1, 0.22, 0.73, { x: x + 0.17, y: 1.03, z: -0.57, ry: -0.65 });
        b.box(grey, 0.74, 0.1, 0.86, { x, y: 0.74, z: 0.89, rx: 0.38 });
      }
      break;
    case 'agv':
      for (const x of [-0.61, 0.61]) for (const z of [-0.51, 0.51]) b.wheelZ(x, z, 0.21, 0.15);
      box(yellow, 0, 0.15, 0, 1.95, 0.4, 1.09);
      box(black, 0, 0.23, 0, 1.97, 0.1, 1.1);
      box(dark, 0, 0.55, 0, 1.37, 0.11, 0.93);
      post(black, 0.8, 0.55, 0, 0.14, 0.18);
      post('tealLight', 0.8, 0.73, 0, 0.107, 0.04);
      for (const x of [-0.68, 0.68]) box('headlight', x, 0.38, 0.55, 0.31, 0.06, 0.02);
      break;
    case 'mixerTruck':
      box(navy, 0, 0.43, 0, 3.36, 0.25, 1.03);
      cab(1.16);
      for (const x of [-1.21, -0.57, 1.18]) for (const z of [-0.57, 0.57]) b.wheelZ(x, z, 0.32, 0.19);
      for (let i = 0; i < 7; i++) {
        const r = [0.32, 0.48, 0.62, 0.7, 0.7, 0.58, 0.4][i];
        roll(i % 2 ? orange : white, -1.36 + i * 0.29, 1.5 - i * 0.049, 0, r, 0.295);
      }
      b.box(grey, 0.66, 0.08, 0.51, { x: -1.43, y: 1.04, rz: 0.7 });
      break;
    case 'blocks':
      box(wood, 0, 0, 0, 1.96, 0.14, 1.44);
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 4; k++) {
            box((i + j + k) % 3 ? orange : 'cardboardDark', j * 0.46 - 0.69, 0.14 + i * 0.22, k * 0.34 - 0.51, 0.44, 0.21, 0.32);
          }
      for (const x of [-0.46, 0.46]) box(navy, x, 0.14, 0, 0.06, 1.11, 1.4);
      break;
    case 'cement':
      frame(1.94, 1.13, yellow);
      b.cylinder(orange, 0.41, 0.76, 1.04, 16, { y: 1.28, z: 0.14, rx: 0.95 });
      b.cylinder(black, 0.35, 0.35, 0.06, 16, { y: 1.59, z: 0.58, rx: 0.95 });
      b.cylinder(orange, 0.75, 0.36, 0.51, 16, { y: 0.83, z: -0.49, rx: 0.95 });
      for (const x of [-0.87, 0.87]) b.wheelZ(x, 0.23, 0.23, 0.17);
      roll(black, 1.07, 1.07, 0, 0.37, 0.09);
      roll(grey, 1.08, 1.07, 0, 0.14, 0.12);
      break;
    case 'scaffold':
      for (const x of [-1.42, 1.42]) for (const z of [-0.54, 0.54]) post(grey, x, 0, z, 0.057, 3.44);
      for (const y of [0.29, 1.46, 2.63]) {
        box(wood, 0, y, 0, 3.07, 0.1, 1.14);
        for (const z of [-0.55, 0.55]) {
          roll(yellow, 0, y + 0.73, z, 0.047, 2.9);
          for (const s of [-1, 1]) b.box(grey, 3.05, 0.062, 0.06, { y: y + 0.49, z, rz: s * 0.32 });
        }
      }
      break;
    case 'skip':
      for (const z of [-0.73, 0.73])
        b.extrudeZ(
          green,
          [
            [-1, 0],
            [1, 0],
            [1.55, 1.34],
            [-1.55, 1.34],
          ],
          0.1,
          { z },
        );
      box(dark, 0, 0, 0, 2.04, 0.11, 1.42);
      for (const s of [-1, 1]) b.box(green, 0.12, 1.44, 1.46, { x: s * 1.27, y: 0.69, rz: -s * 0.39 });
      for (let i = -2; i <= 2; i++) box(navy, 0.48 * i, 0, 0.8, 0.073, 1.36, 0.08);
      for (const z of [-0.74, 0.74]) box(yellow, 0, 1.33, z, 3.16, 0.11, 0.2);
      break;
    case 'baler':
      box(green, 0, 0, 0, 1.7, 2.42, 1.31);
      box(black, 0, 0.32, 0.66, 1.39, 1.08, 0.06);
      for (let i = 0; i < 7; i++) box(i % 2 ? wood : 'cardboard', 0, 0.36 + i * 0.09, 0.83, 1.27, 0.086, 0.74);
      for (const x of [-0.42, 0.42]) box(white, x, 0.36, 0.84, 0.05, 0.64, 0.76);
      box(yellow, 0, 1.06, 0.7, 1.34, 0.16, 0.32);
      post(dark, 0, 2.42, 0, 0.23, 0.64);
      display(0.45, 1.72, 0.68);
      break;
    case 'recycle':
      for (let i = 0; i < 3; i++) {
        const m = ([blue, green, yellow] as const)[i],
          x = i - 0.99;
        box(m, x, 0.1, 0, 0.86, 1.08, 0.87);
        box(dark, x, 1.18, 0, 0.93, 0.11, 0.94);
        box(m, x, 1.29, 0, 0.77, 0.13, 0.69);
        box(white, x, 0.51, 0.45, 0.44, 0.36, 0.03);
        box(black, x, 1, 0.45, 0.55, 0.11, 0.03);
        for (const dx of [-0.28, 0.28]) disk(black, x + dx, 0.14, 0.4, 0.14, 0.1);
      }
      break;
    case 'pipeStack':
      for (const x of [-1.02, 1.02]) box(wood, x, 0, 0, 0.2, 0.14, 1.91);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 4 - i; j++) {
          const z = (j - (3 - i) * 0.5) * 0.45;
          roll(grey, 0, 0.36 + i * 0.39, z, 0.22, 2.91);
          roll(black, 0, 0.36 + i * 0.39, z, 0.17, 2.935);
        }
      break;
    case 'plane':
      roll(white, 0, 0.62, 0, 0.245, 2.77);
      b.sphere(white, 0.247, 16, 10, { x: 1.36, y: 0.62 });
      b.extrudeZ(
        blue,
        [
          [-1.42, 0.65],
          [-1.52, 1.42],
          [-1.22, 1.42],
          [-0.83, 0.65],
        ],
        0.11,
      );
      for (const s of [-1, 1]) {
        b.box(grey, 0.43, 0.075, 1.84, { x: -0.19, y: 0.55, z: s * 0.96, ry: -s * 0.38 });
        b.box(blue, 0.25, 0.06, 0.64, { x: -1.27, y: 0.77, z: s * 0.42, ry: -s * 0.39 });
        roll(blue, 0.12, 0.34, s * 0.75, 0.14, 0.56);
        roll(black, 0.4, 0.34, s * 0.75, 0.1, 0.03);
        for (let i = 0; i < 10; i++) disk(glass, -0.84 + 0.19 * i, 0.68, s * 0.234, 0.047, 0.03);
        for (const x of [-0.46, 1.07]) {
          post(dark, x, 0.1, s * 0.17, 0.025, 0.42);
          b.wheelZ(x, s * 0.17, 0.107, 0.08);
        }
      }
      box(glass, 1.23, 0.66, 0, 0.28, 0.105, 0.48);
      break;
    case 'runway':
      box(dark, 0, 0, 0, 3.8, 0.06, 1.88);
      for (const side of [-1, 1]) {
        box(white, 0, 0.06, 0.79 * side, 3.74, 0.01, 0.054);
        for (let i = -3; i <= 3; i++) {
          box(white, side * 1.52, 0.06, i * 0.2, 0.46, 0.016, 0.095);
          post(yellow, i * 0.57, 0.06, side * 0.89, 0.043, 0.065);
        }
      }
      for (let i = -2; i <= 2; i++) box(white, i * 0.51, 0.06, 0, 0.26, 0.02, 0.08);
      break;
    case 'airportTower':
      post(grey, 0, 0, 0, 0.72, 0.26);
      post(white, 0, 0.26, 0, 0.47, 1.99);
      for (let i = 0; i < 5; i++) post(blue, 0, 0.51 + i * 0.33, 0, 0.475, 0.078);
      post(navy, 0, 2.25, 0, 1.02, 0.16);
      b.cylinder(glass, 1, 0.75, 0.66, 10, { y: 2.74 });
      post(white, 0, 3.06, 0, 1.05, 0.14);
      post(dark, 0, 3.2, 0, 0.045, 0.57);
      roll('medicalRed', 0, 3.7, 0, 0.064, 0.75);
      break;
    case 'luggage':
      for (const x of [-0.76, 0.76]) for (const z of [-0.52, 0.52]) b.wheelZ(x, z, 0.21, 0.15);
      box(blue, 0, 0.32, 0, 2.1, 0.16, 1.21);
      for (const x of [-0.96, 0.96]) for (const z of [-0.53, 0.53]) box(grey, x, 0.48, z, 0.09, 1.36, 0.09);
      box(white, 0, 1.82, 0, 2.18, 0.12, 1.32);
      for (let i = 0; i < 4; i++) {
        const x = i * 0.44 - 0.66;
        box(([orange, green, blue, 'medicalRed'] as const)[i], x, 0.48, 0, 0.4, 0.81, 0.76);
        box(black, x, 1.29, 0, 0.18, 0.1, 0.15);
      }
      roll(grey, 1.35, 0.4, 0, 0.062, 0.76);
      break;
    case 'security':
      rollers(3, 0.7);
      box(white, 0, 0.78, 0, 1.45, 1.16, 1.32);
      box(navy, 0, 1.91, 0, 1.49, 0.18, 1.36);
      for (const x of [-0.73, 0.73]) for (let i = -4; i <= 4; i++) box(black, x, 0.78, i * 0.12, 0.058, 0.88, 0.11);
      box(orange, -1.15, 0.74, 0, 0.51, 0.37, 0.69);
      display(0.25, 1.18, 0.71);
      post('tealLight', 0.49, 2.08, 0.36, 0.065, 0.17);
      break;
    case 'busStop':
      box(grey, 0, 0, 0, 3.3, 0.14, 1.31);
      for (const x of [-1.4, 0, 1.4]) post(blue, x, 0.14, -0.46, 0.06, 2.06);
      box('tealLight', 0, 0.23, -0.52, 2.8, 1.76, 0.04);
      box(blue, 0, 2.15, 0, 3.26, 0.14, 1.49);
      for (const x of [-0.86, 0.34]) box(dark, x, 0.14, 0, 0.12, 0.42, 0.45);
      box(wood, -0.26, 0.55, 0, 2.02, 0.11, 0.5);
      box(white, 0.95, 0.79, -0.4, 0.59, 1.05, 0.06);
      for (let i = 0; i < 5; i++) box(navy, 0.95, 0.92 + i * 0.18, -0.34, 0.4, 0.04, 0.04);
      break;
    case 'train':
      for (const x of [-1.23, -0.72, 0.72, 1.23]) for (const z of [-0.54, 0.54]) b.wheelZ(x, z, 0.29, 0.12);
      box(dark, 0, 0.48, 0, 3.46, 0.26, 1.36);
      box('medicalRed', -0.46, 0.74, 0, 2.34, 1.04, 1.18);
      box(blue, 0.98, 0.74, 0, 1.24, 1.51, 1.34);
      box(glass, 1.05, 1.53, 0, 1.14, 0.55, 1.36);
      box(white, 0.98, 2.25, 0, 1.42, 0.12, 1.43);
      for (let i = 0; i < 9; i++) box(black, -1.39 + i * 0.18, 1.09, 0.61, 0.087, 0.5, 0.06);
      post(black, -0.67, 1.78, 0, 0.14, 0.29);
      box(yellow, 0, 0.78, 0, 3.25, 0.12, 1.38);
      break;
    case 'platform':
      box('archPlinth', 0, 0, 0, 3.74, 0.48, 1.91);
      box(yellow, 0, 0.48, 0.74, 3.74, 0.02, 0.11);
      for (const x of [-1.28, 1.28]) post(dark, x, 0.48, -0.37, 0.094, 2.01);
      box(blue, 0, 2.49, -0.13, 3.8, 0.14, 1.85);
      box(navy, 0, 1.92, -0.37, 1.56, 0.42, 0.12);
      for (let i = -1; i <= 1; i++) box('tealLight', i * 0.43, 2.08, -0.29, 0.29, 0.09, 0.04);
      disk(white, 1.28, 1.93, -0.21, 0.26, 0.14);
      box(black, 1.28, 1.92, -0.13, 0.031, 0.2, 0.04);
      break;
    default:
      throw new Error('Нет модели ' + kind);
  }
  return b.build(kind);
}
