export const INTERACTIVE_OBJECT_STATES = Object.freeze([
  'idle', 'available', 'grabbed', 'held', 'shaking', 'charged', 'thrown',
  'bouncing', 'damaged', 'broken', 'activated', 'consumed', 'anchored',
]);

export const INTERACTIVE_OBJECT_CAPABILITIES = Object.freeze([
  'grabbable', 'shakeable', 'throwable', 'activatable', 'breakable',
  'usableAsTool', 'usableAsWeapon', 'movementAid',
]);

const finite = value => typeof value === 'number' && Number.isFinite(value);
const positive = value => finite(value) && value > 0;

function serializabilityErrors(value, path = 'definition', ancestors = new Set()) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return [];
  if (typeof value === 'number') return Number.isFinite(value) ? [] : [`${path} must contain only finite numbers`];
  if (typeof value !== 'object') return [`${path} must contain JSON-safe data`];
  if (ancestors.has(value)) return [`${path} must not contain circular references`];
  const prototype = Object.getPrototypeOf(value);
  if (!Array.isArray(value) && prototype !== Object.prototype && prototype !== null) {
    return [`${path} must contain only plain objects and arrays`];
  }
  if (Object.getOwnPropertySymbols(value).length) return [`${path} must not contain symbol keys`];
  ancestors.add(value);
  const errors = [];
  for (const [key, child] of Object.entries(value)) {
    errors.push(...serializabilityErrors(child, Array.isArray(value) ? `${path}[${key}]` : `${path}.${key}`, ancestors));
  }
  ancestors.delete(value);
  return errors;
}

export function validateInteractiveObject(definition) {
  const errors = [];
  if (!definition || typeof definition !== 'object' || Array.isArray(definition)) {
    return { valid: false, errors: ['interactive object must be an object'] };
  }
  errors.push(...serializabilityErrors(definition));
  if (typeof definition.id !== 'string' || definition.id.trim() === '') errors.push('id must be a non-empty string');
  if (typeof definition.kind !== 'string' || definition.kind.trim() === '') errors.push('kind must be a non-empty string');
  for (const field of ['x', 'y']) if (!finite(definition[field])) errors.push(`${field} must be finite`);
  for (const field of ['w', 'h', 'mass']) if (!positive(definition[field])) errors.push(`${field} must be finite and positive`);

  const capabilities = definition.capabilities ?? {};
  if (!capabilities || typeof capabilities !== 'object' || Array.isArray(capabilities)) {
    errors.push('capabilities must be an object');
  } else {
    for (const [key, value] of Object.entries(capabilities)) {
      if (!INTERACTIVE_OBJECT_CAPABILITIES.includes(key)) errors.push(`unknown capability '${key}'`);
      if (typeof value !== 'boolean') errors.push(`capability '${key}' must be boolean`);
    }
    const enabled = key => capabilities[key] === true;
    if (enabled('shakeable') && !enabled('grabbable')) errors.push('shakeable objects must also be grabbable');
    if (enabled('throwable') && !enabled('grabbable')) errors.push('throwable objects must also be grabbable');
  }

  if (definition.kind === 'enemy') {
    const cap = capabilities && typeof capabilities === 'object' ? capabilities : {};
    const asksForManipulation = cap.grabbable || cap.shakeable || cap.throwable;
    if (definition.boss && asksForManipulation && !definition.bossManipulationRule) {
      errors.push('boss manipulation requires an explicit bossManipulationRule');
    } else if (asksForManipulation && !(definition.manipulable === true && definition.vulnerable === true)) {
      errors.push('enemy manipulation requires manipulable and vulnerable to be true');
    }
  }

  const physics = definition.physics ?? {};
  if (!physics || typeof physics !== 'object' || Array.isArray(physics)) errors.push('physics must be an object');
  else {
    for (const field of ['gravity', 'friction', 'maxSpeed']) {
      if (physics[field] !== undefined && (!finite(physics[field]) || physics[field] < 0)) errors.push(`physics.${field} must be finite and non-negative`);
    }
    if (physics.bounce !== undefined && (!finite(physics.bounce) || physics.bounce < 0 || physics.bounce > 1)) errors.push('physics.bounce must be between 0 and 1');
    if (physics.maxSpeed !== undefined && physics.maxSpeed <= 0) errors.push('physics.maxSpeed must be positive');
  }

  const shake = definition.shake ?? {};
  if (!shake || typeof shake !== 'object' || Array.isArray(shake)) errors.push('shake must be an object');
  else {
    for (const field of ['chargeRate', 'chargeThreshold', 'maxEnergy', 'decay']) {
      if (shake[field] !== undefined && (!finite(shake[field]) || shake[field] < 0)) errors.push(`shake.${field} must be finite and non-negative`);
    }
    const maxEnergy = shake.maxEnergy ?? 100;
    const threshold = shake.chargeThreshold ?? 100;
    if (maxEnergy <= 0) errors.push('shake.maxEnergy must be positive');
    if (threshold <= 0 || threshold > maxEnergy) errors.push('shake.chargeThreshold must be positive and no greater than maxEnergy');
  }

  if (definition.state !== undefined && !INTERACTIVE_OBJECT_STATES.includes(definition.state)) {
    errors.push(`state must be one of: ${INTERACTIVE_OBJECT_STATES.join(', ')}`);
  }
  if (definition.durability !== undefined && (!finite(definition.durability) || definition.durability <= 0)) {
    errors.push('durability must be finite and positive');
  }
  return { valid: errors.length === 0, errors };
}
