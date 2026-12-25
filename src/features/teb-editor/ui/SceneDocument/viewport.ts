import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { catalog, demoLabels, itemTitle, supportHeight, type Kind, type SceneItem } from './catalog';
import { modelFor } from './models';
import { bindingFor } from './playback';
import { lineBinding, type Source, type StationItem } from './line';
import { reading, formatValue, type Timeline } from './timeline';
import { createTraffic } from './traffic';

const previews = new Map<Kind, string>();

function lighting(world: THREE.Scene) {
  const sun = new THREE.DirectionalLight(0xfff6e8, 2.25);
  sun.position.set(-6, 13, 8);
  world.add(new THREE.HemisphereLight(0xffffff, 0xb6c9df, 1.9), sun);
  return sun;
}

function thumbnail(renderer: THREE.WebGLRenderer, object: THREE.Group) {
  const world = new THREE.Scene();
  lighting(world);
  const bounds = new THREE.Box3().setFromObject(object);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const half = Math.max(size.y * 0.85 + size.z * 0.3, size.x * 0.46 + size.z * 0.26);
  const camera = new THREE.OrthographicCamera(-half * 1.35, half * 1.35, half, -half, 0.1, 80);
  camera.position.set(6, 5, 10).add(center);
  camera.lookAt(center);
  world.add(object);
  renderer.render(world, camera);
  world.remove(object);
  return renderer.domElement.toDataURL();
}

export function createThumbnails() {
  let renderer: THREE.WebGLRenderer | undefined;
  return {
    get(kind: Kind) {
      const cached = previews.get(kind);
      if (cached) return cached;
      if (!renderer) {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(144, 106, false);
      }
      const model = modelFor(kind);
      const url = thumbnail(renderer, model);
      model.traverse((node) => {
        if (node instanceof THREE.Mesh) node.geometry.dispose();
      });
      previews.set(kind, url);
      return url;
    },
    dispose() {
      renderer?.dispose();
      renderer?.forceContextLoss();
    },
  };
}

function disposeMeshes(root: THREE.Object3D) {
  root.traverse((node) => {
    if (node instanceof THREE.Mesh || node instanceof THREE.Line) {
      node.geometry.dispose();
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const m of materials) m.dispose();
    }
  });
}

interface Display {
  originalHeight: number;
  root: THREE.Group;
  label: HTMLSpanElement;
  height: number;
  tokens: THREE.Mesh[];
}

export function createViewport(host: HTMLDivElement, select: (id: number | null) => void, move: (id: number, x: number, z: number) => void, drop: () => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', '3D-макет системы');
  host.append(canvas);
  const originals = new Map<Kind, THREE.Group>();
  function original(kind: Kind) {
    let model = originals.get(kind);
    if (!model) {
      model = modelFor(kind);
      originals.set(kind, model);
    }
    return model;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const sun = lighting(scene);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.1, far: 40 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.0002;
  const base = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.36, 12.2), new THREE.MeshStandardMaterial({ color: 0xc2d0db }));
  base.position.y = -0.19;
  base.receiveShadow = true;
  const grid = new THREE.GridHelper(16, 16, 0x9badbe, 0x9badbe);
  grid.scale.z = 0.75;
  grid.material.opacity = 0.47;
  grid.material.transparent = true;
  scene.add(base, grid);
  const camera = new THREE.OrthographicCamera(-10, 10, 7, -7, 0.1, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minZoom = 0.5;
  controls.maxZoom = 6;
  controls.screenSpacePanning = false;
  const displays = new Map<number, Display>();
  // Отдельный слой с той же камерой сохраняет глубину между заявками,
  // но не позволяет соседнему оборудованию перекрыть очередь.
  const overlay = new THREE.Scene();
  lighting(overlay);
  const traffic = createTraffic(overlay, host, camera);
  const outline = new THREE.Box3Helper(new THREE.Box3(), 0x0065ba);
  outline.visible = false;
  scene.add(outline);
  const token = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.37, 0.37), new THREE.MeshStandardMaterial({ color: 0xff9f26 }));
  const signal = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: 0x00ff9a }));
  const v = new THREE.Vector3();
  function draw() {
    renderer.render(scene, camera);
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(overlay, camera);
    renderer.autoClear = true;
    const placed: { x: number; y: number; width: number }[] = [];
    const width = host.clientWidth,
      height = host.clientHeight;
    for (const view of displays.values()) {
      if (!view.label.textContent) continue;
      v.copy(view.root.position);
      v.y += view.height + 0.13;
      v.project(camera);
      const x = ((v.x + 1) * width) / 2;
      let y = ((1 - v.y) * height) / 2;
      const w = view.label.offsetWidth;
      const gap = view.label.offsetHeight + 3;
      const neighbours = placed.filter((row) => Math.abs(row.x - x) < (row.width + w) / 2 + 3);
      for (const row of neighbours.sort((a, b) => b.y - a.y)) {
        if (Math.abs(row.y - y) < gap) y = row.y - gap;
      }
      const top = gap + (width < 620 && x + w / 2 > width - 245 ? 36 : 0);
      if (y < top && v.y < 1) {
        y = top;
        for (const row of neighbours.reverse()) if (Math.abs(row.y - y) < gap) y = row.y + gap;
      }
      placed.push({ x, y, width: w });
      view.label.style.left = x + 'px';
      view.label.style.top = y + 'px';
    }
    traffic.project(placed, width, height);
  }
  function home() {
    camera.zoom = 1;
    controls.target.set(0, 0.65, 0);
    camera.position.set(9, 13, 21);
    camera.updateProjectionMatrix();
    controls.update();
    draw();
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const scale = Math.max(21 / w, 12.8 / h) / 2;
    Object.assign(camera, { left: -w * scale, right: w * scale, top: h * scale, bottom: -h * scale });
    camera.updateProjectionMatrix();
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  home();
  resize();
  controls.addEventListener('change', draw);

  const ray = new THREE.Raycaster();
  let connector: ((id: number | null) => void) | null = null;
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let dragged: { id: number; offset: THREE.Vector3; pointer: number } | undefined;
  function ground(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((event.clientX - rect.left) * 2) / rect.width - 1, 1 - ((event.clientY - rect.top) * 2) / rect.height), camera);
    return ray.ray.intersectPlane(plane, new THREE.Vector3());
  }
  function down(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary || event.shiftKey) return;
    const point = ground(event);
    if (!point) return;
    const hit = ray.intersectObjects(
      Array.from(displays.values(), (d) => d.root),
      true,
    )[0];
    if (!hit) {
      if (!connector) select(null);
      return;
    }
    let root = hit.object;
    while (root.parent && root.parent !== scene) root = root.parent;
    if (connector) {
      event.stopImmediatePropagation();
      connector(root.userData.id);
      return;
    }
    select(root.userData.id);
    dragged = { id: root.userData.id, offset: root.position.clone().sub(point), pointer: event.pointerId };
    controls.enabled = false;
    canvas.setPointerCapture(event.pointerId);
  }
  function drag(event: PointerEvent) {
    if (dragged?.pointer !== event.pointerId) return;
    const p = ground(event)?.add(dragged.offset);
    if (!p) return;
    move(dragged.id, THREE.MathUtils.clamp(Math.round(p.x * 4) / 4, -7.5, 7.5), THREE.MathUtils.clamp(Math.round(p.z * 4) / 4, -5.5, 5.5));
  }
  function up(event: PointerEvent) {
    if (event.pointerId !== dragged?.pointer) return;
    dragged = undefined;
    drop();
    controls.enabled = true;
  }
  canvas.addEventListener('pointerdown', down, true);
  canvas.addEventListener('pointermove', drag);
  canvas.addEventListener('lostpointercapture', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerup', up);

  function arrange(items: SceneItem[], selected: number | null) {
    for (const [id, d] of displays) {
      if (items.some((i) => i.id === id && i.kind === d.root.userData.kind)) continue;
      d.label.remove();
      scene.remove(d.root);
      traffic.sizes.delete(id);
      displays.delete(id);
    }
    outline.visible = false;
    for (const item of items) {
      let d = displays.get(item.id);
      if (!d) {
        const root = original(item.kind).clone();
        root.userData = { id: item.id, kind: item.kind };
        const bounds = new THREE.Box3().setFromObject(root);
        const height = bounds.max.y;
        const extent = bounds.getSize(new THREE.Vector3());
        traffic.sizes.set(item.id, { width: extent.x, depth: extent.z, base: 0 });
        const label = document.createElement('span');
        label.className = 'scene-label';
        label.addEventListener('click', () => connector?.(item.id));
        host.append(label);
        const tokens: THREE.Mesh[] = [];
        if (item.kind === 'queue' || item.kind === 'belt' || item.kind === 'machine') {
          for (let n = 0; n < (item.kind === 'queue' ? 8 : 1); n++) {
            const t = item.kind === 'machine' ? signal.clone() : token.clone();
            if (item.kind === 'machine') t.position.set(0.36, 1.86, -0.32);
            else t.position.set(0.7 - (n % 4) * 0.47, 0.27 + Math.floor(n / 4) * 0.39, 0);
            t.visible = false;
            tokens.push(t);
            root.add(t);
          }
        }
        scene.add(root);
        d = { root, originalHeight: height, height, label, tokens };
        displays.set(item.id, d);
      }
      const y = supportHeight(item, items);
      traffic.sizes.get(item.id)!.base = y;
      const scale = item.appearance?.scale ?? 1;
      d.root.scale.copy(original(item.kind).scale).multiplyScalar(scale);
      d.height = d.originalHeight * scale;
      d.root.position.set(item.x, y, item.z);
      d.root.rotation.y = (item.turns * Math.PI) / 2;
      if (item.id === selected) {
        outline.box.setFromObject(d.root).expandByScalar(0.04);
        outline.visible = true;
      }
    }
    renderer.shadowMap.needsUpdate = true;
    draw();
  }

  function show(
    items: SceneItem[],
    view: Timeline,
    source: Source,
    time: number,
    route: StationItem[],
    guides: boolean,
    connecting: boolean,
    from: number | null,
  ) {
    traffic.show(items, view, source, time, route, guides);
    for (const item of items) {
      const d = displays.get(item.id);
      if (!d) continue;
      const key = (source === 'line' ? lineBinding(item, route) : bindingFor(item, source === 'demo')) ?? '';
      const current = reading(view, key, time);
      const name =
        source === 'line'
          ? item.station
            ? 'Этап ' + item.station.order
            : key === 'queue:INPUT'
              ? 'Вход'
              : item.observe === -1
                ? 'Выпуск'
                : 'Очередь'
          : source === 'demo' && item.stage
            ? demoLabels[item.stage]
            : (view.blocks.get(key) ?? view.data.get(key)?.Name);
      const title = item.title?.trim() || name;
      const waiting = source === 'line' && item.station ? reading(view, 'queue:WAIT' + item.station.order, time) : null;
      const active = !!item.station || item.observe !== undefined || item.id === from || item.kind === 'entry' || item.kind === 'exit' || item.kind === 'queue';
      const label = connecting
        ? active || items.length <= 6
          ? itemTitle(item)
          : ''
        : item.appearance?.hideLabel
          ? ''
          : current
            ? title + ' · ' + formatValue(current.value) + (waiting ? ' / ждут ' + waiting.value : '')
            : item.title?.trim() || '';
      if (d.label.textContent !== label) {
        d.label.textContent = label;
        d.label.title = catalog[item.kind][0];
      }
      d.label.dataset.active = String(!!current && current.value > 0);
      d.tokens.forEach((t, n) => {
        t.visible = (!view.available || item.kind === 'machine') && !!current && current.value > n;
        if (item.kind === 'belt' && current) t.position.set((current.progress - 0.5) * 2.6, 0.8, 0);
      });
    }
    draw();
  }

  return {
    setConnector(handler: ((id: number | null) => void) | null) {
      connector = handler;
    },
    arrange,
    show,
    home,
    zoom(factor: number) {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, controls.minZoom, controls.maxZoom);
      camera.updateProjectionMatrix();
      draw();
    },
    dispose() {
      observer.disconnect();
      controls.dispose();
      canvas.removeEventListener('pointerdown', down, true);
      canvas.removeEventListener('pointermove', drag);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('lostpointercapture', up);
      for (const d of displays.values()) {
        d.label.remove();
        scene.remove(d.root);
      }
      originals.forEach(disposeMeshes);
      traffic.dispose();
      disposeMeshes(scene);
      disposeMeshes(token);
      disposeMeshes(signal);
      sun.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
