import assert from 'node:assert/strict';
import { Renderer } from './src/renderer.js';
import { ART_V2 } from './src/art.js';

const failures = [];
function check(name, run) {
  try { run(); console.log('PASS:', name); }
  catch (error) { failures.push({ name, message: error.message }); console.error('FAIL:', name, '-', error.message); }
}
class FakeImage {
  constructor() { this.complete = false; this.naturalWidth = 0; this.naturalHeight = 0; this.decoding = ''; }
  set src(value) { this._src = value; }
  get src() { return this._src; }
}
globalThis.Image = FakeImage;
globalThis.addEventListener = () => {};
let drawCalls = [];
const context = new Proxy({ globalAlpha: 1, drawImage(...args) { drawCalls.push(args); } }, {
  get(target, key) { return key in target ? target[key] : () => {}; },
  set(target, key, value) { target[key] = value; return true; },
});
const renderer = new Renderer({ getContext: () => context });
let redPlaceholderCalls = 0;
renderer.rr = (...args) => { if (args[5] === '#303e4c' && args[6] === '#ff555e') redPlaceholderCalls++; };
const player = {
  state: 'run', anim: 0, face: 1, inv: 0, dashTrail: 0, dashDir: 1,
  x: 100, y: 100, w: 36, h: 56, doorProgress: 0,
};

check('pendant pose never draws the red error block', () => {
  renderer.drawPlayer(player, 1, {});
  assert.equal(redPlaceholderCalls, 0, 'a not-yet-decoded pose must use a stable fallback, not a red rectangle');
});
check('ready idle pose is used while the requested run pose is still loading', () => {
  renderer.images.pose4.complete = true;
  renderer.images.pose4.naturalWidth = 128;
  renderer.images.pose4.naturalHeight = 128;
  renderer.imageStatus.pose4 = 'ready';
  renderer.imageStatus.pose0 = 'loading';
  drawCalls = [];
  renderer.drawPlayer(player, 1, {});
  assert.equal(drawCalls.length, 1, 'idle pose should be drawn as temporary fallback');
  assert.equal(drawCalls[0][0], renderer.images.pose4);
});
check('concept vistas remain lazy and the active room can be prefetched', () => {
  for (const roomId of Object.keys(ART_V2.rooms)) {
    assert.equal(renderer.images['art_' + roomId], undefined, 'concept vista must not be downloaded at boot: ' + roomId);
  }
  renderer.preloadRoomArt('hub');
  assert.ok(renderer.images.art_hub, 'active room vista must enter the loading queue');
  assert.equal(renderer.images.art_canopy, undefined, 'unrelated room vista remains lazy');
});
check('an errored or zero-dimension frame never reaches drawImage', () => {
  renderer.images.pose0.complete = true;
  renderer.images.pose0.naturalWidth = 0;
  renderer.images.pose0.naturalHeight = 0;
  renderer.imageStatus.pose0 = 'error';
  renderer.images.pose0.complete = true;
  renderer.images.pose0.naturalWidth = 0;
  renderer.images.pose0.naturalHeight = 0;
  drawCalls = [];
  renderer.drawPlayer(player, 1, {});
  assert.equal(drawCalls.length, 1, 'the safe idle pose remains the fallback');
  assert.equal(drawCalls[0][0], renderer.images.pose4);
  assert.equal(redPlaceholderCalls, 0);
});
if (failures.length) {
  throw new Error('Sprite readiness regressions: ' + failures.map(x => x.name + ' => ' + x.message).join(' | '));
}
console.log('PASS: player sprite readiness, fallback pose and runtime vista preloading');