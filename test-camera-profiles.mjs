import assert from 'node:assert/strict';
import { VIEW, ROOM } from './src/config.js';
import { createCameraState } from './src/camera.js';
import { CAMERA_PROFILES, updateCamera } from './src/camera-profiles.js';

const view = { width: VIEW.w, height: VIEW.h };
const target = { x: 1200, y: 500, w: 60, h: 80, vx: 300, vy: 0 };

assert.deepEqual(Object.keys(CAMERA_PROFILES).sort(), [
  'arena', 'cinematic', 'fixed', 'follow', 'look-ahead', 'rail', 'space', 'topdown', 'vehicle',
].sort());

const origin = createCameraState({ x: 0, y: 0, zoom: 1 });
const noStep = updateCamera(origin, target, 0, { profile: 'follow', view });
assert.equal(noStep.x, origin.x);
assert.equal(noStep.y, origin.y);
assert.equal(noStep.zoom, origin.zoom);

const followed = updateCamera(origin, target, 1 / 60, { profile: 'follow', view });
assert.ok(followed.x > origin.x && followed.y > origin.y, 'follow should ease toward target');
const snapped = updateCamera(origin, target, 1000, { profile: 'follow', view });
assert.ok(Math.abs(snapped.x - (target.x + target.w / 2 - VIEW.w * 0.44)) < 1e-6);
assert.ok(Number.isFinite(snapped.y));

const lookAhead = updateCamera(origin, target, 1000, { profile: 'look-ahead', view });
assert.ok(lookAhead.x > snapped.x, 'look-ahead should bias the camera in the direction of travel');

const zooming = updateCamera(createCameraState({ x: 0, y: 0, zoom: 1 }), target, 0.05, {
  profile: 'follow', view, zoom: 1.8, zoomSmoothing: 3,
});
assert.ok(zooming.zoom > 1 && zooming.zoom < 1.8, 'zoom should transition rather than jump');
assert.equal(zooming.targetZoom, 1.8);

const fixed = updateCamera(createCameraState({ x: 140, y: 80 }), target, 1, {
  profile: 'fixed', view, position: { x: 700, y: 400 }, zoom: 1, smoothing: 1000, zoomSmoothing: 1000,
});
assert.ok(Math.abs(fixed.x - (700 - VIEW.w / 2)) < 1e-6);
assert.ok(Math.abs(fixed.y - (400 - VIEW.h / 2)) < 1e-6);

const rail = updateCamera(origin, target, 1000, {
  profile: 'rail', view, rail: { from: { x: 500, y: 300 }, to: { x: 1500, y: 700 } }, progress: 0.5, smoothing: 1000, zoomSmoothing: 1000,
});
assert.ok(Math.abs(rail.x - (1000 - VIEW.w / 2)) < 1e-6);
assert.ok(Math.abs(rail.y - (500 - VIEW.h / 2)) < 1e-6);

const arena = updateCamera(origin, { x: 500, y: 400, w: 50, h: 70 }, 1000, {
  profile: 'arena', view, zoom: 1.5, secondaryTarget: { x: 2200, y: 400, w: 150, h: 250 }, padding: 140,
});
assert.ok(arena.zoom < 1.5, 'arena should zoom out enough to frame both targets');
assert.ok(arena.zoom >= arena.minZoom);

const bounded = updateCamera(origin, target, 1000, { profile: 'topdown', view, world: ROOM });
assert.ok(bounded.x >= 0 && bounded.y >= 0);
assert.ok(bounded.x <= ROOM.w - VIEW.w && bounded.y <= ROOM.h - VIEW.h);
assert.throws(() => updateCamera(origin, target, -1, { view }), /delta time/i);
assert.throws(() => updateCamera(origin, target, 0.1, { profile: 'unknown', view }), /unknown camera profile/i);

console.log('PASS: camera profiles, look-ahead, rail/fixed framing, arena zoom and bounded interpolation');
