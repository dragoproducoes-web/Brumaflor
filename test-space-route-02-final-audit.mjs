import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as engine from './src/space/space-route-02-engine.js';
import { getSpaceRouteHudLayout, renderSpaceRoute02 } from './src/space/space-route-02-renderer.js';

const {
  createSpaceRoute02, updateSpaceRoute02, damageSpaceRoutePlayer,
  setSpaceRouteTestInfiniteHealth, damageBossArm, damageBossCore, damageBossHead, getSpaceMissionResult,
} = engine;

assert.equal(typeof setSpaceRouteTestInfiniteHealth, 'function', 'test mode must expose a guarded infinite-health toggle');
assert.equal(typeof damageBossCore, 'function', 'Lari must use one explicit vulnerable core damage function');
assert.equal(typeof damageBossArm, 'function', 'Lari must expose two independent arm damage targets');
assert.equal(typeof damageBossHead, 'function', 'Lari must expose a final humanoid head weak point');

// Test mode starts on the real final pre-boss wave, while preserving the actual wave list.
const state = createSpaceRoute02({ seed: 8303, testMode: true, infiniteHealth: true });
const preBoss = state.waves.at(-2);
assert.equal(state.testMode, true);
assert.ok(state.cameraY < preBoss.worldY && preBoss.worldY - state.cameraY <= 4, 'camera begins immediately before the final formation');
assert.deepEqual(state.spawnedWaves, state.waves.filter(wave => wave.worldY < preBoss.worldY).map(wave => wave.id), 'earlier waves are skipped without deleting the real route data');
assert.equal(state.boss, null, 'test mode must not skip the final formation and spawn Lari directly');
assert.equal(state.player.infiniteHealth, true);

const initialVitals = { health: state.player.health, armor: state.player.armor, lives: state.player.lives };
const infiniteDamage = damageSpaceRoutePlayer(state, 99, 'test-hit');
assert.equal(infiniteDamage.damaged, false);
assert.deepEqual({ health: state.player.health, armor: state.player.armor, lives: state.player.lives }, initialVitals, 'infinite health protects life and armor without disabling combat collisions');
assert.equal(setSpaceRouteTestInfiniteHealth(state, false), true);
state.player.armor = 0;
// Isolate hull damage after removing starting guardians; their interception is covered separately.
state.escorts.units = [null, null];
damageSpaceRoutePlayer(state, 1, 'test-hit');
assert.equal(state.player.health, initialVitals.health - 1, 'turning infinite health off restores normal damage');
assert.equal(setSpaceRouteTestInfiniteHealth(state, true), true);

updateSpaceRoute02(state, {}, 0.05);
assert.equal(state.preBossGateActive, true, 'the real final formation gate must activate in test mode');
assert.ok(state.enemies.some(enemy => enemy.waveId === preBoss.id), 'the real final formation must be spawned');
for (const enemy of state.enemies) if (enemy.waveId === preBoss.id) enemy.health = 0;
updateSpaceRoute02(state, {}, 1 / 60);
assert.ok(state.boss, 'Lari must be created after the final formation is cleared');
assert.equal(state.bossApproachActive, true);
assert.equal(state.boss.state, 'APPROACH');
assert.equal(state.bossEncounterState, 'BOSS_INTRO');
assert.equal(state.cameraEvents.filter(event => event.type === 'boss-intro').length, 1);
assert.ok(state.boss.core && state.boss.arms.left && state.boss.arms.right, 'Lari must have a core and two independently damageable arms');
for (let frame = 0; frame < 11; frame++) updateSpaceRoute02(state, {}, 0.25);
updateSpaceRoute02(state, {}, 0.1);
assert.equal(state.bossApproachActive, false);
assert.equal(state.bossEncounterState, 'BOSS_ACTIVE');
assert.equal(state.boss.state, 'MANIFESTATION');

const healthBefore = state.boss.health;
state.boss.vulnerability = 1;
assert.equal(damageBossCore(state, 50), false, 'core must be protected in phase one');
assert.equal(damageBossArm(state, 'left', 999), true);
assert.equal(damageBossArm(state, 'right', 999), true);
assert.equal(state.boss.phase, 2);
assert.equal(damageBossCore(state, 50), true);
assert.equal(state.boss.health, healthBefore - state.boss.arms.left.maxHealth - state.boss.arms.right.maxHealth - 50);
state.boss.vulnerability = 1;
assert.equal(damageBossCore(state, 999), true);
assert.equal(state.boss.phase, 3, 'crossing the core threshold must expose the unstable stage');
assert.equal(damageBossCore(state, 999), true);
assert.equal(state.boss.phase, 4, 'the unstable core must reveal the final humanoid head');
assert.equal(state.boss.defeated, false);
state.boss.vulnerability = 1;
assert.equal(damageBossHead(state, 9999), true);
assert.equal(state.boss.defeated, true);
updateSpaceRoute02(state, {}, 1 / 60);
assert.equal(state.status, 'victory', 'a test run ends after Lari is defeated for fast repetition');
assert.equal(state.bossEncounterState, 'VICTORY');
assert.deepEqual(getSpaceMissionResult(state).rewards, [], 'test runs must never produce persistent rewards');


// Campaign regression: traverse the real 21-wave table, do not rewrite waves or jump to Lari.
const campaign = createSpaceRoute02({ seed: 8303 });
campaign.player.health = campaign.player.maxHealth = 9999;
campaign.player.armor = campaign.player.maxArmor;
campaign.player.invulnerable = 999;
let campaignFrames = 0;
while (!campaign.boss && campaignFrames < 34000 && campaign.status === 'running') {
  updateSpaceRoute02(campaign, {}, 1 / 60);
  for (const enemy of campaign.enemies) enemy.health = 0;
  campaign.enemyProjectiles.length = 0;
  campaignFrames += 1;
}
assert.equal(campaign.waves.length, 21, 'full campaign smoke test must retain all route waves');
assert.ok(campaign.spawnedWaves.includes(campaign.waves.at(-2).id), 'the final formation must be spawned in its real campaign sequence');
assert.ok(campaign.boss, 'normal campaign must transition from the final formation into Lari');
assert.equal(campaign.bossApproachActive, true, 'the campaign must enter the Lari approach state');
while (campaign.bossApproachActive) updateSpaceRoute02(campaign, {}, 0.25);
assert.equal(campaign.bossEncounterState, 'BOSS_ACTIVE');
assert.equal(campaign.cameraEvents.filter(event => event.type === 'boss-approach-complete').length, 1);
assert.equal(campaign.cameraEvents.filter(event => event.type === 'boss-intro').length, 1, 'the boss intro must be idempotent');
assert.equal(campaign.preBossGateActive, false, 'the pre-boss gate must clear before combat begins');

const html = fs.readFileSync(new URL('./space-route-02.html', import.meta.url), 'utf8');
assert.match(html, /id="test-start-button"/, 'intro must offer the direct last-formation test');
assert.match(html, /id="test-infinite-start"/, 'infinite health must be configurable before test start');
assert.match(html, /id="test-infinite-toggle"/, 'infinite health must be toggleable during the test');
assert.doesNotMatch(html, /id="test-diagnostics"/, 'test mode must not draw telemetry text over the playfield');
assert.match(html, /#test-tools\{[^}]*top:78px/, 'in-run controls must stay below the 72px HUD');
const appSource = fs.readFileSync(new URL('./src/space/space-route-02.js', import.meta.url), 'utf8');
assert.match(appSource, /byId\('test-start-button'\)\.addEventListener\('click', \(\) => startMission\('test'\)\)/, 'test button must start test mode through the regular mission initializer');
assert.match(appSource, /startMission\(currentRunMode\)/, 'restart buttons must repeat the same selected mode');
assert.match(appSource, /event\.code === 'KeyI'.*toggleTestInfiniteHealth/, 'I must toggle infinite health while testing');
const frameSource = appSource.match(/function frame\(now\) \{[\s\S]*?\n\}/)?.[0] || '';
assert.match(frameSource, /const processingStart = performance\.now\(\)/, 'diagnostics must measure actual frame processing time, not only RAF interval');
assert.match(frameSource, /const renderStart = performance\.now\(\)/, 'diagnostics must measure renderer duration independently');
assert.match(frameSource, /updateTestMetrics\(frameMs,\s*performance\.now\(\) - processingStart,\s*renderMs\)/, 'test metrics must receive without rendering frame cadence, total processing and render durations');
assert.match(appSource, /usedJSHeapSize/, 'test diagnostics should sample JS heap size when the browser exposes it');
const testPersistenceBranch = appSource.match(/if \(state\.testMode\) \{[\s\S]*?endOverlay\.hidden = false;[\s\S]*?return;\s*\}/);
assert.ok(testPersistenceBranch, 'test completion must branch before campaign reward persistence');
assert.doesNotMatch(testPersistenceBranch[0], /applySpaceRoute02Result|localStorage\.setItem/, 'test completion cannot write campaign progress or rewards');
assert.equal(setSpaceRouteTestInfiniteHealth(campaign, true), false, 'infinite health must be unavailable in normal campaign mode');


const layout = getSpaceRouteHudLayout();
assert.deepEqual(Object.keys(layout), ['left', 'center', 'right', 'height']);
assert.ok(layout.left.x + layout.left.width < layout.center.x, 'left and center HUD regions cannot overlap');
assert.ok(layout.center.x + layout.center.width < layout.right.x, 'center and right HUD regions cannot overlap');
assert.ok(layout.height <= 76, 'the HUD must preserve most of the combat viewport');

const rendererSource = fs.readFileSync(new URL('./src/space/space-route-02-renderer.js', import.meta.url), 'utf8');
const bossRenderer = rendererSource.match(/function drawBoss\([\s\S]*?\n}\s*(?:export\s+)?function drawShip/);
assert.ok(bossRenderer, 'the boss renderer must remain available');
assert.doesNotMatch(bossRenderer[0], /createRadialGradient|\bglow\s*\(/, 'the boss cannot allocate screen-scale radial pink washes');
assert.doesNotMatch(bossRenderer[0], /boss\.parts/, 'the renderer cannot depend on multi-part boss entities');
const bloodColdRenderer = rendererSource.match(/function drawBloodCold\([\s\S]*?\n}\nfunction smooth01/);
assert.ok(bloodColdRenderer, 'the destination environment renderer must remain available');
assert.doesNotMatch(bloodColdRenderer[0], /glow\(g,\s*x,\s*y,\s*260,\s*'#bd426b'/, 'the destination cannot cast a large pink atmosphere wash over gameplay');

// Mock-canvas render verifies nested Canvas save/restore and isolation of inherited context effects.
const canvasState = { globalAlpha: 0.61, globalCompositeOperation: 'lighter', filter: 'blur(2px)', shadowBlur: 20, shadowColor: '#ff00ff' };
const canvasStack = [];
const canvasContext = new Proxy(canvasState, {
  get(target, key) {
    if (key in target) return target[key];
    if (key === 'save') return () => canvasStack.push({ ...target });
    if (key === 'restore') return () => { const previous = canvasStack.pop(); if (previous) { for (const k of Object.keys(target)) delete target[k]; Object.assign(target, previous); } };
    if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => ({ addColorStop() {} });
    if (key === 'measureText') return () => ({ width: 0 });
    if (key === 'getLineDash') return () => [];
    if (key === 'setLineDash') return () => {};
    return () => {};
  },
  set(target, key, value) { target[key] = value; return true; },
});
const renderState = createSpaceRoute02({ seed: 8303, testMode: true });
updateSpaceRoute02(renderState, {}, 0.05);
for (const enemy of renderState.enemies) enemy.health = 0;
updateSpaceRoute02(renderState, {}, 1 / 60);
assert.ok(renderState.boss, 'render validation requires a live Lari entity');
renderState.cameraY = 86000;
updateSpaceRoute02(renderState, {}, 1 / 60);
assert.equal(renderSpaceRoute02(canvasContext, renderState), true);
assert.equal(canvasStack.length, 0, 'all Canvas save calls must have matching restores');
assert.deepEqual(canvasState, { globalAlpha: 0.61, globalCompositeOperation: 'lighter', filter: 'blur(2px)', shadowBlur: 20, shadowColor: '#ff00ff' }, 'the renderer must restore caller Canvas state even after rendering Lari');
console.log('PASS: direct final-wave test, guarded infinite health, three-stage Lari with dual arms, test-only completion, isolated HUD columns and no pink screen-scale glow');
