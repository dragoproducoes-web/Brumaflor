import assert from 'node:assert/strict';
import { createSpacecraftBody, stepSpacecraftPhysics } from './src/physics/spacecraft-physics.js';
import { createShipSideMode } from './src/modes/ship-side-mode.js';
import { createShipTopdownMode } from './src/modes/ship-topdown-mode.js';

const body = createSpacecraftBody({ x: 30, y: 30, w: 20, h: 20, speed: 300, acceleration: 5000, drag: 0 });
stepSpacecraftPhysics(body, { x: 1, y: 1 }, 0.1, { bounds: { width: 200, height: 150 } });
assert.ok(Math.abs(Math.hypot(body.vx, body.vy) - 300) < 0.01, 'ship diagonal movement must be normalized');

const side = createShipSideMode({ ship: { x: 20, y: 50 }, bounds: { width: 240, height: 160 }, scrollSpeed: 80, qa: true, enemies: [{ id: 'target', x: 90, y: 48, w: 20, h: 20, health: 10 }] });
await side.prepare({ id: 'qa-ship-side', mode: 'ship-side', archetype: 'wave-combat' }, {});
await side.enter();
side.update(0.1, { held: action => action === 'moveRight' || action === 'fire', edge: () => false });
assert.ok(side.state.ship.x > 20 && side.state.scrollX > 0);
assert.equal(side.state.enemies.length, 0, 'forward shot must hit and destroy the configured target');
assert.ok(side.state.score > 0);
const sideSave = side.serialize();
await side.restore(sideSave);
assert.equal(side.state.scrollX, sideSave.scrollX);

const vertical = createShipTopdownMode({ ship: { x: 40, y: 80 }, bounds: { width: 240, height: 160 }, scrollSpeed: 100, qa: true });
await vertical.prepare({ id: 'qa-ship-top', mode: 'ship-topdown', archetype: 'wave-combat' }, {});
await vertical.enter();
vertical.update(0.1, { held: action => action === 'moveUp' || action === 'moveLeft' || action === 'fire', edge: () => false });
assert.ok(vertical.state.ship.x < 40 && vertical.state.ship.y < 80);
assert.ok(vertical.state.scrollY > 0, 'top-down shooter must scroll forward vertically');
assert.ok(vertical.state.projectiles.length > 0);
const verticalSave = vertical.serialize();
await vertical.restore(verticalSave);
await vertical.pause();
const y = vertical.state.ship.y;
vertical.update(0.1, { held: () => true, edge: () => false });
assert.equal(vertical.state.ship.y, y);
console.log('PASS: spacecraft diagonal normalization, lateral/vertical scrolling, firing, bounds, pause and state snapshots');
