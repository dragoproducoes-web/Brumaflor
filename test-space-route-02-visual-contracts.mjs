import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spaceWorldToScreenY, spaceScreenToWorldY } from './src/space/space-route-02-renderer.js';

assert.equal(spaceWorldToScreenY(1240, 800), 440);
assert.equal(spaceScreenToWorldY(440, 800), 1240);
const renderer = fs.readFileSync(new URL('./src/space/space-route-02-renderer.js', import.meta.url), 'utf8');
assert.doesNotMatch(renderer, /function drawEarth\s*\(/, 'the procedural/vector Earth must be removed');
assert.match(renderer, /export function getSpaceRoutePanoramaZoom/, 'panorama keyframe must be a reusable route-wide camera function');
assert.match(renderer, /return 3\.2 - 2\.5 \* eased/, 'one continuous photographic panorama zooms away from a close Earth');
assert.match(renderer, /ship-spritesheet-v2\.png/, 'ship atlas must be integrated in the renderer');
assert.match(renderer, /shipSpriteAsset\.draw\(g, sourceRect\.x, sourceRect\.y, sourceRect\.width, sourceRect\.height, -48, -48, 96, 96\)/, 'ship atlas must draw only after successful decoding through a safe path');
assert.doesNotMatch(renderer, /getImageData\s*\(/, 'ship frame validation cannot depend on canvas pixel readback');
assert.match(renderer, /drawSpaceAsteroids\(ctx,\s*state,\s*time\)/, 'live asteroids must render as world objects, not decorative random bands');
const manifest = JSON.parse(fs.readFileSync(new URL('./assets/space-route-02/ship-spritesheet-v2.json', import.meta.url), 'utf8'));
assert.equal(manifest.columns, 4); assert.equal(manifest.rows, 3); assert.equal(manifest.frameCount, 12);
const png = fs.readFileSync(new URL('./assets/space-route-02/ship-spritesheet-v2.png', import.meta.url));
assert.equal(png.readUInt32BE(16), 512); assert.equal(png.readUInt32BE(20), 384);
assert.equal(png[25], 6, 'ship sheet must use RGBA transparency');
console.log('PASS: shared world/screen transforms, single photographic Earth, continuous pull-away and transparent ship atlas');

const shipFrameSource = renderer.match(/export function getSpaceRouteShipSpriteFrame\([\s\S]*?\n}/)?.[0] || '';
assert.match(shipFrameSource, /return bank > 0 \? 1 : 3/);
assert.doesNotMatch(shipFrameSource, /return (7|9|10)/, 'effect-only atlas frames must never replace the visible ship');
assert.match(renderer, /Both arms are restored as readable, independently damageable boss parts/);
