const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const smooth01 = value => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

export function getSpaceRoutePlanetTransition(progress, width = 960, height = 540) {
  const p = clamp(Number.isFinite(progress) ? progress : 0, 0, 1);
  const earthTravel = smooth01(p);
  const titanTravel = smooth01((p - .2) / .8);
  const earthFade = 1;
  const titanFade = 1;
  return {
    progress: p,
    earth: {
      x: width * .5,
      y: height * .43 + earthTravel * height * 1.72,
      radius: width * (.29 - .045 * earthTravel),
      opacity: earthFade,
      scale: 1 - .18 * earthTravel,
    },
    titan: {
      x: width * (.79 - .09 * titanTravel),
      y: -height * .31 + titanTravel * height * .92,
      radius: width * (.068 + .128 * titanTravel),
      opacity: titanFade,
      scale: .76 + .24 * titanTravel,
    },
  };
}

export function getSpaceRouteParallaxOffsets(progress, width = 960, height = 540, postBossBlend = 0) {
  const p = clamp(Number.isFinite(progress) ? progress : 0, 0, 1);
  const recovery = clamp(Number.isFinite(postBossBlend) ? postBossBlend : 0, 0, 1);
  const speed = getSpaceRouteScrollSpeed(p, recovery);
  const factor = speed / 176;
  return Object.freeze({ distant: p * height * .035 * factor, mid: p * height * .16 * factor, near: p * height * .48 * factor, foreground: p * height * 1.05 * factor });
}

export const SPACE_ROUTE_02_PARALLAX_LAYERS = Object.freeze([
  Object.freeze({ id: 'distant-stars', speed: .035 }),
  Object.freeze({ id: 'nebula-dust', speed: .16 }),
  Object.freeze({ id: 'orbital-debris', speed: .48 }),
  Object.freeze({ id: 'foreground-rocks', speed: 1.05 }),
]);


export function getSpaceRouteScrollSpeed(progress, postBossBlend = 0) {
  const p = clamp(Number.isFinite(progress) ? progress : 0, 0, 1);
  const recovery = clamp(Number.isFinite(postBossBlend) ? postBossBlend : 0, 0, 1);
  const ramp = smooth01(p / .86);
  const highSpeed = 176 + ramp * 140;
  return highSpeed + (222 - highSpeed) * recovery;
}
