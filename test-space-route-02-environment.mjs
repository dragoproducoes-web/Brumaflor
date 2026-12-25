import assert from 'node:assert/strict';
import {
  getSpaceRoutePlanetTransition,
  getSpaceRouteParallaxOffsets,
} from './src/space/space-route-02-environment.js';

const start = getSpaceRoutePlanetTransition(0, 960, 540);
const middle = getSpaceRoutePlanetTransition(.5, 960, 540);
const end = getSpaceRoutePlanetTransition(1, 960, 540);
assert.ok(start.earth.opacity > .9, 'Earth must be dominant at the beginning of the route');
assert.equal(start.titan.opacity, 1, 'Titan remains opaque while hidden beyond the horizon');
assert.ok(middle.earth.y > start.earth.y, 'Earth moves down the frame as the route progresses');
assert.ok(middle.titan.y > start.titan.y, 'Titan enters from above as the route progresses');
assert.ok(end.earth.y - end.earth.radius > 540, 'Earth fully exits through the lower edge by the final keyframe');
assert.equal(end.earth.opacity, 1, 'Earth exits the lower horizon without fading');
assert.equal(end.titan.opacity, 1, 'Titan enters the upper horizon without fading');
assert.ok(end.titan.radius > start.titan.radius, 'Titan grows as it approaches');
assert.ok(end.titan.y > 0 && end.titan.y < 540, 'Titan is framed visibly at arrival');

for (const progress of [0, .25, .5, .75, 1]) {
  const transition = getSpaceRoutePlanetTransition(progress);
  assert.ok(transition.earth.radius > 0 && transition.titan.radius > 0);
  assert.equal(transition.earth.opacity, 1, 'Earth imagery remains fully opaque');
  assert.equal(transition.titan.opacity, 1, 'Titan imagery remains fully opaque');
}
const offsets = getSpaceRouteParallaxOffsets(.5, 960, 540);
assert.ok(offsets.distant < offsets.mid && offsets.mid < offsets.near && offsets.near < offsets.foreground, 'parallax speed must increase from distant background to foreground');
const reset = getSpaceRouteParallaxOffsets(0, 960, 540);
assert.deepEqual(reset, { distant:0, mid:0, near:0, foreground:0 });
const clamped = getSpaceRoutePlanetTransition(5);
assert.deepEqual(clamped, end, 'route progress is clamped to the last keyframe');
console.log('PASS: Terra exits below, Titã enters from above and parallax offsets increase by depth layer');
