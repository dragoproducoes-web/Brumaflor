import { STAGE_MODES, validateStageDefinition } from './stage-schema.js';

export class StageRegistry {
  #factories = new Map();

  register(modeId, factory) {
    if (!STAGE_MODES.includes(modeId)) {
      throw new TypeError(`Unknown mode id: ${String(modeId)}.`);
    }
    if (typeof factory !== 'function') {
      throw new TypeError(`Stage factory for '${modeId}' must be a function.`);
    }
    if (this.#factories.has(modeId)) {
      throw new Error(`Mode '${modeId}' is already registered.`);
    }
    this.#factories.set(modeId, factory);
    return true;
  }

  has(modeId) {
    return this.#factories.has(modeId);
  }

  create(modeId, definition, services = {}) {
    const validation = validateStageDefinition(definition);
    if (!validation.valid) {
      throw new TypeError(`Invalid stage definition: ${validation.errors.join(' ')}`);
    }
    if (definition.mode !== modeId) {
      throw new TypeError(`Stage mode '${definition.mode}' does not match requested mode '${modeId}'.`);
    }
    const factory = this.#factories.get(modeId);
    if (!factory) {
      throw new Error(`Stage mode '${modeId}' is not registered.`);
    }
    const instance = factory(definition, services);
    if (!instance || typeof instance !== 'object') {
      throw new TypeError(`Stage factory for '${modeId}' must return an object.`);
    }
    return instance;
  }

  list() {
    return [...this.#factories.keys()];
  }
}
