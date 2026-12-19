import assert from 'node:assert/strict';
import {
  SPACE_ROUTE_02_CHECKPOINT_KEY,
  createSpaceRouteCheckpoint,
  validateSpaceRouteCheckpoint,
  readSpaceRouteCheckpoint,
  writeSpaceRouteCheckpoint,
  applySpaceRouteCheckpoint,
} from './src/space/space-route-02-checkpoints.js';
import { createSpaceRoute02, updateSpaceRoute02 } from './src/space/space-route-02-engine.js';

class MemoryStorage {
  constructor(entries = {}) { this.entries = new Map(Object.entries(entries)); }
  getItem(key) { return this.entries.has(key) ? this.entries.get(key) : null; }
  setItem(key, value) { this.entries.set(key, String(value)); }
  removeItem(key) { this.entries.delete(key); }
}

const storage = new MemoryStorage();
const state = {
  id: 'space-route-02-earth-to-blood-cold',
  status: 'running', seed: 4321, cameraY: 56032, elapsed: 112,
  routeLength: 96000, score: 8400, kills: 41, relayFragments: 2,
  spawnedWaves: ['w1','w2'], spawnedPatrols: ['route02-patrol-1'], spawnedAsteroids: [0,1,2], spawnedDebrisBlocks: [0,1],
  weaponCachesSpawned: ['weapon-cache-a'], elementalsSpawned: ['elemental-a','elemental-b'],
  claimedLoot: ['drop-1','asteroid-loot-4'], checkpointProgress: ['checkpoint-deep-belt','checkpoint-wreck-graveyard'],
  debrisBlocksDestroyedByCluster: { 'cluster-a': 3 },
  collected: { cores: 2, lives: 1, armor: 2, bombs: 1, weapons: ['phase-lance'] },
  secrets: [
    { id: 'relay-cache-asteroids', discovered: true, completed: true },
    { id: 'survival-cache-ruins', discovered: false, completed: false },
  ],
  player: {
    x: 390, y: 56452, screenY: 420, vx: -30, vy: 12,
    health: 3, maxHealth: 4, armor: 2, maxArmor: 2, lives: 4, continues: 1, bombs: 3,
    weapon: 'phase-lance', unlockedWeapons: ['vector-cannon','phase-lance'],
    ammo: { 'wide-array': 0, 'phase-lance': 24, 'guided-missile': 0, 'relay-chain': 0 },
    weaponLevels: { 'vector-cannon': 1, 'wide-array': 0, 'phase-lance': 2, 'guided-missile': 0, 'relay-chain': 0 },
    vectorEnergy: 65, vectorMax: 100,
  },
  routeShortcut: { unlocked: true, used: false, sourceId: 'route02-asteroid-85' },
  escorts: {
    version: 1, collectedSourceIds: ['elemental-a','elemental-b'], overflowCount: 0, elapsed: 7,
    units: [
      { id:'escort-1', sourceId:'elemental-a', integrity:1, maxIntegrity:2, destroyed:false, x:300, y:400, fireCooldown:.2, phase:0 },
      { id:'escort-2', sourceId:'elemental-b', integrity:2, maxIntegrity:2, destroyed:false, x:500, y:400, fireCooldown:.1, phase:3.14 },
    ],
  },
  pickups: [{ id:'pending-life',kind:'life',amount:1,x:400,y:56500,w:24,h:24,age:1,collected:false }],
  asteroids: [{id:'live-secret-rock',x:460,y:56510,radius:42,w:84,h:84,massClass:'colossal',vx:4,vy:8,health:30,maxHealth:96,loot:true,hazard:true,lootKind:'life',lootAmount:1,secret:true,depthScale:1.5,age:4}],
  debrisBlocks: [{id:'live-debris',clusterId:'cluster-a',x:300,y:56520,w:40,h:32,health:16,maxHealth:38,age:2,lootKind:'life',lootAmount:1}],
  randomState: .618,
};

const record = createSpaceRouteCheckpoint(state, { id: 'checkpoint-wreck-graveyard', worldY: 56000 });
assert.equal(record.schemaVersion, 1);
assert.equal(record.checkpointId, 'checkpoint-wreck-graveyard');
assert.equal(record.cameraY, 56032);
assert.equal(validateSpaceRouteCheckpoint(record), true);

assert.equal(writeSpaceRouteCheckpoint(storage, state, { id: 'checkpoint-wreck-graveyard', worldY: 56000 }), true);
const loaded = readSpaceRouteCheckpoint(storage);
assert.equal(loaded.checkpointId, record.checkpointId);
assert.deepEqual(loaded.spawnedPatrols, ['route02-patrol-1']);
assert.deepEqual(loaded.routeShortcut, { unlocked:true, used:false, sourceId:'route02-asteroid-85' });
assert.deepEqual(loaded.player.unlockedWeapons, ['vector-cannon','phase-lance']);
assert.equal(loaded.escorts.units[0].integrity, 1);
assert.equal(loaded.pickups[0].id, 'pending-life');
assert.equal(loaded.asteroids[0].id, 'live-secret-rock');
assert.equal(loaded.debrisBlocks[0].id, 'live-debris');

const target = {
  id: state.id, status:'running', seed: 1, cameraY:0, elapsed:0, routeLength:96000,
  score:0, kills:0, relayFragments:0, randomState:0,
  player: { x:468,y:420,screenY:420,vx:0,vy:0,health:4,maxHealth:4,armor:2,maxArmor:2,lives:3,continues:0,bombs:2,weapon:'vector-cannon',unlockedWeapons:['vector-cannon'],ammo:{},weaponLevels:{},vectorEnergy:18,vectorMax:100 },
  waves: [{id:'w1',worldY:1000},{id:'w2',worldY:28000},{id:'w3',worldY:60000},{id:'boss-wave',worldY:84600}],
  enemies:[{id:'transient-enemy'}],playerProjectiles:[{id:'shot'}],enemyProjectiles:[{id:'enemy-shot'}],
  pickups:[],particles:[{id:'spark'}],asteroids:[{id:'old-rock'}],debrisBlocks:[{id:'old-debris'}],
  secrets:[{id:'relay-cache-asteroids',discovered:false,completed:false},{id:'survival-cache-ruins',discovered:false,completed:false}],claimedLoot:[],spawnedWaves:[],spawnedPatrols:[],spawnedAsteroids:[],spawnedDebrisBlocks:[],
  weaponCachesSpawned:[],elementalsSpawned:[],checkpointProgress:[],
  debrisBlocksDestroyedByCluster:{},collected:{cores:0,lives:0,armor:0,bombs:0,weapons:[]},
  escorts:{ units:[null,null], collectedSourceIds:[], overflowCount:0, elapsed:0 },
  routeShortcut: { unlocked:false, used:false, sourceId:null },
  boss:{id:'should-clear'},bossEncounterState:'BOSS_ACTIVE',bossIntroStarted:true,preBossGateActive:true,preBossGateWaveId:'gate',
  segment:null,lastSegmentId:'earth-orbit',segmentEnteredAt:0,cameraEvents:[],
};

assert.equal(applySpaceRouteCheckpoint(target, loaded), true);
assert.equal(target.seed, 4321);
assert.equal(target.cameraY, 56032);
assert.equal(target.player.health, 3);
assert.equal(target.player.weapon, 'phase-lance');
assert.equal(target.player.ammo['phase-lance'], 24);
assert.deepEqual(target.escorts.units.map(unit=>unit.integrity), [1,2]);
assert.deepEqual(target.routeShortcut, { unlocked:true, used:false, sourceId:'route02-asteroid-85' });
assert.deepEqual(target.secrets.filter(secret=>secret.completed).map(secret=>secret.id), ['relay-cache-asteroids']);
assert.equal(target.pickups[0].id, 'pending-life');
assert.equal(target.asteroids[0].id, 'live-secret-rock', 'live special asteroids must survive checkpoint restore');
assert.equal(target.debrisBlocks[0].id, 'live-debris', 'live destructible debris must survive checkpoint restore');
assert.deepEqual(target.spawnedPatrols, ['route02-patrol-1']);
assert.deepEqual(target.spawnedWaves, ['w1','w2'], 'previous waves are marked completed so they cannot respawn');
assert.deepEqual(target.enemies, []);
assert.deepEqual(target.playerProjectiles, []);
assert.deepEqual(target.enemyProjectiles, []);
assert.equal(target.boss, null);
assert.equal(target.preBossGateActive, false);
assert.ok(!target.spawnedWaves.includes('boss-wave'), 'the final boss wave remains ahead and cannot be bypassed');

const corrupt = new MemoryStorage({ [SPACE_ROUTE_02_CHECKPOINT_KEY]: '{bad json' });
assert.equal(readSpaceRouteCheckpoint(corrupt), null, 'malformed JSON is ignored safely');
const unsupported = new MemoryStorage({ [SPACE_ROUTE_02_CHECKPOINT_KEY]: JSON.stringify({ ...record, schemaVersion: 99 }) });
assert.equal(readSpaceRouteCheckpoint(unsupported), null, 'unknown schema versions are rejected');
const noStorage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
assert.equal(readSpaceRouteCheckpoint(noStorage), null);
assert.equal(writeSpaceRouteCheckpoint(noStorage, state, { id:'checkpoint-wreck-graveyard', worldY:56000 }), false);
const invalid = { ...record, cameraY: 90000 };
assert.equal(validateSpaceRouteCheckpoint(invalid), false, 'checkpoints after final approach are not valid');

const routeState = createSpaceRoute02({ seed: 101 });
routeState.cameraY = 28000;
routeState.waves = routeState.waves;
routeState.spawnedWaves = routeState.waves.filter(wave => wave.worldY < 28000).map(wave => wave.id);
routeState.spawnedPatrols = routeState.patrols.filter(patrol => patrol.worldY < 28000).map(patrol => patrol.id);
routeState.enemies = [];
updateSpaceRoute02(routeState, {}, 0);
assert.equal(routeState.pendingCheckpoint?.id, 'checkpoint-deep-belt', 'the engine arms a checkpoint only after every previous wave was spawned and the encounter area is clear');
assert.deepEqual(routeState.checkpointProgress, ['checkpoint-deep-belt']);

console.log('PASS: versioned route checkpoints preserve inventory, escorts and pending loot; restore clears transient threats and cannot skip the final boss');
