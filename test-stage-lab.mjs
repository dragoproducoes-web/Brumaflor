import assert from 'node:assert/strict';
import { createBuiltinStageRegistry } from './src/stages/register-builtin-modes.js';
import { createStageLab } from './src/stages/stage-lab.js';

const registry = createBuiltinStageRegistry();
assert.deepEqual(registry.list().sort(), ['jetpack', 'platformer', 'ship-side', 'ship-topdown', 'topdown', 'vehicle-side', 'vehicle-topdown'].sort());

const leaked = [];
const lab = createStageLab({ registry });
assert.equal(lab.list().length, 10);
assert.ok(lab.list().every(stage => stage.qaOnly === true));
assert.throws(() => lab.get('campaign-biome-01'), /QA-only|unknown QA stage/i);

for (const stage of lab.list()) {
  await lab.start(stage.id, {
    services: {
      renderMode: (...args) => leaked.push(['render', ...args]),
      onModeUpdate: (...args) => leaked.push(['update', ...args]),
      campaign: { applyReward: () => leaked.push(['campaign-write']) },
      save: { write: () => leaked.push(['save-write']) },
    },
  });
  assert.equal(lab.state, 'active');
  assert.equal(lab.activeStageId, stage.id);
  lab.update(1 / 60, { held: () => false, edge: () => false });
  lab.render({ drawStageMode: () => true });
  const snapshot = lab.serialize();
  assert.equal(snapshot.runtime.stage.id, stage.id);
  assert.equal(snapshot.archetype.type, stage.archetype);
  assert.equal(JSON.parse(JSON.stringify(snapshot)).runtime.stage.qaOnly, true);
  lab.pause();
  assert.equal(lab.state, 'paused');
  lab.resume();
  assert.equal(lab.state, 'active');
  await lab.restore(snapshot);
  assert.equal(lab.activeStageId, stage.id, `${stage.mode} must restore its own QA snapshot`);
  assert.equal(lab.state, 'active');
  await lab.stop();
  assert.equal(lab.state, 'idle');
}
assert.equal(leaked.some(entry => entry[0] === 'campaign-write' || entry[0] === 'save-write'), false, 'QA lab must never forward campaign/save mutation services');

await lab.start('qa-topdown-navigation');
assert.equal(lab.triggerZoom('reveal-arena'), true, 'stage lab should expose authored camera events');
lab.update(0.1, { held: () => false, edge: () => false });
assert.ok(lab.cameraState.zoom < 0.9 && lab.cameraState.zoom > 0.65, 'stage lab should smoothly animate an authored zoom event');
const saved = lab.serialize();
assert.ok(saved.camera?.camera?.zoom > 0.65, 'stage lab snapshots must include camera state');
await lab.restore(saved);
assert.equal(lab.activeStageId, 'qa-topdown-navigation');
assert.ok(Math.abs(lab.cameraState.zoom - saved.camera.camera.zoom) < 1e-9, 'camera event must restore without a jump');
assert.equal(lab.state, 'active');
await lab.stop();

assert.throws(() => createStageLab({ registry, definitions: [{ id: 'bad', mode: 'topdown', archetype: 'exploration', qaOnly: false }] }), /QA-only/i);

await lab.start('qa-topdown-navigation');
await lab.start('qa-jetpack-flight');
assert.equal(lab.activeStageId, 'qa-jetpack-flight', 'runtime must transition between independently configured modes');
assert.equal(lab.activeModeId, 'jetpack');
await lab.stop();
console.log('PASS: isolated QA lab registers seven modes, runs lifecycle, snapshots/restores and rejects campaign stages/services');
