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

{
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
  for (const enemy of state.enemies) {
    assert.equal(enemy.spawnEdge, 'top', `${enemy.type} must declare top-only entry`);
    assert.ok(enemy.x >= field.x && enemy.x + enemy.w <= field.x + field.width,
      `${enemy.type} must start horizontally inside the playfield`);
    assert.ok(enemy.y + enemy.h <= state.cameraY + field.y,
      `${enemy.type} body must begin fully above the top boundary`);
    assert.equal(enemy.ingressEdge, undefined,
      `${enemy.type} must not use the old lateral cubic ingress`);
  }
}
console.log('PASS: every enemy archetype begins fully above the top edge with an in-bounds X');

{
  const patrol = createRoutePatrols(88002).find(item =>
    item.enemies.some(enemy => ['cargo-lock'].includes(enemy.type)));
  assert.ok(patrol, 'the authored patrol catalogue must include a stationary cargo-lock enemy');

  const state = createSpaceRoute02({ seed: 88002 });
  state.waves = [];
  state.patrols = [patrol];
  state.cameraY = patrol.worldY;
  updateSpaceRoute02(state, {}, 0);

  const anchor = state.enemies.find(enemy => enemy.type === 'cargo-lock');
  assert.ok(anchor, 'the cargo-lock patrol enemy must spawn');
  assert.equal(anchor.spawnEdge, 'top');
  assert.ok(anchor.y + anchor.h <= state.cameraY + field.y,
    'the anchor body must begin completely above the playfield');

  for (let frame = 0; frame < 150; frame++) updateSpaceRoute02(state, {}, 1 / 60);
  const screenY = anchor.y - state.cameraY;
  assert.ok(screenY >= field.y && screenY <= field.y + field.height * .45,
    'a stationary patrol enemy must enter from above and settle in the visible upper combat lane');
  assert.equal(anchor.ingressEdge, undefined);
}
console.log('PASS: stationary patrol enemies enter from above and settle in the visible lane');

{
  const seed = 88003;
  const state = createSpaceRoute02({ seed });
  const waves = createRouteWaves(seed);
  const finalFormation = waves.at(-2);
  const bossWave = waves.at(-1);
  state.waves = [finalFormation, bossWave];
  state.patrols = [];
  state.cameraY = finalFormation.worldY - 1;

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
  assert.ok(state.boss, 'clearing the last formation must spawn Lari immediately');
  assert.equal(state.bossEncounterState, 'BOSS_ACTIVE');
  assert.equal(state.cameraEvents.filter(event => event.type === 'boss-intro').length, 1,
    'the gate must start exactly one boss introduction');
}
console.log('PASS: 88% pre-Lari gate holds only after the whole formation enters the visible playfield');

{
  const state = createSpaceRoute02({ seed: 88004 });
  const enemy = {
    id: 'pulse-ring-probe',
    x: 430, y: 260, w: 48, h: 48,
    firePattern: 'pulse-ring',
  };
  assert.doesNotThrow(() => spawnSpaceRouteEnemyPattern(state, enemy, 'pulse-ring'),
    'pulse-ring must never throw while the final formation is firing');
  assert.equal(state.enemyProjectiles.length, 12,
    'the flock-anchor pulse ring must emit all twelve authored projectiles');
  assert.ok(state.enemyProjectiles.every(shot => shot.pattern === 'pulse-ring'));
}
console.log('PASS: Flock Anchor pulse-ring emits twelve projectiles without stopping the game loop');
