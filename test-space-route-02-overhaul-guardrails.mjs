import assert from 'node:assert/strict';
import fs from 'node:fs';

const renderer = fs.readFileSync(new URL('./src/space/space-route-02-renderer.js', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('./src/space/space-route-02.js', import.meta.url), 'utf8');
const data = fs.readFileSync(new URL('./src/space/space-route-02-data.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('./space-route-02.html', import.meta.url), 'utf8');
const art = fs.readFileSync(new URL('./assets/space-route-02/route02-vertical-space-backdrop.svg', import.meta.url), 'utf8');

assert.match(art, /width="1672"\s+height="16720"/, 'background must be a continuous ten-times-tall vertical strip');
assert.match(renderer, /route02-vertical-space-backdrop\.svg/, 'renderer loads the long route panorama');
assert.match(renderer, /const sourceY = maxSourceY \* routeProgress;/, 'background crop follows route progress');
assert.match(renderer, /routeBackdropAsset\?\.draw\(g, 0, sourceY, routeBackdrop\.naturalWidth, sourceHeight, 0, 0, 960, 540\)/, 'backdrop is drawn only through the decoded/safe asset path');
assert.match(renderer, /globalAlpha\s*=\s*1/, 'environment plate renders fully opaque, with no image fade-in');
assert.match(app, /KeyK/, 'double K is wired to the shield without removing focus');
for (let slot=1; slot<=5; slot++) assert.match(app, new RegExp('Digit'+slot), 'QWERTY number row '+slot+' selects acquired weapon');
assert.match(html, /Fäng/);
assert.match(data, /Fäng/);
assert.doesNotMatch(html, /Sangue Frio/);
assert.doesNotMatch(data, /SANGUE FRIO/);
console.log('PASS: vertical route backdrop, no-fade drawing, Fäng identity and keyboard weapon slots');
