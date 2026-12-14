import { migrateSave, normalizeSpaceRouteProgress } from '../save.js';
import { applyStageResult } from '../stages/stage-result.js';
import { SPACE_ROUTE_02 } from './space-route-02-data.js';

export const CAMPAIGN_SAVE_KEY = 'brumaflor-stage3-save';
export const SPACE_ROUTE_PROGRESS_KEY = 'brumaflor-space-route-02-progress-v1';

const finite = value => typeof value === 'number' && Number.isFinite(value);

function readJson(storage, key) {
  try {
    const raw = storage.getItem(key);
    if (typeof raw !== 'string' || !raw) return { raw, value: null, valid: raw === null };
    return { raw, value: JSON.parse(raw), valid: true };
  } catch {
    return { raw: null, value: null, valid: false };
  }
}

export function getSpaceRoute02Profile(storage) {
  if (!storage || typeof storage.getItem !== 'function') return { unlockedWeapons: ['vector-cannon'], weaponAmmo: {} };
  const campaignRead = readJson(storage, CAMPAIGN_SAVE_KEY);
  if (campaignRead.valid && campaignRead.value && typeof campaignRead.value === 'object' && !Array.isArray(campaignRead.value)) {
    const campaign = migrateSave(campaignRead.value);
    const profile = campaign?.spaceRouteProgress?.[SPACE_ROUTE_02.id];
    if (profile) return { unlockedWeapons: profile.unlockedWeapons, weaponAmmo: profile.weaponAmmo, secrets: profile.secrets, weapon: 'vector-cannon' };
  }
  const localRead = readJson(storage, SPACE_ROUTE_PROGRESS_KEY);
  const local = localRead.valid && localRead.value && typeof localRead.value === 'object' ? localRead.value : {};
  return { unlockedWeapons: Array.isArray(local.unlockedWeapons) ? local.unlockedWeapons : ['vector-cannon'], weaponAmmo: local.weaponAmmo && typeof local.weaponAmmo === 'object' ? local.weaponAmmo : {}, secrets: Array.isArray(local.secrets) ? local.secrets : [] };
}

function updateLocalRecord(storage, result) {
  const previousRead = readJson(storage, SPACE_ROUTE_PROGRESS_KEY);
  const previous = previousRead.valid && previousRead.value && typeof previousRead.value === 'object' && !Array.isArray(previousRead.value)
    ? previousRead.value : {};
  const score = finite(result.score) && result.score >= 0 ? Math.floor(result.score) : 0;
  const elapsed = finite(result.elapsed) && result.elapsed >= 0 ? result.elapsed : null;
  const completed = previous.completed === true || result.status === 'victory';
  const bestTime = result.status === 'victory' && elapsed !== null
    ? (finite(previous.bestTime) && previous.bestTime >= 0 ? Math.min(previous.bestTime, elapsed) : elapsed)
    : (finite(previous.bestTime) && previous.bestTime >= 0 ? previous.bestTime : null);
  const record = {
    completed,
    attempts: Math.min(1_000_000, Math.max(0, Number.isSafeInteger(previous.attempts) ? previous.attempts : 0) + 1),
    bestScore: Math.max(0, Number.isFinite(previous.bestScore) ? Math.floor(previous.bestScore) : 0, score),
    bestTime,
    lastStatus: result.status,
    lastScore: score,
    lastSecrets: Array.isArray(result.secrets) ? result.secrets.filter(value => typeof value === 'string').slice(0, 64) : [],
    secrets: result.status === 'victory' && Array.isArray(result.secrets) ? [...new Set([...(Array.isArray(previous.secrets) ? previous.secrets : []), ...result.secrets.filter(value => typeof value === 'string')])].slice(0,64) : (Array.isArray(previous.secrets) ? previous.secrets : []),
    lastRelayFragments: finite(result.relayFragments) ? Math.max(0, Math.floor(result.relayFragments)) : 0,
    weaponAmmo: result.status === 'victory' && result.weaponAmmo && typeof result.weaponAmmo === 'object' ? Object.fromEntries(Object.entries(result.weaponAmmo).filter(([key,value]) => ['wide-array','phase-lance','guided-missile','relay-chain'].includes(key) && Number.isSafeInteger(value)).map(([key,value]) => [key,Math.max(0,Math.min(999,value))])) : (previous.weaponAmmo || {}),
    unlockedWeapons: [...new Set([...(Array.isArray(previous.unlockedWeapons) ? previous.unlockedWeapons : ['vector-cannon']), ...(result.status === 'victory' && Array.isArray(result.weapons) ? result.weapons : [])])].filter(value => ['vector-cannon','wide-array','phase-lance','guided-missile','relay-chain'].includes(value)),
  };
  try { storage.setItem(SPACE_ROUTE_PROGRESS_KEY, JSON.stringify(record)); } catch { /* local progress is best-effort */ }
  return record;
}

/**
 * Records the mission locally and, when a valid campaign save exists, applies
 * its terminal result through the existing idempotent stage progression API.
 * Missing, malformed or future-version campaign saves are never replaced.
 */
export function applySpaceRoute02Result(storage, result) {
  if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
    throw new TypeError('Space route progression requires a storage adapter.');
  }
  if (!result || result.stageId !== SPACE_ROUTE_02.id || !['victory', 'defeat'].includes(result.status)) {
    throw new TypeError('Space route progression requires a terminal victory or defeat result.');
  }

  const localRecord = updateLocalRecord(storage, result);
  const campaignRead = readJson(storage, CAMPAIGN_SAVE_KEY);
  if (campaignRead.raw === null) {
    return { applied: true, campaignUpdated: false, rewardsApplied: false, reason: 'no-campaign-save', record: localRecord };
  }
  if (!campaignRead.valid || !campaignRead.value || typeof campaignRead.value !== 'object' || Array.isArray(campaignRead.value)) {
    return { applied: true, campaignUpdated: false, rewardsApplied: false, reason: 'invalid-campaign-save', record: localRecord };
  }

  const campaign = migrateSave(campaignRead.value);
  if (!campaign) {
    return { applied: true, campaignUpdated: false, rewardsApplied: false, reason: 'unsupported-campaign-save-version', record: localRecord };
  }

  try {
    const applied = applyStageResult(campaign, {
      stageId: SPACE_ROUTE_02.id,
      status: result.status,
      score: result.score,
      elapsed: result.elapsed,
      rewards: result.rewards ?? [],
      returnTarget: result.returnTarget ?? 'blood-cold-arrival',
    });
    const previousRoute = normalizeSpaceRouteProgress(campaign.spaceRouteProgress);
    const previous = previousRoute[SPACE_ROUTE_02.id] ?? {
      completed: false, attempts: 0, completions: 0, bestTime: null, bestScore: 0,
      unlockedWeapons: ['vector-cannon'], secrets: [], lastStatus: 'abandoned',
    };
    const elapsed = finite(result.elapsed) && result.elapsed >= 0 ? result.elapsed : null;
    const score = finite(result.score) && result.score >= 0 ? Math.floor(result.score) : 0;
    const weapons = result.status === 'victory' && Array.isArray(result.weapons)
      ? result.weapons.filter(value => ['vector-cannon','wide-array','phase-lance','guided-missile','relay-chain'].includes(value))
      : [];
    const secrets = result.status === 'victory' && Array.isArray(result.secrets)
      ? result.secrets.filter(value => typeof value === 'string') : [];
    previousRoute[SPACE_ROUTE_02.id] = {
      completed: previous.completed || result.status === 'victory',
      attempts: Math.min(1000000, previous.attempts + 1),
      completions: Math.min(1000000, previous.completions + (result.status === 'victory' ? 1 : 0)),
      bestTime: result.status === 'victory' && elapsed !== null ? (previous.bestTime === null ? elapsed : Math.min(previous.bestTime, elapsed)) : previous.bestTime,
      bestScore: Math.max(previous.bestScore, score),
      unlockedWeapons: [...new Set([...previous.unlockedWeapons, ...weapons])],
      weaponAmmo: result.status === 'victory' && result.weaponAmmo && typeof result.weaponAmmo === 'object'
        ? Object.fromEntries(Object.entries(result.weaponAmmo).filter(([key, value]) => ['wide-array','phase-lance','guided-missile','relay-chain'].includes(key) && Number.isSafeInteger(value)).map(([key, value]) => [key, Math.max(0, Math.min(999, value))]))
        : previous.weaponAmmo,
      secrets: [...new Set([...previous.secrets, ...secrets])].slice(0, 64),
      lastStatus: result.status,
    };
    campaign.spaceRouteProgress = normalizeSpaceRouteProgress(previousRoute);
    const latestCampaignRaw = storage.getItem(CAMPAIGN_SAVE_KEY);
    if (latestCampaignRaw !== campaignRead.raw) {
      return { applied: true, campaignUpdated: false, rewardsApplied: false, reason: 'campaign-save-changed-during-result', record: localRecord };
    }
    storage.setItem(CAMPAIGN_SAVE_KEY, JSON.stringify(campaign));
    return {
      applied: true,
      campaignUpdated: true,
      rewardsApplied: applied.rewardsApplied,
      record: applied.record,
      localRecord,
    };
  } catch (error) {
    return { applied: true, campaignUpdated: false, rewardsApplied: false, reason: 'campaign-write-failed', error: String(error?.message || error), record: localRecord };
  }
}
