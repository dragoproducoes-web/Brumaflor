import { StageRegistry } from './stage-registry.js';
import { createPlatformerAdapter } from './platformer-adapter.js';
import { createTopdownMode } from '../modes/topdown-mode.js';
import { createJetpackMode } from '../modes/jetpack-mode.js';
import { createVehicleTopdownMode } from '../modes/vehicle-topdown-mode.js';
import { createVehicleSideMode } from '../modes/vehicle-side-mode.js';
import { createShipSideMode } from '../modes/ship-side-mode.js';
import { createShipTopdownMode } from '../modes/ship-topdown-mode.js';

/** Registers the built-in stage controllers without changing the legacy game loop. */
export function createBuiltinStageRegistry({ legacyHooks = {} } = {}) {
  const registry = new StageRegistry();
  registry.register('platformer', () => createPlatformerAdapter(legacyHooks));
  registry.register('topdown', () => createTopdownMode());
  registry.register('jetpack', () => createJetpackMode());
  registry.register('vehicle-topdown', () => createVehicleTopdownMode());
  registry.register('vehicle-side', () => createVehicleSideMode());
  registry.register('ship-side', () => createShipSideMode());
  registry.register('ship-topdown', () => createShipTopdownMode());
  return registry;
}
