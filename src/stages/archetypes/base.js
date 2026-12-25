const finite = value => typeof value === 'number' && Number.isFinite(value);
const clone = value => JSON.parse(JSON.stringify(value));

export function createArchetypeController(type, config = {}, updateState = () => {}) {
  let state = { type, status: 'running', elapsed: 0 };
  let paused = false;
  return {
    get state() { return clone(state); },
    update(context = {}, dt = 0) {
      if (paused || state.status !== 'running') return clone(state);
      if (!finite(dt) || dt < 0) throw new TypeError(`Archetype '${type}' delta time must be finite and non-negative.`);
      const elapsed = dt;
      state.elapsed += elapsed;
      updateState(state, context, elapsed, config);
      return clone(state);
    },
    pause() { if (paused || state.status !== 'running') return false; paused = true; return true; },
    resume() { if (!paused) return false; paused = false; return true; },
    serialize() { return clone(state); },
    restore(snapshot) {
      if (!snapshot || snapshot.type !== type || !['running', 'victory', 'defeat', 'abandoned'].includes(snapshot.status) || !finite(snapshot.elapsed)) {
        throw new TypeError(`Invalid '${type}' archetype snapshot.`);
      }
      state = clone(snapshot); paused = false; return true;
    },
    abandon() { if (state.status !== 'running') return false; state.status = 'abandoned'; return true; },
  };
}
