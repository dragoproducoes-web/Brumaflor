import assert from 'node:assert/strict';
import { createCameraState, easeCameraZoom } from './src/camera.js';

const camera = createCameraState({ x: 120, y: 80, zoom: 1, targetZoom: 2, minZoom: 0.5, maxZoom: 2.5 });
const unchanged = easeCameraZoom(camera, 0);
assert.equal(unchanged.zoom, 1);
const first = easeCameraZoom(camera, 0.1, 6);
assert.ok(first.zoom > 1 && first.zoom < 2, 'zoom should approach target smoothly');
assert.equal(first.x, 120, 'zoom easing must not move camera position');
assert.equal(first.y, 80, 'zoom easing must not move camera position');
let settled = camera;
for (let i = 0; i < 120; i += 1) settled = easeCameraZoom(settled, 1 / 60, 8);
assert.ok(Math.abs(settled.zoom - 2) < 1e-6);
const clamped = easeCameraZoom({ ...camera, targetZoom: 8, maxZoom: 2.2 }, 1, 8);
assert.ok(clamped.zoom <= 2.2 && clamped.targetZoom <= 2.2);
assert.throws(() => easeCameraZoom(camera, -1), /delta time/);
assert.throws(() => easeCameraZoom(camera, 0.1, -1), /smoothing/);
console.log('PASS: camera zoom eases toward a bounded target without altering camera position');
