function finite(value) { return typeof value === 'number' && Number.isFinite(value); }

function cloneData(value, label, ancestors = new Set()) {
  if (value === null || ['string', 'boolean'].includes(typeof value)) return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError(`${label} contains a non-finite number.`);
    return value;
  }
  if (!value || typeof value !== 'object') throw new TypeError(`${label} must contain JSON-safe data.`);
  if (ancestors.has(value)) throw new TypeError(`${label} contains a circular reference.`);
  const prototype = Object.getPrototypeOf(value);
  if (!Array.isArray(value) && prototype !== Object.prototype && prototype !== null) throw new TypeError(`${label} must contain plain objects and arrays.`);
  ancestors.add(value);
  const clone = Array.isArray(value)
    ? value.map(item => cloneData(item, label, ancestors))
    : Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneData(item, label, ancestors)]));
  ancestors.delete(value);
  return clone;
}

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  for (const nested of Object.values(value)) deepFreeze(nested);
  return Object.freeze(value);
}

function methodAdapter(source, allowed) {
  const facade = {};
  for (const name of allowed) if (typeof source?.[name] === 'function') facade[name] = source[name].bind(source);
  return Object.freeze(facade);
}

/** Creates a capability-limited view for a mode; mutable campaign/runtime internals stay private. */
export function createModeContext({ dt = 0, stage = null, input = null, camera = null, renderer = null, audio = null, campaign = null, events = [] } = {}) {
  if (!finite(dt) || dt < 0) throw new TypeError('Mode context delta time must be finite and non-negative.');
  const pointerAim = input?.pointerAim ? deepFreeze(cloneData(input.pointerAim, 'Input pointer aim')) : null;
  const context = {
    dt,
    stage: stage ? deepFreeze(cloneData(stage, 'Stage context')) : null,
    input: Object.freeze({
      held: typeof input?.held === 'function' ? input.held.bind(input) : () => false,
      edge: typeof input?.edge === 'function' ? input.edge.bind(input) : () => false,
      pointerAim,
    }),
    camera: camera ? deepFreeze(cloneData(camera, 'Camera context')) : null,
    renderer: methodAdapter(renderer, ['drawStageMode', 'drawStageScene', 'drawStageLayers', 'drawLayerStack']),
    audio: methodAdapter(audio, ['playSfx', 'playMusic', 'stopMusic']),
    campaign: methodAdapter(campaign, ['getSnapshot']),
    events: deepFreeze(cloneData(Array.isArray(events) ? events : [], 'Mode event context')),
  };
  return Object.freeze(context);
}
