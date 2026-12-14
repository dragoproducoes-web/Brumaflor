import { createArchetypeController } from './base.js';
export function createExploration(config = {}) {
  return createArchetypeController('exploration', config, (state, context, _dt, settings) => {
    state.discoveries = state.discoveries ?? [];
    const required = Array.isArray(settings.requiredDiscoveries) ? settings.requiredDiscoveries : [];
    const found = Array.isArray(context.discoveredIds) ? context.discoveredIds : [];
    for (const id of found) if (typeof id === 'string' && !state.discoveries.includes(id)) state.discoveries.push(id);
    state.foundCount = required.length ? required.filter(id => state.discoveries.includes(id)).length : state.discoveries.length;
    state.requiredCount = required.length || (settings.requiredCount ?? 1);
    if (state.foundCount >= state.requiredCount) state.status = 'victory';
  });
}
