import assert from 'node:assert/strict';
import { createCameraState, worldToScreen } from './src/camera.js';
import { pointerAimDirection } from './src/player.js';

const player = { x: 500, y: 300, w: 36, h: 56 };
for (const zoom of [0.75, 1, 1.5, 2]) {
  const camera = createCameraState({ x: 420, y: 240, zoom });
  const target = { x: 760, y: 410 };
  const pointer = worldToScreen(target, camera, { width: 960, height: 540 });
  const result = pointerAimDirection(pointer, player, camera, { width: 960, height: 540 });
  const expectedX = target.x - (player.x + player.w / 2);
  const expectedY = target.y - (player.y + player.h / 2);
  const length = Math.hypot(expectedX, expectedY);
  assert.ok(Math.abs(result.x - expectedX / length) < 1e-10, `aim X must match world pointer at zoom ${zoom}`);
  assert.ok(Math.abs(result.y - expectedY / length) < 1e-10, `aim Y must match world pointer at zoom ${zoom}`);
}
const sameSpot = worldToScreen({ x: player.x + player.w / 2, y: player.y + player.h / 2 }, createCameraState({ x: 0, y: 0, zoom: 1 }), { width: 960, height: 540 });
assert.equal(pointerAimDirection(sameSpot, player, { x: 0, y: 0, zoom: 1 }, { width: 960, height: 540 }), null, 'tiny pointer offset must not create aim jitter');
console.log('PASS: pointer aim uses inverse camera transform at zoom levels and preserves jitter threshold');
