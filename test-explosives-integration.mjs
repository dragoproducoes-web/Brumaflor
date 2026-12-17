import {readFile,access} from 'node:fs/promises';
const [player,combat,renderer,main,html,audio]=await Promise.all([
 readFile('./src/player.js','utf8'),readFile('./src/combat.js','utf8'),readFile('./src/renderer.js','utf8'),readFile('./src/main.js','utf8'),readFile('./index.html','utf8'),readFile('./src/audio.js','utf8')
]);
await access('./assets/art_v6/explosives/pulse_grenade.svg');
for(const action of ["input.edge('emp')","input.edge('grenade')"])if(!player.includes(action))throw new Error(`Player does not route ${action}`);
for(const feature of ['activateEMP','launchGrenade','detonateGrenade','updateGrenades','empPulses','grenadePulses'])if(!combat.includes(feature))throw new Error(`Combat is missing ${feature}`);
for(const feature of ['pulseGrenade','empPulses','grenadeProjectiles','grenadePulses'])if(!renderer.includes(feature))throw new Error(`Renderer does not visualize ${feature}`);
if(!renderer.includes("this.rr(10,66,166,52")||!renderer.includes("EMP ${p.empCharges??2}/4")||!renderer.includes("GRANADAS ${p.grenades??0}/5"))throw new Error('HUD does not show separate EMP and grenade stocks');
if(!main.includes('reducedFlashes')||!main.includes('new AudioFeedback()')||!audio.includes('emp()')||!audio.includes('grenadeExplosion()')||!html.includes('data-control="grenade"')||!html.includes('data-control="emp"'))throw new Error('Accessibility setting or touch controls are not wired to explosive actions');
console.log('PASS: player inputs, Combat, custom grenade asset, effects, HUD, reduced-flash setting and touch controls are connected');
