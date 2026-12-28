import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('./space-route-02.html', import.meta.url), 'utf8');
const js = await readFile(new URL('./src/space/space-route-02.js', import.meta.url), 'utf8');
const mainHtml = await readFile(new URL('./index.html', import.meta.url), 'utf8');
const sharedCss = await readFile(new URL('./assets/css/campaign-interface.css', import.meta.url), 'utf8');

const requiredIds = [
  'start-button','checkpoint-resume-button','pause-button','resume-button',
  'restart-button','end-restart','end-resume','space-pause-navigation',
  'space-pause-content','controls-close',
];
for (const id of requiredIds) {
  assert.ok(html.includes(`id="${id}"`), `menu keeps required control #${id}`);
}
assert.match(html, /data-space-page="controls"/, 'pause navigation exposes remappable controls inside the menu');
assert.match(html, /id="pause-overlay"[\\s\\S]*?href="\\.\\/index\\.html\\?hub=1"/,
  'pause menu exposes a direct return-to-hub link');
assert.doesNotMatch(html, /id="controls-button"|id="exit-button"/,
  'duplicate controls and exit buttons do not remain on the gameplay screen');
assert.match(html, /class="mission-character"/, 'intro includes an original pilot/ship identity illustration');
assert.match(html, /aria-label="Piloto da Travessia Vetorial"/, 'decorative pilot illustration has meaningful accessible labeling');
assert.match(html, /data-space-page="escorts"/, 'pause menu exposes elemental escort status');
assert.match(html, /data-space-page="route"/, 'pause menu exposes route overview');
assert.match(html, /prefers-reduced-motion:s*reduce/, 'decorative menu movement respects reduced motion preference');
assert.match(html, /:focus-visible/, 'menus provide a visible keyboard focus');
assert.match(html, /min-height:s*44px/, 'touch controls meet a 44px minimum target');
assert.match(js, /data-space-page/, 'existing pause section navigation remains wired');
assert.match(js, /checkpointResumeButton\?\.addEventListener/, 'checkpoint resume action remains wired');
assert.match(js, /pauseNavigation\?\.addEventListener/, 'pause menu selection remains wired');
assert.match(html, /campaign-interface\.css/, 'space menu imports shared campaign interface tokens');
assert.match(mainHtml, /campaign-interface\.css/, 'platform menu imports the same campaign interface tokens');
assert.match(sharedCss, /max-height:min\(90dvh,820px\)/, 'shared panels are constrained to the visible viewport');
assert.match(sharedCss, /#pause-panel/, 'phase-one pause panels receive the common layout');
assert.match(sharedCss, /#pause-overlay \.panel/, 'phase-two pause panel receives the same common layout');
assert.match(sharedCss, /env\(safe-area-inset-top\)/, 'shared overlays respect device safe areas');

console.log('PASS: space route menus preserve commands, expose original pilot identity, accessibility and responsive touch targets');
