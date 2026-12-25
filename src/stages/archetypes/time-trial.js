import { createArchetypeController } from './base.js';
export function createTimeTrial(config = {}) {
  return createArchetypeController('time-trial', config, (state, context, _dt, settings) => {
    state.timeLimit = Number.isFinite(settings.timeLimit) && settings.timeLimit > 0 ? settings.timeLimit : 60;
    state.remaining = Math.max(0, state.timeLimit - state.elapsed);
    if (context.objectiveComplete === true) state.status = state.elapsed <= state.timeLimit ? 'victory' : 'defeat';
    else if (state.elapsed >= state.timeLimit) state.status = 'defeat';
  });
}
