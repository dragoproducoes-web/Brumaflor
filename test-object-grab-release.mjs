import assert from 'node:assert/strict';
import { ObjectManipulationSystem } from './src/interactions/object-manipulation.js';

const system = new ObjectManipulationSystem({ maxReach: 90 });
const core = system.register({ id: 'core-1', kind: 'mechanism', x: 40, y: 20, w: 20, h: 20, mass: 2, capabilities: { grabbable: true, shakeable: true, throwable: true } });
const player = { x: 0, y: 0, w: 32, h: 48, face: 1 };
assert.equal(core.state, 'available');
assert.equal(system.findTarget(player)?.id, 'core-1');
assert.equal(system.findTarget(player, { lineOfSight: () => false }), null, 'solid occlusion must prevent acquisition');
assert.equal(system.grab(player).ok, true);
assert.equal(system.heldId, 'core-1');
assert.equal(core.state, 'held');
assert.equal(system.grab(player).ok, false, 'only one object may be held');
system.update(1 / 60, { player });
assert.ok(core.x > player.x, 'held object must follow the player hand anchor');
assert.equal(system.release('manual').ok, true);
assert.equal(core.state, 'available');
assert.equal(system.heldId, null);
assert.equal(system.drainEvents().some(event => event.type === 'released' && event.reason === 'manual'), true);

system.register({ id: 'enemy-vulnerable', kind: 'enemy', manipulable: true, vulnerable: true, x: 40, y: 20, w: 20, h: 20, mass: 1, capabilities: { grabbable: true } });
system.register({ id: 'enemy-armored', kind: 'enemy', manipulable: false, vulnerable: true, x: 50, y: 20, w: 20, h: 20, mass: 1, capabilities: { grabbable: false } });
system.register({ id: 'boss', kind: 'enemy', boss: true, x: 60, y: 20, w: 80, h: 80, mass: 30, capabilities: { grabbable: false } });
assert.equal(system.grab(player, 'enemy-vulnerable').ok, true);
system.release('test');
assert.equal(system.grab(player, 'enemy-armored').ok, false);
assert.equal(system.grab(player, 'core-1', { lineOfSight: () => false }).reason, 'occluded', 'explicit target IDs must still respect line of sight');
assert.equal(system.grab(player, 'boss').ok, false);

assert.equal(system.grab(player, 'core-1').ok, true);
system.release('stage-exit');
assert.equal(core.state, 'available', 'stage exit must deterministically release held objects');
console.log('PASS: object acquisition, line-of-sight, single carry slot, vulnerable enemies and deterministic release');
