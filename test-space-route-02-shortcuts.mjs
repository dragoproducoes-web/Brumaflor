import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02 } from './src/space/space-route-02-engine.js';
import {
  createSpaceRouteShortcutState,
  unlockSpaceRouteShortcut,
  activateSpaceRouteShortcut,
} from './src/space/space-route-02-shortcuts.js';

const state = {
  status:'running', cameraY:50450, routeLength:96000, preBossGateActive:false,
  routeShortcut:createSpaceRouteShortcutState(),
  waves:[
    {id:'wave-cleared',worldY:42000},
    {id:'wave-skipped-mid',worldY:50880},
    {id:'wave-after-shortcut',worldY:64000},
    {id:'wave-lari-gate',worldY:83920},
    {id:'wave-lari',worldY:84420},
  ],
  spawnedWaves:['wave-cleared'],
  patrols:[
    {id:'patrol-before',worldY:47200},
    {id:'patrol-skipped',worldY:54800},
    {id:'patrol-after',worldY:62400},
  ],
  spawnedPatrols:['patrol-before'],
  enemies:[{id:'enemy-from-skipped-wave',waveId:'wave-skipped-mid',y:52000},{id:'enemy-from-before',waveId:'wave-cleared',y:49800},{id:'enemy-forward',waveId:'wave-after-shortcut',y:61000}],
  enemyProjectiles:[{id:'shot-from-skipped-wave',waveId:'wave-skipped-mid'},{id:'shot-without-source-id'}],
  playerProjectiles:[{id:'player-shot'}],
  pickups:[{id:'skipped-loot',y:53000},{id:'old-loot',y:49800},{id:'later-loot',y:62000}],
  asteroids:[{id:'skipped-rock',y:54000},{id:'later-rock',y:62000}],
  debrisBlocks:[{id:'skipped-debris',y:55000},{id:'later-debris',y:64000}],
  player:{y:50870,screenY:420},
  cameraEvents:[],
};
assert.equal(unlockSpaceRouteShortcut(state.routeShortcut,'secret-asteroid-85').unlocked,true);
assert.equal(state.routeShortcut.unlocked,true);
const result = activateSpaceRouteShortcut(state);
assert.ok(result, 'the shortcut activates at the mid-route gate');
assert.equal(result.fromY,50450);
assert.equal(result.toY,55600);
assert.deepEqual(result.skippedWaveIds,['wave-skipped-mid']);
assert.deepEqual(result.skippedPatrolIds,['patrol-skipped']);
assert.equal(state.cameraY,55600);
assert.equal(state.player.y,56020,'the ship keeps its screen position after the jump');
assert.deepEqual(state.spawnedWaves,['wave-cleared','wave-skipped-mid']);
assert.deepEqual(state.spawnedPatrols,['patrol-before','patrol-skipped']);
assert.deepEqual(state.enemies.map(enemy=>enemy.id),['enemy-forward']);
assert.deepEqual(state.enemyProjectiles,[],'all hostile fire is cleared even when it has no source wave id');
assert.deepEqual(state.playerProjectiles,[{id:'player-shot'}]);
assert.deepEqual(state.pickups.map(drop=>drop.id),['later-loot'],'pickup objects left behind the camera are removed');
assert.deepEqual(state.asteroids.map(rock=>rock.id),['later-rock']);
assert.deepEqual(state.debrisBlocks.map(block=>block.id),['later-debris']);
assert.equal(state.routeShortcut.used,true);
assert.equal(activateSpaceRouteShortcut(state),null,'the shortcut can only be used once');
assert.ok(state.cameraEvents.some(event=>event.type==='shortcut-activated'));

const locked = { ...state, routeShortcut:createSpaceRouteShortcutState(), cameraY:50450 };
assert.equal(activateSpaceRouteShortcut(locked),null,'the route cannot skip without unlocking the hidden mechanism');
const bossGate = { ...state, routeShortcut:{unlocked:true,used:false,sourceId:'secret-rock'}, cameraY:83920, preBossGateActive:true };
assert.equal(activateSpaceRouteShortcut(bossGate),null,'shortcut can never bypass the Lari gate');
const engineState = createSpaceRoute02({ seed: 8501 });
engineState.waves = [];
engineState.patrols = [];
engineState.enemies = [];
engineState.enemyProjectiles = [];
engineState.playerProjectiles = [];
engineState.cameraY = 49320;
updateSpaceRoute02(engineState, {}, 1 / 60);
const guaranteedSecret = engineState.asteroids.find(asteroid => asteroid.id === 'route02-asteroid-85');
assert.ok(guaranteedSecret?.secret && guaranteedSecret.massClass === 'colossal', 'the mid-route special asteroid must be guaranteed in the deep belt');
engineState.asteroids = [guaranteedSecret];
guaranteedSecret.x = 480;
guaranteedSecret.y = engineState.cameraY + 180;
guaranteedSecret.vx = 0;
guaranteedSecret.vy = 0;
guaranteedSecret.flightMode = 'inertial';
guaranteedSecret.entryStart = guaranteedSecret.entryControl = guaranteedSecret.entryEnd = null;
engineState.playerProjectiles.push({
  x: 460, y: guaranteedSecret.y - 20, w: 40, h: 40, vx: 0, vy: 0,
  damage: 200, life: 1, pierce: false,
});
updateSpaceRoute02(engineState, {}, 1 / 60);
assert.equal(engineState.routeShortcut.unlocked, true, 'destroying the secret asteroid unlocks the relay conduit');
assert.ok(engineState.cameraEvents.some(event => event.type === 'shortcut-unlocked'));
assert.ok(engineState.pickups.some(drop => drop.kind === 'space-elemental'), 'the guaranteed secret asteroid drops the second escort elemental');

console.log('PASS: secret asteroid opens a one-time mid-route shortcut, marks skipped content and preserves the Lari gate');
