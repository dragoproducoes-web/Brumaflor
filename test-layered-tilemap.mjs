import assert from 'node:assert/strict';
import { validateLayer, validateTilemap } from './src/render/layer-schema.js';
import { visibleTileRange, drawTilemapLayer } from './src/render/tilemap.js';

const tilemap = {
  atlasId: 'atlas-main',
  tileWidth: 16,
  tileHeight: 16,
  tiles: [
    [0, 1, 2, 3],
    [1, null, 3],
    [2, 2, 0, 1, 3],
  ],
};
const layer = {
  id: 'forest-midground', role: 'midground', order: 20,
  parallaxX: 0.35, parallaxY: 0.5, depth: 2,
  scale: 1, opacity: 0.8, visible: true, atlasId: 'atlas-main', tilemap,
};

assert.deepEqual(validateTilemap(tilemap), { valid: true, errors: [] });
assert.equal(validateLayer(layer).valid, true);
assert.equal(validateTilemap({ ...tilemap, tileWidth: -1 }).valid, false);
assert.equal(validateTilemap({ ...tilemap, tiles: 'not-an-array' }).valid, false);
assert.equal(validateLayer({ ...layer, opacity: 2 }).valid, false);
assert.equal(validateLayer({ ...layer, parallaxX: Number.NaN }).valid, false);
assert.equal(validateLayer({ ...layer, role: 'unknown' }).valid, false);

const range = visibleTileRange(tilemap, { x: 16, y: 16, zoom: 1 }, { width: 32, height: 16 }, { parallaxX: 1, parallaxY: 1 });
assert.deepEqual(range, { startColumn: 1, endColumn: 3, startRow: 1, endRow: 2 });
const emptyRange = visibleTileRange({ ...tilemap, tiles: [] }, { x: 0, y: 0, zoom: 1 }, { width: 100, height: 100 });
assert.deepEqual(emptyRange, { startColumn: 0, endColumn: 0, startRow: 0, endRow: 0 });

const drawn = [];
const stack = [];
const context = {
  globalAlpha: 1,
  globalCompositeOperation: 'source-over',
  save() { stack.push([this.globalAlpha, this.globalCompositeOperation]); },
  restore() { [this.globalAlpha, this.globalCompositeOperation] = stack.pop(); },
  drawImage(...args) { drawn.push(args); },
};
const assets = {
  'atlas-main': {
    image: { marker: 'image' },
    tiles: {
      0: { x: 0, y: 0, width: 16, height: 16 },
      1: { x: 16, y: 0, width: 16, height: 16 },
      2: { x: 32, y: 0, width: 16, height: 16 },
      3: { x: 48, y: 0, width: 16, height: 16 },
    },
  },
};
const result = drawTilemapLayer(context, layer, { x: 0, y: 0, zoom: 1 }, assets, { width: 64, height: 48 });
assert.ok(result.drawn > 0);
assert.equal(result.drawn, drawn.length);
assert.equal(context.globalAlpha, 1, 'layer alpha must be restored');
assert.equal(context.globalCompositeOperation, 'source-over', 'composite operation must be restored');
assert.ok(drawn.every(args => args.length === 9));

const missingAtlas = drawTilemapLayer(context, { ...layer, atlasId: 'missing' }, { x: 0, y: 0, zoom: 1 }, assets, { width: 64, height: 48 });
assert.equal(missingAtlas.drawn, 0);
assert.ok(missingAtlas.skipped > 0);
assert.equal(stack.length, 0);

console.log('PASS: layered tilemap validation, irregular rows, visible-range culling and safe atlas drawing');

// Parallax moves layers by a fraction of camera travel: 0 = fixed, 0.5 = half, 1 = full.
function firstTileScreenX(parallaxX) {
  const positions = [];
  const context = {
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    save() {}, restore() {},
    drawImage(...args) { positions.push(args[5]); },
  };
  const oneTile = { ...tilemap, tiles: [[1, 1]] };
  drawTilemapLayer(context, { ...layer, tilemap: oneTile, parallaxX, parallaxY: 1 }, { x: 10, y: 0, zoom: 1 }, assets, { width: 32, height: 16 });
  return positions[0];
}
assert.equal(firstTileScreenX(0), 0, 'fixed background must not follow camera');
assert.equal(firstTileScreenX(0.5), -5, 'half parallax must follow half the camera movement');
assert.equal(firstTileScreenX(1), -10, 'gameplay layer must follow the camera completely');
