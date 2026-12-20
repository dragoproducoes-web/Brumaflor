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
  if (!storage || typeof storage.getItem !== 'function') return { unlockedWeapons:['vector-cannon'],weaponAmmo:{},lives:5,continues:0,journeyTotals:{} };
  const campaignRead=readJson(storage,CAMPAIGN_SAVE_KEY);
  const campaignValid=campaignRead.valid&&campaignRead.value&&typeof campaignRead.value==='object'&&!Array.isArray(campaignRead.value);
  const campaign=campaignValid?migrateSave(campaignRead.value):null;
  const localRead=readJson(storage,SPACE_ROUTE_PROGRESS_KEY);
  const local=localRead.valid&&localRead.value&&typeof localRead.value==='object'?localRead.value:{};
  const route=campaign?.spaceRouteProgress?.[SPACE_ROUTE_02.id]||local;
  const phaseOne=campaign?.unlockedWeapons&&typeof campaign.unlockedWeapons==='object'?campaign.unlockedWeapons:{};
  const translated={rifle:'vector-cannon',spread:'wide-array',rocket:'guided-missile',thorn:'phase-lance',arc:'relay-chain',seeker:'guided-missile'};
  const unlocked=new Set(['vector-cannon',...(Array.isArray(route.unlockedWeapons)?route.unlockedWeapons:[])]);
  for(const [weapon,spaceWeapon] of Object.entries(translated))if(phaseOne[weapon])unlocked.add(spaceWeapon);
  const ammo={...(route.weaponAmmo&&typeof route.weaponAmmo==='object'?route.weaponAmmo:{})};
  const phaseAmmo=campaign?.ammo&&typeof campaign.ammo==='object'?campaign.ammo:{};
  for(const [weapon,spaceWeapon] of Object.entries(translated)){
    if(Number.isSafeInteger(phaseAmmo[weapon]))ammo[spaceWeapon]=Math.max(ammo[spaceWeapon]||0,Math.min(999,phaseAmmo[weapon]));
  }
  const totals=campaign?.journeyTotals&&typeof campaign.journeyTotals==='object'?campaign.journeyTotals:{score:campaign?.score||0,kills:0,distance:0,seconds:0,phasesCompleted:0};
  return {
    unlockedWeapons:[...unlocked].filter(id=>['vector-cannon','wide-array','phase-lance','guided-missile','relay-chain'].includes(id)),
    weaponAmmo:ammo,secrets:Array.isArray(route.secrets)?route.secrets:[],
    weapon:'vector-cannon',lives:Number.isSafeInteger(campaign?.lives)?Math.max(1,campaign.lives):5,
    continues:Number.isSafeInteger(campaign?.continues)?Math.max(0,campaign.continues):0,
    score:0,
    journeyTotals:totals,
  };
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
      rewards: (Array.isArray(result.rewards) ? result.rewards : []).filter(reward => !(reward?.type === 'score' && reward.amount === Math.floor(Number(result.score) || 0))),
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
    if(Number.isSafeInteger(result.lives))campaign.lives=Math.max(0,Math.min(99,result.lives));
    if(Number.isSafeInteger(result.continues))campaign.continues=Math.max(0,Math.min(99,result.continues));
    // Campaign score receives only the improvement over this stage's saved best score.
    // This keeps replay idempotent while allowing a better run to improve journey totals.
    const scoreImprovement=Math.max(0,score-previous.bestScore);
    if(scoreImprovement>0)campaign.score=Math.max(0,Number(campaign.score)||0)+scoreImprovement;
    // applyStageResult handles first-clear rewards; the run score above is tracked separately.
    // Mirror its resulting score into the journey counters; never add the same result twice.
    const previousTotals=campaign.journeyTotals&&typeof campaign.journeyTotals==='object'?campaign.journeyTotals:{};
    const resultTotals=result.journeyTotals&&typeof result.journeyTotals==='object'?result.journeyTotals:{};
    campaign.journeyTotals={
      score:Math.max(0,Number(campaign.score)||0,Number(resultTotals.score)||0,Number(previousTotals.score)||0),
      kills:Math.max(0,Number(resultTotals.kills)||0,Number(previousTotals.kills)||0),
      distance:Math.max(0,Number(resultTotals.distance)||0,Number(previousTotals.distance)||0),
      seconds:Math.max(0,Number(resultTotals.seconds)||0,Number(previousTotals.seconds)||0),
      phasesCompleted:Math.max(0,Number(resultTotals.phasesCompleted)||0,Number(previousTotals.phasesCompleted)||0),
    };
    if(result.weaponAmmo&&typeof result.weaponAmmo==='object'){
      const reverse={ 'wide-array':'spread','phase-lance':'thorn','guided-missile':'rocket','relay-chain':'arc' };
      campaign.ammo=campaign.ammo&&typeof campaign.ammo==='object'?campaign.ammo:{};
      for(const [spaceWeapon,phaseWeapon] of Object.entries(reverse))if(Number.isSafeInteger(result.weaponAmmo[spaceWeapon]))campaign.ammo[phaseWeapon]=Math.max(0,Math.min(999,result.weaponAmmo[spaceWeapon]));
      campaign.unlockedWeapons=campaign.unlockedWeapons&&typeof campaign.unlockedWeapons==='object'?campaign.unlockedWeapons:{};
      const mapping={ 'vector-cannon':'rifle','wide-array':'spread','phase-lance':'thorn','guided-missile':'rocket','relay-chain':'arc' };
      for(const weapon of result.weapons||[])if(mapping[weapon])campaign.unlockedWeapons[mapping[weapon]]=true;
    }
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
