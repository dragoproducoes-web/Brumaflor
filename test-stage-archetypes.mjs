import assert from 'node:assert/strict';
import { createBuiltinArchetypeRegistry } from './src/stages/archetypes/registry.js';

const registry = createBuiltinArchetypeRegistry();
const expected = ['boss-arena', 'escape', 'time-trial', 'precision', 'short-action', 'puzzle-chamber', 'exploration', 'survival', 'chase', 'wave-combat'];
assert.deepEqual(registry.list().sort(), expected.sort());

const boss = registry.create('boss-arena', { boss: { health: 100, maxHealth: 100, parts: [{ id: 'core', health: 20, weakPoint: true }, { id: 'armor', health: 80, weakPoint: false }] }, phases: [0.66, 0.33] });
let result = boss.update({ boss: { health: 60, maxHealth: 100, parts: [{ id: 'core', health: 20, weakPoint: true }, { id: 'armor', health: 40 }] } }, 0.1);
assert.equal(result.phase, 1);
assert.deepEqual(result.vulnerableParts, ['core']);
assert.equal(boss.update({ boss: { health: 0, maxHealth: 100, parts: [] } }, 0.1).status, 'victory');

const escape = registry.create('escape', { distance: 300 });
assert.equal(escape.update({ distanceDelta: 120 }, 1).progress, 120);
assert.equal(escape.update({ distanceDelta: 200 }, 1).status, 'victory');
const escapeFail = registry.create('escape', { distance: 300 });
assert.equal(escapeFail.update({ obstacleHit: true }, 0.1).status, 'defeat');

const trial = registry.create('time-trial', { timeLimit: 5 });
trial.update({}, 3);
assert.equal(trial.update({ objectiveComplete: true }, 1).status, 'victory');
const lateTrial = registry.create('time-trial', { timeLimit: 2 });
assert.equal(lateTrial.update({}, 3).status, 'defeat');

const precision = registry.create('precision', { minShots: 3, requiredAccuracy: 0.75 });
precision.update({ shotsFired: 3, hits: 2 }, 1);
assert.equal(precision.update({ finished: true }, 0.1).status, 'defeat');
const precise = registry.create('precision', { minShots: 3, requiredAccuracy: 0.66 });
precise.update({ shotsFired: 3, hits: 3 }, 1);
assert.equal(precise.update({ finished: true }, 0.1).status, 'victory');

const short = registry.create('short-action', { requiredObjectives: 2, timeLimit: 20 });
short.update({ objectiveCompleted: 'a' }, 1);
assert.equal(short.update({ objectiveCompleted: 'b' }, 1).status, 'victory');
const explore = registry.create('exploration', { requiredDiscoveries: ['a', 'b'] });
explore.update({ discoveredIds: ['a', 'a'] }, 1);
assert.equal(explore.update({ discoveredIds: ['b'] }, 1).status, 'victory');
const survive = registry.create('survival', { duration: 10 });
assert.equal(survive.update({ playerHealth: 0 }, 1).status, 'defeat');
const survived = registry.create('survival', { duration: 2 });
assert.equal(survived.update({}, 2).status, 'victory');
const chase = registry.create('chase', { escapeDistance: 50, failDistance: -20 });
assert.equal(chase.update({ leadDelta: -25 }, 1).status, 'defeat');
const escaped = registry.create('chase', { escapeDistance: 50 });
escaped.update({ leadDelta: 60 }, 1);
assert.equal(escaped.state.status, 'victory');
const waves = registry.create('wave-combat', { totalWaves: 2 });
assert.equal(waves.update({ waveCleared: true }, 1).wave, 1);
assert.equal(waves.update({ waveCleared: true }, 1).status, 'victory');
const puzzle = registry.create('puzzle-chamber', { requiredMechanisms: ['a', 'b'] });
puzzle.update({ mechanismActivated: 'a' }, 1);
assert.equal(puzzle.update({ mechanismActivated: 'b' }, 1).status, 'victory');

const save = puzzle.serialize();
const restored = registry.create('puzzle-chamber', { requiredMechanisms: ['a', 'b'] });
restored.restore(save);
assert.deepEqual(restored.state, save);
assert.throws(() => registry.create('not-an-archetype', {}), /Unknown stage archetype/);
console.log('PASS: ten reusable archetypes, boss phases/weak points, escape, timer, precision, objectives, survival, chase, waves and puzzle state');
