import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CONTROL_PROFILES } from './src/stages/control-profiles.js';
import { createSpaceRoute02, updateSpaceRoute02, collectSpaceDrop } from './src/space/space-route-02-engine.js';
import { createRouteWaves, ENEMY_ARCHETYPES } from './src/space/space-route-02-data.js';
import { getSpaceRouteShipSpriteFrame, drawSingularity } from './src/space/space-route-02-renderer.js';

const rendererSource = fs.readFileSync(new URL('./src/space/space-route-02-renderer.js', import.meta.url), 'utf8');
const bossRenderer = rendererSource.match(/function drawBoss\([\s\S]*?\n}\s*(?:export\s+)?function drawShip/);
assert.ok(bossRenderer, 'final boss renderer must remain present');
assert.doesNotMatch(bossRenderer[0], /\bglow\s*\(|createRadialGradient/, 'the final boss must not apply a costly pink radial wash over the playfield');

assert.equal(CONTROL_PROFILES['ship-topdown'].focus, 'KeyK', 'focus must default to K');
assert.equal(getSpaceRouteShipSpriteFrame({ vx: 0, vy: 260, speed: 370 }), 0, 'vertical movement must keep the ship upright');
assert.equal(getSpaceRouteShipSpriteFrame({ vx: 180, vy: 0, speed: 370 }), 1, 'lateral movement may bank right');
assert.equal(getSpaceRouteShipSpriteFrame({ vx: -180, vy: 0, speed: 370 }), 3, 'lateral movement may bank left');

const waves = createRouteWaves(123);
const finalBlackWave = waves.at(-2);
assert.ok(finalBlackWave.enemies.length >= 5, 'the final black formation must contain at least five enemies');
assert.ok(new Set(finalBlackWave.enemies.map(enemy => enemy.type)).size >= 3, 'the final black formation must mix enemy archetypes');
assert.ok(ENEMY_ARCHETYPES.length >= 13, 'the enemy catalogue must preserve existing archetypes');
assert.ok(waves.slice(0, -1).reduce((sum, wave) => sum + wave.enemies.length, 0) >= 75, 'the campaign must increase enemy density across the route');
const renderOps = { paths: 0, radialGradients: 0, globalAlpha: 1, beginPath(){ this.paths++; }, moveTo(){}, lineTo(){}, closePath(){}, fill(){}, stroke(){}, save(){}, restore(){}, translate(){}, rotate(){}, ellipse(){}, set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){} };
drawSingularity(renderOps, 82000, 12);
assert.equal(renderOps.radialGradients, 0, 'singularity art must not allocate an expensive pink radial gradient per frame');
assert.ok(renderOps.paths <= 57, 'singularity draw calls must remain bounded after optimization');

const state = createSpaceRoute02({ seed: 8 });
state.waves = [];
state.cameraY = 15000;
state.player.x = 440; state.player.y = state.cameraY + 420; state.player.screenY = 420;
state.asteroids = [{ id:'solid-asteroid', x:455, y:state.player.y+10, radius:22, w:44, h:44, vx:0, vy:0, rotation:0, rotationSpeed:0, health:40, maxHealth:40, loot:false, hazard:true, contactResolved:false, depthScale:1, age:0, destroyed:false }];
state.player.invulnerable = 0;
state.escorts.units = [null, null]; // isolate hull collision; escort interception has dedicated coverage
updateSpaceRoute02(state, {}, 1/60);
assert.equal(state.player.armor, 1, 'every solid asteroid must collide with the ship, not only loot asteroids');

const crateState = createSpaceRoute02({ seed: 9 });
assert.ok(Array.isArray(crateState.debrisBlocks), 'mission state must own destructible environmental blocks');

const obstacleState = createSpaceRoute02({ seed: 42 });
obstacleState.waves = [];
obstacleState.cameraY = 35000;
updateSpaceRoute02(obstacleState, {}, 1/60);
const cluster = obstacleState.debrisBlocks.filter(block => block.clusterId === 'supply-cluster-2');
assert.equal(cluster.length, 3, 'environmental supply blocks must spawn in breakable clusters of three');
for (const block of cluster) block.health = 1;
obstacleState.playerProjectiles = cluster.map(block => ({ x: block.x + block.w / 2 - 4, y: block.y - 12, w: 8, h: 18, vx: 0, vy: 900, damage: 12, life: 1, pattern: 'straight', color: '#fff', pierce: false }));
updateSpaceRoute02(obstacleState, {}, 1/60);
assert.ok(obstacleState.debrisBlocksDestroyedByCluster['supply-cluster-2'] >= 3, 'destroying a full supply cluster must be tracked');
assert.ok(obstacleState.secrets.find(secret => secret.id === 'survival-cache-ruins')?.completed, 'destroying all three supply blocks must reveal the survival secret');
assert.ok(obstacleState.pickups.some(drop => drop.id.startsWith('block-loot-')), 'destroyed blocks must release collectible loot');

const continueState = createSpaceRoute02({ seed: 43 });
continueState.boss = { defeated: false, health: 0, phase: 4, head: { health: 0 }, rewardGranted: false, x: 300, y: 100, w: 300, h: 220 };
const { resolveBossVictory, damageSpaceRoutePlayer } = await import('./src/space/space-route-02-engine.js');
assert.equal(resolveBossVictory(continueState), true);
assert.ok(continueState.pickups.some(drop => drop.kind === 'continue'), 'Lari victory must release a continue pickup on the post-boss route');
continueState.player.lives = 0; continueState.player.health = 1; continueState.player.armor = 0; continueState.player.continues = 1; continueState.player.invulnerable = 0;
continueState.escorts.units = [null, null]; // isolate continue/revive behavior after escort loss
const continueResult = damageSpaceRoutePlayer(continueState, 1, 'test');
assert.equal(continueResult.lives, 1, 'a collected continue must revive the ship with one life');
assert.equal(continueState.player.continues, 0, 'using a continue must consume it exactly once');

const collectedContinueState = createSpaceRoute02({ seed: 44 });
assert.equal(collectSpaceDrop(collectedContinueState, { id: 'test-continue', kind: 'continue', amount: 1 }), true);
assert.equal(collectedContinueState.player.continues, 1, 'the post-Lari continue capsule must be collectible');

for (const cameraY of [50000, 72000]) {
  const fieldState = createSpaceRoute02({ seed: cameraY }); fieldState.waves = []; fieldState.cameraY = cameraY;
  updateSpaceRoute02(fieldState, {}, 1/60);
  assert.ok(fieldState.asteroids.length > 0, `additional asteroid field at ${cameraY} must spawn`);
  assert.ok(fieldState.asteroids.every(asteroid => asteroid.hazard), 'all asteroids must be physical hazards');
}

const restarted = createSpaceRoute02({ seed: 45 });
assert.equal(restarted.enemies.length, 0);
assert.equal(restarted.playerProjectiles.length, 0);
assert.equal(restarted.enemyProjectiles.length, 0);
assert.equal(restarted.particles.length, 0);
assert.equal(restarted.debrisBlocks.length, 0);
assert.equal(restarted.player.continues, 0, 'a new run must not inherit the previous run continue counter');
console.log('PASS: 8.2 focus binding, ship orientation, render-cost guard, enemy density, asteroids, destructible blocks, secret, continue and clean restart');
