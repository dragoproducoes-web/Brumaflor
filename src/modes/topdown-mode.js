import { createTopdownBody, stepTopdownPhysics } from '../physics/topdown-physics.js';
import { segmentIntersectsAabb } from '../physics/collision-utils.js';
import { ObjectManipulationSystem } from '../interactions/object-manipulation.js';
import { createInteractionActions } from '../interactions/interaction-actions.js';
import { renderStageContent } from '../stages/stage-rendering.js';

const finite = value => typeof value === 'number' && Number.isFinite(value);
const clone = value => JSON.parse(JSON.stringify(value));

function pressed(input, action) { return typeof input?.held === 'function' && input.held(action); }
function edge(input, action) { return typeof input?.edge === 'function' && input.edge(action); }

export function createTopdownMode(defaults = {}) {
  let definition = null;
  let services = {};
  let state = null;
  let paused = false;
  let interactionSystem = null;
  let interactionActions = null;

  function syncInteractiveObjects() {
    if (!state || !interactionSystem) return;
    state.interactiveObjects = interactionSystem.list().map(object => ({
      id: object.id, kind: object.kind, x: object.x, y: object.y, w: object.w, h: object.h,
      state: object.state, energy: object.energy, mass: object.mass, rotation: object.rotation,
      vx: object.vx, vy: object.vy, capabilities: { ...object.capabilities },
    }));
  }

  const mode = {
    get state() { return state; },
    async prepare(stage, suppliedServices = {}) {
      definition = clone({ ...defaults, ...stage });
      services = suppliedServices;
      return true;
    },
    async enter() {
      const config = definition ?? defaults;
      const bounds = config.bounds ?? { width: 960, height: 540 };
      state = {
        mode: 'topdown', stageId: config.id ?? 'unnamed-topdown', status: 'running', elapsed: 0,
        bounds: clone(bounds),
        player: createTopdownBody(config.player ?? {}),
        enemies: (config.enemies ?? []).map(enemy => ({ ...clone(enemy), health: finite(enemy.health) ? enemy.health : 20 })),
        projectiles: [], solids: clone(config.solids ?? []), mechanisms: clone(config.mechanisms ?? []),
        interactiveObjects: [], fireCooldown: 0, aimAngle: 0, score: 0,
      };
      interactionSystem = new ObjectManipulationSystem(config.interactionOptions ?? {});
      for (const object of config.interactiveObjects ?? []) interactionSystem.register(object);
      interactionActions = createInteractionActions({
        system: interactionSystem,
        getPlayer: () => state.player,
        getEnvironment: player => ({
          solids: state.solids, mechanisms: state.mechanisms, bounds: state.bounds,
          targets: state.enemies,
          lineOfSight: (actor, target) => {
            const start = { x: actor.x + actor.w / 2, y: actor.y + actor.h / 2 };
            const end = { x: target.x + target.w / 2, y: target.y + target.h / 2 };
            return !state.solids.some(solid => segmentIntersectsAabb(start, end, solid));
          },
          onHit: (target, object, damage) => {
            target.health = Math.max(0, target.health - damage);
            if (target.health <= 0) state.score += target.reward ?? 100;
            services.onInteractiveObjectHit?.(target, object, damage);
          },
          onMechanismImpact: (mechanism, object) => services.onMechanismImpact?.(mechanism, object, state),
        }),
        getThrowDirection: () => ({ x: Math.cos(state.aimAngle), y: Math.sin(state.aimAngle) }),
      });
      syncInteractiveObjects();
      paused = false;
      return true;
    },
    update(dt, input) {
      if (!state || paused || state.status !== 'running') return false;
      if (!finite(dt) || dt < 0) throw new TypeError('Top-down mode delta time must be finite and non-negative.');
      const elapsed = Math.min(dt, 0.25);
      const x = (pressed(input, 'moveRight') ? 1 : 0) - (pressed(input, 'moveLeft') ? 1 : 0);
      const y = (pressed(input, 'moveDown') ? 1 : 0) - (pressed(input, 'moveUp') ? 1 : 0);
      stepTopdownPhysics(state.player, { x, y }, elapsed, { bounds: state.bounds, solids: state.solids });
      const pointer = input?.pointerAim;
      if (pointer && finite(pointer.x) && finite(pointer.y)) {
        state.aimAngle = Math.atan2(pointer.y - (state.player.y + state.player.h / 2), pointer.x - (state.player.x + state.player.w / 2));
      } else {
        const aimX = (pressed(input, 'aimRight') ? 1 : 0) - (pressed(input, 'aimLeft') ? 1 : 0);
        const aimY = (pressed(input, 'aimDown') ? 1 : 0) - (pressed(input, 'aimUp') ? 1 : 0);
        if (aimX || aimY) state.aimAngle = Math.atan2(aimY, aimX);
      }
      state.fireCooldown = Math.max(0, state.fireCooldown - elapsed);
      if ((pressed(input, 'fire') || edge(input, 'fire')) && state.fireCooldown === 0) {
        const speed = finite(definition.projectileSpeed) ? definition.projectileSpeed : 520;
        const cx = state.player.x + state.player.w / 2;
        const cy = state.player.y + state.player.h / 2;
        state.projectiles.push({ x: cx, y: cy, vx: Math.cos(state.aimAngle) * speed, vy: Math.sin(state.aimAngle) * speed, life: 1.5, damage: definition.projectileDamage ?? 10 });
        state.fireCooldown = finite(definition.fireRate) && definition.fireRate > 0 ? 1 / definition.fireRate : 0.18;
      }
      for (const projectile of state.projectiles) {
        const oldX = projectile.x; const oldY = projectile.y;
        projectile.x += projectile.vx * elapsed; projectile.y += projectile.vy * elapsed; projectile.life -= elapsed;
        const hit = state.enemies.find(enemy => enemy.health > 0 && segmentIntersectsAabb({ x: oldX, y: oldY }, projectile, enemy));
        if (hit) { hit.health -= projectile.damage; projectile.life = 0; if (hit.health <= 0) state.score += hit.reward ?? 100; }
      }
      state.projectiles = state.projectiles.filter(projectile => projectile.life > 0 && projectile.x >= 0 && projectile.y >= 0 && projectile.x <= state.bounds.width && projectile.y <= state.bounds.height);
      const interactionEvents = interactionActions.update({
        edge: action => edge(input, action),
        held: action => pressed(input, action),
      }, elapsed);
      syncInteractiveObjects();
      for (const event of interactionEvents) services.onInteractionEvent?.(event, state);
      state.enemies = state.enemies.filter(enemy => enemy.health > 0);
      state.elapsed += elapsed;
      if (state.player.health <= 0) state.status = 'defeat';
      if (state.enemies.length === 0 && definition.requireAllEnemiesDefeated) state.status = 'victory';
      services.onModeUpdate?.(state, elapsed);
      return true;
    },
    render(renderer) {
      return renderStageContent({ modeId: 'topdown', state, definition, renderer, services });
    },
    pause() { if (!state || paused) return false; paused = true; return true; },
    resume() { if (!state || !paused) return false; paused = false; return true; },
    serialize() {
      if (!state) return null;
      return clone({ ...state, paused: false, interactionSnapshot: interactionSystem?.serialize() ?? null });
    },
    async restore(snapshot) {
      if (!snapshot || snapshot.mode !== 'topdown' || !snapshot.player || !finite(snapshot.player.x) || !finite(snapshot.player.y)) throw new TypeError('Invalid top-down mode snapshot.');
      if (!interactionSystem) throw new Error('Top-down interaction service must be initialized before restore.');
      state = clone(snapshot);
      if (snapshot.interactionSnapshot) interactionSystem.restore(snapshot.interactionSnapshot);
      syncInteractiveObjects();
      paused = false; return true;
    },
    async exit() { if (interactionActions) interactionActions.release('stage-exit'); if (state) state.status = 'exited'; paused = true; return true; },
    async dispose() { state = null; definition = null; services = {}; interactionSystem = null; interactionActions = null; paused = false; return true; },
  };
  return mode;
}
