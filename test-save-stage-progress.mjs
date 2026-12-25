import assert from 'node:assert/strict';
import { World } from './src/world.js';
import { Player } from './src/player.js';
import { saveGame, loadGame, migrateSave } from './src/save.js';

const store = new Map();
globalThis.localStorage = { setItem: (key, value) => store.set(key, value), getItem: key => store.get(key) ?? null, removeItem: key => store.delete(key) };

assert.equal(migrateSave({ version: 11, room: 'hub' }).version, 12);
assert.deepEqual(migrateSave(migrateSave({ version: 11, room: 'hub' })), migrateSave({ version: 11, room: 'hub' }), 'migration must be idempotent');
assert.equal(migrateSave({ version: 13 }), null, 'unknown future save schema must not be downgraded');

const player = new Player();
player.spaceRouteProgress = { 'space-route-02-earth-to-blood-cold': { completed: true, attempts: 2, completions: 1, bestTime: 125.5, bestScore: 8800, unlockedWeapons: ['vector-cannon','wide-array','guided-missile'], weaponAmmo: { 'wide-array': 24, 'guided-missile': 5 }, secrets: ['relay-cache-asteroids'], lastStatus: 'victory' } };
player.stageProgress = {
  'planet-resonance-01': { completed: true, completions: 2, attempts: 3, rewardsGranted: true, bestTime: 38.25, bestScore: 1500, lastStatus: 'victory', lastReturnTarget: 'hub' },
  'planet-resonance-02': { completed: false, completions: 0, attempts: 1, rewardsGranted: false, bestTime: null, bestScore: 0, lastStatus: 'defeat', lastReturnTarget: null },
};
const world = new World();
assert.equal(saveGame(player, world), true);
const stored = JSON.parse(store.get('brumaflor-stage3-save'));
assert.equal(stored.version, 12);
assert.deepEqual(stored.stageProgress, player.stageProgress);
assert.deepEqual(stored.spaceRouteProgress, player.spaceRouteProgress);

const restored = new Player();
assert.equal(loadGame(restored, new World()), true);
assert.deepEqual(restored.stageProgress, player.stageProgress);
assert.deepEqual(restored.spaceRouteProgress, player.spaceRouteProgress);

const legacy = { ...stored, version: 11 };
delete legacy.stageProgress;
store.set('brumaflor-stage3-save', JSON.stringify(legacy));
const migrated = new Player();
assert.equal(loadGame(migrated, new World()), true);
assert.deepEqual(migrated.stageProgress, {}, 'schema 11 must migrate with empty stage progress');

legacy.stageProgress = { bad: { completed: 'yes', rewardsGranted: true, bestTime: Infinity }, good: { completed: true, completions: 1, attempts: 1, rewardsGranted: true, bestTime: 10, bestScore: 5, lastStatus: 'victory', lastReturnTarget: 'hub' } };
store.set('brumaflor-stage3-save', JSON.stringify({ ...legacy, stageProgress: { bad: { completed: 'yes' }, good: legacy.stageProgress.good } }));
const sanitized = new Player();
assert.equal(loadGame(sanitized, new World()), true);
assert.deepEqual(sanitized.stageProgress, { good: { completed: true, completions: 1, attempts: 1, rewardsGranted: true, bestTime: 10, bestScore: 5, lastStatus: 'victory', lastReturnTarget: 'hub' } });
console.log('PASS: save schema 12 persists stage progress and safely migrates/sanitizes schema 11 without altering campaign fields');
