const profile = value => Object.freeze({
  pause: 'Escape', interact: 'KeyI', map: 'KeyM', minimap: 'KeyH',
  grab: 'KeyE', shake: 'KeyQ', throw: 'KeyF', release: 'KeyR',
  ...value,
});

export const CONTROL_PROFILES = Object.freeze({
  topdown: profile({
    moveLeft: 'KeyA', moveRight: 'KeyD', moveUp: 'KeyW', moveDown: 'KeyS',
    aimLeft: 'ArrowLeft', aimRight: 'ArrowRight', aimUp: 'ArrowUp', aimDown: 'ArrowDown',
    fire: 'KeyJ', dash: 'ShiftLeft', grenade: 'KeyG', emp: 'KeyB',
    grab: 'KeyE', shake: 'KeyQ', throw: 'KeyF', release: 'KeyR',
  }),
  jetpack: profile({
    moveLeft: 'KeyA', moveRight: 'KeyD', thrust: 'KeyW', descend: 'KeyS',
    aimLeft: 'ArrowLeft', aimRight: 'ArrowRight', aimUp: 'ArrowUp', aimDown: 'ArrowDown',
    fire: 'KeyJ', boost: 'ShiftLeft',
  }),
  'vehicle-topdown': profile({
    accelerate: 'KeyW', brake: 'KeyS', steerLeft: 'KeyA', steerRight: 'KeyD',
    fire: 'KeyJ', boost: 'ShiftLeft', special: 'KeyG',
  }),
  'vehicle-side': profile({
    accelerate: 'KeyD', brake: 'KeyA', moveUp: 'KeyW', moveDown: 'KeyS',
    fire: 'KeyJ', boost: 'ShiftLeft', special: 'KeyG',
  }),
  'ship-side': profile({
    moveLeft: 'KeyA', moveRight: 'KeyD', moveUp: 'KeyW', moveDown: 'KeyS',
    fire: 'KeyJ', special: 'KeyB', boost: 'ShiftLeft',
  }),
  'ship-topdown': profile({
    moveLeft: 'KeyA', moveRight: 'KeyD', moveUp: 'KeyW', moveDown: 'KeyS',
    fire: 'KeyJ', special: 'KeyB', boost: 'ShiftLeft', bomb: 'KeyG', switchWeapon: 'KeyL', focus: 'KeyK',
  }),
});

export function isControlProfile(modeId) {
  return Object.prototype.hasOwnProperty.call(CONTROL_PROFILES, modeId);
}

// Bindings remain available for backward compatibility; this list controls only
// which actions are advertised by each modality's help UI.
export const CONTROL_PROFILE_VISIBLE_ACTIONS = Object.freeze({
  topdown: Object.freeze(['moveLeft', 'moveRight', 'moveUp', 'moveDown', 'aimLeft', 'aimRight', 'aimUp', 'aimDown', 'fire', 'dash', 'grenade', 'emp', 'grab', 'shake', 'throw']),
  jetpack: Object.freeze(['moveLeft', 'moveRight', 'thrust', 'descend', 'aimLeft', 'aimRight', 'aimUp', 'aimDown', 'fire', 'boost']),
  'vehicle-topdown': Object.freeze(['accelerate', 'brake', 'steerLeft', 'steerRight', 'fire', 'boost', 'special']),
  'vehicle-side': Object.freeze(['accelerate', 'brake', 'moveUp', 'moveDown', 'fire', 'boost', 'special']),
  'ship-side': Object.freeze(['moveLeft', 'moveRight', 'moveUp', 'moveDown', 'fire', 'special', 'boost']),
  'ship-topdown': Object.freeze(['moveLeft', 'moveRight', 'moveUp', 'moveDown', 'fire', 'special', 'boost', 'bomb', 'switchWeapon', 'focus']),
});
