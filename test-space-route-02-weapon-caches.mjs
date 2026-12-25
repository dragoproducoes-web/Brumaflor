import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02, collectSpaceDrop } from './src/space/space-route-02-engine.js';

const state = createSpaceRoute02({ seed: 41 });
state.cameraY = 10000;
updateSpaceRoute02(state, {}, 1 / 60);
const dispenser = state.pickups.find(item => item.id === 'route-cache-dispenser');
assert.ok(dispenser, 'Dispersor cache should appear before the asteroid belt section begins');
assert.equal(dispenser.weapon, 'wide-array');
assert.ok(dispenser.y - state.cameraY >= 0 && dispenser.y - state.cameraY <= 540, 'cache must enter the visible world instead of popping in offscreen');
assert.equal(collectSpaceDrop(state, dispenser), true);
assert.ok(state.player.unlockedWeapons.includes('wide-array'));
assert.equal(state.player.weapon, 'wide-array', 'collecting a weapon cache equips it immediately');
assert.equal(state.player.ammo['wide-array'], 180);
updateSpaceRoute02(state, { switchWeapon: true }, 1 / 60);
assert.equal(state.player.weapon, 'vector-cannon', 'weapon cycling must switch between unlocked weapons');
assert.ok(state.cameraEvents.some(event => event.type === 'weapon-switched'));
console.log('PASS: deterministic route weapon cache, unlock, ammo grant, auto-equip and cycling feedback');
