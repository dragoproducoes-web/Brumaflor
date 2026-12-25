import { validateInteractiveObject, INTERACTIVE_OBJECT_STATES } from './object-schema.js';

const finite = value => typeof value === 'number' && Number.isFinite(value);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const clonePlain = value => JSON.parse(JSON.stringify(value));

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function sweptAabb(moving, dx, dy, solid) {
  if (overlaps(moving, solid)) {
    const overlapX = Math.min(moving.x + moving.w - solid.x, solid.x + solid.w - moving.x);
    const overlapY = Math.min(moving.y + moving.h - solid.y, solid.y + solid.h - moving.y);
    return { time: 0, axis: Math.abs(dx) >= Math.abs(dy) || overlapX < overlapY ? 'x' : 'y' };
  }

  let xEntry = -Infinity;
  let xExit = Infinity;
  let yEntry = -Infinity;
  let yExit = Infinity;
  if (dx > 0) {
    xEntry = (solid.x - (moving.x + moving.w)) / dx;
    xExit = (solid.x + solid.w - moving.x) / dx;
  } else if (dx < 0) {
    xEntry = (solid.x + solid.w - moving.x) / dx;
    xExit = (solid.x - (moving.x + moving.w)) / dx;
  } else if (moving.x + moving.w <= solid.x || moving.x >= solid.x + solid.w) return null;

  if (dy > 0) {
    yEntry = (solid.y - (moving.y + moving.h)) / dy;
    yExit = (solid.y + solid.h - moving.y) / dy;
  } else if (dy < 0) {
    yEntry = (solid.y + solid.h - moving.y) / dy;
    yExit = (solid.y - (moving.y + moving.h)) / dy;
  } else if (moving.y + moving.h <= solid.y || moving.y >= solid.y + solid.h) return null;

  const entryTime = Math.max(xEntry, yEntry);
  const exitTime = Math.min(xExit, yExit);
  if (entryTime > exitTime || entryTime < 0 || entryTime > 1) return null;
  return { time: entryTime, axis: xEntry > yEntry ? 'x' : 'y' };
}

function distanceToRect(point, rect) {
  const nearestX = clamp(point.x, rect.x, rect.x + rect.w);
  const nearestY = clamp(point.y, rect.y, rect.y + rect.h);
  return Math.hypot(point.x - nearestX, point.y - nearestY);
}

const PERSISTENT_STATES = new Set(['broken', 'activated', 'consumed', 'anchored', 'charged']);

/** Independent interaction/physics service; it does not modify Player or World. */
export class ObjectManipulationSystem {
  #objects = new Map();
  #events = [];
  #heldId = null;
  #maxReach;
  #maxThrowStrength;
  #maxSpeed;
  #maxDelta;

  constructor(options = {}) {
    this.#maxReach = finite(options.maxReach) && options.maxReach > 0 ? options.maxReach : 112;
    this.#maxThrowStrength = finite(options.maxThrowStrength) && options.maxThrowStrength > 0 ? options.maxThrowStrength : 1200;
    this.#maxSpeed = finite(options.maxSpeed) && options.maxSpeed > 0 ? options.maxSpeed : 1100;
    this.#maxDelta = finite(options.maxDelta) && options.maxDelta > 0 ? options.maxDelta : 0.25;
  }

  get heldId() { return this.#heldId; }
  get size() { return this.#objects.size; }

  get(id) { return this.#objects.get(id) ?? null; }
  list() { return [...this.#objects.values()]; }

  register(definition) {
    const validation = validateInteractiveObject(definition);
    if (!validation.valid) throw new TypeError(`Invalid interactive object: ${validation.errors.join('; ')}`);
    if (this.#objects.has(definition.id)) throw new Error(`Interactive object '${definition.id}' is already registered.`);
    const capabilities = { ...definition.capabilities };
    const object = {
      ...clonePlain(definition),
      capabilities,
      physics: { gravity: 900, friction: 1.4, bounce: 0.28, maxSpeed: this.#maxSpeed, ...(definition.physics ?? {}) },
      shake: { chargeRate: 100, chargeThreshold: 100, maxEnergy: 100, decay: 18, ...(definition.shake ?? {}) },
      state: definition.state ?? (capabilities.grabbable ? 'available' : 'idle'),
      vx: 0, vy: 0, rotation: 0, energy: 0, shakeWindow: 0,
      chargeEventFired: false, lastThrowDamage: 0,
      collisionIds: new Set(), hitTargets: new Set(), hitMechanisms: new Set(),
    };
    this.#objects.set(object.id, object);
    return object;
  }

  findTarget(player, options = {}) {
    if (!player || ![player.x, player.y, player.w, player.h].every(finite)) return null;
    const reach = finite(options.maxReach) && options.maxReach >= 0 ? options.maxReach : this.#maxReach;
    const point = { x: player.x + player.w / 2, y: player.y + player.h / 2 };
    const candidates = [];
    for (const object of this.#objects.values()) {
      if (!object.capabilities.grabbable || ['broken', 'consumed', 'thrown', 'grabbed', 'held'].includes(object.state)) continue;
      if (!this.#isEnemyManipulable(object)) continue;
      const distance = distanceToRect(point, object);
      if (distance > reach) continue;
      if (typeof options.lineOfSight === 'function' && !options.lineOfSight(player, object)) continue;
      if (options.isOccluded === true) continue;
      candidates.push({ object, distance });
    }
    candidates.sort((a, b) => (b.object.interactionPriority ?? 0) - (a.object.interactionPriority ?? 0) || a.distance - b.distance || a.object.id.localeCompare(b.object.id));
    return candidates[0]?.object ?? null;
  }

  #isEnemyManipulable(object) {
    if (object.kind !== 'enemy') return true;
    if (object.boss) return false; // Bosses require a separate authored boss-specific mechanic.
    return object.manipulable === true && object.vulnerable === true;
  }

  grab(player, objectId = null, options = {}) {
    if (this.#heldId) return { ok: false, reason: 'already-holding-object' };
    const object = objectId ? this.#objects.get(objectId) : this.findTarget(player, options);
    if (!object) return { ok: false, reason: 'no-valid-target' };
    if (!object.capabilities.grabbable || !this.#isEnemyManipulable(object)) return { ok: false, reason: 'not-grabbable' };
    if (!['idle', 'available', 'anchored', 'activated', 'charged'].includes(object.state)) return { ok: false, reason: 'invalid-state' };
    if (!player || ![player.x, player.y, player.w, player.h].every(finite)) return { ok: false, reason: 'invalid-player' };
    if (distanceToRect({ x: player.x + player.w / 2, y: player.y + player.h / 2 }, object) > (options.maxReach ?? this.#maxReach)) return { ok: false, reason: 'out-of-reach' };
    if (typeof options.lineOfSight === 'function' && !options.lineOfSight(player, object)) return { ok: false, reason: 'occluded' };
    this.#heldId = object.id;
    object.state = 'held';
    object.vx = 0;
    object.vy = 0;
    object.collisionIds.clear();
    this.#events.push({ type: 'grabbed', objectId: object.id });
    return { ok: true, object };
  }

  release(reason = 'manual') {
    if (!this.#heldId) return { ok: false, reason: 'nothing-held' };
    const object = this.#objects.get(this.#heldId);
    const objectId = this.#heldId;
    this.#heldId = null;
    if (object && ['held', 'grabbed', 'shaking', 'charged'].includes(object.state)) {
      object.state = object.chargeEventFired ? 'charged' : 'available';
      object.vx = 0;
      object.vy = 0;
      object.shakeWindow = 0;
    }
    this.#events.push({ type: 'released', objectId, reason: String(reason) });
    return { ok: true, object: object ?? null };
  }

  shake(objectId, impulse, dt) {
    const object = this.#objects.get(objectId);
    if (!object || this.#heldId !== objectId) return { ok: false, reason: 'object-not-held' };
    if (!object.capabilities.shakeable) return { ok: false, reason: 'not-shakeable' };
    if (!finite(impulse) || !finite(dt) || dt < 0) return { ok: false, reason: 'invalid-impulse' };
    const intensity = clamp(Math.abs(impulse), 0, 1);
    const elapsed = Math.min(dt, this.#maxDelta);
    object.energy = clamp(object.energy + intensity * elapsed * object.shake.chargeRate, 0, object.shake.maxEnergy);
    object.state = object.chargeEventFired ? 'charged' : 'shaking';
    object.shakeWindow = 0.12;
    const chargedNow = !object.chargeEventFired && object.energy >= object.shake.chargeThreshold;
    if (chargedNow) {
      object.chargeEventFired = true;
      object.state = 'charged';
      this.#events.push({ type: 'charged', objectId, energy: object.energy });
    }
    this.#events.push({ type: 'shaken', objectId, energy: object.energy, charged: object.chargeEventFired });
    return { ok: true, energy: object.energy, charged: chargedNow };
  }

  throwObject(objectId, direction, strength = this.#maxThrowStrength) {
    const object = this.#objects.get(objectId);
    if (!object || this.#heldId !== objectId) return { ok: false, reason: 'object-not-held' };
    if (!object.capabilities.throwable) return { ok: false, reason: 'not-throwable' };
    if (!direction || !finite(direction.x) || !finite(direction.y) || !finite(strength) || strength < 0) {
      return { ok: false, reason: 'invalid-throw-vector' };
    }
    const magnitude = Math.hypot(direction.x, direction.y);
    if (magnitude < 1e-8) return { ok: false, reason: 'zero-direction' };
    const boundedStrength = clamp(strength, 0, this.#maxThrowStrength);
    const speed = clamp(boundedStrength / Math.max(0.1, object.mass), 0, object.physics.maxSpeed ?? this.#maxSpeed);
    object.vx = direction.x / magnitude * speed;
    object.vy = direction.y / magnitude * speed;
    object.lastThrowDamage = finite(object.throwDamage) ? Math.max(0, object.throwDamage) : Math.max(1, Math.round(boundedStrength / 180));
    object.state = 'thrown';
    object.shakeWindow = 0;
    object.hitTargets.clear();
    object.hitMechanisms.clear();
    object.collisionIds.clear();
    this.#heldId = null;
    this.#events.push({ type: 'thrown', objectId, vx: object.vx, vy: object.vy, strength: boundedStrength });
    return { ok: true, vx: object.vx, vy: object.vy };
  }

  update(dt, environment = {}) {
    if (!finite(dt) || dt < 0) throw new TypeError('Object manipulation delta time must be finite and non-negative.');
    const elapsed = Math.min(dt, this.#maxDelta);
    const steps = Math.max(1, Math.ceil(elapsed / (1 / 60)));
    const step = elapsed / steps;
    const held = this.#heldId ? this.#objects.get(this.#heldId) : null;
    if (held && environment.player) {
      const player = environment.player;
      const face = player.face === -1 ? -1 : 1;
      held.x = player.x + player.w / 2 + face * (player.w / 2 + held.w / 2 + 5) - held.w / 2;
      held.y = player.y + player.h / 2 - held.h / 2;
      if (held.state === 'shaking') {
        held.shakeWindow = Math.max(0, held.shakeWindow - elapsed);
        if (held.shakeWindow === 0 && !held.chargeEventFired) held.state = 'held';
      } else if (held.state !== 'charged') {
        held.energy = Math.max(0, held.energy - held.shake.decay * elapsed);
      }
    }

    const solids = Array.isArray(environment.solids) ? environment.solids.filter(s => s && [s.x, s.y, s.w, s.h].every(finite) && s.w > 0 && s.h > 0) : [];
    const targets = Array.isArray(environment.targets) ? environment.targets : [];
    const mechanisms = Array.isArray(environment.mechanisms) ? environment.mechanisms : [];
    const bounds = environment.bounds && [environment.bounds.width, environment.bounds.height].every(value => finite(value) && value > 0) ? environment.bounds : null;

    for (const object of this.#objects.values()) {
      if (object.state !== 'thrown') continue;
      const physics = object.physics;
      for (let index = 0; index < steps; index += 1) {
        const previousX = object.x;
        const previousY = object.y;
        const damping = Math.exp(-physics.friction * step);
        object.vx *= damping;
        object.vy = clamp(object.vy + physics.gravity * step, -this.#maxSpeed, this.#maxSpeed);
        const dx = object.vx * step;
        const dy = object.vy * step;
        object.x += dx;
        object.y += dy;
        const activeCollisions = new Set();
        let firstImpact = null;
        for (const solid of solids) {
          const hit = sweptAabb({ x: previousX, y: previousY, w: object.w, h: object.h }, dx, dy, solid);
          if (!hit) continue;
          if (!firstImpact || hit.time < firstImpact.hit.time) firstImpact = { solid, hit };
        }
        if (firstImpact) {
          const { solid, hit } = firstImpact;
          const solidId = String(solid.id ?? `${solid.x}:${solid.y}:${solid.w}:${solid.h}`);
          activeCollisions.add(solidId);
          if (!object.collisionIds.has(solidId)) this.#events.push({ type: 'impact', objectId: object.id, solidId, axis: hit.axis });
          object.x = previousX + dx * hit.time;
          object.y = previousY + dy * hit.time;
          if (hit.axis === 'x') {
            object.x = dx >= 0 ? solid.x - object.w - 0.001 : solid.x + solid.w + 0.001;
            object.vx = -object.vx * physics.bounce;
          } else {
            object.y = dy >= 0 ? solid.y - object.h - 0.001 : solid.y + solid.h + 0.001;
            object.vy = -object.vy * physics.bounce;
            if (Math.abs(object.vy) < 24) object.vy = 0;
          }
        }
        object.collisionIds = activeCollisions;
        if (bounds) {
          if (object.x < 0) { object.x = 0; object.vx = Math.abs(object.vx) * physics.bounce; }
          if (object.x + object.w > bounds.width) { object.x = bounds.width - object.w; object.vx = -Math.abs(object.vx) * physics.bounce; }
          if (object.y < 0) { object.y = 0; object.vy = Math.abs(object.vy) * physics.bounce; }
          if (object.y + object.h > bounds.height) { object.y = bounds.height - object.h; object.vy = -Math.abs(object.vy) * physics.bounce; if (Math.abs(object.vy) < 24) object.vy = 0; }
        }
        const travelledX = object.x - previousX;
        const travelledY = object.y - previousY;
        for (const target of targets) {
          if (!target?.id || ![target.x, target.y, target.w, target.h].every(finite) || object.hitTargets.has(target.id)) continue;
          if (!overlaps(object, target) && !sweptAabb({ x: previousX, y: previousY, w: object.w, h: object.h }, travelledX, travelledY, target)) continue;
          object.hitTargets.add(target.id);
          const damage = object.lastThrowDamage;
          this.#events.push({ type: 'hit', objectId: object.id, targetId: target.id, damage });
          environment.onHit?.(target, object, damage);
        }
        for (const mechanism of mechanisms) {
          if (!mechanism?.id || ![mechanism.x, mechanism.y, mechanism.w, mechanism.h].every(finite) || object.hitMechanisms.has(mechanism.id)) continue;
          if (!overlaps(object, mechanism) && !sweptAabb({ x: previousX, y: previousY, w: object.w, h: object.h }, travelledX, travelledY, mechanism)) continue;
          object.hitMechanisms.add(mechanism.id);
          this.#events.push({ type: 'mechanism-impact', objectId: object.id, mechanismId: mechanism.id });
          environment.onMechanismImpact?.(mechanism, object);
        }
      }
      object.rotation += object.vx * elapsed * 0.012;
      if (Math.hypot(object.vx, object.vy) < 18) {
        object.vx = 0;
        object.vy = 0;
        object.state = 'available';
        this.#events.push({ type: 'settled', objectId: object.id });
      }
    }
    return true;
  }

  drainEvents() {
    const events = this.#events.map(event => ({ ...event }));
    this.#events.length = 0;
    return events;
  }

  serialize() {
    return {
      version: 1,
      objects: [...this.#objects.values()].filter(object => object.persistent !== false).map(object => ({
        id: object.id,
        x: object.x,
        y: object.y,
        state: PERSISTENT_STATES.has(object.state) ? object.state : 'available',
        energy: clamp(object.energy, 0, object.shake.maxEnergy),
        durability: finite(object.durability) ? object.durability : null,
      })),
    };
  }

  restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object' || snapshot.version !== 1 || !Array.isArray(snapshot.objects)) {
      throw new TypeError('Unsupported object manipulation snapshot.');
    }
    this.release('restore');
    this.#events.length = 0;
    for (const saved of snapshot.objects) {
      const object = this.#objects.get(saved?.id);
      if (!object) continue;
      if (finite(saved.x)) object.x = saved.x;
      if (finite(saved.y)) object.y = saved.y;
      object.state = INTERACTIVE_OBJECT_STATES.includes(saved.state) && PERSISTENT_STATES.has(saved.state) ? saved.state : 'available';
      object.energy = finite(saved.energy) ? clamp(saved.energy, 0, object.shake.maxEnergy) : 0;
      if (finite(saved.durability) && finite(object.durability)) object.durability = Math.max(0, Math.min(object.durability, saved.durability));
      object.vx = 0; object.vy = 0; object.shakeWindow = 0;
      object.chargeEventFired = object.state === 'charged';
      object.hitTargets.clear(); object.hitMechanisms.clear(); object.collisionIds.clear();
    }
    return true;
  }
}
