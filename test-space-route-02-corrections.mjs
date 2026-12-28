import assert from 'node:assert/strict';
import {
  createSpaceRoute02, updateSpaceRoute02, spawnSpaceRouteDrop,
  resolveBossVictory, getSpaceMissionResult, spawnSpaceRouteEnemyPattern, activateVectorRupture, getSpaceRoutePlayerHitbox, damageBossArm,
} from './src/space/space-route-02-engine.js';
import { createRouteWaves, SPACE_ROUTE_02, ENEMY_ARCHETYPES } from './src/space/space-route-02-data.js';

// The datacenter relay secret must be achievable in one clearly identifiable wave.
const waves = createRouteWaves(17);
const relayWave = waves.find(wave => wave.enemies.filter(enemy => enemy.type === 'relay-turret').length >= 3);
assert.ok(relayWave, 'one scheduled wave must contain three relay nodes for the simultaneous datacenter secret');

const relayState = createSpaceRoute02({ seed: 17 });
relayState.cameraY = relayWave.worldY + 1;
relayState.waves = [relayWave];
updateSpaceRoute02(relayState, {}, 0.01);
const nodes = relayState.enemies.filter(enemy => enemy.type === 'relay-turret');
assert.equal(nodes.length, 3);
updateSpaceRoute02(relayState, {}, 1);
assert.equal(relayState.enemies.filter(enemy => enemy.type === 'relay-turret').length, 3, 'all relay nodes must remain active while entering from above');
for (const enemy of relayState.enemies) { enemy.fireCooldown = 999; enemy.fireTelegraph = 0; }
for (let frame = 0; frame < 3; frame++) updateSpaceRoute02(relayState, {}, .25);
assert.equal(relayState.enemies.filter(enemy => enemy.type === 'relay-turret').length, 3);
assert.ok(relayState.enemies.filter(enemy => enemy.type === 'relay-turret').every(node => node.y - relayState.cameraY >= SPACE_ROUTE_02.playfield.y),
  'all three relay nodes must descend fully from the top before the secret can be completed');
relayState.enemies.filter(enemy => enemy.type === 'relay-turret').forEach(node => { node.health = 0; });
updateSpaceRoute02(relayState, {}, 0.01);
assert.equal(relayState.secrets.find(secret => secret.trigger === 'destroy-three-relay-nodes').completed, true,
  'destroying all three relay nodes from the same wave must complete the secret');
assert.ok(relayState.player.unlockedWeapons.includes('relay-chain'), 'the datacenter relay secret should unlock the relay-chain weapon');
assert.ok(relayState.player.ammo['relay-chain'] > 0, 'the secret weapon should include initial ammunition');

// Pickups must drift down relative to the viewport so the player can intercept them.
const pickupState = createSpaceRoute02({ seed: 3 });
pickupState.cameraY = 4000;
pickupState.waves = [];
const pickupEnemy = { id: 'drop-test', x: 450, y: 4200, w: 40, h: 40, lootChance: 1 };
spawnSpaceRouteDrop(pickupState, pickupEnemy);
assert.equal(pickupState.pickups.length, 1);
const beforeScreenY = pickupState.pickups[0].y - pickupState.cameraY;
updateSpaceRoute02(pickupState, {}, 0.1);
const afterScreenY = pickupState.pickups[0].y - pickupState.cameraY;
assert.ok(afterScreenY > beforeScreenY, 'drops must fall toward the player on screen, not drift upward');

// Destroying Lari opens the route; it must not finish the mission before arrival at Sangue Frio.
const bossState = createSpaceRoute02({ seed: 5 });
bossState.cameraY = bossState.waves.at(-1).worldY;
bossState.waves = bossState.waves.slice(-1);
updateSpaceRoute02(bossState, {}, 0.01);
assert.ok(bossState.boss);
bossState.boss.arms.left.destroyed = true; bossState.boss.arms.right.destroyed = true; bossState.boss.phase = 4; bossState.boss.coreHealth = 0; bossState.boss.head.health = 0; bossState.boss.health = 0;
assert.equal(resolveBossVictory(bossState), true, 'the route exit opens only after the fourth head stage is destroyed');
assert.equal(bossState.status, 'running', 'boss defeat must open the final route segment, not finish the level immediately');
assert.equal(bossState.boss.defeated, true);
bossState.cameraY = SPACE_ROUTE_02.length - 1;
updateSpaceRoute02(bossState, {}, 0.02);
assert.equal(bossState.status, 'victory', 'mission completes only after the ship reaches the Blood Cold arrival boundary');

// A bomb clears bullets, but boss damage must respect the currently open vulnerability window.
const bombState = createSpaceRoute02({ seed: 6 });
bombState.cameraY = bombState.waves.at(-1).worldY;
bombState.waves = bombState.waves.slice(-1);
updateSpaceRoute02(bombState, {}, 0.01);
const bossHealthClosed = bombState.boss.health;
bombState.player.bombs = 1;
updateSpaceRoute02(bombState, { bombPressed: true }, 0.01);
assert.equal(bombState.boss.health, bossHealthClosed, 'bombs must not bypass closed boss vulnerability');
bombState.boss.vulnerability = 1;
bombState.player.bombs = 1;
const beforeVulnerableBomb = bombState.boss.health;
updateSpaceRoute02(bombState, { bombPressed: true }, 0.01);
assert.ok(bombState.boss.health < beforeVulnerableBomb, "bomb may damage one exposed arm during vulnerability");

// Result must contain only rewards actually earned; no unconditional relay/life/weapon grants.
const emptyResultState = createSpaceRoute02({ seed: 8 });
emptyResultState.status = 'victory';
const emptyRewards = getSpaceMissionResult(emptyResultState).rewards;
assert.deepEqual(emptyRewards, [], 'empty run must not synthesize permanent campaign loot');
const earnedRewardState = createSpaceRoute02({ seed: 14 });
earnedRewardState.status = 'victory'; earnedRewardState.relayFragments = 2;
assert.deepEqual(getSpaceMissionResult(earnedRewardState).rewards, [{ type: 'relay', amount: 2 }], 'each earned relay fragment must convert into campaign relay loot');

// A near miss rewards precise evasion once per projectile, with a rate-limited vector-energy gain.
const grazeState = createSpaceRoute02({ seed: 11 });
grazeState.waves = [];
const playerRect = getSpaceRoutePlayerHitbox(grazeState.player);
grazeState.enemyProjectiles = [{ x: playerRect.x + playerRect.w + 4, y: playerRect.y + 4, w: 4, h: 8, vx: 0, vy: 0, damage: 1, life: 2, color: '#fff', pattern: 'graze-probe' }];
const energyBeforeGraze = grazeState.player.vectorEnergy;
updateSpaceRoute02(grazeState, {}, 0.01);
assert.equal(grazeState.grazes, 1, 'a narrowly avoided hostile projectile should register one graze');
assert.ok(grazeState.player.vectorEnergy > energyBeforeGraze);

// Vector Rupture must not refund its own full cost through the kills it performs.
const ruptureState = createSpaceRoute02({ seed: 12 });
ruptureState.waves = [];
ruptureState.player.vectorEnergy = 100;
ruptureState.enemies = [{ id: 'rupture-target', type: 'black-dart', x: ruptureState.player.x, y: ruptureState.cameraY + 250, w: 22, h: 22, health: 1, maxHealth: 18, speed: 0, behavior: 'sentry', firePattern: 'single-aimed', fireCooldown: 99, fireTelegraph: 0, age: 0, phase: 0, hitFlash: 0, score: 80, lootChance: 0, waveId: 'rupture-test', destroyed: false }];
assert.equal(activateVectorRupture(ruptureState), true, 'legacy Ruptura remains directly callable for compatibility');
updateSpaceRoute02(ruptureState, {}, 0.2);
assert.equal(ruptureState.kills, 1, 'Ruptura should hit visible targets');
assert.ok(ruptureState.player.vectorEnergy < 2, 'kills made by legacy Ruptura must not refund its 100-unit cost (small frame-time regeneration is allowed)');

// Neutral cyborg whales cannot be targeted by the special or bomb until provoked.
const neutralState = createSpaceRoute02({ seed: 13 });
neutralState.waves = [];
neutralState.player.vectorEnergy = 100;
const neutralWhale = { id: 'neutral-whale', type: 'cyborg-space-whale', x: 440, y: neutralState.cameraY + 260, w: 116, h: 116, health: 240, maxHealth: 240, speed: 0, behavior: 'sentry', firePattern: 'sonic-arc', fireCooldown: 0, fireTelegraph: 0, age: 0, phase: 0, hitFlash: 0, score: 900, lootChance: .08, neutralUntilProvoked: true, provoked: false, destroyed: false, waveId: 'neutral-test' };
neutralState.enemies = [neutralWhale];
assert.equal(activateVectorRupture(neutralState), false, 'Ruptura must not consume energy when only protected wildlife is visible');
assert.equal(neutralState.player.vectorEnergy, 100);
neutralState.player.bombs = 1;
updateSpaceRoute02(neutralState, { bombPressed: true }, 0.01);
assert.equal(neutralWhale.health, 240, 'bomb blast must not harm an unprovoked cyborg whale');

// Every declared enemy firing pattern must have a distinct implemented behavior.
const patterns = new Set(ENEMY_ARCHETYPES.map(enemy => enemy.fire));
const expectedPatterns = ['single-aimed','fan-three','double-aimed','radial-six','fragment-burst','mine-trail','thorn-pair','sonic-arc','black-lance','wing-fan','hex-weave','pulse-ring'];
for (const pattern of expectedPatterns) assert.ok(patterns.has(pattern), `enemy catalogue must exercise ${pattern}`);
const patternCounts = {};
const patternState = createSpaceRoute02({ seed: 9 });
const patternEnemy = { id: 'pattern-probe', x: 430, y: 300, w: 40, h: 40, firePattern: 'single-aimed' };
for (const pattern of expectedPatterns) {
  patternState.enemyProjectiles = [];
  patternCounts[pattern] = spawnSpaceRouteEnemyPattern(patternState, patternEnemy, pattern);
  assert.ok(patternCounts[pattern] > 0, `${pattern} must emit a real projectile pattern`);
}
assert.equal(patternCounts['single-aimed'], 1);
assert.equal(patternCounts['double-aimed'], 2);
assert.equal(patternCounts['radial-six'], 6);
assert.equal(patternCounts['fragment-burst'], 8);
assert.equal(patternCounts['pulse-ring'], 12);

const telegraphState = createSpaceRoute02({ seed: 10 });
telegraphState.waves = [];
telegraphState.enemies = [{ id: 'telegraph-probe', type: 'server-drone', x: 310, y: 250, w: 34, h: 34, health: 38, maxHealth: 38, speed: 0, behavior: 'sentry', firePattern: 'double-aimed', fireCooldown: 0, fireTelegraph: 0, age: 0, phase: 0, hitFlash: 0, destroyed: false, score: 100, lootChance: 0, waveId: 'test-wave' }];
updateSpaceRoute02(telegraphState, {}, 0.1);
assert.equal(telegraphState.enemyProjectiles.length, 0, 'enemy should signal before its first shot');
assert.ok(telegraphState.enemies[0].fireTelegraph > 0);
for (let i = 0; i < 5; i++) updateSpaceRoute02(telegraphState, {}, 0.1);
assert.equal(telegraphState.enemyProjectiles.length, 2, 'double-aimed pattern fires only after its telegraph');

// A neutral cyborg whale must not telegraph or fire until the player attacks it.
const whaleState = createSpaceRoute02({ seed: 13 });
whaleState.cameraY = 11000; whaleState.waves = [];
const whale = { id: 'whale-protect', type: 'cyborg-space-whale', x: 430, y: whaleState.cameraY + 180, w: 116, h: 116, health: 240, maxHealth: 240, speed: 0, behavior: 'anchor', firePattern: 'sonic-arc', fireCooldown: 0, fireTelegraph: 0, age: 0, phase: 0, hitFlash: 0, destroyed: false, score: 900, lootChance: 0.08, neutralUntilProvoked: true, provoked: false };
const parasite = { id: 'whale-parasite', type: 'cyber-vine', x: 450, y: whale.y - 60, w: 38, h: 38, health: 42, maxHealth: 42, speed: 0, behavior: 'anchor', firePattern: 'thorn-pair', fireCooldown: 99, fireTelegraph: 0, age: 0, phase: 0, hitFlash: 0, destroyed: false, score: 180, lootChance: 0, neutralUntilProvoked: false, provoked: false };
whaleState.enemies = [whale, parasite];
updateSpaceRoute02(whaleState, {}, 0.1);
assert.equal(whale.fireTelegraph, 0, 'neutral whale must not warn/fire at the player');
assert.equal(whaleState.enemyProjectiles.length, 0);
whaleState.playerProjectiles = [{ id: 'player-hit-whale', x: whale.x + 40, y: whale.y + 40, w: 8, h: 16, vx: 0, vy: 0, damage: 30, life: 1, pierce: false }];
updateSpaceRoute02(whaleState, {}, 0.01);
assert.equal(whale.provoked, true, 'shooting a neutral whale must mark it provoked');
assert.ok(whale.health < whale.maxHealth);
assert.equal(whaleState.secrets.find(secret => secret.trigger === 'protect-cyborg-whale').completed, false,
  'harming the whale must invalidate the protection secret');
const homingState = createSpaceRoute02({ seed: 14 });
homingState.waves = [];
const homingWhale = { ...whale, id: 'homing-neutral-whale', x: 500, y: 600, provoked: false, health: 240, destroyed: false };
const hostileDrone = { ...parasite, id: 'homing-hostile-drone', x: 300, y: 600, health: 42, destroyed: false, neutralUntilProvoked: false };
homingState.enemies = [homingWhale, hostileDrone];
const homingShot = { id: 'homing-test', x: 620, y: 450, w: 10, h: 16, vx: 0, vy: 0, damage: 20, life: 2, pattern: 'homing', pierce: false };
homingState.playerProjectiles = [homingShot];
updateSpaceRoute02(homingState, {}, 0.1);
assert.ok(homingShot.vx < 0, 'guided missiles must prefer hostile targets and not home onto a neutral whale');
assert.equal(homingWhale.provoked, false);

// Destroyed enemies must emit a short, readable explosion rather than simply disappearing.
const explosionState = createSpaceRoute02({ seed: 15 });
explosionState.waves = [];
const fragileEnemy = { id: 'explosion-probe', type: 'server-drone', x: 420, y: 260, w: 34, h: 34, health: 1, maxHealth: 34, speed: 0, behavior: 'anchor', firePattern: 'single-aimed', fireCooldown: 99, fireTelegraph: 0, age: 0, phase: 0, hitFlash: 0, destroyed: false, score: 100, lootChance: 0, neutralUntilProvoked: false, provoked: false, waveId: 'explosion-wave' };
explosionState.enemies = [fragileEnemy];
explosionState.playerProjectiles = [{ id: 'explosion-shot', x: 430, y: 270, w: 8, h: 18, vx: 0, vy: 0, damage: 2, life: 1, pierce: false }];
updateSpaceRoute02(explosionState, {}, 0.01);
assert.ok(explosionState.particles.some(particle => particle.type === 'explosion'), 'enemy destruction must spawn a visible explosion particle');
console.log('PASS: relay cluster, pickup trajectory, boss exit condition, bomb vulnerability, reward accuracy, enemy patterns, whale protection and explosion feedback');


// Movement must be normalized, and Focus must trade speed for precise positioning.
const axisMove = createSpaceRoute02({ seed: 21 }); axisMove.waves = [];
updateSpaceRoute02(axisMove, { moveRight: true }, 0.05);
const diagonalMove = createSpaceRoute02({ seed: 21 }); diagonalMove.waves = [];
updateSpaceRoute02(diagonalMove, { moveRight: true, moveUp: true }, 0.05);
assert.ok(Math.hypot(diagonalMove.player.vx, diagonalMove.player.vy) <= Math.hypot(axisMove.player.vx, axisMove.player.vy) * 1.02,
  'diagonal movement must not exceed the cardinal movement speed');
const focusMove = createSpaceRoute02({ seed: 21 }); focusMove.waves = [];
updateSpaceRoute02(focusMove, { moveRight: true }, 0.8);
updateSpaceRoute02(focusMove, { moveRight: true, focus: true }, 0.8);
assert.ok(Math.abs(focusMove.player.vx) <= focusMove.player.speed * 0.62,
  'Focus must provide a materially slower precision speed');
const hitbox = getSpaceRoutePlayerHitbox(focusMove.player);
assert.ok(hitbox.w < focusMove.player.w * 0.4 && hitbox.h < focusMove.player.h * 0.4,
  'the vulnerable core must be much smaller than the ship silhouette');
assert.ok(Math.abs((hitbox.x + hitbox.w / 2) - (focusMove.player.x + focusMove.player.w / 2)) < 0.001,
  'the vulnerable core must stay centered on the ship');
