import assert from 'node:assert/strict';
import { SPACE_ROUTE_02 } from './src/space/space-route-02-data.js';
import { createSpaceRoute02, updateSpaceRoute02, spawnSpaceRouteDrop } from './src/space/space-route-02-engine.js';
import * as renderer from './src/space/space-route-02-renderer.js';
const { SPACE_ROUTE_VIEW } = renderer;

const field = SPACE_ROUTE_02.playfield;
assert.deepEqual(field, { x: 0, y: 0, width: 960, height: 540 });
assert.equal(SPACE_ROUTE_VIEW.width, 960, 'the shared 16:9 logical canvas must remain unchanged');
assert.equal(field.width, 960, 'ship may navigate the full viewport width');
assert.equal(field.height, 540, 'ship may navigate the full viewport height');

const state = createSpaceRoute02({ seed: 17 });
assert.ok(state.player.x >= field.x && state.player.x + state.player.w <= field.x + field.width);
for (let i = 0; i < 180; i++) updateSpaceRoute02(state, { moveLeft: true, moveUp: true }, 0.1);
assert.ok(state.player.x >= field.x + 12 && state.player.x + state.player.w <= field.x + field.width - 12);
assert.ok(state.player.screenY >= field.y && state.player.screenY + state.player.h <= field.y + field.height);

const spawnState = createSpaceRoute02({ seed: 18 });
const wave = spawnState.waves[0];
spawnState.cameraY = wave.worldY - 1;
updateSpaceRoute02(spawnState, {}, 0.02);
assert.ok(spawnState.enemies.length > 0);
assert.ok(spawnState.enemies.every(enemy => enemy.x >= field.x && enemy.x + enemy.w <= field.x + field.width), 'enemy formations must be clamped to the central combat lane');

const edgeEnemy = { id: 'edge-drop-test', x: field.x - 100, y: spawnState.cameraY + 120, w: 50, h: 50, lootChance: 1 };
spawnSpaceRouteDrop(spawnState, edgeEnemy);
assert.ok(spawnState.pickups.every(drop => drop.x >= field.x && drop.x + drop.w <= field.x + field.width), 'loot must not spawn into non-lethal side panels');
const projectileState = createSpaceRoute02({ seed: 19 });
projectileState.waves = [];
projectileState.playerProjectiles = [{ x: field.x - 20, y: 220, w: 8, h: 18, vx: 0, vy: 0, damage: 1, life: 1 }];
projectileState.enemyProjectiles = [{ x: field.x + field.width + 4, y: 220, w: 6, h: 10, vx: 0, vy: 0, damage: 1, life: 1 }];
updateSpaceRoute02(projectileState, {}, 0.01);
assert.equal(projectileState.playerProjectiles.length, 0, 'player shots must be clipped to the central combat lane');
assert.equal(projectileState.enemyProjectiles.length, 0, 'hostile shots must be clipped to the central combat lane');

const rect = { left: 100, top: 50, width: 960, height: 540 };
assert.equal(typeof renderer.mapSpacePointerToPlayfield, 'function', 'renderer must expose playfield-aware pointer mapping');
assert.deepEqual(renderer.mapSpacePointerToPlayfield(rect, 580, 300), { x: 480, y: 250 });
assert.deepEqual(renderer.mapSpacePointerToPlayfield(rect, 200, 300), { x: 100, y: 250 }, 'full-screen flight accepts pointer input across the viewport');
assert.deepEqual(renderer.mapSpacePointerToPlayfield(rect, 580, 40), { x: 480, y: 0 }, 'pointer mapping remains proportional across the full canvas');
console.log('PASS: central vertical playfield, ship/enemy/loot bounds, 16:9 mapping and non-interactive side panels');
