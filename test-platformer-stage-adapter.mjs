import assert from 'node:assert/strict';
import { createPlatformerAdapter } from './src/stages/platformer-adapter.js';

const calls = [];
const hooks = Object.fromEntries([
  'prepare', 'enter', 'update', 'render', 'serialize', 'restore',
  'pause', 'resume', 'exit', 'dispose',
].map(name => [name, (...args) => { calls.push([name, ...args]); return name === 'serialize' ? { legacy: true } : name; }]));

const adapter = createPlatformerAdapter(hooks);
await adapter.prepare('stage', 'services');
await adapter.enter('stage', 'services');
await adapter.update(1 / 60, { held: true });
await adapter.render('renderer');
assert.deepEqual(adapter.serialize(), { legacy: true });
await adapter.restore({ legacy: true });
await adapter.pause();
await adapter.resume();
await adapter.exit();
await adapter.dispose();

assert.deepEqual(calls.map(([name]) => name), [
  'prepare', 'enter', 'update', 'render', 'serialize', 'restore', 'pause', 'resume', 'exit', 'dispose',
]);
assert.deepEqual(calls[0], ['prepare', 'stage', 'services']);
assert.deepEqual(calls[2], ['update', 1 / 60, { held: true }]);
assert.deepEqual(calls[3], ['render', 'renderer']);

const partial = createPlatformerAdapter({ update: () => calls.push(['partial:update']) });
await partial.prepare();
await partial.enter();
await partial.update(0, null);
await partial.render(null);
assert.equal(partial.serialize(), null);
await partial.restore(null);
await partial.pause();
await partial.resume();
await partial.exit();
await partial.dispose();
assert.ok(calls.some(([name]) => name === 'partial:update'));
assert.throws(() => createPlatformerAdapter(null), /hooks object/i);

console.log('PASS: platformer adapter delegates legacy hooks and tolerates optional lifecycle callbacks');
