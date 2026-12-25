import type * as THREE from 'three';
import { ModelBuilder } from '../objectsBuilder';
import { buildMaterialsControlModel } from './processMaterialsControl';
import { buildMetalsChemModel } from './processMetalsChem';
import { buildOilGasModel } from './processOilGas';
import { buildUtilitiesModel } from './processUtilities';
import { buildWaterMiningModel } from './processWaterMining';

export function createProcessModel(index: number): THREE.Group {
  const b = new ModelBuilder();
  if (index >= 0 && index < 40) {
    buildOilGasModel(b, index);
  } else if (index >= 40 && index < 80) {
    buildUtilitiesModel(b, index);
  } else if (index >= 80 && index < 120) {
    buildWaterMiningModel(b, index);
  } else if (index >= 120 && index < 160) {
    buildMetalsChemModel(b, index);
  } else if (index >= 160 && index < 200) {
    buildMaterialsControlModel(b, index);
  }
  return b.build('process' + index);
}
