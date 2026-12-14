import { createSpacecraftBody, stepSpacecraftPhysics } from '../physics/spacecraft-physics.js';
import { segmentIntersectsAabb } from '../physics/collision-utils.js';
import { renderStageContent } from '../stages/stage-rendering.js';
const finite = value => typeof value === 'number' && Number.isFinite(value);
const clone = value => JSON.parse(JSON.stringify(value));
const held = (input, action) => typeof input?.held === 'function' && input.held(action);

export function createSpacecraftMode({ modeId, orientation, defaults = {} } = {}) {
  if (!['ship-side', 'ship-topdown'].includes(modeId) || !['horizontal', 'vertical'].includes(orientation)) throw new TypeError('Invalid spacecraft mode configuration.');
  let definition = null; let services = {}; let state = null; let paused = false;
  const forwardVector = orientation === 'horizontal' ? { x: 1, y: 0 } : { x: 0, y: -1 };
  return {
    get state() { return state; },
    async prepare(stage, supplied = {}) { definition = clone({ ...defaults, ...stage }); services = supplied; return true; },
    async enter() {
      const config = definition ?? defaults;
      state = { mode: modeId, stageId: config.id ?? `unnamed-${modeId}`, status: 'running', elapsed: 0,
        orientation, bounds: clone(config.bounds ?? { width: 960, height: 540 }), solids: clone(config.solids ?? []),
        ship: createSpacecraftBody(config.ship ?? {}), projectiles: [], enemies: clone(config.enemies ?? []),
        fireCooldown: 0, scrollX: 0, scrollY: 0, score: 0, wave: 0 };
      paused = false; return true;
    },
    update(dt, input) {
      if (!state || paused || state.status !== 'running') return false;
      if (!finite(dt) || dt < 0) throw new TypeError('Spacecraft mode delta time must be finite and non-negative.');
      const elapsed = Math.min(dt, 0.25);
      const x = (held(input, 'moveRight') ? 1 : 0) - (held(input, 'moveLeft') ? 1 : 0);
      const y = (held(input, 'moveDown') ? 1 : 0) - (held(input, 'moveUp') ? 1 : 0);
      stepSpacecraftPhysics(state.ship, { x, y }, elapsed, { bounds: state.bounds, solids: state.solids });
      const scrollSpeed = finite(definition.scrollSpeed) ? Math.max(0, definition.scrollSpeed) : 100;
      if (orientation === 'horizontal') state.scrollX += scrollSpeed * elapsed;
      else state.scrollY += scrollSpeed * elapsed;
      state.fireCooldown = Math.max(0, state.fireCooldown - elapsed);
      if (held(input, 'fire') && state.fireCooldown === 0) {
        const cx = state.ship.x + state.ship.w / 2; const cy = state.ship.y + state.ship.h / 2;
        const speed = finite(definition.projectileSpeed) ? definition.projectileSpeed : 600;
        state.projectiles.push({ x: cx, y: cy, vx: forwardVector.x * speed, vy: forwardVector.y * speed, life: 2, damage: definition.projectileDamage ?? 10 });
        state.fireCooldown = finite(definition.fireRate) && definition.fireRate > 0 ? 1 / definition.fireRate : 0.12;
      }
      for (const projectile of state.projectiles) {
        const oldX = projectile.x; const oldY = projectile.y;
        projectile.x += projectile.vx * elapsed; projectile.y += projectile.vy * elapsed; projectile.life -= elapsed;
        const hit = state.enemies.find(enemy => enemy.health > 0 && segmentIntersectsAabb({ x: oldX, y: oldY }, projectile, enemy));
        if (hit) { hit.health -= projectile.damage; projectile.life = 0; if (hit.health <= 0) state.score += hit.reward ?? 100; }
      }
      state.projectiles = state.projectiles.filter(p => p.life > 0 && p.x >= 0 && p.y >= 0 && p.x <= state.bounds.width && p.y <= state.bounds.height);
      state.enemies = state.enemies.filter(enemy => enemy.health > 0);
      state.elapsed += elapsed;
      if (state.ship.health <= 0) state.status = 'defeat';
      if (definition.requireAllEnemiesDefeated && state.enemies.length === 0) state.status = 'victory';
      services.onModeUpdate?.(state, elapsed);
      return true;
    },
    render(renderer) { return renderStageContent({ modeId, state, definition, renderer, services }); },
    pause() { if (!state || paused) return false; paused = true; return true; },
    resume() { if (!state || !paused) return false; paused = false; return true; },
    serialize() { return state ? clone(state) : null; },
    async restore(snapshot) { if (!snapshot || snapshot.mode !== modeId || !snapshot.ship || !finite(snapshot.ship.x)) throw new TypeError(`Invalid ${modeId} snapshot.`); state = clone(snapshot); paused = false; return true; },
    async exit() { if (state) state.status = 'exited'; paused = true; return true; },
    async dispose() { state = null; definition = null; services = {}; paused = false; return true; },
  };
}
