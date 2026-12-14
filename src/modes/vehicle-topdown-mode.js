import { createTopdownVehicle, stepTopdownVehiclePhysics } from '../physics/vehicle-topdown-physics.js';
import { segmentIntersectsAabb } from '../physics/collision-utils.js';
import { renderStageContent } from '../stages/stage-rendering.js';
const finite = value => typeof value === 'number' && Number.isFinite(value);
const clone = value => JSON.parse(JSON.stringify(value));
const held = (input, action) => typeof input?.held === 'function' && input.held(action);
const edge = (input, action) => typeof input?.edge === 'function' && input.edge(action);

export function createVehicleTopdownMode(defaults = {}) {
  let definition = null; let services = {}; let state = null; let paused = false;
  return {
    get state() { return state; },
    async prepare(stage, supplied = {}) { definition = clone({ ...defaults, ...stage }); services = supplied; return true; },
    async enter() {
      const config = definition ?? defaults;
      state = { mode: 'vehicle-topdown', stageId: config.id ?? 'unnamed-vehicle-topdown', status: 'running', elapsed: 0,
        bounds: clone(config.bounds ?? { width: 960, height: 540 }), solids: clone(config.solids ?? []),
        vehicle: createTopdownVehicle(config.vehicle ?? {}), enemies: (config.enemies ?? []).map(enemy => ({ ...clone(enemy), health: finite(enemy.health) ? enemy.health : 20 })),
        projectiles: [], fireCooldown: 0, score: 0 };
      paused = false; return true;
    },
    update(dt, input) {
      if (!state || paused || state.status !== 'running') return false;
      if (!finite(dt) || dt < 0) throw new TypeError('Vehicle top-down delta time must be finite and non-negative.');
      const elapsed = Math.min(dt, 0.25);
      stepTopdownVehiclePhysics(state.vehicle, {
        accelerate: held(input, 'accelerate'), brake: held(input, 'brake'),
        steerLeft: held(input, 'steerLeft'), steerRight: held(input, 'steerRight'),
      }, elapsed, { bounds: state.bounds, solids: state.solids });
      state.fireCooldown = Math.max(0, state.fireCooldown - elapsed);
      if ((held(input, 'fire') || edge(input, 'fire')) && state.fireCooldown === 0) {
        const x = state.vehicle.x + state.vehicle.w / 2; const y = state.vehicle.y + state.vehicle.h / 2;
        const speed = finite(definition.projectileSpeed) ? definition.projectileSpeed : 560;
        state.projectiles.push({ x, y, vx: Math.cos(state.vehicle.heading) * speed, vy: Math.sin(state.vehicle.heading) * speed, life: 1.2, damage: definition.projectileDamage ?? 10 });
        state.fireCooldown = finite(definition.fireRate) && definition.fireRate > 0 ? 1 / definition.fireRate : 0.22;
      }
      for (const projectile of state.projectiles) {
        const start = { x: projectile.x, y: projectile.y };
        projectile.x += projectile.vx * elapsed; projectile.y += projectile.vy * elapsed; projectile.life -= elapsed;
        const hit = state.enemies.find(enemy => enemy.health > 0 && segmentIntersectsAabb(start, projectile, enemy));
        if (hit) { hit.health -= projectile.damage; projectile.life = 0; if (hit.health <= 0) state.score += hit.reward ?? 100; }
      }
      state.projectiles = state.projectiles.filter(p => p.life > 0 && p.x >= 0 && p.y >= 0 && p.x <= state.bounds.width && p.y <= state.bounds.height);
      state.enemies = state.enemies.filter(enemy => enemy.health > 0);
      state.elapsed += elapsed;
      if (state.vehicle.health <= 0) state.status = 'defeat';
      if (state.enemies.length === 0 && definition.requireAllEnemiesDefeated) state.status = 'victory';
      services.onModeUpdate?.(state, elapsed);
      return true;
    },
    render(renderer) { return renderStageContent({ modeId: 'vehicle-topdown', state, definition, renderer, services }); },
    pause() { if (!state || paused) return false; paused = true; return true; },
    resume() { if (!state || !paused) return false; paused = false; return true; },
    serialize() { return state ? clone(state) : null; },
    async restore(snapshot) { if (!snapshot || snapshot.mode !== 'vehicle-topdown' || !snapshot.vehicle || !finite(snapshot.vehicle.x)) throw new TypeError('Invalid top-down vehicle snapshot.'); state = clone(snapshot); paused = false; return true; },
    async exit() { if (state) state.status = 'exited'; paused = true; return true; },
    async dispose() { state = null; definition = null; services = {}; paused = false; return true; },
  };
}
