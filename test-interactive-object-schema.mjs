import assert from 'node:assert/strict';
import { INTERACTIVE_OBJECT_STATES, validateInteractiveObject } from './src/interactions/object-schema.js';

const valid = {
  id: 'resonance-core', kind: 'mechanism', x: 120, y: 80, w: 24, h: 24, mass: 2,
  capabilities: { grabbable: true, shakeable: true, throwable: true, activatable: true },
  physics: { gravity: 900, friction: 2, bounce: 0.35, maxSpeed: 900 },
  shake: { chargeRate: 90, chargeThreshold: 100, maxEnergy: 120, decay: 20 },
};
assert.deepEqual(validateInteractiveObject(valid), { valid: true, errors: [] });
assert.ok(INTERACTIVE_OBJECT_STATES.includes('held'));
assert.equal(validateInteractiveObject({ ...valid, id: '' }).valid, false);
assert.equal(validateInteractiveObject({ ...valid, mass: -1 }).valid, false);
assert.equal(validateInteractiveObject({ ...valid, w: 0 }).valid, false);
assert.equal(validateInteractiveObject({ ...valid, capabilities: { grabbable: false, shakeable: true } }).valid, false);
assert.equal(validateInteractiveObject({ ...valid, capabilities: { grabbable: true, throwable: true } }).valid, true);
assert.equal(validateInteractiveObject({ ...valid, capabilities: { grabbable: 'yes' } }).valid, false);
assert.equal(validateInteractiveObject({ ...valid, physics: { bounce: 1.5 } }).valid, false);
assert.equal(validateInteractiveObject({ ...valid, kind: 'enemy', boss: true, capabilities: { grabbable: true } }).valid, false);
assert.equal(validateInteractiveObject({ ...valid, kind: 'enemy', manipulable: true, vulnerable: true, capabilities: { grabbable: true } }).valid, true);
assert.equal(validateInteractiveObject({ ...valid, onActivate: () => {} }).valid, false, 'definitions must reject runtime callbacks');
const cyclic = { ...valid }; cyclic.metadata = { parent: cyclic };
assert.equal(validateInteractiveObject(cyclic).valid, false, 'definitions must reject circular runtime references');
console.log('PASS: interactive object schemas validate geometry, mass, capabilities, physics and vulnerable enemies');
