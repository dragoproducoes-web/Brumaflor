import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02, damageBossArm, damageBossCore, damageBossHead, activateVectorRupture } from './src/space/space-route-02-engine.js';

function createBossState(seed = 1) {
  const state = createSpaceRoute02({ seed });
  state.cameraY = state.waves.at(-1).worldY;
  state.waves = state.waves.slice(-1);
  updateSpaceRoute02(state, {}, 0.01);
  assert.ok(state.boss, 'the final wave marker must create the Fragmento de Lari');
  while (state.bossApproachActive) updateSpaceRoute02(state, {}, 0.25);
  return state;
}

// Lari restores two visible arm hitboxes and advances through staged weak points.
const bossState = createBossState(31);
const boss = bossState.boss;
assert.deepEqual([boss.core.w, boss.core.h], [88, 88]);
assert.deepEqual([boss.core.x, boss.core.y], [boss.x + (boss.w - boss.core.w) / 2, boss.y + 62]);
assert.ok(boss.arms.left.hitbox && boss.arms.right.hitbox);
const maxHealth = boss.maxHealth;
boss.vulnerability = 3;
assert.equal(damageBossCore(bossState, 200), false, 'the core must remain shielded while arms are active');
assert.equal(damageBossArm(bossState, 'left', 999), true);
assert.equal(damageBossArm(bossState, 'right', 999), true);
assert.equal(boss.phase, 2);
assert.equal(damageBossCore(bossState, 200), true);
assert.equal(boss.health, maxHealth - boss.arms.left.maxHealth - boss.arms.right.maxHealth - 200);
assert.equal(damageBossCore(bossState, 999), true);
assert.equal(boss.phase, 3, 'crossing the core threshold exposes the unstable core');
assert.equal(damageBossCore(bossState, 999), true);
assert.equal(boss.phase, 4, 'the unstable core reveals a fourth humanoid head stage');
assert.equal(boss.defeated, false, 'the body collapse does not finish the encounter');
assert.equal(damageBossHead(bossState, 9999), true);
assert.equal(boss.defeated, true, 'the head is the final weak point');
assert.equal(bossState.routeExitOpened, true);

// The simplified cycle must expose the core after a telegraphed attack without phase gates.
const phaseState = createBossState(35);
const phaseBoss = phaseState.boss;
phaseBoss.attackCooldown = 0.01;
updateSpaceRoute02(phaseState, {}, 0.02);
assert.ok(phaseBoss.pendingAttack, 'boss attack is telegraphed');
assert.equal(phaseBoss.vulnerability, 0, 'arms are not vulnerable while telegraphing');
for (let i = 0; i < 10 && phaseBoss.vulnerability <= 0; i++) updateSpaceRoute02(phaseState, {}, 0.1);
assert.ok(phaseBoss.vulnerability > 0, 'attack cycle must open arm vulnerability');

// Dash damages targets crossed between its start and end positions.
const dashState = createSpaceRoute02({ seed: 32 });
dashState.waves = [];
const player = dashState.player;
dashState.enemies = [{
  id: 'dash-crossing-target', type: 'black-dart', label: 'Dash target',
  x: player.x + 2, y: player.y - 74, w: 22, h: 22,
  health: 18, maxHealth: 18, speed: 0, behavior: 'anchor', firePattern: 'single-aimed',
  fireCooldown: 99, fireTelegraph: 0, age: 0, phase: 0, hitFlash: 0,
  score: 80, lootChance: 0, destroyed: false, waveId: 'dash-test',
}];
updateSpaceRoute02(dashState, { boost: true, moveUp: true }, 0.016);
assert.equal(dashState.kills, 1, 'dash must damage and destroy an enemy intersecting the swept thrust path');
assert.ok(dashState.cameraEvents.some(event => event.type === 'dash-hit'), 'dash hit feedback must be emitted');

// Rupture actively flies through targets and returns to its original screen position.
const ruptureState = createSpaceRoute02({ seed: 33 });
ruptureState.waves = [];
const rupturePlayer = ruptureState.player;
const origin = { x: rupturePlayer.x, screenY: rupturePlayer.screenY };
ruptureState.player.vectorEnergy = 100;
ruptureState.enemies = [{
  id: 'rupture-crossing-target', type: 'black-dart', label: 'Rupture target',
  x: rupturePlayer.x - 150, y: ruptureState.cameraY + 260, w: 28, h: 28,
  health: 240, maxHealth: 240, speed: 0, behavior: 'anchor', firePattern: 'single-aimed',
  fireCooldown: 99, fireTelegraph: 0, age: 0, phase: 0, hitFlash: 0,
  score: 80, lootChance: 0, destroyed: false, waveId: 'rupture-test',
}, {
  id: 'rupture-second-target', type: 'nano-serpent', label: 'Second rupture target',
  x: rupturePlayer.x + 140, y: ruptureState.cameraY + 220, w: 34, h: 34,
  health: 138, maxHealth: 138, speed: 0, behavior: 'anchor', firePattern: 'black-lance',
  fireCooldown: 99, fireTelegraph: 0, age: 0, phase: 0, hitFlash: 0,
  score: 520, lootChance: 0, destroyed: false, waveId: 'rupture-test',
}, {
  id: 'rupture-offscreen-target', type: 'black-dart', label: 'Offscreen target',
  x: rupturePlayer.x, y: ruptureState.cameraY + 880, w: 28, h: 28,
  health: 300, maxHealth: 300, speed: 0, behavior: 'anchor', firePattern: 'single-aimed',
  fireCooldown: 99, fireTelegraph: 0, age: 0, phase: 0, hitFlash: 0,
  score: 80, lootChance: 0, destroyed: false, waveId: 'rupture-test',
}];
assert.equal(activateVectorRupture(ruptureState), true);
assert.equal(ruptureState.player.vectorTargets.includes('rupture-offscreen-target'), false, 'offscreen enemies must not enter the automatic target list');
assert.equal(ruptureState.player.vectorEnergy, 0, 'Ruptura must consume the full vector meter');
assert.ok(ruptureState.player.vectorLeg || ruptureState.player.vectorTargets.length > 0, 'Ruptura must create a travel sequence');
for (let i = 0; i < 80 && ruptureState.player.vectorActive > 0; i++) updateSpaceRoute02(ruptureState, {}, 0.05);
assert.equal(ruptureState.kills, 2, 'Ruptura must destroy every visible selected host regardless of its remaining health');
assert.equal(ruptureState.player.x, origin.x, 'Ruptura must return the ship to its original horizontal position');
assert.ok(Math.abs(ruptureState.player.screenY - origin.screenY) < 0.1, 'Ruptura must return to the same on-screen height while the camera scrolls');
assert.ok(ruptureState.cameraEvents.some(event => event.type === 'vector-return'), 'Ruptura must publish a return event');
assert.ok(ruptureState.player.vectorEnergy < 10, 'kills by the ultimate must not refund its spent energy');

// Protected neutral wildlife must never enter the automatic target list.
const neutralState = createSpaceRoute02({ seed: 34 });
neutralState.waves = [];
neutralState.player.vectorEnergy = 100;
neutralState.enemies = [{
  id: 'protected-whale', type: 'cyborg-space-whale', x: 430, y: 230, w: 116, h: 116,
  health: 240, maxHealth: 240, neutralUntilProvoked: true, provoked: false,
  speed: 0, behavior: 'anchor', firePattern: 'sonic-arc', fireCooldown: 99,
  fireTelegraph: 0, age: 0, phase: 0, hitFlash: 0, score: 900, lootChance: 0,
  destroyed: false, waveId: 'protected-test',
}];
assert.equal(activateVectorRupture(neutralState), false);
assert.equal(neutralState.player.vectorEnergy, 100);
console.log('PASS: Fragmento de Lari multi-stage weak points, dash thrust damage, automatic Ruptura travel/return and protected-target rules');
