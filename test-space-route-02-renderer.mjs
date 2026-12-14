import assert from 'node:assert/strict';
import { getSpaceRouteRenderProfile, getSpaceRouteSegmentLabel, getSpaceRouteCameraZoom, getSpaceRouteEffectProfile, getSpaceRouteSegmentBlend, getSpaceRoutePanoramaZoom, getSpaceRouteParallaxY, getBloodColdArrivalProfile, mapSpacePointerToLogical, SPACE_ROUTE_VIEW } from './src/space/space-route-02-renderer.js';

const expected = [
  ['earth-orbit','ÓRBITA TERRESTRE','earth'],
  ['cislunar-transit','CORREDOR CISLUNAR','earth'],
  ['asteroid-belt','CINTURÃO DE ASTEROIDES','asteroid'],
  ['asteroid-belt-deep','CAMPO DE ROCHAS PROFUNDAS','asteroid'],
  ['forgotten-datacenter','DATA CENTER ESQUECIDO','datacenter'],
  ['orbital-server-ruins','RUÍNAS DE INFRAESTRUTURA ORBITAL','datacenter'],
  ['wreck-graveyard','CEMITÉRIO DE DESTROÇOS','wrecks'],
  ['satellite-graveyard','CEMITÉRIO DE SATÉLITES','wrecks'],
  ['vacuum-garden','JARDIM DE VÁCUO','garden'],
  ['whale-migration','ROTA DE MIGRAÇÃO DAS BALEIAS','garden'],
  ['lari-first-manifestation','A PRIMEIRA FORMA','singularity'],
  ['nano-diamond-corridor','CORREDOR DE NANO-LOSANGOS','singularity'],
  ['blood-cold-approach','APROXIMAÇÃO DE SANGUE FRIO','blood-cold'],
];
const starts = [0,7000,14000,21000,28000,35000,42000,49000,56000,63000,70000,77000,85000];
expected.forEach(([id,label,palette],i)=>{
  const profile=getSpaceRouteRenderProfile(starts[i]+1);
  assert.equal(profile.segmentId,id);assert.equal(profile.palette,palette);
  assert.equal(getSpaceRouteSegmentLabel(starts[i]+1),label);
  assert.equal(profile.verticalScroll,true);
  assert.ok(profile.parallaxPlanes.includes('deep-stars'));
  assert.ok(profile.parallaxPlanes.includes('near-debris'));
});
assert.deepEqual(SPACE_ROUTE_VIEW,{width:960,height:540,title:'TRAVESSIA VETORIAL · TERRA → SANGUE FRIO'});
assert.deepEqual(mapSpacePointerToLogical({left:100,top:50,width:480,height:270},340,185),{x:480,y:270});
assert.deepEqual(mapSpacePointerToLogical({left:0,top:0,width:1920,height:1080},960,540),{x:480,y:270});
console.log('PASS: thirteen visual sector profiles, vertical parallax planes and fixed logical viewport');

assert.ok(getSpaceRouteCameraZoom({ segment: { id: 'earth-orbit' }, segmentEnteredAt: 0 }, 0) > 1, 'Earth departure should begin with a cinematic zoom');
assert.ok(getSpaceRouteCameraZoom({ segment: { id: 'blood-cold-approach' }, segmentEnteredAt: 10 }, 10) > 1, 'Sangue Frio reveal should begin with a cinematic zoom');
assert.ok(getSpaceRouteCameraZoom({ segment: { id: 'blood-cold-approach' }, segmentEnteredAt: 10, boss: { defeated: false } }, 10) < 1, 'boss framing should override segment zoom without changing simulation coordinates');

const fullEffects = getSpaceRouteEffectProfile(false);
const reducedEffects = getSpaceRouteEffectProfile(true);
assert.ok(fullEffects.vectorAfterimages > reducedEffects.vectorAfterimages, 'reduced flashes must simplify vector afterimages');
assert.ok(reducedEffects.vectorSlashAlpha < fullEffects.vectorSlashAlpha, 'reduced flashes must lower slash intensity');
assert.equal(reducedEffects.screenOverlayAlpha, 0, 'reduced flashes must remove full-field vector tint');
assert.equal(reducedEffects.shipBlinkEnabled, false, 'reduced flashes must disable rapid ship blinking');
console.log('PASS: reduced-flash profile preserves gameplay cues without high-frequency visual pulses');

const renderProfile = getSpaceRouteRenderProfile(12000);
assert.ok(renderProfile.drawOrder.indexOf('boss') < renderProfile.drawOrder.indexOf('projectiles'), 'hostile projectiles must render above boss art');
assert.ok(renderProfile.drawOrder.indexOf('projectiles') < renderProfile.drawOrder.indexOf('ship'), 'the player ship must remain visible above projectiles');
assert.ok(renderProfile.drawOrder.indexOf('particles') < renderProfile.drawOrder.indexOf('projectiles'), 'explosions and effects must never obscure hostile bullets');
assert.ok(renderProfile.drawOrder.includes('gameplay-veil'), 'the combat lane must preserve bullet contrast over dense environmental art');

const asteroidSegment = { start: 14000, end: 21000 };
assert.ok(getSpaceRouteSegmentBlend(asteroidSegment, 13525) > 0, 'next environment should begin appearing before the boundary');
assert.ok(getSpaceRouteSegmentBlend(asteroidSegment, 14000) > 0.45, 'environment should be visibly blended at the boundary');
assert.ok(getSpaceRouteSegmentBlend(asteroidSegment, 21325) < 0.1, 'previous environment should fade away after the boundary');
console.log('PASS: environment transitions blend over world distance before and after segment boundaries');

const nearStart = getSpaceRouteParallaxY(400, 1000, .6, 1600, 260);
const later = getSpaceRouteParallaxY(400, 1100, .6, 1600, 260);
assert.ok(later > nearStart, 'data centers and wrecks must drift down-screen as camera progress increases');
assert.ok(getSpaceRoutePanoramaZoom({ cameraY: 0, routeLength: 96000 }) > getSpaceRoutePanoramaZoom({ cameraY: 48000, routeLength: 96000 }));
assert.ok(Math.abs(getSpaceRoutePanoramaZoom({ cameraY: 96000, routeLength: 96000 }) - .7) < 1e-9);
console.log('PASS: world-aligned downward parallax and full-route photographic panorama zoom');

const bloodColdStart = getBloodColdArrivalProfile(85000);
const bloodColdEnd = getBloodColdArrivalProfile(96000);
assert.ok(bloodColdStart.x > bloodColdEnd.x && bloodColdStart.y < bloodColdEnd.y && bloodColdStart.radius < bloodColdEnd.radius, 'Sangue Frio must approach from beyond the screen edge and grow into the final arrival');
