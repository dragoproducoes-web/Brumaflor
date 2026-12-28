import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createSpaceRoute02, updateSpaceRoute02 } from './src/space/space-route-02-engine.js';

const renderer = fs.readFileSync(new URL('./src/space/space-route-02-renderer.js', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('./src/space/space-route-02.js', import.meta.url), 'utf8');
const inputSource = fs.readFileSync(new URL('./src/input.js', import.meta.url), 'utf8');

// Exercise the real Input class with synthetic keydown/keyup events, not a mock of its behavior.
const listeners = new Map();
globalThis.addEventListener = (type, callback) => { const group = listeners.get(type) || []; group.push(callback); listeners.set(type, group); };
globalThis.document = { querySelectorAll: () => [], querySelector: () => null, addEventListener: () => {}, hidden: false };
const { Input } = await import('./src/input.js');
const controls = new Input(); controls.setContext('ship-topdown');
const key = (type, code) => { for (const callback of listeners.get(type) || []) callback({ code, repeat: false, preventDefault() {}, stopImmediatePropagation() {} }); };
const originalNow = Date.now; let clock = 1000; Date.now = () => clock;
key('keydown', 'KeyA'); assert.equal(controls.edge('dash'), false, 'one directional tap must not dash'); key('keyup', 'KeyA'); controls.endFrame(); clock += 400;
key('keydown', 'KeyD'); key('keyup', 'KeyD'); clock += 281; key('keydown', 'KeyD');
assert.equal(controls.edge('dash'), false, 'a second tap outside 280 ms must not dash'); key('keyup', 'KeyD'); controls.endFrame(); clock += 400;
for (const [direction, code] of [['left','KeyA'],['right','KeyD'],['up','KeyW'],['down','KeyS']]) {
  key('keydown', code); key('keyup', code); clock += 120;
  key('keydown', code);
  assert.equal(controls.edge('dash'), true, `${direction} double tap must emit a dash edge`);
  assert.equal(controls.dashDirection, direction, `${direction} double tap must preserve its direction`);
  key('keyup', code); controls.endFrame(); clock += 400;
}
Date.now = originalNow;

// The scene pass is isolated: failures reset the real Canvas before player/HUD rendering.
const sceneRecovery = renderer.indexOf('function resetCanvasForEssentialLayers');
const sceneCatch = renderer.indexOf('} catch (sceneError)', renderer.indexOf('export function renderSpaceRoute02'));
const canvasHardReset = renderer.indexOf('canvas.width = canvas.width', sceneRecovery);
const screenSpaceReset = renderer.indexOf('ctx.setTransform(1, 0, 0, 1, 0, 0)');
const shipDraw = renderer.indexOf('drawShip(ctx, state.player, time, state, reducedFlashes)');
assert.ok(sceneRecovery >= 0 && sceneCatch > sceneRecovery && canvasHardReset > sceneRecovery &&
    screenSpaceReset > sceneCatch && shipDraw > screenSpaceReset,
  'ship must render after scene-error recovery and a clean screen-space reset');
const shipRenderer = renderer.match(/function drawShip\([\s\S]*?\n}\n\nfunction drawProjectiles/)?.[0] || '';
assert.ok(shipRenderer.includes('else {') && shipRenderer.includes('polygon('), 'ship renderer must retain a visible procedural fallback if the atlas is unavailable');

// Input double-tap detection must cover all four movement axes and pass a direction to the engine.
assert.match(inputSource, /lastMoveTap\s*=\s*\{[^}]*up:[^}]*down:/s, 'input must track double taps for vertical directions too');
assert.match(inputSource, /activeBindings\.boost\s*\|\|\s*activeBindings\.dash/, 'double-tap detection must preserve existing platformer dash controls');
assert.match(inputSource, /dashDirection/, 'input must preserve the cardinal direction of the second tap');
assert.match(app, /boostDirection:\s*input\.dashDirection/, 'the space mission must pass the double-tap direction to gameplay');

// Each cardinal dash must move the ship in the requested direction, stay inside the playfield and consume energy once.
for (const [direction, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) {
  const state = createSpaceRoute02({ seed: 44 });
  const player = state.player;
  player.x = 450; player.screenY = 260; player.y = state.cameraY + player.screenY;
  player.vectorEnergy = 100;
  const before = { x: player.x, y: player.screenY, energy: player.vectorEnergy };
  updateSpaceRoute02(state, { boost: true, boostDirection: direction }, 1 / 60);
  assert.ok(Math.sign(player.x - before.x) === dx || dx === 0, `${direction} dash must move horizontally in its requested direction`);
  assert.ok(Math.sign(player.screenY - before.y) === dy || dy === 0, `${direction} dash must move vertically in its requested direction`);
  assert.ok(player.vectorEnergy < before.energy, `${direction} dash must consume vector energy`);
  const afterDashX = player.x, afterDashY = player.screenY;
  updateSpaceRoute02(state, { boost: true, boostDirection: direction }, 1 / 60);
  assert.equal(player.x, afterDashX, `${direction} dash cooldown must prevent an immediate second activation`);
  assert.equal(player.screenY, afterDashY, `${direction} dash cooldown must prevent an immediate second activation`);
  assert.ok(player.x >= 40 && player.x + player.w <= 920, `${direction} dash must remain within horizontal playfield bounds`);
  assert.ok(player.screenY >= 20 && player.screenY + player.h <= 520, `${direction} dash must remain within vertical playfield bounds`);
}
console.log('PASS: persistent ship visibility and four-direction dash contracts');
