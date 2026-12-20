import assert from 'node:assert/strict';
import { createSpaceRoute02, collectSpaceDrop, damageSpaceRoutePlayer } from './src/space/space-route-02-engine.js';
import { updateSpaceEscorts } from './src/space/space-route-02-escorts.js';

const state = createSpaceRoute02({ seed: 271201 });
assert.deepEqual(state.escorts.units, [null, null], 'escort ships must not exist at mission start');

const first = { id:'elemental-first-flight', kind:'space-elemental', amount:24, collected:false };
assert.equal(collectSpaceDrop(state, first), true);
const left = state.escorts.units[0];
assert.equal(left.entrySide, 'left', 'first escort enters from the left edge');
assert.ok(left.x < -10, 'first escort begins outside the left edge');
assert.ok(left.arrivalTimer > 0, 'first escort has an arrival animation');
assert.equal(state.escorts.units[1], null, 'second escort remains locked until its own pickup');

const startLeft = left.x;
for (let tick=0; tick<5; tick++) updateSpaceEscorts(state.escorts, state.player, [], .1, () => {});
assert.ok(left.x > startLeft, 'first escort visibly flies in from the left');
assert.ok(left.arrivalTimer > 0, 'entry lasts long enough to be seen');

const second = { id:'elemental-second-flight', kind:'space-elemental', amount:24, collected:false };
assert.equal(collectSpaceDrop(state, second), true);
const right = state.escorts.units[1];
assert.equal(right.entrySide, 'right', 'second escort enters from the right edge');
assert.ok(right.x > 960, 'second escort begins outside the right edge');
for (let tick=0; tick<16; tick++) updateSpaceEscorts(state.escorts, state.player, [], .1, () => {});
assert.equal(left.arrivalTimer, 0, 'first escort reaches its orbital station');
assert.equal(right.arrivalTimer, 0, 'second escort reaches its orbital station');
assert.ok(left.x > 0 && left.x < 960 && right.x > 0 && right.x < 960);

const energy = state.player.vectorEnergy;
assert.equal(collectSpaceDrop(state, { id:'elemental-overflow-flight', kind:'space-elemental', amount:24, collected:false }), true);
assert.equal(state.escorts.units.length, 2);
assert.equal(state.escorts.overflowCount, 1);
assert.equal(state.player.vectorEnergy, Math.min(state.player.vectorMax, energy + 24), 'third elemental becomes vector energy');

state.player.invulnerable = 0;
assert.equal(damageSpaceRoutePlayer(state, 1, 'escort-flight-test').escortAbsorbed, true, 'only acquired escorts intercept damage');
console.log('PASS: escorts unlock on pickups, fly in from opposite edges, orbit and protect the ship');
