import { createArchetypeController } from './base.js';
export function createPrecision(config = {}) {
  return createArchetypeController('precision', config, (state, context, _dt, settings) => {
    state.shots = (state.shots ?? 0) + Math.max(0, Number.isFinite(context.shotsFired) ? context.shotsFired : 0);
    state.hits = (state.hits ?? 0) + Math.max(0, Number.isFinite(context.hits) ? context.hits : 0);
    state.accuracy = state.shots ? Math.min(1, state.hits / state.shots) : 0;
    if (context.playerHealth <= 0) state.status = 'defeat';
    else if (context.finished) state.status = state.shots >= (settings.minShots ?? 1) && state.accuracy >= (settings.requiredAccuracy ?? 0.7) ? 'victory' : 'defeat';
  });
}
