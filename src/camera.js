import {VIEW,ROOM} from './config.js';

// A deterministic camera target shared by fresh starts, save loads, respawns and room transitions.
export function cameraTarget(player){
  return {
    x:Math.max(0,Math.min(ROOM.w-VIEW.w,player.x+player.w/2-VIEW.w*.44)),
    y:Math.max(0,Math.min(ROOM.h-VIEW.h,player.y+player.h/2-VIEW.h*.52))
  };
}
export function snapCamera(player){return cameraTarget(player);}
export function easeCamera(camera,player,dt){
  const target=cameraTarget(player),factor=Math.min(1,Math.max(0,dt)*6);
  return {x:camera.x+(target.x-camera.x)*factor,y:camera.y+(target.y-camera.y)*factor};
}

const DEFAULT_MIN_ZOOM = 0.35;
const DEFAULT_MAX_ZOOM = 4;

function dimension(source, shortName, longName) {
  const value = source?.[longName] ?? source?.[shortName];
  if (!Number.isFinite(value) || value <= 0) {
    throw new TypeError(`Camera view/world ${longName} must be a finite positive number.`);
  }
  return value;
}

function finiteOr(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

export function createCameraState(options = {}) {
  const minZoom = finiteOr(options.minZoom, DEFAULT_MIN_ZOOM);
  const maxZoom = finiteOr(options.maxZoom, DEFAULT_MAX_ZOOM);
  if (minZoom <= 0 || maxZoom < minZoom) {
    throw new RangeError('Camera zoom limits must be positive and maxZoom must be >= minZoom.');
  }
  const requestedZoom = options.zoom ?? 1;
  if (!Number.isFinite(requestedZoom) || requestedZoom <= 0) {
    throw new TypeError('Camera zoom must be a finite positive number.');
  }
  const zoom = Math.max(minZoom, Math.min(maxZoom, requestedZoom));
  const targetZoom = options.targetZoom ?? zoom;
  if (!Number.isFinite(targetZoom) || targetZoom <= 0) {
    throw new TypeError('Camera target zoom must be a finite positive number.');
  }
  return {
    x: finiteOr(options.x, 0),
    y: finiteOr(options.y, 0),
    zoom,
    targetZoom: Math.max(minZoom, Math.min(maxZoom, targetZoom)),
    minZoom,
    maxZoom,
    profile: options.profile ?? 'follow',
    focusX: finiteOr(options.focusX, 0.5),
    focusY: finiteOr(options.focusY, 0.5),
  };
}

export function cameraTransform(camera, view) {
  const width = dimension(view, 'w', 'width');
  const height = dimension(view, 'h', 'height');
  const zoom = camera?.zoom ?? 1;
  if (!Number.isFinite(zoom) || zoom <= 0) throw new TypeError('Camera zoom must be a finite positive number.');
  const x = finiteOr(camera?.x, 0);
  const y = finiteOr(camera?.y, 0);
  return {
    zoom,
    offsetX: width * 0.5 - (x + width * 0.5) * zoom,
    offsetY: height * 0.5 - (y + height * 0.5) * zoom,
    viewWidth: width,
    viewHeight: height,
  };
}

export function worldToScreen(point, camera, view) {
  const transform = cameraTransform(camera, view);
  if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y)) {
    throw new TypeError('World point must contain finite x and y coordinates.');
  }
  return {
    x: point.x * transform.zoom + transform.offsetX,
    y: point.y * transform.zoom + transform.offsetY,
  };
}

export function screenToWorld(point, camera, view) {
  const transform = cameraTransform(camera, view);
  if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y)) {
    throw new TypeError('Screen point must contain finite x and y coordinates.');
  }
  return {
    x: (point.x - transform.offsetX) / transform.zoom,
    y: (point.y - transform.offsetY) / transform.zoom,
  };
}

export function clampCamera(camera, world, view) {
  const worldWidth = dimension(world, 'w', 'width');
  const worldHeight = dimension(world, 'h', 'height');
  const viewWidth = dimension(view, 'w', 'width');
  const viewHeight = dimension(view, 'h', 'height');
  const minZoom = finiteOr(camera?.minZoom, DEFAULT_MIN_ZOOM);
  const maxZoom = finiteOr(camera?.maxZoom, DEFAULT_MAX_ZOOM);
  if (minZoom <= 0 || maxZoom < minZoom) throw new RangeError('Invalid camera zoom limits.');
  const zoom = Math.max(minZoom, Math.min(maxZoom, finiteOr(camera?.zoom, 1)));
  const visibleWidth = viewWidth / zoom;
  const visibleHeight = viewHeight / zoom;
  let centerX = finiteOr(camera?.x, 0) + viewWidth * 0.5;
  let centerY = finiteOr(camera?.y, 0) + viewHeight * 0.5;
  centerX = visibleWidth >= worldWidth
    ? worldWidth * 0.5
    : Math.max(visibleWidth * 0.5, Math.min(worldWidth - visibleWidth * 0.5, centerX));
  centerY = visibleHeight >= worldHeight
    ? worldHeight * 0.5
    : Math.max(visibleHeight * 0.5, Math.min(worldHeight - visibleHeight * 0.5, centerY));
  return {
    ...camera,
    x: centerX - viewWidth * 0.5,
    y: centerY - viewHeight * 0.5,
    zoom,
    targetZoom: Math.max(minZoom, Math.min(maxZoom, finiteOr(camera?.targetZoom, zoom))),
    minZoom,
    maxZoom,
  };
}

/** Smooth only the zoom channel; the legacy follow-camera position remains untouched. */
export function easeCameraZoom(camera, dt, smoothing = 6) {
  if (!Number.isFinite(dt) || dt < 0) throw new TypeError('Camera zoom delta time must be finite and non-negative.');
  if (!Number.isFinite(smoothing) || smoothing < 0) throw new TypeError('Camera zoom smoothing must be finite and non-negative.');
  const minZoom = finiteOr(camera?.minZoom, DEFAULT_MIN_ZOOM);
  const maxZoom = finiteOr(camera?.maxZoom, DEFAULT_MAX_ZOOM);
  if (minZoom <= 0 || maxZoom < minZoom) throw new RangeError('Invalid camera zoom limits.');
  const zoom = Math.max(minZoom, Math.min(maxZoom, finiteOr(camera?.zoom, 1)));
  const requestedTarget = camera?.targetZoom ?? zoom;
  if (!Number.isFinite(requestedTarget) || requestedTarget <= 0) throw new TypeError('Camera target zoom must be finite and positive.');
  const targetZoom = Math.max(minZoom, Math.min(maxZoom, requestedTarget));
  const factor = 1 - Math.exp(-smoothing * dt);
  return { ...camera, zoom: zoom + (targetZoom - zoom) * factor, targetZoom, minZoom, maxZoom };
}
