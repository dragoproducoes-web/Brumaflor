import assert from 'node:assert/strict';
import { createCameraState, cameraTransform, worldToScreen, screenToWorld, clampCamera, cameraTarget } from './src/camera.js';
import { VIEW, ROOM } from './src/config.js';

const camera = createCameraState({ x: 350, y: 120, zoom: 1 });
const view = { width: VIEW.w, height: VIEW.h };
const point = { x: 900, y: 600 };
const atOne = worldToScreen(point, camera, view);
assert.deepEqual(atOne, { x: point.x - camera.x, y: point.y - camera.y }, 'zoom 1 must preserve the old translate(-camera) transform');

for (const zoom of [0.65, 1, 1.5, 2]) {
  const state = createCameraState({ x: 350, y: 120, zoom });
  const screen = worldToScreen(point, state, view);
  const restored = screenToWorld(screen, state, view);
  assert.ok(Math.abs(restored.x - point.x) < 1e-9, `x round-trip at zoom ${zoom}`);
  assert.ok(Math.abs(restored.y - point.y) < 1e-9, `y round-trip at zoom ${zoom}`);
  const transform = cameraTransform(state, view);
  assert.equal(transform.zoom, zoom);
}

const left = clampCamera(createCameraState({ x: -500, y: -500, zoom: 1 }), ROOM, view);
assert.equal(left.x, 0);
assert.equal(left.y, 0);
const right = clampCamera(createCameraState({ x: 99999, y: 99999, zoom: 1 }), ROOM, view);
assert.equal(right.x, ROOM.w - VIEW.w);
assert.equal(right.y, ROOM.h - VIEW.h);

for (const zoom of [0.65, 1, 2]) {
  const clamped = clampCamera(createCameraState({ x: -1000, y: -1000, zoom }), ROOM, view);
  const topLeft = screenToWorld({ x: 0, y: 0 }, clamped, view);
  const bottomRight = screenToWorld({ x: VIEW.w, y: VIEW.h }, clamped, view);
  assert.ok(topLeft.x >= -1e-9 && topLeft.y >= -1e-9, `zoom ${zoom} must not expose negative world coordinates`);
  assert.ok(bottomRight.x <= ROOM.w + 1e-9 && bottomRight.y <= ROOM.h + 1e-9, `zoom ${zoom} must stay inside world bounds`);
}

const oldTarget = cameraTarget({ x: 500, y: 300, w: 40, h: 60 });
assert.ok(Number.isFinite(oldTarget.x) && Number.isFinite(oldTarget.y));
assert.throws(() => worldToScreen(point, camera, { width: 0, height: VIEW.h }), /view/i);
assert.throws(() => createCameraState({ zoom: Number.NaN }), /zoom/i);

console.log('PASS: reversible camera transforms, zoom 1 compatibility and zoom-aware world bounds');
