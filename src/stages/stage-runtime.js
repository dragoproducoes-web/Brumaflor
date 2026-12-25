import { validateStageDefinition } from './stage-schema.js';

const SNAPSHOT_VERSION = 1;

function assertJsonSafe(value, label, path = '$', ancestors = new Set()) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError(`${label} contains a non-finite number at ${path}.`);
    return;
  }
  if (typeof value !== 'object') {
    throw new TypeError(`${label} contains a non-JSON value at ${path}.`);
  }
  if (ancestors.has(value)) throw new TypeError(`${label} contains a circular reference at ${path}.`);
  const prototype = Object.getPrototypeOf(value);
  if (!Array.isArray(value) && prototype !== Object.prototype && prototype !== null) {
    throw new TypeError(`${label} contains a non-plain object at ${path}.`);
  }
  ancestors.add(value);
  if (Array.isArray(value)) {
    value.forEach((entry, index) => assertJsonSafe(entry, label, `${path}[${index}]`, ancestors));
  } else {
    for (const [key, entry] of Object.entries(value)) {
      assertJsonSafe(entry, label, `${path}.${key}`, ancestors);
    }
  }
  ancestors.delete(value);
}

function cloneJson(value, label) {
  if (value === undefined || value === null) return null;
  assertJsonSafe(value, label);
  let serialized;
  try {
    serialized = JSON.stringify(value);
  } catch (error) {
    throw new TypeError(`${label} must be JSON-serializable: ${error.message}`);
  }
  return JSON.parse(serialized);
}

async function callOptional(target, method, ...args) {
  if (typeof target?.[method] === 'function') {
    return target[method](...args);
  }
  return undefined;
}

async function disposePartial(mode, { entered = false } = {}) {
  const errors = [];
  if (entered) {
    try { await callOptional(mode, 'exit'); } catch (error) { errors.push(error); }
  }
  try { await callOptional(mode, 'dispose'); } catch (error) { errors.push(error); }
  return errors;
}

/** Coordinates exactly one active stage mode and makes transitions recoverable. */
export class StageRuntime {
  #registry;
  #active = null;
  #definition = null;
  #state = 'idle';
  #transitioning = false;
  #lastCleanupErrors = [];

  constructor(registry) {
    if (!registry || typeof registry.create !== 'function') {
      throw new TypeError('StageRuntime requires a StageRegistry-compatible object.');
    }
    this.#registry = registry;
  }

  get state() { return this.#state; }
  get activeModeId() { return this.#definition?.mode ?? null; }
  get activeStageId() { return this.#definition?.id ?? null; }
  get lastCleanupErrors() { return [...this.#lastCleanupErrors]; }

  async enter(definition, services = {}, options = {}) {
    const validation = validateStageDefinition(definition);
    if (!validation.valid) {
      throw new TypeError(`Invalid stage definition: ${validation.errors.join(' ')}`);
    }
    if (this.#transitioning) {
      throw new Error('A stage transition is already in progress.');
    }

    // Construct before pausing the current stage: a missing factory must not disturb it.
    const nextMode = this.#registry.create(definition.mode, definition, services);
    const previousMode = this.#active;
    const previousDefinition = this.#definition;
    const previousState = this.#state;
    let previousPauseAttempted = false;
    let nextEnterAttempted = false;
    this.#transitioning = true;
    this.#lastCleanupErrors = [];

    try {
      if (previousMode && previousState === 'active') {
        previousPauseAttempted = true;
        await callOptional(previousMode, 'pause');
      }
      this.#state = 'preparing';
      await callOptional(nextMode, 'prepare', definition, services);
      this.#state = 'transitioning';
      nextEnterAttempted = true;
      await callOptional(nextMode, 'enter', definition, services);

      if (options.restoreState !== undefined && options.restoreState !== null) {
        if (typeof nextMode.restore !== 'function') {
          throw new Error(`Stage mode '${definition.mode}' cannot restore its saved state.`);
        }
        await nextMode.restore(cloneJson(options.restoreState, 'Stage mode snapshot'));
      }
    } catch (error) {
      this.#lastCleanupErrors = await disposePartial(nextMode, { entered: nextEnterAttempted });
      if (previousMode) {
        try {
          if (previousPauseAttempted) await callOptional(previousMode, 'resume');
          this.#state = previousState;
        } catch (resumeError) {
          this.#lastCleanupErrors.push(resumeError);
          this.#state = 'error';
        }
      } else {
        this.#state = 'idle';
      }
      this.#transitioning = false;
      this.#active = previousMode;
      this.#definition = previousDefinition;
      throw error;
    }

    if (previousMode) {
      this.#lastCleanupErrors = await disposePartial(previousMode, { entered: true });
    }
    this.#active = nextMode;
    this.#definition = cloneJson(definition, 'Stage definition');
    this.#state = 'active';
    this.#transitioning = false;
    return true;
  }

  update(dt, input) {
    if (this.#state !== 'active' || !this.#active) return false;
    if (!Number.isFinite(dt) || dt < 0) {
      throw new TypeError('Stage update delta time must be a finite non-negative number.');
    }
    this.#active.update?.(dt, input);
    return true;
  }

  render(renderer) {
    if (!this.#active || !['active', 'paused', 'transitioning', 'preparing'].includes(this.#state)) {
      return false;
    }
    this.#active.render?.(renderer);
    return true;
  }

  pause() {
    if (!this.#active || this.#state !== 'active' || this.#transitioning) return false;
    this.#active.pause?.();
    this.#state = 'paused';
    return true;
  }

  resume() {
    if (!this.#active || this.#state !== 'paused' || this.#transitioning) return false;
    this.#active.resume?.();
    this.#state = 'active';
    return true;
  }

  serialize() {
    if (!this.#active || !this.#definition || !['active', 'paused'].includes(this.#state)) {
      return null;
    }
    const modeState = this.#active.serialize?.() ?? null;
    return {
      version: SNAPSHOT_VERSION,
      stage: cloneJson(this.#definition, 'Stage definition'),
      state: cloneJson(modeState, 'Stage mode state'),
    };
  }

  async restore(snapshot, services = {}) {
    if (!snapshot || typeof snapshot !== 'object' || snapshot.version !== SNAPSHOT_VERSION) {
      throw new TypeError(`Unsupported stage snapshot version; expected ${SNAPSHOT_VERSION}.`);
    }
    const state = cloneJson(snapshot.state, 'Stage mode state');
    return this.enter(snapshot.stage, services, { restoreState: state });
  }

  async exit() {
    if (this.#transitioning) {
      throw new Error('Cannot exit while a stage transition is in progress.');
    }
    if (!this.#active) return false;

    const active = this.#active;
    this.#transitioning = true;
    this.#state = 'transitioning';
    this.#active = null;
    this.#definition = null;
    this.#lastCleanupErrors = await disposePartial(active, { entered: true });
    this.#transitioning = false;
    this.#state = this.#lastCleanupErrors.length ? 'error' : 'idle';
    if (this.#lastCleanupErrors.length) {
      throw new AggregateError(this.#lastCleanupErrors, 'Stage exit/dispose failed.');
    }
    return true;
  }
}
