const PLAYFIELD_WIDTH = 960;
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

export function createRouteAsteroid(seed, index, worldY, options = {}) {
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
  const massClass = classifyMass(radius), profile = MASS_PROFILE[massClass];
  const lateralSide = numericIndex % 2 ? 'right' : 'left';
  const requestedMode = options.entryMode === 'lateral' ? lateralSide : options.entryMode;
  const entryMode = ['left','right','top','bottom','spiral'].includes(requestedMode) ? requestedMode : lateralSide;
  const safeLane = clamp(finite(options.safeLane) ? options.safeLane : 480, 130, 830);
  const slot = Number.isInteger(options.slot) ? options.slot : 0;
  const cameraY = finite(options.cameraY) ? options.cameraY : positionY - 150;
  const speed = 130 + random() * 145;
  const routeSpeed = finite(options.scrollSpeed) ? options.scrollSpeed : 176;
  const loot = random() < (massClass === 'colossal' ? .64 : .38);
  const reward = random();
  const lootKinds = ['vector-cell','armor','bomb','score','life','weapon','space-elemental'];
  const lootKind = reward < .08 ? 'life' : reward < .17 ? 'weapon' : reward < .29 ? 'space-elemental' : lootKinds[Math.floor(random() * lootKinds.length)];
  const secret = massClass === 'colossal' && random() < .22;
  const phase = random() * Math.PI * 2;
  const vertexCount = 12 + Math.floor(random() * 5);
  const vertices = Array.from({length:vertexCount},(_,i)=>{
    const angle=i/vertexCount*Math.PI*2, roughness=.72+random()*.42;
    return [Math.cos(angle)*radius*roughness,Math.sin(angle)*radius*roughness];
  });
  const craters = Array.from({length:2+Math.floor(random()*3)},()=>({
    x:(random()-.5)*radius*1.05,y:(random()-.5)*radius*1.05,
    r:radius*(.09+random()*.12),depth:.35+random()*.4,
  }));
  const facets=Array.from({length:vertexCount},(_,i)=>[[0,0],vertices[i],vertices[(i+1)%vertexCount],vertices[(i+2)%vertexCount]]);
  let x=entryMode==='left'?-radius*1.8:entryMode==='right'?PLAYFIELD_WIDTH+radius*1.8:clamp(safeLane+(slot%2?168:-168),radius+12,PLAYFIELD_WIDTH-radius-12);
  let y=finite(options.spawnY)?options.spawnY:positionY;
  let vx=entryMode==='left'?speed:entryMode==='right'?-speed:(random()-.5)*48;
  let vy=72+random()*112,orbitCenterX=null,orbitRadius=0,orbitSpeed=0;
  if(entryMode==='top'){y=cameraY-radius*2.2;vy=210+random()*55;}
  else if(entryMode==='bottom'){y=cameraY+540+radius*2.1;vy=-routeSpeed-155-random()*45;}
  else if(entryMode==='spiral'){
    orbitCenterX=clamp(safeLane+(slot%2?-225:225),110,850);
    orbitRadius=58+random()*38; orbitSpeed=(random()>.5?1:-1)*(1.7+random()*1.35);
    x=orbitCenterX+Math.cos(phase)*orbitRadius; y=cameraY+150+(slot%3)*66;
    vx=0; vy=80+random()*45;
  }
  return {
    id:`route02-asteroid-${numericIndex}`,x,y,radius,w:radius*2,h:radius*2,massClass,vx,vy,
    rotation:phase,rotationSpeed:(random()-.5)*1.8,health:profile.health,maxHealth:profile.health,
    loot,hazard:true,lootKind:loot?lootKind:null,
    lootAmount:lootKind==='vector-cell'?24:lootKind==='weapon'?56:1,
    weapon:lootKind==='weapon'?'phase-lance':null,secret,lootClaimed:false,contactResolved:false,
    depthScale:massClass==='colossal'?1.55:massClass==='heavy'?1.38:loot?1.28:.92+random()*.18,
    entryMode,safeLane,formationId:options.formationId||`asteroid-passage-${numericIndex%1000}`,
    formationShape:options.formationShape||'gate',formationSlot:slot,
    orbitCenterX,orbitRadius,orbitSpeed,orbitPhase:phase,vertices,facets,craters,age:0,destroyed:false,
  };
}


export const SPACE_ASTEROID_MASS_PROFILE = MASS_PROFILE;
