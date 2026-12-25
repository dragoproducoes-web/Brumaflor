import assert from 'node:assert/strict';
import { createSpaceRoute02, activateVectorRupture, updateSpaceRoute02 } from './src/space/space-route-02-engine.js';
import { createRouteAsteroid, getRouteAsteroidVisualRadius, isRouteAsteroidWithinHorizontalCull } from './src/space/space-route-02-hazards.js';
import { SPACE_ROUTE_02 } from './src/space/space-route-02-data.js';

const field = SPACE_ROUTE_02.playfield;
const entryBuffer = 48;

for (let seed = 1; seed <= 32; seed++) {
  for (const entryMode of ['left', 'right']) {
    const asteroid = createRouteAsteroid(seed, seed * 3, 14000 + seed * 420, {
      entryMode, cameraY: 13800, scrollSpeed: 176, safeLane: 480, slot: seed % 5,
    });
    const radius = getRouteAsteroidVisualRadius(asteroid);
    if (entryMode === 'left') {
      assert.ok(asteroid.entryStart.x + radius <= field.x - entryBuffer,
        'left-entry asteroid body and glow must begin fully outside the left edge');
    } else {
      assert.ok(asteroid.entryStart.x - radius >= field.x + field.width + entryBuffer,
        'right-entry asteroid body and glow must begin fully outside the right edge');
    }
    assert.equal(asteroid.x, asteroid.entryStart.x, 'live position must match the first point of the ingress curve');
    assert.ok(asteroid.entryControl && asteroid.entryEnd, 'lateral entry must retain its quadratic ingress path');
  }
}

const cullProbe = { x: 0, radius: 32, depthScale: 1.38, massClass: 'heavy', secret: false };
const visualRadius = Math.ceil(getRouteAsteroidVisualRadius(cullProbe));
cullProbe.x = field.x - Math.ceil(getRouteAsteroidVisualRadius(cullProbe) + entryBuffer);
assert.equal(isRouteAsteroidWithinHorizontalCull(cullProbe, field.width, field.x), true);
cullProbe.x -= 1;
assert.equal(isRouteAsteroidWithinHorizontalCull(cullProbe, field.width, field.x), false);
cullProbe.x = field.x + field.width + Math.ceil(getRouteAsteroidVisualRadius(cullProbe) + entryBuffer);
assert.equal(isRouteAsteroidWithinHorizontalCull(cullProbe, field.width, field.x), true);
cullProbe.x += 1;
assert.equal(isRouteAsteroidWithinHorizontalCull(cullProbe, field.width, field.x), false);
assert.ok(visualRadius > 0);

const secretWorldY = 14000 + 220 + 85 * 420;
const secretState = createSpaceRoute02({ seed: 702 });
secretState.cameraY = secretWorldY - 300;
secretState.waves = [];
secretState.patrols = [];
updateSpaceRoute02(secretState, {}, 0);
const secret = secretState.asteroids.find(asteroid => asteroid.id === 'route02-asteroid-85');
assert.ok(secret, 'the guaranteed colossal asteroid must still spawn');
const secretRadius = getRouteAsteroidVisualRadius(secret);
if (secret.entryMode === 'left') {
  assert.ok(secret.entryStart.x + secretRadius <= field.x - entryBuffer,
    'secret asteroid must be fully outside after radius/scale override');
} else {
  assert.ok(secret.entryStart.x - secretRadius >= field.x + field.width + entryBuffer,
    'secret asteroid must be fully outside after radius/scale override');
}

const edgeState = createSpaceRoute02({ seed: 903 });
edgeState.cameraY = 90000;
edgeState.waves = [];
edgeState.patrols = [];
edgeState.player.vectorEnergy = 100;
edgeState.enemies = [{
  id: 'final-edge-threat', type: 'server-drone',
  x: field.x + field.width / 2 - 40,
  y: edgeState.cameraY + field.y + field.height - 20,
  w: 80, h: 116, health: 50, maxHealth: 50, speed: 0, behavior: 'anchor',
  firePattern: 'single-aimed', fireCooldown: 999, fireTelegraph: 0,
  age: 0, phase: 0, hitFlash: 0, score: 100, lootChance: 0,
  neutralUntilProvoked: false, provoked: false, destroyed: false,
}];
assert.equal(activateVectorRupture(edgeState), false, 'Ruptura must reject target that moves the ship beyond the bottom edge');
assert.equal(edgeState.player.vectorEnergy, 100, 'rejecting an out-of-bounds target must not consume energy');
assert.equal(edgeState.player.vectorSequence, null, 'rejecting an out-of-bounds target must not start sequence');

const safeState = createSpaceRoute02({ seed: 904 });
safeState.cameraY = 90000;
safeState.waves = [];
safeState.patrols = [];
safeState.player.vectorEnergy = 100;
safeState.enemies = [{
  id: 'final-centered-threat', type: 'server-drone',
  x: field.x + field.width / 2 - 40,
  y: safeState.cameraY + field.y + field.height / 2 - 40,
  w: 80, h: 80, health: 50, maxHealth: 50, speed: 0, behavior: 'anchor',
  firePattern: 'single-aimed', fireCooldown: 999, fireTelegraph: 0,
  age: 0, phase: 0, hitFlash: 0, score: 100, lootChance: 0,
  neutralUntilProvoked: false, provoked: false, destroyed: false,
}];
assert.equal(activateVectorRupture(safeState), true, 'reachable targets must remain eligible');
for (let frame = 0; frame < 90; frame++) {
  updateSpaceRoute02(safeState, {}, 1 / 60);
  assert.ok(safeState.player.screenY >= field.y, 'ship top must stay inside viewport during Ruptura');
  assert.ok(safeState.player.screenY + safeState.player.h <= field.y + field.height, 'ship bottom must stay inside viewport during Ruptura');
  if (!safeState.player.vectorSequence) break;
}
assert.equal(safeState.player.vectorSequence, null, 'Ruptura must complete and return to original screen-space position');
console.log('PASS: route 02 asteroid ingress, culling, secret override, and vector ship bounds');
