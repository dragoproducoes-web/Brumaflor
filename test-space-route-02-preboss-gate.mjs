import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02 } from './src/space/space-route-02-engine.js';
import { createRouteWaves } from './src/space/space-route-02-data.js';

for (let seed = 1; seed <= 10; seed++) {
  const state = createSpaceRoute02({ seed });
  const waves = createRouteWaves(seed);
  const preBoss = waves.at(-2);
  const bossWave = waves.at(-1);
  state.waves = [preBoss, bossWave];
  state.cameraY = preBoss.worldY - 1;
  updateSpaceRoute02(state, {}, 1 / 60);
  assert.equal(state.boss, null, `seed ${seed}: boss must not start while black formation is active`);
  assert.equal(state.preBossGateActive, true, `seed ${seed}: route must wait at pre-boss gate`);
  assert.equal(state.bossEncounterState, 'CLEAR_PRE_BOSS_WAVE');
  assert.ok(state.enemies.some(enemy => enemy.waveId === preBoss.id && enemy.health > 0), 'black formation must spawn as a real enemy wave');
  const heldCamera = state.cameraY;
  const heldYs = state.enemies.filter(enemy => enemy.waveId === preBoss.id).map(enemy => enemy.y);
  for (let frame = 0; frame < 120; frame++) updateSpaceRoute02(state, {}, 1 / 60);
  assert.equal(state.cameraY, heldCamera, 'camera must hold while the black formation remains');
  assert.deepEqual(state.enemies.filter(enemy => enemy.waveId === preBoss.id).map(enemy => enemy.y), heldYs, 'black formation must remain in the combat lane while the gate is active');
  for (const enemy of state.enemies) if (enemy.waveId === preBoss.id) enemy.health = 0;
  updateSpaceRoute02(state, {}, 1 / 60);
  assert.equal(state.preBossGateActive, false);
  assert.ok(state.boss, `seed ${seed}: boss must spawn immediately when the pre-boss formation clears`);
  assert.equal(state.bossEncounterState, 'BOSS_ACTIVE');
  assert.equal(state.cameraEvents.filter(event => event.type === 'boss-intro').length, 1, 'boss intro must be idempotent');
  for (let frame = 0; frame < 180; frame++) updateSpaceRoute02(state, {}, 1 / 60);
  assert.equal(state.cameraEvents.filter(event => event.type === 'boss-intro').length, 1, 'boss must not be re-created on later frames');
}
console.log('PASS: deterministic pre-Lari clear gate and single boss intro across ten seeds');
