const finite = value => typeof value === 'number' && Number.isFinite(value);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export function createTopdownVehicle(options = {}) {
  const positive = (v, fallback) => finite(v) && v > 0 ? v : fallback;
  return {
    x: finite(options.x) ? options.x : 0, y: finite(options.y) ? options.y : 0,
    w: positive(options.w, 30), h: positive(options.h, 48),
    heading: finite(options.heading) ? options.heading : 0, speed: finite(options.speed) ? options.speed : 0,
    vx: finite(options.vx) ? options.vx : 0, vy: finite(options.vy) ? options.vy : 0,
    acceleration: positive(options.acceleration, 520), brakeForce: positive(options.brakeForce, 900),
    reverseAcceleration: positive(options.reverseAcceleration, 260), maxSpeed: positive(options.maxSpeed, 320),
    reverseSpeed: positive(options.reverseSpeed, 100), steerRate: positive(options.steerRate, 2.6),
    minTurnSpeed: finite(options.minTurnSpeed) && options.minTurnSpeed >= 0 ? options.minTurnSpeed : 18,
    drag: finite(options.drag) && options.drag >= 0 ? options.drag : 1.5,
    traction: finite(options.traction) && options.traction >= 0 ? options.traction : 7,
    health: positive(options.health, 100), maxHealth: positive(options.maxHealth, 100),
    lastCollision: null,
  };
}

export function stepTopdownVehiclePhysics(vehicle, controls = {}, dt, world = {}) {
  if (!vehicle || ![vehicle.x, vehicle.y, vehicle.w, vehicle.h, vehicle.heading, vehicle.speed].every(finite)) throw new TypeError('Top-down vehicle state is invalid.');
  if (!finite(dt) || dt < 0) throw new TypeError('Vehicle delta time must be finite and non-negative.');
  const elapsed = Math.min(dt, 0.25);
  const steps = Math.max(1, Math.ceil(elapsed / (1 / 120)));
  const step = elapsed / steps;
  const solids = Array.isArray(world.solids) ? world.solids.filter(s => s && [s.x, s.y, s.w, s.h].every(finite)) : [];
  const bounds = world.bounds && [world.bounds.width, world.bounds.height].every(finite) ? world.bounds : null;
  vehicle.lastCollision = null;
  for (let i = 0; i < steps; i += 1) {
    if (controls.accelerate) vehicle.speed = Math.min(vehicle.maxSpeed, vehicle.speed + vehicle.acceleration * step);
    else if (controls.brake) {
      if (vehicle.speed > 0) vehicle.speed = Math.max(0, vehicle.speed - vehicle.brakeForce * step);
      else vehicle.speed = Math.max(-vehicle.reverseSpeed, vehicle.speed - vehicle.reverseAcceleration * step);
    } else vehicle.speed *= Math.exp(-vehicle.drag * step);

    const steer = (controls.steerRight ? 1 : 0) - (controls.steerLeft ? 1 : 0);
    if (steer && Math.abs(vehicle.speed) > vehicle.minTurnSpeed) {
      const speedFactor = clamp(Math.abs(vehicle.speed) / vehicle.maxSpeed, 0, 1);
      vehicle.heading += steer * vehicle.steerRate * Math.max(0.15, speedFactor) * Math.sign(vehicle.speed) * step;
    }
    const desiredVx = Math.cos(vehicle.heading) * vehicle.speed;
    const desiredVy = Math.sin(vehicle.heading) * vehicle.speed;
    const grip = 1 - Math.exp(-vehicle.traction * step);
    vehicle.vx += (desiredVx - vehicle.vx) * grip;
    vehicle.vy += (desiredVy - vehicle.vy) * grip;
    const oldX = vehicle.x; const oldY = vehicle.y;
    vehicle.x += vehicle.vx * step; vehicle.y += vehicle.vy * step;
    const obstacle = solids.find(s => overlap(vehicle, s));
    if (obstacle) {
      vehicle.x = oldX; vehicle.y = oldY; vehicle.speed *= 0.2; vehicle.vx = 0; vehicle.vy = 0;
      vehicle.lastCollision = obstacle.id ?? 'solid';
    }
    if (bounds) {
      vehicle.x = clamp(vehicle.x, 0, Math.max(0, bounds.width - vehicle.w));
      vehicle.y = clamp(vehicle.y, 0, Math.max(0, bounds.height - vehicle.h));
    }
  }
  return vehicle;
}
