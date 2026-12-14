import assert from 'node:assert/strict';
import { createModeContext } from './src/modes/mode-context.js';

const stage = { id: 'stage-a', mode: 'topdown', metadata: { biome: 'hub' } };
const camera = { x: 10, y: 20, zoom: 1.2 };
const campaignState = { crystals: 4 };
const calls = [];
const context = createModeContext({
  dt: 1 / 60,
  stage,
  input: { held: action => action === 'moveRight', edge: action => action === 'fire', pointerAim: { x: 40, y: 50 }, privateSecret: 'no' },
  camera,
  renderer: { drawStageMode: (...args) => calls.push(args), drawStageScene: (...args) => calls.push(['scene', ...args]), drawStageLayers: (...args) => calls.push(['layers', ...args]), internalCache: new Map() },
  audio: { playSfx: (...args) => calls.push(args), stopAll: () => calls.push(['stop']) },
  campaign: { getSnapshot: () => campaignState, applyReward: () => calls.push(['reward']), privateSave: {} },
  events: [{ type: 'door-opened', doorId: 'd1' }],
});
assert.equal(context.dt, 1 / 60);
assert.equal(context.input.held('moveRight'), true);
assert.equal(context.input.edge('fire'), true);
assert.deepEqual(context.input.pointerAim, { x: 40, y: 50 });
assert.equal('privateSecret' in context.input, false);
assert.equal('internalCache' in context.renderer, false);
assert.equal('privateSave' in context.campaign, false);
assert.deepEqual(context.campaign.getSnapshot(), campaignState);
assert.equal(context.stage.metadata.biome, 'hub');
assert.notEqual(context.stage, stage, 'stage must be an immutable data snapshot, not a campaign reference');
assert.equal(Object.isFrozen(context.stage), true);
assert.equal(Object.isFrozen(context.stage.metadata), true);
assert.equal(Object.isFrozen(context.input), true);
assert.equal(Object.isFrozen(context.camera), true);
assert.equal(Object.isFrozen(context.events), true);
assert.equal(Object.isFrozen(context.events[0]), true);
context.renderer.drawStageMode('topdown', {});
context.renderer.drawStageScene([], camera, () => true);
context.renderer.drawStageLayers([], camera, 'behind');
context.audio.playSfx('click');
assert.equal(calls.length, 4);
assert.throws(() => createModeContext({ dt: -1 }), /delta time/);
console.log('PASS: mode context exposes narrow frozen adapters and immutable stage/camera/event snapshots');
