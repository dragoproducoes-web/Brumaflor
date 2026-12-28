import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { createSpaceRoute02, updateSpaceRoute02, resolveBossVictory } from './src/space/space-route-02-engine.js';

let overallMaxFrameMs = 0;
let overallMaxEnemies = 0;
for (let seed = 1; seed <= 10; seed++) {
  const state = createSpaceRoute02({ seed });
  let gateSeen = false;
  let bossSeen = false;
  let maxEnemies = 0;
  let maxFrameMs = 0;
  let guard = 0;
  while (state.cameraY < state.routeLength && guard++ < 40000) {
    const start = performance.now();
    state.player.invulnerable = 1;
    state.enemyProjectiles = [];
    updateSpaceRoute02(state, {}, 1 / 60);
    maxFrameMs = Math.max(maxFrameMs, performance.now() - start);
    maxEnemies = Math.max(maxEnemies, state.enemies.length);
    if (state.preBossGateActive) {
      gateSeen = true;
      assert.equal(state.boss, null, `seed ${seed}: Fragmento must not spawn before the black formation is cleared`);
      assert.ok(state.enemies.some(enemy => enemy.waveId === state.preBossGateWaveId && enemy.health > 0), `seed ${seed}: black wave must remain present at the gate`);
      for (const enemy of state.enemies) if (enemy.waveId === state.preBossGateWaveId) enemy.health = 0;
    }
    if (state.boss && !bossSeen) {
      bossSeen = true;
      assert.equal(state.bossApproachActive, true);
      assert.equal(state.bossEncounterState, 'BOSS_INTRO');
      assert.equal(state.boss.state, 'APPROACH');
      const bossCamera = state.cameraY;
      while (state.bossApproachActive) updateSpaceRoute02(state, {}, 0.25);
      assert.equal(state.cameraY, bossCamera, 'the camera stays held throughout the complete Lari entrance');
      assert.equal(state.bossEncounterState, 'BOSS_ACTIVE');
      assert.equal(state.boss.state, 'MANIFESTATION');
      assert.equal(state.cameraEvents.filter(event => event.type === 'boss-approach-complete').length, 1);
      assert.equal(state.cameraEvents.filter(event => event.type === 'boss-intro').length, 1);
      state.boss.health = 0; state.boss.coreHealth = 0; state.boss.phase = 4; state.boss.head.health = 0;
      resolveBossVictory(state);
    }
    if (state.status !== 'running') break;
  }
  assert.ok(guard < 40000, `seed ${seed}: route update loop exceeded its safety guard`);
  assert.ok(gateSeen, `seed ${seed}: pre-Lari gate was never reached`);
  assert.ok(bossSeen, `seed ${seed}: Fragmento never entered after the gate`);
  if (state.status === 'running') {
    state.cameraY = state.routeLength - 1;
    updateSpaceRoute02(state, {}, 1 / 60);
  }
  assert.equal(state.status, 'victory', `seed ${seed}: arrival at Sangue Frio must finish the route`);
  overallMaxFrameMs = Math.max(overallMaxFrameMs, maxFrameMs);
  overallMaxEnemies = Math.max(overallMaxEnemies, maxEnemies);
  assert.equal(state.bossEncounterState, 'VICTORY');
  assert.ok(maxEnemies < 24, `seed ${seed}: active enemy count unexpectedly high (${maxEnemies})`);
  assert.ok(maxFrameMs < 50, `seed ${seed}: update spike ${maxFrameMs.toFixed(2)}ms exceeds 50ms`);
}
console.log(`PASS: ten-seed full-route simulation, black-wave gate, one-time Lari intro, post-boss arrival and bounded update cost (max update ${overallMaxFrameMs.toFixed(3)}ms; max active enemies ${overallMaxEnemies})`);
