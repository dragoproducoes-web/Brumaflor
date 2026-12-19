export const SPACE_ROUTE_02_SHORTCUT = Object.freeze({
  id: 'ancient-relay-conduit',
  triggerY: 50400,
  arrivalY: 55600,
  maxArrivalBeforeBoss: 78000,
});

export function createSpaceRouteShortcutState() {
  return { unlocked: false, used: false, sourceId: null };
}

export function unlockSpaceRouteShortcut(shortcutState, sourceId) {
  if (!shortcutState || shortcutState.used || shortcutState.unlocked) {
    return { unlocked: !!shortcutState?.unlocked, changed: false, sourceId: shortcutState?.sourceId || null };
  }
  const id = typeof sourceId === 'string' ? sourceId.trim() : '';
  if (!id) return { unlocked: false, changed: false, sourceId: null };
  shortcutState.unlocked = true;
  shortcutState.sourceId = id.slice(0, 180);
  return { unlocked: true, changed: true, sourceId: shortcutState.sourceId };
}

function uniquePush(target, values) {
  const seen = new Set(target);
  for (const value of values) if (!seen.has(value)) { target.push(value); seen.add(value); }
}

export function activateSpaceRouteShortcut(state) {
  if (!state || state.status !== 'running' || !state.routeShortcut?.unlocked ||
      state.routeShortcut.used || state.preBossGateActive ||
      !Number.isFinite(state.cameraY) ||
      state.cameraY < SPACE_ROUTE_02_SHORTCUT.triggerY ||
      state.cameraY >= SPACE_ROUTE_02_SHORTCUT.arrivalY ||
      state.cameraY > SPACE_ROUTE_02_SHORTCUT.maxArrivalBeforeBoss) return null;

  const fromY = state.cameraY;
  const toY = SPACE_ROUTE_02_SHORTCUT.arrivalY;
  const skippedWaves = (state.waves || []).filter(wave => wave.worldY > fromY && wave.worldY <= toY);
  const skippedPatrols = (state.patrols || []).filter(patrol => patrol.worldY > fromY && patrol.worldY <= toY);
  const skippedWaveIds = skippedWaves.map(wave => wave.id);
  const skippedPatrolIds = skippedPatrols.map(patrol => patrol.id);
  const skippedIds = new Set([...skippedWaveIds, ...skippedPatrolIds]);

  state.cameraY = toY;
  if (state.player) state.player.y = toY + (Number.isFinite(state.player.screenY) ? state.player.screenY : 420);
  if (!Array.isArray(state.spawnedWaves)) state.spawnedWaves = [];
  if (!Array.isArray(state.spawnedPatrols)) state.spawnedPatrols = [];
  uniquePush(state.spawnedWaves, skippedWaveIds);
  uniquePush(state.spawnedPatrols, skippedPatrolIds);

  state.enemies = (state.enemies || []).filter(enemy => !skippedIds.has(enemy.waveId) && (!Number.isFinite(enemy.y) || enemy.y >= toY - 220));
  // Hostile shots do not all carry their originating wave ID; clear them all on warp.
  state.enemyProjectiles = [];
  const insideSkippedRange = entity => Number.isFinite(entity?.y) && entity.y < toY - 220;
  state.pickups = (state.pickups || []).filter(drop => !insideSkippedRange(drop));
  state.asteroids = (state.asteroids || []).filter(asteroid => !insideSkippedRange(asteroid));
  state.debrisBlocks = (state.debrisBlocks || []).filter(block => !insideSkippedRange(block));

  state.routeShortcut.used = true;
  state.routeShortcut.unlocked = true;
  state.routeShortcut.lastFromY = fromY;
  state.routeShortcut.lastToY = toY;
  const result = { fromY, toY, skippedWaveIds, skippedPatrolIds };
  if (!Array.isArray(state.cameraEvents)) state.cameraEvents = [];
  state.cameraEvents.push({ type: 'shortcut-activated', shortcutId: SPACE_ROUTE_02_SHORTCUT.id, ...result, at: Number.isFinite(state.elapsed) ? state.elapsed : 0 });
  return result;
}
