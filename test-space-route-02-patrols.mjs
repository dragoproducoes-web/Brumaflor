import assert from 'node:assert/strict';
import { createRoutePatrols } from './src/space/space-route-02-data.js';
import { createSpaceRoute02, updateSpaceRoute02 } from './src/space/space-route-02-engine.js';

const a = createRoutePatrols(20261219);
const b = createRoutePatrols(20261219);
assert.deepEqual(a, b, 'patrol composition and spawn positions are deterministic by seed');
assert.ok(a.length >= 9, 'route includes several patrols between the main waves');
assert.ok(a.every((patrol, index) => patrol.worldY > 5000 && patrol.worldY < 82000 && (!index || patrol.worldY > a[index - 1].worldY)));
assert.ok(a.every(patrol => patrol.enemies.length === 3), 'normal difficulty adds one support enemy to every patrol');
assert.ok(createRoutePatrols(20261219, 'easy').every(patrol => patrol.enemies.length === 2), 'easy retains compact patrols');
assert.ok(createRoutePatrols(20261219, 'hard').every(patrol => patrol.enemies.length === 4), 'hard patrols add two support enemies');
assert.ok(a.every(patrol => patrol.enemies.every(spec => spec.type !== 'lari-harbinger' && Number.isFinite(spec.x))));

const state = createSpaceRoute02({ seed: 20261219 });
state.waves = [];
state.patrols = createRoutePatrols(20261219);
state.cameraY = state.patrols[0].worldY;
updateSpaceRoute02(state, {}, 1 / 60);
assert.equal(state.spawnedPatrols.length, 1, 'a patrol is marked as spawned exactly when it enters');
assert.equal(state.enemies.length, 3, 'all normal patrol units enter through the normal enemy factory');
assert.ok(state.enemies.every(enemy => enemy.waveId === state.patrols[0].id));
const active = state.enemies.length;
updateSpaceRoute02(state, {}, 1 / 60);
assert.equal(state.enemies.length, active, 'patrols do not respawn every frame');

const lateState = createSpaceRoute02({ seed: 20261219 });
lateState.waves = [];
lateState.cameraY = 84420;
updateSpaceRoute02(lateState, {}, 1 / 60);
assert.equal(lateState.enemies.length, 0, 'a missed section never dumps stale patrols into the boss approach');
assert.equal(lateState.spawnedPatrols.length, lateState.patrols.length, 'overdue patrols are marked as passed so they cannot appear later');


console.log('PASS: seeded micro-patrols fill quiet route intervals without adding boss waves or repeated spawns');
