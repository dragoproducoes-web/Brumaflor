import assert from 'node:assert/strict';
import {
  createSpaceRoute02,
  activateVectorRupture,
  updateSpaceRoute02,
} from './src/space/space-route-02-engine.js';
import { createRouteAsteroid } from './src/space/space-route-02-hazards.js';

const PLAYFIELD_WIDTH = 960;
const ENTRY_BUFFER = 48;

// RED contract: the entire rendered asteroid silhouette must begin outside the viewport.
// drawSpaceAsteroids scales the context and also scales its local radius, so the visible
// extent is radius * depthScale^2, not merely radius * depthScale.
let enlargedAsteroids = 0;
for (let seed = 1; seed <= 32; seed++) {
  for (let index = 0; index < 12; index++) {
    const asteroid = createRouteAsteroid(seed, index, 14000 + index * 420);
    const visualRadius = asteroid.radius * asteroid.depthScale * asteroid.depthScale;
    if (asteroid.depthScale > 1.05) enlargedAsteroids++;
    if (asteroid.vx > 0) {
      assert.ok(
        asteroid.x + visualRadius <= -ENTRY_BUFFER,
        `left-entering asteroid ${asteroid.id} must be fully outside the left edge before it moves`,
      );
    } else {
      assert.ok(
        asteroid.x - visualRadius >= PLAYFIELD_WIDTH + ENTRY_BUFFER,
        `right-entering asteroid ${asteroid.id} must be fully outside the right edge before it moves`,
      );
    }
  }
}
assert.ok(enlargedAsteroids > 0, 'the deterministic sample must exercise enlarged foreground asteroids');

// Index 85 is enlarged after factory creation; its start position must be recalculated
// after the guaranteed-secret override as well.
const specialWorldY = 14000 + 220 + 85 * 420;
const specialState = createSpaceRoute02({ seed: 702 });
specialState.cameraY = specialWorldY - 300;
specialState.waves = [];
specialState.patrols = [];
// A zero-delta update runs the normal spawn pipeline without changing the camera.
updateSpaceRoute02(specialState, {}, 0);
const special = specialState.asteroids.find(asteroid => asteroid.id === 'route02-asteroid-85');
assert.ok(special, 'the guaranteed colossal asteroid must still spawn');
const specialVisualRadius = special.radius * special.depthScale * special.depthScale;
if (special.vx > 0) {
  assert.ok(special.x + specialVisualRadius <= -ENTRY_BUFFER, 'the enlarged secret asteroid must not pop in from inside the left edge');
} else {
  assert.ok(special.x - specialVisualRadius >= PLAYFIELD_WIDTH + ENTRY_BUFFER, 'the enlarged secret asteroid must not pop in from inside the right edge');
}

// RED contract: Ruptura Vetorial must not select an edge target whose interception point
// would place the ship body outside the playable viewport (observed in late-route combat).
const finalState = createSpaceRoute02({ seed: 903 });
finalState.cameraY = 90000;
finalState.waves = [];
finalState.patrols = [];
finalState.player.vectorEnergy = 100;
finalState.enemies = [{
  id: 'final-edge-threat', type: 'server-drone',
  x: 440, y: finalState.cameraY + 520, w: 80, h: 116,
  health: 50, maxHealth: 50, speed: 0, behavior: 'anchor',
  firePattern: 'single-aimed', fireCooldown: 999, fireTelegraph: 0,
  age: 0, phase: 0, hitFlash: 0, score: 100, lootChance: 0,
  neutralUntilProvoked: false, provoked: false, destroyed: false,
}];
assert.equal(
  activateVectorRupture(finalState),
  false,
  'late-route Ruptura must reject an edge target if the ship would be moved below the viewport',
);
assert.equal(finalState.player.vectorEnergy, 100, 'rejecting an offscreen interception must not consume vector energy');
assert.equal(finalState.player.vectorSequence, null, 'rejecting an offscreen interception must not start the sequence');

// A fully reachable target remains eligible; the ship must stay inside the viewport
// while the camera scrolls through the late route and the sequence returns to origin.
const safeState = createSpaceRoute02({ seed: 904 });
safeState.cameraY = 90000;
safeState.waves = [];
safeState.patrols = [];
safeState.player.vectorEnergy = 100;
safeState.enemies = [{
  id: 'final-centered-threat', type: 'server-drone',
  x: 440, y: safeState.cameraY + 220, w: 80, h: 80,
  health: 50, maxHealth: 50, speed: 0, behavior: 'anchor',
  firePattern: 'single-aimed', fireCooldown: 999, fireTelegraph: 0,
  age: 0, phase: 0, hitFlash: 0, score: 100, lootChance: 0,
  neutralUntilProvoked: false, provoked: false, destroyed: false,
}];
assert.equal(activateVectorRupture(safeState), true, 'reachable final-route targets must remain eligible');
for (let frame = 0; frame < 45; frame++) {
  updateSpaceRoute02(safeState, {}, 1 / 60);
  assert.ok(safeState.player.screenY >= 0, 'ship top must never move above the viewport during Ruptura');
  assert.ok(safeState.player.screenY + safeState.player.h <= 540, 'ship bottom must never move below the viewport during Ruptura');
  if (!safeState.player.vectorSequence) break;
}

console.log('PASS: asteroid edge-entry visibility and final-route ship viewport contracts');
