import assert from 'node:assert/strict';
import { ObjectManipulationSystem } from './src/interactions/object-manipulation.js';

const system = new ObjectManipulationSystem({ maxReach: 100, maxThrowStrength: 1200, maxSpeed: 1200 });
const player = { x: 0, y: 0, w: 32, h: 48, face: 1 };
const light = system.register({ id: 'light-core', kind: 'prop', x: 30, y: 20, w: 10, h: 10, mass: 1, capabilities: { grabbable: true, throwable: true }, physics: { gravity: 0, friction: 0, maxSpeed: 1200 } });
const heavy = system.register({ id: 'heavy-core', kind: 'prop', x: 30, y: 20, w: 10, h: 10, mass: 10, capabilities: { grabbable: true, throwable: true }, physics: { gravity: 0, friction: 0, maxSpeed: 1200 } });
assert.equal(system.grab(player, light.id).ok, true);
const lightThrow = system.throwObject(light.id, { x: 10, y: 0 }, 1000);
assert.equal(lightThrow.ok, true);
assert.equal(lightThrow.vx, 1000, 'direction must be normalized before applying force');
assert.equal(system.grab(player, heavy.id).ok, true);
const heavyThrow = system.throwObject(heavy.id, { x: 1, y: 0 }, 1000);
assert.equal(heavyThrow.vx, 100, 'mass must reduce launch speed');

const swept = system.register({ id: 'swept-core', kind: 'prop', x: 0, y: 100, w: 2, h: 2, mass: 1, capabilities: { grabbable: true, throwable: true }, physics: { gravity: 0, friction: 0, bounce: 0, maxSpeed: 1200 } });
const farPlayer = { x: -20, y: 80, w: 10, h: 20, face: 1 };
assert.equal(system.grab(farPlayer, swept.id).ok, true);
assert.equal(system.throwObject(swept.id, { x: 1, y: 0 }, 1200).ok, true);
system.update(0.1, { solids: [{ id: 'thin-wall', x: 39, y: 99, w: 1, h: 4 }] });
assert.ok(swept.x + swept.w <= 39.001, `fast object tunneled through thin wall; x=${swept.x}`);
assert.ok(system.drainEvents().some(event => event.type === 'impact' && event.solidId === 'thin-wall'));

const striker = system.register({ id: 'striker', kind: 'prop', x: 0, y: 200, w: 16, h: 16, mass: 1, capabilities: { grabbable: true, throwable: true }, physics: { gravity: 0, friction: 0, maxSpeed: 1200 } });
const strikerPlayer = { x: -20, y: 180, w: 10, h: 30, face: 1 };
const target = { id: 'target-1', x: 50, y: 200, w: 20, h: 20 };
const mechanism = { id: 'switch-1', x: 50, y: 200, w: 20, h: 20 };
assert.equal(system.grab(strikerPlayer, striker.id).ok, true);
assert.equal(system.throwObject(striker.id, { x: 1, y: 0 }, 1200).ok, true);
let hitCount = 0;
let mechanismCount = 0;
system.update(0.2, { targets: [target], mechanisms: [mechanism], onHit: () => hitCount++, onMechanismImpact: () => mechanismCount++ });
assert.equal(hitCount, 1, 'one thrown object must damage the same target at most once per throw');
assert.equal(mechanismCount, 1, 'one thrown object must activate the same mechanism at most once per throw');
console.log('PASS: normalized throw, mass-scaled speed, swept collision, one-hit targets and one-shot mechanisms');
