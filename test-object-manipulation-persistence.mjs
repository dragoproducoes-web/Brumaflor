import assert from 'node:assert/strict';
import { ObjectManipulationSystem } from './src/interactions/object-manipulation.js';

const definition = {
  id: 'persistent-puzzle-core', kind: 'mechanism', x: 40, y: 20, w: 20, h: 20, mass: 3, durability: 6,
  capabilities: { grabbable: true, shakeable: true, throwable: true, activatable: true },
  shake: { chargeRate: 200, chargeThreshold: 20, maxEnergy: 100, decay: 10 },
};
const player = { x: 0, y: 0, w: 32, h: 48, face: 1 };
const source = new ObjectManipulationSystem();
const core = source.register(definition);
source.grab(player, core.id);
source.shake(core.id, 1, 0.2);
core.durability = 4;
source.release('save');
const snapshot = source.serialize();
assert.deepEqual(JSON.parse(JSON.stringify(snapshot)), snapshot, 'snapshot must contain only serializable data');
assert.equal(snapshot.objects.length, 1);
assert.equal(snapshot.objects[0].state, 'charged');
assert.equal(snapshot.objects[0].energy, 40);
assert.equal(snapshot.objects[0].durability, 4);

const target = new ObjectManipulationSystem();
const restoredCore = target.register(definition);
target.restore(snapshot);
assert.equal(restoredCore.state, 'charged');
assert.equal(restoredCore.energy, 40);
assert.equal(restoredCore.durability, 4);
assert.equal(target.heldId, null, 'held transient state must not survive restore');
assert.deepEqual(target.drainEvents(), [], 'restore must not leak a synthetic release event');
assert.equal(target.grab(player, restoredCore.id).ok, true);
target.shake(restoredCore.id, 1, 0.2);
assert.equal(target.drainEvents().filter(event => event.type === 'charged').length, 0, 'restored charged object must not reward twice');

const transient = new ObjectManipulationSystem();
transient.register({ ...definition, id: 'temporary-object', persistent: false });
transient.register({ ...definition, id: 'thrown-object' });
const transientPlayer = { x: -10, y: 0, w: 32, h: 48, face: 1 };
transient.grab(transientPlayer, 'thrown-object');
transient.throwObject('thrown-object', { x: 1, y: 0 }, 600);
const transientSnapshot = transient.serialize();
assert.equal(transientSnapshot.objects.length, 1, 'nonpersistent objects must be omitted');
assert.equal(transientSnapshot.objects[0].id, 'thrown-object');
assert.equal(transientSnapshot.objects[0].state, 'available', 'transient thrown motion must restore as a stable available object');
console.log('PASS: persistent puzzle state serializes/restores without runtime references, held state or duplicate charge rewards');
