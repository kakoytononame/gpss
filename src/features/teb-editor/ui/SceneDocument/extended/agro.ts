import type * as THREE from 'three';
import { ModelBuilder } from '../objectsBuilder';
import { AGRO_BAKERY_SWEET_BUILDERS } from './agroBakerySweet';
import { AGRO_BREW_KITCHEN_BUILDERS } from './agroBrewKitchen';
import { AGRO_DAIRY_OIL_SUGAR_BUILDERS } from './agroDairyOilSugar';
import { AGRO_FIELD_BUILDERS } from './agroField';
import { type AgroPartBuilder } from './agroHelpers';
import { AGRO_LIVESTOCK_BUILDERS } from './agroLivestock';

const AGRO_BUILDERS: ReadonlyArray<AgroPartBuilder> = [
  ...AGRO_FIELD_BUILDERS,
  ...AGRO_LIVESTOCK_BUILDERS,
  ...AGRO_DAIRY_OIL_SUGAR_BUILDERS,
  ...AGRO_BAKERY_SWEET_BUILDERS,
  ...AGRO_BREW_KITCHEN_BUILDERS,
];

export function createAgroModel(index: number): THREE.Group {
  const b = new ModelBuilder();
  const build = AGRO_BUILDERS[index];
  if (build) {
    build(b);
  } else {
    AGRO_BUILDERS[0](b);
  }
  return b.build(`agro${index}`);
}
