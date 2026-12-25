import { catalog, type Kind } from './catalog';
import { createEnergyModel } from './energyModels';
import { createBusinessModel } from './businessModels';
import { createFoodModel } from './foodModels';
import { createIndustryModel } from './industryModels';
import { createObject, OBJECT_KINDS } from './objects';
import { ModelBuilder } from './objectsBuilder';
import { createInfrastructure } from './infraModels';
import { createAgroModel } from './extended/agro';
import { createProcessModel } from './extended/process';
import { createProductionModel } from './extended/production';
import { createServiceModel } from './extended/service';
import { Box3, Vector3, type Group } from 'three';

const factories = { agro: createAgroModel, process: createProcessModel, production: createProductionModel, service: createServiceModel };

function fitEquipment(group: Group) {
  const bounds = new Box3().setFromObject(group);
  const size = bounds.getSize(new Vector3());
  const scale = Math.min(1, 3.8 / size.x, 2.95 / size.z, 4 / size.y);
  const center = bounds.getCenter(new Vector3()).setY(bounds.min.y);
  // Сохраняем начало координат группы в точке установки при перемещении и повороте.
  group.children.forEach((child) => child.position.sub(center));
  group.scale.setScalar(scale);
  return group;
}

export function modelFor(kind: Kind) {
  const entry = catalog[kind];
  if (entry.length === 4) return fitEquipment(factories[entry[2]](entry[3]));
  const pack = entry[2];
  if (pack === 'energy') return createEnergyModel(kind);
  if (pack === 'food') return createFoodModel(kind);
  if (pack === 'business') return createBusinessModel(kind);
  if (pack === 'industry') return createIndustryModel(kind);
  if (OBJECT_KINDS.some((k) => k === kind)) return createObject(kind);
  const b = new ModelBuilder();
  switch (kind) {
    case 'entry':
    case 'exit': {
      const color = kind === 'entry' ? 'teal' : 'industrialOrange';
      for (const z of [-0.7, 0.7]) {
        b.boxBase('navyDark', 0.48, 0.13, 0.4, 0, 0, z);
        b.boxBase('archWhite', 0.31, 1.56, 0.24, 0, 0.13, z);
        b.boxBase(color, 0.33, 0.32, 0.26, 0, 0.98, z);
      }
      b.boxBase(color, 0.44, 0.28, 1.8, 0, 1.69, 0);
      if (kind === 'exit') {
        for (let row = 0; row < 2; row++) {
          for (let column = 0; column < 8; column++) {
            const tile = (row + column) % 2 ? 'archWhite' : 'navyDark';
            b.boxBase(tile, 0.22, 0.022, 0.2, 0.11 + row * 0.22, 1.97, (column - 3.5) * 0.2);
            b.boxBase(tile, 0.045, 0.12, 0.2, 0.225, 1.71 + row * 0.12, (column - 3.5) * 0.2);
          }
        }
        for (const z of [-0.7, 0.7]) b.bollard(0.78, 0, z, 0.62, 0.082);
      }
      b.extrudeZ(
        color,
        [
          [-0.85, -0.16],
          [0.27, -0.16],
          [0.27, -0.42],
          [0.94, 0],
          [0.27, 0.42],
          [0.27, 0.16],
          [-0.85, 0.16],
        ],
        0.1,
        { rx: -Math.PI / 2, y: 0.08 },
      );
      break;
    }
    case 'queue':
      b.boxBase('archPlinth', 2.1, 0.07, 1.1, 0, 0, 0);
      for (const z of [-0.49, 0.49]) {
        for (const x of [-0.96, 0, 0.96]) {
          b.cylinder('steel', 0.055, 0.055, 0.65, 10, { x, y: 0.39, z });
          b.cylinder('navyDark', 0.09, 0.09, 0.1, 10, { x, y: 0.74, z });
        }
        b.box('teal', 2, 0.12, 0.04, { y: 0.67, z });
      }
      break;
    case 'buffer':
      b.boxBase('navyDark', 1.8, 0.18, 1.3, 0, 0, 0);
      for (const x of [-0.83, 0.83]) b.boxBase('teal', 0.14, 0.91, 1.3, x, 0.18, 0);
      for (const z of [-0.6, 0.6]) for (const y of [0.26, 0.5, 0.74, 0.98]) b.box('archWhite', 1.6, 0.14, 0.08, { y, z });
      break;
    case 'split':
      b.cylinder('navyDark', 1, 1.06, 0.22, 12, { y: 0.11 });
      b.box('safetyYellow', 0.85, 0.07, 0.17, { x: -0.43, y: 0.24 });
      for (const sign of [-1, 1]) {
        b.box('safetyYellow', 0.71, 0.07, 0.17, { x: 0.21, y: 0.24, z: 0.24 * sign, ry: (-sign * Math.PI) / 4 });
        b.cone('safetyYellow', 0.23, 0.42, 4, { x: 0.54, y: 0.26, z: 0.54 * sign, rz: -Math.PI / 2, ry: (-sign * Math.PI) / 4 });
      }
      break;
    case 'control':
      b.boxBase('archPlinth', 1.6, 0.14, 1.42, 0, 0, 0);
      b.boxBase('archWhite', 1.44, 0.85, 1.28, 0, 0.14, 0);
      b.boxBase('darkGlass', 1.42, 0.68, 1.26, 0, 0.99, 0);
      for (const x of [-0.68, 0.68, 0]) b.boxBase('steel', 0.08, 0.7, 1.31, x, 0.98, 0);
      b.boxBase('deepBlue', 1.68, 0.19, 1.52, 0, 1.67, 0);
      b.boxBase('safetyYellow', 1.2, 0.09, 0.17, 0, 0.89, 0.69);
      b.cylinder('tealLight', 0.12, 0.13, 0.22, 10, { y: 1.97 });
      break;
    default:
      return createInfrastructure(kind);
  }
  return b.build(kind);
}
