import * as THREE from 'three';

type Vec3Tuple = readonly [number, number, number];

interface InfraPalette {
  lightGray: THREE.MeshStandardMaterial;
  midGray: THREE.MeshStandardMaterial;
  darkGray: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  navy: THREE.MeshStandardMaterial;
  navyDark: THREE.MeshStandardMaterial;
  teal: THREE.MeshStandardMaterial;
  tealLight: THREE.MeshStandardMaterial;
  yellow: THREE.MeshStandardMaterial;
  orange: THREE.MeshStandardMaterial;
  redAccent: THREE.MeshStandardMaterial;
  white: THREE.MeshStandardMaterial;
  cardboard: THREE.MeshStandardMaterial;
  cardboardDark: THREE.MeshStandardMaterial;
  tape: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  glowTeal: THREE.MeshStandardMaterial;
  glowGreen: THREE.MeshStandardMaterial;
  glowAmber: THREE.MeshStandardMaterial;
  glowWhite: THREE.MeshStandardMaterial;
}

const UP = new THREE.Vector3(0, 1, 0);

function mat(color: number, roughness = 0.6, metalness = 0.15, extra?: Partial<THREE.MeshStandardMaterialParameters>): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...extra,
  });
}

function createPalette(): InfraPalette {
  return {
    lightGray: mat(0xdbe1e8, 0.58, 0.12),
    midGray: mat(0x9aa5b4, 0.55, 0.22),
    darkGray: mat(0x475364, 0.62, 0.28),
    asphalt: mat(0x3a414c, 0.88, 0.05),
    concrete: mat(0xc4cbd3, 0.84, 0.04),
    steel: mat(0x7c8a9b, 0.36, 0.68),
    navy: mat(0x1f3a5f, 0.48, 0.24),
    navyDark: mat(0x14253d, 0.52, 0.28),
    teal: mat(0x1794a3, 0.45, 0.22),
    tealLight: mat(0x3bc0cc, 0.42, 0.15),
    yellow: mat(0xf4b928, 0.44, 0.18),
    orange: mat(0xef6c29, 0.46, 0.16),
    redAccent: mat(0xcf3e32, 0.48, 0.18),
    white: mat(0xf3f6fa, 0.52, 0.08),
    cardboard: mat(0xc79a6b, 0.86, 0.02),
    cardboardDark: mat(0x9b7249, 0.88, 0.02),
    tape: mat(0xe3c898, 0.38, 0.04),
    wood: mat(0xba8b5c, 0.78, 0.04),
    rubber: mat(0x232830, 0.9, 0.05),
    glass: mat(0x1e384b, 0.14, 0.3, {
      transparent: true,
      opacity: 0.82,
    }),
    water: mat(0x2098ad, 0.18, 0.12, {
      transparent: true,
      opacity: 0.86,
    }),
    glowTeal: mat(0x35e0ec, 0.25, 0.1, {
      emissive: new THREE.Color(0x1db8c7),
      emissiveIntensity: 0.85,
    }),
    glowGreen: mat(0x38d97c, 0.25, 0.1, {
      emissive: new THREE.Color(0x22b862),
      emissiveIntensity: 0.9,
    }),
    glowAmber: mat(0xffa928, 0.25, 0.1, {
      emissive: new THREE.Color(0xf27d16),
      emissiveIntensity: 0.95,
    }),
    glowWhite: mat(0xfffbe8, 0.2, 0.05, {
      emissive: new THREE.Color(0xfff2c2),
      emissiveIntensity: 0.85,
    }),
  };
}

function configureShadows(mesh: THREE.Mesh, cast = true, receive = true): THREE.Mesh {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  castShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  if (rx !== 0 || ry !== 0 || rz !== 0) {
    mesh.rotation.set(rx, ry, rz);
  }
  configureShadows(mesh, castShadow, true);
  parent.add(mesh);
  return mesh;
}

function addBoxOn(parent: THREE.Object3D, w: number, h: number, d: number, material: THREE.Material, x = 0, bottomY = 0, z = 0, castShadow = true): THREE.Mesh {
  return addBox(parent, w, h, d, material, x, bottomY + h * 0.5, z, 0, 0, 0, castShadow);
}

function addCyl(
  parent: THREE.Object3D,
  rt: number,
  rb: number,
  h: number,
  segments: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segments), material);
  mesh.position.set(x, y, z);
  if (rx !== 0 || ry !== 0 || rz !== 0) {
    mesh.rotation.set(rx, ry, rz);
  }
  configureShadows(mesh, true, true);
  parent.add(mesh);
  return mesh;
}

function addCylOn(
  parent: THREE.Object3D,
  rt: number,
  rb: number,
  h: number,
  segments: number,
  material: THREE.Material,
  x = 0,
  bottomY = 0,
  z = 0,
): THREE.Mesh {
  return addCyl(parent, rt, rb, h, segments, material, x, bottomY + h * 0.5, z);
}

function addStrut(parent: THREE.Object3D, a: Vec3Tuple, b: Vec3Tuple, thickness: number, material: THREE.Material, radialSegments = 4): THREE.Mesh {
  const va = new THREE.Vector3(a[0], a[1], a[2]);
  const vb = new THREE.Vector3(b[0], b[1], b[2]);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const geometry =
    radialSegments === 4 ? new THREE.BoxGeometry(thickness, len, thickness) : new THREE.CylinderGeometry(thickness * 0.5, thickness * 0.5, len, radialSegments);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(va).addScaledVector(dir, 0.5);
  if (len > 1e-6) {
    mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  }
  configureShadows(mesh, true, true);
  parent.add(mesh);
  return mesh;
}

function addWheel(
  parent: THREE.Object3D,
  radius: number,
  width: number,
  tireMat: THREE.Material,
  rimMat: THREE.Material,
  hubMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  treads = 0,
): THREE.Group {
  const wheel = new THREE.Group();
  wheel.position.set(x, y, z);

  addCyl(wheel, radius, radius, width, 18, tireMat, 0, 0, 0, Math.PI * 0.5);
  addCyl(wheel, radius * 0.58, radius * 0.58, width + 0.014, 12, rimMat, 0, 0, 0, Math.PI * 0.5);
  addCyl(wheel, radius * 0.24, radius * 0.24, width + 0.028, 8, hubMat, 0, 0, 0, Math.PI * 0.5);

  if (treads > 0) {
    for (let i = 0; i < treads; i++) {
      const angle = (i / treads) * Math.PI * 2;
      const tx = Math.cos(angle) * (radius - 0.006);
      const ty = Math.sin(angle) * (radius - 0.006);
      addBox(wheel, 0.055, 0.03, width * 0.94, tireMat, tx, ty, 0, 0, 0, angle + Math.PI * 0.5);
    }
  }

  parent.add(wheel);
  return wheel;
}

function addLatticeBay(
  parent: THREE.Object3D,
  y0: number,
  y1: number,
  halfX0: number,
  halfZ0: number,
  halfX1: number,
  halfZ1: number,
  thickness: number,
  material: THREE.Material,
  crossBoth = false,
): void {
  const b0: Vec3Tuple[] = [
    [-halfX0, y0, -halfZ0],
    [halfX0, y0, -halfZ0],
    [halfX0, y0, halfZ0],
    [-halfX0, y0, halfZ0],
  ];
  const t0: Vec3Tuple[] = [
    [-halfX1, y1, -halfZ1],
    [halfX1, y1, -halfZ1],
    [halfX1, y1, halfZ1],
    [-halfX1, y1, halfZ1],
  ];

  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    addStrut(parent, b0[i], t0[i], thickness * 1.2, material);
    addStrut(parent, t0[i], t0[next], thickness * 0.85, material);
    addStrut(parent, b0[i], t0[next], thickness * 0.72, material);
    if (crossBoth) {
      addStrut(parent, b0[next], t0[i], thickness * 0.72, material);
    }
  }
}

/* 1. box — картонная коробка со скотчем */
function buildBox(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();
  const w = 1.12;
  const h = 0.86;
  const d = 0.92;

  // Основной короб
  addBoxOn(g, w, h, d, p.cardboard, 0, 0, 0);
  // Нижний кант
  addBoxOn(g, w + 0.012, 0.03, d + 0.012, p.cardboardDark, 0, 0, 0);

  // Верхние створки (клапаны) с небольшим зазором посередине
  addBoxOn(g, w - 0.02, 0.022, d * 0.485, p.cardboard, 0, h, -d * 0.252);
  addBoxOn(g, w - 0.02, 0.022, d * 0.485, p.cardboard, 0, h, d * 0.252);
  // Тёмная щель между створками
  addBoxOn(g, w - 0.03, 0.018, 0.016, p.cardboardDark, 0, h, 0);

  // Центральная полоса скотча вдоль X с загибом на бока ±X
  const tapeTopY = h + 0.024;
  addBoxOn(g, w + 0.018, 0.008, 0.14, p.tape, 0, tapeTopY, 0);
  addBox(g, 0.01, 0.24, 0.14, p.tape, -w * 0.5 - 0.005, h - 0.095, 0);
  addBox(g, 0.01, 0.24, 0.14, p.tape, w * 0.5 + 0.005, h - 0.095, 0);

  // Поперечные фиксирующие полосы скотча по краям крышки
  addBoxOn(g, 0.09, 0.006, d + 0.016, p.tape, -w * 0.45, tapeTopY, 0);
  addBoxOn(g, 0.09, 0.006, d + 0.016, p.tape, w * 0.45, tapeTopY, 0);

  // Белая транспортная этикетка со штрихкодом на фасаде +Z
  addBox(g, 0.34, 0.24, 0.01, p.white, 0.22, h * 0.62, d * 0.5 + 0.005);
  addBox(g, 0.3, 0.045, 0.012, p.orange, 0.22, h * 0.71, d * 0.5 + 0.007);
  for (let i = 0; i < 6; i++) {
    const bw = i % 2 === 0 ? 0.024 : 0.012;
    addBox(g, bw, 0.095, 0.012, p.navyDark, 0.1 + i * 0.045, h * 0.58, d * 0.5 + 0.007);
  }

  // Маркировка "хрупкое / верх" слева на фасаде +Z
  addBox(g, 0.14, 0.022, 0.01, p.navy, -0.32, h * 0.26, d * 0.5 + 0.005);
  addBox(g, 0.04, 0.1, 0.01, p.navy, -0.36, h * 0.34, d * 0.5 + 0.005);
  addBox(g, 0.04, 0.1, 0.01, p.navy, -0.28, h * 0.34, d * 0.5 + 0.005);

  return g;
}

/* 2. bus — автобус (движение вдоль +X, двери на +Z) */
function buildBus(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();
  const wheelR = 0.24;

  // 4 колеса
  const wheelXs = [-1.05, 1.05];
  const wheelZs = [-0.57, 0.57];
  for (const wx of wheelXs) {
    for (const wz of wheelZs) {
      addWheel(g, wheelR, 0.16, p.rubber, p.lightGray, p.navy, wx, wheelR, wz);
    }
  }

  // Шасси и бамперы
  addBoxOn(g, 3.28, 0.12, 1.06, p.darkGray, 0, 0.18, 0);
  addBoxOn(g, 0.14, 0.18, 1.32, p.navyDark, 1.69, 0.2, 0);
  addBoxOn(g, 0.12, 0.18, 1.32, p.navyDark, -1.68, 0.2, 0);

  // Нижняя тёмно-синяя юбка кузова
  addBoxOn(g, 3.38, 0.32, 1.28, p.navy, 0, 0.26, 0);
  // Акцентная бирюзовая и оранжевая полосы по бортам
  addBoxOn(g, 3.4, 0.08, 1.3, p.teal, 0, 0.56, 0);
  addBoxOn(g, 3.4, 0.04, 1.305, p.orange, 0, 0.64, 0);

  // Основная верхняя часть кузова
  addBoxOn(g, 3.36, 0.68, 1.26, p.lightGray, 0, 0.68, 0);
  // Крыша со скруглённым силуэтом (ступенька)
  addBoxOn(g, 3.2, 0.07, 1.16, p.white, -0.02, 1.36, 0);

  // Блоки кондиционера на крыше
  addBoxOn(g, 0.92, 0.13, 0.68, p.midGray, -0.15, 1.42, 0);
  addBoxOn(g, 0.78, 0.04, 0.54, p.darkGray, -0.15, 1.54, 0);
  addBoxOn(g, 0.42, 0.09, 0.52, p.lightGray, 0.75, 1.42, 0);

  // Лобовое стекло на +X (чуть наклонённое)
  addBox(g, 0.06, 0.56, 1.14, p.glass, 1.67, 1.02, 0, 0, 0, 0.08);
  // Оранжевое маршрутное табло над лобовым стеклом
  addBoxOn(g, 0.06, 0.11, 0.84, p.navyDark, 1.67, 1.23, 0);
  addBoxOn(g, 0.07, 0.06, 0.68, p.glowAmber, 1.675, 1.255, 0);

  // Фары спереди (+X) и задние фонари (-X)
  addBoxOn(g, 0.05, 0.09, 0.18, p.glowWhite, 1.69, 0.42, 0.44);
  addBoxOn(g, 0.05, 0.09, 0.18, p.glowWhite, 1.69, 0.42, -0.44);
  addBoxOn(g, 0.04, 0.14, 0.14, p.redAccent, -1.69, 0.44, 0.46);
  addBoxOn(g, 0.04, 0.14, 0.14, p.redAccent, -1.69, 0.44, -0.46);
  addBoxOn(g, 0.05, 0.42, 1.06, p.glass, -1.67, 0.84, 0);

  // Боковые окна (5 секций) на -Z и +Z
  for (let i = 0; i < 5; i++) {
    const wx = -1.24 + i * 0.61;
    addBoxOn(g, 0.51, 0.44, 0.03, p.glass, wx, 0.8, -0.625);
    // На стороне +Z передняя и средняя секции заменены дверями
    if (i !== 2 && i !== 4) {
      addBoxOn(g, 0.51, 0.44, 0.03, p.glass, wx, 0.8, 0.625);
    }
  }

  // Двустворчатые двери на правом борту (+Z)
  for (const dx of [0.0, 1.22]) {
    addBoxOn(g, 0.48, 0.96, 0.04, p.navyDark, dx, 0.28, 0.635);
    addBoxOn(g, 0.19, 0.58, 0.05, p.glass, dx - 0.11, 0.6, 0.64);
    addBoxOn(g, 0.19, 0.58, 0.05, p.glass, dx + 0.11, 0.6, 0.64);
  }

  // Зеркала заднего вида
  addBoxOn(g, 0.14, 0.03, 0.16, p.darkGray, 1.72, 1.12, 0.68);
  addBoxOn(g, 0.05, 0.18, 0.07, p.navyDark, 1.78, 0.98, 0.74);
  addBoxOn(g, 0.14, 0.03, 0.16, p.darkGray, 1.72, 1.12, -0.68);
  addBoxOn(g, 0.05, 0.18, 0.07, p.navyDark, 1.78, 0.98, -0.74);

  return g;
}

/* 3. road — секция дороги 4x2 вдоль X, высота плиты <= 0.03 */
function buildRoad(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();

  // Асфальтовая плита (длина 4.0, ширина 2.0, высота 0.022)
  addBoxOn(g, 4.0, 0.022, 2.0, p.asphalt, 0, 0, 0, false);

  // Боковые невысокие бордюрные кромки (верх 0.029 <= 0.03)
  addBoxOn(g, 4.0, 0.029, 0.07, p.concrete, 0, 0, -0.965, false);
  addBoxOn(g, 4.0, 0.029, 0.07, p.concrete, 0, 0, 0.965, false);

  // Краевые сплошные линии разметки (верх 0.026 <= 0.03)
  addBoxOn(g, 4.0, 0.004, 0.045, p.white, 0, 0.022, -0.84, false);
  addBoxOn(g, 4.0, 0.004, 0.045, p.white, 0, 0.022, 0.84, false);

  // Прерывистая осевая разметка (4 штриха по X)
  const dashXs = [-1.5, -0.5, 0.5, 1.5];
  for (const dx of dashXs) {
    addBoxOn(g, 0.56, 0.004, 0.065, p.yellow, dx, 0.022, 0, false);
  }

  return g;
}

/* 4. ship — контейнеровоз с мостиком (нос на +X) */
function buildShip(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();

  // Форма корпуса в плане (длина 3.9, ширина 1.44, заострённый нос на +X)
  const makeHullLayer = (scaleXZ: number, height: number, bottomY: number, material: THREE.Material): void => {
    const shape = new THREE.Shape();
    const s = scaleXZ;
    shape.moveTo(-1.9 * s, -0.58 * s);
    shape.lineTo(0.95 * s, -0.7 * s);
    shape.quadraticCurveTo(1.58 * s, -0.52 * s, 1.95 * s, 0);
    shape.quadraticCurveTo(1.58 * s, 0.52 * s, 0.95 * s, 0.7 * s);
    shape.lineTo(-1.9 * s, 0.58 * s);
    shape.lineTo(-1.94 * s, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: 10,
    });
    geo.rotateX(-Math.PI * 0.5);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.y = bottomY;
    configureShadows(mesh, true, true);
    g.add(mesh);
  };

  // Подводная часть (ватерлиния) и основной борт
  makeHullLayer(0.94, 0.16, 0, p.orange);
  makeHullLayer(1.0, 0.34, 0.16, p.navy);
  // Светло-серая палуба
  makeHullLayer(0.96, 0.04, 0.5, p.lightGray);

  // Фальшборт на носу
  addBoxOn(g, 0.55, 0.12, 0.7, p.navy, 1.25, 0.54, 0);
  // Носовая мачта и брашпиль
  addCylOn(g, 0.03, 0.04, 0.42, 8, p.white, 1.52, 0.66, 0);
  addBoxOn(g, 0.14, 0.09, 0.24, p.darkGray, 1.32, 0.66, 0);

  // Кормовая надстройка с мостиком (-X)
  addBoxOn(g, 0.62, 0.46, 0.94, p.white, -1.32, 0.54, 0);
  addBoxOn(g, 0.52, 0.34, 0.86, p.lightGray, -1.34, 1.0, 0);
  // Панорамный мостик с крыльями по ±Z
  addBoxOn(g, 0.36, 0.22, 1.36, p.white, -1.26, 1.34, 0);
  addBoxOn(g, 0.38, 0.11, 1.38, p.glass, -1.24, 1.4, 0);
  addBoxOn(g, 0.38, 0.04, 1.4, p.lightGray, -1.26, 1.56, 0);

  // Дымовая труба и радарная мачта
  addBoxOn(g, 0.22, 0.36, 0.26, p.navy, -1.52, 1.34, 0);
  addBoxOn(g, 0.23, 0.08, 0.27, p.orange, -1.52, 1.58, 0);
  addCylOn(g, 0.025, 0.035, 0.34, 8, p.white, -1.26, 1.6, 0);
  addBoxOn(g, 0.04, 0.03, 0.34, p.orange, -1.26, 1.84, 0);

  // Ряды контейнеров на палубе (3 группы по X, 3 ряда по Z, 2 яруса)
  const containerMats = [p.teal, p.orange, p.yellow, p.navy, p.tealLight, p.redAccent];
  const stackXs = [-0.52, 0.16, 0.82];
  const stackZs = [-0.36, 0, 0.36];
  let idx = 0;
  for (const sx of stackXs) {
    for (const sz of stackZs) {
      const tiers = sx > 0.5 && Math.abs(sz) > 0.2 ? 1 : 2;
      for (let t = 0; t < tiers; t++) {
        const cm = containerMats[idx % containerMats.length];
        addBoxOn(g, 0.6, 0.24, 0.3, cm, sx, 0.54 + t * 0.255, sz);
        idx++;
      }
    }
  }

  return g;
}

/* 5. pier — причал с водой и кнехтами (вода на +Z) */
function buildPier(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();

  // Водная секция со стороны +Z (от y=0)
  addBoxOn(g, 3.8, 0.13, 1.48, p.water, 0, 0, 0.56, false);
  // Лёгкая рябь на воде
  addBoxOn(g, 0.9, 0.008, 0.05, p.tealLight, -0.95, 0.13, 0.72, false);
  addBoxOn(g, 1.15, 0.008, 0.05, p.tealLight, 0.55, 0.13, 0.98, false);
  addBoxOn(g, 0.7, 0.008, 0.04, p.tealLight, -0.2, 0.13, 0.45, false);

  // Бетонная набережная со стороны -Z
  addBoxOn(g, 3.8, 0.38, 1.24, p.darkGray, 0, 0, -0.68);
  // Верхняя бетонная плита причала с небольшим свесом над водой
  addBoxOn(g, 3.8, 0.16, 1.48, p.concrete, 0, 0.38, -0.56);
  // Жёлтая предупредительная полоса вдоль кромки причала
  addBoxOn(g, 3.76, 0.012, 0.1, p.yellow, 0, 0.54, 0.08, false);

  // Сваи под передним краем причала
  const pileXs = [-1.6, -0.8, 0, 0.8, 1.6];
  for (const px of pileXs) {
    addCylOn(g, 0.09, 0.09, 0.39, 10, p.midGray, px, 0, 0.06);
  }

  // Резиновые кранцы (фендеры) на вертикальной стенке причала (+Z)
  for (const fx of [-1.25, -0.42, 0.42, 1.25]) {
    addBoxOn(g, 0.24, 0.22, 0.12, p.rubber, fx, 0.24, 0.22);
  }

  // 4 массивных швартовых кнехта
  for (const bx of [-1.45, -0.48, 0.48, 1.45]) {
    addBoxOn(g, 0.24, 0.04, 0.2, p.darkGray, bx, 0.54, -0.08);
    addCylOn(g, 0.065, 0.075, 0.16, 12, p.yellow, bx, 0.58, -0.08);
    addCylOn(g, 0.09, 0.075, 0.045, 12, p.orange, bx, 0.74, -0.08);
  }

  // Колонка берегового питания и ограждение на тыльной стороне
  addBoxOn(g, 0.26, 0.46, 0.22, p.lightGray, -1.42, 0.54, -0.96);
  addBoxOn(g, 0.2, 0.14, 0.02, p.teal, -1.42, 0.78, -0.84);
  addBoxOn(g, 0.08, 0.05, 0.02, p.glowAmber, -1.42, 0.92, -0.84);

  // Швартовый канат, аккуратно уложенный бухтой на причале
  addCylOn(g, 0.16, 0.16, 0.045, 14, p.tape, 0.95, 0.54, -0.78);
  addCylOn(g, 0.08, 0.08, 0.055, 12, p.concrete, 0.95, 0.54, -0.78);

  return g;
}

/* 6. crane — портовый кран (стрела на +Z к причалу, проезд вдоль X) */
function buildCrane(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();

  const legX = 1.05;
  const legZ = 0.85;
  const beamY = 2.45;
  const topY = 3.45;

  // 4 ходовые тележки с колёсами на y=0
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * legX;
      const cz = sz * legZ;
      addBoxOn(g, 0.62, 0.16, 0.22, p.navyDark, cx, 0.08, cz);
      addWheel(g, 0.1, 0.09, p.steel, p.yellow, p.darkGray, cx - 0.18, 0.1, cz);
      addWheel(g, 0.1, 0.09, p.steel, p.yellow, p.darkGray, cx + 0.18, 0.1, cz);
    }
  }

  // 4 основные ноги портала (слегка сужающиеся кверху)
  const topX = 0.88;
  const topZ = 0.7;
  const feet: Vec3Tuple[] = [
    [-legX, 0.22, -legZ],
    [legX, 0.22, -legZ],
    [legX, 0.22, legZ],
    [-legX, 0.22, legZ],
  ];
  const heads: Vec3Tuple[] = [
    [-topX, beamY, -topZ],
    [topX, beamY, -topZ],
    [topX, beamY, topZ],
    [-topX, beamY, topZ],
  ];

  for (let i = 0; i < 4; i++) {
    addStrut(g, feet[i], heads[i], 0.15, p.orange);
  }

  // Поперечные балки портала и раскосы
  addStrut(g, [-legX * 0.94, 1.15, -legZ * 0.94], [legX * 0.94, 1.15, -legZ * 0.94], 0.11, p.navy);
  addStrut(g, [-legX * 0.94, 1.15, legZ * 0.94], [legX * 0.94, 1.15, legZ * 0.94], 0.11, p.navy);
  addStrut(g, [-legX * 0.94, 1.15, -legZ * 0.94], [-legX * 0.94, 1.15, legZ * 0.94], 0.11, p.navy);
  addStrut(g, [legX * 0.94, 1.15, -legZ * 0.94], [legX * 0.94, 1.15, legZ * 0.94], 0.11, p.navy);
  // Диагонали по бокам (±X)
  addStrut(g, [-legX * 0.94, 1.15, -legZ * 0.94], [-topX, beamY, topZ], 0.065, p.lightGray);
  addStrut(g, [legX * 0.94, 1.15, -legZ * 0.94], [topX, beamY, topZ], 0.065, p.lightGray);

  // Верхняя рама и двухбалочная стрела (вдоль Z: консоль на +Z до +1.65, тыл на -Z до -1.25)
  addBoxOn(g, 0.14, 0.18, 2.95, p.orange, -0.52, beamY, 0.2);
  addBoxOn(g, 0.14, 0.18, 2.95, p.orange, 0.52, beamY, 0.2);
  addBoxOn(g, 1.9, 0.16, 0.18, p.navy, 0, beamY, -topZ);
  addBoxOn(g, 1.9, 0.16, 0.18, p.navy, 0, beamY, topZ);

  // Поперечины стрелы
  for (const bz of [-1.15, -0.35, 0.45, 1.1, 1.6]) {
    addBoxOn(g, 1.16, 0.08, 0.08, p.lightGray, 0, beamY + 0.14, bz);
  }

  // Машинное отделение наверху
  addBoxOn(g, 1.32, 0.42, 0.92, p.lightGray, 0, beamY + 0.18, -0.15);
  addBoxOn(g, 1.34, 0.1, 0.94, p.teal, 0, beamY + 0.36, -0.15);

  // А-образный верхний пилон и ванты
  addStrut(g, [-0.52, beamY + 0.16, -topZ], [-0.45, topY, 0], 0.09, p.orange);
  addStrut(g, [0.52, beamY + 0.16, -topZ], [0.45, topY, 0], 0.09, p.orange);
  addStrut(g, [-0.52, beamY + 0.16, topZ], [-0.45, topY, 0], 0.09, p.orange);
  addStrut(g, [0.52, beamY + 0.16, topZ], [0.45, topY, 0], 0.09, p.orange);
  addStrut(g, [-0.45, topY, 0], [0.45, topY, 0], 0.09, p.yellow);

  // Ванты к передней консоли и задней части
  addStrut(g, [-0.45, topY, 0], [-0.52, beamY + 0.16, 1.58], 0.028, p.steel, 6);
  addStrut(g, [0.45, topY, 0], [0.52, beamY + 0.16, 1.58], 0.028, p.steel, 6);
  addStrut(g, [-0.45, topY, 0], [-0.52, beamY + 0.16, -1.18], 0.028, p.steel, 6);
  addStrut(g, [0.45, topY, 0], [0.52, beamY + 0.16, -1.18], 0.028, p.steel, 6);

  // Грузовая тележка, кабина оператора и спредер с тросами (на консоли +Z)
  const trolleyZ = 1.05;
  addBoxOn(g, 1.08, 0.12, 0.54, p.navyDark, 0, beamY - 0.1, trolleyZ);
  addBoxOn(g, 0.42, 0.32, 0.42, p.white, 0.32, beamY - 0.42, trolleyZ + 0.06);
  addBoxOn(g, 0.44, 0.16, 0.28, p.glass, 0.32, beamY - 0.34, trolleyZ + 0.15);

  // 4 троса и жёлтый спредер
  const spreaderY = 1.28;
  for (const rx of [-0.42, 0.42]) {
    for (const rz of [-0.18, 0.18]) {
      addStrut(g, [rx, beamY - 0.1, trolleyZ + rz], [rx, spreaderY + 0.12, trolleyZ + rz], 0.018, p.darkGray, 6);
    }
  }
  addBoxOn(g, 1.05, 0.12, 0.48, p.yellow, 0, spreaderY, trolleyZ);
  addBoxOn(g, 1.12, 0.07, 0.54, p.orange, 0, spreaderY - 0.04, trolleyZ);

  return g;
}

/* 7. container — ребристый грузовой контейнер */
function buildContainer(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();
  const w = 2.4;
  const h = 1.16;
  const d = 1.12;

  // Основной объём
  addBoxOn(g, w - 0.06, h - 0.06, d - 0.06, p.teal, 0, 0.03, 0);

  // Силовой каркас (верхние и нижние продольные/поперечные балки + угловые стойки)
  const f = 0.075;
  for (const sz of [-1, 1]) {
    addBoxOn(g, w, f, f, p.navy, 0, 0, sz * (d * 0.5 - f * 0.5));
    addBoxOn(g, w, f, f, p.navy, 0, h - f, sz * (d * 0.5 - f * 0.5));
  }
  for (const sx of [-1, 1]) {
    addBoxOn(g, f, f, d, p.navy, sx * (w * 0.5 - f * 0.5), 0, 0);
    addBoxOn(g, f, f, d, p.navy, sx * (w * 0.5 - f * 0.5), h - f, 0);
    for (const sz of [-1, 1]) {
      addBoxOn(g, f, h, f, p.navy, sx * (w * 0.5 - f * 0.5), 0, sz * (d * 0.5 - f * 0.5));
      // Угловые фитинги
      addBoxOn(g, 0.1, 0.1, 0.1, p.yellow, sx * (w * 0.5 - 0.045), 0, sz * (d * 0.5 - 0.045));
      addBoxOn(g, 0.1, 0.1, 0.1, p.yellow, sx * (w * 0.5 - 0.045), h - 0.1, sz * (d * 0.5 - 0.045));
    }
  }

  // Гофрированные вертикальные рёбра по длинным стенкам (±Z) и на крыше
  const ribCount = 13;
  for (let i = 0; i < ribCount; i++) {
    const rx = -w * 0.42 + (i / (ribCount - 1)) * (w * 0.84);
    addBoxOn(g, 0.055, h - 0.16, 0.032, p.tealLight, rx, 0.08, d * 0.5 - 0.014);
    addBoxOn(g, 0.055, h - 0.16, 0.032, p.tealLight, rx, 0.08, -d * 0.5 + 0.014);
    addBoxOn(g, 0.055, 0.025, d - 0.16, p.tealLight, rx, h - 0.02, 0);
  }

  // Торцевые ворота на +X с 4 запорными штангами
  addBoxOn(g, 0.025, h - 0.16, 0.025, p.navyDark, w * 0.5 - 0.01, 0.08, 0);
  for (const lz of [-0.36, -0.14, 0.14, 0.36]) {
    addCylOn(g, 0.016, 0.016, h - 0.2, 6, p.lightGray, w * 0.5 + 0.015, 0.1, lz);
    addBoxOn(g, 0.03, 0.09, 0.03, p.orange, w * 0.5 + 0.025, 0.28, lz);
  }

  // Маркировочная табличка на фасаде +Z
  addBoxOn(g, 0.42, 0.16, 0.016, p.white, 0.58, h * 0.68, d * 0.5 + 0.008);
  addBoxOn(g, 0.36, 0.04, 0.018, p.orange, 0.58, h * 0.72, d * 0.5 + 0.012);

  return g;
}

/* 8. wagon — грузовой ж/д вагон (вдоль +X, колея согласована с rails) */
function buildWagon(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();
  const wheelR = 0.17;
  const gaugeHalf = 0.46;

  // Две двухосные тележки
  for (const bogieX of [-1.06, 1.06]) {
    for (const dx of [-0.3, 0.3]) {
      const ax = bogieX + dx;
      // Ось
      addCyl(g, 0.035, 0.035, gaugeHalf * 2 + 0.14, 8, p.darkGray, ax, wheelR, 0, Math.PI * 0.5);
      // Пара колёс
      addWheel(g, wheelR, 0.065, p.steel, p.midGray, p.darkGray, ax, wheelR, -gaugeHalf);
      addWheel(g, wheelR, 0.065, p.steel, p.midGray, p.darkGray, ax, wheelR, gaugeHalf);
    }
    // Боковины тележки
    addBoxOn(g, 0.92, 0.14, 0.08, p.darkGray, bogieX, 0.13, -gaugeHalf - 0.06);
    addBoxOn(g, 0.92, 0.14, 0.08, p.darkGray, bogieX, 0.13, gaugeHalf + 0.06);
    addBoxOn(g, 0.26, 0.12, gaugeHalf * 2 + 0.12, p.navyDark, bogieX, 0.22, 0);
  }

  // Главная рама вагона
  addBoxOn(g, 3.36, 0.12, 1.24, p.navyDark, 0, 0.33, 0);

  // Буфера и автосцепки на ±X
  for (const sx of [-1, 1]) {
    addBoxOn(g, 0.22, 0.1, 0.14, p.darkGray, sx * 1.76, 0.34, 0);
    addCyl(g, 0.05, 0.04, 0.16, 8, p.steel, sx * 1.74, 0.39, -0.38, 0, 0, Math.PI * 0.5);
    addCyl(g, 0.05, 0.04, 0.16, 8, p.steel, sx * 1.74, 0.39, 0.38, 0, 0, Math.PI * 0.5);
  }

  // Кузов грузового вагона
  addBoxOn(g, 3.16, 0.98, 1.22, p.navy, 0, 0.45, 0);
  // Акцентная жёлтая полоса по низу кузова
  addBoxOn(g, 3.18, 0.08, 1.24, p.yellow, 0, 0.51, 0);

  // Вертикальные рёбра жёсткости
  for (let i = 0; i < 9; i++) {
    const rx = -1.44 + i * 0.36;
    if (Math.abs(rx) > 0.45) {
      addBoxOn(g, 0.05, 0.94, 1.26, p.midGray, rx, 0.47, 0);
    }
  }

  // Раздвижные боковые двери по центру (±Z)
  for (const sz of [-1, 1]) {
    addBoxOn(g, 0.78, 0.86, 0.05, p.orange, 0, 0.52, sz * 0.62);
    addBoxOn(g, 0.96, 0.04, 0.06, p.steel, 0, 1.38, sz * 0.63);
    addBoxOn(g, 0.05, 0.24, 0.04, p.lightGray, 0.24, 0.74, sz * 0.65);
  }

  // Покатая крыша с люками
  addBoxOn(g, 3.22, 0.08, 1.26, p.lightGray, 0, 1.43, 0);
  addBoxOn(g, 3.1, 0.06, 0.82, p.midGray, 0, 1.51, 0);
  addBoxOn(g, 0.44, 0.05, 0.44, p.darkGray, -0.85, 1.56, 0);
  addBoxOn(g, 0.44, 0.05, 0.44, p.darkGray, 0.85, 1.56, 0);

  // Торцевая лестница на -X
  addCylOn(g, 0.015, 0.015, 1.06, 6, p.lightGray, -1.61, 0.44, 0.36);
  addCylOn(g, 0.015, 0.015, 1.06, 6, p.lightGray, -1.61, 0.44, 0.16);
  for (let r = 0; r < 5; r++) {
    addBoxOn(g, 0.02, 0.02, 0.22, p.lightGray, -1.61, 0.54 + r * 0.22, 0.26);
  }

  return g;
}

/* 9. rails — секция рельс со шпалами (длина 4.0 вдоль X) */
function buildRails(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();
  const gaugeHalf = 0.46;

  // Двухступенчатая балластная призма
  addBoxOn(g, 4.0, 0.025, 1.56, p.midGray, 0, 0, 0, false);
  addBoxOn(g, 4.0, 0.02, 1.32, p.concrete, 0, 0.025, 0, false);

  // 10 шпал поперёк пути (вдоль Z)
  const sleeperCount = 10;
  for (let i = 0; i < sleeperCount; i++) {
    const sx = -1.8 + (i / (sleeperCount - 1)) * 3.6;
    addBoxOn(g, 0.14, 0.042, 1.24, p.wood, sx, 0.036, 0);
    // Рельсовые подкладки/скрепления
    addBoxOn(g, 0.12, 0.014, 0.14, p.darkGray, sx, 0.078, -gaugeHalf);
    addBoxOn(g, 0.12, 0.014, 0.14, p.darkGray, sx, 0.078, gaugeHalf);
  }

  // Два стальных рельса (подошва + шейка + головка)
  for (const rz of [-gaugeHalf, gaugeHalf]) {
    addBoxOn(g, 4.0, 0.018, 0.075, p.darkGray, 0, 0.088, rz);
    addBoxOn(g, 4.0, 0.036, 0.028, p.steel, 0, 0.106, rz);
    addBoxOn(g, 4.0, 0.022, 0.052, p.lightGray, 0, 0.142, rz);
  }

  return g;
}

/* 10. cashier — касса супермаркета с лентой и терминалом (фасад +Z) */
function buildCashier(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();

  // Основной корпус прилавка
  addBoxOn(g, 2.2, 0.1, 0.88, p.navyDark, 0, 0, 0);
  addBoxOn(g, 2.16, 0.72, 0.84, p.lightGray, 0, 0.1, 0);
  // Акцентная бирюзовая фасадная панель на +Z
  addBoxOn(g, 2.08, 0.42, 0.03, p.teal, 0, 0.24, 0.42);
  // Столешница
  addBoxOn(g, 2.22, 0.05, 0.9, p.white, 0, 0.82, 0);

  // Транспортёрная лента (слева: x от -1.04 до 0.12)
  addBoxOn(g, 1.18, 0.035, 0.56, p.rubber, -0.46, 0.86, 0.02);
  addBoxOn(g, 1.22, 0.05, 0.04, p.midGray, -0.46, 0.86, 0.31);
  addBoxOn(g, 1.22, 0.05, 0.04, p.midGray, -0.46, 0.86, -0.27);
  // Оранжевый разделитель покупок на ленте
  addBoxOn(g, 0.06, 0.06, 0.42, p.orange, -0.58, 0.895, 0.02);

  // Встроенный сканер штрихкода
  addBoxOn(g, 0.26, 0.02, 0.34, p.navyDark, 0.26, 0.865, 0.02);
  addBoxOn(g, 0.16, 0.025, 0.22, p.glowTeal, 0.26, 0.87, 0.02);

  // Накопитель справа с разделителем
  addBoxOn(g, 0.64, 0.03, 0.68, p.midGray, 0.74, 0.865, 0.02);
  addBoxOn(g, 0.62, 0.14, 0.03, p.lightGray, 0.74, 0.89, 0.36);
  addBoxOn(g, 0.03, 0.14, 0.68, p.lightGray, 1.06, 0.89, 0.02);
  addBox(g, 0.56, 0.1, 0.025, p.teal, 0.74, 0.94, 0.02, 0, 0.22, 0);

  // POS-терминал (монитор кассира + клавиатура + терминал оплаты)
  addCylOn(g, 0.03, 0.04, 0.32, 8, p.darkGray, 0.26, 0.87, -0.28);
  addBox(g, 0.38, 0.26, 0.04, p.navyDark, 0.26, 1.24, -0.28, -0.18, 0, 0);
  addBox(g, 0.33, 0.2, 0.045, p.glowTeal, 0.26, 1.24, -0.27, -0.18, 0, 0);

  // Платёжный PIN-терминал со стороны покупателя (+Z)
  addCylOn(g, 0.02, 0.025, 0.14, 8, p.darkGray, 0.26, 0.87, 0.3);
  addBox(g, 0.13, 0.16, 0.04, p.navy, 0.26, 1.05, 0.31, -0.45, 0, 0);
  addBox(g, 0.09, 0.06, 0.045, p.glowGreen, 0.26, 1.08, 0.32, -0.45, 0, 0);

  // Стойка с жёлтым/оранжевым табло номера кассы
  addCylOn(g, 0.024, 0.028, 0.96, 8, p.steel, -0.96, 0.87, -0.3);
  addBoxOn(g, 0.28, 0.24, 0.09, p.yellow, -0.96, 1.76, -0.3);
  addBoxOn(g, 0.2, 0.14, 0.1, p.orange, -0.96, 1.81, -0.3);

  return g;
}

/* 11. table — стол со стульями для столовой (фасад +Z) */
function buildTable(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();

  // Стол (1.65 x 0.86, высота 0.74)
  addBoxOn(g, 1.65, 0.055, 0.86, p.white, 0, 0.69, 0);
  addBoxOn(g, 1.54, 0.05, 0.74, p.navy, 0, 0.64, 0);
  for (const lx of [-0.72, 0.72]) {
    for (const lz of [-0.34, 0.34]) {
      addBoxOn(g, 0.055, 0.69, 0.055, p.darkGray, lx, 0, lz);
    }
  }

  // 2 подноса с кружками на столе (для узнаваемости столовой)
  addBoxOn(g, 0.38, 0.018, 0.26, p.orange, -0.38, 0.745, 0.12);
  addCylOn(g, 0.036, 0.032, 0.08, 10, p.white, -0.48, 0.763, 0.12);
  addCylOn(g, 0.075, 0.06, 0.022, 12, p.lightGray, -0.3, 0.763, 0.12);

  addBoxOn(g, 0.38, 0.018, 0.26, p.teal, 0.38, 0.745, -0.12);
  addCylOn(g, 0.036, 0.032, 0.08, 10, p.yellow, 0.48, 0.763, -0.12);
  addCylOn(g, 0.075, 0.06, 0.022, 12, p.lightGray, 0.3, 0.763, -0.12);

  // Салфетница в центре
  addBoxOn(g, 0.07, 0.11, 0.04, p.navy, 0, 0.745, 0);

  // 4 стула (2 с +Z, 2 с -Z)
  const addChair = (cx: number, cz: number, facingDir: number, yawOffset: number): void => {
    const chair = new THREE.Group();
    chair.position.set(cx, 0, cz);
    chair.rotation.y = (facingDir < 0 ? 0 : Math.PI) + yawOffset;

    const sw = 0.42;
    const sd = 0.4;
    const seatY = 0.42;
    // Ножки
    for (const sx of [-0.17, 0.17]) {
      for (const sz of [-0.16, 0.16]) {
        addBoxOn(chair, 0.032, seatY, 0.032, p.darkGray, sx, 0, sz);
      }
    }
    // Сиденье
    addBoxOn(chair, sw, 0.04, sd, p.teal, 0, seatY, 0);
    // Стойки спинки (на стороне +Z локально, если стул смотрит на -Z)
    addBoxOn(chair, 0.032, 0.42, 0.032, p.darkGray, -0.17, seatY + 0.02, 0.17);
    addBoxOn(chair, 0.032, 0.42, 0.032, p.darkGray, 0.17, seatY + 0.02, 0.17);
    // Спинка
    addBoxOn(chair, sw, 0.22, 0.038, p.navy, 0, seatY + 0.22, 0.175);

    g.add(chair);
  };

  addChair(-0.42, 0.56, -1, 0.08);
  addChair(0.42, 0.58, -1, -0.06);
  addChair(-0.42, -0.58, 1, -0.05);
  addChair(0.42, -0.56, 1, 0.1);

  return g;
}

/* 12. bench — скамья (лицом на +Z) */
function buildBench(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();

  // 3 опоры (левая, центральная, правая)
  const legXs = [-0.74, 0, 0.74];
  for (const lx of legXs) {
    // Нижняя пятка и передняя/задняя ножки
    addBoxOn(g, 0.07, 0.04, 0.58, p.navyDark, lx, 0, 0);
    addBoxOn(g, 0.06, 0.4, 0.06, p.navy, lx, 0.04, 0.22);
    addBoxOn(g, 0.06, 0.4, 0.06, p.navy, lx, 0.04, -0.2);
    addBoxOn(g, 0.06, 0.05, 0.5, p.navy, lx, 0.39, 0.01);
    // Наклонная стойка спинки
    addBox(g, 0.05, 0.44, 0.05, p.navy, lx, 0.62, -0.26, -0.22, 0, 0);
  }

  // Подлокотники на крайних опорах
  for (const ax of [-0.74, 0.74]) {
    addBoxOn(g, 0.05, 0.18, 0.05, p.navy, ax, 0.44, 0.22);
    addBoxOn(g, 0.065, 0.045, 0.48, p.orange, ax, 0.6, 0.02);
  }

  // 4 продольные рейки сиденья
  const seatZs = [-0.14, -0.02, 0.1, 0.22];
  for (const sz of seatZs) {
    addBoxOn(g, 1.76, 0.036, 0.092, p.wood, 0, 0.44, sz);
  }

  // 3 наклонные рейки спинки
  const backOffsets: Array<[number, number]> = [
    [0.57, -0.23],
    [0.69, -0.26],
    [0.81, -0.29],
  ];
  for (const [by, bz] of backOffsets) {
    addBox(g, 1.76, 0.095, 0.036, p.wood, 0, by, bz, -0.22, 0, 0);
  }

  return g;
}

/* 13. server — серверный шкаф с индикацией (фасад +Z) */
function buildServer(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();
  const w = 0.92;
  const h = 2.08;
  const d = 1.02;

  // 4 регулируемые опоры
  for (const fx of [-0.36, 0.36]) {
    for (const fz of [-0.4, 0.4]) {
      addCylOn(g, 0.045, 0.055, 0.06, 8, p.darkGray, fx, 0, fz);
    }
  }

  // Основной корпус стойки
  addBoxOn(g, w, h - 0.06, d - 0.06, p.navyDark, 0, 0.06, -0.02);
  // Боковые светло-серые накладки с вентиляцией
  addBoxOn(g, 0.02, h - 0.26, d - 0.24, p.navy, -w * 0.5 - 0.005, 0.16, -0.02);
  addBoxOn(g, 0.02, h - 0.26, d - 0.24, p.navy, w * 0.5 + 0.005, 0.16, -0.02);
  // Верхний вентиляторный модуль
  addBoxOn(g, w - 0.1, 0.08, d - 0.16, p.darkGray, 0, h, -0.02);
  addCylOn(g, 0.15, 0.15, 0.02, 12, p.midGray, -0.2, h + 0.07, -0.02);
  addCylOn(g, 0.15, 0.15, 0.02, 12, p.midGray, 0.2, h + 0.07, -0.02);

  // Лицевая рамка шкафа на +Z
  addBoxOn(g, 0.06, h - 0.06, 0.06, p.lightGray, -w * 0.5 + 0.03, 0.06, d * 0.5 - 0.03);
  addBoxOn(g, 0.06, h - 0.06, 0.06, p.lightGray, w * 0.5 - 0.03, 0.06, d * 0.5 - 0.03);
  addBoxOn(g, w, 0.07, 0.06, p.lightGray, 0, 0.06, d * 0.5 - 0.03);
  addBoxOn(g, w, 0.07, 0.06, p.lightGray, 0, h - 0.07, d * 0.5 - 0.03);

  // 9 серверных юнитов с индикацией
  const unitCount = 9;
  for (let i = 0; i < unitCount; i++) {
    const uy = 0.17 + i * 0.2;
    const panelMat = i % 3 === 0 ? p.midGray : p.darkGray;
    addBoxOn(g, w - 0.16, 0.165, 0.04, panelMat, 0, uy, d * 0.5 - 0.05);
    // Вентиляционная решётка юнита
    addBoxOn(g, 0.42, 0.09, 0.02, p.navyDark, -0.1, uy + 0.038, d * 0.5 - 0.025);

    // Светодиоды индикации
    const led1 = i === 3 || i === 7 ? p.glowAmber : p.glowGreen;
    const led2 = i % 2 === 0 ? p.glowTeal : p.glowGreen;
    addBoxOn(g, 0.032, 0.028, 0.02, led1, 0.2, uy + 0.07, d * 0.5 - 0.02);
    addBoxOn(g, 0.032, 0.028, 0.02, led2, 0.26, uy + 0.07, d * 0.5 - 0.02);
    addBoxOn(g, 0.024, 0.024, 0.02, p.glowTeal, 0.32, uy + 0.07, d * 0.5 - 0.02);
  }

  // Тонкая ручка двери справа на +Z
  addBoxOn(g, 0.03, 0.22, 0.04, p.orange, w * 0.5 - 0.03, 1.0, d * 0.5 + 0.01);

  return g;
}

/* 14. terminal — рабочий стол с компьютером (фасад +Z) */
function buildTerminal(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();

  // Стол (1.64 x 0.78, высота 0.74)
  addBoxOn(g, 1.64, 0.05, 0.78, p.white, 0, 0.7, -0.16);
  // П-образные опоры
  for (const sx of [-0.76, 0.76]) {
    addBoxOn(g, 0.05, 0.04, 0.72, p.navy, sx, 0, -0.16);
    addBoxOn(g, 0.05, 0.7, 0.06, p.navy, sx, 0, -0.48);
    addBoxOn(g, 0.05, 0.7, 0.06, p.navy, sx, 0, 0.16);
  }
  // Задняя панель жёсткости
  addBoxOn(g, 1.48, 0.36, 0.03, p.lightGray, 0, 0.34, -0.5);

  // Тумба с 3 ящиками справа под столом
  addBoxOn(g, 0.42, 0.64, 0.62, p.lightGray, 0.5, 0.04, -0.14);
  for (let i = 0; i < 3; i++) {
    const dy = 0.1 + i * 0.19;
    addBoxOn(g, 0.36, 0.16, 0.02, p.white, 0.5, dy, 0.175);
    addBoxOn(g, 0.12, 0.02, 0.03, p.navy, 0.5, dy + 0.08, 0.19);
  }

  // Системный блок слева на столе
  addBoxOn(g, 0.22, 0.44, 0.44, p.navyDark, -0.58, 0.75, -0.24);
  addBoxOn(g, 0.18, 0.04, 0.02, p.glowTeal, -0.58, 1.1, -0.015);
  addBoxOn(g, 0.035, 0.035, 0.02, p.glowAmber, -0.52, 1.02, -0.015);

  // Широкоформатный монитор
  addBoxOn(g, 0.28, 0.025, 0.2, p.darkGray, -0.02, 0.75, -0.32);
  addBoxOn(g, 0.06, 0.22, 0.05, p.darkGray, -0.02, 0.77, -0.36);
  addBoxOn(g, 0.72, 0.42, 0.04, p.navyDark, -0.02, 0.96, -0.33);
  addBoxOn(g, 0.66, 0.36, 0.012, p.glowTeal, -0.02, 0.99, -0.305);
  // Имитация UI-блоков на экране
  addBoxOn(g, 0.18, 0.28, 0.016, p.navy, -0.22, 1.03, -0.3);
  addBoxOn(g, 0.38, 0.12, 0.016, p.white, 0.1, 1.16, -0.3);

  // Клавиатура и коврик с мышью
  addBoxOn(g, 0.44, 0.022, 0.15, p.darkGray, -0.05, 0.75, -0.02);
  addBoxOn(g, 0.4, 0.01, 0.11, p.lightGray, -0.05, 0.772, -0.02);
  addBoxOn(g, 0.22, 0.008, 0.2, p.navy, 0.34, 0.75, -0.02);
  addBoxOn(g, 0.07, 0.03, 0.11, p.lightGray, 0.34, 0.758, -0.02);

  // Настольная лампа справа
  addCylOn(g, 0.07, 0.08, 0.025, 10, p.darkGray, 0.62, 0.75, -0.36);
  addStrut(g, [0.62, 0.77, -0.36], [0.66, 1.08, -0.38], 0.02, p.steel);
  addStrut(g, [0.66, 1.08, -0.38], [0.52, 1.16, -0.26], 0.02, p.steel);
  addBox(g, 0.14, 0.05, 0.1, p.orange, 0.48, 1.14, -0.24, 0.3, -0.4, 0);

  // Офисное кресло перед столом (на +Z, обращено к столу)
  const chairZ = 0.44;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    addStrut(g, [0, 0.07, chairZ], [Math.cos(a) * 0.26, 0.04, chairZ + Math.sin(a) * 0.26], 0.035, p.darkGray);
  }
  addCylOn(g, 0.032, 0.04, 0.36, 8, p.steel, 0, 0.06, chairZ);
  addBoxOn(g, 0.46, 0.07, 0.44, p.teal, 0, 0.42, chairZ);
  addBoxOn(g, 0.44, 0.46, 0.06, p.navy, 0, 0.5, chairZ + 0.21);

  return g;
}

/* 15. antenna — вышка связи */
function buildAntenna(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();

  // Бетонный фундамент
  addBoxOn(g, 1.44, 0.14, 1.44, p.concrete, 0, 0, 0);
  // Аппаратный шкаф у основания
  addBoxOn(g, 0.36, 0.52, 0.28, p.lightGray, 0.42, 0.14, 0.42);
  addBoxOn(g, 0.06, 0.04, 0.02, p.glowTeal, 0.48, 0.52, 0.565);

  // 5-ярусная решётчатая пирамидальная башня (красно-оранжевые и светло-серые секции)
  const levels = [
    { y: 0.14, r: 0.5 },
    { y: 0.74, r: 0.42 },
    { y: 1.34, r: 0.34 },
    { y: 1.94, r: 0.27 },
    { y: 2.54, r: 0.21 },
    { y: 3.08, r: 0.16 },
  ];

  for (let i = 0; i < levels.length - 1; i++) {
    const l0 = levels[i];
    const l1 = levels[i + 1];
    const bayMat = i % 2 === 0 ? p.orange : p.lightGray;
    addLatticeBay(g, l0.y, l1.y, l0.r, l0.r, l1.r, l1.r, 0.04, bayMat, true);
  }

  // Площадка обслуживания на y = 2.54 с ограждением
  addBoxOn(g, 0.78, 0.05, 0.78, p.darkGray, 0, 2.54, 0);
  for (const s of [-0.37, 0.37]) {
    addBoxOn(g, 0.78, 0.025, 0.025, p.yellow, 0, 2.82, s);
    addBoxOn(g, 0.025, 0.025, 0.78, p.yellow, s, 2.82, 0);
    for (const c of [-0.37, 0.37]) {
      addBoxOn(g, 0.025, 0.28, 0.025, p.yellow, s, 2.58, c);
    }
  }

  // 3 секторные панельные антенны наверху
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + Math.PI * 0.5;
    const dist = 0.28;
    const ax = Math.cos(angle) * dist;
    const az = Math.sin(angle) * dist;
    addBox(g, 0.12, 0.48, 0.06, p.white, ax, 3.0, az, 0, -angle + Math.PI * 0.5, 0);
    addStrut(g, [0, 3.0, 0], [ax, 3.0, az], 0.024, p.steel);
  }

  // 2 параболические радиорелейные тарелки
  const addDish = (y: number, angle: number): void => {
    const dishGroup = new THREE.Group();
    dishGroup.position.set(Math.cos(angle) * 0.3, y, Math.sin(angle) * 0.3);
    dishGroup.rotation.y = -angle + Math.PI * 0.5;
    addCyl(dishGroup, 0.22, 0.07, 0.1, 14, p.white, 0, 0, 0.05, Math.PI * 0.5);
    addCyl(dishGroup, 0.03, 0.03, 0.16, 8, p.orange, 0, 0, 0.12, Math.PI * 0.5);
    g.add(dishGroup);
  };
  addDish(2.26, 0.35);
  addDish(1.78, -2.35);

  // Шпиль-громоотвод с заградительным огнём
  addCylOn(g, 0.015, 0.03, 0.52, 8, p.steel, 0, 3.08, 0);
  addCylOn(g, 0.045, 0.045, 0.08, 10, p.glowAmber, 0, 3.58, 0);

  return g;
}

/* 16. silo — силос для зерна */
function buildSilo(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();
  const radius = 0.84;
  const bodyH = 2.38;

  // Бетонный фундамент
  addCylOn(g, radius + 0.16, radius + 0.2, 0.18, 16, p.concrete, 0, 0, 0);

  // Основная цилиндрическая башня силоса
  addCylOn(g, radius, radius, bodyH, 20, p.lightGray, 0, 0.18, 0);

  // Горизонтальные кольца жёсткости
  for (let i = 0; i < 7; i++) {
    const ry = 0.36 + i * 0.33;
    const ringMat = i === 5 ? p.orange : i === 1 ? p.navy : p.midGray;
    addCylOn(g, radius + 0.028, radius + 0.028, 0.045, 20, ringMat, 0, ry, 0);
  }

  // Вертикальные рёбра жёсткости (8 шт)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addBox(g, 0.045, bodyH, 0.045, p.midGray, Math.cos(a) * (radius + 0.015), 0.18 + bodyH * 0.5, Math.sin(a) * (radius + 0.015), 0, -a, 0);
  }

  // Коническая крыша с вентиляционной башенкой
  addCylOn(g, 0.16, radius + 0.08, 0.62, 20, p.navy, 0, 0.18 + bodyH, 0);
  addCylOn(g, 0.18, 0.18, 0.16, 12, p.lightGray, 0, 0.18 + bodyH + 0.62, 0);
  addCylOn(g, 0.04, 0.22, 0.12, 12, p.orange, 0, 0.18 + bodyH + 0.78, 0);

  // Вертикальная лестница с защитной клеткой на +Z
  const ladZ = radius + 0.09;
  addCylOn(g, 0.016, 0.016, bodyH + 0.1, 6, p.darkGray, -0.11, 0.18, ladZ);
  addCylOn(g, 0.016, 0.016, bodyH + 0.1, 6, p.darkGray, 0.11, 0.18, ladZ);
  for (let r = 0; r < 11; r++) {
    addBoxOn(g, 0.24, 0.018, 0.018, p.darkGray, 0, 0.3 + r * 0.21, ladZ);
  }
  for (let c = 0; c < 4; c++) {
    addBoxOn(g, 0.34, 0.025, 0.2, p.yellow, 0, 1.05 + c * 0.45, ladZ + 0.08);
  }

  // Разгрузочный рукав с заслонкой на -X/+Z
  addBoxOn(g, 0.34, 0.42, 0.34, p.teal, -0.68, 0.22, 0.58);
  addBox(g, 0.16, 0.46, 0.16, p.darkGray, -0.78, 0.46, 0.66, 0.35, 0, -0.35);

  // Наклонный загрузочный шнек (нория) с приёмным бункером на +X
  addBoxOn(g, 0.48, 0.34, 0.46, p.orange, 1.24, 0, 0);
  addStrut(g, [1.24, 0.3, 0], [0.14, 0.18 + bodyH + 0.66, 0], 0.11, p.steel, 10);
  addStrut(g, [1.05, 0, 0], [0.85, 1.48, 0], 0.05, p.darkGray);

  return g;
}

/* 17. tractor — трактор (вдоль +X) */
function buildTractor(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();

  // Большие задние колёса с протектором и передние колёса поменьше
  const rearR = 0.44;
  const frontR = 0.27;
  addWheel(g, rearR, 0.26, p.rubber, p.yellow, p.navyDark, -0.42, rearR, -0.54, 12);
  addWheel(g, rearR, 0.26, p.rubber, p.yellow, p.navyDark, -0.42, rearR, 0.54, 12);
  addWheel(g, frontR, 0.18, p.rubber, p.yellow, p.navyDark, 0.72, frontR, -0.46, 10);
  addWheel(g, frontR, 0.18, p.rubber, p.yellow, p.navyDark, 0.72, frontR, 0.46, 10);

  // Мосты и шасси
  addCyl(g, 0.07, 0.07, 1.08, 8, p.darkGray, -0.42, rearR, 0, Math.PI * 0.5);
  addCyl(g, 0.055, 0.055, 0.92, 8, p.darkGray, 0.72, frontR, 0, Math.PI * 0.5);
  addBoxOn(g, 1.56, 0.22, 0.54, p.navyDark, 0.12, 0.32, 0);

  // Двигатель и ярко-оранжевый капот впереди (+X)
  addBoxOn(g, 0.92, 0.48, 0.56, p.orange, 0.48, 0.52, 0);
  addBoxOn(g, 0.88, 0.08, 0.52, p.yellow, 0.46, 1.0, 0);
  // Решётка радиатора и фары на +X
  addBoxOn(g, 0.04, 0.38, 0.44, p.darkGray, 0.94, 0.56, 0);
  addBoxOn(g, 0.05, 0.09, 0.12, p.glowWhite, 0.95, 0.84, -0.18);
  addBoxOn(g, 0.05, 0.09, 0.12, p.glowWhite, 0.95, 0.84, 0.18);
  // Передний противовес-бампер
  addBoxOn(g, 0.14, 0.18, 0.46, p.darkGray, 1.01, 0.36, 0);

  // Вертикальная выхлопная труба
  addCylOn(g, 0.036, 0.042, 0.78, 8, p.darkGray, 0.24, 0.82, 0.32);
  addBox(g, 0.07, 0.07, 0.05, p.darkGray, 0.27, 1.59, 0.32, 0, 0, -0.5);

  // Крылья над задними колёсами
  for (const sz of [-1, 1]) {
    addBoxOn(g, 0.78, 0.06, 0.3, p.navy, -0.42, 0.91, sz * 0.54);
    // Подножка
    addBoxOn(g, 0.26, 0.04, 0.18, p.midGray, 0.14, 0.34, sz * 0.42);
  }

  // Кабина (задняя часть)
  addBoxOn(g, 0.84, 0.36, 0.84, p.navy, -0.34, 0.54, 0);
  // Остекление и стойки кабины
  addBoxOn(g, 0.78, 0.56, 0.78, p.glass, -0.34, 0.9, 0);
  for (const cx of [-0.73, 0.05]) {
    for (const cz of [-0.39, 0.39]) {
      addBoxOn(g, 0.055, 0.58, 0.055, p.navyDark, cx, 0.9, cz);
    }
  }
  // Крыша кабины и проблесковый маячок
  addBoxOn(g, 0.94, 0.08, 0.92, p.lightGray, -0.34, 1.48, 0);
  addCylOn(g, 0.055, 0.065, 0.1, 10, p.glowAmber, -0.34, 1.56, 0);

  // Задняя трёхточечная навеска на -X
  addStrut(g, [-0.66, 0.42, -0.22], [-1.02, 0.34, -0.26], 0.045, p.steel);
  addStrut(g, [-0.66, 0.42, 0.22], [-1.02, 0.34, 0.26], 0.045, p.steel);
  addStrut(g, [-0.66, 0.68, 0], [-1.0, 0.56, 0], 0.04, p.steel);
  addBoxOn(g, 0.08, 0.28, 0.56, p.orange, -1.04, 0.3, 0);

  return g;
}

/* 18. towerCrane — строительный башенный кран (стрела вдоль +X, фасад кабины +Z) */
function buildTowerCrane(p: InfraPalette): THREE.Group {
  const g = new THREE.Group();

  // Фундамент с балластными плитами
  addBoxOn(g, 1.62, 0.14, 1.62, p.concrete, 0, 0, 0);
  for (const bx of [-0.42, 0.42]) {
    for (const bz of [-0.42, 0.42]) {
      addBoxOn(g, 0.58, 0.18, 0.58, p.darkGray, bx, 0.14, bz);
    }
  }

  // Решётчатая жёлтая мачта (6 секций до y = 3.12)
  const mastHalf = 0.23;
  const mastStart = 0.28;
  const bayH = 0.47;
  for (let i = 0; i < 6; i++) {
    const y0 = mastStart + i * bayH;
    const y1 = y0 + bayH;
    addLatticeBay(g, y0, y1, mastHalf, mastHalf, mastHalf, mastHalf, 0.036, p.yellow, false);
  }
  const topMastY = mastStart + 6 * bayH; // 3.10

  // Поворотный круг и платформа
  addCylOn(g, 0.34, 0.34, 0.12, 14, p.navyDark, 0, topMastY, 0);

  // Кабина крановщика сбоку на +Z
  addBoxOn(g, 0.46, 0.44, 0.36, p.white, 0.14, topMastY - 0.12, 0.42);
  addBoxOn(g, 0.48, 0.24, 0.26, p.glass, 0.15, topMastY + 0.02, 0.48);
  addBoxOn(g, 0.48, 0.06, 0.38, p.teal, 0.14, topMastY + 0.32, 0.42);

  // Верхний оголовок (пирамида)
  const apexY = topMastY + 0.86;
  const baseCorners: Vec3Tuple[] = [
    [-mastHalf, topMastY + 0.12, -mastHalf],
    [mastHalf, topMastY + 0.12, -mastHalf],
    [mastHalf, topMastY + 0.12, mastHalf],
    [-mastHalf, topMastY + 0.12, mastHalf],
  ];
  for (const c of baseCorners) {
    addStrut(g, c, [0, apexY, 0], 0.04, p.orange);
  }
  addCylOn(g, 0.04, 0.04, 0.08, 8, p.glowAmber, 0, apexY, 0);

  // Треугольная решётчатая стрела вдоль +X (от x = -0.23 до x = +2.28)
  const jibY = topMastY + 0.14;
  const jibTopY = jibY + 0.32;
  const jibEnd = 2.28;
  addStrut(g, [-0.23, jibY, -0.2], [jibEnd, jibY, -0.14], 0.036, p.yellow);
  addStrut(g, [-0.23, jibY, 0.2], [jibEnd, jibY, 0.14], 0.036, p.yellow);
  addStrut(g, [-0.23, jibTopY, 0], [jibEnd, jibY + 0.18, 0], 0.036, p.yellow);

  const jibBays = 6;
  for (let i = 0; i < jibBays; i++) {
    const t0 = i / jibBays;
    const t1 = (i + 1) / jibBays;
    const x0 = -0.23 + t0 * (jibEnd + 0.23);
    const x1 = -0.23 + t1 * (jibEnd + 0.23);
    const z0 = 0.2 - t0 * 0.06;
    const z1 = 0.2 - t1 * 0.06;
    const ty0 = jibTopY - t0 * 0.14;
    const ty1 = jibTopY - t1 * 0.14;
    addStrut(g, [x0, jibY, -z0], [x1, ty1, 0], 0.024, p.yellow);
    addStrut(g, [x0, jibY, z0], [x1, ty1, 0], 0.024, p.yellow);
    addStrut(g, [x1, jibY, -z1], [x1, jibY, z1], 0.024, p.yellow);
    addStrut(g, [x0, ty0, 0], [x0, jibY, -z0], 0.024, p.yellow);
  }

  // Задняя консоль противовеса (-X до -1.16)
  addBoxOn(g, 1.02, 0.1, 0.44, p.navy, -0.66, jibY - 0.02, 0);
  // 3 бетонных блока противовеса
  for (let i = 0; i < 3; i++) {
    addBoxOn(g, 0.16, 0.34, 0.46, p.concrete, -0.78 - i * 0.17, jibY + 0.08, 0);
  }

  // Ванты-растяжки от вершины оголовка к стреле и противовесу
  addStrut(g, [0, apexY, 0], [1.45, jibY + 0.22, 0], 0.022, p.steel, 6);
  addStrut(g, [0, apexY, 0], [2.16, jibY + 0.18, 0], 0.02, p.steel, 6);
  addStrut(g, [0, apexY, 0], [-1.05, jibY + 0.12, -0.18], 0.022, p.steel, 6);
  addStrut(g, [0, apexY, 0], [-1.05, jibY + 0.12, 0.18], 0.022, p.steel, 6);

  // Грузовая тележка, двойной трос и оранжевый крюковой блок
  const trolleyX = 1.52;
  const hookY = 1.86;
  addBoxOn(g, 0.28, 0.1, 0.36, p.orange, trolleyX, jibY - 0.1, 0);
  addStrut(g, [trolleyX, jibY - 0.1, -0.06], [trolleyX, hookY + 0.16, -0.04], 0.015, p.darkGray, 6);
  addStrut(g, [trolleyX, jibY - 0.1, 0.06], [trolleyX, hookY + 0.16, 0.04], 0.015, p.darkGray, 6);
  addBoxOn(g, 0.16, 0.2, 0.14, p.orange, trolleyX, hookY, 0);
  addBoxOn(g, 0.17, 0.05, 0.15, p.yellow, trolleyX, hookY + 0.07, 0);
  // Крюк
  addCylOn(g, 0.02, 0.02, 0.1, 6, p.steel, trolleyX, hookY - 0.1, 0);
  addBoxOn(g, 0.1, 0.03, 0.03, p.steel, trolleyX + 0.04, hookY - 0.11, 0);

  return g;
}

const BUILDERS: Record<string, (p: InfraPalette) => THREE.Group> = {
  box: buildBox,
  bus: buildBus,
  road: buildRoad,
  ship: buildShip,
  pier: buildPier,
  crane: buildCrane,
  container: buildContainer,
  wagon: buildWagon,
  rails: buildRails,
  cashier: buildCashier,
  table: buildTable,
  bench: buildBench,
  server: buildServer,
  terminal: buildTerminal,
  antenna: buildAntenna,
  silo: buildSilo,
  tractor: buildTractor,
  towerCrane: buildTowerCrane,
};

export function createInfrastructure(kind: string): THREE.Group {
  const palette = createPalette();
  const builder = BUILDERS[kind] ?? buildBox;
  const group = builder(palette);
  group.name = `infra:${kind}`;
  return group;
}
