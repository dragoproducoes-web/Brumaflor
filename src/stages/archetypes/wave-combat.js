import { createArchetypeController } from './base.js';
export function createWaveCombat(config = {}) {
  return createArchetypeController('wave-combat', config, (state, context, _dt, settings) => {
    state.wave = state.wave ?? 0;
    state.totalWaves = Number.isFinite(settings.totalWaves) && settings.totalWaves > 0 ? Math.floor(settings.totalWaves) : 1;
    if (context.waveCleared === true && (context.clearToken == null || state.lastClearToken !== context.clearToken)) {
      state.wave = Math.min(state.totalWaves, state.wave + 1);
      state.lastClearToken = context.clearToken ?? `wave-${state.wave}`;
    }
    if (context.playerHealth !== undefined && context.playerHealth <= 0) state.status = 'defeat';
    else if (state.wave >= state.totalWaves) state.status = 'victory';
  });
}
