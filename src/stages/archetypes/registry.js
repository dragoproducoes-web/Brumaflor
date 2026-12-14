import { STAGE_ARCHETYPES } from '../stage-schema.js';
import { createBossArena } from './boss-arena.js';
import { createEscape } from './escape.js';
import { createTimeTrial } from './time-trial.js';
import { createPrecision } from './precision.js';
import { createShortAction } from './short-action.js';
import { createPuzzleChamber } from './puzzle-chamber.js';
import { createExploration } from './exploration.js';
import { createSurvival } from './survival.js';
import { createChase } from './chase.js';
import { createWaveCombat } from './wave-combat.js';

const BUILT_INS = {
  'boss-arena': createBossArena, escape: createEscape, 'time-trial': createTimeTrial,
  precision: createPrecision, 'short-action': createShortAction, 'puzzle-chamber': createPuzzleChamber,
  exploration: createExploration, survival: createSurvival, chase: createChase, 'wave-combat': createWaveCombat,
};

export class StageArchetypeRegistry {
  #factories = new Map();
  register(id, factory) {
    if (!STAGE_ARCHETYPES.includes(id)) throw new TypeError(`Unknown stage archetype '${String(id)}'.`);
    if (typeof factory !== 'function') throw new TypeError(`Archetype '${id}' factory must be a function.`);
    if (this.#factories.has(id)) throw new Error(`Stage archetype '${id}' is already registered.`);
    this.#factories.set(id, factory); return true;
  }
  has(id) { return this.#factories.has(id); }
  create(id, config = {}) {
    const factory = this.#factories.get(id);
    if (!factory) throw new Error(`Unknown stage archetype '${String(id)}'.`);
    return factory(config);
  }
  list() { return [...this.#factories.keys()]; }
}

export function createBuiltinArchetypeRegistry() {
  const registry = new StageArchetypeRegistry();
  for (const [id, factory] of Object.entries(BUILT_INS)) registry.register(id, factory);
  return registry;
}
