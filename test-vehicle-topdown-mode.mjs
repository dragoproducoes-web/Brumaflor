import assert from 'node:assert/strict';
import { createTopdownVehicle, stepTopdownVehiclePhysics } from './src/physics/vehicle-topdown-physics.js';
import { createVehicleTopdownMode } from './src/modes/vehicle-topdown-mode.js';

const car = createTopdownVehicle({ x: 20, y: 20, w: 24, h: 40, acceleration: 900, maxSpeed: 300, steerRate: 2.8, minTurnSpeed: 15, drag: 0, traction: 1 });
stepTopdownVehiclePhysics(car, { accelerate: true }, 0.4, { bounds: { width: 400, height: 300 } });
assert.ok(car.speed > 200, 'accelerator must increase vehicle speed');
const beforeTurn = car.heading;
stepTopdownVehiclePhysics(car, { steerRight: true }, 0.3);
assert.ok(car.heading > beforeTurn, 'steering must turn the vehicle while moving');
assert.ok(Math.abs(car.vx) + Math.abs(car.vy) > 0);

const stopped = createTopdownVehicle({ speed: 0, vx: 0, vy: 0, heading: 0, minTurnSpeed: 20 });
stepTopdownVehiclePhysics(stopped, { steerRight: true }, 0.5);
assert.equal(stopped.heading, 0, 'vehicle must not spin in place at low speed');
stepTopdownVehiclePhysics(stopped, { accelerate: true }, 0.5);
assert.ok(stopped.speed > 0);
stepTopdownVehiclePhysics(stopped, { brake: true }, 0.2);
assert.ok(stopped.speed < 0.5 * stopped.maxSpeed, 'braking must reduce forward speed');

const obstacleCar = createTopdownVehicle({ x: 0, y: 50, w: 20, h: 30, speed: 300, maxSpeed: 300, acceleration: 3000, drag: 0, traction: 1 });
stepTopdownVehiclePhysics(obstacleCar, { accelerate: true }, 0.5, { solids: [{ id: 'barrier', x: 60, y: 40, w: 4, h: 50 }], bounds: { width: 200, height: 100 } });
assert.ok(obstacleCar.x + obstacleCar.w <= 60.001, 'vehicle must collide with barriers');

const mode = createVehicleTopdownMode({ vehicle: { x: 30, y: 30 }, bounds: { width: 400, height: 300 }, qa: true });
await mode.prepare({ id: 'qa-car-top', mode: 'vehicle-topdown', archetype: 'time-trial' }, {});
await mode.enter();
mode.update(0.1, { held: action => action === 'accelerate' || action === 'steerRight', edge: () => false });
assert.ok(mode.state.vehicle.speed > 0 && mode.state.vehicle.heading > 0);
const saved = mode.serialize();
await mode.restore(saved);
assert.equal(mode.state.vehicle.speed, saved.vehicle.speed);

const armedCar = createVehicleTopdownMode({ vehicle: { x: 30, y: 30, heading: 0 }, bounds: { width: 400, height: 300 }, enemies: [{ id: 'target', x: 100, y: 45, w: 30, h: 40, health: 10 }] });
await armedCar.prepare({ id: 'qa-car-top-armed', mode: 'vehicle-topdown', archetype: 'exploration' }, {});
await armedCar.enter();
armedCar.update(0.2, { held: action => action === 'accelerate' || action === 'fire', edge: () => false });
assert.equal(armedCar.state.enemies.length, 0, 'top-down vehicle must support mounted weapons');
console.log('PASS: top-down vehicle physics, steering, collision, mounted weapons and snapshot');
