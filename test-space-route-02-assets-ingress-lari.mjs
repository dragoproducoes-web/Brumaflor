import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSpaceRoute02, updateSpaceRoute02, damageBossArm, damageBossCore, damageBossHead, LARI_COMBAT_PROFILE } from './src/space/space-route-02-engine.js';
import { getRouteAsteroidVisualRadius } from './src/space/space-route-02-hazards.js';
import { SPACE_ROUTE_02 } from './src/space/space-route-02-data.js';

const failures = [];
function check(name, run) {
  try { run(); console.log('PASS:', name); }
  catch (error) { failures.push({ name, message: error.message }); console.error('FAIL:', name, '-', error.message); }
}
const rendererSource = readFileSync(new URL('./src/space/space-route-02-renderer.js', import.meta.url), 'utf8');
const spaceRendererModule = await import('./src/space/space-route-02-renderer.js');


check('ship atlas selection does not depend on canvas pixel readback', () => {
  assert.doesNotMatch(rendererSource, /getImageData\s*\(/, 'ship frame visibility must not call getImageData');
  assert.match(rendererSource, /export function getSpaceRouteShipSpriteSourceRect/,
    'renderer must expose metadata-based source-cell selection');
});
check('ship atlas returns only intact body-frame rectangles', () => {
  assert.equal(typeof spaceRendererModule.getSpaceRouteShipSpriteSourceRect, 'function');
  assert.deepEqual(spaceRendererModule.getSpaceRouteShipSpriteSourceRect(0), { x: 0, y: 0, width: 128, height: 128 });
  assert.deepEqual(spaceRendererModule.getSpaceRouteShipSpriteSourceRect(1), { x: 128, y: 0, width: 128, height: 128 });
  assert.deepEqual(spaceRendererModule.getSpaceRouteShipSpriteSourceRect(3), { x: 384, y: 0, width: 128, height: 128 });
  for (const frame of [2,4,5,6,7,8,9,10,11,-1,12]) {
    assert.equal(spaceRendererModule.getSpaceRouteShipSpriteSourceRect(frame), null, 'effect/invalid frame must not be selected as ship body');
  }
});
check('real campaign asteroids enter from all four viewport edges on straight inertial paths', () => {
  const state = createSpaceRoute02({ seed: 14502 });
  state.cameraY = 14500;
  state.waves = [];
  state.patrols = [];
  updateSpaceRoute02(state, {}, 0.016);
  assert.ok(state.asteroids.length > 0, 'asteroid belt must create moving objects');
  const edges = new Set(state.asteroids.map(rock => rock.entryMode));
  for (const edge of ['left','right','top','bottom']) assert.ok(edges.has(edge), 'missing asteroid entry edge ' + edge);
  for (const rock of state.asteroids) {
    assert.equal(rock.flightMode, 'inertial', rock.id + ' must not use curved ingress');
    const radius = getRouteAsteroidVisualRadius(rock);
    if (rock.entryMode === 'left') assert.ok(rock.entryStart.x + radius <= SPACE_ROUTE_02.playfield.x - 48);
    if (rock.entryMode === 'right') assert.ok(rock.entryStart.x - radius >= SPACE_ROUTE_02.playfield.x + SPACE_ROUTE_02.playfield.width + 48);
    if (rock.entryMode === 'top') assert.ok(rock.entryStart.y + radius <= state.cameraY + SPACE_ROUTE_02.playfield.y - 48);
    if (rock.entryMode === 'bottom') assert.ok(rock.entryStart.y - radius >= state.cameraY + SPACE_ROUTE_02.playfield.y + SPACE_ROUTE_02.playfield.height + 48);
  }
});
check('the guaranteed colossal asteroid 85 is also kept fully outside its lateral entry edge', () => {
  const state = createSpaceRoute02({ seed: 85025 });
  const worldY = 14000 + 220 + 85 * 420;
  state.cameraY = worldY - 300;
  state.waves = [];
  state.patrols = [];
  updateSpaceRoute02(state, {}, 0);
  const secret = state.asteroids.find(rock => rock.id === 'route02-asteroid-85');
  assert.ok(secret, 'secret asteroid 85 must spawn in its authored belt window');
  assert.ok(['left','right'].includes(secret.entryMode), 'secret asteroid must use lateral ingress');
  const radius = getRouteAsteroidVisualRadius(secret);
  if (secret.entryMode === 'left') {
    assert.ok(secret.entryStart.x + radius <= SPACE_ROUTE_02.playfield.x - 48);
  } else {
    assert.ok(secret.entryStart.x - radius >= SPACE_ROUTE_02.playfield.x + SPACE_ROUTE_02.playfield.width + 48);
  }
});
check('asteroid visual radius includes the actual renderer halo', () => {
  const rock = { radius: 40, depthScale: 1.38, massClass: 'heavy', loot: true, secret: false };
  const expected = rock.radius * rock.depthScale * 1.68;
  assert.ok(Math.abs(getRouteAsteroidVisualRadius(rock) - expected) < 1e-9,
    'visual radius must include 1.68x halo outside the depth-scaled body');
});
check('Lari preserves four stages with a doubled 4,120 HP profile and final face reserve', () => {
  const state = createSpaceRoute02({ seed: 26025 });
  state.cameraY = state.waves.at(-1).worldY;
  state.waves = state.waves.slice(-1);
  updateSpaceRoute02(state, {}, 0.01);
  const boss = state.boss;
  assert.ok(boss, 'Lari must spawn');
  assert.equal(boss.maxHealth, 4120);
  assert.equal(boss.arms.left.maxHealth, 520);
  assert.equal(boss.arms.right.maxHealth, 520);
  assert.equal(boss.coreMaxHealth, 1440);
  assert.equal(boss.head.maxHealth, 1640, 'final face must have the highest individual health reserve');
  assert.equal(boss.phase, 1);
  assert.equal(boss.maxHealth, boss.arms.left.maxHealth + boss.arms.right.maxHealth + boss.coreMaxHealth + boss.head.maxHealth,
    'boss reserve must equal the sum of its four destructible phases');
  boss.vulnerability = 3;
  assert.equal(damageBossArm(state, 'left', 999), true);
  assert.equal(damageBossArm(state, 'right', 999), true);
  assert.equal(boss.phase, 2);
  boss.vulnerability = 3;
  assert.equal(damageBossCore(state, 999), true);
  assert.equal(boss.phase, 3);
  boss.vulnerability = 3;
  assert.equal(damageBossCore(state, 999), true);
  assert.equal(boss.phase, 4);
  assert.equal(boss.defeated, false, 'revealing the face must not auto-defeat Lari');
  boss.vulnerability = 3;
  assert.equal(damageBossHead(state, 1639), true);
  assert.equal(boss.defeated, false);
  assert.equal(damageBossHead(state, 1), true);
  assert.equal(boss.defeated, true, 'only the final face hit completes the encounter');
});
check('Lari difficulty profile shortens openings and speeds attacks without removing warning', () => {
  const profile = LARI_COMBAT_PROFILE;
  assert.ok(profile, 'a single explicit Lari combat profile must govern the phase windows');
  assert.ok(profile.phases.arms.vulnerability <= 1.35);
  assert.ok(profile.phases.core.vulnerability <= 1.2);
  assert.ok(profile.phases.unstable.vulnerability <= 1.0);
  assert.ok(profile.phases.head.vulnerability <= 1.05);
  assert.ok(profile.phases.head.telegraph >= 0.35, 'final attack telegraph remains readable');
  assert.ok(profile.phases.head.projectileSpeed > 1, 'later attacks are faster than the current baseline');
});
check('Lari final face uses an Anunnaki-inspired procedural head profile', () => {
  const art = spaceRendererModule.LARI_HEAD_ART_PROFILE;
  assert.ok(art, 'final face needs a dedicated art profile');
  assert.equal(art.style, 'anunnaki-inspired');
  assert.ok(Array.isArray(art.crownPoints) && art.crownPoints.length >= 10);
  assert.ok(Array.isArray(art.facePoints) && art.facePoints.length >= 10);
  assert.ok(art.eyeOffset > 0);
});
if (failures.length) {
  throw new Error('Route 02 regressions: ' + failures.map(x => x.name + ' => ' + x.message).join(' | '));
}
console.log('PASS: ship atlas, lateral asteroid ingress/halo and harder four-stage Lari regressions');