const TERMINAL_STATES = new Set(['victory', 'defeat', 'abandoned']);
const REWARD_TYPES = new Set(['score', 'core', 'relay', 'life', 'energy', 'ammo', 'unlock-weapon', 'armor', 'grenade']);
const WEAPONS = new Set(['rifle', 'spread', 'rocket', 'thorn', 'arc', 'seeker']);
const finite = value => typeof value === 'number' && Number.isFinite(value);

function cloneData(value, label, ancestors = new Set()) {
  if (value === null || ['string', 'boolean'].includes(typeof value)) return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError(`${label} contains a non-finite number.`);
    return value;
  }
  if (!value || typeof value !== 'object') throw new TypeError(`${label} must contain JSON-safe data.`);
  if (ancestors.has(value)) throw new TypeError(`${label} contains a circular reference.`);
  const prototype = Object.getPrototypeOf(value);
  if (!Array.isArray(value) && prototype !== Object.prototype && prototype !== null) throw new TypeError(`${label} contains a non-plain object.`);
  ancestors.add(value);
  const result = Array.isArray(value)
    ? value.map(entry => cloneData(entry, label, ancestors))
    : Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, cloneData(entry, label, ancestors)]));
  ancestors.delete(value);
  return result;
}

function normalizeRewards(rewards = []) {
  if (!Array.isArray(rewards)) throw new TypeError('Stage rewards must be an array.');
  return rewards.map((reward) => {
    if (!reward || typeof reward !== 'object' || Array.isArray(reward) || !REWARD_TYPES.has(reward.type)) {
      throw new TypeError(`Unsupported stage reward '${String(reward?.type)}'.`);
    }
    if (reward.type === 'unlock-weapon') {
      if (!WEAPONS.has(reward.weapon)) throw new TypeError(`Unsupported stage weapon reward '${String(reward.weapon)}'.`);
      return { type: reward.type, weapon: reward.weapon };
    }
    if (reward.type === 'ammo' && (!WEAPONS.has(reward.weapon) || reward.weapon === 'rifle')) throw new TypeError(`Unsupported ammunition reward '${String(reward.weapon)}'.`);
    if (!finite(reward.amount) || reward.amount <= 0 || reward.amount > 100000) throw new TypeError(`Invalid amount for stage reward '${reward.type}'.`);
    return reward.type === 'ammo'
      ? { type: reward.type, weapon: reward.weapon, amount: Math.floor(reward.amount) }
      : { type: reward.type, amount: Math.floor(reward.amount) };
  });
}

export function normalizeStageProgress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const output = {};
  for (const [id, record] of Object.entries(value).slice(0, 500)) {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,99}$/.test(id) || !record || typeof record !== 'object' || Array.isArray(record)) continue;
    if (typeof record.completed !== 'boolean' || typeof record.rewardsGranted !== 'boolean') continue;
    const completions = Number.isSafeInteger(record.completions) && record.completions >= 0 ? Math.min(record.completions, 1_000_000) : 0;
    const attempts = Number.isSafeInteger(record.attempts) && record.attempts >= 0 ? Math.min(record.attempts, 1_000_000) : 0;
    const bestTime = record.bestTime === null || record.bestTime === undefined
      ? null
      : finite(record.bestTime) && record.bestTime >= 0 ? record.bestTime : null;
    const bestScore = finite(record.bestScore) && record.bestScore >= 0 ? Math.floor(record.bestScore) : 0;
    const lastStatus = TERMINAL_STATES.has(record.lastStatus) ? record.lastStatus : 'abandoned';
    output[id] = {
      completed: record.completed,
      completions,
      attempts,
      rewardsGranted: record.completed && record.rewardsGranted,
      bestTime,
      bestScore,
      lastStatus,
      lastReturnTarget: typeof record.lastReturnTarget === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,99}$/.test(record.lastReturnTarget) ? record.lastReturnTarget : null,
    };
  }
  return output;
}

export function createStageResult({ definition, modeState = {}, archetypeState = null, returnTarget = null } = {}) {
  if (!definition || typeof definition.id !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,99}$/.test(definition.id)) throw new TypeError('Stage result requires a valid stage definition.');
  if (definition.qaOnly === true) throw new TypeError('QA-only stages cannot produce campaign results.');
  const status = TERMINAL_STATES.has(archetypeState?.status) ? archetypeState.status : modeState.status;
  if (!TERMINAL_STATES.has(status)) throw new TypeError('Stage result requires a terminal victory, defeat or abandoned state.');
  const result = {
    stageId: definition.id,
    status,
    score: finite(modeState.score) && modeState.score >= 0 ? Math.floor(modeState.score) : 0,
    elapsed: finite(archetypeState?.elapsed) ? Math.max(0, archetypeState.elapsed) : finite(modeState.elapsed) ? Math.max(0, modeState.elapsed) : null,
    rewards: normalizeRewards(definition.rewards ?? []),
  };
  if (typeof returnTarget === 'string' && returnTarget.trim()) result.returnTarget = returnTarget;
  return result;
}

function grantReward(player, reward) {
  switch (reward.type) {
    case 'score': player.score = Math.max(0, Number(player.score) || 0) + reward.amount; break;
    case 'core': player.cores = Math.max(0, Number(player.cores) || 0) + reward.amount; break;
    case 'relay': player.relays = Math.max(0, Number(player.relays) || 0) + reward.amount; break;
    case 'life': player.lives = Math.min(9, Math.max(0, Number(player.lives) || 0) + reward.amount); break;
    case 'energy': player.energy = Math.min(100, Math.max(0, Number(player.energy) || 0) + reward.amount); break;
    case 'armor':
      player.armor = true;
      player.armorHp = Math.min(6, Math.max(0, Number(player.armorHp) || 0) + reward.amount);
      break;
    case 'grenade': player.grenades = Math.min(5, Math.max(0, Number(player.grenades) || 0) + reward.amount); break;
    case 'ammo':
      player.ammo ??= {};
      player.ammo[reward.weapon] = Math.min(9999, Math.max(0, Number(player.ammo[reward.weapon]) || 0) + reward.amount);
      break;
    case 'unlock-weapon':
      player.unlockedWeapons ??= {};
      player.unlockedWeapons[reward.weapon] = true;
      break;
  }
}

/** Applies a terminal stage result to campaign state; first-clear rewards are idempotent. */
export function applyStageResult(player, rawResult) {
  if (!player || typeof player !== 'object') throw new TypeError('Stage result requires a campaign player.');
  if (!rawResult || typeof rawResult.stageId !== 'string' || !rawResult.stageId.trim()) throw new TypeError('Stage result requires a stageId.');
  if (rawResult.qaOnly === true) throw new TypeError('QA-only stages cannot mutate campaign progress.');
  if (!TERMINAL_STATES.has(rawResult.status)) throw new TypeError('Stage result status must be terminal.');
  const rewards = normalizeRewards(rawResult.rewards ?? []);
  const stageId = rawResult.stageId;
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,99}$/.test(stageId)) throw new TypeError('Invalid stage result id.');

  player.stageProgress = normalizeStageProgress(player.stageProgress);
  const previous = player.stageProgress[stageId] ?? {
    completed: false, completions: 0, attempts: 0, rewardsGranted: false, bestTime: null, bestScore: 0, lastStatus: 'abandoned',
  };
  const wasCompleted = previous.completed;
  const returnTarget = typeof rawResult.returnTarget === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,99}$/.test(rawResult.returnTarget) ? rawResult.returnTarget : null;
  const record = { ...previous, attempts: Math.min(1_000_000, previous.attempts + 1), lastStatus: rawResult.status, lastReturnTarget: returnTarget ?? previous.lastReturnTarget ?? null };
  let rewardsApplied = false;

  if (rawResult.status === 'victory') {
    record.completed = true;
    record.completions = Math.min(1_000_000, previous.completions + 1);
    const time = finite(rawResult.elapsed) && rawResult.elapsed >= 0 ? rawResult.elapsed : null;
    if (time !== null && (record.bestTime === null || time < record.bestTime)) record.bestTime = time;
    const score = finite(rawResult.score) && rawResult.score >= 0 ? Math.floor(rawResult.score) : 0;
    record.bestScore = Math.max(record.bestScore, score);
    if (!wasCompleted && !previous.rewardsGranted) {
      for (const reward of rewards) grantReward(player, reward);
      record.rewardsGranted = true;
      rewardsApplied = true;
    }
  }

  player.stageProgress[stageId] = record;
  return { applied: true, rewardsApplied, completed: record.completed, record: cloneData(record, 'Stage progress record') };
}
