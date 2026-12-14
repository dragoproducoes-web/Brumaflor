const finite = value => typeof value === 'number' && Number.isFinite(value);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const approach = (value, target, delta) => value < target ? Math.min(target, value + delta) : Math.max(target, value - delta);

export function createSideVehicle(options = {}) {
  const positive = (v, fallback) => finite(v) && v > 0 ? v : fallback;
  return {
    x: finite(options.x) ? options.x : 0, y: finite(options.y) ? options.y : 0,
    w: positive(options.w, 46), h: positive(options.h, 26),
    vx: finite(options.vx) ? options.vx : 0, vy: finite(options.vy) ? options.vy : 0,
    acceleration: positive(options.acceleration, 420), braking: positive(options.braking, 800),
    maxSpeed: positive(options.maxSpeed, 300), reverseSpeed: positive(options.reverseSpeed, 70),
    gravity: finite(options.gravity) && options.gravity >= 0 ? options.gravity : 900,
    drag: finite(options.drag) && options.drag >= 0 ? options.drag : 2.4,
    jumpImpulse: positive(options.jumpImpulse, 340), groundY: finite(options.groundY) ? options.groundY : 200,
    grounded: options.grounded === true, health: positive(options.health, 100), maxHealth: positive(options.maxHealth, 100),
  };
}

export function stepSideVehiclePhysics(vehicle, controls = {}, dt, world = {}) {
  if (!vehicle || ![vehicle.x, vehicle.y, vehicle.w, vehicle.h, vehicle.vx, vehicle.vy].every(finite)) throw new TypeError('Side vehicle state is invalid.');
  if (!finite(dt) || dt < 0) throw new TypeError('Side vehicle delta time must be finite and non-negative.');
  const elapsed = Math.min(dt, 0.25);
  const steps = Math.max(1, Math.ceil(elapsed / (1 / 120)));
  const step = elapsed / steps;
  const solids = Array.isArray(world.solids) ? world.solids.filter(s => s && [s.x, s.y, s.w, s.h].every(finite)) : [];
  const ramps = Array.isArray(world.ramps) ? world.ramps.filter(r => r && [r.x, r.w, r.startY, r.endY].every(finite) && r.w > 0) : [];
  const floorY = finite(world.floorY) ? world.floorY : vehicle.groundY;
  const bounds = world.bounds && [world.bounds.width, world.bounds.height].every(finite) ? world.bounds : null;
  vehicle.grounded = false;

  for (let i = 0; i < steps; i += 1) {
    if (controls.accelerate) vehicle.vx = Math.min(vehicle.maxSpeed, vehicle.vx + vehicle.acceleration * step);
    else if (controls.brake) vehicle.vx = approach(vehicle.vx, vehicle.vx > 0 ? 0 : -vehicle.reverseSpeed, vehicle.braking * step);
    else vehicle.vx *= Math.exp(-vehicle.drag * step);
    if (controls.jump && vehicle.grounded) { vehicle.vy = -vehicle.jumpImpulse; vehicle.grounded = false; }
    vehicle.vy = Math.min(1200, vehicle.vy + vehicle.gravity * step);

    const oldX = vehicle.x; const oldY = vehicle.y;
    vehicle.x += vehicle.vx * step;
    for (const solid of solids) if (overlap(vehicle, solid)) { vehicle.x = oldX; vehicle.vx = 0; break; }
    vehicle.y += vehicle.vy * step;
    for (const solid of solids) if (overlap(vehicle, solid)) {
      if (vehicle.vy > 0) { vehicle.y = solid.y - vehicle.h; vehicle.grounded = true; }
      else vehicle.y = solid.y + solid.h;
      vehicle.vy = 0; break;
    }

    const centerX = vehicle.x + vehicle.w / 2;
    const ramp = ramps.find(r => centerX >= r.x && centerX <= r.x + r.w);
    const rampY = ramp ? ramp.startY + (ramp.endY - ramp.startY) * ((centerX - ramp.x) / ramp.w) : floorY;
    const surfaceY = Math.min(floorY, rampY);
    if (vehicle.y + vehicle.h >= surfaceY && vehicle.vy >= 0) {
      vehicle.y = surfaceY - vehicle.h; vehicle.vy = 0; vehicle.grounded = true;
    }
    if (bounds) {
      vehicle.x = clamp(vehicle.x, 0, Math.max(0, bounds.width - vehicle.w));
      if (vehicle.y + vehicle.h > bounds.height && !ramps.length) { vehicle.y = bounds.height - vehicle.h; vehicle.vy = 0; vehicle.grounded = true; }
    }
  }
  return vehicle;
}
