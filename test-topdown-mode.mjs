import assert from 'node:assert/strict';
import { createTopdownBody, stepTopdownPhysics } from './src/physics/topdown-physics.js';
import { createTopdownMode } from './src/modes/topdown-mode.js';

const body = createTopdownBody({ x: 20, y: 20, w: 20, h: 20, speed: 240, acceleration: 100000, drag: 0 });
stepTopdownPhysics(body, { x: 1, y: 1 }, 1 / 60, { bounds: { width: 400, height: 300 } });
assert.ok(Math.abs(Math.hypot(body.vx, body.vy) - 240) < 0.01, 'diagonal movement must be normalized');
const diagonalSpeed = Math.hypot(body.vx, body.vy);
const axial = createTopdownBody({ x: 20, y: 20, w: 20, h: 20, speed: 240, acceleration: 100000, drag: 0 });
stepTopdownPhysics(axial, { x: 1, y: 0 }, 1 / 60);
assert.ok(Math.abs(diagonalSpeed - Math.hypot(axial.vx, axial.vy)) < 0.01);

const blocked = createTopdownBody({ x: 0, y: 40, w: 20, h: 20, speed: 240, acceleration: 100000, drag: 0 });
stepTopdownPhysics(blocked, { x: 1, y: 0 }, 0.25, { solids: [{ x: 50, y: 30, w: 4, h: 40 }], bounds: { width: 200, height: 100 } });
assert.ok(blocked.x + blocked.w <= 50.001, 'body must stop before a solid obstacle');
stepTopdownPhysics(blocked, { x: -1, y: 0 }, 0.25, { bounds: { width: 200, height: 100 } });
assert.ok(blocked.x >= 0, 'world bounds must clamp movement');

const mode = createTopdownMode({ player: { x: 20, y: 20 }, bounds: { width: 400, height: 300 }, qa: true });
await mode.prepare({ id: 'qa-topdown', mode: 'topdown', archetype: 'exploration' }, {});
await mode.enter();
const fakeInput = {
  held: action => action === 'moveRight' || action === 'fire',
  edge: action => action === 'fire',
  pointerAim: { x: 300, y: 100 },
};
mode.update(1 / 60, fakeInput);
assert.ok(mode.state.player.x > 20);
assert.equal(mode.state.projectiles.length, 1, 'fire input must create a projectile');
assert.ok(Number.isFinite(mode.state.aimAngle));
const stationaryX = mode.state.player.x;
assert.doesNotThrow(() => mode.update(1 / 60, null), 'missing optional input must not break the interaction service');
assert.ok(Number.isFinite(mode.state.player.x) && mode.state.player.x >= stationaryX, 'body should coast while drag dissipates momentum');
const saved = mode.serialize();
await mode.pause();
const pausedX = mode.state.player.x;
mode.update(0.5, fakeInput);
assert.equal(mode.state.player.x, pausedX, 'paused mode must not update physics');
await mode.resume();
await mode.restore(saved);
assert.equal(mode.state.player.x, saved.player.x);
await mode.exit();
assert.equal(mode.state.status, 'exited');
await mode.dispose();

const productionRenderCalls = [];
const productionMode = createTopdownMode();
const productionDefinition = {
  id: 'planet-resonance-01', mode: 'topdown', archetype: 'exploration', qaOnly: false,
  layers: [{ id: 'distant', role: 'far-background' }],
};
await productionMode.prepare(productionDefinition, {
  getCameraState: () => ({ x: 10, y: 20, zoom: 0.75 }),
  getStageAssets: id => ({ stageId: id }),
  renderMode: (...args) => productionRenderCalls.push(['mode', ...args]),
});
await productionMode.enter();
const productionRenderer = {
  drawStageMode: () => { productionRenderCalls.push(['qa-renderer']); return true; },
  drawStageScene: (layers, camera, drawContent, assets, stageId) => {
    productionRenderCalls.push(['scene', layers, camera, assets, stageId]);
    drawContent({ isCanvasContext: true });
    return { content: true };
  },
};
assert.equal(productionMode.render(productionRenderer), true);
assert.equal(productionRenderCalls[0][0], 'scene', 'production mode must not route through the QA renderer');
assert.equal(productionRenderCalls[1][0], 'mode');
assert.equal(productionRenderCalls[1][4].isCanvasContext, true, 'production renderer callback must receive the transformed world context');
assert.deepEqual(productionRenderCalls[1][5], { x: 10, y: 20, zoom: 0.75 });
assert.equal(productionRenderCalls.some(call => call[0] === 'qa-renderer'), false);
await productionMode.exit();
await productionMode.dispose();
console.log('PASS: top-down diagonal normalization, acceleration, walls, bounds, independent aim/fire, pause, serialization and production rendering bridge');
