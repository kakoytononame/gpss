import { ModelBuilder, type MaterialKey } from '../objectsBuilder';

const blue = 'deepBlue',
  navy = 'navyDark',
  teal = 'teal',
  aqua = 'tealLight',
  white = 'archWhite',
  grey = 'archPlinth',
  steel = 'steel',
  dark = 'darkSteel',
  black = 'rubber',
  glass = 'darkGlass',
  red = 'medicalRed',
  orange = 'industrialOrange',
  yellow = 'safetyYellow',
  wood = 'wood',
  green = 'foliage';
const colors: MaterialKey[] = [orange, teal, yellow, red, blue, white];

export function createServiceModel(index: number) {
  const b = new ModelBuilder();
  const box = (m: MaterialKey, x: number, y: number, z: number, w: number, h: number, d: number, ry = 0) => b.boxBase(m, w, h, d, x, y, z, ry);
  const post = (m: MaterialKey, x: number, y: number, z: number, r: number, h: number) => b.cylinder(m, r, r, h, 16, { x, y: y + h / 2, z });
  const disk = (m: MaterialKey, x: number, y: number, z: number, r: number, d: number) => b.cylinder(m, r, r, d, 20, { x, y, z, rx: Math.PI / 2 });
  const sphere = (m: MaterialKey, x: number, y: number, z: number, r: number) => b.sphere(m, r, 12, 8, { x, y, z });
  const slope = (m: MaterialKey, x: number, y: number, z: number, w: number, h: number, d: number, rz: number) => b.box(m, w, h, d, { x, y, z, rz });
  const pair = [-1, 1];
  function legs(x: number, z: number, w: number, d: number, h: number) {
    for (const i of pair) for (const j of pair) box(dark, x + i * (w / 2 - 0.07), 0, z + j * (d / 2 - 0.07), 0.08, h, 0.08);
  }
  function desk(w = 2, h = 0.85, d = 1, m: MaterialKey = wood, x = 0, z = 0) {
    legs(x, z, w, d, h - 0.08);
    box(m, x, h - 0.1, z, w, 0.1, d);
  }
  function screen(x: number, y: number, z: number, w = 0.65, h = 0.44) {
    box(dark, x, y, z, w * 0.55, 0.045, 0.27);
    box(dark, x, y, z, 0.075, 0.29, 0.075);
    box(navy, x, y + 0.18, z, w, h, 0.085);
    box(aqua, x, y + 0.22, z + 0.044, w - 0.08, h - 0.08, 0.012);
  }
  function chair(x: number, z: number, m: MaterialKey, w = 0.62, back = -1) {
    legs(x, z, w, 0.55, 0.44);
    box(m, x, 0.42, z, w, 0.11, 0.58);
    box(m, x, 0.53, z + back * 0.25, w, 0.55, 0.09);
  }
  function cabinet(w: number, h: number, d: number, m: MaterialKey, n: number, k: number) {
    box(dark, 0, 0, 0, w, h, d);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < k; j++) {
        const x = ((i + 0.5) * w) / n - w / 2,
          y = (j * h) / k;
        box(m, x, y + 0.018, d / 2, w / n - 0.035, h / k - 0.032, 0.07);
        box(m === navy ? grey : navy, x, y + (h / k) * 0.57, d / 2 + 0.05, (w / n) * 0.34, 0.046, 0.09);
      }
  }
  function rack(w: number, h: number, levels: number, m: MaterialKey, stock: 'books' | 'bottles' | 'bread' | 'shoes' | 'crates' | 'boxes' | 'bags' | 'empty') {
    const d = 0.71;
    box(m, 0, 0, -0.32, w, h, 0.08);
    for (const s of pair) box(m, s * (w / 2 - 0.04), 0, 0, 0.08, h, d);
    for (let j = 0; j <= levels; j++) {
      const y = 0.08 + ((h - 0.14) * j) / levels;
      box(m, 0, y - 0.06, 0, w, 0.06, d);
      if (j === levels) continue;
      const count = stock === 'books' ? 12 : stock === 'bottles' ? 7 : stock === 'shoes' ? 3 : 4;
      for (let i = 0; i < count; i++) {
        const x = ((i + 0.5) * (w - 0.15)) / count - (w - 0.15) / 2,
          c = colors[(i + 2 * j) % 6],
          height = (h - 0.14) / levels - 0.1;
        switch (stock) {
          case 'books':
            box(c, x, y, 0.08, (w - 0.18) / count - 0.01, height * (0.8 + 0.1 * (i % 3)), 0.4);
            break;
          case 'bottles':
            post(c, x, y, 0.13, 0.09, height * 0.74);
            post(white, x, y + height * 0.74, 0.13, 0.046, height * 0.25);
            break;
          case 'bread':
            b.cylinder(wood, 0.12, 0.12, 0.48, 10, { x, y: y + 0.13, z: 0.04, rx: Math.PI / 2 });
            for (let k = 0; k < 3; k++) box('cardboard', x, y + 0.24, k * 0.13 - 0.08, 0.12, 0.012, 0.044, 0.4);
            break;
          case 'shoes':
            box(c, x, y, 0.09, 0.22, 0.11, 0.46);
            box(c, x, y + 0.1, -0.04, 0.22, 0.13, 0.19);
            box(white, x, y, 0.1, 0.24, 0.035, 0.49);
            break;
          case 'crates':
            box('cardboard', x, y, 0.04, w / count - 0.08, height * 0.95, 0.52);
            box(wood, x, y, 0.31, 0.06, height * 0.95, 0.02);
            break;
          case 'boxes':
            box(white, x, y, 0.04, w / count - 0.07, height * 0.97, 0.5);
            box(c, x, y + 0.05, 0.3, w / count - 0.07, height * 0.25, 0.014);
            break;
          case 'bags':
            box(c, x, y, 0.05, w / count - 0.1, height * 0.77, 0.48);
            box(black, x, y + height * 0.77, 0.05, 0.18, 0.07, 0.07);
            break;
        }
      }
    }
  }
  function counter(w: number, m: MaterialKey, h = 1, d = 0.86) {
    box(navy, 0, 0, 0, w - 0.12, 0.13, d - 0.1);
    box(m, 0, 0.13, 0, w - 0.06, h - 0.22, d - 0.05);
    box(white, 0, h - 0.09, 0, w, 0.09, d);
    box(navy, 0, h - 0.21, d / 2, w - 0.06, 0.05, 0.03);
  }
  function panel(w: number, h: number, m: MaterialKey = blue) {
    box(m, 0, 0, -0.18, w, h, 0.29);
    box(glass, 0, 0.23, 0, w - 0.22, h - 0.44, 0.17);
  }
  function cross(x: number, y: number, z: number, r = 0.22) {
    box(red, x, y - r, z, 0.65 * r, 2 * r, 0.044);
    box(red, x, y - r * 0.32, z, 2 * r, 0.65 * r, 0.045);
  }
  function arch(w: number, h: number, m: MaterialKey, d = 0.45) {
    for (const s of pair) box(m, s * (w / 2 - 0.09), 0, 0, 0.18, h, d);
    box(m, 0, h - 0.19, 0, w, 0.19, d);
  }
  function wheels(xs: number[], width: number, r: number) {
    for (const x of xs) for (const s of pair) b.wheelZ(x, (width * s) / 2, r, r * 0.55);
  }
  function basket(y: number, w: number, d: number, h: number, m: MaterialKey) {
    box(m, 0, y, 0, w, 0.056, d);
    for (const s of pair) {
      for (let i = 0; i < 8; i++) box(m, ((i - 3.5) * w) / 7, y, (s * d) / 2, 0.055, h, 0.055);
      box(m, 0, y + h, (s * d) / 2, w + 0.08, 0.075, 0.07);
      box(m, (s * w) / 2, y + h, 0, 0.065, 0.075, d);
      for (let i = -1; i <= 1; i++) box(m, (s * w) / 2, y, (i * d) / 4, 0.05, h, 0.05);
    }
  }
  function kiosk(h: number, m: MaterialKey, wide = 0.85) {
    box(dark, 0, 0, 0, wide + 0.16, 0.12, 0.7);
    box(m, 0, 0.12, 0, wide, h - 0.12, 0.46);
    box(navy, 0, h - 0.77, 0.25, wide - 0.12, 0.65, 0.1);
    box(aqua, 0, h - 0.7, 0.31, wide - 0.22, 0.49, 0.035);
    box(black, 0, h - 0.99, 0.26, wide * 0.48, 0.07, 0.05);
  }
  function shopCase(w: number, m: MaterialKey) {
    counter(w, m, 0.7);
    for (const s of pair) for (const t of pair) box(steel, s * (w / 2 - 0.05), 0.7, t * 0.38, 0.045, 0.61, 0.045);
    box(aqua, 0, 1.3, 0, w, 0.04, 0.84);
  }
  function booth(m: MaterialKey, w: number, h: number) {
    box(m, 0, 0, -0.62, w, h, 0.1);
    for (const s of pair) box(m, s * (w / 2 - 0.05), 0, 0, 0.1, h, 1.28);
    box(white, 0, h, 0, w + 0.12, 0.13, 1.42);
  }
  function van(w: number, m: MaterialKey, roof: number) {
    wheels([-w * 0.31, w * 0.31], 1.12, 0.28);
    box(navy, 0, 0.33, 0, w, 0.23, 1.18);
    box(m, 0, 0.56, 0, w - 0.04, 0.42, 1.22);
    box(glass, 0, 0.98, 0, w - 0.14, roof - 0.98, 1.15);
    box(m, 0, roof, 0, w - 0.08, 0.11, 1.22);
    for (const s of pair) {
      box('headlight', w / 2, 0.64, s * 0.42, 0.04, 0.13, 0.21);
      box(red, -w / 2, 0.61, s * 0.43, 0.05, 0.19, 0.16);
      box(m, s * (w / 2 - 0.1), 0.98, 0, 0.09, roof - 0.98, 1.18);
    }
  }
  function cart(m: MaterialKey, h: number) {
    wheels([-0.58, 0.58], 0.79, 0.12);
    box(dark, 0, 0.19, 0, 1.44, 0.09, 0.89);
    for (const s of pair) for (const t of pair) box(steel, s * 0.69, 0.23, t * 0.39, 0.057, h, 0.057);
    box(m, 0, h + 0.22, 0, 1.46, 0.08, 0.91);
  }
  function airtruck(m: MaterialKey) {
    wheels([-1.14, -0.59, 1.14], 1.16, 0.29);
    box(dark, 0, 0.39, 0, 3.37, 0.23, 1.24);
    box(m, 1.13, 0.62, 0, 1.01, 1.09, 1.24);
    box(glass, 1.22, 1.05, 0, 0.89, 0.52, 1.25);
    box(m, 1.16, 1.68, 0, 1.1, 0.1, 1.31);
    for (const s of pair) box('headlight', 1.64, 0.77, 0.44 * s, 0.08, 0.15, 0.23);
  }
  function ladder(x: number, y: number, z: number, length: number, a: number) {
    for (const s of pair) slope(steel, x, y, z + s * 0.24, length, 0.09, 0.07, a);
    for (let i = 0; i < 11; i++) {
      const t = length * (i / 10 - 0.5);
      box(dark, x + Math.cos(a) * t, y + Math.sin(a) * t - 0.034, z, 0.061, 0.071, 0.51);
    }
  }
  function hull(length: number, w: number, h: number, m: MaterialKey) {
    b.extrudeZ(
      m,
      [
        [-length * 0.46, 0],
        [length * 0.33, 0],
        [length * 0.5, h],
        [-length * 0.5, h],
      ],
      w,
      {},
    );
    box(steel, 0, h, 0, length, 0.077, w + 0.02);
    box(red, -0.06, 0.04, 0, length * 0.77, 0.09, w + 0.03);
  }
  function bridge(x: number, y: number, w: number, h: number) {
    box(white, x, y, 0, w, h, 0.86);
    box(navy, x, y + h - 0.23, 0, w + 0.09, 0.19, 0.91);
    box(white, x, y + h, 0, w + 0.22, 0.08, 1.02);
    post(dark, x, y + h + 0.08, 0, 0.027, 0.41);
    box(grey, x, y + h + 0.46, 0, 0.42, 0.043, 0.045);
  }
  function pad(m: MaterialKey) {
    box(navy, 0, 0, 0, 2.4, 0.11, 1.87);
    box(m, 0, 0.11, 0, 2.34, 0.046, 1.81);
  }
  function arrow(x: number, z: number, a: number, m: MaterialKey, y = 0.17) {
    box(m, x, y, z, 0.77, 0.06, 0.12, a);
    b.cone(m, 0.21, 0.38, 4, { x: x + 0.48 * Math.cos(a), y: y + 0.03, z: z - 0.48 * Math.sin(a), ry: a, rz: -Math.PI / 2 });
  }
  switch (index) {
    case 0:
      basket(0, 1.4, 0.85, 0.67, red);
      for (const s of pair) slope(dark, 0.34 * s, 1.05, 0, 0.064, 1, 0.066, s * 0.75);
      box(black, 0, 1.39, 0, 0.4, 0.09, 0.09);
      break;
    case 1:
      counter(2.5, wood, 0.62, 1.52);
      for (let i = 0; i < 3; i++) {
        box(wood, (i - 1) * 0.81, 0.62, 0, 0.77, 0.14, 1.35);
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 5; k++) sphere([green, orange, red][i] as MaterialKey, (i - 1) * 0.81 + (j - 1) * 0.224, 0.79, (k - 2) * 0.24, 0.115);
      }
      break;
    case 2:
      rack(2, 2, 4, wood, 'bread');
      box(wood, 0, 2, 0, 2.18, 0.16, 0.9);
      break;
    case 3:
      rack(1.7, 2.34, 4, blue, 'bottles');
      box(blue, 0, 2.32, 0, 1.74, 0.35, 0.72);
      box(white, 0, 2.41, 0.38, 1.2, 0.15, 0.035);
      box(steel, 0, 0, 0.38, 0.07, 2.32, 0.08);
      break;
    case 4:
      shopCase(2.72, red);
      for (let i = -2; i <= 2; i++) {
        disk(red, i * 0.49, 0.93, 0.05, 0.18, 0.46);
        disk('skin', i * 0.49, 0.93, 0.29, 0.095, 0.03);
      }
      break;
    case 5:
      box(grey, 0, 0, 0, 1.16, 0.19, 1);
      box(steel, 0, 0.19, 0, 1.31, 0.069, 1.12);
      post(navy, -0.52, 0.23, -0.43, 0.05, 1);
      screen(-0.52, 1.11, -0.43, 0.76, 0.53);
      break;
    case 6:
      counter(2.85, blue, 0.83, 1.12);
      box(black, -0.51, 0.83, 0, 1.72, 0.05, 0.93);
      screen(0.86, 0.83, 0);
      box(grey, 0.82, 0.83, 0.33, 0.68, 0.12, 0.33);
      post(blue, 1.29, 0.83, -0.44, 0.04, 1.1);
      box(yellow, 1.29, 1.93, -0.44, 0.5, 0.5, 0.14);
      break;
    case 7:
      for (const s of pair) {
        box(dark, s * 0.76, 0, 0, 0.27, 0.15, 0.94);
        for (const t of pair) post(white, s * 0.76, 0.15, t * 0.33, 0.068, 1.51);
        box(blue, s * 0.76, 1.6, 0, 0.14, 0.12, 0.82);
        box(grey, s * 0.76, 0.36, 0, 0.1, 0.42, 0.71);
      }
      break;
    case 8:
      for (let i = 0; i < 4; i++) basket(i * 0.21, 1.25, 1, 0.48, i % 2 ? blue : teal);
      break;
    case 9:
      booth(blue, 2.53, 2.15);
      box(white, 0, 0, 0.51, 2.5, 1, 0.31);
      box(wood, 0, 1, 0.65, 2.85, 0.1, 0.67);
      for (let i = -4; i <= 4; i++) box(i % 2 ? white : orange, i * 0.3, 1.97, 0.91, 0.3, 0.22, 0.82);
      screen(0.67, 1.1, 0.38);
      break;
    case 10:
      shopCase(2.17, dark);
      for (let i = -2; i <= 2; i++) {
        box(navy, i * 0.39, 0.7, 0.04, 0.23, 0.47, 0.09);
        box(colors[i + 2], i * 0.39, 0.76, 0.09, 0.189, 0.35, 0.015);
      }
      break;
    case 11:
      post(black, 0, 0, 0, 0.43, 0.09);
      for (const s of pair) {
        post(grey, s * 0.14, 0.09, 0, 0.097, 0.95);
        slope(white, s * 0.39, 1.35, 0, 0.14, 0.69, 0.15, 0.28 * s);
      }
      b.cylinder(blue, 0.37, 0.26, 0.75, 12, { y: 1.32 });
      post(white, 0, 1.68, 0, 0.08, 0.12);
      sphere(white, 0, 1.98, 0, 0.2);
      break;
    case 12:
      rack(1.62, 1.82, 5, white, 'shoes');
      break;
    case 13:
      booth(grey, 1.58, 2.39);
      for (let i = 0; i < 8; i++) box(i % 2 ? teal : blue, -0.66 + i * 0.15, 0.22, 0.56, 0.16, 2.08, 0.12);
      break;
    case 14:
      post(white, 0, 0, 0, 0.83, 0.72);
      for (let j = 0; j < 3; j++) {
        const r = 0.86 - j * 0.21;
        post(wood, 0, 0.72 + j * 0.31, 0, r, 0.09);
        for (let i = 0; i < 10; i++) post(colors[(i + j) % 6], (r - 0.12) * Math.sin(i * 0.628), 0.81 + j * 0.31, (r - 0.12) * Math.cos(i * 0.628), 0.066, 0.2);
      }
      break;
    case 15:
      rack(1.93, 2.3, 5, wood, 'books');
      break;
    case 16:
      desk(2, 0.52, 1.08);
      for (let i = -1; i <= 1; i++) {
        b.cylinder(orange, 0.26, 0.15, 0.45, 10, { x: i * 0.59, y: 0.745 });
        for (let j = -1; j <= 1; j++) {
          post(green, i * 0.59 + 0.13 * j, 0.96, 0, 0.025, 0.5 + 0.13 * j);
          sphere(colors[i + 2], i * 0.59 + 0.13 * j, 1.5 + 0.13 * j, 0, 0.14);
        }
      }
      break;
    case 17:
      panel(1.18, 2.1, wood);
      for (let j = 0; j < 6; j++) {
        for (const s of pair) disk(j % 2 ? steel : yellow, s * 0.18, 0.41 + j * 0.26, 0.13, 0.126, 0.069);
        box(grey, 0, 0.43 + j * 0.26, 0.13, 0.28, 0.036, 0.035);
      }
      break;
    case 18:
      shopCase(1.81, wood);
      for (let i = -1; i <= 1; i++) {
        box(navy, i * 0.51, 0.7, 0, 0.43, 0.19, 0.45);
        disk(yellow, i * 0.51, 0.99, 0.14, 0.13, 0.07);
        disk(navy, i * 0.51, 0.99, 0.18, 0.079, 0.023);
      }
      break;
    case 19:
      counter(2, teal);
      screen(-0.5, 1, 0);
      box('cardboard', 0.43, 1, 0, 0.71, 0.46, 0.54);
      for (const s of pair) slope(wood, 0.43 + s * 0.51, 1.54, 0, 0.36, 0.04, 0.54, s * 0.46);
      break;

    case 20:
      post(dark, 0, 0, 0, 0.32, 0.11);
      post(blue, 0, 0.11, 0, 0.085, 0.81);
      box(blue, 0, 0.91, 0, 0.99, 0.97, 0.56);
      box(black, 0, 1.58, 0.29, 0.69, 0.095, 0.03);
      box(white, 0, 1.12, 0.29, 0.54, 0.27, 0.03);
      break;
    case 21:
      rack(2.51, 1.55, 3, steel, 'crates');
      box(blue, 0, 1.55, 0, 2.52, 0.24, 0.71);
      break;
    case 22:
      cabinet(2.64, 1.94, 0.62, grey, 5, 6);
      break;
    case 23:
      counter(2.4, blue);
      arch(2.4, 2.32, grey, 0.18);
      box(blue, 0, 1.92, 0, 2.3, 0.27, 0.19);
      box(wood, 0, 1, 0.49, 2.4, 0.08, 0.56);
      screen(-0.63, 1, -0.28);
      break;
    case 24:
      panel(2.3, 1.7, navy);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) box(j === 0 ? yellow : aqua, i * 0.65 - 0.65, 0.4 + j * 0.27, 0.1, 0.42, 0.11, 0.02);
      break;
    case 25:
      for (let i = -1; i <= 1; i++) chair(0.72 * i, 0, blue);
      box(steel, 0, 0.36, 0, 2.17, 0.1, 0.19);
      break;
    case 26:
      kiosk(2.16, teal, 1.05);
      box(white, 0, 2.16, 0, 1.16, 0.19, 0.59);
      disk(blue, 0, 0.65, 0.25, 0.19, 0.06);
      break;
    case 27:
      desk(2.32, 1.06, 0.86, white);
      for (const x of [-0.57, 0.57]) {
        box('archLight', x, 1.06, 0, 0.49, 0.032, 0.64);
        post(blue, x + 0.33, 1.06, -0.2, 0.026, 0.29);
      }
      box(blue, 0, 1.06, 0, 0.06, 0.33, 0.84);
      break;
    case 28:
      cabinet(2.45, 2.25, 1.15, 'archLight', 3, 2);
      for (let i = -1; i <= 1; i++) disk(dark, i * 0.81, 1.04, 0.64, 0.12, 0.08);
      break;
    case 29:
      for (let j = 0; j < 4; j++) {
        box(blue, 0, j * 0.22, 0, 1.1, 0.05, 0.79);
        box(white, 0, j * 0.22 + 0.05, 0.06, 0.89, 0.075, 0.64);
        for (const s of pair) box(blue, 0.53 * s, j * 0.22, 0, 0.07, 0.22, 0.79);
      }
      break;
    case 30:
      van(2.93, green, 1.69);
      box(green, -0.58, 0.89, 0, 1.8, 0.89, 1.21);
      box(yellow, 0, 0.7, 0, 2.9, 0.13, 1.24);
      for (let i = 0; i < 3; i++) box(black, -1 + i * 0.46, 1.35, 0.61, 0.27, 0.09, 0.04);
      break;
    case 31:
      cabinet(1.71, 1.22, 1, steel, 4, 4);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) disk(black, i * 0.428 - 0.52, j * 0.306 + 0.11, 0.55, 0.033, 0.026);
      break;
    case 32:
      box(dark, 0, 0, 0, 2.49, 2.52, 0.58);
      disk(steel, 0, 1.26, 0.34, 1.09, 0.29);
      disk(navy, 0, 1.26, 0.51, 0.73, 0.11);
      for (let i = 0; i < 6; i++) slope(grey, 0, 1.26, 0.62, 1.53, 0.07, 0.1, (i * Math.PI) / 6);
      disk(steel, 0, 1.26, 0.72, 0.24, 0.12);
      break;
    case 33:
      box(grey, 0, 0, 0, 1.03, 0.58, 0.81);
      box(navy, 0, 0.32, 0.42, 0.73, 0.2, 0.04);
      box(black, 0, 0.56, -0.1, 0.91, 0.16, 0.53);
      for (let i = 0; i < 7; i++) box('foliageLight', 0, 0.72 + i * 0.026, -0.14, 0.72, 0.021, 0.41);
      box(blue, 0, 0.05, 0.57, 0.97, 0.07, 0.44);
      break;
    case 34:
      booth(white, 1.96, 2.31);
      counter(1.96, green);
      box(navy, 0, 1.69, 0.36, 1.78, 0.53, 0.13);
      for (const s of pair) for (let j = 0; j < 2; j++) box(yellow, s * 0.42, 1.8 + j * 0.21, 0.44, 0.47, 0.091, 0.03);
      break;
    case 35:
      for (const s of pair) post(steel, s * 0.96, 0, 0, 0.06, 2.36);
      box(aqua, 0, 1.32, 0, 1.85, 0.94, 0.037);
      box(navy, 0, 0.91, 0, 2.22, 0.14, 0.68);
      box(dark, 0, 1.05, 0.05, 0.61, 0.06, 0.48);
      break;
    case 36:
      post(steel, 0, 0, 0, 0.19, 0.78);
      post(wood, 0, 0.78, 0, 0.73, 0.09);
      chair(-0.43, -0.93, blue);
      chair(0.43, 0.93, teal, 0.62, 1);
      screen(0, 0.87, -0.25);
      break;
    case 37:
      kiosk(1.91, orange);
      box(dark, 0, 0.75, 0.36, 0.78, 0.08, 0.43);
      for (let j = -1; j <= 1; j++) box(white, j * 0.17, 0.83, 0.43, 0.12, 0.035, 0.15);
      break;
    case 38:
      arch(1.19, 0.67, navy, 0.88);
      box(black, 0, 0, 0, 1.17, 0.075, 0.84);
      box('foliageLight', 0, 0.08, 0.11, 0.69, 0.021, 0.39);
      box(aqua, 0, 0.45, 0, 0.8, 0.044, 0.66);
      break;
    case 39:
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3 - j; i++) {
          const x = (i - 1 + j / 2) * 0.72;
          box('foliageLight', x, j * 0.23, 0, 0.7, 0.21, 0.38);
          box(white, x, j * 0.23, 0, 0.13, 0.22, 0.4);
        }
      break;
    case 40:
      counter(2.4, wood, 1.09);
      screen(0.46, 1.09, -0.26);
      box(white, -0.69, 1.09, 0, 1, 0.19, 0.86);
      for (let i = 0; i < 7; i++) box('cardboard', i * 0.31 - 0.93, 0.15, 0.423, 0.06, 0.72, 0.03);
      break;
    case 41:
      desk(2.79, 0.79, 1.83, white);
      box(grey, 0, 0.79, 0, 2.79, 0.55, 0.07);
      for (const s of pair) {
        screen(s * 0.68, 0.79, 0.28);
        screen(s * 0.68, 0.79, -0.28);
        chair(0.68 * s, 1.12, blue, 0.61, 1);
      }
      break;
    case 42:
      post(black, 0, 0.09, 0, 0.09, 0.53);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.257;
        box(dark, 0.23 * Math.cos(a), 0.08, -0.23 * Math.sin(a), 0.51, 0.06, 0.064, a);
        sphere(black, 0.46 * Math.cos(a), 0.074, -0.46 * Math.sin(a), 0.072);
      }
      box(blue, 0, 0.57, 0, 0.78, 0.15, 0.76);
      box(blue, 0, 0.69, -0.32, 0.72, 0.95, 0.15);
      for (const s of pair) box(dark, s * 0.38, 0.7, 0, 0.08, 0.25, 0.42);
      break;
    case 43:
      box(steel, 0, 0, 0, 1.34, 0.08, 0.94);
      box(navy, 0, 0.08, -0.43, 1.34, 0.87, 0.09);
      box(aqua, 0, 0.15, -0.38, 1.2, 0.73, 0.018);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) box(dark, i * 0.13 - 0.52, 0.08, j * 0.108 - 0.28, 0.11, 0.02, 0.092);
      box(grey, 0, 0.08, 0.31, 0.39, 0.014, 0.21);
      break;
    case 44:
      arch(2.98, 2.2, steel, 0.14);
      box(navy, 0, 0.69, 0, 3.04, 1.64, 0.18);
      box(white, 0, 0.79, 0.1, 2.84, 1.44, 0.04);
      for (let i = 0; i < 5; i++) box(colors[i], i * 0.31 - 0.76, 0.97, 0.14, 0.24, 0.18 + i * 0.17, 0.03);
      for (const s of pair) box(dark, s * 1.41, 0, 0, 0.2, 0.1, 0.85);
      break;
    case 45:
      post(black, 0, 0, 0, 0.47, 0.08);
      post(grey, 0, 0.08, 0, 0.085, 0.81);
      screen(0, 0.8, 0, 1.73, 1.06);
      box(black, 0, 2.04, 0, 0.42, 0.17, 0.13);
      disk(blue, 0, 2.12, 0.09, 0.058, 0.06);
      break;
    case 46:
      box(black, 0, 0, 0, 0.99, 1.27, 0.68);
      box(glass, 0, 0.16, 0.35, 0.58, 0.82, 0.04);
      box(steel, 0, 1.25, 0, 1.05, 0.21, 0.73);
      box(white, 0, 1.46, 0, 0.71, 0.45, 0.026);
      break;
    case 47:
      box(white, 0, 0, 0, 0.68, 1.29, 0.62);
      box(dark, 0, 0.61, 0.31, 0.59, 0.56, 0.05);
      for (const s of pair) post(s === 1 ? blue : red, s * 0.13, 0.96, 0.41, 0.057, 0.16);
      post(aqua, 0, 1.29, 0, 0.16, 0.13);
      post(blue, 0, 1.42, 0, 0.3, 0.57);
      break;
    case 48:
      box(navy, 0, 0, 0, 2.42, 0.48, 1);
      box(blue, 0, 0.48, -0.41, 2.38, 0.71, 0.25);
      for (const s of pair) {
        box(teal, 0.52 * s, 0.48, 0.12, 1, 0.18, 0.78);
        box(blue, 1.12 * s, 0.48, 0, 0.19, 0.44, 1);
      }
      break;
    case 49:
      booth(teal, 1.31, 2.58);
      box(glass, 0, 0.06, 0.62, 1.06, 2.39, 0.06);
      box(steel, 0.36, 0.83, 0.68, 0.054, 0.78, 0.08);
      break;
    case 50:
      box(navy, 0, 0, 0, 2.22, 0.32, 1.03);
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 12; i++) {
          box(black, -0.97 + i * 0.17, 0.04 + j * 0.14, 0.53, 0.13, 0.11, 0.05);
          box(aqua, -0.97 + i * 0.17, 0.11 + j * 0.14, 0.56, 0.055, 0.022, 0.015);
        }
      break;
    case 51:
      box(white, 0, 0, 0, 1.56, 0.24, 0.98);
      for (let i = -1; i <= 1; i++) post(black, i * 0.61, 0.24, -0.39, 0.039, 1.09);
      for (let i = 0; i < 6; i++) disk(green, i * 0.16 - 0.41, 0.12, 0.51, 0.03, 0.03);
      break;
    case 52:
      cabinet(1.22, 2.19, 1, navy, 1, 2);
      screen(0, 1.29, 0.56, 0.7, 0.38);
      for (let i = 0; i < 6; i++) box(steel, 0, 0.14 + i * 0.089, 0.58, 0.91, 0.04, 0.055);
      break;
    case 53:
      cabinet(2.26, 1.07, 0.91, dark, 8, 2);
      for (let i = 0; i < 8; i++) box(green, i * 0.28 - 0.99, 0.73, 0.56, 0.06, 0.21, 0.04);
      break;
    case 54:
      for (let i = -1; i <= 1; i++) {
        box(navy, i, 0, 0, 0.94, 2.45, 1.03);
        for (let j = 0; j < 11; j++) {
          box(dark, i, 0.12 + j * 0.2, 0.54, 0.82, 0.17, 0.072);
          box(aqua, i - 0.27, 0.17 + j * 0.2, 0.58, 0.13, 0.043, 0.018);
        }
      }
      break;
    case 55:
      cabinet(1.44, 2.11, 0.87, steel, 1, 7);
      for (let i = -2; i <= 2; i++) {
        box(colors[i + 2], i * 0.19, 0.22, 0.55, 0.058, 1.52 - i * 0.08, 0.05);
        box(black, i * 0.19, 0.17, 0.55, 0.1, 0.09, 0.1);
      }
      break;
    case 56:
      post(dark, 0, 0, 0, 0.66, 0.14);
      post(steel, 0, 0.14, 0, 0.11, 1.11);
      b.cylinder(white, 1.05, 0.24, 0.43, 22, { y: 1.55, rx: 0.78 });
      b.cylinder(grey, 0.045, 0.045, 1.54, 10, { y: 1.92, z: 0.41, rx: 0.78 });
      sphere(blue, 0, 2.51, 0.96, 0.13);
      break;
    case 57:
      box(grey, 0, 0, 0, 1.75, 0.24, 1.36);
      post(steel, 0, 0.24, 0, 0.12, 3.36);
      for (const s of pair) {
        box(white, s * 0.39, 2.14, 0, 0.26, 1.46, 0.42);
        box(dark, 0, 2.58, 0, 0.92, 0.1, 0.17);
        box(blue, s * 0.55, 0.24, 0, 0.56, 1, 0.81);
      }
      break;
    case 58:
      box(white, 0, 0, 0, 1.56, 2.32, 0.99);
      for (let i = 0; i < 10; i++) box(dark, 0, 0.1 + i * 0.083, 0.52, 1.39, 0.043, 0.048);
      disk(black, 0, 1.61, 0.53, 0.55, 0.06);
      for (let i = 0; i < 4; i++) slope(steel, 0, 1.61, 0.58, 0.94, 0.06, 0.06, i * 0.785);
      disk(grey, 0, 1.61, 0.62, 0.14, 0.07);
      break;
    case 59:
      desk(3, 0.8, 1, navy);
      for (let i = -1; i <= 1; i++) {
        screen(i, 0.8, -0.25, 0.95, 0.63);
        screen(i, 1.62, -0.25, 0.94, 0.54);
      }
      chair(0, 0.95, dark, 0.7, 1);
      break;

    case 60:
      counter(2.56, white, 1.18);
      cross(0, 0.61, 0.425, 0.32);
      screen(0.63, 1.18, 0);
      box(teal, -0.63, 1.18, 0, 0.91, 0.08, 0.68);
      break;
    case 61:
      desk(2.41, 0.84, 0.89, teal);
      screen(-0.66, 0.84, 0);
      box(white, 0.72, 0, 0, 0.74, 0.76, 0.83);
      cross(0.72, 0.41, 0.42);
      post(grey, 1.02, 0.84, -0.23, 0.032, 0.95);
      post(red, 1.02, 1.79, -0.23, 0.074, 0.14);
      break;
    case 62:
      desk(2.26, 0.66, 0.91, steel);
      box(teal, 0.31, 0.66, 0, 1.64, 0.17, 0.89);
      slope(teal, -0.81, 0.87, 0, 0.61, 0.16, 0.89, -0.42);
      break;
    case 63:
      for (let i = -1; i <= 1; i++) {
        box(aqua, i * 0.79, 0.28, Math.abs(i) * 0.21, 0.85, 1.59, 0.082, -i * 0.5);
        post(grey, i * 0.79, 0.06, Math.abs(i) * 0.21, 0.036, 1.92);
        disk(dark, i * 0.79, 0.07, Math.abs(i) * 0.21, 0.07, 0.07);
      }
      break;
    case 64:
      for (let i = 0; i < 3; i++) box(grey, 0, 0, 0, 0.89, 0.074, 0.075, i * 1.047);
      post(steel, 0, 0.07, 0, 0.034, 2.4);
      box(grey, 0, 2.42, 0, 0.68, 0.054, 0.06);
      for (const s of pair) {
        post(aqua, s * 0.24, 1.89, 0, 0.13, 0.48);
        post(grey, s * 0.24, 1.21, 0, 0.012, 0.68);
      }
      break;
    case 65:
      cart(teal, 0.86);
      for (let i = 0; i < 3; i++) {
        box(white, 0, 0.29 + i * 0.26, 0, 1.25, 0.23, 0.78);
        box(grey, 0, 0.41 + i * 0.26, 0.41, 0.32, 0.045, 0.045);
      }
      for (let i = -2; i <= 2; i++) {
        post(blue, i * 0.2, 1.16, 0, 0.071, 0.2);
        post(white, i * 0.2, 1.36, 0, 0.054, 0.06);
      }
      break;
    case 66:
      post(dark, 0, 0, 0, 0.52, 0.1);
      post(steel, 0, 0.1, 0, 0.16, 0.54);
      box(teal, 0, 0.63, 0, 0.9, 0.16, 0.84);
      b.box(teal, 0.92, 1.12, 0.15, { y: 1.23, z: -0.6, rx: -0.42 });
      for (const s of pair) box(white, s * 0.58, 0.81, 0, 0.22, 0.11, 0.95);
      b.box(teal, 0.81, 0.62, 0.13, { y: 0.49, z: 0.58, rx: -0.61 });
      break;
    case 67:
      cart(white, 0.49);
      box(aqua, 0, 0.79, 0, 1.29, 0.1, 0.79);
      for (const s of pair) {
        for (let i = -5; i <= 5; i++) post(steel, i * 0.13, 0.87, s * 0.39, 0.018, 0.49);
        box(white, 0, 1.33, s * 0.39, 1.44, 0.05, 0.06);
        box(white, s * 0.68, 0.87, 0, 0.07, 0.52, 0.81);
      }
      break;
    case 68:
      rack(1.38, 1.95, 4, steel, 'empty');
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          post(j % 2 ? teal : grey, i * 0.26 - 0.39, 0.08 + j * 0.4525, 0, 0.091, 0.26);
          post(navy, i * 0.26 - 0.39, 0.34 + j * 0.4525, 0, 0.092, 0.03);
        }
      cross(0, 1.92, 0.36, 0.19);
      break;
    case 69:
      box(white, 0, 0, 0, 0.83, 0.11, 1.12);
      box(dark, 0, 0.11, 0, 0.76, 0.049, 0.79);
      post(grey, 0, 0.11, -0.48, 0.046, 1.81);
      box(blue, 0, 1.19, -0.45, 0.64, 0.24, 0.14);
      box(aqua, 0, 1.24, -0.36, 0.51, 0.14, 0.02);
      box(steel, 0, 1.9, -0.26, 0.07, 0.04, 0.48);
      break;
    case 70:
      cart(white, 0.79);
      screen(0, 1.11, -0.18, 0.92, 0.72);
      disk(navy, 0, 1.66, -0.11, 0.24, 0.05);
      for (let i = -3; i <= 3; i++) post(blue, i * 0.145, 1.09, 0.24, 0.044, 0.04);
      for (const s of pair) post(grey, 0.64 * s, 1.08, -0.13, 0.061, 0.46);
      break;
    case 71:
      desk(2.52, 0.62, 0.94, white);
      box(grey, -1.23, 0, -0.55, 0.27, 2.51, 0.35);
      box(blue, -0.47, 2.26, -0.53, 1.65, 0.23, 0.3);
      box(grey, 0.22, 2.06, -0.18, 0.21, 0.23, 1.13);
      post(white, 0.22, 1.58, 0.18, 0.28, 0.5);
      post(dark, 0.22, 1.46, 0.18, 0.17, 0.12);
      break;
    case 72:
      box(white, 0, 0, -0.39, 2.21, 1.31, 1.29);
      for (let j = 0; j < 24; j++) {
        const a = (j * Math.PI) / 12;
        b.box(white, 0.32, 0.49, 1.4, { x: 0.92 * Math.sin(a), y: 1.24 + 0.92 * Math.cos(a), z: -0.39, rz: -a });
        b.box(teal, 0.23, 0.12, 0.08, { x: 0.71 * Math.sin(a), y: 1.24 + 0.71 * Math.cos(a), z: 0.35, rz: -a });
      }
      box(blue, 0, 0, 0.82, 0.59, 0.78, 1.08);
      box(white, 0, 0.78, 0.62, 0.94, 0.18, 1.76);
      break;
    case 73:
      box(white, 0, 0, 0, 1.28, 0.44, 0.8);
      box(navy, -0.25, 0.44, -0.16, 0.65, 0.31, 0.16);
      box(aqua, -0.25, 0.48, -0.07, 0.58, 0.21, 0.03);
      for (let i = 0; i < 5; i++) {
        box(colors[i], i * 0.18 - 0.36, 0.44, 0.19, 0.12, 0.021, 0.12);
        disk(colors[i], i * 0.18 - 0.36, 0.19, 0.43, 0.06, 0.07);
      }
      box('archLight', 0.39, 0.46, 0.39, 0.33, 0.023, 0.82);
      break;
    case 74:
      screen(0, 0, 0, 1.4, 0.95);
      box(black, -0.09, 0.26, 0.061, 1.09, 0.8, 0.015);
      for (let i = 0; i < 15; i++)
        for (let j = 0; j < 2; j++) box(j ? aqua : green, i * 0.064 - 0.54, 0.44 + j * 0.32, 0.081, 0.044, i % 5 === 1 ? 0.26 : 0.055, 0.01);
      break;
    case 75:
      post(grey, 0, 0, 0, 0.61, 0.13);
      post(steel, 0, 0.13, 0, 0.18, 0.77);
      for (let i = -1; i <= 1; i++) slope(navy, i * 0.89, 1 - i * i * 0.11, 0, 0.86, 0.14, 0.83, -i * 0.25);
      for (const s of pair) box(teal, 0, 0.89, s * 0.72, 0.46, 0.13, 0.53);
      break;
    case 76:
      post(dark, -0.83, 0, 0, 0.4, 0.1);
      post(steel, -0.83, 0.1, 0, 0.063, 2.53);
      box(grey, 0, 2.55, 0, 1.71, 0.1, 0.11);
      post(white, 0.72, 2.26, 0, 0.57, 0.29);
      for (let i = 0; i < 6; i++) sphere('headlight', 0.72 + 0.35 * Math.cos(i * 1.047), 2.25, 0.35 * Math.sin(i * 1.047), 0.111);
      break;
    case 77:
      cart(white, 0.72);
      screen(0, 0.99, -0.11, 0.8, 0.61);
      post(aqua, 0.47, 0.44, 0, 0.128, 0.86);
      for (let i = 0; i < 9; i++) disk(grey, -0.51 - 0.22 * Math.sin(i * 0.39), 1.31 - i * 0.1, 0.33, 0.079, 0.13);
      break;
    case 78:
      box(white, 0, 0, 0, 1, 1.76, 0.71);
      screen(0, 1.76, 0, 0.91, 0.56);
      for (let i = 0; i < 3; i++) {
        disk(blue, 0, 0.54 + i * 0.38, 0.41, 0.16, 0.12);
        disk(steel, 0, 0.54 + i * 0.38, 0.48, 0.08, 0.05);
      }
      post(red, 0.6, 0.34, 0, 0.075, 1.24);
      post(teal, -0.61, 0.34, 0, 0.074, 1.24);
      break;
    case 79:
      box(wood, 0, 0, 0, 2.86, 0.11, 1.62);
      for (const s of pair) {
        for (const t of pair) post(steel, t * 1.16, 0.11, s * 0.63, 0.049, 1.24);
        box(teal, 0, 1.35, s * 0.63, 2.71, 0.092, 0.087);
      }
      break;
    case 80:
      shopCase(2.28, teal);
      for (let i = -3; i <= 3; i++) box(colors[(i + 3) % 6], i * 0.29, 0.7, 0, 0.22, 0.29, 0.26);
      cross(0, 0.38, 0.45, 0.2);
      screen(0.69, 1.34, 0);
      break;
    case 81:
      cabinet(2.62, 1.59, 0.99, wood, 6, 5);
      box('cardboard', 0, 1.59, 0, 2.72, 0.085, 1.11);
      break;
    case 82:
      post(grey, 0, 0, 0, 0.36, 0.1);
      post(steel, 0, 0.1, 0, 0.052, 1.11);
      box(dark, 0, 1.15, 0, 1.49, 0.067, 0.068);
      for (const s of pair) {
        post(grey, s * 0.61, 0.55, 0, 0.017, 0.61);
        b.cylinder(yellow, 0.31, 0.14, 0.17, 14, { x: 0.61 * s, y: 0.49 });
      }
      break;
    case 83:
      box(white, 0, 0, 0, 1.42, 0.84, 1.2);
      post(steel, 0, 0.84, 0, 0.52, 0.22);
      post(grey, 0, 1.64, 0, 0.54, 0.24);
      for (let j = 0; j < 10; j++) post(dark, 0.42 * Math.sin(j * 0.628), 1.06, 0.42 * Math.cos(j * 0.628), 0.044, 0.6);
      b.cylinder(steel, 0.46, 0.1, 0.61, 12, { y: 2.18 });
      break;
    case 84:
      counter(2.69, white, 0.84, 1.28);
      box(blue, 0.24, 0.84, 0, 0.84, 0.73, 1.09);
      disk(steel, -0.85, 1.45, 0, 0.45, 0.38);
      disk(dark, -0.85, 1.45, 0.21, 0.16, 0.07);
      box(grey, 0, 0.89, 0, 2.88, 0.059, 0.57);
      screen(1, 0.84, -0.51);
      break;
    case 85:
      counter(1.49, blue, 0.59);
      post(steel, 0, 0.59, 0, 0.7, 0.16);
      post(teal, 0, 0.75, 0, 0.18, 0.5);
      b.cylinder(white, 0.48, 0.17, 0.41, 14, { y: 1.45 });
      for (let i = 0; i < 12; i++) post(white, 0.54 * Math.sin(i * 0.524), 0.75, 0.54 * Math.cos(i * 0.524), 0.063, 0.055);
      break;
    case 86:
      box(steel, 0, 0, 0, 1.58, 0.065, 0.96);
      for (let i = -2; i <= 2; i++) for (const s of pair) b.sphere(white, 0.115, 10, 6, { x: i * 0.29, y: 0.062, z: s * 0.21 });
      break;
    case 87:
      desk(2.8, 0.74, 0.79, steel);
      for (const s of pair) box(teal, 0, 0.74, s * 0.36, 2.8, 0.18, 0.05);
      for (let i = -4; i <= 4; i++) {
        post('bark', i * 0.29, 0.74, 0, 0.11, 0.39);
        post(white, i * 0.29, 1.13, 0, 0.076, 0.11);
      }
      break;
    case 88:
      rack(1.24, 2.03, 4, white, 'boxes');
      box(teal, 0, 2.03, 0, 1.25, 0.34, 0.74);
      cross(0, 2.2, 0.39, 0.132);
      break;
    case 89:
      for (const s of pair) {
        box('archLight', s * 0.51, 0, 0, 0.98, 0.79, 0.87);
        cross(s * 0.51, 0.43, 0.45);
      }
      box(white, 0, 0.79, 0, 1.43, 0.57, 0.84);
      cross(0, 1.07, 0.45);
      break;
    case 90:
      counter(2.83, wood, 1.21, 1.13);
      screen(-0.69, 1.21, 0);
      post(yellow, 0.73, 1.21, 0.14, 0.18, 0.059);
      sphere(yellow, 0.73, 1.29, 0.14, 0.12);
      box(navy, 0, 0.24, 0.55, 2.42, 0.48, 0.035);
      break;
    case 91:
      cart(wood, 1.62);
      box('medicalRed', 0, 0.28, 0, 1.21, 0.36, 0.68);
      box(blue, 0, 0.64, 0, 1, 0.41, 0.61);
      post(yellow, 0, 1.92, 0, 0.093, 0.13);
      break;
    case 92:
      panel(2.1, 1.44, wood);
      for (let i = -2; i <= 2; i++)
        for (let j = 0; j < 3; j++) {
          disk(yellow, i * 0.37, 0.39 + j * 0.32, 0.11, 0.067, 0.05);
          box(steel, i * 0.37, 0.23 + j * 0.32, 0.13, 0.04, 0.14, 0.04);
        }
      break;
    case 93:
      cart(blue, 1.07);
      for (let i = 0; i < 4; i++) box(white, -0.26, 0.28 + i * 0.19, 0, 0.79, 0.17, 0.76);
      post(orange, 0.47, 0.28, 0, 0.21, 0.79);
      post(steel, -0.69, 0.32, 0, 0.04, 1.57);
      break;
    case 94:
      for (const s of pair) for (const t of pair) slope(grey, 0, 0.49, t * 0.21, 1.61, 0.066, 0.059, 0.65 * s);
      box(aqua, 0, 0.956, 0, 2.12, 0.11, 0.65);
      box(blue, 0.61, 1.066, 0, 0.41, 0.17, 0.26);
      break;
    case 95:
      box(white, 0, 0, 0, 1.31, 1.56, 1.21);
      disk(grey, 0, 0.74, 0.62, 0.56, 0.11);
      disk(glass, 0, 0.74, 0.7, 0.44, 0.09);
      box(dark, 0, 1.37, 0.64, 1, 0.12, 0.03);
      break;
    case 96:
      basket(0, 1.21, 1.04, 0.91, aqua);
      for (let i = 0; i < 4; i++) box(i % 2 ? white : blue, 0, 0.12 + i * 0.22, 0, 1.04, 0.2, 0.91);
      break;
    case 97:
      chair(0, 0.34, navy, 0.76);
      post(white, 0, 0, -0.52, 0.24, 1.07);
      b.cylinder(white, 0.49, 0.25, 0.28, 14, { y: 1.19, z: -0.53 });
      post(glass, 0, 1.33, -0.53, 0.39, 0.017);
      break;
    case 98:
      desk(1.71, 0.78, 0.82, white);
      chair(0, -0.8, red);
      chair(0, 0.84, grey, 0.6, 1);
      arch(0.61, 1.21, aqua, 0.44);
      for (let i = 0; i < 4; i++) post(colors[i], i * 0.16 - 0.71, 0.78, 0.22, 0.051, 0.23);
      break;
    case 99:
      booth(blue, 2.02, 2.41);
      box(navy, -0.61, 0, 0, 0.67, 2.36, 1.2);
      disk(steel, -0.61, 1.69, 0.63, 0.094, 0.06);
      box(red, 0.65, 0.31, 0.57, 0.66, 2, 0.08);
      chair(0.33, 0, white);
      break;

    case 100:
      desk(1.47, 0.73, 0.68, wood);
      chair(0, 0.66, blue, 0.59, 1);
      box(blue, -0.29, 0.73, 0, 0.47, 0.045, 0.4);
      break;
    case 101:
      box(wood, 0, 0, 0, 0.93, 1.18, 0.66);
      b.box(wood, 1.28, 0.13, 0.92, { y: 1.28, rx: 0.24 });
      post(dark, 0.4, 1.31, -0.27, 0.022, 0.34);
      sphere(black, 0.4, 1.65, -0.27, 0.06);
      break;
    case 102:
      arch(2.94, 2.1, wood, 0.14);
      box(green, 0, 0.62, 0, 2.78, 1.41, 0.11);
      box(wood, 0, 0.58, 0.08, 3, 0.08, 0.23);
      for (let i = 0; i < 4; i++) box(white, -0.69, 1.1 + i * 0.21, 0.07, 0.87 - i * 0.1, 0.024, 0.016);
      break;
    case 103:
      desk(3.35, 0.76, 0.87, wood);
      for (let i = -1; i <= 1; i++) {
        screen(i, 0.76, -0.15, 0.84, 0.59);
        chair(i, 0.79, blue, 0.56, 1);
        box(black, i, 0.76, 0.24, 0.63, 0.03, 0.19);
      }
      break;
    case 104:
      rack(2.83, 2.34, 6, navy, 'books');
      box(wood, 0, 2.34, 0, 2.89, 0.12, 0.87);
      break;
    case 105:
      cabinet(1.77, 1.23, 0.93, wood, 5, 5);
      for (let i = -2; i <= 2; i++) box(white, i * 0.35, 1.26, -0.19, 0.25, 0.17, 0.08);
      break;
    case 106:
      desk(2.26, 0.78, 1.26);
      for (const s of pair) {
        chair(s * 0.51, 0.98, wood, 0.55, 1);
        post(steel, s * 0.51, 0.78, -0.32, 0.031, 0.45);
        b.cylinder(green, 0.13, 0.28, 0.18, 12, { x: s * 0.51, y: 1.26, z: -0.32 });
      }
      break;
    case 107:
      counter(2.22, wood, 0.96);
      screen(0.46, 0.96, 0);
      for (let i = 0; i < 4; i++) box(colors[i], -0.59, 0.96 + 0.083 * i, 0, 0.61, 0.079, 0.45, i * 0.15);
      break;
    case 108:
      box(white, 0, 0, 0, 1.39, 0.51, 1.08);
      disk(black, 0.34, 0.25, 0.57, 0.21, 0.17);
      disk(blue, 0.34, 0.25, 0.67, 0.155, 0.06);
      for (let i = 0; i < 5; i++) box(dark, -0.34, 0.1 + i * 0.074, 0.55, 0.49, 0.032, 0.024);
      break;
    case 109:
      cabinet(2.4, 2.23, 0.77, blue, 4, 2);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++) for (let k = 0; k < 3; k++) box(white, i * 0.6 - 0.9, 0.84 + 1.11 * j + 0.064 * k, 0.43, 0.33, 0.024, 0.02);
      break;
    case 110:
      booth(red, 1.6, 2.31);
      counter(1.58, navy, 1.14);
      box(wood, 0, 1.09, 0.46, 1.91, 0.083, 0.46);
      box(red, 0, 2.26, 0.57, 1.84, 0.49, 0.28);
      for (let i = -3; i <= 3; i++) disk(yellow, i * 0.23, 2.47, 0.72, 0.066, 0.03);
      break;
    case 111:
      post(black, 0, 0, 0, 0.4, 0.11);
      post(dark, 0, 0.11, 0, 0.1, 0.79);
      box(navy, 0, 0.9, 0, 1.16, 0.65, 0.51);
      for (const s of pair) {
        disk(dark, s * 0.38, 1.86, 0, 0.36, 0.19);
        disk(steel, s * 0.38, 1.86, 0.13, 0.11, 0.08);
      }
      post(dark, 0, 1.55, 0, 0.062, 0.36);
      b.cylinder(black, 0.23, 0.16, 0.46, 14, { x: 0.79, y: 1.28, rz: -Math.PI / 2 });
      break;
    case 112:
      box(navy, 0, 0, 0, 1.11, 1.96, 0.79);
      box(orange, 0, 1.96, 0, 1.19, 0.32, 1);
      box(glass, 0, 1.05, 0.41, 0.94, 0.82, 0.04);
      box(blue, 0, 0.93, 0.56, 1.13, 0.14, 0.56);
      post(black, -0.31, 1.07, 0.62, 0.034, 0.17);
      sphere(red, -0.31, 1.26, 0.62, 0.089);
      for (let i = 0; i < 3; i++) post(colors[i], 0.13 + i * 0.143, 1.07, 0.62, 0.052, 0.04);
      break;
    case 113:
      desk(2.93, 0.89, 1.57, 'bark');
      box(green, 0, 0.89, 0, 2.74, 0.036, 1.41);
      for (const s of pair) for (let i = -1; i <= 1; i++) post(black, i * 1.36, 0.91, s * 0.68, 0.079, 0.029);
      for (let i = 0; i < 6; i++) sphere(colors[i], 0.36 + 0.19 * (i % 3), 1, -0.28 + i * 0.1, 0.08);
      sphere(white, -0.83, 1, 0, 0.08);
      break;
    case 114:
      box(wood, 0, 0, 0, 3.54, 0.12, 1.31);
      for (const s of pair) box(navy, 0, 0, s * 0.69, 3.6, 0.18, 0.12);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j <= i; j++) {
          const x = 0.57 + i * 0.28,
            z = (j - i / 2) * 0.28;
          post(white, x, 0.12, z, 0.086, 0.37);
          post(red, x, 0.49, z, 0.056, 0.09);
          sphere(white, x, 0.61, z, 0.064);
        }
      sphere(blue, -1.13, 0.33, 0, 0.21);
      break;
    case 115:
      box(black, 0, 0, 0, 1.56, 0.12, 0.77);
      disk(blue, 0.29, 0.51, 0, 0.41, 0.31);
      disk(grey, 0.29, 0.51, 0.17, 0.26, 0.04);
      slope(grey, 0, 0.65, 0, 0.122, 1.17, 0.105, 0.69);
      post(dark, 0.53, 0.49, 0, 0.061, 0.96);
      box(black, -0.37, 1.08, 0, 0.52, 0.11, 0.39);
      box(black, 0.51, 1.42, 0, 0.15, 0.082, 0.86);
      break;
    case 116:
      arch(2.19, 2.49, dark, 0.31);
      for (const s of pair) {
        box(dark, s, 0, 0, 0.2, 0.11, 1.38);
        b.cylinder(black, 0.31, 0.31, 0.26, 16, { x: s * 1.22, y: 1.46, z: 0.28, rz: Math.PI / 2 });
      }
      box(steel, 0, 1.43, 0.28, 2.97, 0.065, 0.065);
      desk(1.54, 0.53, 0.59, red);
      break;
    case 117:
      for (let i = 0; i < 4; i++) {
        box(grey, 0, 0, 0.91 - i * 0.61, 3, 0.25 + i * 0.36, 0.62);
        for (let j = -2; j <= 2; j++) {
          box(blue, j * 0.57, 0.25 + i * 0.36, 0.91 - i * 0.61, 0.48, 0.12, 0.44);
          box(blue, j * 0.57, 0.36 + i * 0.36, 0.72 - i * 0.61, 0.48, 0.38, 0.07);
        }
      }
      break;
    case 118:
      box(white, 0, 0, 0, 3.6, 0.41, 2.47);
      box(aqua, 0, 0.41, 0, 3.31, 0.04, 2.15);
      for (const s of pair) {
        box(blue, 0, 0.45, s * 0.36, 3.31, 0.038, 0.045);
        post(steel, -1.41, 0.45, s * 0.26, 0.03, 0.49);
        post(steel, -1.75, 0.45, s * 0.26, 0.03, 0.49);
        box(steel, -1.58, 0.91, s * 0.26, 0.4, 0.06, 0.05);
      }
      break;
    case 119:
      arch(2.85, 2.13, dark, 0.23);
      for (let i = 0; i < 10; i++) {
        const x = i * 0.257 - 1.15;
        post(steel, x, 1.62, 0, 0.028, 0.37);
        box(colors[i % 6], x, 0.43, 0, 0.21, 1.21, 0.48);
        box(colors[i % 6], x, 1.19, 0, 0.21, 0.32, 0.82);
      }
      box(wood, 0, 0.92, 0.79, 3, 0.081, 0.52);
      for (const s of pair) post(dark, 1.23 * s, 0, 0.79, 0.05, 0.92);
      break;
    case 120:
      for (const a of [0, Math.PI / 2]) {
        box(dark, 0, 0, 0, 3.68, 0.065, 1.44, a);
        for (const s of pair)
          for (let i = 0; i < 2; i++) {
            const v = s * (0.93 + 0.49 * i);
            box(white, Math.cos(a) * v, 0.066, -Math.sin(a) * v, 0.29, 0.015, 0.046, a);
          }
      }
      break;
    case 121:
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 30;
        box(dark, 1.35 * Math.cos(a) - 0.74, 0, 1.35 * Math.sin(a) - 0.74, 1.42, 0.082, 0.28, -a);
        if (i % 3 === 0) box(white, 1.35 * Math.cos(a) - 0.74, 0.082, 1.35 * Math.sin(a) - 0.74, 0.059, 0.02, 0.23, -a);
      }
      break;
    case 122:
      box(dark, 0, 0, 0, 3.55, 0.064, 2.1);
      for (let i = -4; i <= 4; i++) box(white, 0, 0.064, i * 0.22, 1.62, 0.015, 0.124);
      for (const s of pair) box(grey, 0, 0.064, s * 1.07, 3.55, 0.1, 0.13);
      break;
    case 123:
      post(dark, 0, 0, 0, 0.27, 0.11);
      post(grey, 0, 0.11, 0, 0.065, 1.66);
      box(black, 0, 1.53, 0, 0.62, 1.47, 0.41);
      for (let i = 0; i < 3; i++) {
        disk(i === 2 ? red : i === 1 ? yellow : green, 0, 1.79 + i * 0.45, 0.22, 0.186, 0.08);
        box(black, 0, 1.98 + i * 0.45, 0.3, 0.44, 0.058, 0.33);
      }
      break;
    case 124:
      box(grey, 0, 0, 0, 3, 0.28, 0.71);
      box(white, 0, 0.28, 0, 3, 0.67, 0.35);
      for (let i = -2; i <= 2; i++) slope(red, i * 0.57, 0.64, 0, 0.24, 0.65, 0.38, -0.37);
      break;
    case 125:
      for (let i = -1; i <= 1; i++) {
        box(black, i * 0.89, 0, 0, 0.68, 0.09, 0.68);
        b.cone(orange, 0.287, 0.91, 12, { x: i * 0.89, y: 0.545 });
        b.cylinder(white, 0.116, 0.16, 0.14, 12, { x: i * 0.89, y: 0.59 });
      }
      break;
    case 126:
      post(dark, 0, 0, 0, 0.21, 0.4);
      post(grey, 0, 0.4, 0, 0.064, 2.83);
      slope(grey, 0.55, 3.35, 0, 1.19, 0.075, 0.09, 0.24);
      box(navy, 1.18, 3.37, 0, 0.68, 0.17, 0.33);
      box('headlight', 1.18, 3.31, 0, 0.57, 0.09, 0.27);
      break;
    case 127:
      kiosk(1.56, yellow, 0.66);
      post(black, 0.29, 1.56, 0, 0.038, 0.56);
      box(dark, 0.29, 2.12, 0, 0.42, 0.18, 0.27);
      disk(glass, 0.29, 2.21, 0.15, 0.07, 0.061);
      break;
    case 128:
      box(dark, 0, 0, 0, 3.53, 0.1, 2.66);
      for (const s of pair) {
        box(grey, s * 1.42, 0.1, 0, 0.58, 0.22, 2.63);
        post(blue, s * 1.42, 0.32, -0.86, 0.1, 1.82);
      }
      booth(white, 1.13, 1.85);
      box(blue, 0, 2.1, 0, 3.63, 0.18, 2.18);
      box(glass, 0, 0.83, 0.56, 0.99, 0.97, 0.06);
      break;
    case 129:
      post(dark, 0, 0, 0, 1.39, 0.08);
      post(grey, 0, 0.08, 0, 0.79, 0.07);
      post(green, 0, 0.15, 0, 0.69, 0.08);
      for (let i = 0; i < 16; i++) box(white, 1.09 * Math.sin(i * 0.393), 0.08, 1.09 * Math.cos(i * 0.393), 0.22, 0.02, 0.047, i * 0.393);
      break;
    case 130:
      van(2.97, yellow, 1.32);
      box(yellow, 0, 1.43, 0, 0.53, 0.21, 0.31);
      for (let i = 0; i < 8; i++) box(black, i * 0.23 - 0.81, 0.67, 0.622, 0.14, 0.12, 0.016);
      break;
    case 131:
      van(3.24, white, 1.68);
      for (let i = 0; i < 4; i++) box(white, -1.04 + i * 0.58, 0.97, 0, 0.08, 0.72, 1.19);
      box(blue, 0, 0.74, 0, 3.21, 0.16, 1.23);
      box(orange, 1.55, 1.52, 0, 0.06, 0.14, 0.84);
      break;
    case 132:
      van(3.52, teal, 1.66);
      for (const s of pair) slope(dark, -0.38, 2.17, s * 0.24, 2.59, 0.05, 0.057, -0.36);
      for (let i = -2; i <= 2; i++) box(teal, 0.58 * i, 0.97, 0, 0.08, 0.72, 1.2);
      break;
    case 133:
      van(3.57, red, 1.59);
      for (const s of pair) {
        box(white, s * 0.98, 0.48, 0, 0.48, 1.16, 1.24);
        box(glass, s * 0.98, 0.96, 0, 0.34, 0.58, 1.26);
        slope(dark, 0.35 * s, 2.02, 0, 0.91, 0.06, 0.075, s * 0.82);
      }
      box(steel, 0, 2.34, 0, 1.56, 0.06, 0.13);
      break;
    case 134:
      van(3.54, blue, 1.78);
      for (let i = -1; i <= 1; i++) {
        box(grey, i * 1.25, 0.36, 0, 0.57, 1.42, 1.24);
        box(glass, i * 1.25, 1.02, 0, 0.42, 0.58, 1.28);
        box(dark, i * 1.25, 0.4, 0, 0.04, 1.32, 1.3);
      }
      box(white, 0, 1.89, 0, 3.51, 0.13, 1.16);
      break;
    case 135:
      van(3.59, white, 1.63);
      for (let i = -3; i <= 3; i++) box(white, i * 0.41, 0.98, 0, 0.064, 0.67, 1.2);
      box(green, 0, 0.69, 0, 3.56, 0.17, 1.25);
      box(navy, 0, 1.74, 0, 1.19, 0.17, 1.06);
      for (const s of pair) box(red, 1.73, 0.69, s * 0.46, 0.11, 0.89, 0.16);
      break;
    case 136:
      kiosk(1.95, blue, 1.13);
      box(steel, 0, 0.43, 0.28, 0.83, 0.16, 0.24);
      box(white, 0, 0.49, 0.36, 0.46, 0.046, 0.29);
      box(yellow, 0, 1.94, 0, 1.15, 0.22, 0.56);
      break;
    case 137:
      for (const x of [-1.4, 0, 1.4]) {
        post(dark, x, 0, 0, 0.09, 2.24);
        for (const s of pair) b.box(steel, 0.07, 0.085, 1.27, { x, y: 2.22, z: s * 0.51, rx: -s * 0.39 });
      }
      for (const s of pair) b.box(blue, 3.54, 0.11, 1.45, { y: 2.33, z: 0.63 * s, rx: -s * 0.25 });
      break;
    case 138:
      for (let i = -2; i <= 2; i++) {
        for (const s of pair) post(grey, i * 0.53, 0, s * 0.42, 0.041, 1.05);
        box(grey, i * 0.53, 1, 0, 0.091, 0.092, 0.92);
      }
      for (const s of pair) box(dark, 0, 0, s * 0.42, 2.59, 0.09, 0.13);
      break;
    case 139:
      for (let i = 0; i < 12; i++) box(i % 2 ? grey : steel, i * 0.26 - 1.43, 0, 0, 0.26, 0.16 + i * 0.136, 1.07);
      for (const s of pair) {
        slope(teal, 0, 1.23, s * 0.62, 3.54, 0.76, 0.093, 0.48);
        slope(black, 0, 1.64, s * 0.62, 3.57, 0.087, 0.12, 0.48);
      }
      break;

    case 140:
      counter(2.46, blue, 1.12);
      screen(-0.63, 1.12, 0);
      box(black, 0.63, 1.12, 0, 0.76, 0.19, 0.53);
      post(dark, 0.93, 1.12, -0.33, 0.034, 1.31);
      box(navy, 0.72, 2.27, -0.32, 0.96, 0.46, 0.088);
      box(aqua, 0.72, 2.38, -0.27, 0.64, 0.21, 0.03);
      break;
    case 141:
      box(grey, 0, 0, 0, 2.59, 0.48, 1.29);
      box(black, 0, 0.48, 0, 2.43, 0.054, 1.07);
      box(blue, 0.31, 0.54, 0, 1.04, 0.69, 0.74);
      box(dark, 0.29, 1.23, 0, 0.35, 0.08, 0.19);
      post(grey, -0.94, 0.48, -0.56, 0.053, 1.33);
      screen(-0.94, 1.53, -0.42);
      break;
    case 142:
      arch(1.56, 2.43, navy, 0.75);
      for (const s of pair) {
        box(grey, 0.68 * s, 0, 0.39, 0.17, 2.3, 0.059);
        for (let i = 0; i < 7; i++) box(i > 4 ? red : aqua, 0.68 * s, 0.32 + i * 0.26, 0.43, 0.075, 0.16, 0.03);
      }
      break;
    case 143:
      booth(white, 1.76, 2.43);
      counter(1.7, blue);
      box(aqua, 0, 1.27, 0.47, 1.61, 1.08, 0.044);
      box(wood, 0, 1, 0.62, 1.98, 0.079, 0.53);
      disk(blue, 0, 1.87, 0.52, 0.21, 0.04);
      break;
    case 144:
      counter(1.53, navy, 0.98);
      screen(-0.27, 0.98, -0.19);
      post(steel, 0.63, 0.98, -0.29, 0.039, 1.02);
      box(blue, 0.61, 1.73, -0.29, 0.53, 0.58, 0.13);
      box(yellow, 0.61, 1.85, -0.21, 0.17, 0.32, 0.034);
      box(black, 0.38, 1, 0.19, 0.35, 0.17, 0.31);
      break;
    case 145:
      box(white, 0, 1.41, 0, 3.42, 1.09, 1.09);
      box(navy, 0, 1.72, 0, 3.44, 0.52, 1.105);
      for (let i = -4; i <= 4; i++) box(grey, i * 0.33, 1.41, 0, 0.052, 1.09, 1.15);
      for (const s of pair) {
        post(dark, s, 0, 0, 0.131, 1.41);
        box(blue, s * 1.52, 1.36, 0, 0.46, 1.21, 1.21);
      }
      break;
    case 146:
      post(dark, 0, 0, 0, 1.36, 0.41);
      post(steel, 0, 0.41, 0, 1.39, 0.06);
      post(black, 0, 0.47, 0, 1.32, 0.076);
      post(grey, 0, 0.54, 0, 0.69, 0.19);
      for (let i = 0; i < 5; i++) box(colors[i], Math.sin(i * 1.257), 0.55, Math.cos(i * 1.257), 0.59, 0.24, 0.43, i * 1.257);
      break;
    case 147:
      for (let i = 0; i < 4; i++) {
        const x = i * 0.51 - 0.76;
        for (const s of pair) {
          disk(black, x, 0.11, s * 0.38, 0.11, 0.08);
          post(grey, x, 0.17, s * 0.38, 0.03, 1.06);
        }
        box(blue, x, 1.22, 0, 0.071, 0.078, 0.86);
        box(grey, x + 0.38, 0.21, 0, 0.96, 0.08, 0.76);
        box(grey, x + 0.14, 0.77, 0, 0.34, 0.08, 0.76);
      }
      break;
    case 148:
      for (const s of pair) post(steel, s * 1.24, 0, 0, 0.07, 2.5);
      box(navy, 0, 0.61, 0, 3.16, 1.99, 0.23);
      for (let j = 0; j < 7; j++)
        for (let i = -2; i <= 2; i++) box(i === 2 ? yellow : aqua, i * 0.58, 0.79 + j * 0.24, 0.13, i === 0 ? 0.52 : 0.32, 0.075, 0.034);
      break;
    case 149:
      for (let i = -2; i <= 2; i++) {
        chair(i * 0.68, -0.46, navy, 0.61);
        chair(i * 0.68, 0.46, grey, 0.61, 1);
      }
      break;
    case 150:
      wheels([-0.94, 0.94], 1.21, 0.33);
      box(yellow, 0, 0.4, 0, 2.69, 0.51, 1.29);
      box(glass, 0.33, 0.91, 0, 1.19, 0.67, 1.19);
      box(white, 0.33, 1.58, 0, 1.26, 0.072, 1.25);
      box(black, -1.47, 0.38, 0, 0.37, 0.11, 0.32);
      post(orange, -0.12, 1.65, 0, 0.074, 0.21);
      break;
    case 151:
      wheels([-1.15, 0.84], 1.1, 0.26);
      box(white, 0, 0.36, 0, 3, 0.32, 1.23);
      for (let i = 0; i < 9; i++) {
        box(steel, 0.94 - i * 0.279, 0.67 + i * 0.17, 0, 0.29, 0.125, 1.06);
        for (const s of pair) box(blue, 0.94 - i * 0.279, 0.67 + i * 0.17, s * 0.55, 0.08, 0.65, 0.062);
      }
      for (const s of pair) slope(white, -0.16, 1.99, s * 0.55, 3, 0.1, 0.114, -0.55);
      break;
    case 152:
      wheels([-1, 0.88], 1.06, 0.28);
      box(yellow, 0, 0.33, 0, 2.61, 0.39, 1.13);
      slope(black, 0, 1.07, 0, 3.5, 0.17, 0.83, 0.31);
      for (const s of pair) slope(orange, 0, 1.12, 0.43 * s, 3.5, 0.23, 0.09, 0.31);
      post(dark, 0.81, 0.72, 0, 0.06, 0.54);
      break;
    case 153:
      airtruck(white);
      for (const s of pair) for (const t of pair) slope(dark, -0.51, 1.13, 0.46 * t, 2.18, 0.091, 0.087, s * 0.52);
      box(white, -0.53, 1.65, 0, 2.28, 1.16, 1.36);
      box(teal, -0.53, 1.98, 0, 2.31, 0.27, 1.39);
      box(grey, 1, 1.79, 0, 0.88, 0.17, 1.28);
      break;
    case 154:
      airtruck(yellow);
      b.cylinder(steel, 0.63, 0.63, 2.21, 20, { x: -0.55, y: 1.26, rz: Math.PI / 2 });
      for (const x of [-1.24, 0.14]) b.cylinder(yellow, 0.65, 0.65, 0.16, 20, { x, y: 1.26, rz: Math.PI / 2 });
      disk(black, -1.32, 0.88, 0.65, 0.25, 0.13);
      break;
    case 155:
      airtruck(green);
      box(white, -0.55, 0.62, 0, 2.09, 0.92, 1.27);
      slope(green, -0.58, 2, 0, 1.76, 0.17, 0.29, 0.85);
      slope(green, 0.41, 2.88, 0, 1.41, 0.138, 0.28, 0.32);
      box(yellow, 1.12, 2.87, 0, 0.61, 0.45, 0.66);
      slope(black, 1.54, 3.27, 0, 0.49, 0.063, 0.071, 0.4);
      break;
    case 156:
      airtruck(red);
      box(red, -0.56, 0.61, 0, 2.24, 1.05, 1.32);
      for (let i = -1; i <= 1; i++) box(steel, -0.54 + i * 0.67, 0.81, 0, 0.56, 0.63, 1.36);
      post(navy, -0.41, 1.66, 0, 0.17, 0.39);
      box(black, 0.22, 1.98, 0, 1.39, 0.13, 0.14);
      post(blue, 1.19, 1.78, 0, 0.13, 0.12);
      break;
    case 157:
      for (const s of pair) {
        box(dark, 0.46, 0.0, s * 0.44, 1.76, 0.082, 0.084);
        post(grey, 0.39, 0.08, s * 0.44, 0.054, 0.51);
      }
      sphere(blue, 0.43, 0.91, 0, 0.68);
      sphere(glass, 0.94, 0.96, 0, 0.48);
      slope(blue, -0.81, 1.02, 0, 1.84, 0.21, 0.22, -0.2);
      disk(dark, -1.61, 1.21, 0.15, 0.32, 0.067);
      post(dark, 0.43, 1.45, 0, 0.061, 0.39);
      for (const a of [0.31, 1.88]) box(black, 0.43, 1.83, 0, 2.72, 0.049, 0.12, a);
      break;
    case 158:
      post(grey, 0, 0, 0, 1.4, 0.09);
      post(yellow, 0, 0.09, 0, 1.23, 0.022);
      post(green, 0, 0.112, 0, 1.13, 0.02);
      for (const s of pair) box(white, 0.43 * s, 0.134, 0, 0.19, 0.044, 1.41);
      box(white, 0, 0.136, 0, 0.86, 0.04, 0.18);
      break;
    case 159:
      booth(grey, 3.43, 1.88);
      box(blue, 0, 1.91, 0, 3.61, 0.26, 2.17);
      for (const s of pair) {
        box(steel, s * 1.24, 0, 0.61, 0.86, 1.91, 0.094);
        for (let i = 0; i < 5; i++) box(dark, s * 1.24, 0.21 + i * 0.33, 0.68, 0.78, 0.033, 0.03);
      }
      box(dark, 0, 0, 0, 3.44, 0.05, 2.04);
      break;
    case 160:
      hull(2.49, 1.26, 0.56, blue);
      bridge(0.34, 0.63, 0.95, 0.87);
      post(red, -0.47, 0.63, 0, 0.14, 0.95);
      for (let i = -1; i <= 1; i++) disk(black, i * 0.71, 0.46, 0.68, 0.17, 0.13);
      break;
    case 161:
      hull(3.54, 1.62, 0.49, dark);
      for (const s of pair) box(orange, 0, 0.56, 0.74 * s, 3.18, 0.37, 0.096);
      for (let i = -4; i <= 4; i++) box(wood, i * 0.34, 0.57, 0, 0.32, 0.12, 1.33);
      break;
    case 162:
      hull(3.5, 1.92, 0.47, teal);
      for (const s of pair) for (const t of pair) post(white, 1.11 * s, 0.53, 0.89 * t, 0.063, 0.98);
      box(white, 0, 1.51, 0, 2.92, 0.12, 1.92);
      bridge(0.29, 1.63, 1.49, 0.51);
      for (let i = -1; i <= 1; i++) {
        box(colors[i + 2], i * 0.94, 0.55, 0, 0.86, 0.33, 0.52);
        box(glass, i * 0.94, 0.88, 0, 0.48, 0.21, 0.49);
      }
      break;
    case 163:
      hull(3.6, 1.26, 0.61, red);
      bridge(-1.22, 0.69, 0.64, 1.07);
      for (let i = -1; i <= 1; i++) {
        box(yellow, 0.35, 0.71, 0.24 * i, 2.31, 0.081, 0.09);
        post(grey, 0.36 + i * 0.76, 0.69, 0, 0.24, 0.14);
      }
      break;
    case 164:
      hull(3.62, 1.31, 0.72, navy);
      bridge(-1.26, 0.8, 0.58, 0.86);
      for (let i = -1; i <= 1; i++) {
        box(orange, 0.39 + i * 0.8, 0.79, 0, 0.71, 0.2, 1.06);
        post(yellow, 0.04 + i * 0.79, 0.79, -0.56, 0.051, 0.64);
        slope(yellow, 0.25 + i * 0.79, 1.51, -0.56, 0.54, 0.055, 0.052, 0.39);
      }
      break;
    case 165:
      hull(3.61, 1.26, 0.49, navy);
      for (let i = 0; i < 4; i++) {
        box(white, -0.07, 0.57 + 0.31 * i, 0, 3.19 - 0.26 * i, 0.33, 1.16 - i * 0.07);
        for (let j = -4; j <= 4; j++) box(blue, 0.23 * j, 0.65 + i * 0.31, 0, 0.15, 0.115, 1.18 - i * 0.07);
      }
      post(red, -0.52, 1.81, 0, 0.17, 0.38);
      break;
    case 166:
      hull(2.56, 0.93, 0.32, white);
      box(wood, -0.34, 0.4, 0, 1.19, 0.19, 0.81);
      box(glass, 0.26, 0.4, 0, 0.44, 0.47, 0.86);
      box(blue, -1.28, 0.19, 0, 0.28, 0.54, 0.41);
      break;
    case 167:
      box(steel, 0, 0, 0, 3.61, 0.21, 2.54);
      for (const s of pair) {
        box(navy, 0, 0.21, 1.14 * s, 3.61, 1.08, 0.34);
        for (let i = -3; i <= 3; i++) post(yellow, i * 0.52, 1.29, 1.14 * s, 0.048, 0.29);
        box(yellow, 0, 1.55, 1.14 * s, 3.35, 0.04, 0.05);
      }
      for (let i = -4; i <= 4; i++) box(wood, i * 0.36, 0.21, 0, 0.21, 0.14, 1.19);
      break;
    case 168:
      for (let i = 0; i < 5; i++) b.cylinder(i % 2 ? red : white, 0.61 - i * 0.068, 0.68 - i * 0.068, 0.51, 16, { y: 0.255 + 0.51 * i });
      post(navy, 0, 2.55, 0, 0.56, 0.13);
      post(yellow, 0, 2.68, 0, 0.31, 0.45);
      b.cone(red, 0.56, 0.43, 16, { y: 3.34 });
      break;
    case 169:
      box(aqua, 0, 0, 0, 3.6, 0.19, 2.35);
      for (const s of pair) {
        box(grey, 0, 0.0, 1.15 * s, 3.65, 0.91, 0.39);
        for (const t of pair) box(blue, 1.29 * s, 0.18, 0.49 * t, 0.16, 0.94, 1.07, s * t * 0.41);
      }
      break;

    case 170:
      airtruck(red);
      box(red, -0.61, 0.62, 0, 2.1, 1.08, 1.26);
      for (let i = -1; i <= 1; i++) disk(dark, -0.58 + i * 0.59, 1.12, 0.65, 0.26, 0.12);
      ladder(-0.49, 1.78, 0, 2.4, 0);
      post(blue, 1.12, 1.78, 0, 0.097, 0.14);
      break;
    case 171:
      airtruck(red);
      box(white, -0.57, 0.62, 0, 2.1, 0.48, 1.31);
      post(dark, -1.06, 1.1, 0, 0.41, 0.42);
      ladder(0.09, 2.29, 0, 3.18, 0.62);
      box(red, 1.45, 3.03, 0, 0.59, 0.37, 0.71);
      break;
    case 172:
      van(2.94, white, 1.37);
      box(blue, 0, 0.65, 0, 2.91, 0.16, 1.24);
      for (const s of pair) {
        post(s > 0 ? blue : red, 0, 1.48, s * 0.22, 0.12, 0.17);
        box(white, 0.13, 0.98, s * 0.57, 0.09, 0.41, 0.079);
      }
      break;
    case 173:
      airtruck(orange);
      box(blue, -0.6, 0.62, 0, 2.05, 0.86, 1.15);
      box(orange, 1.61, 0.06, 0, 0.26, 0.62, 1.87, 0.17);
      post(yellow, 1.11, 1.78, 0, 0.085, 0.181);
      break;
    case 174:
      van(2.55, orange, 1.47);
      box(orange, -0.51, 0.92, 0, 1.51, 0.68, 1.21);
      for (const s of pair) {
        post(black, 1.18, 0, s * 0.71, 0.34, 0.11);
        post(steel, 1.18, 0.11, s * 0.71, 0.21, 0.21);
      }
      break;
    case 175:
      airtruck(blue);
      b.cylinder(aqua, 0.59, 0.59, 2.12, 16, { x: -0.59, y: 1.21, rz: Math.PI / 2 });
      post(blue, -0.63, 1.79, 0, 0.21, 0.14);
      box(steel, 1.61, 0.31, 0, 0.14, 0.13, 2.29);
      for (const s of pair) post(black, 1.61, 0.19, 1.06 * s, 0.067, 0.12);
      break;
    case 176:
      wheels([-0.32], 1.22, 0.31);
      box(dark, 0, 0.39, 0, 2.27, 0.12, 1.22);
      box(yellow, 0, 0.51, 0, 2.17, 1.16, 1.11);
      for (let i = 0; i < 8; i++) box(dark, i * 0.086 - 0.84, 0.66, 0.57, 0.047, 0.79, 0.05);
      screen(0.49, 0.74, 0.57, 0.49, 0.36);
      box(dark, 1.39, 0.33, 0, 0.7, 0.1, 0.09);
      break;
    case 177:
      post(black, 0, 0, 0, 0.33, 0.13);
      post(red, 0, 0.13, 0, 0.21, 0.84);
      post(white, 0, 0.94, 0, 0.26, 0.08);
      sphere(red, 0, 1.02, 0, 0.24);
      for (const s of pair) {
        disk(red, 0, 0.61, s * 0.23, 0.14, 0.21);
        disk(grey, 0, 0.61, s * 0.34, 0.12, 0.05);
      }
      break;
    case 178:
      booth(dark, 3.32, 1.75);
      for (let i = -1; i <= 1; i++) {
        box(i ? green : blue, i, 0, 0, 0.88, 1.05, 0.91);
        box(black, i, 1.05, 0, 0.93, 0.1, 0.96);
        box(white, i, 0.52, 0.47, 0.42, 0.18, 0.037);
      }
      break;
    case 179:
      booth(white, 2.69, 1.99);
      box(blue, 0, 0, 0.53, 2.62, 0.76, 0.22);
      box(glass, 0, 0.76, 0.53, 2.61, 1.23, 0.11);
      for (const s of pair) box(grey, s * 0.47, 0.76, 0.61, 0.082, 1.23, 0.07);
      post(steel, -0.81, 2.11, 0, 0.048, 1.11);
      for (let j = 0; j < 3; j++) box(dark, -0.81, 2.71 + j * 0.21, 0, 0.56, 0.054, 0.04);
      break;
    case 180:
      booth(grey, 1.81, 2.13);
      counter(1.77, white, 0.92);
      box(glass, 0, 0.95, 0.56, 1.59, 1.11, 0.07);
      box(blue, 0, 2.17, 0, 2.18, 0.18, 1.59);
      post(orange, -0.61, 2.35, 0, 0.095, 0.15);
      break;
    case 181:
      for (const s of pair) {
        box(dark, s * 1.65, 0, 0, 0.21, 2.24, 0.21);
        for (let i = 0; i < 9; i++) box(blue, s * (0.13 + 0.165 * i), 0.24, 0, 0.083, 1.67, 0.09);
        for (const y of [0.28, 1.77]) box(navy, s * 0.82, y, 0, 1.57, 0.095, 0.12);
      }
      break;
    case 182:
      arch(3.43, 2.47, dark, 0.31);
      for (let i = 0; i < 7; i++) box(steel, 0, 0.39 + i * 0.26, 0, 3.14, 0.239, 0.16);
      for (let i = -1; i <= 1; i++) box(glass, 0.88 * i, 1.46, 0.096, 0.61, 0.18, 0.036);
      box(yellow, 0, 0.31, 0, 3.12, 0.09, 0.17);
      break;
    case 183:
      arch(1.43, 2.42, navy, 0.28);
      box(grey, 0, 0, 0, 1.13, 2.26, 0.1);
      box(glass, 0, 0.89, 0.06, 0.65, 1.16, 0.031);
      box(black, 0.65, 1.13, 0.17, 0.22, 0.33, 0.09);
      box(aqua, 0.65, 1.31, 0.22, 0.16, 0.09, 0.022);
      post(steel, 0.39, 0.69, 0.14, 0.032, 0.47);
      break;
    case 184:
      arch(2.35, 2.74, dark, 0.44);
      for (const s of pair) box(steel, s * 0.49, 0, 0, 0.956, 2.44, 0.14);
      box(glass, 0, 2.51, 0.24, 0.64, 0.19, 0.04);
      box(yellow, 0, 2.54, 0.27, 0.11, 0.13, 0.024);
      for (const y of [1.1, 1.31]) disk(blue, 1.08, y, 0.24, 0.065, 0.044);
      break;
    case 185:
      for (let i = 0; i < 9; i++) {
        box(grey, i * 0.36 - 1.44, 0, 0, 0.36, 0.19 + i * 0.19, 1.44);
        post(steel, i * 0.36 - 1.44, 0.19 + i * 0.19, 0.68, 0.027, 0.75);
      }
      slope(dark, 0, 1.69, 0.68, 3.35, 0.07, 0.07, 0.485);
      break;
    case 186:
      slope(grey, 0, 0.33, 0, 3.18, 0.13, 1.51, 0.166);
      for (const s of pair) {
        for (let i = -1; i <= 1; i++) post(steel, i * 1.47, 0.33 + i * 0.243, s * 0.73, 0.029, 0.79);
        slope(steel, 0, 1.12, s * 0.73, 3.22, 0.055, 0.064, 0.166);
      }
      box(dark, 1.49, 0, 0, 0.13, 0.54, 1.53);
      break;
    case 187:
      desk(2.4, 0.8, 0.94, dark);
      for (const s of pair) screen(s * 0.56, 0.8, -0.17, 1.07, 0.62);
      chair(0, 0.82, black, 0.77, 1);
      post(black, 1, 0.8, 0.18, 0.071, 0.38);
      post(red, 1, 1.18, 0.18, 0.097, 0.18);
      break;
    case 188:
      post(grey, 0, 0, 0, 0.27, 0.09);
      post(dark, 0, 0.09, 0, 0.073, 0.73);
      slope(white, 0.16, 0.98, 0, 1.18, 0.43, 0.48, -0.24);
      b.cylinder(glass, 0.18, 0.18, 0.15, 16, { x: 0.77, y: 0.85, rz: Math.PI / 2 });
      box(blue, -0.32, 1.24, 0, 0.33, 0.054, 0.5);
      break;
    case 189:
      kiosk(2.26, navy, 0.69);
      box(blue, 0, 2.26, 0, 0.87, 0.61, 0.54);
      box(white, -0.11, 2.37, 0.28, 0.074, 0.38, 0.034);
      for (const y of [2.55, 2.69]) box(white, 0, y, 0.28, 0.24, 0.064, 0.033);
      box(white, 0.1, 2.56, 0.28, 0.05, 0.18, 0.034);
      break;
    case 190:
      pad(teal);
      post(white, -0.6, 0.16, 0, 0.44, 0.74);
      post(navy, -0.6, 0.9, 0, 0.41, 0.039);
      sphere(yellow, -0.6, 1.1, 0, 0.21);
      arrow(0.33, 0, 0, white);
      break;
    case 191:
      pad(red);
      b.cylinder(steel, 0.49, 0.18, 0.68, 14, { x: 0.58, y: 0.5 });
      post(black, 0.58, 0.84, 0, 0.43, 0.02);
      arrow(-0.55, 0, 0, white);
      break;
    case 192:
      pad(white);
      for (let i = -1; i <= 1; i++) {
        box(blue, -0.46, 0.16, i * 0.58, 0.95, 0.42, 0.45);
        arrow(0.42, i * 0.58, 0, teal);
      }
      break;
    case 193:
      pad(blue);
      for (let i = 0; i < 4; i++) {
        post(yellow, i * 0.52 - 0.79, 0.16, 0.31, 0.16, 0.25);
        post(red, i * 0.52 - 0.79, 0.16, -0.31, 0.16, 0.49);
      }
      break;
    case 194:
      pad(white);
      for (const s of pair) arrow(-0.56, s * 0.39, s * 0.62, blue);
      arrow(0.47, 0, 0, teal);
      break;
    case 195:
      pad(navy);
      for (const s of pair) arrow(0.41, s * 0.42, -s * 0.69, yellow);
      box(white, -0.69, 0.16, 0, 0.59, 0.52, 0.62);
      break;
    case 196:
      pad(white);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) box(i === 0 ? teal : blue, i * 0.54, 0.16, j * 0.52, 0.49, 0.51, 0.47);
      break;
    case 197:
      pad(grey);
      for (const s of pair) {
        arrow(0, s * 0.52, s === 1 ? 0 : Math.PI, white);
        box(orange, s * 0.85, 0.18, 0, 0.23, 0.09, 1.19);
      }
      break;
    case 198:
      pad(navy);
      disk(steel, 0, 1.08, 0, 0.87, 0.24);
      disk(white, 0, 1.08, 0.14, 0.78, 0.08);
      for (let j = 0; j < 12; j++) disk(black, 0.66 * Math.sin(j * 0.524), 1.08 + 0.66 * Math.cos(j * 0.524), 0.19, 0.042, 0.03);
      box(blue, 0, 1.04, 0.22, 0.065, 0.61, 0.04);
      slope(red, 0.19, 0.98, 0.25, 0.46, 0.072, 0.062, -0.44);
      break;
    case 199:
      pad(teal);
      panel(2.06, 1.55, navy);
      for (let j = -1; j <= 1; j++) {
        for (const s of pair) box(yellow, j * 0.54 + 0.18 * s, 0.41, 0.11, 0.061, 0.74, 0.04);
        for (const y of [0.39, 1.15]) box(yellow, j * 0.54, y, 0.11, 0.37, 0.069, 0.04);
      }
      break;
    default:
      throw new Error('Нет модели для индекса ' + index);
  }
  return b.build('service' + index);
}
