import { SPACE_ROUTE_02, WEAPON_PROFILES, getRouteSegmentAt } from './space-route-02-data.js';

export const SPACE_ROUTE_02_CHECKPOINT_KEY = 'brumaflor-space-route-02-checkpoint-v1';
export const SPACE_ROUTE_02_CHECKPOINT_SCHEMA = 1;

const CHECKPOINT_MARKERS = Object.freeze({
  'checkpoint-deep-belt': 28000,
  'checkpoint-wreck-graveyard': 56000,
  'checkpoint-garden-exit': 70000,
  'checkpoint-pre-lari': 83000,
});
const VALID_WEAPONS = new Set(WEAPON_PROFILES.map(weapon => weapon.id));
const finite = value => typeof value === 'number' && Number.isFinite(value);
const integer = value => Number.isSafeInteger(value);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const uniqueStrings = (value, limit = 512) => Array.isArray(value)
  ? [...new Set(value.filter(item => typeof item === 'string' && item.length > 0 && item.length <= 180))].slice(0, limit)
  : [];

function clonePickup(drop) {
  if (!drop || typeof drop !== 'object' || typeof drop.id !== 'string' || typeof drop.kind !== 'string') return null;
  if (![drop.x, drop.y, drop.w, drop.h].every(finite) || drop.w <= 0 || drop.h <= 0) return null;
  const safe = {
    id: drop.id.slice(0, 180), kind: drop.kind.slice(0, 40),
    amount: integer(drop.amount) ? clamp(drop.amount, 0, 9999) : 1,
    x: clamp(drop.x, -200, 1160), y: clamp(drop.y, -200000, 200000),
    w: clamp(drop.w, 1, 120), h: clamp(drop.h, 1, 120),
    age: finite(drop.age) ? clamp(drop.age, 0, 600) : 0,
    collected: false,
  };
  if (typeof drop.weapon === 'string' && VALID_WEAPONS.has(drop.weapon)) safe.weapon = drop.weapon;
  return safe;
}

function cloneAsteroid(asteroid) {
  if (!asteroid || typeof asteroid !== 'object' || typeof asteroid.id !== 'string' ||
      ![asteroid.x, asteroid.y, asteroid.radius, asteroid.vx, asteroid.vy, asteroid.health, asteroid.maxHealth].every(finite)) return null;
  const massClass = ['fragment','medium','heavy','colossal'].includes(asteroid.massClass) ? asteroid.massClass : 'fragment';
  return {
    id: asteroid.id.slice(0, 180), x: clamp(asteroid.x, -200, 1160), y: clamp(asteroid.y, -200000, 200000),
    radius: clamp(asteroid.radius, 4, 100), w: clamp(finite(asteroid.w) ? asteroid.w : asteroid.radius * 2, 1, 200),
    h: clamp(finite(asteroid.h) ? asteroid.h : asteroid.radius * 2, 1, 200), massClass,
    vx: clamp(asteroid.vx, -1000, 1000), vy: clamp(asteroid.vy, -1000, 1000),
    rotation: finite(asteroid.rotation) ? asteroid.rotation : 0,
    rotationSpeed: finite(asteroid.rotationSpeed) ? clamp(asteroid.rotationSpeed, -10, 10) : 0,
    health: clamp(asteroid.health, 0, 1000), maxHealth: clamp(asteroid.maxHealth, 1, 1000),
    loot: !!asteroid.loot, hazard: asteroid.hazard !== false,
    lootKind: typeof asteroid.lootKind === 'string' ? asteroid.lootKind.slice(0, 40) : null,
    lootAmount: integer(asteroid.lootAmount) ? clamp(asteroid.lootAmount, 0, 9999) : 1,
    weapon: typeof asteroid.weapon === 'string' && VALID_WEAPONS.has(asteroid.weapon) ? asteroid.weapon : null,
    secret: !!asteroid.secret, secretResolved: !!asteroid.secretResolved,
    lootClaimed: !!asteroid.lootClaimed, contactResolved: !!asteroid.contactResolved,
    depthScale: finite(asteroid.depthScale) ? clamp(asteroid.depthScale, .2, 3) : 1,
    age: finite(asteroid.age) ? clamp(asteroid.age, 0, 600) : 0,
    destroyed: !!asteroid.destroyed,
  };
}

function cloneDebrisBlock(block) {
  if (!block || typeof block !== 'object' || typeof block.id !== 'string' ||
      ![block.x, block.y, block.w, block.h, block.health, block.maxHealth].every(finite)) return null;
  return {
    id: block.id.slice(0, 180),
    clusterId: typeof block.clusterId === 'string' ? block.clusterId.slice(0, 120) : block.id.slice(0, 180),
    x: clamp(block.x, -200, 1160), y: clamp(block.y, -200000, 200000),
    w: clamp(block.w, 1, 200), h: clamp(block.h, 1, 200),
    health: clamp(block.health, 0, 1000), maxHealth: clamp(block.maxHealth, 1, 1000),
    age: finite(block.age) ? clamp(block.age, 0, 600) : 0,
    contactResolved: !!block.contactResolved, destroyed: !!block.destroyed,
    lootKind: typeof block.lootKind === 'string' ? block.lootKind.slice(0, 40) : 'score',
    lootAmount: integer(block.lootAmount) ? clamp(block.lootAmount, 0, 9999) : 1,
  };
}

function cloneEscortState(escorts) {
  const source = Array.isArray(escorts?.units) ? escorts.units : [];
  return {
    version: 1,
    collectedSourceIds: uniqueStrings(escorts?.collectedSourceIds, 64),
    overflowCount: integer(escorts?.overflowCount) ? clamp(escorts.overflowCount, 0, 999) : 0,
    elapsed: finite(escorts?.elapsed) ? clamp(escorts.elapsed, 0, 100000) : 0,
    units: [0, 1].map(index => {
      const unit = source[index];
      if (!unit || typeof unit !== 'object') return null;
      const integrity = integer(unit.integrity) ? clamp(unit.integrity, 0, 2) : 0;
      return {
        id: index === 0 ? 'escort-1' : 'escort-2',
        sourceId: typeof unit.sourceId === 'string' ? unit.sourceId.slice(0, 180) : '',
        integrity,
        maxIntegrity: 2,
        destroyed: !!unit.destroyed || integrity <= 0,
        x: finite(unit.x) ? clamp(unit.x, -200, 1160) : 0,
        y: finite(unit.y) ? clamp(unit.y, -200, 760) : 0,
        fireCooldown: finite(unit.fireCooldown) ? clamp(unit.fireCooldown, 0, 10) : 0,
        phase: finite(unit.phase) ? clamp(unit.phase, -1000, 1000) : index * Math.PI,
      };
    }),
  };
}

function clonePlayer(player) {
  const weapons = uniqueStrings(player?.unlockedWeapons, 16).filter(id => VALID_WEAPONS.has(id));
  if (!weapons.includes('vector-cannon')) weapons.unshift('vector-cannon');
  const ammo = {};
  const levels = {};
  for (const id of VALID_WEAPONS) {
    ammo[id] = id === 'vector-cannon' ? 0 : (integer(player?.ammo?.[id]) ? clamp(player.ammo[id], 0, 999) : 0);
    levels[id] = integer(player?.weaponLevels?.[id]) ? clamp(player.weaponLevels[id], 0, 3) : (weapons.includes(id) ? 1 : 0);
  }
  const maxHealth = integer(player?.maxHealth) ? clamp(player.maxHealth, 1, 12) : SPACE_ROUTE_02.player.health;
  const maxArmor = integer(player?.maxArmor) ? clamp(player.maxArmor, 0, 12) : SPACE_ROUTE_02.player.armor;
  const weapon = VALID_WEAPONS.has(player?.weapon) && weapons.includes(player.weapon) ? player.weapon : 'vector-cannon';
  return {
    health: integer(player?.health) ? clamp(player.health, 1, maxHealth) : maxHealth,
    maxHealth,
    armor: integer(player?.armor) ? clamp(player.armor, 0, maxArmor) : 0,
    maxArmor,
    lives: integer(player?.lives) ? clamp(player.lives, 0, 9) : SPACE_ROUTE_02.player.lives,
    continues: integer(player?.continues) ? clamp(player.continues, 0, 3) : 0,
    bombs: integer(player?.bombs) ? clamp(player.bombs, 0, 5) : SPACE_ROUTE_02.player.bombs,
    weapon,
    unlockedWeapons: weapons,
    ammo,
    weaponLevels: levels,
    vectorEnergy: finite(player?.vectorEnergy) ? clamp(player.vectorEnergy, 0, 100) : 18,
    vectorMax: 100,
    x: finite(player?.x) ? clamp(player.x, 12, 948) : SPACE_ROUTE_02.player.x,
    screenY: finite(player?.screenY) ? clamp(player.screenY, 0, 502) : SPACE_ROUTE_02.player.screenY,
  };
}

export function createSpaceRouteCheckpoint(state, marker) {
  const worldY = marker?.worldY;
  if (!state || state.id !== SPACE_ROUTE_02.id || !marker || CHECKPOINT_MARKERS[marker.id] !== worldY ||
      !finite(state.cameraY) || state.cameraY < worldY || state.cameraY > 84000) return null;
  const player = clonePlayer(state.player);
  return {
    schemaVersion: SPACE_ROUTE_02_CHECKPOINT_SCHEMA,
    routeId: SPACE_ROUTE_02.id,
    checkpointId: marker.id,
    markerWorldY: worldY,
    seed: integer(state.seed) ? (state.seed >>> 0) : 1,
    cameraY: clamp(state.cameraY, worldY, 84000),
    elapsed: finite(state.elapsed) ? clamp(state.elapsed, 0, 100000) : 0,
    score: integer(state.score) ? clamp(state.score, 0, 1_000_000_000) : 0,
    kills: integer(state.kills) ? clamp(state.kills, 0, 1_000_000) : 0,
    relayFragments: integer(state.relayFragments) ? clamp(state.relayFragments, 0, 999) : 0,
    randomState: finite(state.randomState) ? state.randomState : 0,
    player,
    escorts: cloneEscortState(state.escorts),
    routeShortcut: { unlocked: !!state.routeShortcut?.unlocked, used: !!state.routeShortcut?.used, sourceId: typeof state.routeShortcut?.sourceId === 'string' ? state.routeShortcut.sourceId.slice(0, 180) : null },
    secrets: (Array.isArray(state.secrets) ? state.secrets : []).filter(secret => typeof secret?.id === 'string')
      .map(secret => ({ id: secret.id.slice(0, 180), discovered: !!secret.discovered, completed: !!secret.completed })).slice(0, 64),
    collected: {
      cores: clamp(integer(state.collected?.cores) ? state.collected.cores : 0, 0, 999),
      lives: clamp(integer(state.collected?.lives) ? state.collected.lives : 0, 0, 999),
      armor: clamp(integer(state.collected?.armor) ? state.collected.armor : 0, 0, 999),
      bombs: clamp(integer(state.collected?.bombs) ? state.collected.bombs : 0, 0, 999),
      weapons: uniqueStrings(state.collected?.weapons, 16).filter(id => VALID_WEAPONS.has(id)),
    },
    claimedLoot: uniqueStrings(state.claimedLoot),
    spawnedWaves: uniqueStrings(state.spawnedWaves, 256),
    spawnedPatrols: uniqueStrings(state.spawnedPatrols, 64),
    spawnedAsteroids: Array.isArray(state.spawnedAsteroids) ? state.spawnedAsteroids.filter(integer).filter(n => n >= 0 && n <= 512).slice(0, 512) : [],
    spawnedDebrisBlocks: Array.isArray(state.spawnedDebrisBlocks) ? state.spawnedDebrisBlocks.filter(integer).filter(n => n >= 0 && n <= 128).slice(0, 128) : [],
    weaponCachesSpawned: uniqueStrings(state.weaponCachesSpawned, 64),
    elementalsSpawned: uniqueStrings(state.elementalsSpawned, 64),
    checkpointProgress: uniqueStrings(state.checkpointProgress, 16),
    debrisBlocksDestroyedByCluster: Object.fromEntries(Object.entries(state.debrisBlocksDestroyedByCluster || {})
      .filter(([key, value]) => typeof key === 'string' && integer(value) && value >= 0 && value <= 3).slice(0, 64)),
    pickups: (Array.isArray(state.pickups) ? state.pickups : []).map(clonePickup).filter(Boolean).slice(0, 48),
    asteroids: (Array.isArray(state.asteroids) ? state.asteroids : []).map(cloneAsteroid).filter(Boolean).slice(0, 96),
    debrisBlocks: (Array.isArray(state.debrisBlocks) ? state.debrisBlocks : []).map(cloneDebrisBlock).filter(Boolean).slice(0, 96),
  };
}

export function validateSpaceRouteCheckpoint(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return false;
  const markerWorldY = CHECKPOINT_MARKERS[record.checkpointId];
  if (record.schemaVersion !== SPACE_ROUTE_02_CHECKPOINT_SCHEMA || record.routeId !== SPACE_ROUTE_02.id ||
      !finite(markerWorldY) || record.markerWorldY !== markerWorldY ||
      !integer(record.seed) || record.seed < 0 || record.seed > 0xffffffff ||
      !finite(record.cameraY) || record.cameraY < markerWorldY || record.cameraY > 84000 ||
      !finite(record.elapsed) || record.elapsed < 0 || record.elapsed > 100000 ||
      !integer(record.score) || record.score < 0 || !integer(record.kills) || record.kills < 0 ||
      !integer(record.relayFragments) || record.relayFragments < 0 || record.relayFragments > 999 ||
      !record.player || !integer(record.player.health) || !integer(record.player.maxHealth) ||
      record.player.health < 1 || record.player.health > record.player.maxHealth ||
      !Array.isArray(record.player.unlockedWeapons) || !record.player.unlockedWeapons.includes('vector-cannon') ||
      record.player.unlockedWeapons.some(id => !VALID_WEAPONS.has(id)) ||
      !VALID_WEAPONS.has(record.player.weapon) || !record.player.unlockedWeapons.includes(record.player.weapon) ||
      !record.escorts || !Array.isArray(record.escorts.units) || record.escorts.units.length !== 2 ||
      !record.routeShortcut || typeof record.routeShortcut.unlocked !== 'boolean' || typeof record.routeShortcut.used !== 'boolean' ||
      !Array.isArray(record.pickups) || record.pickups.length > 48 ||
      !Array.isArray(record.asteroids) || record.asteroids.length > 96 ||
      !Array.isArray(record.debrisBlocks) || record.debrisBlocks.length > 96 ||
      !Array.isArray(record.secrets) || !Array.isArray(record.claimedLoot) ||
      !Array.isArray(record.spawnedWaves) || !Array.isArray(record.spawnedPatrols) || !Array.isArray(record.checkpointProgress)) return false;
  return record.escorts.units.every((unit, index) => unit === null ||
    (unit && unit.id === `escort-${index + 1}` && integer(unit.integrity) && unit.integrity >= 0 && unit.integrity <= 2));
}

export function readSpaceRouteCheckpoint(storage) {
  if (!storage || typeof storage.getItem !== 'function') return null;
  try {
    const raw = storage.getItem(SPACE_ROUTE_02_CHECKPOINT_KEY);
    if (typeof raw !== 'string' || !raw) return null;
    const record = JSON.parse(raw);
    return validateSpaceRouteCheckpoint(record) ? record : null;
  } catch {
    return null;
  }
}

export function writeSpaceRouteCheckpoint(storage, state, marker) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  try {
    const record = createSpaceRouteCheckpoint(state, marker);
    if (!record || !validateSpaceRouteCheckpoint(record)) return false;
    storage.setItem(SPACE_ROUTE_02_CHECKPOINT_KEY, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

export function clearSpaceRouteCheckpoint(storage) {
  if (!storage || typeof storage.removeItem !== 'function') return false;
  try {
    storage.removeItem(SPACE_ROUTE_02_CHECKPOINT_KEY);
    return true;
  } catch {
    return false;
  }
}

export function applySpaceRouteCheckpoint(state, record) {
  if (!state || !validateSpaceRouteCheckpoint(record) || state.id !== SPACE_ROUTE_02.id) return false;
  const player = record.player;
  state.status = 'running';
  state.seed = record.seed;
  state.elapsed = record.elapsed;
  state.cameraY = record.cameraY;
  state.score = record.score;
  state.kills = record.kills;
  state.relayFragments = record.relayFragments;
  state.randomState = record.randomState;
  Object.assign(state.player, player, {
    y: record.cameraY + player.screenY,
    vx: 0, vy: 0,
    dashTimer: 0, dashCooldown: 0, dashVectorX: 0, dashVectorY: -1,
    vectorActive: 0, vectorSequence: null, vectorLeg: null, vectorTrail: [],
    fireCooldown: 0, invulnerable: 1.4, hitFlash: 0, grazeCooldown: 0,
  });
  state.escorts = JSON.parse(JSON.stringify(record.escorts));
  state.routeShortcut = { ...record.routeShortcut };
  state.secrets = state.secrets.map(secret => {
    const saved = record.secrets.find(entry => entry.id === secret.id);
    return saved ? { ...secret, discovered: saved.discovered, completed: saved.completed } : secret;
  });
  state.claimedLoot = [...record.claimedLoot];
  state.spawnedWaves = state.waves.filter(wave => wave.worldY < record.cameraY).map(wave => wave.id);
  state.spawnedPatrols = [...record.spawnedPatrols];
  state.spawnedAsteroids = [...record.spawnedAsteroids];
  state.spawnedDebrisBlocks = [...record.spawnedDebrisBlocks];
  state.weaponCachesSpawned = [...record.weaponCachesSpawned];
  state.elementalsSpawned = [...record.elementalsSpawned];
  state.checkpointProgress = [...new Set([...record.checkpointProgress, record.checkpointId])];
  state.debrisBlocksDestroyedByCluster = { ...record.debrisBlocksDestroyedByCluster };
  state.pickups = record.pickups.map(drop => ({ ...drop }));
  state.asteroids = record.asteroids.map(asteroid => ({ ...asteroid }));
  state.debrisBlocks = record.debrisBlocks.map(block => ({ ...block }));
  state.collected = JSON.parse(JSON.stringify(record.collected));
  state.enemies = [];
  state.playerProjectiles = [];
  state.enemyProjectiles = [];
  state.particles = [];
  state.boss = null;
  state.bossEncounterState = 'APPROACH';
  state.bossIntroStarted = false;
  state.preBossGateActive = false;
  state.preBossGateWaveId = null;
  state.segment = getRouteSegmentAt(state.cameraY);
  state.lastSegmentId = state.segment.id;
  state.segmentEnteredAt = state.elapsed;
  state.pendingCheckpoint = null;
  state.lastCheckpointId = record.checkpointId;
  state.cameraEvents = [{ type: 'checkpoint-restored', checkpointId: record.checkpointId, at: state.elapsed }];
  state.lastResult = null;
  return true;
}

export function getSpaceRouteCheckpointLabel(checkpointId) {
  return ({
    'checkpoint-deep-belt': 'Saída do campo de rochas profundas',
    'checkpoint-wreck-graveyard': 'Cemitério de destroços',
    'checkpoint-garden-exit': 'Fim do jardim de vácuo',
    'checkpoint-pre-lari': 'Antes da manifestação de Lari',
  })[checkpointId] || 'Checkpoint desconhecido';
}

export const SPACE_ROUTE_02_CHECKPOINT_MARKERS = Object.freeze(Object.entries(CHECKPOINT_MARKERS)
  .map(([id, worldY]) => Object.freeze({ id, worldY })));
