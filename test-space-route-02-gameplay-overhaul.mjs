import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02, damageSpaceRoutePlayer, activateVectorShield, selectSpaceRouteWeapon, interceptEnemyProjectilesWithPlayerShot, spawnSpaceRouteEnemyPattern } from './src/space/space-route-02-engine.js';
import { createSpaceEscortState } from './src/space/space-route-02-escorts.js';
import { createRouteWaves, WEAPON_PROFILES } from './src/space/space-route-02-data.js';
import { getSpaceRouteScrollSpeed } from './src/space/space-route-02-environment.js';

assert.equal(getSpaceRouteScrollSpeed(0), 158, 'route begins at the existing measured cruise speed');
assert.ok(getSpaceRouteScrollSpeed(.78) > getSpaceRouteScrollSpeed(.08), 'parallax speed increases toward the diamond corridor');
assert.ok(getSpaceRouteScrollSpeed(.86) >= 260 && getSpaceRouteScrollSpeed(.86) <= 285, 'Lari corridor reaches a fast but bounded arcade speed');
assert.ok(getSpaceRouteScrollSpeed(.9, 1) < getSpaceRouteScrollSpeed(.9, 0), 'post-Lari speed starts recovering immediately');
assert.ok(getSpaceRouteScrollSpeed(1, 1) >= 190 && getSpaceRouteScrollSpeed(1, 1) <= 215, 'Fäng approach stabilizes at a lower speed');

const state = createSpaceRoute02({ seed: 6202026 });
assert.equal(state.escorts.units.filter(Boolean).length, 2, 'two guardians orbit the player at mission start');
assert.ok(state.escorts.units.every(unit => unit.integrity === 2 && !unit.destroyed));
state.waves = [];
state.patrols = [];
state.asteroids = [];
state.debrisBlocks = [];
state.player.vectorEnergy = 100;
const before = { x: state.player.x, y: state.player.screenY };
assert.equal(activateVectorShield(state), true);
assert.equal(state.player.vectorShieldTimer, 2);
assert.equal(state.player.vectorEnergy, 50);
assert.equal(state.player.vectorSequence, null, 'defensive special never starts the old movement sequence');
assert.deepEqual({ x: state.player.x, y: state.player.screenY }, before, 'shield cannot teleport or move the ship');
const armorBefore = state.player.armor, healthBefore = state.player.health;
state.escorts = createSpaceEscortState();
state.player.invulnerable = 0;
assert.equal(damageSpaceRoutePlayer(state, 1, 'shield-test').shieldAbsorbed, true);
assert.equal(state.player.armor, armorBefore);
assert.equal(state.player.health, healthBefore);
for (let tick = 0; tick < 9; tick++) updateSpaceRoute02(state, {}, .25);
assert.equal(state.player.vectorShieldTimer, 0, 'shield expires after two seconds');

const weaponState = createSpaceRoute02({ seed: 6202027 });
weaponState.player.unlockedWeapons = ['vector-cannon','phase-lance','wide-array'];
assert.equal(selectSpaceRouteWeapon(weaponState, 2), true);
assert.equal(weaponState.player.weapon, 'phase-lance', 'weapon slot is acquisition order, not catalogue order');
assert.equal(selectSpaceRouteWeapon(weaponState, 5), false, 'locked/nonexistent slots cannot be selected');
assert.equal(WEAPON_PROFILES.some(weapon => weapon.id === weaponState.player.weapon), true);

const bullets = {
  enemyProjectiles: [{ id:'hostile-a', x:100, y:100, w:8, h:14, life:2 }],
};
assert.equal(interceptEnemyProjectilesWithPlayerShot(bullets, { x:102, y:92, w:4, h:18 }), 1);
assert.equal(bullets.enemyProjectiles[0].life, 0, 'intercepted hostile projectile is removed');
const untouched = { enemyProjectiles: [{ id:'hostile-b', x:300, y:100, w:8, h:14, life:2 }] };
assert.equal(interceptEnemyProjectilesWithPlayerShot(untouched, { x:100, y:92, w:4, h:18 }), 0);
assert.equal(untouched.enemyProjectiles[0].life, 2, 'non-intersecting hostile projectile remains active');

const waves = createRouteWaves(6202028);
assert.ok(waves.some(wave => wave.formationShape === 'chain'), 'route includes readable chain formations');
for (const wave of waves.filter(item => item.formationShape === 'chain')) {
  assert.ok(wave.enemies.every((enemy, index) => enemy.formationId === wave.id && enemy.formationSlot === index && enemy.formationCount === wave.enemies.length));
}
const hostile = { id:'chain-hostile', x:480, y:200, w:34, h:34 };
const shotState = { enemyProjectiles: [], player: { x: 480, y: 420, w: 30, h: 38 }, cameraEvents: [] };
assert.equal(spawnSpaceRouteEnemyPattern(shotState, hostile, 'chain-three'), 3, 'chain attack launches a telegraphed three-shot sequence');

const noGuardians = createSpaceEscortState();
assert.deepEqual(noGuardians.units, [null, null], 'legacy escort factory stays opt-in for isolated tests/profiles');
console.log('PASS: route speed arc, Vector Shield, acquisition-order weapons, projectile interception, chain formations and starting guardians');
