import * as THREE from 'three';

export type MaterialKey =
  | 'archWhite'
  | 'archLight'
  | 'archPlinth'
  | 'archTrim'
  | 'deepBlue'
  | 'navyDark'
  | 'teal'
  | 'tealLight'
  | 'safetyYellow'
  | 'industrialOrange'
  | 'darkGlass'
  | 'rubber'
  | 'steel'
  | 'darkSteel'
  | 'wood'
  | 'cardboard'
  | 'cardboardDark'
  | 'medicalRed'
  | 'headlight'
  | 'foliage'
  | 'foliageLight'
  | 'bark'
  | 'skin';

let sharedMaterials: Record<MaterialKey, THREE.MeshStandardMaterial> | null = null;

function createMaterial(
  color: number,
  roughness: number,
  metalness: number,
  options?: { flatShading?: boolean; emissive?: number; emissiveIntensity?: number },
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    flatShading: options?.flatShading ?? true,
    emissive: options?.emissive ?? 0x000000,
    emissiveIntensity: options?.emissiveIntensity ?? 0,
  });
}

export function getPalette(): Record<MaterialKey, THREE.MeshStandardMaterial> {
  if (sharedMaterials) {
    return sharedMaterials;
  }

  sharedMaterials = {
    archWhite: createMaterial(0xeef2f6, 0.82, 0.05),
    archLight: createMaterial(0xd9e1ea, 0.85, 0.06),
    archPlinth: createMaterial(0x9aa7b8, 0.88, 0.08),
    archTrim: createMaterial(0x64748b, 0.62, 0.28),
    deepBlue: createMaterial(0x1d4e89, 0.45, 0.2),
    navyDark: createMaterial(0x13294b, 0.5, 0.3),
    teal: createMaterial(0x0f9d9a, 0.42, 0.18),
    tealLight: createMaterial(0x5eead4, 0.25, 0.1, { emissive: 0x14b8a6, emissiveIntensity: 0.4 }),
    safetyYellow: createMaterial(0xf5b700, 0.4, 0.15),
    industrialOrange: createMaterial(0xea6a1f, 0.42, 0.15),
    darkGlass: createMaterial(0x1e293b, 0.15, 0.55, { flatShading: false }),
    rubber: createMaterial(0x22262c, 0.92, 0.05),
    steel: createMaterial(0xcbd5e1, 0.32, 0.72),
    darkSteel: createMaterial(0x475569, 0.45, 0.65),
    wood: createMaterial(0xc89b6e, 0.85, 0.02),
    cardboard: createMaterial(0xd4a875, 0.88, 0.0),
    cardboardDark: createMaterial(0xb88652, 0.88, 0.0),
    medicalRed: createMaterial(0xdc2626, 0.38, 0.1),
    headlight: createMaterial(0xfef3c7, 0.2, 0.1, { emissive: 0xfde68a, emissiveIntensity: 0.5 }),
    foliage: createMaterial(0x2f855a, 0.82, 0.0),
    foliageLight: createMaterial(0x48a876, 0.8, 0.0),
    bark: createMaterial(0x6b4f3a, 0.92, 0.0),
    skin: createMaterial(0xf1c7a6, 0.78, 0.0),
  };

  return sharedMaterials;
}

export interface Transform {
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
}

function makeMatrix(t?: Transform): THREE.Matrix4 {
  const pos = new THREE.Vector3(t?.x ?? 0, t?.y ?? 0, t?.z ?? 0);
  const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(t?.rx ?? 0, t?.ry ?? 0, t?.rz ?? 0, 'XYZ'));
  const scale = new THREE.Vector3(1, 1, 1);
  return new THREE.Matrix4().compose(pos, quat, scale);
}

function mergeGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const normalized: THREE.BufferGeometry[] = [];
  let totalVertices = 0;

  for (const source of geometries) {
    const g = source.index ? source.toNonIndexed() : source;
    if (g !== source) {
      source.dispose();
    }
    if (!g.getAttribute('normal')) {
      g.computeVertexNormals();
    }
    const pos = g.getAttribute('position');
    totalVertices += pos.count;
    normalized.push(g);
  }

  const positions = new Float32Array(totalVertices * 3);
  const normals = new Float32Array(totalVertices * 3);

  let offset = 0;
  for (const g of normalized) {
    const pos = g.getAttribute('position');
    const norm = g.getAttribute('normal');
    const count = pos.count;

    for (let i = 0; i < count; i += 1) {
      const idx = (offset + i) * 3;
      positions[idx] = pos.getX(i);
      positions[idx + 1] = pos.getY(i);
      positions[idx + 2] = pos.getZ(i);
      normals[idx] = norm.getX(i);
      normals[idx + 1] = norm.getY(i);
      normals[idx + 2] = norm.getZ(i);
    }

    offset += count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Collects procedural low-poly primitives and merges them by material
 * so each 3D object renders in a minimal number of draw calls.
 */
export class ModelBuilder {
  private readonly buckets = new Map<MaterialKey, THREE.BufferGeometry[]>();

  addGeometry(mat: MaterialKey, geometry: THREE.BufferGeometry, t?: Transform): this {
    if (t && (t.x || t.y || t.z || t.rx || t.ry || t.rz)) {
      geometry.applyMatrix4(makeMatrix(t));
    }
    let list = this.buckets.get(mat);
    if (!list) {
      list = [];
      this.buckets.set(mat, list);
    }
    list.push(geometry);
    return this;
  }

  /** Box centered at (x, y, z) with dimensions (w, h, d). */
  box(mat: MaterialKey, w: number, h: number, d: number, t?: Transform): this {
    return this.addGeometry(mat, new THREE.BoxGeometry(w, h, d), t);
  }

  /** Box whose bottom rests at yBottom, centered in XZ at (x, z). */
  boxBase(mat: MaterialKey, w: number, h: number, d: number, x: number, yBottom: number, z: number, ry = 0): this {
    return this.box(mat, w, h, d, { x, y: yBottom + h * 0.5, z, ry });
  }

  cylinder(mat: MaterialKey, rTop: number, rBottom: number, height: number, radialSegments: number, t?: Transform): this {
    return this.addGeometry(mat, new THREE.CylinderGeometry(rTop, rBottom, height, radialSegments), t);
  }

  cone(mat: MaterialKey, radius: number, height: number, radialSegments: number, t?: Transform): this {
    return this.addGeometry(mat, new THREE.ConeGeometry(radius, height, radialSegments), t);
  }

  sphere(mat: MaterialKey, radius: number, widthSegments: number, heightSegments: number, t?: Transform): this {
    return this.addGeometry(mat, new THREE.SphereGeometry(radius, widthSegments, heightSegments), t);
  }

  icosahedron(mat: MaterialKey, radius: number, detail: number, t?: Transform): this {
    return this.addGeometry(mat, new THREE.IcosahedronGeometry(radius, detail), t);
  }

  /** Extruded 2D polygon centered along Z (depth). */
  extrudeZ(mat: MaterialKey, points: ReadonlyArray<readonly [number, number]>, depth: number, t?: Transform): this {
    const shape = new THREE.Shape();
    points.forEach(([px, py], index) => {
      if (index === 0) {
        shape.moveTo(px, py);
      } else {
        shape.lineTo(px, py);
      }
    });
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geo.translate(0, 0, -depth * 0.5);
    return this.addGeometry(mat, geo, t);
  }

  /** Vehicle wheel aligned with axle along Z, resting on y = 0 when y = radius. */
  wheelZ(x: number, z: number, radius: number, width: number, rimRatio = 0.52): this {
    this.cylinder('rubber', radius, radius, width, 12, { x, y: radius, z, rx: Math.PI * 0.5 });
    this.cylinder('steel', radius * rimRatio, radius * rimRatio, width + 0.014, 8, { x, y: radius, z, rx: Math.PI * 0.5 });
    return this;
  }

  /** Safety bollard standing on yBottom. */
  bollard(x: number, yBottom: number, z: number, height = 0.34, radius = 0.042): this {
    this.cylinder('safetyYellow', radius, radius, height, 8, { x, y: yBottom + height * 0.5, z });
    this.cylinder('navyDark', radius * 1.04, radius * 1.04, height * 0.16, 8, { x, y: yBottom + height * 0.72, z });
    return this;
  }

  build(name: string): THREE.Group {
    const group = new THREE.Group();
    group.name = name;
    const palette = getPalette();

    for (const [matKey, geometries] of this.buckets.entries()) {
      if (geometries.length === 0) {
        continue;
      }
      const merged = mergeGeometries(geometries);
      const mesh = new THREE.Mesh(merged, palette[matKey]);
      mesh.name = `${name}_${matKey}`;
      mesh.castShadow = matKey !== 'tealLight' && matKey !== 'headlight';
      mesh.receiveShadow = true;
      group.add(mesh);
    }

    this.buckets.clear();
    return group;
  }
}
