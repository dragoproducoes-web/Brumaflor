import assert from 'node:assert/strict';
import { drawLayerStack } from './src/render/layer-stack.js';

const order = [];
const stateStack = [];
let clipCount = 0;
const context = {
  globalAlpha: 0.4,
  globalCompositeOperation: 'multiply',
  save() { stateStack.push([this.globalAlpha, this.globalCompositeOperation]); order.push('save'); },
  restore() { [this.globalAlpha, this.globalCompositeOperation] = stateStack.pop(); order.push('restore'); },
  beginPath() {}, rect() {}, clip() { clipCount += 1; },
  drawImage(image) { order.push(image.id); },
};
const makeLayer = (id, role, priority) => ({
  id, role, order: priority, opacity: 0.7, composite: 'lighter', atlasId: id,
  tilemap: { atlasId: id, tileWidth: 8, tileHeight: 8, tiles: [[0]] },
});
const layers = [makeLayer('foreground', 'foreground', 30), makeLayer('background', 'background', 10), makeLayer('midground', 'midground', 20)];
const assets = Object.fromEntries(layers.map(layer => [layer.id, {
  image: { id: layer.id }, tiles: { 0: { x: 0, y: 0, width: 8, height: 8 } },
}]));
const result = drawLayerStack(context, layers, assets, { x: 0, y: 0, zoom: 1 }, { width: 32, height: 32, clip: { x: 0, y: 0, width: 24, height: 24 } }, { includeRoles: ['background', 'midground'] });
assert.deepEqual(order.filter(entry => ['background', 'midground', 'foreground'].includes(entry)), ['background', 'midground']);
assert.equal(result.drawn, 2);
assert.equal(result.layers, 2);
assert.equal(context.globalAlpha, 0.4, 'outer alpha must be restored after layers');
assert.equal(context.globalCompositeOperation, 'multiply', 'outer composite must be restored after layers');
assert.equal(clipCount, 1, 'requested viewport clip must be applied');

order.length = 0;
const all = drawLayerStack(context, layers, assets, { x: 0, y: 0, zoom: 1 }, { width: 32, height: 32 });
assert.deepEqual(order.filter(entry => ['background', 'midground', 'foreground'].includes(entry)), ['background', 'midground', 'foreground']);
assert.equal(all.drawn, 3);

const invalid = drawLayerStack(context, null, assets, { x: 0, y: 0, zoom: 1 }, { width: 32, height: 32 });
assert.equal(invalid.drawn, 0);
assert.ok(invalid.errors.length > 0);
console.log('PASS: optional layer stack filters, stable order, clipping hooks and context restoration');
