import { validateLayer, validateTilemap } from './layer-schema.js';
import { drawCachedChunk } from './chunk-cache.js';

function finiteOr(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

function tileDimensions(tilemap, layer) {
  const scale = finiteOr(layer?.scale, 1);
  return {
    width: tilemap.tileWidth * scale,
    height: tilemap.tileHeight * scale,
  };
}

function cameraZoom(camera) {
  const zoom = camera?.zoom ?? 1;
  return Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
}

function visibleWorldBounds(camera, view, parallaxX, parallaxY, zoom) {
  const width = view.width;
  const height = view.height;
  const x = finiteOr(camera?.x, 0);
  const y = finiteOr(camera?.y, 0);
  const left = parallaxX * x + width * 0.5 * (1 - 1 / zoom);
  const top = parallaxY * y + height * 0.5 * (1 - 1 / zoom);
  return {
    left,
    top,
    right: left + width / zoom,
    bottom: top + height / zoom,
  };
}

/** Return a clamped, end-exclusive tile range intersecting the camera viewport. */
export function visibleTileRange(tilemap, camera, view, options = {}) {
  const valid = validateTilemap(tilemap);
  if (!valid.valid || tilemap.tiles.length === 0 || !view || !Number.isFinite(view.width) || !Number.isFinite(view.height) || view.width <= 0 || view.height <= 0) {
    return { startColumn: 0, endColumn: 0, startRow: 0, endRow: 0 };
  }
  const { width: tileWidth, height: tileHeight } = tileDimensions(tilemap, options);
  const zoom = cameraZoom(camera);
  const parallaxX = finiteOr(options.parallaxX, 1);
  const parallaxY = finiteOr(options.parallaxY, 1);
  const bounds = visibleWorldBounds(camera, view, parallaxX, parallaxY, zoom);
  const maxColumns = Math.max(0, ...tilemap.tiles.map(row => row.length));
  const rows = tilemap.tiles.length;
  const startColumn = Math.max(0, Math.min(maxColumns, Math.floor(bounds.left / tileWidth)));
  const endColumn = Math.max(startColumn, Math.min(maxColumns, Math.ceil(bounds.right / tileWidth)));
  const startRow = Math.max(0, Math.min(rows, Math.floor(bounds.top / tileHeight)));
  const endRow = Math.max(startRow, Math.min(rows, Math.ceil(bounds.bottom / tileHeight)));
  return { startColumn, endColumn, startRow, endRow };
}

function getAtlas(assets, atlasId) {
  if (!assets || !atlasId) return null;
  return assets instanceof Map ? assets.get(atlasId) ?? null : assets[atlasId] ?? null;
}

function getTileFrame(atlas, tileId) {
  if (!atlas?.tiles) return null;
  const frame = atlas.tiles instanceof Map ? atlas.tiles.get(tileId) : atlas.tiles[tileId];
  if (Array.isArray(frame) && frame.length >= 4) {
    const [x, y, width, height] = frame;
    return { x, y, width, height };
  }
  if (frame && typeof frame === 'object') return frame;
  return null;
}

function calculateScreenPosition(column, row, tileWidth, tileHeight, camera, view, parallaxX, parallaxY, zoom) {
  const cameraX = finiteOr(camera?.x, 0);
  const cameraY = finiteOr(camera?.y, 0);
  return {
    x: (column * tileWidth - cameraX * parallaxX - view.width * 0.5) * zoom + view.width * 0.5,
    y: (row * tileHeight - cameraY * parallaxY - view.height * 0.5) * zoom + view.height * 0.5,
  };
}

/**
 * Draw one visual tile layer. Missing atlases/frames are skipped safely;
 * context state is restored even if Canvas throws during drawImage.
 */
function countNonEmptyTiles(tilemap, range) {
  let count = 0;
  for (let row = range.startRow; row < range.endRow; row += 1) {
    for (let column = range.startColumn; column < Math.min(range.endColumn, tilemap.tiles[row]?.length ?? 0); column += 1) {
      const id = tilemap.tiles[row][column];
      if (id !== null && id !== undefined && id !== '') count += 1;
    }
  }
  return count;
}

function drawDirect(context, layer, camera, view, image, atlas, range, zoom, tileWidth, tileHeight, parallaxX, parallaxY) {
  let drawn = 0;
  let skipped = 0;
  const errors = [];
  const tilemap = layer.tilemap;
  for (let row = range.startRow; row < range.endRow; row += 1) {
    const tiles = tilemap.tiles[row] ?? [];
    for (let column = range.startColumn; column < Math.min(range.endColumn, tiles.length); column += 1) {
      const tileId = tiles[column];
      if (tileId === null || tileId === undefined || tileId === '') continue;
      const frame = getTileFrame(atlas, tileId);
      if (!image || !frame || ![frame.x, frame.y, frame.width, frame.height].every(Number.isFinite) || frame.width <= 0 || frame.height <= 0) {
        skipped += 1;
        continue;
      }
      const position = calculateScreenPosition(column, row, tileWidth, tileHeight, camera, view, parallaxX, parallaxY, zoom);
      try {
        context.drawImage(image, frame.x, frame.y, frame.width, frame.height, position.x, position.y, tileWidth * zoom, tileHeight * zoom);
        drawn += 1;
      } catch (error) {
        skipped += 1;
        errors.push(`Tile ${String(tileId)} at ${column},${row}: ${error?.message ?? 'drawImage failed'}`);
      }
    }
  }
  return { drawn, skipped, errors };
}

function drawWithChunkCache(context, layer, camera, view, image, atlas, range, zoom, tileWidth, tileHeight, parallaxX, parallaxY, cache, chunkSize, cacheNamespace = '') {
  const tilemap = layer.tilemap;
  const firstChunkX = Math.floor(range.startColumn / chunkSize);
  const lastChunkX = Math.ceil(range.endColumn / chunkSize);
  const firstChunkY = Math.floor(range.startRow / chunkSize);
  const lastChunkY = Math.ceil(range.endRow / chunkSize);
  let drawn = 0;
  let skipped = 0;
  const errors = [];
  for (let chunkY = firstChunkY; chunkY < lastChunkY; chunkY += 1) {
    const startRow = chunkY * chunkSize;
    const endRow = Math.min(tilemap.tiles.length, startRow + chunkSize);
    for (let chunkX = firstChunkX; chunkX < lastChunkX; chunkX += 1) {
      const startColumn = chunkX * chunkSize;
      const maxColumns = Math.max(0, ...tilemap.tiles.slice(startRow, endRow).map(row => row.length));
      const endColumn = Math.min(maxColumns, startColumn + chunkSize);
      if (endColumn <= startColumn || endRow <= startRow) continue;
      const width = (endColumn - startColumn) * tileWidth;
      const height = (endRow - startRow) * tileHeight;
      const descriptor = {
        layerId: `${cacheNamespace ? `${cacheNamespace}:` : ''}${layer.id}`,
        chunkX,
        chunkY,
        atlasId: layer.atlasId ?? tilemap.atlasId,
        revision: layer.revision ?? tilemap.revision ?? atlas?.revision ?? 0,
        width,
        height,
        draw(chunkContext) {
          let chunkDrawn = 0;
          let chunkSkipped = 0;
          for (let row = startRow; row < endRow; row += 1) {
            const tiles = tilemap.tiles[row] ?? [];
            for (let column = startColumn; column < Math.min(endColumn, tiles.length); column += 1) {
              const tileId = tiles[column];
              if (tileId === null || tileId === undefined || tileId === '') continue;
              const frame = getTileFrame(atlas, tileId);
              if (!image || !frame || ![frame.x, frame.y, frame.width, frame.height].every(Number.isFinite) || frame.width <= 0 || frame.height <= 0) {
                chunkSkipped += 1;
                continue;
              }
              chunkContext.drawImage(image, frame.x, frame.y, frame.width, frame.height, (column - startColumn) * tileWidth, (row - startRow) * tileHeight, tileWidth, tileHeight);
              chunkDrawn += 1;
            }
          }
          return { drawn: chunkDrawn, skipped: chunkSkipped };
        },
      };
      let entry = null;
      try {
        entry = cache.getOrCreate(descriptor);
      } catch (error) {
        errors.push(`Chunk ${chunkX},${chunkY}: ${error?.message ?? 'cache failure'}`);
      }
      if (!entry?.canvas) {
        const fallbackRange = {
          startColumn: Math.max(range.startColumn, startColumn),
          endColumn: Math.min(range.endColumn, endColumn),
          startRow: Math.max(range.startRow, startRow),
          endRow: Math.min(range.endRow, endRow),
        };
        const fallback = drawDirect(context, layer, camera, view, image, atlas, fallbackRange, zoom, tileWidth, tileHeight, parallaxX, parallaxY);
        drawn += fallback.drawn;
        skipped += fallback.skipped;
        errors.push(...fallback.errors);
        continue;
      }
      const stats = entry.stats ?? { drawn: countNonEmptyTiles(tilemap, { startColumn, endColumn, startRow, endRow }), skipped: 0 };
      const position = calculateScreenPosition(startColumn, startRow, tileWidth, tileHeight, camera, view, parallaxX, parallaxY, zoom);
      const targetWidth = width * zoom;
      const targetHeight = height * zoom;
      if (position.x < view.width && position.y < view.height && position.x + targetWidth > 0 && position.y + targetHeight > 0) {
        try {
          drawCachedChunk(context, entry, position.x, position.y, targetWidth, targetHeight);
          drawn += stats.drawn;
          skipped += stats.skipped;
        } catch (error) {
          errors.push(`Chunk ${chunkX},${chunkY}: ${error?.message ?? 'cached draw failed'}`);
          const fallbackRange = {
            startColumn: Math.max(range.startColumn, startColumn),
            endColumn: Math.min(range.endColumn, endColumn),
            startRow: Math.max(range.startRow, startRow),
            endRow: Math.min(range.endRow, endRow),
          };
          const fallback = drawDirect(context, layer, camera, view, image, atlas, fallbackRange, zoom, tileWidth, tileHeight, parallaxX, parallaxY);
          drawn += fallback.drawn;
          skipped += fallback.skipped;
        }
      }
    }
  }
  return { drawn, skipped, errors };
}

/**
 * Draw one visual tile layer. Pass { chunkCache } as the sixth argument to
 * enable optional raster caching; absent canvas support falls back to direct drawing.
 */
export function drawTilemapLayer(context, layer, camera, assets, view = { width: 960, height: 540 }, options = {}) {
  const layerValidation = validateLayer(layer);
  if (!context || typeof context.drawImage !== 'function') {
    return { drawn: 0, skipped: 0, errors: ['A Canvas 2D context with drawImage is required'] };
  }
  if (!layerValidation.valid) return { drawn: 0, skipped: 0, errors: layerValidation.errors };
  if (layer.visible === false || layer.opacity === 0) return { drawn: 0, skipped: 0, errors: [] };
  const tilemap = layer.tilemap;
  const atlasId = layer.atlasId ?? tilemap.atlasId;
  const atlas = getAtlas(assets, atlasId);
  const image = atlas?.image ?? atlas?.source ?? (atlas && typeof atlas === 'object' && typeof atlas.width === 'number' ? atlas : null);
  const range = visibleTileRange(tilemap, camera, view, layer);
  const zoom = cameraZoom(camera);
  const { width: tileWidth, height: tileHeight } = tileDimensions(tilemap, layer);
  const parallaxX = finiteOr(layer.parallaxX, 1);
  const parallaxY = finiteOr(layer.parallaxY, 1);
  let result;
  context.save();
  try {
    context.globalAlpha = finiteOr(layer.opacity, 1);
    context.globalCompositeOperation = layer.composite ?? 'source-over';
    if (options.chunkCache && typeof options.chunkCache.getOrCreate === 'function') {
      result = drawWithChunkCache(context, layer, camera, view, image, atlas, range, zoom, tileWidth, tileHeight, parallaxX, parallaxY, options.chunkCache, options.chunkSize ?? options.chunkCache.chunkSize ?? 8, options.cacheNamespace ?? '');
    } else {
      result = drawDirect(context, layer, camera, view, image, atlas, range, zoom, tileWidth, tileHeight, parallaxX, parallaxY);
    }
  } finally {
    context.restore();
  }
  return result;
}
