export const DOOR_FADE_DURATION = 1.18;
export function advanceDoorFade(fade, dt, onSwitch) {
  if (!fade) return { fade: null, alpha: 0, switched: false, finished: true };
  const elapsed = Math.min(DOOR_FADE_DURATION, fade.elapsed + Math.max(0, dt));
  const shouldSwitch = !fade.switched && elapsed >= DOOR_FADE_DURATION * 0.62;
  if (shouldSwitch) onSwitch?.(fade.portal, fade.destination);
  const next = elapsed >= DOOR_FADE_DURATION ? null : { ...fade, elapsed, switched: fade.switched || shouldSwitch };
  const alpha = Math.sin((elapsed / DOOR_FADE_DURATION) * Math.PI) * 0.82;
  return { fade: next, alpha, switched: shouldSwitch, finished: !next };
}
