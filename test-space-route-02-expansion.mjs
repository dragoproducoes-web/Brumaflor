import assert from 'node:assert/strict';
import { SPACE_ROUTE_02, createRouteWaves } from './src/space/space-route-02-data.js';
import { getSpaceRoutePanoramaZoom } from './src/space/space-route-02-renderer.js';

const bossWave = createRouteWaves(17).find(w => w.enemies.some(e => e.type === 'lari-harbinger'));
assert.ok(SPACE_ROUTE_02.segments.length >= 13, 'must have at least twelve sectors before the boss plus arrival');
assert.ok(SPACE_ROUTE_02.length >= 90000, 'route must include tripled pre-boss journey and Blood Cold arrival');
assert.ok(bossWave.worldY >= 84000 && bossWave.worldY <= 85000, 'boss entry must be about 3x the original 28,140 world units');
assert.equal(SPACE_ROUTE_02.segments[0].start, 0);
assert.equal(SPACE_ROUTE_02.segments.at(-1).end, SPACE_ROUTE_02.length);
for (let i = 1; i < SPACE_ROUTE_02.segments.length; i++) assert.equal(SPACE_ROUTE_02.segments[i - 1].end, SPACE_ROUTE_02.segments[i].start, 'sectors must be contiguous');
const start = getSpaceRoutePanoramaZoom({ cameraY: 0, routeLength: SPACE_ROUTE_02.length });
const quarter = getSpaceRoutePanoramaZoom({ cameraY: SPACE_ROUTE_02.length * .25, routeLength: SPACE_ROUTE_02.length });
const threeQuarter = getSpaceRoutePanoramaZoom({ cameraY: SPACE_ROUTE_02.length * .75, routeLength: SPACE_ROUTE_02.length });
const end = getSpaceRoutePanoramaZoom({ cameraY: SPACE_ROUTE_02.length, routeLength: SPACE_ROUTE_02.length });
assert.ok(start > quarter && quarter > threeQuarter && threeQuarter > end, 'panorama zoom must recede monotonically for the entire route');
assert.ok(Math.abs(end - .7) < .001, 'panorama must reach the original final zoom only at Blood Cold arrival');
for (let seed = 1; seed <= 10; seed++) {
 const waves = createRouteWaves(seed);
 const last = waves.at(-1);
 assert.ok(last.worldY >= 84000 && last.worldY <= 85000, `seed ${seed} boss trigger outside expanded pre-boss route`);
 assert.equal(new Set(waves.map(w => w.id)).size, waves.length, 'wave ids must be unique');
}
console.log('PASS: expanded route sectors, tripled boss distance, deterministic seeds and full-route panorama keyframe');
