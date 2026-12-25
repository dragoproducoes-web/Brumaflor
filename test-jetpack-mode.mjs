import assert from 'node:assert/strict';
import { createJetpackBody, stepJetpackPhysics } from './src/physics/jetpack-physics.js';
import { createJetpackMode } from './src/modes/jetpack-mode.js';

const body = createJetpackBody({ x: 30, y: 100, w: 20, h: 30, fuel: 50, maxFuel: 50, thrust: 1800, gravity: 900, horizontalAcceleration: 900, floorY: 300, ceilingY: 0 });
stepJetpackPhysics(body, { thrust: true }, 0.2, { bounds: { width: 400, height: 300 } });
assert.ok(body.y < 100, 'jetpack thrust must accelerate upward');
assert.ok(body.fuel < 50, 'thrust must consume fuel');
const fuelAfterBurn = body.fuel;
stepJetpackPhysics(body, { thrust: false }, 0.2, { bounds: { width: 400, height: 300 } });
assert.ok(body.y > 30, 'gravity must resume when thrust is released');
assert.equal(body.fuel, fuelAfterBurn, 'fuel must not recharge in the air');
body.fuel = 0;
const velocityAtEmpty = body.vy;
stepJetpackPhysics(body, { thrust: true }, 0.1, { bounds: { width: 400, height: 300 } });
assert.ok(body.vy > velocityAtEmpty, 'zero fuel must not produce upward thrust');

const ceiling = createJetpackBody({ x: 50, y: 8, w: 20, h: 20, vy: -500, fuel: 20, gravity: 0, thrust: 1800, ceilingY: 0, floorY: 300 });
stepJetpackPhysics(ceiling, { thrust: true }, 0.1, { bounds: { width: 400, height: 300 } });
assert.ok(ceiling.y >= 0 && ceiling.vy >= 0, 'ceiling collision must prevent escaping the world');
const landed = createJetpackBody({ x: 50, y: 270, w: 20, h: 20, vy: 500, fuel: 0, maxFuel: 50, floorY: 290, gravity: 900, rechargeRate: 25 });
stepJetpackPhysics(landed, {}, 0.2, { bounds: { width: 400, height: 300 } });
assert.equal(landed.grounded, true);
assert.ok(landed.fuel > 0, 'fuel must recharge only after a stable landing');

const mode = createJetpackMode({ player: { x: 20, y: 100, fuel: 20, maxFuel: 20 }, bounds: { width: 400, height: 300 }, qa: true });
await mode.prepare({ id: 'qa-jetpack', mode: 'jetpack', archetype: 'exploration' }, {});
await mode.enter();
mode.update(0.1, { held: action => action === 'thrust' || action === 'moveRight', edge: () => false });
assert.ok(mode.state.player.y < 100 && mode.state.player.x > 20);
const snapshot = mode.serialize();
await mode.restore(snapshot);
assert.equal(mode.state.player.fuel, snapshot.player.fuel);
await mode.pause();
const pausedY = mode.state.player.y;
mode.update(0.2, { held: () => true, edge: () => false });
assert.equal(mode.state.player.y, pausedY);
await mode.exit();

const armedJetpack = createJetpackMode({ player: { x: 20, y: 100 }, bounds: { width: 400, height: 300 }, enemies: [{ id: 'target', x: 70, y: 120, w: 30, h: 60, health: 10 }] });
await armedJetpack.prepare({ id: 'qa-jetpack-armed', mode: 'jetpack', archetype: 'exploration' }, {});
await armedJetpack.enter();
armedJetpack.update(0.2, { held: action => action === 'fire', edge: () => false });
assert.equal(armedJetpack.state.enemies.length, 0, 'jetpack must support combat while flying');
console.log('PASS: jetpack physics, fuel, gravity, landing, combat, pause and snapshot');
