import { createSideVehicle, stepSideVehiclePhysics } from '../physics/vehicle-side-physics.js';
import { segmentIntersectsAabb } from '../physics/collision-utils.js';
import { renderStageContent } from '../stages/stage-rendering.js';
const finite = value => typeof value === 'number' && Number.isFinite(value);
const clone = value => JSON.parse(JSON.stringify(value));
const held = (input, action) => typeof input?.held === 'function' && input.held(action);
const edge = (input, action) => typeof input?.edge === 'function' && input.edge(action);

export function createVehicleSideMode(defaults = {}) {
  let definition = null; let services = {}; let state = null; let paused = false;
  return {
    get state() { return state; },
    async prepare(stage, supplied = {}) { definition = clone({ ...defaults, ...stage }); services = supplied; return true; },
    async enter() {
      const config = definition ?? defaults;
      state = { mode: 'vehicle-side', stageId: config.id ?? 'unnamed-vehicle-side', status: 'running', elapsed: 0,
        bounds: clone(config.bounds ?? { width: 4800, height: 900 }), floorY: config.floorY, ramps: clone(config.ramps ?? []), solids: clone(config.solids ?? []),
        vehicle: createSideVehicle(config.vehicle ?? {}), enemies: (config.enemies ?? []).map(enemy => ({ ...clone(enemy), health: finite(enemy.health) ? enemy.health : 20 })),
        projectiles: [], fireCooldown: 0, score: 0 };
      paused = false; return true;
    },
    update(dt, input) {
      if (!state || paused || state.status !== 'running') return false;
      if (!finite(dt) || dt < 0) throw new TypeError('Vehicle side delta time must be finite and non-negative.');
      const elapsed = Math.min(dt, 0.25);
      stepSideVehiclePhysics(state.vehicle, { accelerate: held(input, 'accelerate'), brake: held(input, 'brake'), jump: edge(input, 'moveUp') }, elapsed,
        { bounds: state.bounds, floorY: state.floorY, ramps: state.ramps, solids: state.solids });
      state.fireCooldown = Math.max(0, state.fireCooldown - elapsed);
      if ((held(input, 'fire') || edge(input, 'fire')) && state.fireCooldown === 0) {
        const direction = state.vehicle.vx < -1 ? -1 : 1;
        const x = state.vehicle.x + (direction > 0 ? state.vehicle.w : 0);
        const y = state.vehicle.y + state.vehicle.h * 0.5;
        const speed = finite(definition.projectileSpeed) ? definition.projectileSpeed : 600;
        state.projectiles.push({ x, y, vx: direction * speed, vy: 0, life: 1.8, damage: definition.projectileDamage ?? 10 });
        state.fireCooldown = finite(definition.fireRate) && definition.fireRate > 0 ? 1 / definition.fireRate : 0.2;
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
    render(renderer) { return renderStageContent({ modeId: 'vehicle-side', state, definition, renderer, services }); },
    pause() { if (!state || paused) return false; paused = true; return true; },
    resume() { if (!state || !paused) return false; paused = false; return true; },
    serialize() { return state ? clone(state) : null; },
    async restore(snapshot) { if (!snapshot || snapshot.mode !== 'vehicle-side' || !snapshot.vehicle || !finite(snapshot.vehicle.x)) throw new TypeError('Invalid side vehicle snapshot.'); state = clone(snapshot); paused = false; return true; },
    async exit() { if (state) state.status = 'exited'; paused = true; return true; },
    async dispose() { state = null; definition = null; services = {}; paused = false; return true; },
  };
}
