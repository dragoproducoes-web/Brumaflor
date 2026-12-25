import assert from 'node:assert/strict';
import { Input, DEFAULT_CONTROL_BINDINGS } from './src/input.js';
import { CONTROL_PROFILES, CONTROL_PROFILE_VISIBLE_ACTIONS } from './src/stages/control-profiles.js';

const listeners = new Map();
const storage = new Map();
globalThis.addEventListener = (type, fn) => {
  if (!listeners.has(type)) listeners.set(type, []);
  listeners.get(type).push(fn);
};
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
};
globalThis.document = {
  hidden: false,
  addEventListener() {},
  querySelectorAll: () => [],
  querySelector: () => null,
};
const dispatch = (type, event = {}) => {
  for (const listener of listeners.get(type) ?? []) listener({ preventDefault() {}, ...event });
};

const input = new Input();
assert.equal(input.context, 'platformer');
assert.equal(input.bindings.left, DEFAULT_CONTROL_BINDINGS.left);
assert.equal(input.bindings.right, DEFAULT_CONTROL_BINDINGS.right);
assert.equal(input.bindings.aimUp, 'KeyW');

input.setContext('topdown');
assert.equal(input.getContextBindings('topdown').moveUp, 'KeyW');
assert.equal(input.getContextBindings('topdown').grab, 'KeyE');
assert.equal(CONTROL_PROFILE_VISIBLE_ACTIONS.topdown.includes('grab'), true);
assert.equal(CONTROL_PROFILE_VISIBLE_ACTIONS['vehicle-topdown'].includes('grab'), false, 'unused object actions must not be shown in vehicle QA help');
assert.equal(CONTROL_PROFILE_VISIBLE_ACTIONS['ship-side'].includes('throw'), false, 'unused object actions must not be shown in ship QA help');
assert.equal(input.getContextBindings('vehicle-topdown').grab, 'KeyE', 'legacy interaction bindings remain available for compatibility');
dispatch('keydown', { code: 'KeyW', repeat: false });
assert.equal(input.edge('moveUp'), true, 'W should become move-up in top-down context');
assert.equal(input.held('moveUp'), true);
dispatch('keyup', { code: 'KeyW' });
assert.equal(input.held('moveUp'), false);

assert.deepEqual(input.setContextBinding('topdown', 'moveUp', 'Numpad8'), { ok: true });
assert.equal(input.getContextBindings('topdown').moveUp, 'Numpad8');
assert.equal(input.setContextBinding('platformer', 'left', 'KeyZ').ok, true, 'platformer bindings must be editable while another context is active');
assert.equal(input.getContextBindings('platformer').left, 'KeyZ');
assert.equal(input.setContextBinding('topdown', 'moveDown', 'ArrowUp').ok, false, 'same-profile collisions must be rejected');
assert.equal(input.setContextBinding('topdown', 'pause', 'Escape').ok, false, 'emergency pause is reserved');
dispatch('keydown', { code: 'ArrowUp', repeat: false });
assert.equal(input.edge('moveUp'), true, 'remapped top-down action should fire');
dispatch('keyup', { code: 'ArrowUp' });

input.setContext('vehicle-topdown');
assert.equal(input.held('moveUp'), false, 'changing context must release stale held inputs');
assert.equal(CONTROL_PROFILES['vehicle-topdown'].accelerate, 'KeyW');
dispatch('keydown', { code: 'KeyW', repeat: false });
assert.equal(input.edge('accelerate'), true);
dispatch('keyup', { code: 'KeyW' });

dispatch('keydown', { code: 'Escape', repeat: false });
assert.equal(input.pause, true, 'emergency pause remains global in every context');
input.endFrame();

input.setContext('ship-topdown');
assert.equal(input.getContextBindings('ship-topdown').special, 'KeyB');
assert.equal(input.getContextBindings('ship-topdown').bomb, 'KeyG');
assert.equal(input.getContextBindings('ship-topdown').switchWeapon, 'KeyL');
assert.equal(input.getContextBindings('ship-topdown').focus, 'KeyK', 'ship Focus precision action must have a contextual default');
assert.equal(CONTROL_PROFILE_VISIBLE_ACTIONS['ship-topdown'].includes('focus'), true, 'ship Focus must be visible in contextual help');
assert.deepEqual(input.setContextBinding('ship-topdown', 'focus', 'KeyC'), { ok: true }, 'Focus must be independently remappable');
assert.equal(CONTROL_PROFILE_VISIBLE_ACTIONS['ship-topdown'].includes('bomb'), true);
assert.deepEqual(input.setContextBinding('ship-topdown', 'bomb', 'KeyP'), { ok: true });
dispatch('keydown', { code: 'KeyP', repeat: false });
assert.equal(input.edge('bomb'), true, 'ship bomb action must be independently remappable');
dispatch('keyup', { code: 'KeyP' });
assert.equal(input.getContextBindings('platformer').left, 'KeyZ', 'ship profile remapping must not alter platformer movement');

input.setContext('platformer');
dispatch('keydown', { code: 'KeyW', repeat: false });
assert.equal(input.edge('aimUp'), true, 'platformer W remains vertical aim');
assert.equal(input.edge('moveUp'), false, 'platformer does not inherit top-down movement');
dispatch('keyup', { code: 'KeyW' });

const persisted = JSON.parse(storage.get('brumaflor-controls-context-v1'));
assert.equal(persisted.topdown.moveUp, 'Numpad8');
assert.equal(input.setContext('not-a-mode'), false);

console.log('PASS: contextual remappable controls preserve platformer bindings, release stale keys and isolate modality profiles');
