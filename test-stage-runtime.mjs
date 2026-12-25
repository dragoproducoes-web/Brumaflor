import assert from 'node:assert/strict';
import { StageRegistry } from './src/stages/stage-registry.js';
import { StageRuntime } from './src/stages/stage-runtime.js';

const registry = new StageRegistry();
const log = [];
let nextPayload = { score: 9, flags: ['A'] };
let failOn = '';
let failPrepareOn = '';
let exitCounts = new Map();
let resumeCounts = new Map();

registry.register('platformer', (stage) => ({
  prepare: () => { log.push(`${stage.id}:prepare`); if (failPrepareOn === stage.id) throw new Error(`prepare failed: ${stage.id}`); },
  enter: () => {
    log.push(`${stage.id}:enter`);
    if (failOn === stage.id) throw new Error(`enter failed: ${stage.id}`);
  },
  update: (dt, input) => log.push(`${stage.id}:update:${dt}:${input.action}`),
  render: (renderer) => log.push(`${stage.id}:render:${renderer}`),
  pause: () => log.push(`${stage.id}:pause`),
  resume: () => { log.push(`${stage.id}:resume`); resumeCounts.set(stage.id, (resumeCounts.get(stage.id) ?? 0) + 1); },
  serialize: () => nextPayload,
  restore: (snapshot) => { log.push(`${stage.id}:restore:${snapshot.score}`); nextPayload = snapshot; },
  exit: () => { log.push(`${stage.id}:exit`); exitCounts.set(stage.id, (exitCounts.get(stage.id) ?? 0) + 1); },
  dispose: () => log.push(`${stage.id}:dispose`),
}));

const runtime = new StageRuntime(registry);
const first = { id: 'first', mode: 'platformer', archetype: 'exploration' };
const second = { id: 'second', mode: 'platformer', archetype: 'boss-arena' };

await runtime.enter(first, { marker: 'services' });
assert.equal(runtime.state, 'active');
assert.equal(runtime.activeModeId, 'platformer');
assert.equal(runtime.activeStageId, 'first');
runtime.update(1 / 60, { action: 'move' });
runtime.render('canvas');
assert.ok(log.includes('first:update:0.016666666666666666:move'));
assert.ok(log.includes('first:render:canvas'));

runtime.pause();
assert.equal(runtime.state, 'paused');
runtime.update(1 / 60, { action: 'ignored' });
assert.equal(log.includes('first:update:0.016666666666666666:ignored'), false);
runtime.render('paused-canvas');
assert.ok(log.includes('first:render:paused-canvas'));
runtime.resume();
assert.equal(runtime.state, 'active');

const snapshot = runtime.serialize();
assert.deepEqual(snapshot.state, { score: 9, flags: ['A'] });
nextPayload = { unsafe: () => 'not JSON' };
assert.throws(() => runtime.serialize(), /JSON|serializable/i);
nextPayload = { score: 9, flags: ['A'] };
assert.equal(snapshot.stage.id, 'first');

await runtime.enter(second);
assert.equal(runtime.activeStageId, 'second');
assert.ok(log.includes('first:pause'));
assert.ok(log.includes('first:exit'));
assert.ok(log.includes('first:dispose'));

runtime.pause();
const resumesBeforePausedFailure = resumeCounts.get('second') ?? 0;
failPrepareOn = 'bad-prepare';
await assert.rejects(
  runtime.enter({ id: 'bad-prepare', mode: 'platformer', archetype: 'escape' }),
  /prepare failed/,
);
failPrepareOn = '';
assert.equal(runtime.state, 'paused', 'failed prepare must preserve paused state');
assert.equal(resumeCounts.get('second') ?? 0, resumesBeforePausedFailure, 'already paused stage must not be resumed');
assert.equal(exitCounts.get('bad-prepare') ?? 0, 0, 'exit is not called when prepare never completed');
assert.ok(log.includes('bad-prepare:dispose'));
runtime.resume();

const beforeFailedTransition = [...log];
failOn = 'bad-entry';
await assert.rejects(
  runtime.enter({ id: 'bad-entry', mode: 'platformer', archetype: 'escape' }),
  /enter failed/,
);
assert.equal(runtime.activeStageId, 'second', 'failed transition must preserve prior stage');
assert.equal(runtime.state, 'active');
assert.ok(log.includes('second:resume'));
assert.ok(log.includes('bad-entry:dispose'));
assert.ok(log.length > beforeFailedTransition.length);

failOn = '';
const restoreRuntime = new StageRuntime(registry);
await restoreRuntime.restore(snapshot);
assert.equal(restoreRuntime.activeStageId, 'first');
assert.ok(log.includes('first:restore:9'));

await restoreRuntime.exit();
assert.equal(restoreRuntime.state, 'idle');
assert.equal(restoreRuntime.activeModeId, null);
assert.equal(await restoreRuntime.exit(), false, 'exit from idle is safe and idempotent');

console.log('PASS: stage runtime lifecycle, pause, snapshot, restoration and failed-transition rollback');
