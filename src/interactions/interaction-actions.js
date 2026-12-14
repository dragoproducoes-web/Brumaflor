/** Binds a modality's input edges/holds to object manipulation without owning the input system. */
export function createInteractionActions({
  system,
  getPlayer,
  getEnvironment = () => ({}),
  getThrowDirection = () => ({ x: 1, y: 0 }),
  getThrowStrength = () => undefined,
  onInteract = null,
} = {}) {
  if (!system || typeof system.grab !== 'function' || typeof system.update !== 'function') {
    throw new TypeError('interaction actions require an ObjectManipulationSystem-like service');
  }
  if (typeof getPlayer !== 'function') throw new TypeError('getPlayer must be a function');

  return {
    update(input, dt) {
      if (!input || typeof input.edge !== 'function' || typeof input.held !== 'function') {
        throw new TypeError('interaction update requires an input adapter with edge() and held()');
      }
      const player = getPlayer();
      const environment = getEnvironment(player) ?? {};
      if (input.edge('release')) system.release('manual');
      if (input.edge('grab')) system.grab(player, null, {
        maxReach: environment.maxReach,
        lineOfSight: environment.lineOfSight,
        isOccluded: environment.isOccluded,
      });
      if (system.heldId && input.held('shake')) system.shake(system.heldId, 1, dt);
      if (system.heldId && input.edge('throw')) {
        const strength = getThrowStrength(player, input, system.get(system.heldId));
        system.throwObject(system.heldId, getThrowDirection(player, input), strength);
      }
      if (input.edge('interact') && typeof onInteract === 'function') onInteract(player, environment);
      system.update(dt, { ...environment, player });
      return system.drainEvents();
    },
    release(reason = 'context-change') {
      return system.release(reason);
    },
  };
}
