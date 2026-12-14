import assert from 'node:assert/strict';
import { Renderer } from './src/renderer.js';

const calls = [];
const context = {
  save() { calls.push('save'); },
  restore() { calls.push('restore'); },
  translate(x, y) { calls.push(['translate', x, y]); },
  scale(x, y) { calls.push(['scale', x, y]); },
  drawImage(...args) { calls.push(['tile', ...args]); },
};
const renderer = Object.create(Renderer.prototype);
renderer.g = context;
renderer.images = {};
renderer.layerChunkCache = null;

const layer = role => ({ id: role, role, tilemap: { atlasId: 'qa-atlas', tileWidth: 32, tileHeight: 32, tiles: [[0]] } });
const layers = [layer('far-background'), layer('foreground')];
const assets = { 'qa-atlas': { image: { width: 32, height: 32 }, tiles: { 0: { x: 0, y: 0, width: 32, height: 32 } } } };
const result = renderer.drawStageScene(layers, { x: 12, y: 24, zoom: 0.5 }, (worldContext) => {
  assert.equal(worldContext, context);
  calls.push('actors');
  return true;
}, assets, 'camera-test-stage');

assert.equal(result.content, true);
const actorIndex = calls.indexOf('actors');
assert.ok(actorIndex > 0, 'actors must draw after the behind-actor layer pass');
assert.deepEqual(calls.slice(actorIndex - 4, actorIndex), [
  'save', ['translate', 480, 270], ['scale', 0.5, 0.5], ['translate', -492, -294],
]);
assert.equal(calls.at(-1), 'restore', 'world transform must always restore the canvas state');
const actorTile = calls.indexOf('actors');
const tileCalls = calls.map((call, index) => Array.isArray(call) && call[0] === 'tile' ? index : -1).filter(index => index >= 0);
assert.equal(tileCalls.length, 2, 'both background and foreground tilemaps must draw');
assert.ok(tileCalls[0] < actorTile && tileCalls[1] > actorTile, 'background tiles must precede actors and foreground tiles must follow them');

const before = calls.length;
renderer.drawStageScene([], { x: 0, y: 0, zoom: 1 }, () => { calls.push('legacy-scale-one'); });
assert.equal(calls.includes('legacy-scale-one'), true);
assert.equal(calls.slice(before).some(call => Array.isArray(call) && call[0] === 'scale'), false, 'zoom 1 must not add a scale transform');
console.log('PASS: stage scene draws actor content inside camera transform and restores Canvas state');
