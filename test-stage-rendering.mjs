import assert from 'node:assert/strict';
import { renderStageContent } from './src/stages/stage-rendering.js';

const context = { kind: 'canvas-2d-context' };
const calls = [];
const renderer = {
  drawStageMode: (...args) => { calls.push(['qa', ...args]); return true; },
  drawStageScene: (layers, camera, drawContent) => {
    calls.push(['scene', layers, camera]);
    const result = drawContent?.(context);
    calls.push(['scene-end']);
    return result ?? true;
  },
};
const productionServices = {
  getCameraState: () => ({ x: 10, y: 20, zoom: 0.8 }),
  renderMode: (...args) => { calls.push(['production-render', ...args]); return true; },
  getStageAssets: id => ({ id }),
};
const definition = {
  id: 'new-planet-01', mode: 'topdown', archetype: 'exploration', qaOnly: false,
  layers: [{ id: 'far', role: 'far-background' }],
};
const state = { player: { x: 10, y: 20 } };

assert.equal(renderStageContent({ modeId: 'topdown', state, definition, renderer, services: productionServices }), true);
assert.equal(calls[0][0], 'scene', 'production stages must use the scene renderer, not the QA renderer');
assert.equal(calls[0][1], definition.layers);
assert.deepEqual(calls[0][2], { x: 10, y: 20, zoom: 0.8 });
assert.equal(calls[1][0], 'production-render', 'production mode renderer must be called inside the world transform');
assert.equal(calls[1][1], 'topdown');
assert.equal(calls[1][4], context);
assert.deepEqual(calls[1][5], { x: 10, y: 20, zoom: 0.8 });

calls.length = 0;
const qaDefinition = { ...definition, id: 'qa-topdown', qaOnly: true };
assert.equal(renderStageContent({ modeId: 'topdown', state, definition: qaDefinition, renderer, services: productionServices }), true);
assert.equal(calls.length, 1);
assert.equal(calls[0][0], 'qa', 'QA stages must use the dedicated QA renderer');

calls.length = 0;
assert.equal(renderStageContent({ modeId: 'topdown', state, definition, renderer: {}, services: productionServices }), true);
assert.equal(calls[0][0], 'production-render', 'production callback must remain usable with a renderer fallback');
console.log('PASS: production stage rendering uses layers/world transform and never falls through to QA renderer');
