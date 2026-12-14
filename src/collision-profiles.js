const BASE = Object.freeze({
  'solid-structure': Object.freeze({blocksPlayer:true,blocksEnemies:true,blocksProjectiles:true,blocksVision:true,supportsPlayer:false,oneWay:false}),
  'solid-platform': Object.freeze({blocksPlayer:true,blocksEnemies:true,blocksProjectiles:true,blocksVision:true,supportsPlayer:true,oneWay:false}),
  'one-way-platform': Object.freeze({blocksPlayer:true,blocksEnemies:true,blocksProjectiles:true,blocksVision:true,supportsPlayer:true,oneWay:true}),
  'semi-solid-platform': Object.freeze({blocksPlayer:true,blocksEnemies:true,blocksProjectiles:false,blocksVision:false,supportsPlayer:true,oneWay:true}),
  'projectile-blocker': Object.freeze({blocksPlayer:false,blocksEnemies:false,blocksProjectiles:true,blocksVision:false,supportsPlayer:false,oneWay:false}),
  decorative: Object.freeze({blocksPlayer:false,blocksEnemies:false,blocksProjectiles:false,blocksVision:false,supportsPlayer:false,oneWay:false}),
  'traversable-column': Object.freeze({blocksPlayer:false,blocksEnemies:false,blocksProjectiles:false,blocksVision:false,supportsPlayer:false,oneWay:false})
});

/** Resolve geometry intent into independent collision channels without coupling rendering to physics. */
export function classifyCollisionGeometry(geometry = {}) {
  const verticalThin = Number(geometry.w) <= 28 && Number(geometry.h) >= 120;
  let collisionProfile = geometry.collisionProfile;
  if (!collisionProfile) {
    if (geometry.decorative === true || geometry.kind === 'decorative') collisionProfile = 'decorative';
    else if (geometry.blocksPlayer === false && geometry.blocksEnemies === false && geometry.blocksProjectiles === true) collisionProfile = 'projectile-blocker';
    else if (verticalThin) collisionProfile = 'traversable-column';
    else if (geometry.semiSolid === true || geometry.kind === 'semi-solid-platform') collisionProfile = 'semi-solid-platform';
    else if (geometry.oneWay === true || geometry.puzzleShelf === true || geometry.finalAccessLedge === true) collisionProfile = 'one-way-platform';
    else if (Number(geometry.h) <= 32 || (Number(geometry.y) >= 760 && Number(geometry.w) >= 500)) collisionProfile = 'solid-platform';
    else collisionProfile = 'solid-structure';
  }
  const base = BASE[collisionProfile];
  if (!base) throw new Error(`Unknown collision profile: ${collisionProfile}`);
  const supportsFloor = collisionProfile === 'solid-structure' && Number(geometry.y) >= 760 && Number(geometry.w) >= 500;
  const supportsByProfile = collisionProfile === 'solid-platform' || collisionProfile === 'one-way-platform' || collisionProfile === 'semi-solid-platform' || supportsFloor;
  return {
    collisionProfile,
    ...base,
    ...(geometry.blocksPlayer !== undefined ? {blocksPlayer:!!geometry.blocksPlayer} : {}),
    ...(geometry.blocksEnemies !== undefined ? {blocksEnemies:!!geometry.blocksEnemies} : {}),
    ...(geometry.blocksProjectiles !== undefined ? {blocksProjectiles:!!geometry.blocksProjectiles} : {}),
    ...(geometry.blocksVision !== undefined ? {blocksVision:!!geometry.blocksVision} : {}),
    ...(geometry.supportsPlayer !== undefined ? {supportsPlayer:!!geometry.supportsPlayer} : {}),
    ...(geometry.oneWay !== undefined ? {oneWay:!!geometry.oneWay} : {}),
    supportsPlayer: geometry.supportsPlayer !== undefined ? !!geometry.supportsPlayer : (base.supportsPlayer || supportsByProfile)
  };
}

export const COLLISION_PROFILE_NAMES = Object.freeze(Object.keys(BASE));
