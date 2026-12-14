import assert from 'node:assert/strict';
import { createInteractionActions } from './src/interactions/interaction-actions.js';
import { ObjectManipulationSystem } from './src/interactions/object-manipulation.js';
import { Input, CONTROL_DEFS } from './src/input.js';
import { CONTROL_PROFILES } from './src/stages/control-profiles.js';

const listeners = new Map();
const storage = new Map();
globalThis.addEventListener = (type, fn) => { if (!listeners.has(type)) listeners.set(type, []); listeners.get(type).push(fn); };
globalThis.localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
globalThis.document = { hidden: false, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null };
const dispatch = (type, code) => { for (const listener of listeners.get(type) ?? []) listener({ code, repeat: false, preventDefault() {} }); };

const input = new Input();
assert.equal(input.getContextBindings('platformer').grab, 'KeyE');
assert.equal(input.getContextBindings('platformer').shake, 'KeyQ');
assert.equal(input.getContextBindings('platformer').throw, 'KeyF');
assert.equal(input.getContextBindings('platformer').release, 'KeyR');
assert.equal(input.bindings.left, 'KeyA');
assert.equal(input.bindings.aimUp, 'KeyW');
assert.equal(CONTROL_DEFS.length, 26);
for (const mode of Object.keys(CONTROL_PROFILES)) {
  const bindings = input.getContextBindings(mode);
  assert.equal(bindings.grab, 'KeyE');
  assert.equal(bindings.shake, 'KeyQ');
  assert.equal(bindings.throw, 'KeyF');
  assert.equal(bindings.release, 'KeyR');
}

const system = new ObjectManipulationSystem();
const object = system.register({ id: 'core', kind: 'mechanism', x: 30, y: 20, w: 16, h: 16, mass: 1, capabilities: { grabbable: true, shakeable: true, throwable: true } });
const player = { x: 0, y: 0, w: 32, h: 48, face: 1 };
const actions = createInteractionActions({ system, getPlayer: () => player, getThrowDirection: () => ({ x: 1, y: 0 }) });

dispatch('keydown', 'KeyE');
assert.equal(actions.update(input, 1 / 60).some(event => event.type === 'grabbed'), true);
assert.equal(system.heldId, object.id);
input.endFrame();
dispatch('keyup', 'KeyE');
dispatch('keydown', 'KeyQ');
actions.update(input, 0.1);
assert.ok(object.energy > 0);
input.endFrame();
dispatch('keyup', 'KeyQ');
dispatch('keydown', 'KeyF');
assert.equal(actions.update(input, 1 / 60).some(event => event.type === 'thrown'), true);
assert.equal(system.heldId, null);
input.endFrame();
dispatch('keyup', 'KeyF');

assert.equal(input.setContextBinding('platformer', 'grab', 'KeyT').ok, true);
assert.equal(input.getContextBindings('platformer').grab, 'KeyT');
input.setContext('topdown');
assert.equal(input.getContextBindings('topdown').grab, 'KeyE');
console.log('PASS: interaction actions are remappable and contextual without changing legacy platformer movement or aim bindings');
