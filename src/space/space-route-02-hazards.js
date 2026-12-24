const PLAYFIELD_WIDTH = 960;
export const SPACE_ASTEROID_EDGE_ENTRY_BUFFER = 48;
const MAX_KNOCKBACK_X = 560;
const MAX_KNOCKBACK_Y = 440;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const finite = value => typeof value === 'number' && Number.isFinite(value);

const MASS_PROFILE = Object.freeze({
  fragment: { impulse: 132, health: 34 },
  medium: { impulse: 198, health: 52 },
  heavy: { impulse: 278, health: 72 },
  colossal: { impulse: 344, health: 96 },
});

function classifyMass(radius, massClass) {
  if (Object.hasOwn(MASS_PROFILE, massClass)) return massClass;
  if (radius >= 40) return 'colossal';
  if (radius >= 32) return 'heavy';
  if (radius >= 23) return 'medium';
  return 'fragment';
}

export function getAsteroidImpactImpulse(asteroid, playerRect, playerVelocity = { x: 0, y: 0 }) {
  if (!asteroid || !playerRect || ![asteroid.x, asteroid.y, playerRect.x, playerRect.y, playerRect.w, playerRect.h].every(finite)) {
    return { x: 0, y: 0 };
  }
  const radius = finite(asteroid.radius) ? asteroid.radius : 14;
  const massClass = classifyMass(radius, asteroid.massClass);
  const profile = MASS_PROFILE[massClass];
  const dx = playerRect.x + playerRect.w / 2 - asteroid.x;
  const dy = playerRect.y + playerRect.h / 2 - asteroid.y;
  const relativeX = (finite(playerVelocity.x) ? playerVelocity.x : 0) - (finite(asteroid.vx) ? asteroid.vx : 0);
  const relativeY = (finite(playerVelocity.y) ? playerVelocity.y : 0) - (finite(asteroid.vy) ? asteroid.vy : 0);
  const distance = Math.hypot(dx, dy);
  let nx = distance > .001 ? dx / distance : (Math.abs(relativeX) + Math.abs(relativeY) > .001 ? -relativeX / Math.hypot(relativeX, relativeY) : (asteroid.vx >= 0 ? -1 : 1));
  let ny = distance > .001 ? dy / distance : (Math.abs(relativeX) + Math.abs(relativeY) > .001 ? -relativeY / Math.hypot(relativeX, relativeY) : 0);
  if (!finite(nx) || !finite(ny)) { nx = 1; ny = 0; }
  const relativeSpeed = Math.hypot(relativeX, relativeY);
  const magnitude = profile.impulse + clamp(relativeSpeed * .055, 0, 62);
  return { x: nx * magnitude, y: ny * magnitude * .82 };
}

export function applyAsteroidImpactImpulse(player, impulse, playfield) {
  if (!player || !impulse || !playfield ||
      ![player.x, player.y, player.screenY, player.w, player.h, impulse.x, impulse.y,
        playfield.x, playfield.y, playfield.width, playfield.height].every(finite)) return false;
  const oldScreenY = player.screenY;
  player.vx = clamp((finite(player.vx) ? player.vx : 0) + impulse.x, -MAX_KNOCKBACK_X, MAX_KNOCKBACK_X);
  player.vy = clamp((finite(player.vy) ? player.vy : 0) + impulse.y, -MAX_KNOCKBACK_Y, MAX_KNOCKBACK_Y);
  player.x = clamp(player.x + impulse.x * .032, playfield.x + 12, playfield.x + playfield.width - 12 - player.w);
  player.screenY = clamp(player.screenY + impulse.y * .032, playfield.y, playfield.y + playfield.height - player.h);
  player.y += player.screenY - oldScreenY;
  return true;
}

export function getRouteAsteroidVisualRadius(asteroid) {
  if (!asteroid || !finite(asteroid.radius)) return 0;
  const scale = finite(asteroid.depthScale) && asteroid.depthScale > 0 ? asteroid.depthScale : 1;
  // drawSpaceAsteroids scales both its local radius and the canvas context.
  const bodyExtent = Math.max(0, asteroid.radius) * scale * scale;
  // Colossal/secret rocks also render a 1.6× radial glow that must enter from offscreen too.
  return bodyExtent * (asteroid.massClass === 'colossal' || asteroid.secret ? 1.6 : 1);
}

export function positionRouteAsteroidAtEntryEdge(asteroid, playfieldWidth = PLAYFIELD_WIDTH, playfieldLeft = 0) {
  if (!asteroid || !finite(playfieldWidth) || !finite(playfieldLeft) || playfieldWidth <= 0) return false;
  const entrySide = asteroid.entrySide === 'left' || asteroid.entrySide === 'right'
    ? asteroid.entrySide
    : asteroid.vx > 0 ? 'left' : 'right';
  asteroid.entrySide = entrySide;
  // Round outward so floating-point precision can never pull an edge inside the viewport.
  const outsideDistance = Math.ceil(getRouteAsteroidVisualRadius(asteroid) + SPACE_ASTEROID_EDGE_ENTRY_BUFFER);
  asteroid.x = entrySide === 'left'
    ? playfieldLeft - outsideDistance
    : playfieldLeft + playfieldWidth + outsideDistance;
  return true;
}

export function createRouteAsteroid(seed, index, worldY) {
  const numericSeed = Number.isFinite(Number(seed)) ? Number(seed) : 0;
  const numericIndex = Number.isSafeInteger(index) && index >= 0 ? index : 0;
  const positionY = finite(worldY) ? worldY : 0;
  let value = (numericSeed ^ Math.imul(numericIndex + 1, 0x45d9f3b)) >>> 0;
  const random = () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const radius = 14 + random() * 34;
  const massClass = classifyMass(radius);
  const profile = MASS_PROFILE[massClass];
  const entersLeft = random() > .5;
  const speed = 95 + random() * 125;
  const loot = random() < (massClass === 'colossal' ? .56 : .31);
  const reward = random();
  const lootKinds = ['vector-cell', 'armor', 'bomb', 'score', 'life', 'weapon', 'space-elemental'];
  const lootKind = reward < .09 ? 'life'
    : reward < .18 ? 'weapon'
      : reward < .29 ? 'space-elemental'
        : lootKinds[Math.floor(random() * lootKinds.length)];
  const secret = massClass === 'colossal' && random() < .22;
  const asteroid = {
    id: `route02-asteroid-${numericIndex}`,
    entrySide: entersLeft ? 'left' : 'right',
    x: 0,
    y: positionY, radius, w: radius * 2, h: radius * 2,
    massClass,
    vx: entersLeft ? speed : -speed,
    vy: 72 + random() * 112,
    rotation: random() * Math.PI * 2,
    rotationSpeed: (random() - .5) * 1.3,
    health: profile.health, maxHealth: profile.health,
    loot: loot, hazard: true,
    lootKind: loot ? lootKind : null,
    lootAmount: lootKind === 'vector-cell' ? 24 : lootKind === 'weapon' ? 56 : 1,
    weapon: lootKind === 'weapon' ? 'phase-lance' : null,
    secret,
    lootClaimed: false, contactResolved: false,
    depthScale: massClass === 'colossal' ? 1.5 : massClass === 'heavy' ? 1.32 : loot ? 1.24 : .76 + random() * .2,
    age: 0, destroyed: false,
  };
  positionRouteAsteroidAtEntryEdge(asteroid);
  return asteroid;
}

export const SPACE_ASTEROID_MASS_PROFILE = MASS_PROFILE;
