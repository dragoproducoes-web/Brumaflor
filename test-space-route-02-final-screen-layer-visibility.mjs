import assert from 'node:assert/strict';
import { createSpaceRoute02 } from './src/space/space-route-02-engine.js';
import { getRouteSegmentAt } from './src/space/space-route-02-data.js';
import { renderSpaceRoute02 } from './src/space/space-route-02-renderer.js';

function createRecordingContext({ failOnWorldLayer = false, roundRectUnsupported = false } = {}) {
  const state = {
    globalAlpha: 0.61,
    globalCompositeOperation: 'lighter',
    filter: 'blur(2px)',
    shadowBlur: 20,
    shadowColor: '#ff00ff',
    lineWidth: 1,
  };
  const initialState = { ...state };
  const stack = [];
  const calls = [];
  let canvasWidth = 960;
  const canvas = {
    get width() { return canvasWidth; },
    set width(value) {
      canvasWidth = value;
      stack.length = 0;
      for (const property of Object.keys(state)) delete state[property];
      Object.assign(state, initialState);
      calls.push({ type: 'canvas-reset', width: value });
    },
    height: 540,
  };
  const context = new Proxy(state, {
    get(target, key) {
      if (key === 'canvas') return canvas;
      if (key in target) return target[key];
      if (key === 'save') return () => stack.push({ ...target });
      if (key === 'restore') return () => {
        const previous = stack.pop();
        if (previous) {
          for (const property of Object.keys(target)) delete target[property];
          Object.assign(target, previous);
        }
      };
      if (key === 'createLinearGradient' || key === 'createRadialGradient') {
        return () => ({ addColorStop() {} });
      }
      if (key === 'measureText') return () => ({ width: 0 });
      if (key === 'getLineDash') return () => [];
      if (key === 'setLineDash') return () => {};
      if (key === 'setTransform') return (...args) => calls.push({ type: 'setTransform', args });
      if (key === 'translate') return (...args) => {
        if (args[0] === 483 && args[1] === 439) {
          calls.push({ type: 'ship-anchor', alpha: target.globalAlpha, composite: target.globalCompositeOperation, args });
        }
      };
      if (key === 'roundRect' && roundRectUnsupported) return undefined;
      if (key === 'roundRect') return () => {
        if (failOnWorldLayer) throw new Error('synthetic world-layer draw failure');
      };
      if (key === 'fillRect') return (...args) => calls.push({ type: 'fill-rect', args });
      if (key === 'fillText') return (value, ...args) => {
        if (value === 'TRAVESSIA VETORIAL') {
          calls.push({ type: 'hud-title', alpha: target.globalAlpha, composite: target.globalCompositeOperation, args });
        }
      };
      return () => {};
    },
    set(target, key, value) { target[key] = value; return true; },
  });
  return { context, state, stack, calls };
}

const progressSamples = [70001, 76999, 77001, 83919, 83920, 84419, 84420, 84999, 85000, 86000];
const finalEnemies = [
  ['nano-diamond-flock', 94], ['nano-bird', 76], ['nano-serpent', 72],
  ['flock-anchor', 48], ['server-drone', 34],
];
for (const progress of progressSamples) {
  const state = createSpaceRoute02({ seed: 8303, testMode: true });
  state.cameraY = progress;
  state.segment = getRouteSegmentAt(progress);
  state.player.x = 468;
  state.player.screenY = 420;
  state.player.y = progress + 420;
  state.enemies = finalEnemies.map(([type, size], index) => ({
    id: `screen-test-${type}-${index}`, type,
    x: 105 + index * 145, y: progress + 150 + index * 28,
    w: size, h: size, health: 20, maxHealth: 30,
    hitFlash: 0, fireTelegraph: 0, neutralUntilProvoked: false, provoked: false,
  }));
  state.boss = progress >= 84420 ? {
    id: 'lari-screen-test', x: 340, y: progress - 274, w: 280, h: 210,
    core: { x: 436, y: progress - 212, w: 88, h: 88 },
    arms: { left: { destroyed: false }, right: { destroyed: false } },
    phase: 1, vulnerability: 0, pendingAttack: null, hitFlash: 0,
    health: 4120, maxHealth: 4120, defeated: false,
  } : null;

  const recording = createRecordingContext();
  assert.equal(renderSpaceRoute02(recording.context, state), true,
    `rendering must complete at route position ${progress}`);
  const resetIndex = recording.calls.findIndex(call =>
    call.type === 'setTransform' &&
    call.args.length === 6 &&
    call.args.every((value, index) => value === [1, 0, 0, 1, 0, 0][index])
  );
  const shipIndex = recording.calls.findIndex(call => call.type === 'ship-anchor');
  const hudIndex = recording.calls.findIndex(call => call.type === 'hud-title');
  assert.ok(resetIndex >= 0, `screen-space layer must restore a clean 960×540 transform at ${progress}`);
  assert.ok(shipIndex > resetIndex, `ship must render after the transform reset at ${progress}`);
  assert.ok(hudIndex > shipIndex, `HUD must render after the ship at ${progress}`);
  assert.equal(recording.calls[shipIndex].alpha, 1, `ship must render at full opacity at ${progress}`);
  assert.equal(recording.calls[shipIndex].composite, 'source-over',
    `ship must use normal compositing at ${progress}`);
  assert.equal(recording.calls[hudIndex].alpha, 1, `HUD must render at full opacity at ${progress}`);
  assert.equal(recording.calls[hudIndex].composite, 'source-over',
    `HUD must use normal compositing at ${progress}`);
  assert.equal(recording.stack.length, 0, `canvas save/restore stack must balance at ${progress}`);
  assert.deepEqual(recording.state, {
    globalAlpha: 0.61, globalCompositeOperation: 'lighter', filter: 'blur(2px)',
    shadowBlur: 20, shadowColor: '#ff00ff', lineWidth: 1,
  }, `renderer must restore its caller's Canvas state at ${progress}`);
}

console.log('PASS: ship and HUD stay in screen space, fully visible and isolated across the final route and Lari encounter');

// A scene object throwing must not abort the independent player/HUD layer.
// This reproduces the failure mode that the former happy-path-only mock missed.
{
  const progress = 76999;
  const state = createSpaceRoute02({ seed: 8303, testMode: true });
  state.cameraY = progress;
  state.segment = getRouteSegmentAt(progress);
  state.player.x = 468;
  state.player.screenY = 420;
  state.player.y = progress + 420;
  state.playerProjectiles.push({ x: 472, y: progress + 390, w: 8, h: 18, pattern: 'basic', color: '#8ceeff' });
  const recording = createRecordingContext({ failOnWorldLayer: true });
  const loggedErrors = [];
  const originalConsoleError = console.error;
  console.error = (...args) => loggedErrors.push(args);
  try {
    assert.equal(renderSpaceRoute02(recording.context, state), true,
      'the frame must continue when a world-scene draw operation fails');
  } finally {
    console.error = originalConsoleError;
  }
  const reset = recording.calls.findIndex(call => call.type === 'canvas-reset');
  const ship = recording.calls.findIndex(call => call.type === 'ship-anchor');
  const hud = recording.calls.findIndex(call => call.type === 'hud-title');
  const restoredBackdrop = recording.calls.findIndex((call, index) =>
    index > reset && call.type === 'fill-rect' &&
    call.args.length === 4 && call.args[0] === 0 && call.args[1] === 0 &&
    call.args[2] === 960 && call.args[3] === 540
  );
  const restoredBackgroundLayers = recording.calls.filter((call, index) =>
    index > reset && call.type === 'fill-rect'
  ).length;
  assert.ok(reset >= 0, 'a failed scene layer must reset the Canvas bitmap/state/clip');
  assert.ok(restoredBackdrop > reset && restoredBackdrop < ship,
    'the original route backdrop must be redrawn after the canvas reset and before the ship');
  assert.ok(restoredBackgroundLayers > 20,
    'the full route background layers, not only the emergency star specks, must be restored');
  assert.ok(ship > reset, 'the ship must still render after a scene-layer failure');
  assert.ok(hud > ship, 'the HUD must still render after a scene-layer failure');
  assert.ok(loggedErrors.some(args => String(args[0]).includes('Space Route 02')),
    'the scene failure must be reported instead of silently swallowed');
  assert.equal(recording.stack.length, 0, 'the Canvas stack must remain balanced after recovery');
}

console.log('PASS: scene draw failures cannot suppress the ship or HUD, and are reported for diagnosis');



// Older Safari versions do not expose CanvasRenderingContext2D.roundRect().
// A basic player shot must still render without throwing or resetting the full canvas.
{
  const progress = 76999;
  const state = createSpaceRoute02({ seed: 8303, testMode: true });
  state.cameraY = progress;
  state.segment = getRouteSegmentAt(progress);
  state.player.x = 468;
  state.player.screenY = 420;
  state.player.y = progress + 420;
  state.playerProjectiles.push({
    x: 472, y: progress + 390, w: 8, h: 18, pattern: 'basic', color: '#8ceeff',
  });
  const recording = createRecordingContext({ roundRectUnsupported: true });
  const loggedErrors = [];
  const originalConsoleError = console.error;
  console.error = (...args) => loggedErrors.push(args);
  try {
    assert.equal(renderSpaceRoute02(recording.context, state), true,
      'basic shots must render on Canvas implementations without roundRect()');
  } finally {
    console.error = originalConsoleError;
  }
  assert.equal(recording.calls.some(call => call.type === 'canvas-reset'), false,
    'a missing optional roundRect API must not trigger destructive full-canvas recovery');
  assert.equal(loggedErrors.length, 0,
    'a missing optional roundRect API must be handled locally without a scene failure');
  assert.ok(recording.calls.some(call => call.type === 'ship-anchor'),
    'ship remains visible when roundRect is unavailable');
  assert.ok(recording.calls.some(call => call.type === 'hud-title'),
    'HUD remains visible when roundRect is unavailable');
}

console.log('PASS: basic projectile rendering has a safe fallback when Canvas roundRect is unavailable');
