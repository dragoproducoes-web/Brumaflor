import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import {
  createSpaceTouchState, beginLeftTouch, moveLeftTouch, endLeftTouch,
  beginRightTouch, moveRightTouch, endRightTouch, pressSpaceAuxAction,
  readSpaceTouchFrame,
} from './src/space/spacecraft-touch-controls.js';

const state = createSpaceTouchState();
beginLeftTouch(state, 1, 100, 100, 0);
moveLeftTouch(state, 1, 124, 100);
let frame = readSpaceTouchFrame(state);
assert.ok(Math.abs(frame.moveX - 0.4318181818) < 0.001, 'left thumb must provide proportional analog steering');
assert.equal(frame.moveY, 0);
endLeftTouch(state, 1, 124, 100, 50);
assert.equal(readSpaceTouchFrame(state).moveX, null, 'left analog axis must be inactive on release');

const directions = [
  { direction: 'left', x: -50, y: 0 },
  { direction: 'right', x: 50, y: 0 },
  { direction: 'up', x: 0, y: -50 },
  { direction: 'down', x: 0, y: 50 },
];
for (const item of directions) {
  const s = createSpaceTouchState();
  beginLeftTouch(s, 1, 100, 100, 0);
  endLeftTouch(s, 1, 100 + item.x, 100 + item.y, 40);
  assert.equal(readSpaceTouchFrame(s).dash, false, 'one flick alone must never dash');
  beginLeftTouch(s, 2, 100, 100, 100);
  endLeftTouch(s, 2, 100 + item.x, 100 + item.y, 140);
  frame = readSpaceTouchFrame(s);
  assert.equal(frame.dash, true, `matching flick pair must dash ${item.direction}`);
  assert.equal(frame.dashDirection, item.direction);
  assert.equal(readSpaceTouchFrame(s).dash, false, 'dash must be a one-frame edge');
}

const mismatch = createSpaceTouchState();
beginLeftTouch(mismatch, 1, 0, 0, 0); endLeftTouch(mismatch, 1, 50, 0, 30);
beginLeftTouch(mismatch, 2, 0, 0, 100); endLeftTouch(mismatch, 2, -50, 0, 130);
assert.equal(readSpaceTouchFrame(mismatch).dash, false, 'different directions must not combine');

const expired = createSpaceTouchState();
beginLeftTouch(expired, 1, 0, 0, 0); endLeftTouch(expired, 1, 50, 0, 30);
beginLeftTouch(expired, 2, 0, 0, 400); endLeftTouch(expired, 2, 50, 0, 430);
assert.equal(readSpaceTouchFrame(expired).dash, false, 'flicks outside the 280ms window must not combine');

const combat = createSpaceTouchState();
beginRightTouch(combat, 10, 400, 100, 0);
moveRightTouch(combat, 10, 400, 140);
assert.equal(readSpaceTouchFrame(combat).fire, true, 'downward drag must start continuous fire');
moveRightTouch(combat, 10, 400, 90);
frame = readSpaceTouchFrame(combat);
assert.equal(frame.fire, true, 'focus gesture must not cancel already-started fire');
assert.equal(frame.focus, true, 'upward movement after fire starts must activate focus');
moveRightTouch(combat, 10, 400, 130);
assert.equal(readSpaceTouchFrame(combat).fire, true, 'fire remains held until contact ends');
endRightTouch(combat, 10, 400, 130, 200);
frame = readSpaceTouchFrame(combat);
assert.equal(frame.fire, false);
assert.equal(frame.focus, false);

const focusOnly = createSpaceTouchState();
beginRightTouch(focusOnly, 20, 400, 100, 0);
moveRightTouch(focusOnly, 20, 400, 60);
assert.equal(readSpaceTouchFrame(focusOnly).focus, true, 'upward drag must activate focus without fire');
endRightTouch(focusOnly, 20, 400, 60, 100);
assert.equal(readSpaceTouchFrame(focusOnly).focus, false);

const weapon = createSpaceTouchState();
beginRightTouch(weapon, 30, 400, 100, 0); endRightTouch(weapon, 30, 400, 100, 100);
beginRightTouch(weapon, 31, 405, 102, 180); endRightTouch(weapon, 31, 405, 102, 250);
assert.equal(readSpaceTouchFrame(weapon).switchWeapon, true, 'two nearby short taps must switch weapon');
assert.equal(readSpaceTouchFrame(weapon).switchWeapon, false, 'weapon switch must be a one-frame edge');

const dragged = createSpaceTouchState();
beginRightTouch(dragged, 40, 400, 100, 0); moveRightTouch(dragged, 40, 430, 100); endRightTouch(dragged, 40, 430, 100, 100);
beginRightTouch(dragged, 41, 400, 100, 150); endRightTouch(dragged, 41, 400, 100, 200);
assert.equal(readSpaceTouchFrame(dragged).switchWeapon, false, 'a drag must invalidate double-tap switching');

const cancelled = createSpaceTouchState();
beginRightTouch(cancelled, 50, 400, 100, 0); moveRightTouch(cancelled, 50, 400, 140);
endRightTouch(cancelled, 50, 400, 140, 80, true);
assert.equal(readSpaceTouchFrame(cancelled).fire, false, 'cancelled pointer must release fire');

const auxiliary = createSpaceTouchState();
pressSpaceAuxAction(auxiliary, 'bomb');
pressSpaceAuxAction(auxiliary, 'special');
frame = readSpaceTouchFrame(auxiliary);
assert.equal(frame.bombPressed, true);
assert.equal(frame.specialPressed, true);
assert.equal(frame.fire, false, 'auxiliary actions must not activate combat gesture');
assert.equal(readSpaceTouchFrame(auxiliary).bombPressed, false, 'auxiliary actions are consumed once');
assert.equal(readSpaceTouchFrame(auxiliary).specialPressed, false, 'special action is consumed once');

const syntax = spawnSync(process.execPath, ['--check', 'src/space/space-route-02.js'], { encoding: 'utf8' });
assert.equal(syntax.status, 0, 'space route module must parse: ' + syntax.stderr);
const html = readFileSync('space-route-02.html', 'utf8');
assert.match(html, /id="space-touch-left-zone"/);
assert.match(html, /id="space-touch-right-zone"/);
assert.match(html, /data-space-action="bomb"/);
assert.match(html, /data-space-action="special"/);
assert.doesNotMatch(html, /data-control="boost"/, 'the touch UI must not expose a separate dash button');

console.log('PASS: spacecraft touch state machine — analog steering, four-way double-flick dash, combat gestures, weapon double-tap, cancellation and auxiliary isolation');
