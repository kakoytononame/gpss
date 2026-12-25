import { pathPosition } from './operatingRules';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SceneItem } from './catalog';
import { frameAt, planMotion, type Stop, type Marker, type Phase, type MotionPlan } from './motion';
import type { StationItem, Source } from './line';
import type { Timeline } from './timeline';

interface Size {
  width: number;
  depth: number;
  base: number;
}
type Shape = 'person' | 'parcel' | 'ball';
const colors: Record<Phase, number> = { wait: 0xff9a18, work: 0x00b884, move: 0x0c87f5, exit: 0x00b884, loss: 0xf44342 };
const sides = { front: 0, right: 1, back: 2, left: 3 };

export function position(stop: Stop, size: Size, slot = 0, progress = 0.5) {
  const { item, phase } = stop;
  const style = item.appearance;
  const markerScale = style?.markerScale ?? 1;
  const scale = style?.scale ?? 1;
  const side = phase === 'wait' || phase === 'loss' ? sides[style?.queueSide ?? 'front'] : 0;
  const angle = ((item.turns + side) * Math.PI) / 2;
  const step = 0.45 * markerScale;
  const desired = style?.rowLength ?? 4;
  const depth = ((side % 2 ? size.width : size.depth) * scale) / 2;
  const work = phase === 'work';
  let x = 0,
    y = size.base + 0.025,
    z = depth + step * 0.76;
  if (work && item.kind === 'belt') {
    x = (progress - 0.5) * 2.5 * scale;
    z = 0;
    y = size.base + 0.61 * scale;
  } else if (phase === 'wait' || phase === 'loss') {
    const tray = item.kind === 'queue' && side === 0 && 0.95 * scale >= step;
    const row = tray ? Math.min(desired, Math.max(1, Math.floor((1.92 * scale) / step))) : desired;
    const width = step;
    const rows = tray ? Math.max(1, Math.floor((0.95 * scale) / step)) : 3;
    const place = (i: number) => {
      const bank = Math.floor(i / row);
      const col = bank % 2 ? row - 1 - (i % row) : i % row;
      const level = Math.floor(bank / rows);
      const depthSlot = level % 2 ? rows - 1 - (bank % rows) : bank % rows;
      return new THREE.Vector3(((row - 1) / 2 - col) * width, level * (style?.marker === 'person' ? 0.69 : 0.43) * markerScale, depthSlot * step);
    };
    const offset = place(Math.floor(slot)).lerp(place(Math.ceil(slot)), slot % 1);
    x = offset.x;
    y += offset.y;
    z += offset.z;
    if (tray) {
      z = offset.z - ((rows - 1) * step) / 2;
      y += 0.08 * scale;
    } else if (item.station) {
      z += step * 1.35;
    }
  } else if (phase === 'exit') {
    y += 0.15 * progress;
  }
  if (work && slot > 0) {
    const col = slot % 5;
    x += Math.ceil(col / 2) * (col % 2 ? 1 : -1) * step;
    y += Math.floor(slot / 5) * (style?.marker === 'person' ? 0.69 : 0.43) * markerScale;
    if (item.kind === 'belt') {
      x = (progress - 0.5) * 2.5 * scale;
      z = slot % 3 === 0 ? 0 : slot % 3 === 1 ? step : -step;
      y = size.base + 0.61 * scale + Math.floor(slot / 3) * (style?.marker === 'person' ? 0.69 : 0.43) * markerScale;
    }
  }
  return new THREE.Vector3(item.x + x * Math.cos(angle) + z * Math.sin(angle), y, item.z - x * Math.sin(angle) + z * Math.cos(angle));
}

function travel(a: THREE.Vector3, b: THREE.Vector3, t: number) {
  const height = Math.min(1.05, 0.15 + a.distanceTo(b) * 0.072);
  const p = a.clone().lerp(b, t);
  p.y += 4 * t * (1 - t) * height;
  // Встречные направления расходятся в стороны и сохраняют общие концы.
  const bend = 4 * t * (1 - t) * 0.095;
  p.x -= (b.z - a.z) * bend;
  p.z += (b.x - a.x) * bend;
  return p;
}

function shapeParts(shape: Shape) {
  const box = (w: number, h: number, d: number, y: number) => new THREE.BoxGeometry(w, h, d).translate(0, y, 0);
  const sphere = (radius: number, y: number) => new THREE.SphereGeometry(radius, 12, 8).translate(0, y, 0);
  if (shape === 'person')
    return [
      { g: new THREE.CylinderGeometry(0.098, 0.148, 0.3, 12).translate(0, 0.29, 0) },
      { g: sphere(0.114, 0.547), fixed: 0xffd5a5 },
      { g: mergeGeometries([-0.069, 0.069].map((x) => box(0.095, 0.19, 0.104, 0.095).translate(x, 0, 0))), fixed: 0x16304c },
    ];
  if (shape === 'ball')
    return [{ g: sphere(0.192, 0.2) }, { g: new THREE.TorusGeometry(0.191, 0.018, 6, 16).rotateX(Math.PI / 2).translate(0, 0.2, 0), fixed: 0xffffff }];
  return [{ g: box(0.38, 0.36, 0.38, 0.19) }, { g: mergeGeometries([box(0.073, 0.37, 0.391, 0.19), box(0.392, 0.018, 0.076, 0.375)]), fixed: 0xfff0cc }];
}

// Общая геометрия для всех видимых заявок одного вида.
function makeBatch(scene: THREE.Scene, shape: Shape, capacity: number) {
  const parts = shapeParts(shape).map(({ g, fixed }) => {
    const mesh = new THREE.InstancedMesh(
      g,
      new THREE.MeshStandardMaterial({ color: fixed ?? 0xffffff, roughness: 0.7, emissive: fixed ? 0 : 0x111111 }),
      capacity,
    );
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.count = 0;
    scene.add(mesh);
    return { mesh, fixed };
  });
  const color = new THREE.Color();
  return {
    capacity,
    set(index: number, matrix: THREE.Matrix4, phase: Phase) {
      for (const { mesh, fixed } of parts) {
        mesh.setMatrixAt(index, matrix);
        if (!fixed) mesh.setColorAt(index, color.setHex(colors[phase]));
      }
    },
    finish(count: number) {
      for (const { mesh } of parts) {
        mesh.count = count;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    },
    dispose() {
      for (const { mesh } of parts) {
        scene.remove(mesh);
        mesh.dispose();
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}

export function createTraffic(scene: THREE.Scene, host: HTMLDivElement, camera: THREE.Camera) {
  const batches = new Map<Shape, ReturnType<typeof makeBatch>>();
  const sizes = new Map<number, Size>();
  const pins: { label: HTMLSpanElement; point: THREE.Vector3 }[] = [];
  const marker = new THREE.Object3D();
  const projection = new THREE.Vector3();
  const pathMaterial = new THREE.LineDashedMaterial({ color: 0x0079b5, dashSize: 0.19, gapSize: 0.085, transparent: true, opacity: 0.85 });
  const routes = new THREE.LineSegments(new THREE.BufferGeometry(), pathMaterial);
  const arrowMaterial = new THREE.MeshBasicMaterial({ color: 0x0079b5 });
  const arrows = new THREE.Mesh(new THREE.BufferGeometry(), arrowMaterial);
  scene.add(routes, arrows);
  let cache: { view: Timeline; items: SceneItem[]; source: Source; plan: MotionPlan } | undefined;
  let visiblePins = 0;
  function at(stop: Stop, slot = 0, progress = 0.5) {
    return position(stop, sizes.get(stop.item.id)!, slot, progress);
  }
  function leg(from: Stop, to: Stop, a: THREE.Vector3, b: THREE.Vector3, t: number) {
    const p = from.item.station?.policy;
    if (!p?.speed || from.phase !== 'work') return travel(a, b, t);
    const pos = pathPosition([from.item, ...(p.points ?? []), to.item], t);
    const start = Math.max(0, 1 - 6 * t),
      finish = Math.max(0, 6 * t - 5);
    return new THREE.Vector3(
      pos.x + (a.x - from.item.x) * start + (b.x - to.item.x) * finish,
      a.y + (b.y - a.y) * t + Math.sin(Math.PI * t) * 0.35,
      pos.z + (a.z - from.item.z) * start + (b.z - to.item.z) * finish,
    );
  }
  function paths(links: MotionPlan['links']) {
    const vertices: THREE.Vector3[] = [];
    const tips: THREE.BufferGeometry[] = [];
    for (const [from, to] of links) {
      const a = at(from, 0, 1),
        b = at(to, 0, 0);
      if (a.distanceTo(b) < 0.45 && !from.item.station?.policy?.points?.length) continue;
      a.y += 0.035;
      b.y += 0.035;
      const count = 16 + 8 * (from.item.station?.policy?.points?.length ?? 0);
      const point = (t: number) => leg(from, to, a, b, t);
      for (let i = 0; i < count; i++) vertices.push(point(i / count), point((i + 1) / count));
      const p = point(0.65),
        dir = point(0.67).sub(p).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      tips.push(new THREE.ConeGeometry(0.102, 0.26, 6).applyQuaternion(q).translate(p.x, p.y, p.z));
    }
    routes.geometry.dispose();
    arrows.geometry.dispose();
    routes.geometry = new THREE.BufferGeometry().setFromPoints(vertices);
    arrows.geometry = tips.length ? mergeGeometries(tips) : new THREE.BufferGeometry();
    tips.forEach((g) => g.dispose());
    routes.visible = arrows.visible = !!vertices.length;
    if (vertices.length) routes.computeLineDistances();
  }
  function location(m: Marker) {
    const { stop, from, to, progress, fraction, slot } = m;
    if (stop.phase === 'move') {
      const a = at(from ?? stop, 0, 1);
      if (!to && (stop.item.links?.length ?? 0) > 1) return a;
      return to
        ? leg({ item: stop.item, phase: 'work' }, to, a, at(to, m.targetSlot ?? 0, 0), fraction)
        : travel(a, a.clone().add(new THREE.Vector3(1.65, 0, 0)), fraction);
    }
    const p = at(stop, slot, progress);
    if (stop.phase === 'loss') {
      p.y += 0.52 + progress * 0.48;
      return p;
    }
    if (!to) return p;
    const origin = from ? at(from, 0, 1) : p.clone().add(new THREE.Vector3(-1.35, 0, 0));
    return travel(origin, p, fraction);
  }
  function project(placed: { x: number; y: number; width: number }[], width: number, height: number) {
    for (let i = 0; i < visiblePins; i++) {
      const { point, label } = pins[i];
      projection.copy(point).project(camera);
      const x = ((projection.x + 1) * width) / 2;
      const y = ((1 - projection.y) * height) / 2;
      const w = label.offsetWidth;
      const candidates = [
        [0, 0],
        [0, -19],
        [0, 20],
        [-w, 0],
        [w, 0],
        [-w, -20],
        [w, -20],
      ];
      const offset = candidates.find(
        ([dx, dy]) =>
          x + dx > w / 2 &&
          x + dx < width - w / 2 &&
          y + dy >= 17 &&
          y + dy < height &&
          !placed.some((row) => Math.abs(row.x - x - dx) < (row.width + w) / 2 + 1 && Math.abs(row.y - y - dy) < 19),
      );
      label.style.visibility = offset ? 'visible' : 'hidden';
      if (!offset) continue;
      label.style.left = x + offset[0] + 'px';
      label.style.top = y + offset[1] + 'px';
      placed.push({ x: x + offset[0], y: y + offset[1], width: w });
    }
  }
  function show(items: SceneItem[], view: Timeline, source: Source, time: number, route: StationItem[], guides: boolean) {
    if (!cache || cache.items !== items || cache.view !== view || cache.source !== source) {
      cache = { items, view, source, plan: planMotion(items, route, source, view) };
      paths(cache.plan.links);
    }
    routes.visible = arrows.visible = guides && cache.plan.links.length > 0 && routes.geometry.attributes.position.count > 0;
    const visible = frameAt(cache.plan, time);
    const shapes: Record<Shape, Marker[]> = { person: [], ball: [], parcel: [] };
    for (const m of visible) shapes[m.stop.item.appearance?.marker ?? 'parcel'].push(m);
    visiblePins = 0;
    for (const shape of Object.keys(shapes) as Shape[]) {
      const list = shapes[shape];
      let batch = batches.get(shape);
      if (!batch && !list.length) continue;
      if (!batch || batch.capacity < list.length) {
        batch?.dispose();
        batch = makeBatch(scene, shape, Math.max(32, list.length * 2));
        batches.set(shape, batch);
      }
      for (const [index, m] of list.entries()) {
        const style = m.stop.item.appearance;
        const pos = location(m);
        const vanish = m.stop.phase === 'exit' || m.stop.phase === 'loss' ? Math.min(1, (1 - m.progress) * 4) : 1;
        const scale = (style?.markerScale ?? 1) * vanish;
        marker.position.copy(pos);
        marker.scale.setScalar(scale);
        marker.rotation.y = (m.stop.item.turns * Math.PI) / 2;
        marker.updateMatrix();
        batch.set(index, marker.matrix, m.phase);
        if ((style?.showIds ?? m.phase === 'move') && visiblePins < 32) {
          let pin = pins[visiblePins++];
          if (!pin) {
            const label = document.createElement('span');
            label.className = 'scene-request-id';
            host.append(label);
            pin = { label, point: new THREE.Vector3() };
            pins.push(pin);
          }
          pin.label.hidden = false;
          const text = '№' + m.id;
          if (pin.label.textContent !== text) pin.label.textContent = text;
          pin.point.copy(pos);
          pin.point.y += scale * (shape === 'person' ? 0.72 : 0.46);
        }
      }
      batch.finish(list.length);
    }
    for (let i = visiblePins; i < pins.length; i++) pins[i].label.hidden = true;
  }
  return {
    sizes,
    show,
    project,
    dispose() {
      for (const pin of pins) pin.label.remove();
      for (const batch of batches.values()) batch.dispose();
      scene.remove(arrows, routes);
      routes.geometry.dispose();
      arrows.geometry.dispose();
      pathMaterial.dispose();
      arrowMaterial.dispose();
    },
  };
}
