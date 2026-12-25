import { createJetpackBody, stepJetpackPhysics } from '../physics/jetpack-physics.js';
import { segmentIntersectsAabb } from '../physics/collision-utils.js';
import { renderStageContent } from '../stages/stage-rendering.js';

const finite = value => typeof value === 'number' && Number.isFinite(value);
const clone = value => JSON.parse(JSON.stringify(value));
const held = (input, action) => typeof input?.held === 'function' && input.held(action);
const edge = (input, action) => typeof input?.edge === 'function' && input.edge(action);

export function createJetpackMode(defaults = {}) {
  let definition = null; let services = {}; let state = null; let paused = false;
  return {
    get state() { return state; },
    async prepare(stage, supplied = {}) { definition = clone({ ...defaults, ...stage }); services = supplied; return true; },
    async enter() {
      const config = definition ?? defaults;
      state = {
        mode: 'jetpack', stageId: config.id ?? 'unnamed-jetpack', status: 'running', elapsed: 0,
        bounds: clone(config.bounds ?? { width: 960, height: 540 }), solids: clone(config.solids ?? []),
        player: createJetpackBody(config.player ?? {}), enemies: (config.enemies ?? []).map(enemy => ({ ...clone(enemy), health: finite(enemy.health) ? enemy.health : 20 })),
        projectiles: [], aimAngle: 0, fireCooldown: 0, score: 0,
      };
      paused = false; return true;
    },
    update(dt, input) {
      if (!state || paused || state.status !== 'running') return false;
      if (!finite(dt) || dt < 0) throw new TypeError('Jetpack mode delta time must be finite and non-negative.');
      const elapsed = Math.min(dt, 0.25);
      const horizontal = (held(input, 'moveRight') ? 1 : 0) - (held(input, 'moveLeft') ? 1 : 0);
      stepJetpackPhysics(state.player, { horizontal, thrust: held(input, 'thrust') || held(input, 'jetpackThrust') }, elapsed, { bounds: state.bounds, solids: state.solids });
      if (input?.pointerAim && finite(input.pointerAim.x) && finite(input.pointerAim.y)) {
        state.aimAngle = Math.atan2(input.pointerAim.y - (state.player.y + state.player.h / 2), input.pointerAim.x - (state.player.x + state.player.w / 2));
      } else {
        const aimX = (held(input, 'aimRight') ? 1 : 0) - (held(input, 'aimLeft') ? 1 : 0);
        const aimY = (held(input, 'aimDown') ? 1 : 0) - (held(input, 'aimUp') ? 1 : 0);
        if (aimX || aimY) state.aimAngle = Math.atan2(aimY, aimX);
      }
      state.fireCooldown = Math.max(0, state.fireCooldown - elapsed);
      if ((held(input, 'fire') || edge(input, 'fire')) && state.fireCooldown === 0) {
        const cx = state.player.x + state.player.w / 2; const cy = state.player.y + state.player.h / 2;
        const speed = finite(definition.projectileSpeed) ? definition.projectileSpeed : 540;
        state.projectiles.push({ x: cx, y: cy, vx: Math.cos(state.aimAngle) * speed, vy: Math.sin(state.aimAngle) * speed, life: 1.5, damage: definition.projectileDamage ?? 10 });
        state.fireCooldown = finite(definition.fireRate) && definition.fireRate > 0 ? 1 / definition.fireRate : 0.18;
      }
      for (const projectile of state.projectiles) {
        const start = { x: projectile.x, y: projectile.y };
        projectile.x += projectile.vx * elapsed; projectile.y += projectile.vy * elapsed; projectile.life -= elapsed;
        const hit = state.enemies.find(enemy => enemy.health > 0 && segmentIntersectsAabb(start, projectile, enemy));
        if (hit) { hit.health -= projectile.damage; projectile.life = 0; if (hit.health <= 0) state.score += hit.reward ?? 100; }
      }
      state.projectiles = state.projectiles.filter(projectile => projectile.life > 0 && projectile.x >= 0 && projectile.y >= 0 && projectile.x <= state.bounds.width && projectile.y <= state.bounds.height);
      state.enemies = state.enemies.filter(enemy => enemy.health > 0);
      state.elapsed += elapsed;
      if (state.player.health <= 0) state.status = 'defeat';
      if (state.enemies.length === 0 && definition.requireAllEnemiesDefeated) state.status = 'victory';
      services.onModeUpdate?.(state, elapsed);
      return true;
    },
    render(renderer) { return renderStageContent({ modeId: 'jetpack', state, definition, renderer, services }); },
    pause() { if (!state || paused) return false; paused = true; return true; },
    resume() { if (!state || !paused) return false; paused = false; return true; },
    serialize() { return state ? clone(state) : null; },
    async restore(snapshot) { if (!snapshot || snapshot.mode !== 'jetpack' || !snapshot.player || !finite(snapshot.player.fuel)) throw new TypeError('Invalid jetpack snapshot.'); state = clone(snapshot); paused = false; return true; },
    async exit() { if (state) state.status = 'exited'; paused = true; return true; },
    async dispose() { state = null; definition = null; services = {}; paused = false; return true; },
  };
}
