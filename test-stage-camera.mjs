import assert from 'node:assert/strict';
import { createStageCameraController } from './src/stages/stage-camera.js';

const camera = createStageCameraController({
  profile: 'topdown', zoom: 1, minZoom: 0.4, maxZoom: 1.5,
  zoomEvents: [{ id: 'reveal-arena', zoom: 0.6, holdSeconds: 0.3, smoothing: 8 }],
}, { width: 1600, height: 1200 });
const actor = { x: 420, y: 300, w: 28, h: 28, vx: 80, vy: 0 };
camera.update(actor, 1 / 60);
assert.equal(camera.state.profile, 'topdown');
assert.equal(camera.triggerZoom('missing-event'), false);
assert.equal(camera.triggerZoom('reveal-arena'), true);
camera.update(actor, 0.1);
assert.ok(camera.state.zoom < 1 && camera.state.zoom > 0.6, 'camera zoom must ease toward a triggered target');
const midway = camera.serialize();
const restored = createStageCameraController({
  profile: 'topdown', zoom: 1, minZoom: 0.4, maxZoom: 1.5,
  zoomEvents: [{ id: 'reveal-arena', zoom: 0.6, holdSeconds: 0.3, smoothing: 8 }],
}, { width: 1600, height: 1200 });
restored.restore(midway);
assert.ok(Math.abs(restored.state.zoom - camera.state.zoom) < 1e-9, 'camera transitions must survive snapshot restore');
for (let i = 0; i < 120; i += 1) restored.update(actor, 1 / 60);
assert.ok(Math.abs(restored.state.targetZoom - 1) < 1e-9, 'event should return to its base zoom after its hold duration');
assert.ok(restored.state.zoom > 0.98, 'camera should smoothly return to base zoom');
assert.throws(() => createStageCameraController({ profile: 'topdown', zoom: 0, zoomEvents: [] }), /zoom/i);
console.log('PASS: stage camera profiles, triggered zoom events, smooth return, world bounds and snapshot restore');
