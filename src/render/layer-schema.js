/**
 * Declarative visual-layer schema for the Canvas 2D renderer.
 * Visual layers never create physics or collision data implicitly.
 */
export const LAYER_ROLES = Object.freeze([
  'background',
  'far-background',
  'midground',
  'gameplay',
  'interactives',
  'foreground',
  'occlusion',
  'effects',
]);

function finite(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function positive(value) {
  return finite(value) && value > 0;
}

function result(errors) {
  return { valid: errors.length === 0, errors };
}

export function validateTilemap(tilemap) {
  const errors = [];
  if (!tilemap || typeof tilemap !== 'object' || Array.isArray(tilemap)) {
    return result(['tilemap must be an object']);
  }
  if (typeof tilemap.atlasId !== 'string' || tilemap.atlasId.trim() === '') {
    errors.push('tilemap.atlasId must be a non-empty string');
  }
  if (!positive(tilemap.tileWidth)) errors.push('tilemap.tileWidth must be finite and positive');
  if (!positive(tilemap.tileHeight)) errors.push('tilemap.tileHeight must be finite and positive');
  if (!Array.isArray(tilemap.tiles)) {
    errors.push('tilemap.tiles must be a two-dimensional array');
  } else {
    for (let row = 0; row < tilemap.tiles.length; row += 1) {
      if (!Array.isArray(tilemap.tiles[row])) {
        errors.push(`tilemap.tiles[${row}] must be an array`);
        continue;
      }
      for (let column = 0; column < tilemap.tiles[row].length; column += 1) {
        const tile = tilemap.tiles[row][column];
        if (tile !== null && tile !== undefined && typeof tile !== 'string' && !finite(tile)) {
          errors.push(`tilemap.tiles[${row}][${column}] must be a string, finite number or empty`);
        }
      }
    }
  }
  return result(errors);
}

export function validateLayer(layer) {
  const errors = [];
  if (!layer || typeof layer !== 'object' || Array.isArray(layer)) {
    return result(['layer must be an object']);
  }
  if (typeof layer.id !== 'string' || layer.id.trim() === '') errors.push('layer.id must be a non-empty string');
  if (!LAYER_ROLES.includes(layer.role)) errors.push(`layer.role must be one of: ${LAYER_ROLES.join(', ')}`);
  if (layer.order !== undefined && !finite(layer.order)) errors.push('layer.order must be finite');
  if (layer.depth !== undefined && !finite(layer.depth)) errors.push('layer.depth must be finite');
  for (const axis of ['parallaxX', 'parallaxY']) {
    if (layer[axis] !== undefined && (!finite(layer[axis]) || layer[axis] < 0 || layer[axis] > 4)) {
      errors.push(`layer.${axis} must be finite and between 0 and 4`);
    }
  }
  if (layer.scale !== undefined && !positive(layer.scale)) errors.push('layer.scale must be finite and positive');
  if (layer.opacity !== undefined && (!finite(layer.opacity) || layer.opacity < 0 || layer.opacity > 1)) {
    errors.push('layer.opacity must be between 0 and 1');
  }
  if (layer.visible !== undefined && typeof layer.visible !== 'boolean') errors.push('layer.visible must be boolean');
  if (layer.composite !== undefined && typeof layer.composite !== 'string') errors.push('layer.composite must be a string');
  if (layer.atlasId !== undefined && (typeof layer.atlasId !== 'string' || layer.atlasId.trim() === '')) {
    errors.push('layer.atlasId must be a non-empty string when provided');
  }
  const tilemapResult = validateTilemap(layer.tilemap);
  if (!tilemapResult.valid) errors.push(...tilemapResult.errors.map(error => `layer.${error}`));
  if (layer.repeat !== undefined && typeof layer.repeat !== 'boolean' && typeof layer.repeat !== 'object') {
    errors.push('layer.repeat must be a boolean or axis configuration object');
  }
  if (layer.animation !== undefined && !Array.isArray(layer.animation) && typeof layer.animation !== 'object') {
    errors.push('layer.animation must be an array or object');
  }
  return result(errors);
}
