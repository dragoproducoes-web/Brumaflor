import { createCameraState } from '../camera.js';
import { CAMERA_PROFILES, updateCamera } from '../camera-profiles.js';

const finite = value => typeof value === 'number' && Number.isFinite(value);
const clone = value => JSON.parse(JSON.stringify(value));

function normalizeZoomEvents(events, minZoom, maxZoom) {
  if (events === undefined) return new Map();
  if (!Array.isArray(events)) throw new TypeError('Camera zoomEvents must be an array.');
  const result = new Map();
  for (const event of events) {
    if (!event || typeof event.id !== 'string' || !event.id.trim()) throw new TypeError('Camera zoom event requires a non-empty id.');
    if (result.has(event.id)) throw new Error(`Duplicate camera zoom event '${event.id}'.`);
    if (!finite(event.zoom) || event.zoom < minZoom || event.zoom > maxZoom) {
      throw new RangeError(`Camera zoom event '${event.id}' must be between ${minZoom} and ${maxZoom}.`);
    }
    if (event.holdSeconds !== undefined && (!finite(event.holdSeconds) || event.holdSeconds < 0)) {
      throw new RangeError(`Camera zoom event '${event.id}' holdSeconds must be finite and non-negative.`);
    }
    if (event.smoothing !== undefined && (!finite(event.smoothing) || event.smoothing < 0)) {
      throw new RangeError(`Camera zoom event '${event.id}' smoothing must be finite and non-negative.`);
    }
    result.set(event.id, Object.freeze({ ...event }));
  }
  return result;
}

/** Stage-scoped camera profile and authored zoom-event controller. */
export function createStageCameraController(config = {}, world = null, view = { width: 960, height: 540 }) {
  const profile = config.profile ?? 'follow';
  if (!CAMERA_PROFILES[profile]) throw new RangeError(`Unknown camera profile '${profile}'.`);
  const profileZoom = CAMERA_PROFILES[profile].zoom ?? 1;
  const baseZoom = config.zoom ?? profileZoom;
  const minZoom = config.minZoom ?? 0.35;
  const maxZoom = config.maxZoom ?? 4;
  if (!finite(baseZoom) || baseZoom <= 0 || !finite(minZoom) || !finite(maxZoom) || minZoom <= 0 || maxZoom < minZoom || baseZoom < minZoom || baseZoom > maxZoom) {
    throw new RangeError('Stage camera zoom and limits are invalid.');
  }
  const events = normalizeZoomEvents(config.zoomEvents, minZoom, maxZoom);
  const cameraConfig = clone({ ...config, profile, zoom: baseZoom, minZoom, maxZoom });
  const baseSmoothing = config.zoomSmoothing ?? CAMERA_PROFILES[profile].smoothing ?? 6;
  let camera = createCameraState({ zoom: baseZoom, targetZoom: baseZoom, minZoom, maxZoom, profile });
  let activeEvent = null;
  let zoomSmoothing = baseSmoothing;

  function returnToBase() {
    activeEvent = null;
    zoomSmoothing = baseSmoothing;
    camera = { ...camera, targetZoom: baseZoom };
    return true;
  }

  return {
    get state() { return clone(camera); },
    get activeEventId() { return activeEvent?.id ?? null; },
    triggerZoom(eventId) {
      const event = events.get(eventId);
      if (!event) return false;
      activeEvent = {
        id: event.id,
        remaining: event.holdSeconds ?? 0.8,
        returnToBase: event.returnToBase !== false,
      };
      zoomSmoothing = event.smoothing ?? baseSmoothing;
      camera = { ...camera, targetZoom: event.zoom };
      return true;
    },
    setTargetZoom(zoom, smoothing = baseSmoothing) {
      if (!finite(zoom) || zoom < minZoom || zoom > maxZoom) throw new RangeError(`Camera target zoom must be between ${minZoom} and ${maxZoom}.`);
      if (!finite(smoothing) || smoothing < 0) throw new RangeError('Camera smoothing must be finite and non-negative.');
      activeEvent = null;
      zoomSmoothing = smoothing;
      camera = { ...camera, targetZoom: zoom };
      return true;
    },
    returnToBase,
    update(target, dt, options = {}) {
      if (!finite(dt) || dt < 0) throw new TypeError('Stage camera delta time must be finite and non-negative.');
      if (activeEvent && activeEvent.returnToBase) {
        activeEvent.remaining = Math.max(0, activeEvent.remaining - dt);
        if (activeEvent.remaining === 0) returnToBase();
      }
      const cameraTarget = target ?? {
        x: camera.x + view.width / 2,
        y: camera.y + view.height / 2,
        w: 0, h: 0,
      };
      camera = updateCamera(camera, cameraTarget, dt, {
        ...cameraConfig,
        ...options,
        view,
        world: options.world ?? world ?? undefined,
        zoom: camera.targetZoom,
        zoomSmoothing,
      });
      return clone(camera);
    },
    serialize() {
      return {
        version: 1,
        camera: clone(camera),
        activeEvent: activeEvent ? clone(activeEvent) : null,
        zoomSmoothing,
      };
    },
    restore(snapshot) {
      if (!snapshot || snapshot.version !== 1 || !snapshot.camera || !finite(snapshot.zoomSmoothing) || snapshot.zoomSmoothing < 0) {
        throw new TypeError('Invalid stage camera snapshot.');
      }
      const restored = createCameraState(snapshot.camera);
      if (restored.profile !== profile || restored.minZoom !== minZoom || restored.maxZoom !== maxZoom) {
        throw new TypeError('Stage camera snapshot does not match this stage camera configuration.');
      }
      if (snapshot.activeEvent && (!events.has(snapshot.activeEvent.id) || !finite(snapshot.activeEvent.remaining) || snapshot.activeEvent.remaining < 0)) {
        throw new TypeError('Stage camera snapshot references an invalid zoom event.');
      }
      camera = restored;
      activeEvent = snapshot.activeEvent ? clone(snapshot.activeEvent) : null;
      zoomSmoothing = snapshot.zoomSmoothing;
      return true;
    },
  };
}
