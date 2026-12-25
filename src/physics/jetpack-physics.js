const finite = value => typeof value === 'number' && Number.isFinite(value);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export function createJetpackBody(options = {}) {
  const positive = (value, fallback) => finite(value) && value > 0 ? value : fallback;
  const maxFuel = positive(options.maxFuel, 100);
  return {
    x: finite(options.x) ? options.x : 0, y: finite(options.y) ? options.y : 0,
    w: positive(options.w, 28), h: positive(options.h, 44),
    vx: finite(options.vx) ? options.vx : 0, vy: finite(options.vy) ? options.vy : 0,
    fuel: finite(options.fuel) ? clamp(options.fuel, 0, maxFuel) : maxFuel, maxFuel,
    thrust: positive(options.thrust, 1800), gravity: finite(options.gravity) && options.gravity >= 0 ? options.gravity : 900,
    fuelRate: positive(options.fuelRate, 28), rechargeRate: finite(options.rechargeRate) && options.rechargeRate >= 0 ? options.rechargeRate : 18,
    horizontalAcceleration: positive(options.horizontalAcceleration, 900), horizontalSpeed: positive(options.horizontalSpeed, 240),
    horizontalDrag: finite(options.horizontalDrag) && options.horizontalDrag >= 0 ? options.horizontalDrag : 5,
    maxSpeed: positive(options.maxSpeed, 900), floorY: finite(options.floorY) ? options.floorY : null,
    ceilingY: finite(options.ceilingY) ? options.ceilingY : 0,
    grounded: options.grounded === true,
  };
}

/** Independent jetpack flight physics: fuel, thrust, gravity, horizontal inertia and vertical bounds. */
export function stepJetpackPhysics(body, input = {}, dt, world = {}) {
  if (!body || ![body.x, body.y, body.w, body.h, body.vx, body.vy, body.fuel, body.maxFuel].every(finite)) throw new TypeError('Jetpack body is invalid.');
  if (!finite(dt) || dt < 0) throw new TypeError('Jetpack delta time must be finite and non-negative.');
  const elapsed = Math.min(dt, 0.25);
  const horizontal = clamp(finite(input.horizontal) ? input.horizontal : 0, -1, 1);
  const thrusting = input.thrust === true && body.fuel > 0;
  const steps = Math.max(1, Math.ceil(elapsed / (1 / 120)));
  const step = elapsed / steps;
  const solids = Array.isArray(world.solids) ? world.solids.filter(s => s && [s.x, s.y, s.w, s.h].every(finite) && s.w > 0 && s.h > 0) : [];
  const bounds = world.bounds && [world.bounds.width, world.bounds.height].every(finite) ? world.bounds : null;
  body.grounded = false;

  for (let index = 0; index < steps; index += 1) {
    const targetVx = horizontal * body.horizontalSpeed;
    if (horizontal !== 0) body.vx += clamp(targetVx - body.vx, -body.horizontalAcceleration * step, body.horizontalAcceleration * step);
    else body.vx *= Math.exp(-body.horizontalDrag * step);
    body.vy += body.gravity * step;
    if (thrusting && body.fuel > 0) {
      body.vy -= body.thrust * step;
      body.fuel = Math.max(0, body.fuel - body.fuelRate * step);
    }
    body.vx = clamp(body.vx, -body.maxSpeed, body.maxSpeed);
    body.vy = clamp(body.vy, -body.maxSpeed, body.maxSpeed);

    body.x += body.vx * step;
    for (const solid of solids) if (overlap(body, solid)) {
      body.x = body.vx > 0 ? solid.x - body.w : solid.x + solid.w;
      body.vx = 0;
    }
    body.y += body.vy * step;
    for (const solid of solids) if (overlap(body, solid)) {
      if (body.vy > 0) { body.y = solid.y - body.h; body.grounded = true; }
      else body.y = solid.y + solid.h;
      body.vy = 0;
    }
    if (finite(body.ceilingY) && body.y < body.ceilingY) { body.y = body.ceilingY; if (body.vy < 0) body.vy = 0; }
    if (finite(body.floorY) && body.y + body.h > body.floorY) { body.y = body.floorY - body.h; body.vy = 0; body.grounded = true; }
    if (bounds) {
      body.x = clamp(body.x, 0, Math.max(0, bounds.width - body.w));
      if (finite(bounds.height) && body.y + body.h > bounds.height) { body.y = bounds.height - body.h; body.vy = 0; body.grounded = true; }
    }
  }
  if (body.grounded && !thrusting) body.fuel = Math.min(body.maxFuel, body.fuel + body.rechargeRate * elapsed);
  return body;
}
