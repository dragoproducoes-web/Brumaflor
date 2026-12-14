import { createArchetypeController } from './base.js';
export function createShortAction(config = {}) {
  return createArchetypeController('short-action', config, (state, context, _dt, settings) => {
    state.completed = state.completed ?? [];
    const id = context.objectiveCompleted;
    if (typeof id === 'string' && id && !state.completed.includes(id)) state.completed.push(id);
    state.required = settings.requiredObjectives ?? 1;
    if (state.completed.length >= state.required) state.status = 'victory';
    else if (Number.isFinite(settings.timeLimit) && state.elapsed >= settings.timeLimit) state.status = 'defeat';
  });
}
