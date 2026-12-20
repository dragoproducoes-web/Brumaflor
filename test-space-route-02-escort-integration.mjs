import assert from 'node:assert/strict';
import {
  createSpaceRoute02,
  updateSpaceRoute02,
  collectSpaceDrop,
  damageSpaceRoutePlayer,
} from './src/space/space-route-02-engine.js';

const state = createSpaceRoute02({ seed: 1702 });
state.waves = [];
state.cameraY = 11280;
updateSpaceRoute02(state, {}, 1 / 60);
const firstPickup = state.pickups.find(drop => drop.id === 'elemental-cislunar-resonance');
assert.ok(firstPickup, 'the first route elemental must spawn in the cislunar corridor');
assert.equal(firstPickup.kind, 'space-elemental');
assert.deepEqual(state.escorts.units.map(unit => unit?.id), ['escort-1', 'escort-2'], 'both guardians orbit the player from mission start');
assert.deepEqual(state.escorts.units.map(unit => unit?.integrity), [2, 2]);
const energyBeforeFirst = state.player.vectorEnergy;
assert.equal(collectSpaceDrop(state, firstPickup), true, 'route elemental is collected');
assert.deepEqual(state.escorts.units.map(unit => unit?.id), ['escort-1', 'escort-2'], 'elemental pickups do not create duplicate escorts');
assert.equal(state.player.vectorEnergy, Math.min(state.player.vectorMax, energyBeforeFirst + (firstPickup.amount || 24)), 'extra elemental converts to vector energy');

const second = { id: 'elemental-vacuum-garden', kind: 'space-elemental', amount: 24, collected: false };
const energyBeforeSecond = state.player.vectorEnergy;
assert.equal(collectSpaceDrop(state, second), true, 'second elemental converts to vector energy beyond the two starting guardians');
assert.equal(state.player.vectorEnergy, Math.min(state.player.vectorMax, energyBeforeSecond + 24));

const initialArmor = state.player.armor;
const initialHealth = state.player.health;
for (let index = 0; index < 4; index++) {
  state.player.invulnerable = 0;
  const result = damageSpaceRoutePlayer(state, 1, 'integration-test');
  assert.equal(result.escortAbsorbed, true, `incoming hit ${index + 1} is intercepted by an escort`);
  assert.equal(state.player.armor, initialArmor, 'escort damage does not consume player armor');
  assert.equal(state.player.health, initialHealth, 'escort damage does not consume player hull');
}
assert.deepEqual(state.escorts.units.map(unit => unit.integrity), [0, 0]);

state.player.invulnerable = 0;
const fifth = damageSpaceRoutePlayer(state, 1, 'integration-test-after-escort-loss');
assert.equal(fifth.escortAbsorbed, undefined, 'after four impacts the next hit returns to normal ship damage');
assert.equal(state.player.armor, initialArmor - 1);

const overflowState = createSpaceRoute02({ seed: 1703 });
const energyBefore = overflowState.player.vectorEnergy;
collectSpaceDrop(overflowState, { id: 'elemental-a', kind: 'space-elemental', amount: 24, collected: false });
collectSpaceDrop(overflowState, { id: 'elemental-b', kind: 'space-elemental', amount: 24, collected: false });
collectSpaceDrop(overflowState, { id: 'elemental-c', kind: 'space-elemental', amount: 24, collected: false });
assert.equal(overflowState.escorts.units.length, 2, 'an extra elemental must not create another escort');
assert.equal(overflowState.escorts.overflowCount, 3, 'all three pickups are overflow because the two guardians start active');
assert.equal(overflowState.player.vectorEnergy, Math.min(overflowState.player.vectorMax, energyBefore + 72));
console.log('PASS: route elemental pickups activate two escorts; four hits are intercepted before armor/hull; overflow converts to vector energy');
