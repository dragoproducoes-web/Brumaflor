import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02, collectSpaceDrop } from './src/space/space-route-02-engine.js';

const state = createSpaceRoute02({ seed: 805, profile: { unlockedWeapons: ['wide-array'], weaponAmmo: { 'wide-array': 10 }, weapon: 'wide-array' } });
assert.equal(state.player.weaponLevels['wide-array'], 1);
assert.equal(collectSpaceDrop(state, { id: 'repeat-dispenser-cache', kind: 'weapon', weapon: 'wide-array', amount: 180 }), true);
assert.equal(state.player.weaponLevels['wide-array'], 2, 'collecting an already unlocked weapon should upgrade it');
assert.equal(state.player.ammo['wide-array'], 190, 'repeat cache must grant the larger refill');
assert.ok(state.cameraEvents.some(event => event.type === 'weapon-upgraded' && event.level === 2));
updateSpaceRoute02(state, { fire: true }, 0.02);
assert.ok(state.playerProjectiles.length > 0);
assert.ok(state.playerProjectiles.every(shot => Math.abs(shot.damage - 10.44) < 0.001), 'level 2 increases weapon damage by 16 percent');
collectSpaceDrop(state, { id: 'repeat-dispenser-cache-2', kind: 'weapon', weapon: 'wide-array', amount: 180 });
collectSpaceDrop(state, { id: 'repeat-dispenser-cache-3', kind: 'weapon', weapon: 'wide-array', amount: 180 });
assert.equal(state.player.weaponLevels['wide-array'], 3, 'weapon levels must cap at three');
collectSpaceDrop(state, { id: 'repeat-dispenser-cache-4', kind: 'weapon', weapon: 'wide-array', amount: 180 });
assert.equal(state.player.weaponLevels['wide-array'], 3, 'weapon must stay at max level');
assert.ok(state.cameraEvents.some(event => event.type === 'weapon-refilled'), 'a cache at max level must report an ammo refill, not a false upgrade');
assert.equal(state.collected.weapons.filter(id => id === 'wide-array').length, 1, 'collected weapon registry must remain unique');

const firstUnlock = createSpaceRoute02({ seed: 806 });
collectSpaceDrop(firstUnlock, { id: 'phase-lance-first', kind: 'weapon', weapon: 'phase-lance', amount: 72 });
assert.equal(firstUnlock.player.weaponLevels['phase-lance'], 1, 'first weapon acquisition starts at level one');
assert.equal(firstUnlock.player.ammo['phase-lance'], 72);
console.log('PASS: weapon unlock, level upgrades, level cap, damage scaling and increased ammunition');
