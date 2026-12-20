const MAX_ESCORTS = 2;
const MAX_INTEGRITY = 2;
const ORBIT_X = 42;
const ORBIT_Y = 20;
const FIRE_INTERVAL = 0.48;
const TARGET_RANGE = 560;

const finite = value => typeof value === 'number' && Number.isFinite(value);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export const SPACE_ESCORT_CONFIG = Object.freeze({
  maxUnits: MAX_ESCORTS,
  integrityPerUnit: MAX_INTEGRITY,
  fireInterval: FIRE_INTERVAL,
  targetRange: TARGET_RANGE,
});

export function createSpaceEscortState({ startWithGuardians = false, playerX = 468, playerY = 420 } = {}) {
  const startingUnit = slot => ({
    id: `escort-${slot + 1}`, sourceId: 'route-start-guardian',
    integrity: MAX_INTEGRITY, maxIntegrity: MAX_INTEGRITY, destroyed: false,
    x: playerX + (slot === 0 ? -28 : 48), y: playerY + 8,
    fireCooldown: slot * 0.12, phase: slot * Math.PI,
  });
  return {
    version: 1,
    units: startWithGuardians ? [startingUnit(0), startingUnit(1)] : [null, null],
    collectedSourceIds: [],
    overflowCount: 0,
    elapsed: 0,
  };
}

export function collectSpaceElemental(escortState, sourceId, playerPosition = null) {
  if (!escortState || !Array.isArray(escortState.units) || !Array.isArray(escortState.collectedSourceIds)) {
    return { collected: false, activated: false, overflow: false, escortId: null };
  }
  const id = typeof sourceId === 'string' ? sourceId.trim() : '';
  if (!id || escortState.collectedSourceIds.includes(id)) {
    return { collected: false, activated: false, overflow: false, escortId: null };
  }
  escortState.collectedSourceIds.push(id);
  const emptySlot = escortState.units.findIndex(unit => !unit || unit.destroyed || unit.integrity <= 0);
  if (emptySlot < 0) {
    escortState.overflowCount = Math.min(999, (escortState.overflowCount || 0) + 1);
    return { collected: true, activated: false, overflow: true, escortId: null };
  }

  const escortId = `escort-${emptySlot + 1}`;
  const playerX=finite(playerPosition?.x)?playerPosition.x+(playerPosition.w||0)/2:480;
  const playerY=finite(playerPosition?.y)?playerPosition.y+(playerPosition.h||0)/2:420;
  const entrySide=emptySlot===0?'left':'right',entryDuration=1.05;
  const startX=entrySide==='left'?-58:1008,startY=playerY+(emptySlot===0?-24:24)-10;
  escortState.units[emptySlot]={
    id:escortId,sourceId:id,integrity:MAX_INTEGRITY,maxIntegrity:MAX_INTEGRITY,destroyed:false,
    x:startX,y:startY,fireCooldown:.18+emptySlot*.18,phase:emptySlot*Math.PI,entrySide,
    arrivalStartX:startX,arrivalStartY:startY,arrivalTimer:entryDuration,arrivalDuration:entryDuration,
    arrivalElapsed:0,arrived:false,
  };
  return { collected: true, activated: true, overflow: false, escortId };
}

export function interceptSpaceEscortDamage(escortState) {
  if (!escortState || !Array.isArray(escortState.units)) {
    return { absorbed: false, escortId: null, integrity: 0 };
  }
  const unit = escortState.units.find(entry => entry && entry.arrived !== false && !(entry.arrivalTimer > 0) && !entry.destroyed && entry.integrity > 0);
  if (!unit) return { absorbed: false, escortId: null, integrity: 0 };
  unit.integrity = Math.max(0, unit.integrity - 1);
  if (unit.integrity === 0) unit.destroyed = true;
  return { absorbed: true, escortId: unit.id, integrity: unit.integrity };
}

function isEligibleTarget(enemy, player) {
  if (!enemy || enemy.destroyed || !finite(enemy.health) || enemy.health <= 0) return false;
  if (enemy.neutralUntilProvoked && !enemy.provoked) return false;
  if (![enemy.x, enemy.y, enemy.w, enemy.h].every(finite) || enemy.w <= 0 || enemy.h <= 0) return false;
  const dx = enemy.x + enemy.w / 2 - (player.x + player.w / 2);
  const dy = enemy.y + enemy.h / 2 - (player.y + player.h / 2);
  return dx * dx + dy * dy <= TARGET_RANGE * TARGET_RANGE;
}

export function updateSpaceEscorts(escortState, player, enemies, dt, fire) {
  if (!escortState || !Array.isArray(escortState.units) || !player || !Array.isArray(enemies)) return false;
  if (!finite(dt) || dt < 0 || !finite(player.x) || !finite(player.y) || !finite(player.w) || !finite(player.h)) return false;
  const elapsed = Math.min(dt, 0.25);
  escortState.elapsed = (finite(escortState.elapsed) ? escortState.elapsed : 0) + elapsed;
  const playerCenterX = player.x + player.w / 2;
  const playerCenterY = player.y + player.h / 2;
  const smooth = 1 - Math.exp(-12 * elapsed);

  for (let index = 0; index < escortState.units.length; index++) {
    const unit = escortState.units[index];
    if (!unit || unit.destroyed || unit.integrity <= 0) continue;

    const angle = escortState.elapsed * 1.35 + unit.phase;
    const targetX = playerCenterX + Math.cos(angle) * ORBIT_X - 10;
    const targetY = playerCenterY + Math.sin(angle) * ORBIT_Y - 10;
    if ((unit.arrivalTimer || 0) > 0) {
      unit.arrivalElapsed = Math.min(unit.arrivalDuration, (unit.arrivalElapsed || 0) + elapsed);
      const t = clamp(unit.arrivalElapsed / Math.max(.01, unit.arrivalDuration), 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      unit.x = unit.arrivalStartX + (targetX - unit.arrivalStartX) * eased;
      unit.y = unit.arrivalStartY + (targetY - unit.arrivalStartY) * eased;
      unit.arrivalTimer = Math.max(0, unit.arrivalDuration - unit.arrivalElapsed);
      if (unit.arrivalTimer === 0) { unit.x = targetX; unit.y = targetY; unit.arrived = true; }
      continue;
    }
    unit.arrived = true;
    unit.x += (targetX - unit.x) * smooth;
    unit.y += (targetY - unit.y) * smooth;
    unit.fireCooldown = Math.max(0, unit.fireCooldown - elapsed);
    if (unit.fireCooldown > 0 || typeof fire !== 'function') continue;

    const target = enemies
      .filter(enemy => isEligibleTarget(enemy, player))
      .map(enemy => ({
        enemy,
        distance: Math.hypot(enemy.x + enemy.w / 2 - (unit.x + 10), enemy.y + enemy.h / 2 - (unit.y + 10)),
      }))
      .filter(entry => entry.distance <= TARGET_RANGE)
      .sort((a, b) => a.distance - b.distance)[0]?.enemy;
    if (!target) continue;

    fire(unit, target);
    unit.fireCooldown = FIRE_INTERVAL;
  }
  return true;
}

export function getSpaceEscortStatus(escortState) {
  const units = Array.isArray(escortState?.units) ? escortState.units : [null, null];
  return Object.freeze(Array.from({ length: MAX_ESCORTS }, (_, index) => {
    const unit = units[index];
    return Object.freeze({
      slot: index + 1,
      unlocked: !!unit,
      alive: !!unit && !unit.destroyed && unit.integrity > 0,
      integrity: unit ? clamp(Math.floor(unit.integrity || 0), 0, MAX_INTEGRITY) : 0,
      maxIntegrity: MAX_INTEGRITY,
      id: unit?.id || null,
    });
  }));
}
