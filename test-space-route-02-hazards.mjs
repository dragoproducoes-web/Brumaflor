import assert from 'node:assert/strict';
import {
  getAsteroidImpactImpulse,
  applyAsteroidImpactImpulse,
  createRouteAsteroid,
} from './src/space/space-route-02-hazards.js';

const playerRect = { x: 540, y: 250, w: 32, h: 38 };
const velocity = { x: 40, y: -20 };
const fragment = { x: 490, y: 230, radius: 14, vx: 180, vy: 60, massClass: 'fragment' };
const heavy = { x: 490, y: 230, radius: 42, vx: 180, vy: 60, massClass: 'heavy' };
const lightImpulse = getAsteroidImpactImpulse(fragment, playerRect, velocity);
const heavyImpulse = getAsteroidImpactImpulse(heavy, playerRect, velocity);
assert.ok(lightImpulse.x > 0, 'impact pushes the ship away from the asteroid');
assert.ok(Math.hypot(heavyImpulse.x, heavyImpulse.y) > Math.hypot(lightImpulse.x, lightImpulse.y), 'heavy asteroids create stronger knockback');

const player = { x: 440, y: 300, screenY: 300, w: 32, h: 38, vx: 40, vy: 0 };
const field = { x: 32, y: 80, width: 896, height: 420 };
const before = { x: player.x, screenY: player.screenY };
applyAsteroidImpactImpulse(player, heavyImpulse, field);
assert.ok(player.vx > 40, 'horizontal impulse changes ship velocity');
assert.ok(player.x > before.x, 'impact physically displaces the ship');
assert.ok(player.screenY > before.screenY, 'off-axis impact also displaces the ship vertically');

const edgePlayer = { x: 890, y: 320, screenY: 320, w: 32, h: 38, vx: 0, vy: 0 };
applyAsteroidImpactImpulse(edgePlayer, { x: 900, y: 900 }, field);
assert.ok(edgePlayer.x <= field.x + field.width - 12 - edgePlayer.w, 'knockback cannot push the ship outside the right boundary');
assert.ok(edgePlayer.screenY <= field.y + field.height - edgePlayer.h, 'knockback cannot push the ship outside the bottom boundary');
assert.ok(Math.abs(edgePlayer.vx) <= 560 && Math.abs(edgePlayer.vy) <= 440, 'impact velocities remain bounded');

const a = createRouteAsteroid(808, 5, 19000);
const b = createRouteAsteroid(808, 5, 19000);
const c = createRouteAsteroid(808, 6, 19000);
assert.deepEqual(a, b, 'asteroid class, trajectory and loot are deterministic for the same route seed');
assert.notDeepEqual(a, c, 'different asteroid indices produce different records');
assert.ok(['fragment', 'medium', 'heavy', 'colossal'].includes(a.massClass));
assert.ok(a.radius >= 14 && a.radius <= 48);
assert.ok(a.health > 0 && Number.isFinite(a.vx) && Number.isFinite(a.vy));

console.log('PASS: asteroid mass-based knockback, safe bounds, velocity caps and deterministic hazard generation');
