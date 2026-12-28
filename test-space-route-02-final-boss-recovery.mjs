import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createSpaceRoute02, updateSpaceRoute02, damageBossArm, resolveBossVictory } from './src/space/space-route-02-engine.js';
import { SPACE_ROUTE_02 } from './src/space/space-route-02-data.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('./space-route-02.html');
const app = read('./src/space/space-route-02.js');
const engine = read('./src/space/space-route-02-engine.js');
const renderer = read('./src/space/space-route-02-renderer.js');
const serviceWorker = read('./sw.js');

function spawnFromRealFinalGate(seed) {
  const state = createSpaceRoute02({ seed, testMode: true, infiniteHealth: true });
  const preBossWave = state.waves.at(-2);
  updateSpaceRoute02(state, {}, 0.05);
  assert.equal(state.preBossGateActive, true, `seed ${seed}: the real final formation gate must activate`);
  for (const enemy of state.enemies) if (enemy.waveId === preBossWave.id) enemy.health = 0;
  updateSpaceRoute02(state, {}, 1 / 60);
  assert.ok(state.boss, `seed ${seed}: Lari must be created when the real final gate clears`);
  return state;
}

for (let seed = 1; seed <= 10; seed++) {
  const state = spawnFromRealFinalGate(seed);
  const boss = state.boss;
  const cameraAtStart = state.cameraY;
  const startY = boss.y;
  assert.equal(state.bossApproachActive, true, `seed ${seed}: approach state must lock the camera`);
  assert.equal(boss.state, 'APPROACH', `seed ${seed}: Lari must enter instead of appearing fully formed`);
  assert.equal(state.bossEncounterState, 'BOSS_INTRO');
  assert.ok(boss.y + boss.h < cameraAtStart + SPACE_ROUTE_02.playfield.y,
    `seed ${seed}: Lari's full body must begin above the viewport`);
  assert.equal(boss.vulnerability, 0, `seed ${seed}: Lari cannot be damaged during entrance`);
  assert.equal(boss.pendingAttack, null);
  assert.equal(state.enemyProjectiles.length, 0);

  for (let frame = 0; frame < 11; frame++) updateSpaceRoute02(state, {}, 0.25);
  assert.equal(state.bossApproachActive, true, `seed ${seed}: a 2.75s approach must not finish early`);
  assert.equal(state.cameraY, cameraAtStart, `seed ${seed}: camera must remain still during entrance`);
  assert.ok(boss.y > startY, `seed ${seed}: Lari must descend visibly`);
  assert.equal(boss.pendingAttack, null, `seed ${seed}: no attack telegraph during entrance`);
  assert.equal(state.enemyProjectiles.length, 0, `seed ${seed}: no attack projectiles during entrance`);

  updateSpaceRoute02(state, {}, 0.1);
  assert.equal(state.bossApproachActive, false, `seed ${seed}: 2.8s approach must finish`);
  assert.equal(boss.state, 'MANIFESTATION');
  assert.equal(state.bossEncounterState, 'BOSS_ACTIVE');
  assert.equal(state.cameraEvents.filter(event => event.type === 'boss-approach-complete').length, 1);
  assert.ok(boss.y >= cameraAtStart + SPACE_ROUTE_02.playfield.y,
    `seed ${seed}: the whole boss must now be inside the visible field`);
  assert.ok(boss.y + boss.h <= cameraAtStart + SPACE_ROUTE_02.playfield.height,
    `seed ${seed}: the boss must fit inside the field before the fight`);
  assert.equal(boss.vulnerability, 0);

  for (let frame = 0; frame < 12; frame++) updateSpaceRoute02(state, {}, 0.1);
  assert.equal(boss.pendingAttack, null, `seed ${seed}: first attack must wait at least 1.2s after entrance`);
  updateSpaceRoute02(state, {}, 0.1);
  assert.ok(boss.pendingAttack, `seed ${seed}: combat should begin after the readable cooldown`);
  assert.equal(state.cameraEvents.filter(event => event.type === 'boss-approach-complete').length, 1);
  boss.vulnerability = 1;
  assert.equal(damageBossArm(state, 'left', 1), true, 'the boss silhouette must flash when a vulnerable part is hit');
  assert.ok(boss.hitFlash >= 0.42, 'hit feedback must last long enough to show multiple visible blinks');
  assert.ok(Number.isFinite(boss.hitFlashStartedAt), 'the blink cadence must start at the first hit');
  updateSpaceRoute02(state, {}, 0.2);
  assert.ok(boss.hitFlash > 0, 'the blink remains active during its visible pulse sequence');
  updateSpaceRoute02(state, {}, 0.25);
  assert.equal(boss.hitFlash, 0, 'the silhouette blink must fade instead of remaining stuck on');
}

// Active Lari encounter caps existing asteroids and suppresses new belt spawns;
// after victory it clears the remaining field without changing the boss reward flow.
const asteroidState = spawnFromRealFinalGate(505);
asteroidState.asteroids = Array.from({ length: 12 }, (_, index) => ({
  id: `recovery-test-asteroid-${index}`,
  x: 80 + index * 65,
  y: asteroidState.cameraY + 120 + index * 9,
  w: 34, h: 34, radius: 17, vx: 0, vy: 0, age: 0,
  destroyed: false, health: 10, maxHealth: 10,
}));
updateSpaceRoute02(asteroidState, {}, 1 / 60);
assert.ok(asteroidState.asteroids.length <= 4, 'Lari encounter must keep no more than four remnant asteroids');
const countBeforeVictory = asteroidState.asteroids.length;
asteroidState.boss.phase = 4;
asteroidState.boss.head.health = 0;
assert.equal(resolveBossVictory(asteroidState), true, 'the final head must permit boss victory');
assert.equal(asteroidState.asteroids.length, 0, 'boss victory must clear the remaining asteroid field');
const countAfterVictory = asteroidState.asteroids.length;
asteroidState.cameraY = 92000;
for (let frame = 0; frame < 5; frame++) updateSpaceRoute02(asteroidState, {}, 0.2);
assert.equal(asteroidState.asteroids.length, 0, 'the asteroid belt must stay suppressed after the boss is defeated');

// A boss hit must never paint its axis-aligned full-size bounding rectangle or collision geometry.
const bossDraw = renderer.match(/function drawBoss\([\s\S]*?\n}\s*(?:export\s+)?function drawShip/)?.[0] || '';
assert.ok(bossDraw, 'drawBoss must remain present');
assert.ok(bossDraw.includes('Math.floor(flashElapsed * 20)'), 'boss hits must trigger a visible alternating blink');
assert.ok(bossDraw.includes('g.clip()') && bossDraw.includes('g.fillRect(-260, -120, 520, 240)'), 'the bright flash must be clipped to the boss artwork silhouette');
assert.doesNotMatch(bossDraw, /fillRect\(\s*-boss\.w\s*\/\s*2\s*,\s*-boss\.h\s*\/\s*2\s*,\s*boss\.w\s*,\s*boss\.h\s*\)/,
  'boss hit feedback must not flash a huge rectangular bounding box');
assert.doesNotMatch(bossDraw, /strokeRect\([^)]*hitbox|stroke\w*\([^)]*hitbox/,
  'boss collision geometry must never be drawn over the artwork');

// Keep telemetry for diagnostics in state, but never put a monospaced debug line on gameplay.
assert.doesNotMatch(html, /id="test-diagnostics"/, 'the diagnostics overlay must not exist in the visible game page');
assert.doesNotMatch(app, /testDiagnostics\.textContent|id="test-diagnostics"/,
  'the app must not write telemetry into a visible DOM element');
assert.match(app, /state\.testMetrics/, 'test telemetry metrics must remain available in memory');

// An installed older PWA must fetch current JavaScript and images instead of serving stale cache-first assets.
assert.match(serviceWorker, /brumaflor-8-5-pwa-v7-route02-final-recovery/,
  'service worker cache version must be bumped to invalidate v6');
assert.match(serviceWorker, /const network = fetch\(request\)/,
  'same-origin resources must use network-first delivery');
assert.doesNotMatch(serviceWorker, /return hit \|\| network/,
  'cached stale content must not win over a successful network response');
assert.match(serviceWorker, /network\.catch[\s\S]*caches\.match/,
  'offline requests must retain a cache fallback');
assert.match(html, /updateViaCache:\s*'none'/,
  'the browser must check the service-worker script rather than reuse its old HTTP cache entry');
assert.ok(html.includes("addEventListener('controllerchange'"), 'the old page must notice when the new service worker takes control');
assert.ok(html.includes('window.location.reload()'), 'the active page must reload so stale in-memory game modules are replaced');


// Exercise Cache API/network precedence in a service-worker harness, including the offline fallback.
const workerListeners = new Map();
const cacheRecords = new Map([['brumaflor-old-cache', new Map()]]);
const cacheUrl = request => new URL(typeof request === 'string' ? request : request.url, 'https://brumaflor.test/').href;
const cachesHarness = {
  async open(name) {
    if (!cacheRecords.has(name)) cacheRecords.set(name, new Map());
    const entries = cacheRecords.get(name);
    return {
      async addAll(paths) { for (const path of paths) entries.set(cacheUrl(path), new Response(`precache:${path}`)); },
      async put(request, response) { entries.set(cacheUrl(request), response.clone()); },
    };
  },
  async keys() { return [...cacheRecords.keys()]; },
  async delete(name) { return cacheRecords.delete(name); },
  async match(request) {
    const key = cacheUrl(request);
    for (const entries of [...cacheRecords.values()].reverse()) {
      const match = entries.get(key);
      if (match) return match.clone();
    }
    return undefined;
  },
};
const workerSelf = {
  location: { origin: 'https://brumaflor.test' },
  addEventListener(type, callback) { workerListeners.set(type, callback); },
  skipWaiting() { return Promise.resolve(); },
  clients: { claim() { return Promise.resolve(); } },
};
let networkOnline = true;
const workerFetch = async request => {
  if (!networkOnline) throw new Error('simulated offline mode');
  return new Response(`fresh-network:${request.url}`, { status: 200 });
};
runInNewContext(serviceWorker, { self: workerSelf, caches: cachesHarness, fetch: workerFetch, URL, Response, Promise });
let lifecycle;
workerListeners.get('install')({ waitUntil(promise) { lifecycle = promise; } });
await lifecycle;
assert.ok(cacheRecords.has('brumaflor-8-5-pwa-v7-route02-final-recovery'), 'v7 cache must install');
lifecycle = null;
workerListeners.get('activate')({ waitUntil(promise) { lifecycle = promise; } });
await lifecycle;
assert.equal(cacheRecords.has('brumaflor-old-cache'), false, 'activation must delete the stale v6 cache');
const resourceRequest = { method: 'GET', url: 'https://brumaflor.test/src/space/space-route-02-renderer.js', mode: 'cors' };
cacheRecords.get('brumaflor-8-5-pwa-v7-route02-final-recovery').set(cacheUrl(resourceRequest), new Response('stale-cache-renderer'));
let responsePromise;
workerListeners.get('fetch')({ request: resourceRequest, respondWith(promise) { responsePromise = promise; } });
let resourceResponse = await responsePromise;
assert.equal(await resourceResponse.text(), `fresh-network:${resourceRequest.url}`, 'successful network responses must replace stale cache entries');
networkOnline = false;
responsePromise = null;
workerListeners.get('fetch')({ request: resourceRequest, respondWith(promise) { responsePromise = promise; } });
resourceResponse = await responsePromise;
assert.equal(await resourceResponse.text(), `fresh-network:${resourceRequest.url}`, 'offline requests must return the last known-good cached response');

console.log(`PASS: ten-seed Lari approach, bounded final asteroids (${countBeforeVictory} before victory/${countAfterVictory} after), no boss hitbox rectangle, silent test HUD and current-first PWA cache`);
