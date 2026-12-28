import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  createSpaceRoute02, updateSpaceRoute02, damageBossArm, damageBossCore, damageBossHead,
} from './src/space/space-route-02-engine.js';
import { getSpaceRouteShipSpriteFrame, LARI_HEAD_ART_PROFILE } from './src/space/space-route-02-renderer.js';

function createBossState(seed = 91) {
  const state = createSpaceRoute02({ seed });
  state.cameraY = state.waves.at(-1).worldY;
  state.waves = state.waves.slice(-1);
  updateSpaceRoute02(state, {}, 0.01);
  assert.ok(state.boss, 'Lari must spawn');
  while (state.bossApproachActive) updateSpaceRoute02(state, {}, 0.25);
  state.waves = [];
  state.boss.vulnerability = 2;
  updateSpaceRoute02(state, {}, 0.01);
  return state;
}

const state = createBossState();
const boss = state.boss;

// Lari's clickable parts must occupy the same coordinates as the artwork.
// The arm polygons span 88×94 around their animated pivot; the core ring spans 98×98.
// The head's crown reaches 112px above its render pivot and the face reaches 55px below it.
const armSwayLeft = Math.sin(state.elapsed * 0.8) * 4;
const armSwayRight = Math.sin(state.elapsed * 0.8 + 1.2) * 4;
assert.deepEqual(boss.arms.left.hitbox, {
  x: boss.x - 102, y: boss.y + 13 + armSwayLeft, w: 88, h: 94,
}, 'left arm hitbox must match the drawn polygon and its vertical sway');
assert.deepEqual(boss.arms.right.hitbox, {
  x: boss.x + 182, y: boss.y + 13 + armSwayRight, w: 88, h: 94,
}, 'right arm hitbox must match the mirrored drawn polygon and its vertical sway');
assert.deepEqual(
  { x: boss.core.x, y: boss.core.y, w: boss.core.w, h: boss.core.h },
  { x: boss.x + 91, y: boss.y + 57, w: 98, h: 98 },
  'core hitbox must cover the visible 49px ring without sitting low/right of it',
);
assert.deepEqual(boss.head.hitbox, {
  x: boss.x + 86, y: boss.y - 39, w: 108, h: 167,
}, 'head hitbox must include the crown tip and lower face without a downward offset');

updateSpaceRoute02(state, {}, 0.17);
assert.deepEqual(boss.arms.left.hitbox, {
  x: boss.x - 102,
  y: boss.y + 13 + Math.sin(state.elapsed * 0.8) * 4,
  w: 88, h: 94,
}, 'arm collision boxes must follow the same sway phase after every update');

assert.deepEqual(Object.keys(boss.arms).sort(), ['left', 'right']);
assert.ok(boss.arms.left.hitbox && boss.arms.right.hitbox, 'both arms need independent damage boxes');
assert.equal(boss.phase, 1, 'fight begins in arm phase');

assert.equal(LARI_HEAD_ART_PROFILE.anchorOffsetY, -32,
  'the visible crown/face must keep the same boss-relative render pivot after hitbox expansion');
assert.deepEqual(boss.arms.left.hitbox, {
  x: boss.x - 102, y: boss.y + 13 + Math.sin(state.elapsed * 0.8) * 4, w: 88, h: 94,
}, 'left arm hitbox must match the drawn polygon and its vertical sway');
assert.deepEqual(boss.arms.right.hitbox, {
  x: boss.x + 182, y: boss.y + 13 + Math.sin(state.elapsed * 0.8 + 1.2) * 4, w: 88, h: 94,
}, 'right arm hitbox must match the mirrored drawn polygon and its vertical sway');
assert.deepEqual(
  { x: boss.core.x, y: boss.core.y, w: boss.core.w, h: boss.core.h },
  { x: boss.x + 91, y: boss.y + 57, w: 98, h: 98 },
  'core hitbox must cover the visible ring without sitting low/right of it',
);
assert.deepEqual(boss.head.hitbox, {
  x: boss.x + 86, y: boss.y - 39, w: 108, h: 167,
}, 'head hitbox must include the crown tip and lower face');

assert.equal(damageBossCore(state, 20), false, 'core remains protected until both arms are destroyed');
state.boss.vulnerability = 0;
assert.equal(damageBossArm(state, 'left', 20), false, 'arms cannot be damaged outside the announced vulnerability window');
state.boss.vulnerability = 2;
assert.equal(damageBossArm(state, 'left', 999), true);
assert.equal(boss.arms.left.destroyed, true);
assert.equal(boss.phase, 1, 'destroying one arm does not skip the other');
assert.equal(damageBossArm(state, 'right', 999), true);
assert.equal(boss.phase, 2, 'destroying both arms exposes the core phase');
assert.equal(damageBossCore(state, 999), true);
assert.equal(boss.phase, 3, 'crossing the core threshold must trigger the unstable final phase');
assert.equal(boss.phaseLabel, 'NÚCLEO INSTÁVEL');
assert.equal(boss.defeated, false, 'phase three must remain a playable final damage stage');
assert.equal(damageBossCore(state, 999), true);
assert.equal(boss.phase, 4, 'destroying the unstable core reveals the humanoid head');
assert.equal(boss.defeated, false, 'the head is the final stage, not an instant victory');
boss.vulnerability = 1.5;
assert.equal(damageBossHead(state, 9999), true);
assert.equal(boss.defeated, true, 'the final head reserve must be defeated normally');

// A fast projectile must damage a core crossed between its previous and current positions.
const swept = createBossState(92);
const target = swept.boss;
damageBossArm(swept, 'left', 999);
damageBossArm(swept, 'right', 999);
target.vulnerability = 1.5;
updateSpaceRoute02(swept, {}, 0.01);
const before = target.health;
const core = target.core;
swept.playerProjectiles = [{
  id: 'swept-core-shot', x: core.x + core.w / 2 - 4,
  y: core.y + core.h + 12, w: 8, h: 8, vx: 0, vy: -2400,
  damage: 12, life: 1, pattern: 'vector-cannon', pierce: false,
}];
updateSpaceRoute02(swept, {}, 0.05);
assert.ok(target.health < before, 'swept projectile collision must damage the core even when its endpoint passes beyond it');

// The same swept collision path must reach the restored arm hitboxes in phase one.
const armSweep = createBossState(93);
const leftArm = armSweep.boss.arms.left;
const armHealthBefore = leftArm.health;
armSweep.playerProjectiles = [{
  id: 'swept-arm-shot', x: leftArm.hitbox.x + leftArm.hitbox.w / 2 - 4,
  y: leftArm.hitbox.y + leftArm.hitbox.h + 12, w: 8, h: 8, vx: 0, vy: -2400,
  damage: 13, life: 1, pattern: 'vector-cannon', pierce: false,
}];
updateSpaceRoute02(armSweep, {}, 0.05);
assert.ok(leftArm.health < armHealthBefore, 'swept projectile collision must damage the arm hitbox');

// The ship atlas must never switch to effect-only frames during dash, hit flash or vector travel.
const base = { vx: 0, speed: 370, vectorSequence: null, hitFlash: 0, dashCooldown: 0 };
const stableFrame = getSpaceRouteShipSpriteFrame(base);
assert.equal(stableFrame, 0);
assert.equal(getSpaceRouteShipSpriteFrame({ ...base, dashCooldown: 0.8 }), stableFrame, 'dash effects must not replace the ship with an effect frame');
assert.equal(getSpaceRouteShipSpriteFrame({ ...base, hitFlash: 0.2 }), stableFrame, 'damage feedback must not replace the ship with a flash frame');
assert.equal(getSpaceRouteShipSpriteFrame({ ...base, vectorSequence: { phase: 'outbound' } }), stableFrame, 'vector travel must keep the ship body visible');
assert.ok([0, 1, 3].includes(getSpaceRouteShipSpriteFrame({ ...base, vx: 200 })), 'banking may use only stable ship poses');
const rendererSource = fs.readFileSync(new URL('./src/space/space-route-02-renderer.js', import.meta.url), 'utf8');
const shipRenderer = rendererSource.match(/function drawShip\([\s\S]*?\n}\s*function drawProjectiles/)?.[0] || '';
assert.ok(shipRenderer, 'ship renderer must exist');
assert.doesNotMatch(shipRenderer, /const blink|blink \?/i, 'ship rendering must not blink by hiding/reducing the main sprite');
assert.match(shipRenderer, /g\.globalAlpha = 1/, 'main ship sprite must render at stable opacity');
console.log('PASS: Lari four-stage fight, core phase gate, swept projectile damage and stable ship sprite frames');
