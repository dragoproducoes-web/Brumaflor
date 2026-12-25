import assert from 'node:assert/strict';
import { StageRegistry } from './src/stages/stage-registry.js';

const registry = new StageRegistry();
const definition = { id: 'qa-platformer', mode: 'platformer', archetype: 'exploration' };
const factory = (stage, services) => ({ stage, services, kind: 'test-mode' });

assert.equal(registry.has('platformer'), false);
assert.equal(registry.register('platformer', factory), true);
assert.equal(registry.has('platformer'), true);
assert.deepEqual(registry.list(), ['platformer']);

const services = { marker: 'service-bag' };
const instance = registry.create('platformer', definition, services);
assert.equal(instance.kind, 'test-mode');
assert.equal(instance.stage, definition);
assert.equal(instance.services, services);

assert.throws(() => registry.register('platformer', factory), /already registered/i);
assert.throws(() => registry.register('topdown', null), /factory/i);
assert.throws(() => registry.register('not-a-mode', factory), /unknown mode/i);
assert.throws(() => registry.create('topdown', { ...definition, mode: 'topdown' }, services), /not registered/i);
assert.throws(() => registry.create('platformer', { ...definition, mode: 'topdown' }, services), /does not match/i);
assert.throws(() => registry.create('platformer', { ...definition, id: '' }, services), /invalid stage/i);

console.log('PASS: stage registry validates, rejects duplicate registrations and resolves isolated factories');
