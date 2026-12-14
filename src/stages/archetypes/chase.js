import { createArchetypeController } from './base.js';
export function createChase(config = {}) {
  return createArchetypeController('chase', config, (state, context, _dt, settings) => {
    state.lead = (state.lead ?? 0) + (Number.isFinite(context.leadDelta) ? context.leadDelta : 0);
    state.escapeDistance = settings.escapeDistance ?? 500;
    state.failDistance = settings.failDistance ?? -100;
    if (context.caught || state.lead <= state.failDistance) state.status = 'defeat';
    else if (state.lead >= state.escapeDistance) state.status = 'victory';
  });
}
