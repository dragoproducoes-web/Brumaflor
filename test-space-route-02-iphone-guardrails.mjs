import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('./space-route-02.html', import.meta.url), 'utf8');
const runtime = fs.readFileSync(new URL('./src/space/space-route-02.js', import.meta.url), 'utf8');
const touch = fs.readFileSync(new URL('./src/space/spacecraft-touch-controls.js', import.meta.url), 'utf8');
const renderer = fs.readFileSync(new URL('./src/space/space-route-02-renderer.js', import.meta.url), 'utf8');
const pages = fs.readFileSync(new URL('./.github/workflows/pages.yml', import.meta.url), 'utf8');
const worker = fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8');

assert.match(html, /height:100dvh/, 'layout must use the live iPhone viewport height');
assert.match(html, /#pause-overlay \.space-pause-panel\{max-height:100%;overflow:auto/, 'pause panel must scroll within the area below the weapon HUD');
assert.match(runtime, /gesturestart/);
assert.match(runtime, /gesturechange/);
assert.match(runtime, /touches\?\.length > 1/, 'multi-touch page zoom must be blocked without disabling one-finger controls');
assert.match(touch, /FIRE_THRESHOLD = 31/);
assert.match(touch, /FOCUS_THRESHOLD = 35/);
assert.match(renderer, /return state \? 1 : 1/, 'camera zoom must remain fixed at 1x');
assert.match(pages, /ref: \$\{\{ github\.ref_name \}\}/, 'preview must deploy the branch that triggered the workflow');
assert.match(worker, /brumaflor-8-5-pwa-v7-route02-final-recovery/, 'service worker cache version must invalidate stale preview assets');
assert.ok(worker.includes('const network = fetch(request)'), 'preview assets must prefer the live network over a stale cached response');
assert.ok(html.includes("updateViaCache: 'none'"), 'service worker updates must bypass the browser HTTP cache');
console.log('PASS: iPhone viewport, pause HUD clearance, no-zoom gestures, right-thumb tuning, fixed camera scale and branch-correct preview');
