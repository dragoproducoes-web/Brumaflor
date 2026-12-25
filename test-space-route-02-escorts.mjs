import assert from 'node:assert/strict';
import {
  createSpaceEscortState,
  collectSpaceElemental,
  interceptSpaceEscortDamage,
  updateSpaceEscorts,
  getSpaceEscortStatus,
} from './src/space/space-route-02-escorts.js';

const escorts = createSpaceEscortState();
assert.equal(escorts.units.length, 2, 'the ship has exactly two elemental escort slots');
assert.deepEqual(escorts.units, [null, null], 'escorts begin locked until elementals are captured');

const first = collectSpaceElemental(escorts, 'elemental-cislunar', { x:468, y:420, w:30, h:38 });
assert.deepEqual(first, { collected: true, activated: true, overflow: false, escortId: 'escort-1' });
const duplicate = collectSpaceElemental(escorts, 'elemental-cislunar');
assert.deepEqual(duplicate, { collected: false, activated: false, overflow: false, escortId: null }, 'the same elemental cannot be collected twice');
const second = collectSpaceElemental(escorts, 'elemental-vacuum-garden', { x:468, y:420, w:30, h:38 });
assert.deepEqual(second, { collected: true, activated: true, overflow: false, escortId: 'escort-2' });
const overflow = collectSpaceElemental(escorts, 'elemental-singularity');
assert.deepEqual(overflow, { collected: true, activated: false, overflow: true, escortId: null }, 'extra elementals must not create a third escort');

assert.equal(escorts.units[0].entrySide, 'left');
assert.equal(escorts.units[1].entrySide, 'right');
escorts.units.forEach(unit => { unit.arrivalTimer = 0; unit.arrived = true; });
for (let hit = 1; hit <= 4; hit++) {
  const result = interceptSpaceEscortDamage(escorts);
  assert.equal(result.absorbed, true, `escort shield absorbs hit ${hit}`);
}
assert.deepEqual(getSpaceEscortStatus(escorts).map(unit => unit.integrity), [0, 0], 'each escort absorbs exactly two impacts');
assert.equal(interceptSpaceEscortDamage(escorts).absorbed, false, 'a destroyed escort cannot absorb a fifth impact');
assert.equal(getSpaceEscortStatus(escorts).length, 2, 'destroyed slots remain destroyed rather than respawning');

const firing = createSpaceEscortState();
collectSpaceElemental(firing, 'elemental-test', { x:468, y:420, w:30, h:38 });
const player = { x: 468, y: 420, screenY: 420, w: 30, h: 38 };
const hostile = { id: 'hostile-near', x: 450, y: 260, w: 28, h: 28, health: 10 };
const neutral = { id: 'whale-neutral', x: 470, y: 260, w: 80, h: 80, health: 100, neutralUntilProvoked: true, provoked: false };
const destroyed = { id: 'hostile-dead', x: 460, y: 280, w: 28, h: 28, health: 0 };
firing.units[0].arrivalTimer=0; firing.units[0].arrived=true; firing.units[0].fireCooldown=0;
const shots = [];
updateSpaceEscorts(firing, player, [neutral, destroyed, hostile], 1 / 60, (unit, target) => shots.push({ unit, target }));
assert.equal(shots.length, 1, 'one active escort fires one automatic shot when ready');
assert.equal(shots[0].target.id, 'hostile-near', 'autofire chooses a valid hostile and excludes neutral/dead units');
assert.ok(Number.isFinite(firing.units[0].x) && Number.isFinite(firing.units[0].y), 'escort orbit coordinates remain finite');

const noTarget = createSpaceEscortState();
collectSpaceElemental(noTarget, 'elemental-only', { x:468, y:420, w:30, h:38 });
noTarget.units[0].arrivalTimer=0; noTarget.units[0].arrived=true;
const noTargetShots = [];
updateSpaceEscorts(noTarget, player, [neutral, destroyed], 1, (...args) => noTargetShots.push(args));
assert.equal(noTargetShots.length, 0, 'escort does not fire at neutral or destroyed entities');

console.log('PASS: two elemental escorts, four damage interceptions, no respawn, deterministic auto-fire target filtering');
