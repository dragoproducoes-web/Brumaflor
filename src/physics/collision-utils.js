const finite = value => typeof value === 'number' && Number.isFinite(value);

/** Liang–Barsky segment/AABB intersection, including zero-length and reversed segments. */
export function segmentIntersectsAabb(start, end, rect) {
  if (!start || !end || !rect || ![start.x, start.y, end.x, end.y, rect.x, rect.y, rect.w, rect.h].every(finite) || rect.w <= 0 || rect.h <= 0) return false;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  let minT = 0;
  let maxT = 1;
  const axes = [
    { origin: start.x, delta: dx, min: rect.x, max: rect.x + rect.w },
    { origin: start.y, delta: dy, min: rect.y, max: rect.y + rect.h },
  ];
  for (const axis of axes) {
    if (Math.abs(axis.delta) < 1e-12) {
      if (axis.origin < axis.min || axis.origin > axis.max) return false;
      continue;
    }
    let entry = (axis.min - axis.origin) / axis.delta;
    let exit = (axis.max - axis.origin) / axis.delta;
    if (entry > exit) [entry, exit] = [exit, entry];
    minT = Math.max(minT, entry);
    maxT = Math.min(maxT, exit);
    if (minT > maxT) return false;
  }
  return true;
}
