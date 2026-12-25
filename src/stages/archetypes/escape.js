import { createArchetypeController } from './base.js';
export function createEscape(config = {}) {
  return createArchetypeController('escape', config, (state, context, dt, settings) => {
    const speedDistance = Number.isFinite(context.player?.vx) ? Math.max(0, context.player.vx * dt) : 0;
    const delta = Number.isFinite(context.distanceDelta) ? Math.max(0, context.distanceDelta) : speedDistance;
    state.progress = (state.progress ?? 0) + delta;
    state.distance = settings.distance ?? 1000;
    if (context.obstacleHit || context.playerHealth <= 0) state.status = 'defeat';
    else if (state.progress >= state.distance) state.status = 'victory';
    else if (Number.isFinite(settings.timeLimit) && state.elapsed >= settings.timeLimit) state.status = 'defeat';
  });
}
