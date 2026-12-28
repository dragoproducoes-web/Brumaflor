import assert from 'node:assert/strict';
import {
  createSpaceRoute02,
  updateSpaceRoute02,
  spawnSpaceRouteEnemyPattern,
} from './src/space/space-route-02-engine.js';
import {
  ENEMY_ARCHETYPES,
  SPACE_ROUTE_02,
  createRouteWaves,
  createRoutePatrols,
} from './src/space/space-route-02-data.js';

const field = SPACE_ROUTE_02.playfield;
const failures = [];
function check(name, run) {
  try {
    run();
    console.log('PASS:', name);
  } catch (error) {
    failures.push({ name, message: error.message });
    console.error('FAIL:', name, '-', error.message);
  }
}
function makeEnemySpec(type, index, count) {
  return {
    id: `top-entry-probe-${type}`,
    type,
    x: field.x + 72 + (index % 5) * 132,
    offsetX: 0,
    offsetY: (index % 4) * 28,
    formationId: 'top-entry-probe',
    formationSlot: index,
    formationCount: count,
    formationShape: 'free',
  };
}

check('every enemy archetype spawns fully above the top edge with an in-bounds X', () => {
  const state = createSpaceRoute02({ seed: 88001 });
  const worldY = 12000;
  state.cameraY = worldY;
  state.waves = [{
    id: 'all-archetypes-top-entry',
    worldY,
    formationShape: 'free',
    enemies: ENEMY_ARCHETYPES.map((archetype, index) =>
      makeEnemySpec(archetype.id, index, ENEMY_ARCHETYPES.length)),
  }];
  state.patrols = [];
  updateSpaceRoute02(state, {}, 0);

  assert.equal(state.enemies.length, ENEMY_ARCHETYPES.length,
    'the isolated probe wave must spawn every authored enemy archetype');
  const violations = [];
  for (const enemy of state.enemies) {
    if (enemy.spawnEdge !== 'top') violations.push(`${enemy.type} spawnEdge=${enemy.spawnEdge}`);
    if (enemy.x < field.x || enemy.x + enemy.w > field.x + field.width) {
      violations.push(`${enemy.type} X starts outside the playfield`);
    }
    if (enemy.y + enemy.h > state.cameraY + field.y) {
      violations.push(`${enemy.type} body starts at/below the upper edge`);
    }
    if (enemy.ingressEdge !== undefined) violations.push(`${enemy.type} still has lateral ingress state`);
  }
  assert.deepEqual(violations, [], 'enemy spawn violations: ' + violations.join('; '));
});

check('stationary patrol enemies enter from above and settle in the visible lane', () => {
  const patrol = createRoutePatrols(88002).find(item =>
    item.enemies.some(enemy => enemy.type === 'cargo-lock'));
  assert.ok(patrol, 'the authored patrol catalogue must include a stationary cargo-lock enemy');

  const state = createSpaceRoute02({ seed: 88002 });
  state.waves = [];
  state.patrols = [patrol];
  state.cameraY = patrol.worldY;
  state.player.invulnerable = 100;
  updateSpaceRoute02(state, {}, 0);

  const anchor = state.enemies.find(enemy => enemy.type === 'cargo-lock');
  assert.ok(anchor, 'the cargo-lock patrol enemy must spawn');
  assert.equal(anchor.spawnEdge, 'top');
  assert.ok(anchor.y + anchor.h <= state.cameraY + field.y,
    'the anchor body must begin completely above the playfield');
  anchor.fireCooldown = 999;

  for (let frame = 0; frame < 60; frame++) updateSpaceRoute02(state, {}, 1 / 60);
  const screenY = anchor.y - state.cameraY;
  assert.equal(anchor.anchorEntryComplete, true,
    'the stationary patrol must finish its bounded top-entry approach');
  assert.ok(screenY >= field.y && screenY <= field.y + field.height * .45,
    'a stationary patrol enemy must enter from above and settle in the visible upper combat lane');
  assert.equal(anchor.ingressEdge, undefined);
});

check('the final pre-Lari formation enters fully into view before the 88% gate holds it', () => {
  const seed = 88003;
  const state = createSpaceRoute02({ seed });
  const waves = createRouteWaves(seed);
  const finalFormation = waves.at(-2);
  const bossWave = waves.at(-1);
  state.waves = [finalFormation, bossWave];
  state.patrols = [];
  state.cameraY = finalFormation.worldY - 1;
  state.player.invulnerable = 100;

  updateSpaceRoute02(state, {}, 1 / 60);
  assert.equal(state.preBossGateActive, true,
    'the last authored formation must activate the pre-Lari clear gate');
  assert.equal(state.boss, null,
    'Lari must not start while the final formation is alive');

  const heldCameraY = state.cameraY;
  const formation = state.enemies.filter(enemy => enemy.waveId === finalFormation.id);
  assert.equal(formation.length, finalFormation.enemies.length);
  for (const enemy of formation) {
    enemy.fireCooldown = 999;
    enemy.fireTelegraph = 0;
  }

  for (let frame = 0; frame < 180; frame++) updateSpaceRoute02(state, {}, 1 / 60);

  assert.equal(state.cameraY, heldCameraY,
    'camera must remain at the gate while the formation is being cleared');
  for (const enemy of formation) {
    assert.ok(state.enemies.includes(enemy), `${enemy.type} must remain available until destroyed`);
    assert.equal(enemy.spawnEdge, 'top');
    assert.ok(enemy.x >= field.x && enemy.x + enemy.w <= field.x + field.width);
    assert.ok(enemy.y >= state.cameraY + field.y,
      `${enemy.type} must descend fully into the visible playfield`);
    assert.ok(enemy.y + enemy.h <= state.cameraY + field.y + field.height,
      `${enemy.type} must remain fully visible while the gate is active`);
  }

  const heldFormationY = formation.map(enemy => enemy.y);
  for (let frame = 0; frame < 60; frame++) updateSpaceRoute02(state, {}, 1 / 60);
  assert.deepEqual(formation.map(enemy => enemy.y), heldFormationY,
    'the formation must hold its visible positions after the entry phase');

  for (const enemy of formation) enemy.health = 0;
  updateSpaceRoute02(state, {}, 1 / 60);
  assert.equal(state.preBossGateActive, false,
    'destroying every visible formation member must release the 88% gate');
  assert.ok(state.boss, 'clearing the last formation must begin Lari introduction');
  assert.equal(state.bossApproachActive, true);
  assert.equal(state.boss.state, 'APPROACH');
  assert.equal(state.bossEncounterState, 'BOSS_INTRO');
  assert.ok(state.boss.y + state.boss.h < state.cameraY + field.y,
    'Lari must start fully above the visible playfield');
  assert.equal(state.boss.vulnerability, 0);
  assert.equal(state.boss.pendingAttack, null);
  assert.equal(state.enemyProjectiles.length, 0);
  const bossCameraY = state.cameraY;
  for (let frame = 0; frame < 11; frame++) updateSpaceRoute02(state, {}, 0.25);
  assert.equal(state.bossApproachActive, true, 'Lari entrance lasts 2.8 seconds');
  assert.equal(state.cameraY, bossCameraY, 'camera remains still throughout the entrance');
  assert.equal(state.boss.pendingAttack, null);
  assert.equal(state.enemyProjectiles.length, 0);
  updateSpaceRoute02(state, {}, 0.1);
  assert.equal(state.bossApproachActive, false);
  assert.equal(state.boss.state, 'MANIFESTATION');
  assert.equal(state.bossEncounterState, 'BOSS_ACTIVE');
  assert.ok(state.boss.y >= state.cameraY + field.y,
    'Lari is visible before combat starts');
  assert.equal(state.cameraEvents.filter(event => event.type === 'boss-approach-complete').length, 1);
  assert.equal(state.cameraEvents.filter(event => event.type === 'boss-intro').length, 1,
    'the gate must start exactly one boss introduction');
  for (let frame = 0; frame < 12; frame++) updateSpaceRoute02(state, {}, 0.1);
  assert.equal(state.boss.pendingAttack, null,
    'Lari must wait through the post-entry attack cooldown');
});

check('Flock Anchor pulse-ring emits twelve projectiles without stopping the game loop', () => {
  const state = createSpaceRoute02({ seed: 88004 });
  const enemy = {
    id: 'pulse-ring-probe',
    x: 430, y: 260, w: 48, h: 48,
    firePattern: 'pulse-ring',
  };
  const emitted = spawnSpaceRouteEnemyPattern(state, enemy, 'pulse-ring');
  assert.equal(emitted, 12,
    'the flock-anchor pulse ring must emit all twelve authored projectiles');
  assert.ok(state.enemyProjectiles.every(shot => shot.pattern === 'pulse-ring'));
});

if (failures.length) {
  throw new Error('Enemy ingress/final gate regressions: ' +
    failures.map(item => item.name + ' => ' + item.message).join(' | '));
}
console.log('PASS: top-only enemy ingress, visible pre-Lari gate and pulse-ring attack');
