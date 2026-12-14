const finite = value => typeof value === 'number' && Number.isFinite(value);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const approach = (value, target, amount) => value < target ? Math.min(target, value + amount) : Math.max(target, value - amount);

export function createTopdownBody(options = {}) {
  const positive = (value, fallback) => finite(value) && value > 0 ? value : fallback;
  return {
    x: finite(options.x) ? options.x : 0,
    y: finite(options.y) ? options.y : 0,
    w: positive(options.w, 28), h: positive(options.h, 28),
    vx: finite(options.vx) ? options.vx : 0,
    vy: finite(options.vy) ? options.vy : 0,
    speed: positive(options.speed, 220),
    acceleration: positive(options.acceleration, 1400),
    drag: finite(options.drag) && options.drag >= 0 ? options.drag : 9,
    maxHealth: positive(options.maxHealth, 100),
    health: finite(options.health) ? clamp(options.health, 0, positive(options.maxHealth, 100)) : positive(options.maxHealth, 100),
    facing: finite(options.facing) ? options.facing : 0,
  };
}

/** Top-down acceleration, diagonal normalization, axis-separated collision and world bounds. */
export function stepTopdownPhysics(body, input = {}, dt, world = {}) {
  if (!body || ![body.x, body.y, body.w, body.h, body.vx, body.vy].every(finite)) throw new TypeError('Top-down body must have finite geometry and velocity.');
  if (!finite(dt) || dt < 0) throw new TypeError('Top-down delta time must be finite and non-negative.');
  const elapsed = Math.min(dt, 0.25);
  const rawX = clamp(finite(input.x) ? input.x : 0, -1, 1);
  const rawY = clamp(finite(input.y) ? input.y : 0, -1, 1);
  const magnitude = Math.hypot(rawX, rawY);
  const directionX = magnitude > 1 ? rawX / magnitude : rawX;
  const directionY = magnitude > 1 ? rawY / magnitude : rawY;
  const steps = Math.max(1, Math.ceil(elapsed / (1 / 120)));
  const step = elapsed / steps;
  const solids = Array.isArray(world.solids) ? world.solids.filter(s => s && [s.x, s.y, s.w, s.h].every(finite) && s.w > 0 && s.h > 0) : [];
  const bounds = world.bounds && [world.bounds.width, world.bounds.height].every(value => finite(value) && value > 0) ? world.bounds : null;

  for (let index = 0; index < steps; index += 1) {
    if (magnitude > 0) {
      const desiredX = directionX * body.speed;
      const desiredY = directionY * body.speed;
      body.vx = approach(body.vx, desiredX, body.acceleration * step);
      body.vy = approach(body.vy, desiredY, body.acceleration * step);
      if (Math.abs(directionX) > 0.001) body.facing = Math.atan2(directionY, directionX);
    } else {
      const damping = Math.exp(-body.drag * step);
      body.vx *= damping;
      body.vy *= damping;
      if (Math.abs(body.vx) < 0.01) body.vx = 0;
      if (Math.abs(body.vy) < 0.01) body.vy = 0;
    }

    body.x += body.vx * step;
    for (const solid of solids) {
      if (overlap(body, solid)) {
        body.x = body.vx > 0 ? solid.x - body.w : solid.x + solid.w;
        body.vx = 0;
      }
    }
    body.y += body.vy * step;
    for (const solid of solids) {
      if (overlap(body, solid)) {
        body.y = body.vy > 0 ? solid.y - body.h : solid.y + solid.h;
        body.vy = 0;
      }
    }
    if (bounds) {
      body.x = clamp(body.x, 0, Math.max(0, bounds.width - body.w));
      body.y = clamp(body.y, 0, Math.max(0, bounds.height - body.h));
    }
  }
  return body;
}
