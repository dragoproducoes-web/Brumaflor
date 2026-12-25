import assert from 'node:assert/strict';
import { World } from './src/world.js';
import { STAGE_MODES, STAGE_ARCHETYPES, validateStageDefinition } from './src/stages/stage-schema.js';
import { QA_STAGE_DEFINITIONS, createQaStageCatalogue, getQaStageDefinition } from './src/stages/qa-stage-definitions.js';

const world = new World();
const original = {
  rooms: world.rooms.map(room => room.id),
  portals: world.portals.map(portal => portal.id),
  puzzles: world.puzzles.map(puzzle => puzzle.id),
};

assert.ok(QA_STAGE_DEFINITIONS.length >= STAGE_MODES.length, 'QA catalogue must provide at least one scenario per modality');
assert.deepEqual([...new Set(QA_STAGE_DEFINITIONS.map(stage => stage.mode))].sort(), [...STAGE_MODES].sort());
assert.deepEqual([...new Set(QA_STAGE_DEFINITIONS.map(stage => stage.archetype))].sort(), [...STAGE_ARCHETYPES].sort(), 'QA catalogue must exercise all ten stage archetypes');
for (const definition of QA_STAGE_DEFINITIONS) {
  assert.equal(validateStageDefinition(definition).valid, true, definition.id);
  assert.ok(definition.id.startsWith('qa-'));
}

const catalogue = createQaStageCatalogue();
assert.notEqual(catalogue[0], QA_STAGE_DEFINITIONS[0], 'catalogue should return independent data');
catalogue[0].name = 'mutated';
assert.notEqual(QA_STAGE_DEFINITIONS[0].name, 'mutated');
assert.equal(getQaStageDefinition(QA_STAGE_DEFINITIONS[0].id).id, QA_STAGE_DEFINITIONS[0].id);
assert.equal(getQaStageDefinition('campaign-level-that-does-not-exist'), null);

const after = {
  rooms: world.rooms.map(room => room.id),
  portals: world.portals.map(portal => portal.id),
  puzzles: world.puzzles.map(puzzle => puzzle.id),
};
assert.deepEqual(after, original, 'QA catalogue must not mutate campaign world/map/progression');

console.log('PASS: QA stage catalogue covers every mode and remains isolated from campaign world, portals and puzzles');
