const finite = value => typeof value === 'number' && Number.isFinite(value);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const approach = (value, target, amount) => value < target ? Math.min(target, value + amount) : Math.max(target, value - amount);

export function createSpacecraftBody(options = {}) {
  const positive = (v, fallback) => finite(v) && v > 0 ? v : fallback;
  return {
    x: finite(options.x) ? options.x : 0, y: finite(options.y) ? options.y : 0,
    w: positive(options.w, 24), h: positive(options.h, 32),
    vx: finite(options.vx) ? options.vx : 0, vy: finite(options.vy) ? options.vy : 0,
    speed: positive(options.speed, 260), acceleration: positive(options.acceleration, 1200),
    drag: finite(options.drag) && options.drag >= 0 ? options.drag : 5,
    maxSpeed: positive(options.maxSpeed, 420), health: positive(options.health, 100), maxHealth: positive(options.maxHealth, 100),
  };
}

export function stepSpacecraftPhysics(ship, input = {}, dt, world = {}) {
  if (!ship || ![ship.x, ship.y, ship.w, ship.h, ship.vx, ship.vy].every(finite)) throw new TypeError('Spacecraft state is invalid.');
  if (!finite(dt) || dt < 0) throw new TypeError('Spacecraft delta time must be finite and non-negative.');
  const elapsed = Math.min(dt, 0.25);
  let dx = clamp(finite(input.x) ? input.x : 0, -1, 1);
  let dy = clamp(finite(input.y) ? input.y : 0, -1, 1);
  const magnitude = Math.hypot(dx, dy);
  if (magnitude > 1) { dx /= magnitude; dy /= magnitude; }
  const steps = Math.max(1, Math.ceil(elapsed / (1 / 120)));
  const step = elapsed / steps;
  const solids = Array.isArray(world.solids) ? world.solids.filter(s => s && [s.x, s.y, s.w, s.h].every(finite)) : [];
  const bounds = world.bounds && [world.bounds.width, world.bounds.height].every(finite) ? world.bounds : null;
  for (let i = 0; i < steps; i += 1) {
    if (dx || dy) {
      ship.vx = approach(ship.vx, dx * ship.speed, ship.acceleration * step);
      ship.vy = approach(ship.vy, dy * ship.speed, ship.acceleration * step);
    } else {
      const damping = Math.exp(-ship.drag * step);
      ship.vx *= damping; ship.vy *= damping;
    }
    ship.vx = clamp(ship.vx, -ship.maxSpeed, ship.maxSpeed);
    ship.vy = clamp(ship.vy, -ship.maxSpeed, ship.maxSpeed);
    const oldX = ship.x; ship.x += ship.vx * step;
    for (const solid of solids) if (overlap(ship, solid)) { ship.x = oldX; ship.vx = 0; break; }
    const oldY = ship.y; ship.y += ship.vy * step;
    for (const solid of solids) if (overlap(ship, solid)) { ship.y = oldY; ship.vy = 0; break; }
    if (bounds) {
      ship.x = clamp(ship.x, 0, Math.max(0, bounds.width - ship.w));
      ship.y = clamp(ship.y, 0, Math.max(0, bounds.height - ship.h));
    }
  }
  return ship;
}
