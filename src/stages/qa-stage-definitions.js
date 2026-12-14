import { validateStageDefinition } from './stage-schema.js';

const definitions = [
  { id: 'qa-platformer-baseline', name: 'QA · Plataforma clássica', mode: 'platformer', archetype: 'short-action', qaOnly: true, camera: { profile: 'follow', zoom: 1 }, bounds: { width: 4800, height: 900 } },
  { id: 'qa-topdown-navigation', name: 'QA · Navegação superior e manipulação', mode: 'topdown', archetype: 'exploration', qaOnly: true, camera: { profile: 'topdown', zoom: 0.9, minZoom: 0.4, maxZoom: 1.5, zoomEvents: [{ id: 'reveal-arena', zoom: 0.65, holdSeconds: 1.1, smoothing: 7 }, { id: 'focus-core', zoom: 1.2, holdSeconds: 0.6, smoothing: 9 }] }, bounds: { width: 1600, height: 1200 }, player: { x: 100, y: 220 }, enemies: [{ id: 'qa-resonance-target', x: 410, y: 220, w: 36, h: 36, health: 40, reward: 200 }], interactiveObjects: [{ id: 'qa-resonance-core', kind: 'resonance-core', x: 155, y: 224, w: 24, h: 24, mass: 2, throwDamage: 50, capabilities: { grabbable: true, shakeable: true, throwable: true }, shake: { chargeRate: 110, chargeThreshold: 35, maxEnergy: 100, decay: 12 }, persistent: true }] },
  { id: 'qa-jetpack-flight', name: 'QA · Voo com jetpack', mode: 'jetpack', archetype: 'precision', qaOnly: true, camera: { profile: 'look-ahead', zoom: 0.85 }, bounds: { width: 1800, height: 1400 } },
  { id: 'qa-vehicle-topdown', name: 'QA · Veículo superior', mode: 'vehicle-topdown', archetype: 'time-trial', qaOnly: true, camera: { profile: 'vehicle', zoom: 0.8 }, bounds: { width: 2400, height: 1800 } },
  { id: 'qa-vehicle-side', name: 'QA · Veículo lateral', mode: 'vehicle-side', archetype: 'chase', qaOnly: true, camera: { profile: 'look-ahead', zoom: 0.9 }, bounds: { width: 3200, height: 900 } },
  { id: 'qa-ship-side', name: 'QA · Navegação espacial lateral', mode: 'ship-side', archetype: 'wave-combat', qaOnly: true, camera: { profile: 'space', zoom: 0.75 }, bounds: { width: 3200, height: 1400 } },
  { id: 'qa-ship-topdown', name: 'QA · Navegação espacial vertical', mode: 'ship-topdown', archetype: 'escape', qaOnly: true, camera: { profile: 'space', zoom: 0.75 }, bounds: { width: 1800, height: 2600 } },
  { id: 'qa-colossal-arena', name: 'QA · Arena colossal', mode: 'topdown', archetype: 'boss-arena', archetypeConfig: { boss: { health: 100, maxHealth: 100, parts: [{ id: 'core', health: 30, weakPoint: true }, { id: 'armor', health: 70, weakPoint: false }] }, phases: [0.66, 0.33] }, qaOnly: true, camera: { profile: 'arena', zoom: 0.65 }, bounds: { width: 1800, height: 1200 }, enemies: [{ id: 'qa-colossus-core', x: 1250, y: 470, w: 180, h: 180, health: 100, reward: 500 }] },
  { id: 'qa-puzzle-chamber', name: 'QA · Câmara de enigmas', mode: 'topdown', archetype: 'puzzle-chamber', archetypeConfig: { requiredMechanisms: ['console-a', 'console-b'] }, qaOnly: true, camera: { profile: 'topdown', zoom: 0.85 }, bounds: { width: 1400, height: 1000 }, solids: [{ x: 420, y: 260, w: 80, h: 80 }, { x: 760, y: 520, w: 100, h: 70 }] },
  { id: 'qa-survival-arena', name: 'QA · Sobrevivência', mode: 'topdown', archetype: 'survival', archetypeConfig: { duration: 45 }, qaOnly: true, camera: { profile: 'arena', zoom: 0.8 }, bounds: { width: 1800, height: 1200 }, enemies: [{ id: 'qa-survivor-target', x: 1250, y: 470, w: 44, h: 44, health: 60, reward: 200 }] },
];

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  for (const nested of Object.values(value)) deepFreeze(nested);
  return Object.freeze(value);
}

for (const definition of definitions) {
  const result = validateStageDefinition(definition);
  if (!result.valid) throw new TypeError(`Invalid built-in QA stage '${definition.id}': ${result.errors.join(' ')}`);
  deepFreeze(definition);
}

export const QA_STAGE_DEFINITIONS = Object.freeze(definitions);

function cloneDefinition(definition) {
  return JSON.parse(JSON.stringify(definition));
}

export function createQaStageCatalogue() {
  return QA_STAGE_DEFINITIONS.map(cloneDefinition);
}

export function getQaStageDefinition(stageId) {
  const definition = QA_STAGE_DEFINITIONS.find(stage => stage.id === stageId);
  return definition ? cloneDefinition(definition) : null;
}
