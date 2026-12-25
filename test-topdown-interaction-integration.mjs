import assert from 'node:assert/strict';
import { createTopdownMode } from './src/modes/topdown-mode.js';

const mode = createTopdownMode({
  player: { x: 20, y: 20, w: 28, h: 28 },
  bounds: { width: 500, height: 300 },
  enemies: [{ id: 'target', x: 150, y: 20, w: 28, h: 28, health: 25, reward: 100 }],
  interactiveObjects: [{
    id: 'resonant-core', kind: 'resonant-core', x: 60, y: 20, w: 20, h: 20, mass: 1,
    capabilities: { grabbable: true, shakeable: true, throwable: true },
    shake: { chargeRate: 100, chargeThreshold: 20, maxEnergy: 100, decay: 0 },
    throwDamage: 30, persistent: true,
  }],
});

await mode.prepare({ id: 'qa-interaction', mode: 'topdown', archetype: 'exploration' });
await mode.enter();
const input = {
  held: () => false,
  edge: action => action === 'grab',
  pointerAim: { x: 400, y: 30 },
};
mode.update(1 / 60, input);
assert.equal(mode.state.interactiveObjects[0].state, 'held', 'grab action must attach a nearby object');
assert.equal(mode.state.interactiveObjects[0].x, mode.state.player.x + mode.state.player.w + 5, 'held object must follow the actor');
input.edge = action => false;
input.held = action => action === 'shake';
mode.update(0.25, input);
assert.equal(mode.state.interactiveObjects[0].state, 'charged', 'shake action must accumulate and charge the object');
const snapshot = mode.serialize();
assert.equal(snapshot.interactionSnapshot.objects[0].state, 'charged', 'persistent interaction state must be serialized without runtime references');
input.edge = action => action === 'throw';
input.held = () => false;
mode.update(0.12, input);
assert.equal(mode.state.interactiveObjects[0].state, 'thrown', 'throw action must release the charged object into physics');
assert.equal(mode.state.enemies.length, 0, 'thrown object must damage a target along its swept trajectory');
await mode.restore(snapshot);
assert.equal(mode.state.interactiveObjects[0].state, 'charged', 'charged object state must survive restore');
await mode.dispose();
console.log('PASS: top-down GRAB → SHAKE → THROW integration, swept hit, and persistent interaction restore');
