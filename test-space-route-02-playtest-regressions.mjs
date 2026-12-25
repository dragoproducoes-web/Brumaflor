import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSpaceRoute02, updateSpaceRoute02, damageBossArm, LARI_COMBAT_PROFILE } from './src/space/space-route-02-engine.js';
import { SPACE_ROUTE_02 } from './src/space/space-route-02-data.js';

const engineSource = readFileSync(new URL('./src/space/space-route-02-engine.js', import.meta.url), 'utf8');
const rendererSource = readFileSync(new URL('./src/space/space-route-02-renderer.js', import.meta.url), 'utf8');
const appSource = readFileSync(new URL('./src/space/space-route-02.js', import.meta.url), 'utf8');
const htmlSource = readFileSync(new URL('./space-route-02.html', import.meta.url), 'utf8');

assert.equal(LARI_COMBAT_PROFILE.totalHealth, 4120, 'Lari health must be doubled from 2,060 to at least 4,120');
const bossState = createSpaceRoute02({ seed: 4120 });
bossState.cameraY = bossState.waves.at(-1).worldY;
bossState.waves = bossState.waves.slice(-1);
updateSpaceRoute02(bossState, {}, 0.01);
assert.equal(bossState.boss?.maxHealth, 4120);
assert.equal(bossState.boss?.arms.left.maxHealth, 520);
assert.equal(bossState.boss?.arms.right.maxHealth, 520);
assert.equal(bossState.boss?.coreMaxHealth, 1440);
assert.equal(bossState.boss?.head.maxHealth, 1640);
bossState.boss.vulnerability = 2;
assert.equal(damageBossArm(bossState, 'left', 1), true);
assert.ok(bossState.boss.hitFlash > 0, 'Lari must flash visibly when damaged');

const savedAmmo = { 'wide-array': 87, 'phase-lance': 42, 'guided-missile': 9, 'relay-chain': 15 };
const profile = { unlockedWeapons: ['wide-array','phase-lance','guided-missile','relay-chain'], weaponAmmo: savedAmmo };
const fresh = createSpaceRoute02({ seed: 1, profile, resumeCheckpoint: false });
assert.deepEqual(fresh.player.ammo, { 'wide-array': 0, 'phase-lance': 0, 'guided-missile': 0, 'relay-chain': 0 },
  'fresh campaign must not inherit special ammunition from a previous run');
const resumed = createSpaceRoute02({ seed: 1, profile, resumeCheckpoint: true });
assert.deepEqual(resumed.player.ammo, savedAmmo, 'checkpoint resume must preserve saved special ammunition');
assert.match(appSource, /resumeCheckpoint:\s*!testMode\s*&&\s*!!resumeCheckpoint/, 'campaign startup must pass checkpoint-resume intent to the engine');

const shipDraw = rendererSource.match(/function drawShip\([\s\S]*?\n}\s*function drawSpaceEscorts/)?.[0] || '';
assert.ok(shipDraw, 'ship draw routine must exist');
assert.doesNotMatch(shipDraw, /globalAlpha\s*=\s*\.28\s*\+/, 'damage feedback must not fade the ship sprite to near invisibility');
assert.match(shipDraw, /globalAlpha\s*=\s*1/, 'ship sprite must retain full opacity while damaged');

const asteroidState = createSpaceRoute02({ seed: 14502 });
asteroidState.cameraY = 14500;
asteroidState.waves = [];
asteroidState.patrols = [];
updateSpaceRoute02(asteroidState, {}, 0.016);
const ingress = new Set(asteroidState.asteroids.map(rock => rock.entryMode));
for (const edge of ['left','right','top','bottom']) assert.ok(ingress.has(edge), 'asteroid field must use all four entry edges; missing ' + edge);
assert.ok(asteroidState.asteroids.every(rock => rock.flightMode === 'inertial'),
  'campaign asteroids must follow straight inertial trajectories, not curved ingress paths');

const enemyFactory = engineSource.match(/function createEnemy\([\s\S]*?\n}\n/)?.[0] || '';
assert.match(enemyFactory, /field\.y\s*-\s*[^;]+/, 'enemy spawn point must be outside the top viewport boundary');
assert.match(engineSource, /spawnEdge|ingressEdge/, 'enemy spawn system must explicitly track an offscreen ingress edge');

assert.match(htmlSource, /#pause-button[^}]*border-radius:\s*50%/i, 'pause control must be a round button');
assert.match(htmlSource, /#pause-button[^}]*bottom:/i, 'pause control must sit at the bottom of the screen');
assert.match(htmlSource, /<button id="pause-button"[^>]*aria-label="Pausar missão"/, 'pause control must be the standalone round control');
assert.doesNotMatch(htmlSource, /id="controls-button"|id="exit-button"/, 'controls and exit must live inside the pause menu, not on the gameplay screen');
const hudDraw = rendererSource.match(/function drawHud\([\s\S]*?\n}\n/)?.[0] || '';
assert.ok(hudDraw, 'HUD draw routine must exist');
assert.doesNotMatch(hudDraw, /g\.font\s*=\s*['"](?:700\s+)?(?:8|9|10)px\s+system-ui/i,
  'game HUD typography must be enlarged for phone readability');

console.log('PASS: route 02 playtest regression contract');
