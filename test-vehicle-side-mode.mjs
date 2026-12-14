import assert from 'node:assert/strict';
import { createSideVehicle, stepSideVehiclePhysics } from './src/physics/vehicle-side-physics.js';
import { createVehicleSideMode } from './src/modes/vehicle-side-mode.js';

const car = createSideVehicle({ x: 0, y: 50, w: 40, h: 24, groundY: 180, gravity: 900, acceleration: 900, maxSpeed: 280 });
stepSideVehiclePhysics(car, {}, 0.25, { bounds: { width: 600, height: 240 } });
assert.ok(car.y > 50, 'gravity must pull the vehicle down');
stepSideVehiclePhysics(car, {}, 0.25, { bounds: { width: 600, height: 240 } });
assert.equal(car.grounded, true, 'vehicle must settle on floor');
assert.equal(car.vy, 0);
stepSideVehiclePhysics(car, { accelerate: true }, 0.3, { bounds: { width: 600, height: 240 } });
assert.ok(car.vx > 0);
stepSideVehiclePhysics(car, { brake: true }, 0.1, { bounds: { width: 600, height: 240 } });
assert.ok(car.vx < 280, 'braking must reduce horizontal speed');

const rampCar = createSideVehicle({ x: 55, y: 130, w: 30, h: 20, vx: 80, groundY: 230, gravity: 0 });
stepSideVehiclePhysics(rampCar, { accelerate: true }, 0.2, { ramps: [{ x: 50, w: 100, startY: 180, endY: 120 }] });
assert.ok(rampCar.y < 160, 'vehicle should follow rising ramp profile');

const mode = createVehicleSideMode({ vehicle: { x: 0, y: 80, groundY: 200 }, bounds: { width: 600, height: 300 }, qa: true });
await mode.prepare({ id: 'qa-car-side', mode: 'vehicle-side', archetype: 'escape' }, {});
await mode.enter();
mode.update(0.1, { held: action => action === 'accelerate', edge: () => false });
assert.ok(mode.state.vehicle.vx > 0);
const snapshot = mode.serialize();
await mode.restore(snapshot);
assert.equal(mode.state.vehicle.x, snapshot.vehicle.x);
await mode.pause();
const x = mode.state.vehicle.x;
mode.update(0.2, { held: () => true, edge: () => false });
assert.equal(mode.state.vehicle.x, x);

const armedSideCar = createVehicleSideMode({ vehicle: { x: 0, y: 150, groundY: 200 }, bounds: { width: 600, height: 300 }, enemies: [{ id: 'target', x: 75, y: 145, w: 34, h: 40, health: 10 }] });
await armedSideCar.prepare({ id: 'qa-car-side-armed', mode: 'vehicle-side', archetype: 'escape' }, {});
await armedSideCar.enter();
armedSideCar.update(0.2, { held: action => action === 'accelerate' || action === 'fire', edge: () => false });
assert.equal(armedSideCar.state.enemies.length, 0, 'side vehicle must support mounted weapons');
console.log('PASS: side vehicle gravity, ramps, ground support, braking and mounted weapons');
