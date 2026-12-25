import assert from 'node:assert/strict';
import { Renderer } from './src/renderer.js';

const events = [];
const transforms = [];
const context = new Proxy({
  globalAlpha: 1,
  globalCompositeOperation: 'source-over',
  imageSmoothingEnabled: true,
  save() { events.push('save'); },
  restore() { events.push('restore'); },
  translate(x, y) { transforms.push(['translate', x, y]); },
  scale(x, y) { transforms.push(['scale', x, y]); },
  drawImage(image) { events.push(image.id); },
  beginPath() {}, rect() {}, clip() {},
}, { get(target, property) {
  if (property in target) return target[property];
  return () => {};
} });
const renderer = Object.create(Renderer.prototype);
Object.assign(renderer, {
  g: context,
  c: { width: 960, height: 540 },
  images: {},
  debugEnabled: false,
  lastBindings: null,
  currentRoomId: null,
  loadedArtRooms: new Set(),
  preloadRoomArt() {},
  background() { events.push('legacy-background'); },
  drawCaverns() {}, tile() {}, drawPortal() {}, drawPuzzleDevice() {},
  drawGardenPulseNetwork() {}, drawEnemy() {}, drawEMPPlayerCore() {},
  drawPlayer() { events.push('player'); },
  drawForegroundDepth() { events.push('legacy-foreground'); },
  drawDebug() {},
  hud() { events.push('hud'); },
});
const room = { id: 'hub', theme: 'city' };
const emptyWorld = {
  portals: [], platforms: [], barriers: [], enemyBarriers: [], movers: [], hazards: [],
  destroyables: [], gates: [], puzzles: [], checkpoints: [], pickups: [], enemies: [],
};
const combat = { empPulses: [], grenadePulses: [], enemyShots: [], grenadeProjectiles: [], fx: [] };
const player = { x: 100, y: 200, w: 32, h: 48, room: 'hub' };

renderer.draw(room, player, emptyWorld, combat, [], 10, 20, 0, {});
assert.equal(transforms.some(([name]) => name === 'scale'), false, 'legacy call without camera config must remain unscaled');
assert.ok(transforms.some(([name, x, y]) => name === 'translate' && x === -10 && y === -20));
assert.deepEqual(events.filter(value => ['legacy-background', 'player', 'legacy-foreground', 'hud'].includes(value)), ['legacy-background', 'player', 'legacy-foreground', 'hud']);

transforms.length = 0;
events.length = 0;
const depthAssets = {
  far: { image: { id: 'far-layer' }, tiles: { 0: { x: 0, y: 0, width: 8, height: 8 } } },
  front: { image: { id: 'front-layer' }, tiles: { 0: { x: 0, y: 0, width: 8, height: 8 } } },
};
const makeLayer = (id, role, order) => { const tiles = Array.from({ length: 60 }, () => Array(130).fill(null)); tiles[20][30] = 0; return { id, role, order, atlasId: id, tilemap: { atlasId: id, tileWidth: 8, tileHeight: 8, tiles } }; };
renderer.draw(room, player, emptyWorld, combat, [], 10, 20, 0, {
  camera: { x: 0, y: 0, zoom: 2 },
  depthLayers: [makeLayer('front', 'foreground', 20), makeLayer('far', 'background', 10)],
  depthAssets,
});
assert.deepEqual(events.filter(value => ['legacy-background', 'far-layer', 'player', 'legacy-foreground', 'front-layer', 'hud'].includes(value)), [
  'legacy-background', 'far-layer', 'player', 'legacy-foreground', 'front-layer', 'hud',
]);
assert.ok(transforms.some(([name, x, y]) => name === 'scale' && x === 2 && y === 2), 'camera zoom must scale world-space content');
assert.ok(events.lastIndexOf('hud') > events.lastIndexOf('front-layer'), 'HUD must remain above unscaled depth layers');
console.log('PASS: Renderer integrates optional depth layers and zoom while preserving the legacy no-config path');
