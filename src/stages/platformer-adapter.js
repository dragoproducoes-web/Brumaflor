const LIFECYCLE_METHODS = [
  'prepare',
  'enter',
  'update',
  'render',
  'restore',
  'pause',
  'resume',
  'exit',
  'dispose',
];

/**
 * Exposes the existing platformer loop through the StageRuntime contract.
 * The adapter delegates only; it does not instantiate or reimplement legacy systems.
 */
export function createPlatformerAdapter(legacyHooks = {}) {
  if (!legacyHooks || typeof legacyHooks !== 'object' || Array.isArray(legacyHooks)) {
    throw new TypeError('Platformer adapter requires a legacy hooks object.');
  }

  const adapter = {};
  for (const method of LIFECYCLE_METHODS) {
    adapter[method] = (...args) => {
      const callback = legacyHooks[method];
      if (typeof callback !== 'function') return undefined;
      return callback.apply(legacyHooks, args);
    };
  }

  adapter.serialize = (...args) => {
    const callback = legacyHooks.serialize;
    if (typeof callback !== 'function') return null;
    const snapshot = callback.apply(legacyHooks, args);
    return snapshot === undefined ? null : snapshot;
  };

  return adapter;
}
