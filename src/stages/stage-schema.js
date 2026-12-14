import { validateInteractiveObject } from '../interactions/object-schema.js';
import { validateLayer } from '../render/layer-schema.js';
import { CAMERA_PROFILES } from '../camera-profiles.js';

export const STAGE_MODES = Object.freeze([
  'platformer',
  'topdown',
  'jetpack',
  'vehicle-topdown',
  'vehicle-side',
  'ship-side',
  'ship-topdown',
]);

export const STAGE_ARCHETYPES = Object.freeze([
  'boss-arena',
  'escape',
  'time-trial',
  'precision',
  'short-action',
  'puzzle-chamber',
  'exploration',
  'survival',
  'chase',
  'wave-combat',
]);

const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);

/**
 * Validates a data-only stage definition. The function is intentionally pure:
 * it neither fills defaults nor mutates nested stage configuration.
 *
 * @param {unknown} definition
 * @returns {{valid: boolean, errors: string[]}}
 */
export function validateStageDefinition(definition) {
  const errors = [];

  if (!definition || typeof definition !== 'object' || Array.isArray(definition)) {
    return { valid: false, errors: ['Stage definition must be an object.'] };
  }

  if (typeof definition.id !== 'string' || definition.id.trim().length === 0) {
    errors.push('Stage id must be a non-empty string.');
  }

  if (typeof definition.mode !== 'string' || !STAGE_MODES.includes(definition.mode)) {
    errors.push(`Unknown stage mode: ${String(definition.mode)}.`);
  }

  if (typeof definition.archetype !== 'string' || !STAGE_ARCHETYPES.includes(definition.archetype)) {
    errors.push(`Unknown stage archetype: ${String(definition.archetype)}.`);
  }

  if (hasOwn(definition, 'name') && typeof definition.name !== 'string') {
    errors.push('Stage name must be a string when provided.');
  }

  if (hasOwn(definition, 'camera')) {
    if (!definition.camera || typeof definition.camera !== 'object' || Array.isArray(definition.camera)) {
      errors.push('Stage camera must be an object when provided.');
    } else {
      const camera = definition.camera;
      if (camera.profile !== undefined && !Object.prototype.hasOwnProperty.call(CAMERA_PROFILES, camera.profile)) {
        errors.push(`Unknown camera profile '${String(camera.profile)}'.`);
      }
      for (const key of ['smoothing', 'zoomSmoothing']) {
        if (camera[key] !== undefined && (!Number.isFinite(camera[key]) || camera[key] < 0)) errors.push(`Camera ${key} must be finite and non-negative.`);
      }
      for (const key of ['anchorX', 'anchorY']) {
        if (camera[key] !== undefined && (!Number.isFinite(camera[key]) || camera[key] < 0 || camera[key] > 1)) errors.push(`Camera ${key} must be between 0 and 1.`);
      }
      if (camera.padding !== undefined && (!Number.isFinite(camera.padding) || camera.padding < 0)) errors.push('Camera padding must be finite and non-negative.');
      if (camera.profile === 'fixed' && (!camera.position || !Number.isFinite(camera.position.x) || !Number.isFinite(camera.position.y))) {
        errors.push('Fixed camera requires a position with finite x and y coordinates.');
      }
      if (camera.profile === 'rail') {
        const pointIsValid = point => point && Number.isFinite(point.x) && Number.isFinite(point.y);
        if (!pointIsValid(camera.rail?.from) || !pointIsValid(camera.rail?.to)) errors.push('Rail camera requires finite from and to points.');
        if (camera.progress !== undefined && !Number.isFinite(camera.progress)) errors.push('Rail camera progress must be finite.');
      }
      const minZoom = camera.minZoom ?? 0.35;
      const maxZoom = camera.maxZoom ?? 4;
      if (!Number.isFinite(minZoom) || minZoom <= 0 || !Number.isFinite(maxZoom) || maxZoom < minZoom) {
        errors.push('Camera minZoom and maxZoom must be finite, positive and ordered.');
      }
      if (hasOwn(camera, 'zoom') && (!Number.isFinite(camera.zoom) || camera.zoom < minZoom || camera.zoom > maxZoom)) {
        errors.push('Camera zoom must be finite and within its configured minZoom/maxZoom limits.');
      }
      if (hasOwn(camera, 'zoomEvents')) {
        if (!Array.isArray(camera.zoomEvents)) {
          errors.push('Camera zoomEvents must be an array when provided.');
        } else {
          const eventIds = new Set();
          camera.zoomEvents.forEach((event, index) => {
            if (!event || typeof event.id !== 'string' || !event.id.trim()) errors.push(`Camera zoomEvents[${index}] requires a non-empty id.`);
            else if (eventIds.has(event.id)) errors.push(`Camera zoomEvents contains duplicate id '${event.id}'.`);
            else eventIds.add(event.id);
            if (!Number.isFinite(event?.zoom) || event.zoom < minZoom || event.zoom > maxZoom) errors.push(`Camera zoomEvents[${index}].zoom must be within minZoom/maxZoom.`);
            if (event?.holdSeconds !== undefined && (!Number.isFinite(event.holdSeconds) || event.holdSeconds < 0)) errors.push(`Camera zoomEvents[${index}].holdSeconds must be finite and non-negative.`);
            if (event?.smoothing !== undefined && (!Number.isFinite(event.smoothing) || event.smoothing < 0)) errors.push(`Camera zoomEvents[${index}].smoothing must be finite and non-negative.`);
            if (event?.returnToBase !== undefined && typeof event.returnToBase !== 'boolean') errors.push(`Camera zoomEvents[${index}].returnToBase must be boolean.`);
          });
        }
      }
    }
  }

  if (hasOwn(definition, 'layers')) {
    if (!Array.isArray(definition.layers)) {
      errors.push('Stage layers must be an array when provided.');
    } else {
      const layerIds = new Set();
      definition.layers.forEach((layer, index) => {
        const result = validateLayer(layer);
        if (!result.valid) errors.push(`Stage layers[${index}] is invalid: ${result.errors.join('; ')}.`);
        if (typeof layer?.id === 'string') {
          if (layerIds.has(layer.id)) errors.push(`Stage layers contains duplicate id '${layer.id}'.`);
          layerIds.add(layer.id);
        }
      });
    }
  }
  if (hasOwn(definition, 'interactiveObjects')) {
    if (!Array.isArray(definition.interactiveObjects)) {
      errors.push('Stage interactiveObjects must be an array when provided.');
    } else {
      definition.interactiveObjects.forEach((object, index) => {
        const result = validateInteractiveObject(object);
        if (!result.valid) errors.push(`Stage interactiveObjects[${index}] is invalid: ${result.errors.join('; ')}.`);
      });
    }
  }

  if (hasOwn(definition, 'bounds')) {
    const bounds = definition.bounds;
    if (!bounds || typeof bounds !== 'object' || Array.isArray(bounds)) {
      errors.push('Stage bounds must be an object when provided.');
    } else {
      for (const dimension of ['width', 'height']) {
        if (hasOwn(bounds, dimension) && (!Number.isFinite(bounds[dimension]) || bounds[dimension] <= 0)) {
          errors.push(`Stage bounds.${dimension} must be a finite positive number.`);
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
