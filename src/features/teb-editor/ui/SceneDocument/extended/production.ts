import type * as THREE from 'three';
import { ModelBuilder } from '../objectsBuilder';
import { buildProductionGroup1 } from './productionGroup1';
import { buildProductionGroup2 } from './productionGroup2';
import { buildProductionGroup3 } from './productionGroup3';
import { buildProductionGroup4 } from './productionGroup4';
import { buildProductionGroup5 } from './productionGroup5';

export function createProductionModel(index: number): THREE.Group {
  const b = new ModelBuilder();
  if (index >= 0 && index < 40) {
    buildProductionGroup1(b, index);
  } else if (index >= 40 && index < 80) {
    buildProductionGroup2(b, index);
  } else if (index >= 80 && index < 120) {
    buildProductionGroup3(b, index);
  } else if (index >= 120 && index < 160) {
    buildProductionGroup4(b, index);
  } else if (index >= 160 && index < 200) {
    buildProductionGroup5(b, index);
  } else {
    throw new RangeError(`Unsupported production model index: ${index}`);
  }
  return b.build(`production${index}`);
}
