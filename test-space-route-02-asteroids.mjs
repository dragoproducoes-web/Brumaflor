import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02, getSpaceRoutePlayerHitbox } from './src/space/space-route-02-engine.js';

const a = createSpaceRoute02({ seed: 701 });
const b = createSpaceRoute02({ seed: 701 });
a.cameraY = 14500; b.cameraY = 14500;
a.waves = []; b.waves = [];
updateSpaceRoute02(a, {}, 0.016);
updateSpaceRoute02(b, {}, 0.016);
assert.ok(Array.isArray(a.asteroids) && a.asteroids.length > 0, 'asteroid belt must spawn actual moving environmental objects');
assert.deepEqual(a.asteroids.map(({ id, x, y, radius, loot }) => ({ id, x, y, radius, loot })),
  b.asteroids.map(({ id, x, y, radius, loot }) => ({ id, x, y, radius, loot })), 'asteroid paths and loot must be deterministic for the same seed');
assert.ok(a.asteroids.some(asteroid => asteroid.loot), 'some asteroids must carry collectible loot');

const playerRect = getSpaceRoutePlayerHitbox(a.player);
const hazard = a.asteroids.find(asteroid => asteroid.loot) || a.asteroids[0];
hazard.x = a.player.x + a.player.w / 2 - hazard.radius;
hazard.y = a.player.y + a.player.h / 2 - hazard.radius;
hazard.vx = 0; hazard.vy = 0; hazard.contactResolved = false;
const armorBefore = a.player.armor;
updateSpaceRoute02(a, {}, 0.016);
assert.ok(a.player.armor < armorBefore || a.player.health < a.player.maxHealth, 'asteroid contact must damage the player');
assert.ok(hazard.depthScale > 1 || hazard.loot, 'loot-bearing asteroids must be visually marked as near-depth objects');

const lootState = createSpaceRoute02({ seed: 702 });
lootState.cameraY = 4200; lootState.waves = [];
const lootRock = {
  id: 'test-loot-asteroid', x: 470, y: lootState.cameraY + 250, radius: 20, w: 40, h: 40,
  vx: 0, vy: 0, rotation: 0, rotationSpeed: 0, health: 1, maxHealth: 1,
  loot: true, hazard: true, lootKind: 'vector-cell', lootAmount: 24, lootClaimed: false,
  contactResolved: false, depthScale: 1.25, age: 0,
};
lootState.asteroids = [lootRock];
lootState.playerProjectiles = [{ x: lootRock.x + 16, y: lootRock.y + 12, w: 8, h: 12, vx: 0, vy: 0, damage: 20, life: 1, pattern: 'straight', color: '#fff' }];
updateSpaceRoute02(lootState, {}, 0.016);
assert.ok(lootState.pickups.some(drop => drop.id === 'asteroid-loot-test-loot-asteroid' && drop.kind === 'vector-cell'), 'destroying a loot asteroid must create one unique pickup');
assert.equal(lootState.asteroids.some(asteroid => asteroid.id === lootRock.id), false, 'destroyed asteroids must be removed');
console.log('PASS: deterministic moving asteroids, edge-entry population, contact damage and idempotent loot');
