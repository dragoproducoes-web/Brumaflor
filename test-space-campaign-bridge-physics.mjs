import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  createRouteAsteroid, advanceAsteroidTrajectory, resolveAsteroidCollision,
} from './src/space/space-route-02-hazards.js';
import {
  createSpaceRoute02, updateSpaceRoute02, damageBossArm, damageBossCore, damageBossHead,
} from './src/space/space-route-02-engine.js';
import { SPACE_ROUTE_BACKGROUND_LAYERS } from './src/space/space-route-02-renderer.js';

const smallSeeds = [];
const largeSeeds = [];
for (let seed = 1; seed <= 180; seed++) {
  const asteroid = createRouteAsteroid(seed, seed, 20000);
  if (asteroid.massClass === 'fragment') smallSeeds.push(asteroid);
  if (asteroid.massClass === 'colossal') largeSeeds.push(asteroid);
}
assert.ok(smallSeeds.length && largeSeeds.length, 'deterministic generator must produce small and large bodies');
assert.ok(Math.min(...smallSeeds.map(item => item.speed)) > Math.max(...largeSeeds.map(item => item.speed)),
  'small asteroids must be faster than large asteroids');
assert.ok(largeSeeds[0].mass > smallSeeds[0].mass, 'mass must grow with body size');

const ingress = createRouteAsteroid(404, 17, 22000, { entryMode: 'left', safeLane: 480, cameraY: 21800, scrollSpeed: 176 });
assert.equal(ingress.flightMode, 'parabolic-ingress');
const start = { x: ingress.x, y: ingress.y };
for (let i = 0; i < 300 && ingress.flightMode !== 'inertial'; i++) advanceAsteroidTrajectory(ingress, 1 / 60, 176);
assert.equal(ingress.flightMode, 'inertial', 'entry curve must end in a stable inertial trajectory');
const inertialVelocity = { x: ingress.vx, y: ingress.vy };
const inertialPosition = { x: ingress.x, y: ingress.y };
advanceAsteroidTrajectory(ingress, .5, 176);
assert.ok(Math.abs((ingress.x - inertialPosition.x) - inertialVelocity.x * .5) < .05, 'inertial x velocity must remain constant');
assert.ok(Math.abs((ingress.y - inertialPosition.y) - (176 + inertialVelocity.y) * .5) < .05, 'inertial world y velocity must remain constant');
assert.notDeepEqual(start, inertialPosition, 'deterministic ingress must move the body into the playfield');

const left = { x: 100, y: 100, radius: 20, mass: 400, vx: 120, vy: 0 };
const right = { x: 136, y: 100, radius: 24, mass: 576, vx: -20, vy: 0 };
const beforeCollision = [left.vx, right.vx];
assert.equal(resolveAsteroidCollision(left, right, .86), true, 'overlapping approaching bodies must collide');
assert.notDeepEqual([left.vx, right.vx], beforeCollision, 'collision must transfer momentum');
assert.equal(resolveAsteroidCollision(left, right, .86), false, 'separating bodies must not receive repeated collision impulses');

const bossState = createSpaceRoute02({ seed: 939, testMode: true });
bossState.cameraY = bossState.waves.at(-1).worldY;
bossState.waves = bossState.waves.slice(-1);
updateSpaceRoute02(bossState, {}, .01);
const boss = bossState.boss;
assert.ok(boss, 'last wave must instantiate Lari');
boss.vulnerability = 3;
damageBossArm(bossState, 'left', 999);
damageBossArm(bossState, 'right', 999);
assert.equal(boss.phase, 2, 'both arms expose the body');
boss.vulnerability = 3;
damageBossCore(bossState, boss.coreHealth * .6);
assert.equal(boss.phase, 3, 'the damaged body enters its unstable stage');
boss.vulnerability = 3;
damageBossCore(bossState, 9999);
assert.equal(boss.phase, 4, 'destroying the unstable body reveals the final humanoid head');
assert.ok(boss.head?.hitbox && boss.head.health > 0, 'final head must expose a real weak-point hitbox');
boss.vulnerability = 3;
assert.equal(damageBossHead(bossState, 9999), true);
assert.equal(boss.defeated, true, 'Lari only ends after the head is destroyed');

assert.ok(Array.isArray(SPACE_ROUTE_BACKGROUND_LAYERS));
assert.ok(SPACE_ROUTE_BACKGROUND_LAYERS.length >= 14, 'background must declare at least 14 distinct depth planes');

const root = new URL('.', import.meta.url);
const read = async file => readFile(new URL(file, root), 'utf8');
const combat = await read('src/combat.js');
const main = await read('src/main.js');
const save = await read('src/save.js');
const progression = await read('src/space/space-route-02-progression.js');
const renderer = await read('src/space/space-route-02-renderer.js');
const routePage = await read('space-route-02.html');
const mainPage = await read('index.html');

assert.match(combat, /campaignShip/);
assert.doesNotMatch(combat, /world\.completed\s*=\s*true/);
assert.match(main, /campaignShip/);
assert.match(main, /space-route-02\.html/);
assert.match(main, /drawCampaignShip/);
assert.match(save, /campaignShip/);
assert.match(save, /journeyTotals/);
assert.match(progression, /continues/);
assert.match(progression, /journeyTotals/);
assert.match(progression, /applyStageResult/);
assert.match(progression, /Number\(campaign\.score\)/, 'journey totals must mirror the score after the idempotent stage result is applied');
assert.match(renderer, /nano-diamond-corridor/);
assert.doesNotMatch(renderer, /forceProceduralShip/, 'every vector-route sector must allow the authored ship sprite');
assert.match(renderer, /export function drawShip/);
assert.match(renderer, /shipSpriteAsset\\.draw/, 'the route renderer must retain the decoded atlas draw path');
assert.match(routePage, /campaign-interface\.css/);
assert.match(mainPage, /campaign-interface\.css/);

console.log('PASS: parabolic ingress, inertial billiards, four-stage Lari, campaign boarding/persistence, ship corridor visibility and background layer count');
