import { drawTilemapLayer } from './tilemap.js';
import { LAYER_ROLES } from './layer-schema.js';

const ROLE_ORDER = Object.freeze({
  'far-background': 0,
  background: 10,
  midground: 20,
  gameplay: 30,
  interactives: 40,
  foreground: 50,
  occlusion: 60,
  effects: 70,
});

function layerOrder(layer) {
  return Number.isFinite(layer?.order) ? layer.order : ROLE_ORDER[layer?.role] ?? 100;
}

/** Draw optional declarative tile layers without changing world collision data. */
export function drawLayerStack(context, layers, assets, camera, frame, options = {}) {
  if (!context || typeof context.save !== 'function' || typeof context.restore !== 'function') {
    return { layers: 0, drawn: 0, skipped: 0, errors: ['A save/restore-capable Canvas 2D context is required'] };
  }
  if (!Array.isArray(layers)) return { layers: 0, drawn: 0, skipped: 0, errors: ['Layer stack must be an array'] };
  if (!frame || !Number.isFinite(frame.width) || !Number.isFinite(frame.height) || frame.width <= 0 || frame.height <= 0) {
    return { layers: 0, drawn: 0, skipped: 0, errors: ['Layer stack frame requires positive width and height'] };
  }
  const includeRoles = Array.isArray(options.includeRoles) ? new Set(options.includeRoles) : null;
  const excludeRoles = new Set(Array.isArray(options.excludeRoles) ? options.excludeRoles : []);
  const selected = layers
    .filter(layer => layer && layer.visible !== false && (!includeRoles || includeRoles.has(layer.role)) && !excludeRoles.has(layer.role))
    .slice()
    .sort((a, b) => layerOrder(a) - layerOrder(b) || (Number(a.depth) || 0) - (Number(b.depth) || 0) || String(a.id).localeCompare(String(b.id)));
  let drawn = 0;
  let skipped = 0;
  const errors = [];
  context.save();
  try {
    if (frame.clip) {
      if (typeof context.beginPath !== 'function' || typeof context.rect !== 'function' || typeof context.clip !== 'function') {
        errors.push('Layer stack clipping requested but context does not support path clipping');
        return { layers: selected.length, drawn, skipped, errors };
      }
      context.beginPath();
      context.rect(frame.clip.x ?? 0, frame.clip.y ?? 0, frame.clip.width ?? frame.width, frame.clip.height ?? frame.height);
      context.clip();
    }
    for (const layer of selected) {
      if (!LAYER_ROLES.includes(layer.role)) {
        errors.push(`Layer '${layer.id ?? 'unknown'}' has an unsupported role`);
        continue;
      }
      const result = drawTilemapLayer(context, layer, camera, assets, frame, options);
      drawn += result.drawn;
      skipped += result.skipped;
      errors.push(...result.errors.map(error => `${layer.id}: ${error}`));
    }
  } finally {
    context.restore();
  }
  return { layers: selected.length, drawn, skipped, errors };
}

export function splitLayerStack(layers = []) {
  const isBehindActors = layer => ['far-background', 'background', 'midground', 'gameplay', 'interactives'].includes(layer?.role);
  return {
    behindActors: layers.filter(isBehindActors),
    overActors: layers.filter(layer => !isBehindActors(layer)),
  };
}
