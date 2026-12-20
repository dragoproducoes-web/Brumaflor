export function createSpaceKeyboardGestureState() {
  return { lastKPressAt: Number.NEGATIVE_INFINITY };
}
export function registerSpaceFocusTap(state, timestamp, repeat = false) {
  if (!state || !Number.isFinite(timestamp) || repeat) return false;
  const previous = state.lastKPressAt;
  const doubleTap = Number.isFinite(previous) && timestamp >= previous && timestamp - previous <= 330;
  state.lastKPressAt = doubleTap ? Number.NEGATIVE_INFINITY : timestamp;
  return doubleTap;
}

const FLICK_MIN_DISTANCE = 42;
const FLICK_DOMINANCE = 1.2;
const FLICK_WINDOW_MS = 280;
const JOYSTICK_RADIUS = 48;
const JOYSTICK_DEAD_ZONE = 0.12;
const FIRE_THRESHOLD = 31;
const FOCUS_THRESHOLD = 35;
const TAP_MAX_MS = 320;
const TAP_WINDOW_MS = 330;
const TAP_DISTANCE = 18;
const TAP_PAIR_DISTANCE = 42;

export function createSpaceTouchState() {
  return {
    leftPointerId: null, leftStart: null, moveX: 0, moveY: 0,
    previousFlick: null, dash: false, dashDirection: null,
    rightPointerId: null, rightStart: null, rightAnchorY: null,
    rightLastY: null, rightMoved: false, rightStartedFire: false,
    fire: false, focus: false, previousTap: null, switchWeapon: false,
    bombPressed: false, specialPressed: false,
  };
}

function cardinalDirection(dx, dy) {
  if (Math.hypot(dx, dy) < FLICK_MIN_DISTANCE) return null;
  if (Math.abs(dx) >= Math.abs(dy) * FLICK_DOMINANCE) return dx < 0 ? 'left' : 'right';
  if (Math.abs(dy) >= Math.abs(dx) * FLICK_DOMINANCE) return dy < 0 ? 'up' : 'down';
  return null;
}

export function beginLeftTouch(state, pointerId, x, y, now) {
  if (state.leftPointerId !== null) return false;
  state.leftPointerId = pointerId;
  state.leftStart = { x, y, now };
  state.moveX = 0;
  state.moveY = 0;
  return true;
}

export function moveLeftTouch(state, pointerId, x, y) {
  if (pointerId !== state.leftPointerId || !state.leftStart) return;
  const dx = x - state.leftStart.x;
  const dy = y - state.leftStart.y;
  const distance = Math.hypot(dx, dy);
  const magnitude = Math.min(1, distance / JOYSTICK_RADIUS);
  const output = magnitude <= JOYSTICK_DEAD_ZONE ? 0 : (magnitude - JOYSTICK_DEAD_ZONE) / (1 - JOYSTICK_DEAD_ZONE);
  state.moveX = distance ? dx / distance * output : 0;
  state.moveY = distance ? dy / distance * output : 0;
}

export function endLeftTouch(state, pointerId, x, y, now, cancelled = false) {
  if (pointerId !== state.leftPointerId || !state.leftStart) return;
  if (!cancelled) {
    const direction = cardinalDirection(x - state.leftStart.x, y - state.leftStart.y);
    if (direction) {
      const previous = state.previousFlick;
      if (previous && previous.direction === direction && now >= previous.time && now - previous.time <= FLICK_WINDOW_MS) {
        state.dash = true;
        state.dashDirection = direction;
        state.previousFlick = null;
      } else {
        state.previousFlick = { direction, time: now };
      }
    }
  }
  state.leftPointerId = null;
  state.leftStart = null;
  state.moveX = 0;
  state.moveY = 0;
}

export function beginRightTouch(state, pointerId, x, y, now) {
  if (state.rightPointerId !== null) return false;
  state.rightPointerId = pointerId;
  state.rightStart = { x, y, now };
  state.rightAnchorY = y;
  state.rightLastY = y;
  state.rightMoved = false;
  state.rightStartedFire = false;
  state.focus = false;
  return true;
}

export function moveRightTouch(state, pointerId, x, y) {
  if (pointerId !== state.rightPointerId || !state.rightStart) return;
  const dx = x - state.rightStart.x;
  const dy = y - state.rightStart.y;
  if (Math.hypot(dx, dy) >= TAP_DISTANCE) {
    state.rightMoved = true;
    state.previousTap = null;
  }
  if (dx <= -55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    state.specialPressed = true;
    state.rightMoved = true;
    state.previousTap = null;
  }
  const anchorDelta = y - state.rightAnchorY;
  if (!state.rightStartedFire && dy >= FIRE_THRESHOLD && dy > Math.abs(dx) * 1.15) {
    state.fire = true;
    state.rightStartedFire = true;
    state.rightAnchorY = y;
  }
  if (anchorDelta <= -FOCUS_THRESHOLD && Math.abs(anchorDelta) > Math.abs(dx) * 1.15) {
    state.focus = true;
  } else if (anchorDelta >= -12) {
    state.focus = false;
  }
  state.rightLastY = y;
}

export function endRightTouch(state, pointerId, x, y, now, cancelled = false) {
  if (pointerId !== state.rightPointerId || !state.rightStart) return;
  if (cancelled) state.previousTap = null;
  if (!cancelled && !state.rightMoved && Math.hypot(x - state.rightStart.x, y - state.rightStart.y) < TAP_DISTANCE && now - state.rightStart.now < TAP_MAX_MS) {
    const prior = state.previousTap;
    if (prior && now >= prior.time && now - prior.time <= TAP_WINDOW_MS && Math.hypot(x - prior.x, y - prior.y) < TAP_PAIR_DISTANCE) {
      state.switchWeapon = true;
      state.previousTap = null;
    } else {
      state.previousTap = { x, y, time: now };
    }
  }
  state.rightPointerId = null;
  state.rightStart = null;
  state.rightAnchorY = null;
  state.rightLastY = null;
  state.rightMoved = false;
  state.rightStartedFire = false;
  state.fire = false;
  state.focus = false;
}

export function pressSpaceAuxAction(state, action) {
  if (action === 'bomb') state.bombPressed = true;
  if (action === 'special') state.specialPressed = true;
}

export function readSpaceTouchFrame(state) {
  const frame = {
    moveX: state.leftPointerId === null ? null : state.moveX,
    moveY: state.leftPointerId === null ? null : state.moveY,
    fire: state.fire,
    focus: state.focus,
    dash: state.dash,
    dashDirection: state.dashDirection,
    switchWeapon: state.switchWeapon,
    bombPressed: state.bombPressed,
    specialPressed: state.specialPressed,
  };
  state.dash = false;
  state.dashDirection = null;
  state.switchWeapon = false;
  state.bombPressed = false;
  state.specialPressed = false;
  return frame;
}
