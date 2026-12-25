import assert from 'node:assert/strict';
import { TilemapChunkCache, drawCachedChunk } from './src/render/chunk-cache.js';

function createCanvas(width, height) {
  const operations = [];
  const context = { drawImage(...args) { operations.push(args); } };
  return { width, height, operations, getContext() { return context; } };
}

let creations = 0;
const cache = new TilemapChunkCache({ chunkSize: 8, createCanvas(width, height) { creations += 1; return createCanvas(width, height); } });
const descriptor = {
  layerId: 'forest-midground', chunkX: 1, chunkY: 2,
  atlasId: 'atlas-a', revision: 1, width: 128, height: 128,
  draw(context) { context.drawImage({ id: 'atlas' }, 0, 0, 16, 16, 0, 0, 16, 16); },
};
const first = cache.getOrCreate(descriptor);
assert.equal(first.cached, false);
assert.equal(first.canvas.width, 128);
assert.equal(first.canvas.height, 128);
assert.equal(first.canvas.operations.length, 1);
const second = cache.getOrCreate(descriptor);
assert.equal(second.cached, true);
assert.equal(second.canvas, first.canvas);
assert.equal(creations, 1, 'same layer/chunk/atlas/revision must reuse cached raster');

const changedAtlas = cache.getOrCreate({ ...descriptor, atlasId: 'atlas-b' });
assert.notEqual(changedAtlas.canvas, first.canvas, 'atlas changes must not reuse stale pixels');
const changedRevision = cache.getOrCreate({ ...descriptor, revision: 2 });
assert.notEqual(changedRevision.canvas, first.canvas, 'tile edits must be invalidatable by revision');
assert.equal(cache.invalidateLayer('forest-midground'), 3);
assert.equal(cache.size, 0);
assert.equal(cache.clear(), 0);

const targetOps = [];
const target = { drawImage(...args) { targetOps.push(args); } };
assert.equal(drawCachedChunk(target, first, 10, 20, 128, 128), true);
assert.equal(targetOps.length, 1);
assert.equal(drawCachedChunk(target, { canvas: null }, 0, 0, 1, 1), false);

const directFallback = new TilemapChunkCache({ createCanvas: null });
assert.equal(directFallback.getOrCreate(descriptor), null, 'missing OffscreenCanvas/DOM canvas must fall back to direct drawing');
console.log('PASS: tilemap chunk cache keys, revision invalidation, layer clearing and no-canvas fallback');

const { drawTilemapLayer } = await import('./src/render/tilemap.js');
const tilemap = { atlasId: 'atlas-a', tileWidth: 16, tileHeight: 16, tiles: [[0, 1], [1, 0]] };
const layer = { id: 'cached-tiles', role: 'midground', atlasId: 'atlas-a', tilemap, order: 1 };
const atlas = { 'atlas-a': { image: { id: 'source-atlas' }, tiles: {
  0: { x: 0, y: 0, width: 16, height: 16 },
  1: { x: 16, y: 0, width: 16, height: 16 },
} } };
let onscreenBlits = 0;
const screenContext = {
  globalAlpha: 1, globalCompositeOperation: 'source-over',
  save() {}, restore() {}, drawImage() { onscreenBlits += 1; },
};
let rasterCreations = 0;
const rasterCache = new TilemapChunkCache({ chunkSize: 1, createCanvas(w, h) { rasterCreations += 1; return createCanvas(w, h); } });
const cachedFirst = drawTilemapLayer(screenContext, layer, { x: 0, y: 0, zoom: 1 }, atlas, { width: 32, height: 32 }, { chunkCache: rasterCache });
assert.equal(cachedFirst.drawn, 4);
assert.equal(rasterCache.size, 4);
const cachedSecond = drawTilemapLayer(screenContext, layer, { x: 0, y: 0, zoom: 1 }, atlas, { width: 32, height: 32 }, { chunkCache: rasterCache });
assert.equal(cachedSecond.drawn, 4);
assert.equal(rasterCreations, 4, 'second frame must reuse cached raster chunks');
assert.equal(onscreenBlits, 8);

let directDraws = 0;
const fallbackContext = { globalAlpha: 1, globalCompositeOperation: 'source-over', save() {}, restore() {}, drawImage() { directDraws += 1; } };
const fallbackResult = drawTilemapLayer(fallbackContext, layer, { x: 0, y: 0, zoom: 1 }, atlas, { width: 32, height: 32 }, { chunkCache: directFallback });
assert.equal(fallbackResult.drawn, 4);
assert.equal(directDraws, 4, 'missing canvas support must render through direct draw path');
console.log('PASS: tilemap renderer reuses raster chunks and falls back to direct drawing');

const resized = cache.getOrCreate({ ...descriptor, width: 64 });
assert.notEqual(resized.canvas, first.canvas, 'chunk dimensions must be part of the cache key');

const lru = new TilemapChunkCache({ maxEntries: 2, createCanvas(w, h) { return createCanvas(w, h); } });
const entryA = { ...descriptor, layerId: 'A' };
const entryB = { ...descriptor, layerId: 'B' };
const entryC = { ...descriptor, layerId: 'C' };
lru.getOrCreate(entryA);
lru.getOrCreate(entryB);
assert.equal(lru.getOrCreate(entryA).cached, true, 'cache hit must refresh LRU order');
lru.getOrCreate(entryC);
assert.equal(lru.getOrCreate(entryB).cached, false, 'least recently used chunk must be evicted at capacity');
assert.equal(lru.size, 2);
