import assert from 'node:assert/strict';
import {
  STAGE_MODES,
  STAGE_ARCHETYPES,
  validateStageDefinition,
} from './src/stages/stage-schema.js';

const base = {
  id: 'qa-topdown-room',
  name: 'QA Top-down Room',
  mode: 'topdown',
  archetype: 'exploration',
};

assert.deepEqual(STAGE_MODES, [
  'platformer',
  'topdown',
  'jetpack',
  'vehicle-topdown',
  'vehicle-side',
  'ship-side',
  'ship-topdown',
]);
assert.deepEqual(STAGE_ARCHETYPES, [
  'boss-arena',
  'escape',
  'time-trial',
  'precision',
  'short-action',
  'puzzle-chamber',
  'exploration',
  'survival',
  'chase',
  'wave-combat',
]);

const valid = validateStageDefinition(base);
assert.equal(valid.valid, true);
assert.deepEqual(valid.errors, []);

for (const invalid of [
  null,
  {},
  { ...base, id: '   ' },
  { ...base, mode: 'unknown-mode' },
  { ...base, archetype: 'unknown-archetype' },
  { ...base, camera: { zoom: Number.NaN } },
  { ...base, camera: { zoom: Infinity } },
  { ...base, camera: { zoom: 0 } },
]) {
  assert.equal(validateStageDefinition(invalid).valid, false, JSON.stringify(invalid));
}


const interactiveObject = {
  id: 'qa-core', kind: 'mechanism', x: 24, y: 36, w: 20, h: 20, mass: 2,
  capabilities: { grabbable: true, shakeable: true, throwable: true },
};
assert.equal(validateStageDefinition({ ...base, interactiveObjects: [interactiveObject] }).valid, true);
assert.equal(validateStageDefinition({ ...base, interactiveObjects: 'not-an-array' }).valid, false, 'interactive object collection must be an array');
assert.equal(validateStageDefinition({ ...base, interactiveObjects: [{ ...interactiveObject, mass: 0 }] }).valid, false, 'invalid interactive object data must fail at stage validation');
assert.equal(validateStageDefinition({ ...base, camera: { profile: 'topdown', zoom: 1, minZoom: 0.4, maxZoom: 1.5, zoomEvents: [{ id: 'reveal', zoom: 0.6, holdSeconds: 0.5, smoothing: 8 }] } }).valid, true);
assert.equal(validateStageDefinition({ ...base, camera: { profile: 'topdown', zoom: 1, minZoom: 0.8, maxZoom: 0.7 } }).valid, false, 'camera zoom limits must be ordered');
assert.equal(validateStageDefinition({ ...base, camera: { profile: 'topdown', zoom: 1, zoomEvents: [{ id: '', zoom: 0.8 }] } }).valid, false, 'camera zoom events require ids');
assert.equal(validateStageDefinition({ ...base, camera: { profile: 'topdown', zoom: 1, zoomEvents: [{ id: 'bad', zoom: -1 }] } }).valid, false, 'camera zoom events must remain within positive zoom range');
assert.equal(validateStageDefinition({ ...base, camera: { profile: 'made-up-camera' } }).valid, false, 'unknown camera profiles must be rejected before activation');
assert.equal(validateStageDefinition({ ...base, camera: { profile: 'fixed' } }).valid, false, 'fixed camera requires an explicit position');
assert.equal(validateStageDefinition({ ...base, camera: { profile: 'rail', rail: { from: { x: 0, y: 0 } } } }).valid, false, 'rail camera requires both endpoints');
assert.equal(validateStageDefinition({ ...base, camera: { profile: 'topdown', zoomSmoothing: -1 } }).valid, false, 'camera smoothing must be non-negative');

const validLayer = { id: 'distant', role: 'far-background', parallaxX: 0.25, tilemap: { atlasId: 'environment', tileWidth: 32, tileHeight: 32, tiles: [[0, 1], [null, 2]] } };
assert.equal(validateStageDefinition({ ...base, layers: [validLayer] }).valid, true, 'stage layer definitions must use the tilemap schema');
assert.equal(validateStageDefinition({ ...base, layers: [{ ...validLayer, role: 'collision-by-accident' }] }).valid, false, 'invalid layer roles must be rejected before stage activation');
assert.equal(validateStageDefinition({ ...base, layers: [{ ...validLayer, tilemap: { atlasId: '', tileWidth: 0, tileHeight: 32, tiles: 'bad' } }] }).valid, false, 'invalid tilemaps must be rejected before stage activation');

const optionalFieldsOmitted = validateStageDefinition({ id: 'minimal', mode: 'platformer', archetype: 'exploration' });
assert.equal(optionalFieldsOmitted.valid, true);

const original = structuredClone(base);
validateStageDefinition(base);
assert.deepEqual(base, original, 'validation must not mutate input');

console.log('PASS: stage schema validates modes, archetypes, ids and camera constraints without mutating definitions');
