function defaultCanvasFactory(width, height) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height);
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  return null;
}

function positiveInteger(value) {
  return Number.isFinite(value) && value > 0 ? Math.ceil(value) : 0;
}

/** Raster cache for static tilemap chunks. A null result means draw directly. */
export class TilemapChunkCache {
  #entries = new Map();
  #createCanvas;
  #chunkSize;
  #maxPixels;
  #maxEntries;

  constructor(options = {}) {
    this.#chunkSize = positiveInteger(options.chunkSize ?? 8) || 8;
    this.#maxPixels = positiveInteger(options.maxPixels ?? 1024 * 1024) || 1024 * 1024;
    this.#maxEntries = positiveInteger(options.maxEntries ?? 256) || 256;
    this.#createCanvas = Object.prototype.hasOwnProperty.call(options, 'createCanvas')
      ? options.createCanvas
      : defaultCanvasFactory;
  }

  get size() { return this.#entries.size; }
  get chunkSize() { return this.#chunkSize; }

  #key({ layerId, chunkX, chunkY, atlasId, revision = 0, width, height }) {
    return [layerId, chunkX, chunkY, atlasId, revision, width, height].map(value => String(value)).join('|');
  }

  getOrCreate(descriptor) {
    if (!descriptor || typeof descriptor !== 'object' || typeof descriptor.draw !== 'function') {
      throw new TypeError('Chunk descriptor requires a draw(context) function.');
    }
    const { layerId, chunkX, chunkY, atlasId } = descriptor;
    if (typeof layerId !== 'string' || !layerId || !Number.isInteger(chunkX) || !Number.isInteger(chunkY) || typeof atlasId !== 'string' || !atlasId) {
      throw new TypeError('Chunk descriptor requires layerId, integer chunk coordinates and atlasId.');
    }
    const width = positiveInteger(descriptor.width);
    const height = positiveInteger(descriptor.height);
    if (!width || !height || width * height > this.#maxPixels) return null;
    if (typeof this.#createCanvas !== 'function') return null;

    const key = this.#key(descriptor);
    const cached = this.#entries.get(key);
    if (cached) {
      this.#entries.delete(key);
      this.#entries.set(key, cached);
      return { ...cached, cached: true };
    }

    const canvas = this.#createCanvas(width, height);
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context || typeof context.drawImage !== 'function') return null;
    const stats = descriptor.draw(context, { width, height, chunkSize: this.#chunkSize }) ?? null;
    const entry = {
      canvas,
      width,
      height,
      layerId,
      chunkX,
      chunkY,
      atlasId,
      revision: descriptor.revision ?? 0,
      stats,
      cached: false,
    };
    this.#entries.set(key, entry);
    while (this.#entries.size > this.#maxEntries) this.#entries.delete(this.#entries.keys().next().value);
    return { ...entry };
  }

  invalidateLayer(layerId) {
    let removed = 0;
    for (const [key, entry] of this.#entries) {
      if (entry.layerId === layerId) {
        this.#entries.delete(key);
        removed += 1;
      }
    }
    return removed;
  }

  invalidateAtlas(atlasId) {
    let removed = 0;
    for (const [key, entry] of this.#entries) {
      if (entry.atlasId === atlasId) {
        this.#entries.delete(key);
        removed += 1;
      }
    }
    return removed;
  }

  clear() {
    const removed = this.#entries.size;
    this.#entries.clear();
    return removed;
  }
}

export function drawCachedChunk(context, entry, x, y, width, height) {
  if (!context || typeof context.drawImage !== 'function' || !entry?.canvas) return false;
  if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return false;
  context.drawImage(entry.canvas, x, y, width, height);
  return true;
}
