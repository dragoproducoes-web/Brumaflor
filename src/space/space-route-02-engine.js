import { SPACE_ROUTE_02, ENEMY_ARCHETYPES, WEAPON_PROFILES, DROP_TABLE, createRouteWaves, createRoutePatrols, getRouteSegmentAt } from './space-route-02-data.js';
import { createSpaceEscortState, collectSpaceElemental, interceptSpaceEscortDamage, updateSpaceEscorts } from './space-route-02-escorts.js';
import { createRouteAsteroid, positionRouteAsteroidAtEntryEdge, isRouteAsteroidWithinHorizontalCull, getRouteAsteroidVisualRadius, getAsteroidImpactImpulse, applyAsteroidImpactImpulse, advanceAsteroidTrajectory, resolveAsteroidCollision } from './space-route-02-hazards.js';
import { SPACE_ROUTE_02_CHECKPOINT_MARKERS } from './space-route-02-checkpoints.js';
import { getSpaceRouteScrollSpeed } from './space-route-02-environment.js';
import { createSpaceRouteShortcutState, unlockSpaceRouteShortcut, activateSpaceRouteShortcut } from './space-route-02-shortcuts.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const finite = v => typeof v === 'number' && Number.isFinite(v);
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const center = entity => ({ x: entity.x + entity.w / 2, y: entity.y + entity.h / 2 });

export function getSpaceRoutePlayerHitbox(player) {
  if (!player || ![player.x, player.y, player.w, player.h].every(finite)) return null;
  const width = Math.max(5, player.w * 0.28);
  const height = Math.max(6, player.h * 0.28);
  return { x: player.x + (player.w - width) / 2, y: player.y + (player.h - height) / 2, w: width, h: height };
}

function rng(seed) {
  let value = (Number(seed) >>> 0) || 1;
  return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; };
}

function createEnemy(spec, wave, index, cameraY) {
  if (spec.type === 'lari-harbinger') return null;
  const archetype = ENEMY_ARCHETYPES.find(entry => entry.id === spec.type);
  if (!archetype) return null;
  const field = SPACE_ROUTE_02.playfield;
  const targetX = clamp(spec.x + spec.offsetX, field.x, field.x + field.width - archetype.size);
  const formationShape = spec.formationShape || wave.formationShape || 'free';
  const formationSlot = spec.formationSlot ?? index;
  // Every hostile begins completely above the upper edge. Preserve some
  // authored vertical staggering without allowing a later slot to spawn in-view.
  const spawnOffsetY = clamp(Number(spec.offsetY) || 0, 0, 44);
  const spawnY = field.y - archetype.size - 52 + spawnOffsetY;
  const anchorEntryTargetScreenY = clamp(
    field.y + 88 + Math.max(0, Number(spec.offsetY) || 0),
    field.y + 54,
    field.y + field.height * .42,
  );
  return {
    id:spec.id,type:archetype.id,label:archetype.label,x:targetX,
    y:cameraY+spawnY,w:archetype.size,h:archetype.size,
    spawnEdge:'top',anchorEntryTargetScreenY,anchorEntryComplete:false,
    health:archetype.hp,maxHealth:archetype.hp,speed:archetype.speed,behavior:archetype.behavior,
    firePattern:formationShape==='chain'&&index%2===0?'chain-three':archetype.fire,
    fireCooldown:(formationShape==='chain'?.72:.55)+formationSlot*.22,
    formationId:spec.formationId||wave.id,formationShape,formationSlot,formationCount:spec.formationCount??wave.enemies.length,
    formationLeader:formationSlot===0,formationRole:formationSlot===0?'leader':formationShape==='flank'?'flanker':formationShape==='pinch'?'pincer':'wing',
    formationBaseX:targetX,formationOffsetX:0,
    formationStartScreenY:spawnY,formationAge:0,formationReleased:false,
    formationPhase:(wave.worldY||0)*.0018,
    age:0,phase:index*1.7,score:archetype.score,lootChance:archetype.loot,fireTelegraph:0,
    neutralUntilProvoked:!!archetype.neutralUntilProvoked,provoked:false,destroyed:false,waveId:wave.id,hitFlash:0,
  };
}

export const LARI_COMBAT_PROFILE = Object.freeze({
  totalHealth: 4120,
  initialAttackCooldown: .88,
  phases: Object.freeze({
    arms: Object.freeze({ vulnerability: 1.30, telegraph: .56, recovery: .92, projectileSpeed: 1.12 }),
    core: Object.freeze({ vulnerability: 1.14, telegraph: .50, recovery: .84, projectileSpeed: 1.16 }),
    unstable: Object.freeze({ vulnerability: .92, telegraph: .42, recovery: .78, projectileSpeed: 1.20 }),
    head: Object.freeze({ vulnerability: 1.00, telegraph: .44, recovery: .72, projectileSpeed: 1.25 }),
  }),
});
const getLariPhaseProfile = boss => boss.phase === 1 ? LARI_COMBAT_PROFILE.phases.arms
  : boss.phase === 2 ? LARI_COMBAT_PROFILE.phases.core
    : boss.phase === 3 ? LARI_COMBAT_PROFILE.phases.unstable
      : LARI_COMBAT_PROFILE.phases.head;

function syncBossParts(boss, time = 0) {
  if (!boss) return;

  // Collision follows the visible artwork, not the old rectangular placeholder parts.
  // The core ring is centered on the boss pivot and has a 49px outer radius.
  boss.core.x = boss.x + (boss.w - 98) / 2;
  boss.core.y = boss.y + 57;
  boss.core.w = 98;
  boss.core.h = 98;

  // Arms are mirrored polygons around pivots ±142px. Keep collision in the same
  // position as the renderer's 4px vertical sway so shots never hit empty space.
  for (const side of ['left', 'right']) {
    const arm = boss.arms[side];
    arm.hitbox.x = boss.x + (side === 'left' ? -102 : 182);
    arm.hitbox.y = boss.y + 13 + Math.sin(time * 0.8 + (side === 'left' ? 0 : 1.2)) * 4;
    arm.hitbox.w = 88;
    arm.hitbox.h = 94;
  }

  // The head collision box includes the full crown and lower face. Its render
  // pivot stays independent of this asymmetrical box (see LARI_HEAD_ART_PROFILE).
  boss.head.hitbox.x = boss.x + 86;
  boss.head.hitbox.y = boss.y - 39;
  boss.head.hitbox.w = 108;
  boss.head.hitbox.h = 167;
}

function createBoss(cameraY, time = 0) {
  const width = 280, height = 210;
  const field = SPACE_ROUTE_02.playfield;
  const approachStartY = cameraY + field.y - height - 64;
  const approachTargetY = cameraY + field.y + 108;
  const boss = {
    id: 'lari-harbinger', type: 'lari-harbinger', label: 'FRAGMENTO DE LARI',
    x: field.x + (field.width - width) / 2,
    y: approachStartY, w: width, h: height,
    approachElapsed: 0, approachDuration: 2.8, approachStartY, approachTargetY,
    // Four-step encounter: arms, exposed body, unstable core and final humanoid head.
    health: LARI_COMBAT_PROFILE.totalHealth, maxHealth: LARI_COMBAT_PROFILE.totalHealth, phase: 1, phaseLabel: 'BRAÇOS DE LARI',
    arms: {
      left: { id: 'left-arm', label: 'BRAÇO ESQUERDO', health: 520, maxHealth: 520, destroyed: false, hitbox: { x: 0, y: 0, w: 86, h: 92 } },
      right: { id: 'right-arm', label: 'BRAÇO DIREITO', health: 520, maxHealth: 520, destroyed: false, hitbox: { x: 0, y: 0, w: 86, h: 92 } },
    },
    coreHealth: 1440, coreMaxHealth: 1440,
    head: {id:'lari-humanoid-head',label:'ROSTO DE LARI',health:1640,maxHealth:1640,hitFlash:0,hitbox:{x:0,y:0,w:112,h:122}},
    age: 0, attackCooldown: LARI_COMBAT_PROFILE.initialAttackCooldown, vulnerability: 0,
    pendingAttack: null, telegraphTimer: 0, attackIndex: 0,
    state: 'APPROACH',
    core: { id: 'singularity-core', label: 'NÚCLEO DE LARI', x: 0, y: 0, w: 88, h: 88 },
    defeated: false, rewardGranted: false, hitFlash: 0,
  };
  syncBossParts(boss, time);
  return boss;
}

export function createSpaceRoute02({ seed = 1, profile = null, difficulty = 'normal', testMode = false, infiniteHealth = false, resetSpecialAmmo = false } = {}) {
  const selectedDifficulty = ['easy','normal','hard'].includes(difficulty) ? difficulty : 'normal';
  const random = rng(seed);
  const waves = createRouteWaves(seed, selectedDifficulty);
  const patrols = createRoutePatrols(seed, selectedDifficulty);
  const validWeapons = new Set(WEAPON_PROFILES.map(weapon => weapon.id));
  const unlockedWeapons = [...new Set(['vector-cannon', ...(Array.isArray(profile?.unlockedWeapons) ? profile.unlockedWeapons.filter(id => validWeapons.has(id)) : [])])];
  const defaultAmmo = { 'wide-array': 0, 'phase-lance': 0, 'guided-missile': 0, 'relay-chain': 0 };
  const defaultWeaponLevels = Object.fromEntries(WEAPON_PROFILES.map(weapon => [weapon.id, unlockedWeapons.includes(weapon.id) ? 1 : 0]));
  if (!resetSpecialAmmo && profile?.weaponAmmo && typeof profile.weaponAmmo === 'object') for (const id of Object.keys(defaultAmmo)) {
    const value = profile.weaponAmmo[id];
    defaultAmmo[id] = Number.isSafeInteger(value) ? clamp(value, 0, 999) : 0;
  }
  const state = {
    id: SPACE_ROUTE_02.id, status: 'running', seed: Number(seed) >>> 0, difficulty: selectedDifficulty, testMode: !!testMode,
    elapsed: 0, cameraY: 0, routeLength: SPACE_ROUTE_02.length, scrollSpeed: SPACE_ROUTE_02.scrollSpeed, postBossRecovery: 0,
    journeyTotals: {score:Math.max(0,Number(profile?.journeyTotals?.score)||0),kills:Math.max(0,Number(profile?.journeyTotals?.kills)||0),distance:Math.max(0,Number(profile?.journeyTotals?.distance)||0),seconds:Math.max(0,Number(profile?.journeyTotals?.seconds)||0),phasesCompleted:Math.max(0,Number(profile?.journeyTotals?.phasesCompleted)||0)},
    segment: getRouteSegmentAt(0), lastSegmentId: 'earth-orbit', segmentEnteredAt: 0, waves, spawnedWaves: [], patrols, spawnedPatrols: [], enemies: [], playerProjectiles: [], enemyProjectiles: [], pickups: [], particles: [], specialEffects: [],
    boss: null, bossApproachActive: false, bossEncounterState: 'APPROACH', bossIntroStarted: false, preBossGateActive: false, preBossGateWaveId: null, asteroids: [], spawnedAsteroids: [], debrisBlocks: [], spawnedDebrisBlocks: [], score: 0, kills: 0, combo: 0, comboTimer: 0, relayNodesDestroyedByWave: {},
    escorts: createSpaceEscortState(), elementalsSpawned: [],
    checkpointProgress: [], pendingCheckpoint: null, lastCheckpointId: null,
    routeShortcut: createSpaceRouteShortcutState(),
    player: {
      x: SPACE_ROUTE_02.player.x, y: SPACE_ROUTE_02.player.screenY, screenY: SPACE_ROUTE_02.player.screenY,
      w: SPACE_ROUTE_02.player.width, h: SPACE_ROUTE_02.player.height,
      vx: 0, vy: 0, speed: SPACE_ROUTE_02.player.speed, acceleration: SPACE_ROUTE_02.player.acceleration,
      health: SPACE_ROUTE_02.player.health, maxHealth: SPACE_ROUTE_02.player.health, infiniteHealth: !!(testMode && infiniteHealth),
      armor: SPACE_ROUTE_02.player.armor, maxArmor: SPACE_ROUTE_02.player.armor,
      lives: Number.isSafeInteger(profile?.lives)?clamp(profile.lives,1,99):SPACE_ROUTE_02.player.lives, continues: Number.isSafeInteger(profile?.continues)?clamp(profile.continues,0,99):0, bombs: SPACE_ROUTE_02.player.bombs,
      weapon: unlockedWeapons.includes(profile?.weapon) ? profile.weapon : 'vector-cannon', unlockedWeapons, ammo: defaultAmmo, weaponLevels: defaultWeaponLevels,
      vectorEnergy: 18, vectorMax: 100, vectorActive: 0, vectorShieldTimer: 0, vectorTargets: [], vectorTargetCursor: 0, vectorTick: 0, vectorTickInterval: 0.085,
      vectorSequence: null, vectorLeg: null, vectorTrail: [], dashCooldown: 0, dashTimer: 0, dashVectorX: 0, dashVectorY: -1, fireCooldown: 0, invulnerable: 0, hitFlash: 0, grazeCooldown: 0,
    },
    secrets: SPACE_ROUTE_02.secrets.map(secret => { const alreadyCleared = Array.isArray(profile?.secrets) && profile.secrets.includes(secret.id); return { ...secret, discovered: alreadyCleared, completed: alreadyCleared }; }),
    claimedLoot: [], relayFragments: 0, debrisBlocksDestroyedByCluster: {}, collected: { cores: 0, lives: 0, armor: 0, bombs: 0, weapons: [] },
    cameraEvents: [], weaponCachesSpawned: [], effects: { reducedFlashes: false, particles: true },
    randomState: random(), lastResult: null,
  };
  if (state.testMode) {
    const finalFormation = state.waves.at(-2);
    state.cameraY = Math.max(0, finalFormation.worldY - 1);
    state.spawnedWaves = state.waves.filter(wave => wave.worldY < finalFormation.worldY).map(wave => wave.id);
    state.segment = getRouteSegmentAt(state.cameraY);
    state.lastSegmentId = state.segment.id;
    state.segmentEnteredAt = 0;
    state.bossEncounterState = 'APPROACH';
  }
  return state;
}

export function setSpaceRouteTestInfiniteHealth(state, enabled) {
  if (!state?.testMode || !state.player) return false;
  state.player.infiniteHealth = !!enabled;
  state.cameraEvents.push({ type: 'test-infinite-health', enabled: state.player.infiniteHealth, at: state.elapsed });
  return true;
}

function spawnDrop(state, enemy) {
  const random = rng((state.seed ^ enemy.id.length * 131 ^ Math.floor(enemy.x * 7) ^ Math.floor(enemy.y * 3)) >>> 0);
  if (random() > enemy.lootChance) return;
  const total = DROP_TABLE.reduce((sum, entry) => sum + entry.weight, 0);
  let pick = random() * total;
  const entry = DROP_TABLE.find(item => (pick -= item.weight) <= 0) ?? DROP_TABLE[0];
  const field = SPACE_ROUTE_02.playfield;
  const dropX = clamp(enemy.x + enemy.w / 2 - 12, field.x, field.x + field.width - 24);
  state.pickups.push({ id: `drop-${enemy.id}`, kind: entry.kind, amount: entry.amount, weapon: entry.kind === 'weapon' ? (random() > 0.6 ? 'phase-lance' : 'wide-array') : null, x: dropX, y: enemy.y + enemy.h / 2 - 12, w: 24, h: 24, age: 0, collected: false });
}

export function spawnSpaceRouteDrop(state, enemy) { if (!state || !enemy) return false; const before = state.pickups.length; spawnDrop(state, enemy); return state.pickups.length > before; }

const ASTEROID_BELT_WINDOWS = [[14000, 28000], [33000, 38500], [48500, 55500], [62000, 68500], [70500, 79000], [84500, 93000]];
const ASTEROID_BELT_START = ASTEROID_BELT_WINDOWS[0][0];
const ASTEROID_BELT_END = ASTEROID_BELT_WINDOWS.at(-1)[1];
const ASTEROID_WORLD_STEP = 420;

function spawnRouteAsteroids(state) {
  if (state.boss) return;
  if (state.cameraY < ASTEROID_BELT_START - 420 || state.cameraY > ASTEROID_BELT_END + 140) return;
  const first = Math.max(0, Math.floor((state.cameraY - ASTEROID_BELT_START - 180) / ASTEROID_WORLD_STEP));
  const last = Math.min(190, Math.ceil((state.cameraY + 600 - ASTEROID_BELT_START) / ASTEROID_WORLD_STEP));
  const maxActive = 24;
  const lanes = [260, 480, 700], shapes = ['gate','arc','diagonal','spiral','pinch'];
  for (let index = first; index <= last; index++) {
    const safeLane = lanes[index % lanes.length];
    const formationId = `asteroid-passage-${index}`;
    const formationShape = shapes[index % shapes.length];
    const baseY = ASTEROID_BELT_START + 220 + index * ASTEROID_WORLD_STEP;
    const candidates = [
      { id:index, worldY:baseY, entryMode:['left','right','top','bottom'][(index+0)%4], slot:0 },
      { id:index+1000, worldY:baseY+210, entryMode:['left','right','top','bottom'][(index+1)%4], slot:1 },
      { id:index+2000, worldY:baseY-100, entryMode:['left','right','top','bottom'][(index+2)%4], slot:2 },
      { id:index+3000, worldY:baseY+110, entryMode:['left','right','top','bottom'][(index+3)%4], slot:3 },
      { id:index+4000, worldY:baseY+340, entryMode:['left','right','top','bottom'][(index+4)%4], slot:4 },
    ];
    for (const candidate of candidates) {
      if (state.spawnedAsteroids.includes(candidate.id)) continue;
      const { worldY } = candidate;
      if (worldY - state.cameraY < -140 || worldY - state.cameraY > 680) continue;
      if (!ASTEROID_BELT_WINDOWS.some(([start,end]) => worldY >= start && worldY <= end)) { state.spawnedAsteroids.push(candidate.id); continue; }
      if (state.asteroids.length >= maxActive) break;
      const asteroid = createRouteAsteroid(state.seed, candidate.id, worldY, {
        entryMode:candidate.entryMode,cameraY:state.cameraY,scrollSpeed:state.scrollSpeed,straightTrajectory:true,
        safeLane,formationId,formationShape,slot:candidate.slot,
      });
      const visualRadius = getRouteAsteroidVisualRadius(asteroid);
      if (candidate.entryMode === 'top') asteroid.y = state.cameraY + SPACE_ROUTE_02.playfield.y - visualRadius - 48;
      if (candidate.entryMode === 'bottom') asteroid.y = state.cameraY + SPACE_ROUTE_02.playfield.y + SPACE_ROUTE_02.playfield.height + visualRadius + 48;
      asteroid.entryStart = { x: asteroid.x, y: asteroid.y };
      if (candidate.id === 85) {
        const scale = 46 / asteroid.radius;
        Object.assign(asteroid,{radius:46,w:92,h:92,massClass:'colossal',health:96,maxHealth:96,loot:true,lootKind:'space-elemental',lootAmount:1,weapon:'phase-lance',secret:true,depthScale:1.55});
        asteroid.vertices=asteroid.vertices.map(([x,y])=>[x*scale,y*scale]);
        asteroid.facets=asteroid.facets.map(facet=>facet.map(([x,y])=>[x*scale,y*scale]));
        asteroid.craters=asteroid.craters.map(crater=>({...crater,x:crater.x*scale,y:crater.y*scale,r:crater.r*scale}));
        positionRouteAsteroidAtEntryEdge(asteroid, SPACE_ROUTE_02.playfield.width, SPACE_ROUTE_02.playfield.x);
      }
      state.asteroids.push(asteroid);
      state.spawnedAsteroids.push(candidate.id);
      state.asteroidSpawnedCount=(state.asteroidSpawnedCount||0)+1;
      state.cameraEvents.push({type:'asteroid-passage-spawned',formationId,shape:formationShape,entryMode:asteroid.entryMode,asteroidId:asteroid.id,safeLane,at:state.elapsed});
    }
  }
}

const DEBRIS_BLOCK_START = 31000;
const DEBRIS_BLOCK_END = 79000;
const DEBRIS_BLOCK_STEP = 1900;
function spawnRouteDebrisBlocks(state) {
  if (state.cameraY < DEBRIS_BLOCK_START - 520 || state.cameraY > DEBRIS_BLOCK_END + 120) return;
  const first = Math.max(0, Math.floor((state.cameraY - DEBRIS_BLOCK_START - 180) / DEBRIS_BLOCK_STEP));
  const last = Math.min(26, Math.ceil((state.cameraY + 600 - DEBRIS_BLOCK_START) / DEBRIS_BLOCK_STEP));
  for (let index = first; index <= last; index++) {
    if (state.spawnedDebrisBlocks.includes(index)) continue;
    const random = rng((state.seed ^ Math.imul(index + 41, 0x27d4eb2d)) >>> 0);
    const worldY = DEBRIS_BLOCK_START + 260 + index * DEBRIS_BLOCK_STEP;
    const width = 42 + random() * 12;
    const centerX = 480 + (random() - .5) * 100;
    const clusterId = `supply-cluster-${index}`;
    for (let slot = 0; slot < 3; slot++) {
      const x = clamp(centerX + (slot - 1) * (width + 10), 24, SPACE_ROUTE_02.playfield.width - width - 24);
      state.debrisBlocks.push({ id: `route02-debris-block-${index}-${slot}`, clusterId, x, y: worldY + Math.abs(slot - 1) * 10, w: width, h: width * .82,
        health: 38, maxHealth: 38, age: 0, contactResolved: false, destroyed: false,
        lootKind: ['score','armor','bomb','life','vector-cell'][Math.floor(random() * 5)], lootAmount: 1 });
    }
    state.spawnedDebrisBlocks.push(index);
  }
}
function destroyDebrisBlock(state, block) {
  if (!block || block.destroyed) return false;
  block.destroyed = true; state.score += 120;
  const clusterId = block.clusterId || block.id;
  state.debrisBlocksDestroyedByCluster[clusterId] = (state.debrisBlocksDestroyedByCluster[clusterId] || 0) + 1;
  if (state.debrisBlocksDestroyedByCluster[clusterId] >= 3) resolveSecretObjective(state, 'destroy-three-debris-blocks');
  state.particles.push({ type: 'explosion', x: block.x + block.w / 2, y: block.y + block.h / 2, life: .34, maxLife: .34, size: block.w, color: '#8ad9d5', seed: block.id.length * 17 });
  state.pickups.push({ id: `block-loot-${block.id}`, kind: block.lootKind, amount: block.lootAmount, x: block.x + block.w / 2 - 12, y: block.y + block.h / 2 - 12, w: 24, h: 24, age: 0, collected: false });
  state.cameraEvents.push({ type: 'debris-block-destroyed', blockId: block.id, loot: block.lootKind, at: state.elapsed });
  return true;
}
function updateDebrisBlocks(state, dt) {
  spawnRouteDebrisBlocks(state);
  const playerRect = getSpaceRoutePlayerHitbox(state.player);
  for (const block of state.debrisBlocks) {
    if (block.destroyed) continue;
    block.age += dt;
    block.y += state.scrollSpeed * dt;
    const rect = { x: block.x, y: block.y, w: block.w, h: block.h };
    if (!block.contactResolved && overlap(rect, playerRect)) {
      block.contactResolved = true;
      damageSpaceRoutePlayer(state, 1, 'debris-block-impact');
    }
  }
  state.debrisBlocks = state.debrisBlocks.filter(block => !block.destroyed && block.y < state.cameraY + 760);
}

function updateAsteroids(state, dt) {
  if (state.boss?.defeated) {
    state.asteroids = [];
    return;
  }
  if (state.boss) {
    state.asteroids = state.asteroids.filter(asteroid => asteroid && !asteroid.destroyed).slice(0, 4);
  } else {
    spawnRouteAsteroids(state);
  }
  const active = state.asteroids.filter(asteroid => !asteroid.destroyed);
  for (const asteroid of active) advanceAsteroidTrajectory(asteroid, dt, state.scrollSpeed);
  for (let i = 0; i < active.length; i++) for (let j = i + 1; j < active.length; j++) {
    const a = active[i], b = active[j];
    if (resolveAsteroidCollision(a, b, .86)) state.cameraEvents.push({type:'asteroid-billiard-impact',asteroidA:a.id,asteroidB:b.id,at:state.elapsed});
  }
  const playerRect = getSpaceRoutePlayerHitbox(state.player);
  for (const asteroid of active) {
    const rect = {x:asteroid.x-asteroid.radius,y:asteroid.y-asteroid.radius,w:asteroid.radius*2,h:asteroid.radius*2};
    if (!asteroid.contactResolved && asteroid.hazard && overlap(rect,playerRect)) {
      asteroid.contactResolved = true;
      const impulse = getAsteroidImpactImpulse(asteroid,playerRect,{x:state.player.vx||0,y:state.player.vy||0});
      applyAsteroidImpactImpulse(state.player,impulse,SPACE_ROUTE_02.playfield);
      const mass=Math.max(1,asteroid.mass||Math.PI*asteroid.radius*asteroid.radius);
      asteroid.vx-=impulse.x*.42/Math.sqrt(mass); asteroid.vy-=impulse.y*.42/Math.sqrt(mass);
      asteroid.flightMode='inertial'; asteroid.entryStart=asteroid.entryControl=asteroid.entryEnd=null;
      damageSpaceRoutePlayer(state,1,'asteroid-impact');
      state.cameraEvents.push({type:'asteroid-impact',asteroidId:asteroid.id,massClass:asteroid.massClass,impulseX:impulse.x,impulseY:impulse.y,at:state.elapsed});
    }
  }
  const field = SPACE_ROUTE_02.playfield;
  state.asteroids = state.asteroids.filter(asteroid =>
    !asteroid.destroyed &&
    isRouteAsteroidWithinHorizontalCull(asteroid, field.width, field.x) &&
    asteroid.y > state.cameraY - 220 &&
    asteroid.y < state.cameraY + 760
  );
}

function destroyAsteroid(state, asteroid) {
  if (!asteroid || asteroid.destroyed) return false;
  asteroid.destroyed = true;
  state.score += 90;
  state.particles.push({ type: 'explosion', x: asteroid.x, y: asteroid.y, life: 0.32, maxLife: 0.32, size: asteroid.radius * 2.2, color: asteroid.loot ? '#7be6e9' : '#aa9b8e', seed: asteroid.id.length * 13 });
  if (asteroid.loot && !asteroid.lootClaimed) {
    asteroid.lootClaimed = true;
    state.pickups.push({
      id: `asteroid-loot-${asteroid.id}`, kind: asteroid.lootKind, amount: asteroid.lootAmount, weapon: asteroid.weapon,
      x: asteroid.x - 12, y: asteroid.y - 12, w: 24, h: 24, age: 0, collected: false,
    });
  }
  if (asteroid.secret && !asteroid.secretResolved) {
    asteroid.secretResolved = true;
    resolveSecretObjective(state, 'destroy-hidden-asteroid');
    const shortcut = unlockSpaceRouteShortcut(state.routeShortcut, asteroid.id);
    if (shortcut.changed) state.cameraEvents.push({ type: 'shortcut-unlocked', sourceId: shortcut.sourceId, at: state.elapsed });
  }
  state.cameraEvents.push({ type: 'asteroid-destroyed', asteroidId: asteroid.id, hasLoot: !!asteroid.loot, secret: !!asteroid.secret, massClass: asteroid.massClass, at: state.elapsed });
  return true;
}

function updateSpaceRouteCheckpointState(state) {
  if (!state || state.testMode || state.status !== 'running' || state.pendingCheckpoint) return false;
  for (const marker of SPACE_ROUTE_02_CHECKPOINT_MARKERS) {
    if (state.cameraY < marker.worldY || state.checkpointProgress.includes(marker.id)) continue;
    const precedingWaves = state.waves.filter(wave => wave.worldY < marker.worldY);
    const precedingWavesSpawned = precedingWaves.every(wave => state.spawnedWaves.includes(wave.id));
    const precedingPatrolsSpawned = (state.patrols || []).filter(patrol => patrol.worldY < marker.worldY).every(patrol => state.spawnedPatrols.includes(patrol.id));
    if (!precedingWavesSpawned || !precedingPatrolsSpawned) continue;
    const enemiesRemain = state.enemies.some(enemy => enemy && enemy.health > 0);
    const bossActive = !!state.boss && !state.boss.defeated;
    if (enemiesRemain || bossActive || state.preBossGateActive) continue;
    state.checkpointProgress.push(marker.id);
    state.pendingCheckpoint = { id: marker.id, worldY: marker.worldY };
    state.cameraEvents.push({ type: 'checkpoint-ready', checkpointId: marker.id, at: state.elapsed });
    return true;
  }
  return false;
}

function addEnemyShot(state, enemy, pattern) {
  const from = center(enemy);
  const target = center(state.player);
  const leadTime = pattern === 'black-lance' ? .22 : .34;
  target.x += clamp(state.player.vx || 0, -390, 390) * leadTime;
  target.y += clamp(state.player.vy || 0, -320, 320) * leadTime * .22;
  const baseAngle = Math.atan2(target.y - from.y, target.x - from.x);
  const defaultSpeed = pattern === 'black-lance' ? 380 : pattern === 'mine-trail' ? 145 : 235;
  const color = pattern === 'black-lance' ? '#ff79d7' : pattern === 'hex-weave' ? '#b58cff' : '#ff9a79';
  const emit = (angle, options = {}) => {
    const speed = options.speed ?? defaultSpeed;
    const size = options.size ?? (pattern === 'black-lance' ? 14 : 9);
    state.enemyProjectiles.push({
      x: from.x - size / 2 + (options.offsetX ?? 0), y: from.y + (options.offsetY ?? 0),
      w: size, h: options.height ?? (pattern === 'black-lance' ? 26 : 13),
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      damage: 1, life: options.life ?? 4.2, pattern,
      color: options.color ?? color,
      curveAmplitude: options.curveAmplitude ?? 0,
      curveFrequency: options.curveFrequency ?? 0,
      curvePhase: options.curvePhase ?? 0,
      age: 0,
    });
  };
  const fan = (count, spread, speed = defaultSpeed) => {
    for (let i = 0; i < count; i++) {
      const ratio = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      emit(baseAngle + ratio * spread, { speed });
    }
  };

  switch (pattern) {
    case 'single-aimed': emit(baseAngle); break;
    case 'chain-three':
      emit(baseAngle - 0.22, { speed: defaultSpeed * .94, size: 8, curveAmplitude: 18, curveFrequency: 2.4, curvePhase: -.8 });
      emit(baseAngle, { speed: defaultSpeed * 1.04, size: 10, curveAmplitude: 12, curveFrequency: 2.4, curvePhase: 0 });
      emit(baseAngle + 0.22, { speed: defaultSpeed * .94, size: 8, curveAmplitude: 18, curveFrequency: 2.4, curvePhase: .8 });
      break;
    case 'double-aimed':
      emit(baseAngle, { offsetX: -9, size: 8 }); emit(baseAngle, { offsetX: 9, size: 8 }); break;
    case 'fan-three': fan(3, 0.28); break;
    case 'wing-fan': fan(5, 0.52, 245); break;
    case 'radial-six':
      for (let i = 0; i < 6; i++) emit(i * Math.PI / 3, { speed: 205 }); break;
    case 'pulse-ring':
      for (let i = 0; i < 12; i++) emit(i * Math.PI / 6, { speed: 155, size: 11, height: 15 }); break;
    case 'fragment-burst':
      for (let i = 0; i < 8; i++) emit(baseAngle + i * Math.PI / 4, { speed: 195 + (i % 2) * 35, size: 7 }); break;
    case 'mine-trail':
      for (let i = -1; i <= 1; i++) emit(baseAngle + i * 0.34, { speed: 125, size: 15, height: 15, life: 5.2, color: '#d8a66e' }); break;
    case 'thorn-pair':
      emit(baseAngle - 0.14, { speed: 315, size: 7, height: 19, color: '#a4e58a' });
      emit(baseAngle + 0.14, { speed: 315, size: 7, height: 19, color: '#a4e58a' }); break;
    case 'sonic-arc': fan(5, 0.62, 185); break;
    case 'black-lance': emit(baseAngle, { speed: 390, size: 15, height: 34, life: 3.6 }); break;
    case 'hex-weave':
      for (let i = -4; i <= 4; i++) {
        emit(Math.PI / 2 + i * 0.045, { speed: 190 + Math.abs(i) * 12, size: 8, height: 12, curveAmplitude: 42, curveFrequency: 3.2, curvePhase: i * 0.8 });
      }
      break;
    default: emit(baseAngle); break;
  }
}
export function spawnSpaceRouteEnemyPattern(state, enemy, pattern = enemy?.firePattern) {
  if (!state || !enemy || typeof pattern !== 'string') return 0;
  const before = state.enemyProjectiles.length;
  addEnemyShot(state, enemy, pattern);
  return state.enemyProjectiles.length - before;
}

function updateEnemy(enemy,state,dt){
  enemy.age+=dt;enemy.hitFlash=Math.max(0,enemy.hitFlash-dt);
  const routeProgress=clamp(state.cameraY/Math.max(1,state.routeLength),0,1);
  const enemySpeedScale=.98+routeProgress*.25;
  const waveSpeed=state.scrollSpeed;
  const holdAtPreBossGate=state.preBossGateActive&&enemy.waveId===state.preBossGateWaveId;
  const cohesive=['vee','column','diamond','chain','pinch','flank'].includes(enemy.formationShape)&&!enemy.formationReleased;
  const formationHolding=cohesive&&enemy.formationAge<2.1;
  if(formationHolding){
    enemy.formationAge+=dt;
    const groupDrift=Math.sin(state.elapsed*.92+enemy.formationPhase)*26;
    const targetX=enemy.formationBaseX+enemy.formationOffsetX+groupDrift;
    enemy.x+=(targetX-enemy.x)*(1-Math.exp(-8.5*dt));
    // The final formation must descend into the visible combat lane even
    // while the camera is stopped at the mandatory clear gate.
    enemy.y=state.cameraY+enemy.formationStartScreenY+enemy.formationAge*112;
    if(enemy.formationAge>=2.1&&['dive','ram'].includes(enemy.behavior)){
      enemy.formationReleased=true;
      enemy.fireTelegraph=Math.max(enemy.fireTelegraph,.44);
    }
  }else{
    if(cohesive)enemy.formationReleased=true;
    const wobble=Math.sin(enemy.age*2.6+enemy.phase)*36;
    if(enemy.behavior==='formation')enemy.x+=wobble*dt;
    if(enemy.behavior==='strafe'||enemy.behavior==='sway')enemy.x+=Math.sin(enemy.age*1.8+enemy.phase)*112*dt;
    if(enemy.behavior==='dive'||enemy.behavior==='ram'){
      const leadX=center(state.player).x+clamp(state.player.vx||0,-370,370)*.3;
      enemy.x+=(leadX-center(enemy).x)*(enemy.behavior==='ram'?.31:.22)*dt;
    }
    if(enemy.behavior==='serpentine'||enemy.behavior==='swoop')enemy.x+=Math.sin(enemy.age*3.2+enemy.phase)*155*dt;
    if(enemy.behavior==='reassemble')enemy.x+=Math.sin(enemy.age*1.4)*82*dt;
    if(enemy.behavior==='sentry'||enemy.behavior==='anchor'){
      if(!holdAtPreBossGate&&!enemy.anchorEntryComplete){
        const targetY=state.cameraY+enemy.anchorEntryTargetScreenY;
        const approachSpeed=waveSpeed+220;
        if(enemy.y<targetY)enemy.y=Math.min(targetY,enemy.y+approachSpeed*dt);
        if(enemy.y>=targetY)enemy.anchorEntryComplete=true;
      }
    }else if(!holdAtPreBossGate)enemy.y+=(waveSpeed+enemy.speed*enemySpeedScale)*dt;
  }
  const field=SPACE_ROUTE_02.playfield;
  enemy.x=clamp(enemy.x,field.x,field.x+field.width-enemy.w);
  enemy.fireCooldown-=dt;
  const canFire=enemy.y>state.cameraY+field.y+8&&enemy.y<state.cameraY+field.y+field.height-8;
  if(!canFire)enemy.fireTelegraph=0;
  else if((!enemy.neutralUntilProvoked||enemy.provoked)&&enemy.fireCooldown<=0&&enemy.fireTelegraph<=0){
    enemy.fireTelegraph=enemy.formationShape==='chain'?.52:.44;
    state.cameraEvents.push({type:'enemy-telegraph',enemyId:enemy.id,formationId:enemy.formationId,pattern:enemy.firePattern,at:state.elapsed});
  }else if((!enemy.neutralUntilProvoked||enemy.provoked)&&enemy.fireTelegraph>0){
    enemy.fireTelegraph=Math.max(0,enemy.fireTelegraph-dt);
    if(enemy.fireTelegraph===0){
      addEnemyShot(state,enemy,enemy.firePattern);
      enemy.fireCooldown=enemy.firePattern==='radial-six'||enemy.firePattern==='pulse-ring'?1.58:enemy.firePattern==='chain-three'?1.18+enemy.formationSlot*.12:enemy.firePattern==='single-aimed'?.96:1.22;
    }
  }
}


export function damageSpaceRoutePlayer(state, amount = 1, source = 'unknown') {
  const player = state?.player;
  if (!player || state.status !== 'running' || player.invulnerable > 0 || !finite(amount) || amount <= 0) return { damaged: false };
  if (player.vectorShieldTimer > 0) {
    state.cameraEvents.push({ type: 'vector-shield-block', source, at: state.elapsed });
    return { damaged: true, shieldAbsorbed: true, armorLost: 0, healthLost: 0, lives: player.lives };
  }
  if (state.testMode && player.infiniteHealth) return { damaged: false, infinite: true, health: player.health, armor: player.armor, lives: player.lives };
  const escortImpact = interceptSpaceEscortDamage(state.escorts);
  if (escortImpact.absorbed) {
    player.invulnerable = 1.25; player.hitFlash = 0.12;
    state.cameraEvents.push({ type: escortImpact.integrity === 0 ? 'escort-destroyed' : 'escort-impact', escortId: escortImpact.escortId, integrity: escortImpact.integrity, at: state.elapsed });
    return { damaged: true, escortAbsorbed: true, escortId: escortImpact.escortId, integrity: escortImpact.integrity, armorLost: 0, healthLost: 0, lives: player.lives };
  }
  let remaining = Math.max(1, Math.floor(amount));
  const armorLost = Math.min(player.armor, remaining); player.armor -= armorLost; remaining -= armorLost;
  const healthLost = Math.min(player.health, remaining); player.health -= healthLost;
  player.invulnerable = 1.25; player.hitFlash = 0.24;
  state.cameraEvents.push({ type: 'impact', source, at: state.elapsed });
  if (player.health <= 0) {
    player.lives = Math.max(0, player.lives - 1);
    if (player.lives > 0) {
      player.health = player.maxHealth; player.armor = Math.max(player.armor, 1);
      player.x = 468; player.screenY = 420; player.y = state.cameraY + player.screenY;
      player.invulnerable = 2.1;
      state.enemyProjectiles = state.enemyProjectiles.filter(p => p.y < state.cameraY + 250);
    } else if (player.continues > 0) {
      player.continues -= 1; player.lives = 1; player.health = player.maxHealth; player.armor = Math.max(player.armor, 1);
      player.x = 468; player.screenY = 420; player.y = state.cameraY + player.screenY; player.invulnerable = 2.6;
      state.enemyProjectiles = state.enemyProjectiles.filter(p => p.y < state.cameraY + 250);
      state.cameraEvents.push({ type: 'continue-used', at: state.elapsed });
    } else state.status = 'defeat';
  }
  return { damaged: true, armorLost, healthLost, lives: player.lives };
}

function firePlayerWeapon(state) {
  const player = state.player;
  const profile = WEAPON_PROFILES.find(weapon => weapon.id === player.weapon) ?? WEAPON_PROFILES[0];
  const cx = player.x + player.w / 2; const y = player.y - 8;
  const level = clamp(player.weaponLevels?.[profile.id] || 1, 1, 3);
  const levelMultiplier = 1 + (level - 1) * 0.16;
  const make = (vx, damage = profile.damage * levelMultiplier) => state.playerProjectiles.push({ x: cx - 4, y, w: 8, h: profile.pattern === 'pierce' ? 38 : 18, vx, vy: profile.pattern === 'homing' ? -profile.speed * 0.8 : -profile.speed, damage, life: 2.8, pattern: profile.pattern, color: profile.color, pierce: profile.pattern === 'pierce' });
  if (profile.pattern === 'spread') [-170, -80, 0, 80, 170].forEach(vx => make(vx));
  else if (profile.pattern === 'chain') [-70, 0, 70].forEach(vx => make(vx, profile.damage * 0.7));
  else make(0);
  if (profile.ammo !== Infinity) player.ammo[player.weapon] = Math.max(0, (player.ammo[player.weapon] || 0) - (profile.pattern === 'spread' ? 1 : 1));
}

function collectSpaceDrop(state, drop) {
  if (!drop || drop.collected || state.claimedLoot.includes(drop.id)) return false;
  const player = state.player;
  switch (drop.kind) {
    case 'score': state.score += drop.amount || 250; break;
    case 'relay-fragment': state.relayFragments += drop.amount || 1; break;
    case 'core': state.collected.cores += drop.amount || 1; break;
    case 'life': { const before = player.lives; player.lives = Math.min(9, player.lives + (drop.amount || 1)); state.collected.lives += player.lives - before; break; }
    case 'continue': player.continues = Math.min(3, (player.continues || 0) + (drop.amount || 1)); state.cameraEvents.push({ type: 'continue-collected', at: state.elapsed }); break;
    case 'armor': { const before = player.armor; player.armor = Math.min(player.maxArmor, player.armor + (drop.amount || 1)); state.collected.armor += player.armor - before; break; }
    case 'bomb': { const before = player.bombs; player.bombs = Math.min(5, player.bombs + (drop.amount || 1)); state.collected.bombs += player.bombs - before; break; }
    case 'weapon': {
      const weapon = drop.weapon || 'wide-array';
      const alreadyUnlocked = player.unlockedWeapons.includes(weapon);
      if (!alreadyUnlocked) player.unlockedWeapons.push(weapon);
      player.weaponLevels ||= {};
      const previousLevel = player.weaponLevels[weapon] || 0;
      const nextLevel = Math.min(3, alreadyUnlocked ? Math.max(1, previousLevel) + 1 : 1);
      player.weaponLevels[weapon] = nextLevel;
      const upgraded = alreadyUnlocked && nextLevel > previousLevel;
      if (weapon !== 'vector-cannon') {
        const baseline = ({ 'wide-array': 120, 'phase-lance': 56, 'guided-missile': 24, 'relay-chain': 84 })[weapon] || 32;
        player.ammo[weapon] = Math.min(999, (player.ammo[weapon] || 0) + Math.max(drop.amount || 0, baseline));
      }
      player.weapon = weapon;
      if (!state.collected.weapons.includes(weapon)) state.collected.weapons.push(weapon);
      const feedback = !alreadyUnlocked ? 'weapon-unlocked' : upgraded ? 'weapon-upgraded' : 'weapon-refilled';
      state.cameraEvents.push({ type: feedback, weapon, level: player.weaponLevels[weapon], at: state.elapsed }); break;
    }
    case 'vector-cell': player.vectorEnergy = Math.min(player.vectorMax, player.vectorEnergy + (drop.amount || 18)); break;
    case 'space-elemental': {
      const elemental = collectSpaceElemental(state.escorts, drop.id, player);
      if (!elemental.collected) return false;
      if (elemental.overflow) {
        player.vectorEnergy = Math.min(player.vectorMax, player.vectorEnergy + (drop.amount || 24));
        state.cameraEvents.push({ type: 'elemental-overflow', at: state.elapsed });
      } else {
        state.cameraEvents.push({ type: 'escort-unlocked', escortId: elemental.escortId, entrySide: state.escorts.units.find(unit => unit?.id === elemental.escortId)?.entrySide || null, at: state.elapsed });
      }
      break;
    }
    default: return false;
  }
  drop.collected = true; state.claimedLoot.push(drop.id); return true;
}
export { collectSpaceDrop };

export function activateVectorShield(state) {
  const player = state?.player;
  if (!player || state.status !== 'running' || player.vectorShieldTimer > 0 || player.vectorEnergy < 50) return false;
  player.vectorEnergy = Math.max(0, player.vectorEnergy - 50);
  player.vectorShieldTimer = 2;
  state.cameraEvents.push({ type: 'vector-shield', duration: 2, cost: 50, at: state.elapsed });
  return true;
}

export function selectSpaceRouteWeapon(state, acquiredSlot) {
  const player = state?.player;
  if (!player || !Number.isInteger(acquiredSlot) || acquiredSlot < 1) return false;
  const weaponId = player.unlockedWeapons?.[acquiredSlot - 1];
  const profile = WEAPON_PROFILES.find(weapon => weapon.id === weaponId);
  if (!profile || weaponId === player.weapon) return false;
  player.weapon = weaponId;
  state.cameraEvents.push({ type: 'weapon-switched', weapon: weaponId, weaponLabel: profile.label, slot: acquiredSlot, at: state.elapsed });
  return true;
}

function canMoveShipToVectorTarget(state, position) {
  const player = state?.player;
  const field = SPACE_ROUTE_02.playfield;
  if (!player || !position || ![player.w, player.h, position.x, position.y, state.cameraY].every(finite)) return false;
  const targetLeft = position.x - player.w / 2;
  const targetTop = position.y - player.h / 2 - state.cameraY;
  return targetLeft >= field.x &&
    targetLeft <= field.x + field.width - player.w &&
    targetTop >= field.y &&
    targetTop <= field.y + field.height - player.h;
}

export function activateVectorRupture(state) {
  const player = state?.player;
  if (!player || state.status !== 'running' || player.vectorActive > 0 || player.vectorEnergy < 100) return false;
  const field = SPACE_ROUTE_02.playfield;
  const visible = state.enemies.filter(enemy => {
    if (enemy.health <= 0 || (enemy.neutralUntilProvoked && !enemy.provoked)) return false;
    const position = center(enemy);
    const intersectsViewport = enemy.x + enemy.w > field.x && enemy.x < field.x + field.width &&
      enemy.y + enemy.h > state.cameraY + field.y && enemy.y < state.cameraY + field.y + field.height;
    return intersectsViewport && canMoveShipToVectorTarget(state, position);
  }).sort((a, b) => Math.hypot(center(a).x - center(player).x, center(a).y - center(player).y) - Math.hypot(center(b).x - center(player).x, center(b).y - center(player).y));
  const targets = visible.map(enemy => enemy.id);
  const boss = state.boss;
  if (boss && !boss.defeated && boss.vulnerability > 0) {
    if (boss.phase === 1) {
      for (const side of ['left', 'right']) {
        const arm = boss.arms[side]; const box = arm?.hitbox;
        if (box && !arm.destroyed && canMoveShipToVectorTarget(state, { x: box.x + box.w / 2, y: box.y + box.h / 2 })) targets.push(`boss-${side}-arm`);
      }
    } else if (boss.phase === 4) {
      const head = boss.head?.hitbox;
      if (head && canMoveShipToVectorTarget(state, { x: head.x + head.w / 2, y: head.y + head.h / 2 })) targets.push('boss-head');
    } else {
      const core = boss.core;
      if (core && canMoveShipToVectorTarget(state, { x: core.x + core.w / 2, y: core.y + core.h / 2 })) targets.push('boss-core');
    }
  }
  if (targets.length === 0) return false;
  player.vectorEnergy = 0;
  player.vectorActive = Math.max(1.35, targets.length * 0.18 + 0.28);
  player.vectorTargets = targets;
  player.vectorTargetCursor = 0;
  player.vectorTrail = [{ x: player.x + player.w / 2, y: player.y + player.h / 2 }];
  player.vectorSequence = {
    phase: 'outbound', index: 0,
    origin: { x: player.x, screenY: player.screenY },
  };
  player.vectorLeg = null;
  player.invulnerable = Math.max(player.invulnerable, player.vectorActive + 0.25);
  state.cameraEvents.push({ type: 'vector-rupture', targets: player.vectorTargets.length, at: state.elapsed });
  return true;
}

function getVectorTargetPosition(state, targetId) {
  if(targetId==='boss-head'){const head=state.boss?.head?.hitbox;if(!head||state.boss?.phase!==4||state.boss?.vulnerability<=0||state.boss?.defeated)return null;return {x:head.x+head.w/2,y:head.y+head.h/2};}
  if (targetId === 'boss-core') {
    const core = state.boss?.core;
    if (!core || state.boss?.phase < 2 || state.boss?.vulnerability <= 0 || state.boss?.defeated) return null;
    return { x: core.x + core.w / 2, y: core.y + core.h / 2 };
  }
  if (targetId === 'boss-left-arm' || targetId === 'boss-right-arm') {
    const side = targetId === 'boss-left-arm' ? 'left' : 'right';
    const arm = state.boss?.arms?.[side];
    if (!arm || arm.destroyed || state.boss?.phase !== 1 || state.boss?.vulnerability <= 0 || state.boss?.defeated) return null;
    return { x: arm.hitbox.x + arm.hitbox.w / 2, y: arm.hitbox.y + arm.hitbox.h / 2 };
  }
  const target = state.enemies.find(enemy => enemy.id === targetId && enemy.health > 0 && (!enemy.neutralUntilProvoked || enemy.provoked));
  return target ? center(target) : null;
}

function beginVectorLeg(state, destination, targetId = null, returnLeg = false) {
  const player = state.player;
  const fromX = player.x;
  const toX = destination.x - player.w / 2;
  if (returnLeg) {
    // The return target is screen-anchored: the camera may keep scrolling while the ship flies home.
    const fromScreenY = player.screenY;
    const toScreenY = destination.screenY;
    const distance = Math.hypot(toX - fromX, toScreenY - fromScreenY);
    player.vectorLeg = {
      fromX, toX, fromScreenY, toScreenY, screenSpace: true,
      elapsed: 0, duration: clamp(distance / 3400, 0.055, 0.17),
      targetId, returnLeg,
    };
    return;
  }
  const fromY = player.y;
  const toY = destination.y - player.h / 2;
  const distance = Math.hypot(toX - fromX, toY - fromY);
  player.vectorLeg = {
    fromX, fromY, toX, toY, screenSpace: false,
    elapsed: 0, duration: clamp(distance / 3400, 0.055, 0.17),
    targetId, returnLeg,
  };
}

function applyVectorTarget(state, targetId) {
  const player = state.player;
  if(targetId==='boss-head'){const head=state.boss?.head?.hitbox;if(head&&damageBossHead(state,92)){state.particles.push({type:'vector-slash',x:head.x+head.w/2,y:head.y+head.h/2,life:.35,maxLife:.35});state.cameraEvents.push({type:'vector-hit',targetId,at:state.elapsed});}return;}
  if (targetId === 'boss-core') {
    const core = state.boss?.core;
    if (core && damageBossCore(state, 92)) {
      state.particles.push({ type: 'vector-slash', x: core.x + core.w / 2, y: core.y + core.h / 2, life: 0.35, maxLife: 0.35 });
      state.cameraEvents.push({ type: 'vector-hit', targetId, at: state.elapsed });
    }
    return;
  }
  if (targetId === 'boss-left-arm' || targetId === 'boss-right-arm') {
    const side = targetId === 'boss-left-arm' ? 'left' : 'right';
    const arm = state.boss?.arms?.[side];
    if (arm && damageBossArm(state, side, 92)) {
      state.particles.push({ type: 'vector-slash', x: arm.hitbox.x + arm.hitbox.w / 2, y: arm.hitbox.y + arm.hitbox.h / 2, life: 0.35, maxLife: 0.35 });
      state.cameraEvents.push({ type: 'vector-hit', targetId, at: state.elapsed });
    }
    return;
  }
  const target = state.enemies.find(enemy => enemy.id === targetId && enemy.health > 0);
  if (!target) return;
  // Ruptura is the stage's screen-clearing ultimate: each eligible host is eliminated on contact.
  target.health = 0;
  target.hitFlash = 0.2;
  state.particles.push({ type: 'vector-slash', x: center(target).x, y: center(target).y, life: 0.35, maxLife: 0.35 });
  state.cameraEvents.push({ type: 'vector-hit', targetId, at: state.elapsed });
  if (target.health <= 0) defeatEnemy(state, target, { awardVectorEnergy: false });
}

function updateVectorRupture(state, dt) {
  const player = state.player;
  const sequence = player.vectorSequence;
  if (!sequence) return;

  if (!player.vectorLeg) {
    if (sequence.phase === 'outbound') {
      while (sequence.index < player.vectorTargets.length) {
        const targetId = player.vectorTargets[sequence.index];
        const position = getVectorTargetPosition(state, targetId);
        if (!position) { sequence.index++; continue; }
        beginVectorLeg(state, position, targetId, false);
        break;
      }
      if (!player.vectorLeg) sequence.phase = 'return';
    }
    if (sequence.phase === 'return' && !player.vectorLeg) {
      beginVectorLeg(state, { x: sequence.origin.x + player.w / 2, screenY: sequence.origin.screenY }, null, true);
    }
  }

  const leg = player.vectorLeg;
  if (!leg) return;
  leg.elapsed += dt;
  const t = clamp(leg.elapsed / leg.duration, 0, 1);
  const eased = t * t * (3 - 2 * t);
  player.x = leg.fromX + (leg.toX - leg.fromX) * eased;
  if (leg.screenSpace) {
    player.screenY = leg.fromScreenY + (leg.toScreenY - leg.fromScreenY) * eased;
    player.y = state.cameraY + player.screenY;
  } else {
    player.y = leg.fromY + (leg.toY - leg.fromY) * eased;
    player.screenY = player.y - state.cameraY;
  }
  const field = SPACE_ROUTE_02.playfield;
  player.x = clamp(player.x, field.x, field.x + field.width - player.w);
  player.screenY = clamp(player.y - state.cameraY, field.y, field.y + field.height - player.h);
  player.y = state.cameraY + player.screenY;
  player.vectorTrail.push({ x: player.x + player.w / 2, y: player.y + player.h / 2 });
  if (player.vectorTrail.length > 18) player.vectorTrail.shift();

  if (t >= 1) {
    player.x = leg.toX;
    if (leg.screenSpace) { player.screenY = leg.toScreenY; player.y = state.cameraY + player.screenY; }
    else { player.y = leg.toY; player.screenY = player.y - state.cameraY; }
  const field = SPACE_ROUTE_02.playfield;
  player.x = clamp(player.x, field.x, field.x + field.width - player.w);
  player.screenY = clamp(player.y - state.cameraY, field.y, field.y + field.height - player.h);
  player.y = state.cameraY + player.screenY;
    if (leg.returnLeg) {
      player.x = sequence.origin.x;
      player.screenY = sequence.origin.screenY;
      player.y = state.cameraY + sequence.origin.screenY;
      player.vectorLeg = null;
      player.vectorSequence = null;
      player.vectorActive = 0;
      player.vectorTargets = [];
      player.vectorTargetCursor = 0;
      state.cameraEvents.push({ type: 'vector-return', at: state.elapsed });
      return;
    }
    if (leg.targetId) applyVectorTarget(state, leg.targetId);
    sequence.index++;
    player.vectorTargetCursor = sequence.index;
    player.vectorLeg = null;
    if (sequence.index >= player.vectorTargets.length) sequence.phase = 'return';
  }
}

function defeatEnemy(state, enemy, { awardVectorEnergy = true } = {}) {
  if (enemy.destroyed) return;
  enemy.destroyed = true; state.kills += 1; state.combo += 1; state.comboTimer = 2.8;
  const burstColor = enemy.type.startsWith('nano-') || enemy.type === 'lari-harbinger' ? '#b46ac8' : enemy.type === 'cyborg-space-whale' ? '#72d9c7' : '#f3ad78';
  state.particles.push({ type: 'explosion', x: center(enemy).x, y: center(enemy).y, life: 0.46, maxLife: 0.46, size: clamp(Math.max(enemy.w, enemy.h) * 0.82, 18, 92), color: burstColor, seed: enemy.id.length * 37 + state.kills });
  state.score += enemy.score * Math.min(3, 1 + Math.floor(state.combo / 6) * 0.25);
  if (awardVectorEnergy && state.player.vectorActive <= 0) state.player.vectorEnergy = Math.min(100, state.player.vectorEnergy + (enemy.type.startsWith('nano-') ? 7 : 3));
  spawnDrop(state, enemy);
  if (enemy.type === 'mineral-carrier') resolveSecretObjective(state, 'destroy-mineral-carrier');
  if (enemy.type === 'relay-turret') {
    const waveId = enemy.waveId || 'unassigned';
    state.relayNodesDestroyedByWave[waveId] = (state.relayNodesDestroyedByWave[waveId] || 0) + 1;
    if (state.relayNodesDestroyedByWave[waveId] >= 3) resolveSecretObjective(state, 'destroy-three-relay-nodes');
  }
  if (enemy.type === 'flock-anchor') resolveSecretObjective(state, 'destroy-flock-anchor');
  if (enemy.type === 'cargo-lock') resolveSecretObjective(state, 'destroy-cargo-lock');
}

export function resolveSecretObjective(state, trigger) {
  const secret = state?.secrets?.find(entry => entry.trigger === trigger && !entry.completed);
  if (!secret) return false;
  secret.discovered = true; secret.completed = true;
  const rewards = [secret.reward, secret.bonusReward].filter(Boolean);
  rewards.forEach((reward, index) => {
    if (reward.kind === 'relay-fragment') state.relayFragments += reward.amount;
    else if (reward.kind === 'vector-cell') state.player.vectorEnergy = Math.min(100, state.player.vectorEnergy + reward.amount);
    else collectSpaceDrop(state, { id: `secret-${secret.id}-${index}`, kind: reward.kind, weapon: reward.weapon, amount: reward.amount });
  });
  state.cameraEvents.push({ type: 'secret-revealed', secretId: secret.id, at: state.elapsed });
  return true;
}

function spawnBossIfNeeded(state) {
  if (state.boss || state.bossIntroStarted || state.bossEncounterState === 'BOSS_DEFEATED') return false;
  state.bossIntroStarted = true;
  state.bossEncounterState = 'BOSS_INTRO';
  state.bossApproachActive = true;
  state.boss = createBoss(state.cameraY, state.elapsed);
  const ship = center(state.player);
  state.asteroids = state.asteroids
    .filter(asteroid => asteroid && !asteroid.destroyed)
    .sort((a, b) => {
      const distanceA = Math.hypot(a.x + (a.w || 0) / 2 - ship.x, a.y + (a.h || 0) / 2 - ship.y);
      const distanceB = Math.hypot(b.x + (b.w || 0) / 2 - ship.x, b.y + (b.h || 0) / 2 - ship.y);
      return distanceB - distanceA;
    })
    .slice(0, 4);
  state.cameraEvents.push({ type: 'boss-intro', at: state.elapsed });
  return true;
}

function refreshBossPhase(boss) {
  if (!boss || boss.defeated) return;
  let changed = false;
  if (boss.phase === 1 && boss.arms.left.destroyed && boss.arms.right.destroyed) {
    boss.phase=2;boss.phaseLabel='NÚCLEO EXPOSTO';changed=true;
  }
  if (boss.phase === 2 && boss.coreHealth <= boss.coreMaxHealth * .42) {
    boss.phase=3;boss.phaseLabel='NÚCLEO INSTÁVEL';changed=true;
  }
  if (boss.phase === 3 && boss.coreHealth <= 0) {
    boss.phase=4;boss.phaseLabel='ROSTO ANUNNAKI';changed=true;
  }
  if (changed) {
    const profile=getLariPhaseProfile(boss);
    boss.vulnerability=Math.max(boss.vulnerability,profile.vulnerability);
    boss.attackCooldown=Math.min(boss.attackCooldown,profile.recovery);
  }
}

function triggerBossHitFlash(state, boss) {
  if (!(boss.hitFlash > 0)) boss.hitFlashStartedAt = state.elapsed;
  boss.hitFlash = 0.42;
}

export function damageBossArm(state, side, amount = 1) {
  const boss = state?.boss;
  const arm = boss?.arms?.[side];
  if (!boss || boss.defeated || boss.phase !== 1 || boss.vulnerability <= 0 || !arm || arm.destroyed || !finite(amount) || amount <= 0) return false;
  const applied = Math.min(arm.health, amount);
  arm.health = Math.max(0, arm.health - applied);
  boss.health = Math.max(0, boss.health - applied);
  triggerBossHitFlash(state, boss); arm.hitFlash = 0.42;
  if (arm.health <= 0) {
    arm.destroyed = true;
    state.cameraEvents.push({ type: 'boss-arm-destroyed', side, at: state.elapsed });
    state.particles.push({ type: 'boss-arm-burst', x: arm.hitbox.x + arm.hitbox.w / 2, y: arm.hitbox.y + arm.hitbox.h / 2, life: 0.55, maxLife: 0.55, size: 52, color: '#a8d6d0', seed: side === 'left' ? 421 : 422 });
  }
  refreshBossPhase(boss);
  return true;
}

export function damageBossCore(state, amount = 1) {
  const boss = state?.boss;
  if (!boss || boss.defeated || boss.phase < 2 || boss.vulnerability <= 0 || !boss.core || !finite(amount) || amount <= 0) return false;
  const previousPhase=boss.phase;
  // Stop the phase-two hit at the instability threshold so the third stage is always playable.
  const unstableThreshold = Math.floor(boss.coreMaxHealth * .42);
  const phaseAllowance = boss.phase === 2 ? Math.max(0, boss.coreHealth - unstableThreshold) : boss.coreHealth;
  const applied=Math.min(phaseAllowance,amount);
  if (applied <= 0) return false;
  boss.coreHealth=Math.max(0,boss.coreHealth-applied);
  boss.health=Math.max(0,boss.health-applied);
  triggerBossHitFlash(state, boss); boss.core.hitFlash = 0.42;
  refreshBossPhase(boss);
  if(previousPhase<4&&boss.phase===4){
    state.cameraEvents.push({type:'boss-head-revealed',at:state.elapsed});
    state.particles.push({type:'boss-arm-burst',x:boss.core.x+boss.core.w/2,y:boss.core.y+boss.core.h/2,life:.7,maxLife:.7,size:90,color:'#c7f7eb',seed:941});
  }
  return true;
}

export function damageBossHead(state,amount=1){
  const boss=state?.boss,head=boss?.head;
  if(!boss||boss.defeated||boss.phase!==4||boss.vulnerability<=0||!head||head.health<=0||!finite(amount)||amount<=0)return false;
  const applied=Math.min(head.health,amount);
  head.health=Math.max(0,head.health-applied);boss.health=Math.max(0,boss.health-applied);
  triggerBossHitFlash(state, boss); head.hitFlash = 0.42;
  if(head.health<=0)resolveBossVictory(state);
  return true;
}

// Compatibility shim for callers that still identify the original singularity core.
export function damageBossPart(state, partId, amount = 1) {
  if (partId === 'singularity-core') return damageBossCore(state, amount);
  if (partId === 'left-arm' || partId === 'boss-left-arm') return damageBossArm(state, 'left', amount);
  if (partId === 'right-arm' || partId === 'boss-right-arm') return damageBossArm(state, 'right', amount);
  if(partId==='lari-humanoid-head'||partId==='boss-head')return damageBossHead(state,amount);
  return false;
}

export function resolveBossVictory(state) {
  const boss = state?.boss;
  if (!boss || boss.defeated || boss.phase !== 4 || boss.head?.health > 0 || boss.rewardGranted) return false;
  state.bossApproachActive = false;
  state.asteroids = [];
  boss.defeated = true; boss.health = 0; boss.coreHealth = 0; boss.rewardGranted = true;
  boss.vulnerability = 0; boss.pendingAttack = null; boss.state = 'DEFEATED';
  state.enemyProjectiles = [];
  state.cameraEvents.push({ type: 'boss-defeated', at: state.elapsed });
  state.routeExitOpened = true;
  state.bossEncounterState = 'BOSS_DEFEATED';
  if (!state.testMode) {
    state.particles.push({ type: 'boss-victory-burst', x: boss.x + boss.w / 2, y: boss.y + boss.h / 2, life: 0.8, maxLife: 0.8, size: 92, color: '#a8d6d0', seed: 420 });
    state.score += 12000; state.relayFragments += 1; state.collected.cores += 3;
    state.pickups.push({ id: 'lari-post-boss-continue', kind: 'continue', amount: 1, x: clamp(state.player.x + state.player.w / 2 - 12, 12, 924), y: state.cameraY + 300, w: 24, h: 24, age: 0, collected: false, guaranteed: true });
  }
  return true;
}

function updateBoss(state, dt) {
  const boss = state.boss;
  if (!boss || boss.defeated) return;
  boss.hitFlash = Math.max(0, (boss.hitFlash || 0) - dt);
  if (state.bossApproachActive) {
    boss.approachElapsed = Math.min(boss.approachDuration, boss.approachElapsed + dt);
    const progress = boss.approachElapsed / Math.max(0.01, boss.approachDuration);
    const eased = progress * progress * (3 - 2 * progress);
    boss.x = SPACE_ROUTE_02.playfield.x + (SPACE_ROUTE_02.playfield.width - boss.w) / 2;
    boss.y = boss.approachStartY + (boss.approachTargetY - boss.approachStartY) * eased;
    boss.vulnerability = 0;
    boss.pendingAttack = null;
    boss.telegraphTimer = 0;
    boss.state = 'APPROACH';
    syncBossParts(boss, state.elapsed);
    if (progress >= 1) {
      state.bossApproachActive = false;
      state.bossEncounterState = 'BOSS_ACTIVE';
      boss.state = 'MANIFESTATION';
      boss.age = 0;
      boss.attackCooldown = 1.25;
      state.cameraEvents.push({ type: 'boss-approach-complete', at: state.elapsed });
    }
    return;
  }
  boss.age += dt;
  boss.y = state.cameraY + 108 + Math.sin(boss.age * 1.05) * 17;
  boss.x = SPACE_ROUTE_02.playfield.x + (SPACE_ROUTE_02.playfield.width - boss.w) / 2 + Math.sin(boss.age * 0.48) * 34;
  syncBossParts(boss, state.elapsed);
  boss.vulnerability = Math.max(0, boss.vulnerability - dt);
  refreshBossPhase(boss);
  if (boss.vulnerability > 0) boss.state = boss.phase === 1 ? 'ARMS_EXPOSED' : boss.phase === 4 ? 'HEAD_EXPOSED' : 'CORE_EXPOSED';
  else if (boss.pendingAttack) boss.state = 'ATTACK_TELEGRAPH';
  else boss.state = 'MANIFESTATION';

  if (!boss.pendingAttack && boss.vulnerability <= 0) {
    boss.attackCooldown -= dt;
    if (boss.attackCooldown <= 0) {
      const patterns = boss.phase === 1 ? ['DUAL-ARM-SWEEP', 'HEX-WEAVE', 'SERPENT-LANCE'] : boss.phase === 2 ? ['HEX-WEAVE', 'SERPENT-LANCE', 'AVIAN-SWEEP'] : boss.phase === 3 ? ['CORE-BURST', 'AVIAN-SWEEP', 'SERPENT-LANCE'] : ['ANUNNAKI-CROWN', 'VOID-GAZE', 'NEURAL-ARC'];
      boss.pendingAttack = patterns[boss.attackIndex % patterns.length];
      boss.attackIndex += 1;
      boss.telegraphTimer = getLariPhaseProfile(boss).telegraph;
      boss.attackCooldown = 999;
      boss.state = 'ATTACK_TELEGRAPH';
      state.cameraEvents.push({ type: 'boss-telegraph', pattern: boss.pendingAttack, at: state.elapsed });
    }
  }
  if (boss.pendingAttack) {
    boss.telegraphTimer -= dt;
    if (boss.telegraphTimer <= 0) {
      const c = { x: boss.x + boss.w / 2, y: boss.y + boss.h - 10 };
      const target = center(state.player);
      const leadTime = 0.28;
      target.x += clamp(state.player.vx || 0, -390, 390) * leadTime;
      target.y += clamp(state.player.vy || 0, -320, 320) * leadTime * 0.22;
      const aimedAngle = Math.atan2(target.y - c.y, target.x - c.x);
      const attackProjectileStart = state.enemyProjectiles.length;
      if (boss.pendingAttack === 'DUAL-ARM-SWEEP') {
        for (const side of ['left', 'right']) {
          const arm = boss.arms[side];
          if (arm.destroyed) continue;
          const ax = arm.hitbox.x + arm.hitbox.w / 2;
          for (let i = -1; i <= 1; i++) state.enemyProjectiles.push({ x: ax + i * 18, y: arm.hitbox.y + arm.hitbox.h, w: 12, h: 18, vx: i * 38, vy: 245, damage: 1, life: 3.2, color: '#8e9fb1', pattern: 'arm-sweep' });
        }
      } else if (boss.pendingAttack === 'CORE-BURST') {
        for (let i = -4; i <= 4; i++) state.enemyProjectiles.push({ x: c.x + i * 18, y: c.y, w: 12, h: 20, vx: i * 42, vy: 275, damage: 1, life: 3.1, color: '#b89bd1', pattern: 'core-burst' });
      } else if (boss.pendingAttack === 'HEX-WEAVE') {
        for (let i = -3; i <= 3; i++) state.enemyProjectiles.push({ x: c.x + i * 25, y: c.y, w: 11, h: 16, vx: i * 26, vy: 215, damage: 1, life: 3.4, color: '#84b7bd', pattern: 'hex' });
      } else if (boss.pendingAttack === 'SERPENT-LANCE') {
        for (let i = -1; i <= 1; i++) state.enemyProjectiles.push({ x: c.x + i * 38, y: c.y, w: 13, h: 24, vx: i * 45, vy: 275, damage: 1, life: 3.2, color: '#8e9fb1', pattern: 'lance' });
      } else if (boss.pendingAttack === 'ANUNNAKI-CROWN') {
        for(let i=-4;i<=4;i++)state.enemyProjectiles.push({x:boss.head.hitbox.x+boss.head.hitbox.w/2+i*8,y:boss.head.hitbox.y+boss.head.hitbox.h,w:11,h:18,vx:i*52,vy:250,damage:1,life:3.4,color:'#c7a8e8',pattern:'lari-crown'});
      } else if (boss.pendingAttack === 'VOID-GAZE') {
        for(let i=-1;i<=1;i++)state.enemyProjectiles.push({x:c.x+i*24,y:boss.head.hitbox.y+boss.head.hitbox.h*.6,w:14,h:24,vx:i*38,vy:335,damage:1,life:3.1,color:'#dba5e7',pattern:'void-gaze'});
      } else if (boss.pendingAttack === 'NEURAL-ARC') {
        for(let i=-3;i<=3;i++)state.enemyProjectiles.push({x:c.x,y:c.y,w:12,h:18,vx:i*61,vy:210+Math.abs(i)*17,damage:1,life:3.6,color:'#a8dfed',pattern:'neural-arc'});
      } else {
        for (let i = -2; i <= 2; i++) state.enemyProjectiles.push({ x: c.x, y: c.y, w: 10, h: 16, vx: i * 48, vy: 230 + Math.abs(i) * 10, damage: 1, life: 3.2, color: '#9b8fc4', pattern: 'wing' });
      }
      state.enemyProjectiles.push({x:c.x-5,y:c.y,w:10,h:18,vx:Math.cos(aimedAngle)*315,vy:Math.sin(aimedAngle)*315,damage:1,life:3.6,color:'#f0c5ee',pattern:'lari-aimed'});
      const phaseProfile=getLariPhaseProfile(boss);
      for(const projectile of state.enemyProjectiles.slice(attackProjectileStart)){projectile.vx=(projectile.vx||0)*phaseProfile.projectileSpeed;projectile.vy=(projectile.vy||0)*phaseProfile.projectileSpeed;}
      boss.pendingAttack = null;
      boss.vulnerability = phaseProfile.vulnerability;
      boss.attackCooldown = phaseProfile.recovery;
      boss.state = 'CORE_EXPOSED';
    }
  }
}

function hitBoss(state,sweptShotRect,projectileDamage=1){
  const boss=state.boss;if(!boss||boss.defeated||boss.vulnerability<=0)return false;
  if(boss.phase===1){for(const side of ['left','right']){const arm=boss.arms[side];if(arm&&!arm.destroyed&&overlap(sweptShotRect,arm.hitbox))return damageBossArm(state,side,Math.min(projectileDamage,42));}return false;}
  if(boss.phase===4&&boss.head?.hitbox&&overlap(sweptShotRect,boss.head.hitbox))return damageBossHead(state,Math.min(projectileDamage,42));
  if(boss.phase<4&&boss.core&&overlap(sweptShotRect,boss.core))return damageBossCore(state,Math.min(projectileDamage,42));
  return false;
}

export function interceptEnemyProjectilesWithPlayerShot(state, sweptShotRect) {
  if (!state || !Array.isArray(state.enemyProjectiles) || !sweptShotRect) return 0;
  let intercepted = 0;
  for (const hostile of state.enemyProjectiles) {
    if (hostile.life <= 0) continue;
    const fromX = Number.isFinite(hostile.previousX) ? hostile.previousX : hostile.x;
    const fromY = Number.isFinite(hostile.previousY) ? hostile.previousY : hostile.y;
    const hostileSweep = {
      x: Math.min(fromX, hostile.x),
      y: Math.min(fromY, hostile.y),
      w: Math.abs(hostile.x - fromX) + hostile.w,
      h: Math.abs(hostile.y - fromY) + hostile.h,
    };
    if (!overlap(sweptShotRect, hostileSweep)) continue;
    hostile.life = 0;
    intercepted++;
  }
  if (intercepted) state.cameraEvents?.push({ type: 'projectile-intercept', count: intercepted, at: state.elapsed || 0 });
  return intercepted;
}

function updateProjectiles(state, dt, enemyDt = dt) {
  for (const projectile of state.playerProjectiles) {
    const old = { x: projectile.x, y: projectile.y };
    projectile.previousX = old.x; projectile.previousY = old.y;
    projectile.x += projectile.vx * dt; projectile.y += projectile.vy * dt; projectile.life -= dt;
    if (projectile.pattern === 'homing') {
      const target = state.enemies.filter(enemy => enemy.health > 0 && (!enemy.neutralUntilProvoked || enemy.provoked)).sort((a, b) => Math.abs(center(a).x - projectile.x) - Math.abs(center(b).x - projectile.x))[0];
      if (target) projectile.vx += clamp((center(target).x - projectile.x) * 2.4, -300, 300) * dt;
    }
    let hitSomething = false;
    for (const enemy of state.enemies) {
      if (enemy.health <= 0) continue;
      const left = Math.min(old.x, projectile.x); const top = Math.min(old.y, projectile.y);
      const rect = { x: left, y: top, w: Math.abs(projectile.x - old.x) + projectile.w, h: Math.abs(projectile.y - old.y) + projectile.h };
      if (overlap(rect, enemy)) {
        enemy.health -= projectile.damage; enemy.hitFlash = 0.12; if (enemy.neutralUntilProvoked) enemy.provoked = true;
        if (enemy.health <= 0) defeatEnemy(state, enemy);
        hitSomething = true; if (!projectile.pierce) projectile.life = 0;
        if (!projectile.pierce) break;
      }
    }
    if (!hitSomething) {
      const shotRect = { x: Math.min(old.x, projectile.x), y: Math.min(old.y, projectile.y), w: Math.abs(projectile.x - old.x) + projectile.w, h: Math.abs(projectile.y - old.y) + projectile.h };
      for (const block of state.debrisBlocks || []) {
        if (block.destroyed || !overlap(shotRect, block)) continue;
        block.health -= projectile.damage;
        if (block.health <= 0) destroyDebrisBlock(state, block);
        hitSomething = true;
        if (!projectile.pierce) { projectile.life = 0; break; }
      }
    }
    if (!hitSomething) {
      const shotRect = { x: Math.min(old.x, projectile.x), y: Math.min(old.y, projectile.y), w: Math.abs(projectile.x - old.x) + projectile.w, h: Math.abs(projectile.y - old.y) + projectile.h };
      for (const asteroid of state.asteroids || []) {
        if (asteroid.destroyed) continue;
        const rockRect = { x: asteroid.x - asteroid.radius, y: asteroid.y - asteroid.radius, w: asteroid.radius * 2, h: asteroid.radius * 2 };
        if (!overlap(shotRect, rockRect)) continue;
        asteroid.health -= projectile.damage;
        if (asteroid.health <= 0) destroyAsteroid(state, asteroid);
        hitSomething = true;
        if (!projectile.pierce) { projectile.life = 0; break; }
      }
    }
    if (!hitSomething && state.boss && !state.boss.defeated) {
      const shotRect = { x: Math.min(old.x, projectile.x), y: Math.min(old.y, projectile.y), w: Math.abs(projectile.x - old.x) + projectile.w, h: Math.abs(projectile.y - old.y) + projectile.h };
      const bossTargets = state.boss.phase === 1
        ? ['left', 'right'].map(side => state.boss.arms[side]).filter(arm => arm && !arm.destroyed).map(arm => arm.hitbox)
        : state.boss.phase === 4 ? [state.boss.head?.hitbox] : [state.boss.core];
      if (bossTargets.some(target => target && overlap(shotRect, target))) {
        hitBoss(state, shotRect, projectile.damage);
        if (!projectile.pierce) projectile.life = 0;
      }
    }
  }
  const field = SPACE_ROUTE_02.playfield;
  state.playerProjectiles = state.playerProjectiles.filter(p => p.life > 0 && p.x + p.w > field.x && p.x < field.x + field.width && p.y > state.cameraY + field.y - 1000 && p.y < state.cameraY + field.y + field.height + 160);
  state.asteroids = (state.asteroids || []).filter(asteroid => !asteroid.destroyed);
  state.debrisBlocks = (state.debrisBlocks || []).filter(block => !block.destroyed);
  for (const shot of state.enemyProjectiles) {
    shot.previousX = shot.x; shot.previousY = shot.y;
    shot.age = (shot.age || 0) + enemyDt;
    const curve = shot.curveAmplitude ? Math.sin(shot.age * shot.curveFrequency + shot.curvePhase) * shot.curveAmplitude : 0;
    shot.x += (shot.vx + curve) * enemyDt; shot.y += shot.vy * enemyDt; shot.life -= enemyDt;
  }
  for (const projectile of state.playerProjectiles) {
    if (projectile.life <= 0) continue;
    const fromX = Number.isFinite(projectile.previousX) ? projectile.previousX : projectile.x;
    const fromY = Number.isFinite(projectile.previousY) ? projectile.previousY : projectile.y;
    const swept = { x: Math.min(fromX, projectile.x), y: Math.min(fromY, projectile.y), w: Math.abs(projectile.x - fromX) + projectile.w, h: Math.abs(projectile.y - fromY) + projectile.h };
    interceptEnemyProjectilesWithPlayerShot(state, swept);
  }
  state.enemyProjectiles = state.enemyProjectiles.filter(p => p.life > 0 && p.x + p.w > field.x && p.x < field.x + field.width && p.y > state.cameraY + field.y - 100 && p.y < state.cameraY + field.y + field.height + 160);
}

function updatePickups(state, dt) {
  for (const drop of state.pickups) {
    if (drop.collected) continue;
    drop.age += dt; drop.y += (state.scrollSpeed + (drop.fallSpeed ?? 72)) * dt;
    const field = SPACE_ROUTE_02.playfield;
    drop.x = clamp(drop.x + Math.sin(drop.age * 2.2) * 22 * dt, field.x, field.x + field.width - drop.w);
    const p = state.player;
    const distance = Math.hypot((drop.x + drop.w / 2) - (p.x + p.w / 2), (drop.y + drop.h / 2) - (p.y + p.h / 2));
    if (distance < 52) collectSpaceDrop(state, drop);
  }
  state.pickups = state.pickups.filter(drop => !drop.collected && drop.y < state.cameraY + 650);
}

function updateSecrets(state) {
  const whale = state.enemies.find(enemy => enemy.type === 'cyborg-space-whale' && enemy.health > 0);
  if (whale && !whale.provoked) {
    const parasites = state.enemies.filter(enemy => ['black-dart','cyber-vine'].includes(enemy.type) && Math.abs(enemy.y - whale.y) < 220);
    if (parasites.length === 0 && state.cameraY > 66000) resolveSecretObjective(state, 'protect-cyborg-whale');
  }
  const lock = state.enemies.find(enemy => enemy.type === 'cargo-lock' && enemy.health <= 0);
  if (lock) resolveSecretObjective(state, 'destroy-cargo-lock');
}

const ROUTE_WEAPON_CACHES = [
  { id: 'route-cache-dispenser', at: 10500, weapon: 'wide-array', amount: 180 },
  { id: 'route-cache-phase-lance', at: 26250, weapon: 'phase-lance', amount: 72 },
  { id: 'route-cache-guided-missile', at: 41700, weapon: 'guided-missile', amount: 36 },
  { id: 'route-cache-relay-chain', at: 59000, weapon: 'relay-chain', amount: 90 },
  { id: 'route-cache-final-resupply', at: 76000, weapon: 'wide-array', amount: 240 },
];

const ROUTE_ELEMENTAL_CACHES = [
  { id: 'elemental-cislunar-resonance', at: 11800, x: 270 },
  { id: 'elemental-vacuum-garden', at: 60400, x: 690 },
  { id: 'elemental-singularity-echo', at: 79400, x: 478 },
];

function spawnRouteElementals(state) {
  if (state.testMode) return;
  for (const elemental of ROUTE_ELEMENTAL_CACHES) {
    if (state.elementalsSpawned.includes(elemental.id) || state.cameraY < elemental.at - 520) continue;
    state.elementalsSpawned.push(elemental.id);
    if (state.claimedLoot.includes(elemental.id) || state.cameraY > elemental.at + 560) continue;
    state.pickups.push({ id: elemental.id, kind: 'space-elemental', amount: 24, x: elemental.x, y: elemental.at, w: 28, h: 28, age: 0, collected: false });
  }
}

function spawnRouteWeaponCaches(state) {
  for (const cache of ROUTE_WEAPON_CACHES) {
    if (state.weaponCachesSpawned.includes(cache.id) || state.cameraY < cache.at - 520) continue;
    state.weaponCachesSpawned.push(cache.id);
    if (state.claimedLoot.includes(cache.id)) continue;
    state.pickups.push({ id: cache.id, kind: 'weapon', amount: cache.amount, weapon: cache.weapon,
      x: 468, y: cache.at - 260, w: 24, h: 24, age: 0, collected: false, routeCache: true });
  }
}

export function updateSpaceRoute02(state, input = {}, dt = 1 / 60) {
  if (!state || state.status !== 'running') return false;
  if (!finite(dt) || dt < 0) throw new TypeError('Space route delta time must be finite and non-negative.');
  const elapsed = Math.min(dt, 0.25);
  const player = state.player;
  state.elapsed += elapsed;
  state.specialEffects = (state.specialEffects || []).filter(effect => {
    effect.age = (effect.age || 0) + elapsed;
    const t = clamp(effect.age / Math.max(.01, effect.duration || 1.1), 0, 1);
    effect.radius = effect.maxRadius * (t * t * (3 - 2 * t));
    return effect.age < effect.duration;
  });
  state.postBossRecovery = state.boss?.defeated ? Math.min(1, (state.postBossRecovery || 0) + elapsed / 2.8) : 0;
  state.scrollSpeed = getSpaceRouteScrollSpeed(state.cameraY / Math.max(1, state.routeLength), state.postBossRecovery);
  player.vectorShieldTimer = Math.max(0, (player.vectorShieldTimer || 0) - elapsed);
  if (state.preBossGateActive) {
    const remaining = state.enemies.some(enemy => enemy.waveId === state.preBossGateWaveId && enemy.health > 0 && !enemy.destroyed);
    if (!remaining) {
      state.preBossGateActive = false;
      state.preBossGateWaveId = null;
      // Start Lari as soon as the final formation is cleared. Do not make the
      // encounter depend on a second distant wave marker after the gate opens.
      state.bossEncounterState = 'BOSS_INTRO';
      spawnBossIfNeeded(state);
    }
  }
  if (!state.preBossGateActive && !state.bossApproachActive) {
    state.cameraY = Math.min(state.routeLength, state.cameraY + state.scrollSpeed * elapsed);
  }
  activateSpaceRouteShortcut(state);
  spawnRouteWeaponCaches(state);
  spawnRouteElementals(state);
  state.segment = getRouteSegmentAt(state.cameraY);
  if (state.segment.id !== state.lastSegmentId) {
    state.lastSegmentId = state.segment.id; state.segmentEnteredAt = state.elapsed;
    state.cameraEvents.push({ type: 'segment-enter', segmentId: state.segment.id, at: state.elapsed });
  }
  let x = Number.isFinite(input.moveX)
    ? clamp(input.moveX, -1, 1)
    : (input.moveRight ? 1 : 0) - (input.moveLeft ? 1 : 0);
  let y = Number.isFinite(input.moveY)
    ? clamp(input.moveY, -1, 1)
    : (input.moveDown ? 1 : 0) - (input.moveUp ? 1 : 0);
  const directionLength = Math.hypot(x, y);
  if (directionLength > 1) { x /= directionLength; y /= directionLength; }
  const field = SPACE_ROUTE_02.playfield;
  const inRupture = !!player.vectorSequence;
  const movementSpeed = input.focus ? player.speed * 0.58 : player.speed;
  if (!inRupture) {
    player.vx += (x * player.acceleration - player.vx * (x ? 0.4 : 5.8)) * elapsed;
    player.vy += (y * player.acceleration - player.vy * (y ? 0.4 : 5.8)) * elapsed;
    player.vx = clamp(player.vx, -movementSpeed, movementSpeed); player.vy = clamp(player.vy, -movementSpeed, movementSpeed);
    player.x = clamp(player.x + player.vx * elapsed, field.x + 12, field.x + field.width - 12 - player.w);
    player.screenY = clamp(player.screenY + player.vy * elapsed, field.y, field.y + field.height - player.h);
    player.y = state.cameraY + player.screenY;
  } else {
    player.vx = 0; player.vy = 0;
  }
  player.invulnerable = Math.max(0, player.invulnerable - elapsed); player.hitFlash = Math.max(0, player.hitFlash - elapsed);
  player.dashCooldown = Math.max(0, player.dashCooldown - elapsed); player.dashTimer = Math.max(0, (player.dashTimer || 0) - elapsed); player.fireCooldown = Math.max(0, player.fireCooldown - elapsed);
  player.vectorEnergy = Math.min(player.vectorMax, player.vectorEnergy + elapsed * 6.0);
  if (!inRupture && input.boost && player.dashCooldown <= 0 && player.vectorEnergy >= 18) {
    const dashStart = { x: player.x, y: player.y, w: player.w, h: player.h };
    player.vectorEnergy -= 18; player.dashCooldown = 0.82; player.invulnerable = Math.max(player.invulnerable, 0.34);
    const cardinal = ['left', 'right', 'up', 'down'].includes(input.boostDirection) ? input.boostDirection : null;
    let dx = cardinal === 'left' ? -1 : cardinal === 'right' ? 1 : cardinal ? 0 : (x || clamp(player.vx / Math.max(1, player.speed), -1, 1));
    let dy = cardinal === 'up' ? -1 : cardinal === 'down' ? 1 : cardinal ? 0 : y;
    if (!cardinal && !dx && !dy) dy = -1;
    const magnitude = Math.hypot(dx, dy) || 1;
    dx /= magnitude; dy /= magnitude;
    player.dashVectorX = dx; player.dashVectorY = dy; player.dashTimer = 0.22;
    const dashDistance = 112;
    player.x = clamp(player.x + dx * dashDistance, field.x + 12, field.x + field.width - 12 - player.w);
    player.screenY = clamp(player.screenY + dy * dashDistance, field.y, field.y + field.height - player.h); player.y = state.cameraY + player.screenY;
    const dashEnd = { x: player.x, y: player.y, w: player.w, h: player.h };
    const sweep = {
      x: Math.min(dashStart.x, dashEnd.x) - 10,
      y: Math.min(dashStart.y, dashEnd.y) - 10,
      w: Math.max(dashStart.x + dashStart.w, dashEnd.x + dashEnd.w) - Math.min(dashStart.x, dashEnd.x) + 20,
      h: Math.max(dashStart.y + dashStart.h, dashEnd.y + dashEnd.h) - Math.min(dashStart.y, dashEnd.y) + 20,
    };
    let hits = 0;
    for (const enemy of state.enemies) {
      if (enemy.health <= 0 || (enemy.neutralUntilProvoked && !enemy.provoked) || !overlap(sweep, enemy)) continue;
      enemy.health -= 72; enemy.hitFlash = 0.2; hits++;
      if (enemy.health <= 0) defeatEnemy(state, enemy);
    }
    if (state.boss && !state.boss.defeated && state.boss.vulnerability > 0) {
      if (state.boss.phase === 1) {
        for (const side of ['left', 'right']) { const arm = state.boss.arms[side]; if (arm && !arm.destroyed && overlap(sweep, arm.hitbox) && damageBossArm(state, side, 88)) hits++; }
      } else if(state.boss.phase===4){if(overlap(sweep,state.boss.head.hitbox)&&damageBossHead(state,88))hits++;}
      else if (overlap(sweep, state.boss.core) && damageBossCore(state, 88)) hits++;
    }
    state.cameraEvents.push({ type: 'dash', hits, at: state.elapsed });
    if (hits) state.cameraEvents.push({ type: 'dash-hit', hits, at: state.elapsed });
  }
  if (!inRupture && input.specialPressed) activateVectorShield(state);
  updateVectorRupture(state, elapsed);
  const combatDt = player.vectorActive > 0 ? elapsed * 0.16 : elapsed;
  if (!player.vectorSequence && input.fire && player.fireCooldown <= 0) {
    const profile = WEAPON_PROFILES.find(weapon => weapon.id === player.weapon) ?? WEAPON_PROFILES[0];
    if (profile.ammo === Infinity || (player.ammo[player.weapon] || 0) > 0) {
      firePlayerWeapon(state); player.fireCooldown = 1 / profile.rate;
    } else {
      player.weapon = 'vector-cannon';
      const fallback = WEAPON_PROFILES[0];
      state.cameraEvents.push({ type: 'weapon-switched', weapon: fallback.id, weaponLabel: fallback.label, at: state.elapsed });
    }
  }
  if (!player.vectorSequence && Number.isInteger(input.weaponSlot) && input.weaponSlot >= 1) selectSpaceRouteWeapon(state, input.weaponSlot);
  if (!player.vectorSequence && input.switchWeapon) {
    const available = player.unlockedWeapons.map(id => WEAPON_PROFILES.find(weapon => weapon.id === id)).filter(Boolean);
    const index = Math.max(0, available.findIndex(weapon => weapon.id === player.weapon));
    const next = available[(index + 1) % available.length];
    if (next && next.id !== player.weapon) { player.weapon = next.id; state.cameraEvents.push({ type: 'weapon-switched', weapon: next.id, weaponLabel: next.label, at: state.elapsed }); }
  }
  if (!player.vectorSequence && input.bombPressed && player.bombs > 0) {
    player.bombs -= 1;
    state.enemyProjectiles = [];
    state.specialEffects ||= [];
    if (state.specialEffects.length >= 4) state.specialEffects.shift();
    state.specialEffects.push({ id: `emp-wave-${state.elapsed.toFixed(3)}`, type: 'emp-wave', x: player.x + player.w / 2, y: player.screenY + player.h / 2, screenSpace: true, age: 0, duration: 1.14, radius: 0, maxRadius: 610, seed: (state.seed ^ Math.floor(state.elapsed * 1000)) >>> 0 });
    state.enemies.forEach(enemy => { if ((!enemy.neutralUntilProvoked || enemy.provoked) && enemy.y > state.cameraY - 50 && enemy.y < state.cameraY + 560) { enemy.health -= 95; if (enemy.health <= 0) defeatEnemy(state, enemy); } });
    if (state.boss && !state.boss.defeated && state.boss.vulnerability > 0) {
      if (state.boss.phase === 1) {
        const nearest = ['left', 'right'].filter(side => !state.boss.arms[side].destroyed).sort((a, b) => Math.abs(state.boss.arms[a].hitbox.x - player.x) - Math.abs(state.boss.arms[b].hitbox.x - player.x))[0];
        if (nearest) damageBossArm(state, nearest, 75);
      } else if(state.boss.phase===4)damageBossHead(state,75);else damageBossCore(state,75);
    }
    state.cameraEvents.push({ type: 'emp-bomb', at: state.elapsed });
  }
  for (const wave of state.waves) {
    if (!state.spawnedWaves.includes(wave.id) && state.cameraY >= wave.worldY) {
      if (wave.enemies.some(enemy => enemy.type === 'lari-harbinger') && state.preBossGateActive) continue;
      state.spawnedWaves.push(wave.id);
      if (wave.id === state.waves.at(-2)?.id) {
        state.bossEncounterState = 'LAST_PRE_BOSS_WAVE';
        state.preBossGateActive = true;
        state.preBossGateWaveId = wave.id;
        state.bossEncounterState = 'CLEAR_PRE_BOSS_WAVE';
      }
      if (wave.enemies.some(enemy => enemy.type === 'lari-harbinger')) spawnBossIfNeeded(state);
      for (const [index, spec] of wave.enemies.entries()) {
        const enemy = createEnemy(spec, wave, index, state.cameraY);
        if (enemy) state.enemies.push(enemy);
      }
    }
  }
  if (!state.preBossGateActive) {
    for (const patrol of state.patrols || []) {
      if (state.spawnedPatrols.includes(patrol.id) || state.cameraY < patrol.worldY) continue;
      // A direct test jump or a long combat lock must never dump an entire backlog beside the player.
      if (state.cameraY - patrol.worldY > 760) { state.spawnedPatrols.push(patrol.id); continue; }
      // Leave a hard cap while filling quiet gaps between the larger authored waves.
      if (state.enemies.length > 16) continue;
      state.spawnedPatrols.push(patrol.id);
      for (const [index, spec] of patrol.enemies.entries()) {
        const enemy = createEnemy(spec, patrol, index, state.cameraY);
        if (enemy) state.enemies.push(enemy);
      }
      state.cameraEvents.push({ type: 'patrol-enter', patrolId: patrol.id, at: state.elapsed });
    }
  }
  updateAsteroids(state, elapsed);
  updateDebrisBlocks(state, elapsed);
  state.enemies.forEach(enemy => updateEnemy(enemy, state, combatDt));
  state.enemies = state.enemies.filter(enemy => {
    if (enemy.health <= 0) { if (!enemy.destroyed) defeatEnemy(state, enemy); return false; }
    return enemy.y < state.cameraY + 760;
  });
  updateSpaceEscorts(state.escorts, player, state.enemies, elapsed, (unit, target) => {
    const fromX = unit.x + 10, fromY = unit.y + 10;
    const dx = target.x + target.w / 2 - fromX, dy = target.y + target.h / 2 - fromY;
    const length = Math.hypot(dx, dy) || 1, speed = 620;
    state.playerProjectiles.push({
      x: fromX - 3, y: fromY - 6, w: 6, h: 12,
      vx: dx / length * speed, vy: dy / length * speed,
      damage: 5, life: 1.4, pattern: 'escort', color: '#9ceeff', pierce: false,
    });
  });
  updateProjectiles(state, elapsed, combatDt);
  player.grazeCooldown = Math.max(0, (player.grazeCooldown || 0) - elapsed);
  if (player.vectorShieldTimer > 0) {
    const shieldRect = { x: player.x + player.w / 2 - 62, y: player.y + player.h / 2 - 62, w: 124, h: 124 };
    for (const shot of state.enemyProjectiles) if (shot.life > 0 && overlap(shieldRect, shot)) {
      shot.life = 0;
      state.cameraEvents.push({ type: 'vector-shield-block', source: 'projectile', at: state.elapsed });
    }
  }
  for (const shot of state.enemyProjectiles) {
    const playerRect = getSpaceRoutePlayerHitbox(player);
    if (overlap(shot, playerRect)) {
      damageSpaceRoutePlayer(state, shot.damage || 1, shot.pattern); shot.life = 0;
      continue;
    }
    const gapX = Math.max(0, playerRect.x - (shot.x + shot.w), shot.x - (playerRect.x + playerRect.w));
    const gapY = Math.max(0, playerRect.y - (shot.y + shot.h), shot.y - (playerRect.y + playerRect.h));
    if (!shot.nearMissAwarded && player.grazeCooldown <= 0 && Math.hypot(gapX, gapY) <= 7) {
      shot.nearMissAwarded = true; player.grazeCooldown = 0.12; state.grazes = (state.grazes || 0) + 1;
      state.score += 35; player.vectorEnergy = Math.min(player.vectorMax, player.vectorEnergy + 0.55);
      state.cameraEvents.push({ type: 'near-miss', at: state.elapsed });
    }
  }
  state.enemyProjectiles = state.enemyProjectiles.filter(shot => shot.life > 0);
  const playerHitbox = getSpaceRoutePlayerHitbox(player);
  for (const enemy of state.enemies) {
    if (overlap(enemy, playerHitbox)) {
      if (enemy.type === 'cyborg-space-whale' && !enemy.provoked) continue;
      damageSpaceRoutePlayer(state, 1, enemy.type);
    }
  }
  updatePickups(state, elapsed); updateSecrets(state); updateBoss(state, combatDt);
  player.x = clamp(Number.isFinite(player.x) ? player.x : 468, field.x + 12, field.x + field.width - 12 - player.w);
  player.screenY = clamp(Number.isFinite(player.screenY) ? player.screenY : 420, field.y, field.y + field.height - player.h);
  player.y = state.cameraY + player.screenY;
  updateSpaceRouteCheckpointState(state);
  if (state.comboTimer > 0) state.comboTimer -= elapsed; else state.combo = 0;
  state.particles = state.particles.filter(p => (p.life -= elapsed) > 0);
  if (state.testMode && state.boss?.defeated) {
    state.bossEncounterState = 'VICTORY';
    state.status = 'victory';
    state.lastResult = getSpaceMissionResult(state);
    state.cameraEvents.push({ type: 'test-complete', at: state.elapsed });
    return true;
  }
  if (state.boss?.defeated && state.cameraY < state.routeLength) state.bossEncounterState = 'BLOOD_COLD_APPROACH';
  if (state.cameraY >= state.routeLength && (!state.boss || state.boss.defeated)) {
    state.bossEncounterState = 'VICTORY';
    state.status = 'victory';
    state.lastResult = getSpaceMissionResult(state);
    state.cameraEvents.push({ type: 'blood-cold-arrival', at: state.elapsed });
  }
  return true;
}

export function getSpaceMissionResult(state) {
  const rewards = [];
  const add = (type, amount) => { if (finite(amount) && amount > 0) rewards.push({ type, amount: Math.floor(amount) }); };
  if (state?.status === 'victory' && !state.testMode) {
    add('score', Math.floor(state.score || 0));
    add('relay', state.relayFragments || 0);
    add('core', state.collected?.cores || 0);
    add('life', state.collected?.lives || 0);
    add('armor', state.collected?.armor || 0);
    add('grenade', state.collected?.bombs || 0);
  }
  return {
    stageId: SPACE_ROUTE_02.id, status: state?.status === 'victory' ? 'victory' : 'defeat',
    score: Math.max(0, Math.floor(state?.score || 0)), elapsed: Math.max(0, state?.elapsed || 0),
    rewards,
    secrets: (state?.secrets || []).filter(secret => secret.completed).map(secret => secret.id),
    relayFragments: state?.relayFragments || 0,
    weapons: state?.player?.unlockedWeapons || ['vector-cannon'],
    weaponAmmo: state?.player?.ammo || {},
    returnTarget: 'blood-cold-arrival',
    lives:Math.max(0,Math.floor(state?.player?.lives??0)),
    continues:Math.max(0,Math.floor(state?.player?.continues??0)),
    journeyTotals:{
      score:Math.max(0,Math.floor((state?.journeyTotals?.score||0)+(state?.score||0))),
      kills:Math.max(0,Math.floor((state?.journeyTotals?.kills||0)+(state?.kills||0))),
      distance:Math.max(0,Number(state?.journeyTotals?.distance||0)+(state?.cameraY||0)),
      seconds:Math.max(0,Number(state?.journeyTotals?.seconds||0)+(state?.elapsed||0)),
      phasesCompleted:Math.max(0,Math.floor(state?.journeyTotals?.phasesCompleted||0)+(state?.status==='victory'?1:0)),
    },
  };
}
