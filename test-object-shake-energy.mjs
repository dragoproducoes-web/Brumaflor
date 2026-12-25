import assert from 'node:assert/strict';
import { ObjectManipulationSystem } from './src/interactions/object-manipulation.js';

const system = new ObjectManipulationSystem({ maxReach: 100, maxDelta: 0.25 });
const object = system.register({
  id: 'resonance-cell', kind: 'mechanism', x: 30, y: 20, w: 20, h: 20, mass: 1,
  capabilities: { grabbable: true, shakeable: true, throwable: true },
  shake: { chargeRate: 300, chargeThreshold: 60, maxEnergy: 80, decay: 20 },
});
const player = { x: 0, y: 0, w: 32, h: 48, face: 1 };
assert.equal(system.grab(player, object.id).ok, true);

const partial = system.shake(object.id, 0.5, 0.5);
assert.equal(partial.ok, true);
assert.equal(partial.energy, 37.5, 'large dt must be capped to the configured simulation delta');
assert.equal(partial.charged, false);
system.update(0.2, { player });
system.update(0.2, { player });
assert.equal(object.energy, 33.5, 'idle held object must decay its energy');

const charged = system.shake(object.id, 1, 0.7);
assert.equal(charged.ok, true);
assert.equal(charged.charged, true);
assert.equal(object.state, 'charged');
assert.equal(object.energy, 80, 'energy must clamp to maxEnergy');
const chargedAgain = system.shake(object.id, 1, 0.7);
assert.equal(chargedAgain.charged, false, 'charge reward must fire only once per object lifecycle');
assert.equal(object.energy, 80);
const events = system.drainEvents();
assert.equal(events.filter(event => event.type === 'charged').length, 1);
assert.equal(events.filter(event => event.type === 'shaken').length, 3);
assert.equal(system.shake(object.id, 1, -0.1).reason, 'invalid-impulse');

const nonShakeable = system.register({ id: 'stone', kind: 'prop', x: 10, y: 10, w: 16, h: 16, mass: 5, capabilities: { grabbable: true } });
system.release();
assert.equal(system.grab(player, nonShakeable.id).ok, true);
assert.equal(system.shake(nonShakeable.id, 1, 0.1).reason, 'not-shakeable');
assert.equal(system.shake(nonShakeable.id, 1, -1).reason, 'not-shakeable');
console.log('PASS: shake energy accumulation, dt cap, decay, threshold, clamping and one-shot charge event');
