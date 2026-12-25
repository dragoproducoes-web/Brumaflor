import assert from 'node:assert/strict';
import { createSpaceTouchState, beginRightTouch, moveRightTouch, endRightTouch, readSpaceTouchFrame } from './src/space/spacecraft-touch-controls.js';

const shield = createSpaceTouchState();
assert.equal(beginRightTouch(shield, 1, 300, 300, 1000), true);
moveRightTouch(shield, 1, 220, 302);
endRightTouch(shield, 1, 220, 302, 1100);
assert.equal(readSpaceTouchFrame(shield).specialPressed, true, 'right-thumb swipe-left activates the temporary shield');
assert.equal(readSpaceTouchFrame(shield).switchWeapon, false, 'shield swipe does not trigger weapon cycling');

const weapon = createSpaceTouchState();
beginRightTouch(weapon, 2, 300, 300, 1000);
endRightTouch(weapon, 2, 300, 300, 1040);
beginRightTouch(weapon, 3, 302, 301, 1150);
endRightTouch(weapon, 3, 302, 301, 1190);
assert.equal(readSpaceTouchFrame(weapon).switchWeapon, true, 'two right-thumb taps still cycle to the next acquired weapon');
assert.equal(readSpaceTouchFrame(weapon).specialPressed, false);
console.log('PASS: right-thumb swipe-left shield and preserved double-tap weapon cycle');
