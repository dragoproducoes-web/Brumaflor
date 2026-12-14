import assert from 'node:assert/strict';
import { createStageResult, applyStageResult } from './src/stages/stage-result.js';

const qaDefinition = { id: 'qa-test', qaOnly: true, rewards: [{ type: 'score', amount: 500 }] };
assert.throws(() => createStageResult({ definition: qaDefinition, modeState: { status: 'victory' } }), /QA-only/i);

const definition = {
  id: 'planet-resonance-01', qaOnly: false,
  rewards: [
    { type: 'score', amount: 1200 },
    { type: 'core', amount: 1 },
    { type: 'relay', amount: 1 },
    { type: 'life', amount: 2 },
    { type: 'energy', amount: 25 },
    { type: 'ammo', weapon: 'seeker', amount: 5 },
    { type: 'unlock-weapon', weapon: 'thorn' },
  ],
};
const result = createStageResult({ definition, modeState: { status: 'victory', score: 900, elapsed: 42.5 }, archetypeState: { status: 'victory' }, returnTarget: 'hub' });
assert.equal(result.status, 'victory');
assert.equal(result.elapsed, 42.5);
assert.equal(result.returnTarget, 'hub');

const player = { score: 0, cores: 0, relays: 0, lives: 3, energy: 10, ammo: { seeker: 0 }, unlockedWeapons: { thorn: false } };
const first = applyStageResult(player, result);
assert.equal(first.applied, true);
assert.equal(first.rewardsApplied, true);
assert.equal(player.score, 1200);
assert.equal(player.cores, 1);
assert.equal(player.relays, 1);
assert.equal(player.lives, 5);
assert.equal(player.energy, 35);
assert.equal(player.ammo.seeker, 5);
assert.equal(player.unlockedWeapons.thorn, true);
assert.equal(player.stageProgress['planet-resonance-01'].completed, true);
assert.equal(player.stageProgress['planet-resonance-01'].bestTime, 42.5);
assert.equal(player.stageProgress['planet-resonance-01'].lastReturnTarget, 'hub');

const replay = { ...result, elapsed: 38, score: 1500 };
const second = applyStageResult(player, replay);
assert.equal(second.applied, true);
assert.equal(second.rewardsApplied, false, 'replaying a completed stage must not duplicate first-clear rewards');
assert.equal(player.score, 1200);
assert.equal(player.stageProgress['planet-resonance-01'].completions, 2);
assert.equal(player.stageProgress['planet-resonance-01'].bestTime, 38);

const defeat = { stageId: 'planet-resonance-02', status: 'defeat', rewards: [{ type: 'score', amount: 999 }] };
assert.equal(applyStageResult(player, defeat).rewardsApplied, false);
assert.equal(player.score, 1200);
assert.equal(player.stageProgress['planet-resonance-02'].completed, false);
assert.throws(() => applyStageResult(player, { stageId: 'x', status: 'victory', rewards: [{ type: '__proto__', amount: 1 }] }), /Unsupported stage reward/i);
console.log('PASS: stage result normalization and one-time first-clear rewards with replay records, return state and QA isolation');
