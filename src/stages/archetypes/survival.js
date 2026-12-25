import { createArchetypeController } from './base.js';
export function createSurvival(config = {}) {
  return createArchetypeController('survival', config, (state, context, _dt, settings) => {
    state.duration = Number.isFinite(settings.duration) && settings.duration > 0 ? settings.duration : 60;
    state.remaining = Math.max(0, state.duration - state.elapsed);
    if (context.playerHealth !== undefined && context.playerHealth <= 0) state.status = 'defeat';
    else if (state.elapsed >= state.duration) state.status = 'victory';
  });
}
