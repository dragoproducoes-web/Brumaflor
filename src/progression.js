// Explicit progression rewards are separated from DOM/game-loop code so they can be
// tested deterministically and so puzzle/boss rewards cannot be applied twice.
export function awardPuzzle(player, puzzle, effects = {}) {
  if (!player || !puzzle || puzzle.rewardGranted) return { awarded: false };
  puzzle.solved = true;
  puzzle.rewardGranted = true;
  if (!puzzle.optional && !puzzle.relayGranted) {
    player.relays = (player.relays || 0) + 1;
    puzzle.relayGranted = true;
  }
  if (puzzle.rewardAbility) player.abilities[puzzle.rewardAbility] = true;
  player.score = (player.score || 0) + (puzzle.optional ? 600 : 1000);
  player.energy = 100;
  effects.burst?.(puzzle.devices?.[0]?.x || 0, (puzzle.devices?.[0]?.y || 0) - 40, '#ffe08a', 34);
  return {
    awarded: true,
    ability: puzzle.rewardAbility || null,
    optional: !!puzzle.optional,
    relays: player.relays || 0,
    storyBeat: puzzle.storyBeat || ''
  };
}


/** Reveal a hidden pickup through its authored wall or proximity/ability gate.
 * Secret discovery is recorded separately from collection so it can be saved
 * immediately without granting the reward or the biome completion seal.
 */
export function revealPickupIfEligible(item, world, player) {
  if (!item || !world || !player || !item.hidden) return false;

  const wall = item.requiresDestroyableId
    ? world.destroyables?.find((entry) => entry.id === item.requiresDestroyableId)
    : null;
  const wallOpened = !!wall?.destroyed;

  const hasAbility = !item.requiresAbility || (
    item.requiresAbility === 'finalAccess'
      ? !!player.abilities?.tripleJump && !!player.abilities?.dash
      : !!player.abilities?.[item.requiresAbility]
  );
  const zone = item.revealWhenNear;
  const insideRevealZone = !!zone
    && player.room === item.room
    && player.x + player.w > zone.x
    && player.x < zone.x + zone.w
    && player.y + player.h > zone.y
    && player.y < zone.y + zone.h;

  if (!wallOpened && !(insideRevealZone && hasAbility)) return false;

  item.hidden = false;
  const secret = (world.secrets || []).find((entry) => entry.pickupId === item.id);
  if (secret) {
    secret.discovered = true;
    secret.completed = !!item.taken;
  }
  return true;
}

/** Reveal every eligible authored secret and persist discovery immediately. */
export function revealAndPersistSecrets(world, player, persist) {
  if (!world || !player || typeof persist !== 'function') return false;
  let revealed = false;
  for (const item of world.pickups || []) {
    if (revealPickupIfEligible(item, world, player)) revealed = true;
  }
  if (!revealed) return false;
  return persist(player, world) !== false;
}

export function applyProgressionPickup(player, item) {
  if (!player || !item) return { applied: false };
  if (item.type === 'weapon') {
    const weaponIndex = { thorn: 3, arc: 4, seeker: 5 };
    if (!(item.weapon in weaponIndex)) return { applied: false };
    player.unlockedWeapons[item.weapon] = true;
    player.weapon = weaponIndex[item.weapon];
    if (Number.isFinite(item.ammo)) player.ammo[item.weapon] = Math.max(player.ammo[item.weapon] || 0, item.ammo);
    return { applied: true, kind: 'weapon', label: item.label || item.weapon, story: item.story || '' };
  }
  if (item.type === 'armor') {
    const before = Math.max(0, Number(player.armorHp) || 0);
    player.armor = true;
    player.maxArmorHp = Math.max(1, Number(player.maxArmorHp) || 6);
    player.armorHp = player.maxArmorHp;
    return { applied: player.armorHp > before, kind: 'armor', restored: player.armorHp - before, label: item.label || 'ARMADURA DE LASTRO', story: item.story || '' };
  }
  if (item.type === 'continue') {
    player.continues = (player.continues || 0) + 1;
    return { applied: true, kind: 'continue', count: player.continues };
  }
  if (item.type === 'life') {
    const before = player.lives || 0;
    player.lives = Math.min(9, before + 1);
    return { applied: player.lives > before, kind: 'life', count: player.lives };
  }
  if (item.type === 'empCharge') {
    const cap = Number.isFinite(player.maxEmpCharges) ? player.maxEmpCharges : 4;
    const before = Math.max(0, player.empCharges || 0);
    player.empCharges = Math.min(cap, before + Math.max(1, Math.floor(item.count || 1)));
    return { applied: player.empCharges > before, kind: 'emp', count: player.empCharges };
  }
  if (item.type === 'grenade') {
    const cap = Number.isFinite(player.maxGrenades) ? player.maxGrenades : 5;
    const before = Math.max(0, player.grenades || 0);
    player.grenades = Math.min(cap, before + Math.max(1, Math.floor(item.count || 1)));
    return { applied: player.grenades > before, kind: 'grenade', count: player.grenades };
  }
  return { applied: false };
}

// Stage-completion bridge: first-clear rewards are idempotent and QA stages are excluded upstream.
export { applyStageResult } from './stages/stage-result.js';
