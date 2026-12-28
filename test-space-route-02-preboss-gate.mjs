import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02 } from './src/space/space-route-02-engine.js';
import { createRouteWaves, SPACE_ROUTE_02 } from './src/space/space-route-02-data.js';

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
  const spawnYs = state.enemies.filter(enemy => enemy.waveId === preBoss.id).map(enemy => enemy.y);
  for (let frame = 0; frame < 180; frame++) updateSpaceRoute02(state, {}, 1 / 60);
  assert.equal(state.cameraY, heldCamera, 'camera must hold while the black formation remains');
  const formation = state.enemies.filter(enemy => enemy.waveId === preBoss.id);
  assert.ok(formation.some((enemy, index) => enemy.y !== spawnYs[index]),
    'the final formation must descend from above into the visible lane while the camera is held');
  for (const enemy of formation) {
    assert.ok(enemy.y >= state.cameraY + SPACE_ROUTE_02.playfield.y,
      `seed ${seed}: ${enemy.type} must enter below the top edge`);
    assert.ok(enemy.y + enemy.h <= state.cameraY + SPACE_ROUTE_02.playfield.y + SPACE_ROUTE_02.playfield.height,
      `seed ${seed}: ${enemy.type} must fit fully inside the combat lane before the gate can be cleared`);
  }
  const heldYs = formation.map(enemy => enemy.y);
  for (let frame = 0; frame < 60; frame++) updateSpaceRoute02(state, {}, 1 / 60);
  assert.deepEqual(formation.map(enemy => enemy.y), heldYs,
    'the visible formation must hold its positions until the player clears it');
  for (const enemy of state.enemies) if (enemy.waveId === preBoss.id) enemy.health = 0;
  updateSpaceRoute02(state, {}, 1 / 60);
  assert.equal(state.preBossGateActive, false);
  assert.ok(state.boss, `seed ${seed}: boss must be created when the pre-boss formation clears`);
  assert.equal(state.bossApproachActive, true, 'Lari must begin a separate approach state');
  assert.equal(state.boss.state, 'APPROACH');
  assert.equal(state.bossEncounterState, 'BOSS_INTRO');
  const approachCamera = state.cameraY;
  for (let frame = 0; frame < 11; frame++) updateSpaceRoute02(state, {}, 0.25);
  assert.equal(state.bossApproachActive, true, 'the approach must last the full 2.8 seconds');
  assert.equal(state.cameraY, approachCamera, 'the camera stays held while Lari enters');
  updateSpaceRoute02(state, {}, 0.1);
  assert.equal(state.bossApproachActive, false);
  assert.equal(state.bossEncounterState, 'BOSS_ACTIVE');
  assert.equal(state.boss.state, 'MANIFESTATION');
  assert.equal(state.cameraEvents.filter(event => event.type === 'boss-approach-complete').length, 1);
  assert.equal(state.cameraEvents.filter(event => event.type === 'boss-intro').length, 1, 'boss intro must be idempotent');
  for (let frame = 0; frame < 180; frame++) updateSpaceRoute02(state, {}, 1 / 60);
  assert.equal(state.cameraEvents.filter(event => event.type === 'boss-intro').length, 1, 'boss must not be re-created on later frames');
}
console.log('PASS: deterministic pre-Lari clear gate and single boss intro across ten seeds');
