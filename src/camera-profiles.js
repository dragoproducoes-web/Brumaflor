import { VIEW } from './config.js';
import { clampCamera, createCameraState } from './camera.js';

export const CAMERA_PROFILES = Object.freeze({
  follow: Object.freeze({ anchorX: 0.44, anchorY: 0.52, smoothing: 6, zoom: 1 }),
  'look-ahead': Object.freeze({ anchorX: 0.5, anchorY: 0.5, smoothing: 4, lookAheadTime: 0.45, maxLookAhead: 220, zoom: 0.9 }),
  fixed: Object.freeze({ anchorX: 0.5, anchorY: 0.5, smoothing: 8, zoom: 1 }),
  rail: Object.freeze({ anchorX: 0.5, anchorY: 0.5, smoothing: 5, zoom: 1 }),
  arena: Object.freeze({ anchorX: 0.5, anchorY: 0.5, smoothing: 4, zoom: 0.9, padding: 120 }),
  topdown: Object.freeze({ anchorX: 0.5, anchorY: 0.5, smoothing: 6, zoom: 0.9 }),
  vehicle: Object.freeze({ anchorX: 0.58, anchorY: 0.5, smoothing: 3.5, lookAheadTime: 0.35, maxLookAhead: 300, zoom: 0.85 }),
  space: Object.freeze({ anchorX: 0.5, anchorY: 0.5, smoothing: 4, zoom: 0.8 }),
  cinematic: Object.freeze({ anchorX: 0.5, anchorY: 0.5, smoothing: 2, zoom: 1 }),
});

function viewSize(view) {
  const width = view?.width ?? view?.w ?? VIEW.w;
  const height = view?.height ?? view?.h ?? VIEW.h;
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new TypeError('Camera view dimensions must be finite positive numbers.');
  }
  return { width, height };
}

function centerOf(target, label = 'Camera target') {
  if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) {
    throw new TypeError(`${label} must contain finite x and y coordinates.`);
  }
  const width = Number.isFinite(target.w) ? target.w : Number.isFinite(target.width) ? target.width : 0;
  const height = Number.isFinite(target.h) ? target.h : Number.isFinite(target.height) ? target.height : 0;
  if (width < 0 || height < 0) throw new RangeError(`${label} dimensions cannot be negative.`);
  return { x: target.x + width * 0.5, y: target.y + height * 0.5 };
}

function smoothingFactor(rate, dt) {
  if (!Number.isFinite(rate) || rate < 0) throw new RangeError('Camera smoothing must be finite and non-negative.');
  return dt === 0 || rate === 0 ? 0 : 1 - Math.exp(-rate * dt);
}

function framePair(first, second, padding) {
  const a = centerOf(first);
  const b = centerOf(second, 'Secondary camera target');
  const firstWidth = Number.isFinite(first.w) ? first.w : Number.isFinite(first.width) ? first.width : 0;
  const firstHeight = Number.isFinite(first.h) ? first.h : Number.isFinite(first.height) ? first.height : 0;
  const secondWidth = Number.isFinite(second.w) ? second.w : Number.isFinite(second.width) ? second.width : 0;
  const secondHeight = Number.isFinite(second.h) ? second.h : Number.isFinite(second.height) ? second.height : 0;
  const left = Math.min(first.x, second.x);
  const top = Math.min(first.y, second.y);
  const right = Math.max(first.x + firstWidth, second.x + secondWidth);
  const bottom = Math.max(first.y + firstHeight, second.y + secondHeight);
  return {
    focus: { x: (left + right) * 0.5, y: (top + bottom) * 0.5 },
    width: Math.max(1, right - left + padding * 2),
    height: Math.max(1, bottom - top + padding * 2),
  };
}

function cameraPositionForFocus(focus, view, zoom, anchorX, anchorY) {
  const centerX = focus.x + (0.5 - anchorX) * view.width / zoom;
  const centerY = focus.y + (0.5 - anchorY) * view.height / zoom;
  return { x: centerX - view.width * 0.5, y: centerY - view.height * 0.5 };
}

/** Smoothly updates a camera profile without tying camera behavior to gameplay physics. */
export function updateCamera(cameraInput, target, dt, config = {}) {
  if (!Number.isFinite(dt) || dt < 0) throw new TypeError('Camera delta time must be finite and non-negative.');
  const profileId = config.profile ?? cameraInput?.profile ?? 'follow';
  const profile = CAMERA_PROFILES[profileId];
  if (!profile) throw new RangeError(`Unknown camera profile: ${String(profileId)}.`);

  const view = viewSize(config.view);
  let current = createCameraState(cameraInput || {});
  const smoothing = config.smoothing ?? profile.smoothing;
  const factor = smoothingFactor(smoothing, dt);
  let focus;
  let requestedZoom = config.zoom ?? current.targetZoom ?? profile.zoom;
  if (!Number.isFinite(requestedZoom) || requestedZoom <= 0) {
    throw new TypeError('Camera zoom target must be a finite positive number.');
  }

  if (profileId === 'fixed') {
    if (!config.position || !Number.isFinite(config.position.x) || !Number.isFinite(config.position.y)) {
      throw new TypeError('Fixed camera requires a finite position.');
    }
    focus = { x: config.position.x, y: config.position.y };
  } else if (profileId === 'rail') {
    const rail = config.rail;
    const progress = config.progress ?? 0;
    if (!rail?.from || !rail?.to || !Number.isFinite(progress)) {
      throw new TypeError('Rail camera requires from/to points and a finite progress value.');
    }
    const start = centerOf(rail.from, 'Rail start');
    const end = centerOf(rail.to, 'Rail end');
    const t = Math.max(0, Math.min(1, progress));
    focus = { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
  } else if (profileId === 'cinematic' && config.position) {
    focus = centerOf(config.position, 'Cinematic position');
  } else {
    focus = centerOf(target);
    if (profileId === 'arena' && config.secondaryTarget) {
      const padding = config.padding ?? profile.padding;
      if (!Number.isFinite(padding) || padding < 0) throw new RangeError('Arena camera padding must be non-negative.');
      const frame = framePair(target, config.secondaryTarget, padding);
      focus = frame.focus;
      requestedZoom = Math.min(requestedZoom, view.width / frame.width, view.height / frame.height);
    }
    if (profile.lookAheadTime && target) {
      const velocityX = Number.isFinite(target.vx) ? target.vx : 0;
      const velocityY = Number.isFinite(target.vy) ? target.vy : 0;
      const distance = profile.maxLookAhead ?? Infinity;
      const lookX = Math.max(-distance, Math.min(distance, velocityX * (config.lookAheadTime ?? profile.lookAheadTime)));
      const lookY = Math.max(-distance, Math.min(distance, velocityY * (config.lookAheadTime ?? profile.lookAheadTime)));
      focus = { x: focus.x + lookX, y: focus.y + lookY };
    }
  }

  const zoomTarget = Math.max(current.minZoom, Math.min(current.maxZoom, requestedZoom));
  const zoom = current.zoom + (zoomTarget - current.zoom) * smoothingFactor(config.zoomSmoothing ?? profile.smoothing, dt);
  const anchorX = config.anchorX ?? profile.anchorX;
  const anchorY = config.anchorY ?? profile.anchorY;
  if (![anchorX, anchorY].every(value => Number.isFinite(value) && value >= 0 && value <= 1)) {
    throw new RangeError('Camera anchor must be between 0 and 1.');
  }

  const desired = cameraPositionForFocus(focus, view, zoom, anchorX, anchorY);
  const next = {
    ...current,
    x: current.x + (desired.x - current.x) * factor,
    y: current.y + (desired.y - current.y) * factor,
    zoom,
    targetZoom: zoomTarget,
    profile: profileId,
  };
  return config.world ? clampCamera(next, config.world, view) : next;
}
