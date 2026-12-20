import assert from 'node:assert/strict';
import { createSpaceRoute02 } from './src/space/space-route-02-engine.js';

const progression = await import('./src/space/space-route-02-progression.js').catch(() => ({}));
assert.equal(typeof progression.applySpaceRoute02Result, 'function', 'space route must expose an additive campaign progression bridge');
const { applySpaceRoute02Result, getSpaceRoute02Profile, CAMPAIGN_SAVE_KEY, SPACE_ROUTE_PROGRESS_KEY } = progression;

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
    read(key) { return values.has(key) ? JSON.parse(values.get(key)) : null; },
    raw(key) { return values.get(key) ?? null; },
  };
}

const victory = {
  stageId: 'space-route-02-earth-to-blood-cold', status: 'victory', score: 12500, elapsed: 92.5,
  relayFragments: 5, secrets: ['relay-cache-asteroids'], weapons: ['vector-cannon','wide-array','guided-missile'], weaponAmmo: { 'wide-array': 32, 'guided-missile': 7 }, returnTarget: 'blood-cold-arrival',
  rewards: [
    { type: 'relay', amount: 2 }, { type: 'core', amount: 3 }, { type: 'life', amount: 1 },
    { type: 'unlock-weapon', weapon: 'seeker' }, { type: 'armor', amount: 2 }, { type: 'grenade', amount: 1 },
  ],
};

const noCampaign = memoryStorage();
const localOnly = applySpaceRoute02Result(noCampaign, victory);
assert.equal(localOnly.applied, true);
assert.equal(localOnly.campaignUpdated, false, 'no campaign save must not create an empty campaign profile');
assert.equal(noCampaign.raw(CAMPAIGN_SAVE_KEY), null);
assert.equal(noCampaign.read(SPACE_ROUTE_PROGRESS_KEY).completed, true);
assert.ok(getSpaceRoute02Profile(noCampaign).unlockedWeapons.includes('guided-missile'));
assert.deepEqual(getSpaceRoute02Profile(noCampaign).weaponAmmo, { 'wide-array': 32, 'guided-missile': 7 });
assert.ok(getSpaceRoute02Profile(noCampaign).secrets.includes('relay-cache-asteroids'));
const localReplay = createSpaceRoute02({ seed: 12, profile: getSpaceRoute02Profile(noCampaign) });
assert.equal(localReplay.secrets.find(secret => secret.id === 'relay-cache-asteroids').completed, true, 'cleared secrets must remain recorded on mission-local progress');

const initialSave = {
  version: 12, room: 'foundry', x: 481, y: 202, hp: 4, maxHp: 6, lives: 2, cores: 7, relays: 11, score: 4500,
  energy: 63, unlockedWeapons: { rifle: true, spread: true, rocket: true, seeker: false }, ammo: { rocket: 9 },
  taken: ['pickup-a'], puzzleState: [{ id: 'circuit-1', solved: true, target: [1, 0, 1] }], customFutureField: { keep: ['all', 'values'] },
};
const campaign = memoryStorage({ [CAMPAIGN_SAVE_KEY]: JSON.stringify(initialSave) });
const first = applySpaceRoute02Result(campaign, victory);
assert.equal(first.campaignUpdated, true);
assert.equal(first.rewardsApplied, true);
const saved = campaign.read(CAMPAIGN_SAVE_KEY);
assert.equal(saved.version, 12);
assert.equal(saved.room, 'foundry'); assert.equal(saved.x, 481); assert.equal(saved.y, 202);
assert.deepEqual(saved.taken, ['pickup-a']); assert.deepEqual(saved.puzzleState, initialSave.puzzleState);
assert.deepEqual(saved.customFutureField, initialSave.customFutureField);
assert.equal(saved.relays, 13); assert.equal(saved.cores, 10); assert.equal(saved.lives, 3);
assert.equal(saved.unlockedWeapons.seeker, true);
assert.equal(saved.armor, true); assert.equal(saved.armorHp, 2); assert.equal(saved.grenades, 1);
assert.deepEqual(saved.spaceRouteProgress[victory.stageId].unlockedWeapons, ['vector-cannon','wide-array','guided-missile']);
assert.deepEqual(saved.spaceRouteProgress[victory.stageId].secrets, ['relay-cache-asteroids']);
assert.deepEqual(getSpaceRoute02Profile(campaign).weaponAmmo, { 'wide-array': 32, 'guided-missile': 7 });
assert.ok(getSpaceRoute02Profile(campaign).secrets.includes('relay-cache-asteroids'));
assert.deepEqual(saved.spaceRouteProgress[victory.stageId].weaponAmmo, { 'wide-array': 32, 'guided-missile': 7 });
const shipProfile = getSpaceRoute02Profile(campaign);
assert.deepEqual(shipProfile.unlockedWeapons, ['vector-cannon','wide-array','guided-missile']);
assert.deepEqual(shipProfile.weaponAmmo, { 'wide-array': 32, 'guided-missile': 7 });
assert.equal(shipProfile.lives, 3, 'phase-two profile must inherit remaining campaign lives');
assert.equal(shipProfile.continues, 0, 'phase-two profile must inherit campaign continues without creating extras');
assert.equal(shipProfile.journeyTotals.score, saved.journeyTotals?.score ?? saved.score, 'journey score starts from the saved campaign total');
const replayShip = createSpaceRoute02({ seed: 19, profile: shipProfile });
assert.deepEqual(replayShip.player.unlockedWeapons, ['vector-cannon','wide-array','guided-missile']);
assert.equal(replayShip.player.ammo['wide-array'], 32); assert.equal(replayShip.player.ammo['guided-missile'], 7);
assert.equal(saved.stageProgress[victory.stageId].completed, true);
assert.equal(saved.stageProgress[victory.stageId].rewardsGranted, true);

const second = applySpaceRoute02Result(campaign, victory);
const replaySave = campaign.read(CAMPAIGN_SAVE_KEY);
assert.equal(second.campaignUpdated, true);
assert.equal(second.rewardsApplied, false, 'replaying a cleared stage must not grant permanent rewards twice');
assert.equal(replaySave.relays, 13); assert.equal(replaySave.cores, 10); assert.equal(replaySave.lives, 3);
assert.equal(replaySave.armorHp, 2); assert.equal(replaySave.grenades, 1);
assert.equal(replaySave.score, 17000, 'phase score is added to campaign score exactly once');
assert.equal(replaySave.stageProgress[victory.stageId].attempts, 2);
assert.equal(replaySave.stageProgress[victory.stageId].completions, 2);

const defeatStorage = memoryStorage({ [CAMPAIGN_SAVE_KEY]: JSON.stringify(initialSave) });
const defeat = applySpaceRoute02Result(defeatStorage, { ...victory, status: 'defeat', score: 900, rewards: victory.rewards });
assert.equal(defeat.rewardsApplied, false);
const defeatSave = defeatStorage.read(CAMPAIGN_SAVE_KEY);
assert.equal(defeatSave.relays, initialSave.relays); assert.equal(defeatSave.lives, initialSave.lives);
assert.equal(defeatSave.stageProgress[victory.stageId].lastStatus, 'defeat');

for (const raw of ['not-json', JSON.stringify({ version: 13, room: 'future-room', marker: 42 })]) {
  const guarded = memoryStorage({ [CAMPAIGN_SAVE_KEY]: raw });
  const result = applySpaceRoute02Result(guarded, victory);
  assert.equal(result.campaignUpdated, false, 'malformed or future campaign saves must not be overwritten');
  assert.equal(guarded.raw(CAMPAIGN_SAVE_KEY), raw);
  assert.ok(guarded.read(SPACE_ROUTE_PROGRESS_KEY));
}

assert.throws(() => applySpaceRoute02Result(memoryStorage(), { ...victory, status: 'running' }), /terminal|victory|defeat/i);

const originalRaw = JSON.stringify(initialSave);
const concurrentRaw = JSON.stringify({ ...initialSave, score: 999999, room: 'concurrent-room' });
let campaignReads = 0, conflictWrite = false;
const conflictStorage = {
  getItem(key) {
    if (key === SPACE_ROUTE_PROGRESS_KEY) return null;
    if (key === CAMPAIGN_SAVE_KEY) return ++campaignReads === 1 ? originalRaw : concurrentRaw;
    return null;
  },
  setItem(key) { if (key === CAMPAIGN_SAVE_KEY) conflictWrite = true; },
};
const conflictResult = applySpaceRoute02Result(conflictStorage, victory);
assert.equal(conflictResult.campaignUpdated, false, 'a concurrently changed campaign save must not be overwritten with a stale merge');
assert.equal(conflictResult.reason, 'campaign-save-changed-during-result');
assert.equal(conflictWrite, false);

console.log('PASS: local fallback, schema-12 campaign merge, first-clear idempotency, defeat handling and malformed/future save safety');
