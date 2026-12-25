import type * as THREE from 'three';
import { ModelBuilder } from './objectsBuilder';
import { createFactory, createHospital, createWarehouse } from './objectsBuildings';
import { createBelt, createMachine, createPallet, createRack, createRobot } from './objectsMachinery';
import { createCounter, createFuel, createGate, createPeople, createTree } from './objectsSite';
import { createCar, createForklift, createTruck } from './objectsVehicles';

export const OBJECT_KINDS = [
  'factory',
  'machine',
  'robot',
  'belt',
  'rack',
  'forklift',
  'truck',
  'pallet',
  'counter',
  'people',
  'hospital',
  'fuel',
  'car',
  'gate',
  'tree',
  'warehouse',
] as const;

export type ObjectKind = (typeof OBJECT_KINDS)[number];

const BUILDERS: Record<ObjectKind, () => THREE.Group> = {
  factory: createFactory,
  machine: createMachine,
  robot: createRobot,
  belt: createBelt,
  rack: createRack,
  forklift: createForklift,
  truck: createTruck,
  pallet: createPallet,
  counter: createCounter,
  people: createPeople,
  hospital: createHospital,
  fuel: createFuel,
  car: createCar,
  gate: createGate,
  tree: createTree,
  warehouse: createWarehouse,
};

function createFallback(kind: string): THREE.Group {
  const b = new ModelBuilder();
  b.boxBase('archPlinth', 1.1, 0.08, 1.1, 0, 0, 0);
  b.boxBase('archWhite', 0.88, 0.72, 0.88, 0, 0.08, 0);
  b.box('teal', 0.92, 0.12, 0.92, { x: 0, y: 0.78, z: 0 });
  return b.build(kind || 'object');
}

/**
 * Creates a procedural low-poly Three.js 3D object for the requested kind.
 * Coordinate conventions: Y up, base at y = 0, centered in XZ, facade on +Z, vehicles/belt along +X.
 */
export function createObject(kind: string): THREE.Group {
  const normalized = kind.trim().toLowerCase() as ObjectKind;
  const builder = BUILDERS[normalized];
  if (builder) {
    return builder();
  }
  return createFallback(kind);
}
