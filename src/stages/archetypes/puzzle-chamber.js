import { createArchetypeController } from './base.js';
export function createPuzzleChamber(config = {}) {
  return createArchetypeController('puzzle-chamber', config, (state, context, _dt, settings) => {
    state.activated = state.activated ?? [];
    const required = Array.isArray(settings.requiredMechanisms) ? settings.requiredMechanisms : [];
    const ids = [context.mechanismActivated, ...(Array.isArray(context.mechanismsActivated) ? context.mechanismsActivated : [])];
    for (const id of ids) if (typeof id === 'string' && id && !state.activated.includes(id)) state.activated.push(id);
    state.solved = required.length ? required.every(id => state.activated.includes(id)) : state.activated.length >= (settings.requiredCount ?? 1);
    if (state.solved) state.status = 'victory';
    else if (context.failed === true) state.status = 'defeat';
  });
}
