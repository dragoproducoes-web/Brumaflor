import { StageRuntime } from './stage-runtime.js';
import { createQaStageCatalogue } from './qa-stage-definitions.js';
import { validateStageDefinition } from './stage-schema.js';
import { createBuiltinArchetypeRegistry } from './archetypes/registry.js';
import { createStageCameraController } from './stage-camera.js';

const clone = value => JSON.parse(JSON.stringify(value));
const LAB_SNAPSHOT_VERSION = 1;

function normalizeDefinitions(definitions) {
  if (!Array.isArray(definitions) || definitions.length === 0) {
    throw new TypeError('Stage Lab requires at least one QA-only stage definition.');
  }
  const ids = new Set();
  return definitions.map((definition) => {
    if (definition?.qaOnly !== true) throw new TypeError(`Stage Lab accepts QA-only stages; '${definition?.id ?? 'unknown'}' is not QA-only.`);
    const validation = validateStageDefinition(definition);
    if (!validation.valid) throw new TypeError(`Invalid QA stage definition: ${validation.errors.join(' ')}`);
    if (ids.has(definition.id)) throw new TypeError(`Duplicate QA stage id '${definition.id}'.`);
    ids.add(definition.id);
    return Object.freeze(clone(definition));
  });
}

function restrictServices(services = {}, cameraController = null) {
  // A QA stage must never receive campaign mutation, persistence, or private engine internals.
  const allowed = {};
  if (typeof services.renderMode === 'function') allowed.renderMode = services.renderMode;
  if (typeof services.onModeUpdate === 'function') allowed.onModeUpdate = services.onModeUpdate;
  if (cameraController) allowed.getCameraState = () => cameraController.state;
  return Object.freeze(allowed);
}

/**
 * Isolated, opt-in laboratory for exercising built-in stage modes and archetypes.
 * It is deliberately disconnected from the official campaign map and save service.
 */
export function createStageLab({ registry, definitions = createQaStageCatalogue(), archetypeRegistry = createBuiltinArchetypeRegistry() } = {}) {
  if (!registry || typeof registry.create !== 'function') throw new TypeError('Stage Lab requires a registered stage-mode registry.');
  if (!archetypeRegistry || typeof archetypeRegistry.create !== 'function') throw new TypeError('Stage Lab requires a stage-archetype registry.');
  const catalogue = normalizeDefinitions(definitions);
  const byId = new Map(catalogue.map(definition => [definition.id, definition]));
  const runtime = new StageRuntime(registry);
  let archetype = null;
  let activeDefinition = null;
  let cameraController = null;

  return {
    get state() { return runtime.state; },
    get activeStageId() { return runtime.activeStageId; },
    get activeModeId() { return runtime.activeModeId; },
    get modeSnapshot() { return runtime.serialize()?.state ?? null; },
    get archetypeState() { return archetype?.state ?? null; },
    get cameraState() { return cameraController?.state ?? null; },
    list() { return catalogue.map(clone); },
    get(stageId) {
      const definition = byId.get(stageId);
      if (!definition) throw new Error(`Unknown QA-only stage '${String(stageId)}'.`);
      return clone(definition);
    },
    triggerZoom(eventId) { return cameraController?.triggerZoom(eventId) ?? false; },
    returnCameraToBase() { return cameraController?.returnToBase() ?? false; },
    async start(stageId, { services = {}, restoreState } = {}) {
      const definition = byId.get(stageId);
      if (!definition) throw new Error(`Unknown QA-only stage '${String(stageId)}'.`);
      const nextArchetype = archetypeRegistry.create(definition.archetype, definition.archetypeConfig ?? {});
      const nextCamera = createStageCameraController(definition.camera ?? {}, definition.bounds ?? null);
      await runtime.enter(definition, restrictServices(services, nextCamera), restoreState === undefined ? {} : { restoreState });
      archetype = nextArchetype;
      activeDefinition = definition;
      cameraController = nextCamera;
      return true;
    },
    update(dt, input = null) {
      if (runtime.state !== 'active') return false;
      runtime.update(dt, input);
      const modeState = runtime.serialize()?.state ?? {};
      const cameraTarget = modeState.player ?? modeState.vehicle ?? modeState.ship ?? null;
      cameraController?.update(cameraTarget, dt, {
        world: modeState.bounds ?? activeDefinition?.bounds ?? undefined,
        secondaryTarget: modeState.enemies?.[0] ?? undefined,
      });
      archetype?.update(input?.archetypeContext ?? input ?? {}, dt);
      return true;
    },
    render(renderer) { return runtime.render(renderer); },
    pause() {
      if (!runtime.pause()) return false;
      archetype?.pause();
      return true;
    },
    resume() {
      if (!runtime.resume()) return false;
      archetype?.resume();
      return true;
    },
    serialize() {
      const runtimeSnapshot = runtime.serialize();
      if (!runtimeSnapshot || !archetype || !activeDefinition) return null;
      return { version: LAB_SNAPSHOT_VERSION, runtime: runtimeSnapshot, archetype: archetype.serialize(), camera: cameraController?.serialize() ?? null };
    },
    async restore(snapshot, { services = {} } = {}) {
      if (!snapshot || snapshot.version !== LAB_SNAPSHOT_VERSION || !snapshot.runtime?.stage?.qaOnly) {
        throw new TypeError(`Invalid Stage Lab snapshot; expected version ${LAB_SNAPSHOT_VERSION} and a QA-only stage.`);
      }
      const definition = byId.get(snapshot.runtime.stage.id);
      if (!definition || definition.mode !== snapshot.runtime.stage.mode) {
        throw new TypeError('Stage Lab snapshot references a stage outside the QA catalogue.');
      }
      const nextArchetype = archetypeRegistry.create(definition.archetype, definition.archetypeConfig ?? {});
      nextArchetype.restore(snapshot.archetype);
      const nextCamera = createStageCameraController(definition.camera ?? {}, definition.bounds ?? null);
      if (snapshot.camera) nextCamera.restore(snapshot.camera);
      await runtime.restore(snapshot.runtime, restrictServices(services, nextCamera));
      archetype = nextArchetype;
      activeDefinition = definition;
      cameraController = nextCamera;
      return true;
    },
    async stop() {
      const stopped = await runtime.exit();
      archetype = null;
      activeDefinition = null;
      cameraController = null;
      return stopped;
    },
  };
}
