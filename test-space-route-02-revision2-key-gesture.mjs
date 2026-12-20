import assert from 'node:assert/strict';
import { createSpaceKeyboardGestureState, registerSpaceFocusTap } from './src/space/spacecraft-touch-controls.js';

const keyboard=createSpaceKeyboardGestureState();
assert.equal(registerSpaceFocusTap(keyboard,1000,false),false,'first K press only starts the double-tap window');
assert.equal(registerSpaceFocusTap(keyboard,1100,true),false,'OS key-repeat never triggers the shield');
assert.equal(registerSpaceFocusTap(keyboard,1240,false),true,'second distinct K press activates the shield');
assert.equal(registerSpaceFocusTap(keyboard,1800,false),false,'a late K press starts a new pair');
assert.equal(registerSpaceFocusTap(keyboard,2200,false),false,'expired tap pairs do not activate');
const next=createSpaceKeyboardGestureState();
assert.equal(registerSpaceFocusTap(next,10,false),false);
assert.equal(registerSpaceFocusTap(next,300,false),true,'a valid pair is accepted at the edge of the window');
console.log('PASS: K double-press gesture is deterministic and ignores key repeat');
