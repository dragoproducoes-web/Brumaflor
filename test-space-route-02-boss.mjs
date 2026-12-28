import assert from 'node:assert/strict';
import {
  createSpaceRoute02, updateSpaceRoute02, damageBossArm, damageBossCore, damageBossHead,
  resolveBossVictory, activateVectorRupture,
} from './src/space/space-route-02-engine.js';

function createBossState(seed = 1) {
  const state = createSpaceRoute02({ seed });
  state.cameraY = state.waves.at(-1).worldY;
  state.waves = state.waves.slice(-1);
  updateSpaceRoute02(state, {}, 0.01);
  assert.ok(state.boss, 'the final marker must create the Fragmento de Lari');
  while (state.bossApproachActive) updateSpaceRoute02(state, {}, 0.25);
  assert.equal(state.boss.state, 'MANIFESTATION', 'combat tests start only after the visible entrance completes');
  return state;
}

const state = createBossState(5);
assert.ok(state.boss.core, 'Lari must expose the central core');
assert.ok(state.boss.arms.left && state.boss.arms.right, 'Lari must restore both independent arms');
assert.equal(state.boss.phase, 1);
assert.equal(state.boss.health, state.boss.maxHealth);
state.enemyProjectiles = [];
for (let i = 0; i < 30 && !state.boss.pendingAttack; i++) updateSpaceRoute02(state, {}, 0.1);
assert.ok(state.boss.pendingAttack, 'boss must telegraph an attack before launching projectiles');
assert.equal(state.enemyProjectiles.length, 0, 'telegraph interval must give the player time to react');
for (let i = 0; i < 8; i++) updateSpaceRoute02(state, {}, 0.1);
assert.ok(state.enemyProjectiles.length > 0, 'attack launches only after the telegraph interval');
assert.ok(state.boss.vulnerability > 0, 'boss attack cycles must open a readable core-vulnerability window');

const before = state.boss.health;
assert.equal(damageBossCore(state, 300), false, 'core is shielded during the arm phase');
assert.equal(damageBossArm(state, 'left', 999), true);
assert.equal(damageBossArm(state, 'right', 999), true);
assert.equal(state.boss.phase, 2, 'both arm destructions must expose the core');
assert.ok(state.boss.health < before);
assert.equal(damageBossCore(state, 999), true);
assert.equal(state.boss.phase, 3, 'the unstable core must become its own damage stage');
assert.equal(state.boss.coreHealth, Math.floor(state.boss.coreMaxHealth * .42));
assert.equal(damageBossCore(state, 999), true);
assert.equal(state.boss.phase, 4, 'core collapse reveals the humanoid head');
assert.equal(damageBossHead(state, 9999), true);
assert.equal(state.boss.defeated, true, 'final head destruction defeats Lari');
assert.equal(state.routeExitOpened, true);
const rewardsBefore = state.relayFragments;
assert.equal(resolveBossVictory(state), false, 'boss defeat and rewards must be idempotent');
assert.equal(state.relayFragments, rewardsBefore);
assert.equal(state.status, 'running', 'campaign victory requires reaching the route exit after the boss');
state.cameraY = 95999;
updateSpaceRoute02(state, {}, 0.01);
assert.equal(state.status, 'victory');
assert.equal(state.relayFragments, rewardsBefore);

const bombState = createBossState(6);
bombState.boss.pendingAttack = 'LOCKED-TELEGRAPH';
bombState.boss.telegraphTimer = 10;
bombState.boss.attackCooldown = 999;
bombState.boss.vulnerability = 0;
bombState.player.bombs = 1;
const closedHealth = bombState.boss.health;
updateSpaceRoute02(bombState, { bombPressed: true }, 0.01);
assert.equal(bombState.boss.health, closedHealth, 'EMP must not bypass a closed core');
assert.equal(bombState.player.bombs, 0);
bombState.player.bombs = 1;
bombState.boss.vulnerability = 0.5;
updateSpaceRoute02(bombState, { bombPressed: true }, 0.01);
assert.ok(bombState.boss.health < closedHealth, 'EMP may damage one exposed arm during the first phase');

const ruptureState = createBossState(17);
ruptureState.enemies = [];
ruptureState.player.vectorEnergy = 100;
ruptureState.boss.vulnerability = 1;
const ruptureBefore = ruptureState.boss.health;
assert.equal(activateVectorRupture(ruptureState), true, 'Ruptura must include exposed arms as targets');
assert.ok(ruptureState.player.vectorTargets.includes('boss-left-arm') || ruptureState.player.vectorTargets.includes('boss-right-arm'));
for (let i = 0; i < 80 && ruptureState.player.vectorActive > 0; i++) updateSpaceRoute02(ruptureState, {}, 0.05);
assert.ok(ruptureState.boss.health < ruptureBefore, 'Ruptura must reach and damage the core through the normal target flow');
console.log('PASS: Lari dual-arm gate, staged core, telegraphed attacks, EMP/Ruptura targeting and one-time campaign rewards');
