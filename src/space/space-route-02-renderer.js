import { SPACE_ROUTE_02, WEAPON_PROFILES, getRouteSegmentAt } from './space-route-02-data.js';
import { getSpaceEscortStatus } from './space-route-02-escorts.js';
import { getSpaceRoutePlanetTransition, getSpaceRouteParallaxOffsets } from './space-route-02-environment.js';
import { getRouteAsteroidVisualRadius } from './space-route-02-hazards.js';

const TAU = Math.PI * 2;
let lastSceneFailureSignature = null;
export const SPACE_ROUTE_BACKGROUND_LAYERS = Object.freeze([
  'base-panorama','deep-nebula','far-stars','mid-stars','near-stars',
  'orbital-haze','interstellar-dust','foreground-debris','constellation-lines',
  'navigation-glyphs','sector-environment','planetary-landmark',
  'singularity-landmark','near-field-dust','scanline-vignette',
]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };
export function getSpaceRouteParallaxY(baseY, progress, speed, period, offset = 0) {
  const cycle = Math.max(1, period);
  const position = (baseY + progress * speed) % cycle;
  return ((position + cycle) % cycle) - offset;
}
export const spaceWorldToScreenY = (worldY, cameraY = 0) => worldY - cameraY;
export const spaceScreenToWorldY = (screenY, cameraY = 0) => screenY + cameraY;
export function createDecodedImageAsset(src, onState = null, { retryOnError = false } = {}) {
  if (typeof Image === 'undefined') return null;
  const image = new Image();
  let status = 'loading';
  let settled = false;
  let decoding = false;
  let retryCount = 0;
  const setStatus = next => { status = next; if (typeof onState === 'function') onState(next); };
  const hasUsableImage = () => image.complete && image.naturalWidth > 0 && image.naturalHeight > 0;
  const finalize = () => {
    if (settled || decoding || !image.complete) return;
    decoding = true;
    if (!hasUsableImage()) {
      decoding = false;
      settled = true;
      setStatus('error');
      return;
    }

    // A successful load event plus valid intrinsic dimensions is the readiness
    // contract. decode() is only an optional warm-up: its rejection must not
    // permanently mark a usable image as missing.
    settled = true;
    setStatus('ready');
    decoding = false;
    try {
      const decodeResult = typeof image.decode === 'function' ? image.decode() : null;
      if (decodeResult && typeof decodeResult.catch === 'function') void decodeResult.catch(() => {});
    } catch {
      // Canvas draw attempts below remain the final authority on usability.
    }
  };
  image.decoding = 'async';
  image.onload = finalize;
  image.onerror = () => {
    if (retryOnError && retryCount === 0) {
      retryCount = 1;
      settled = false;
      decoding = false;
      setStatus('loading');
      const separator = src.includes('?') ? '&' : '?';
      image.src = `${src}${separator}brumaflor-retry=1`;
      return;
    }
    settled = true;
    setStatus('error');
  };
  image.src = src;
  if (image.complete) finalize();
  return {
    image,
    isReady: () => status === 'ready' && hasUsableImage(),
    draw(context, ...args) {
      if (status !== 'ready' || !hasUsableImage()) return false;
      try { context.drawImage(image, ...args); return true; }
      catch {
        // drawImage can fail for a transient context/state issue. Keep the
        // decoded asset available so the next animation frame can try again.
        return false;
      }
    },
  };
}
let routeBackdropReady = false;
const routeBackdropAsset = createDecodedImageAsset('./assets/space-route-02/route02-vertical-space-backdrop.svg', status => { routeBackdropReady = status === 'ready'; });
const routeBackdrop = routeBackdropAsset?.image || null;
let environmentArtReady = false;
const environmentArtAsset = createDecodedImageAsset('./assets/space-route-02/production-art-atlas.png', status => { environmentArtReady = status === 'ready'; });
const environmentArtSheet = environmentArtAsset?.image || null;
let shipSpritesReady = false;
const shipSpriteAsset = createDecodedImageAsset('./assets/space-route-02/ship-spritesheet-v2.png', status => { shipSpritesReady = status === 'ready'; }, { retryOnError: true });
const shipSpriteSheet = shipSpriteAsset?.image || null;

const ENVIRONMENT_ART = Object.freeze({
  'earth-orbit': { key: 'earth-orbit', frame: { x: 6, y: 40, width: 240, height: 308 } },
  'cislunar-transit': { key: 'derelict-station', frame: { x: 493, y: 40, width: 231, height: 308 } },
  'asteroid-belt': { key: 'asteroid-belt', frame: { x: 253, y: 40, width: 233, height: 308 } },
  'asteroid-belt-deep': { key: 'asteroid-belt', frame: { x: 253, y: 40, width: 233, height: 308 } },
  'forgotten-datacenter': { key: 'data-core', frame: { x: 728, y: 40, width: 229, height: 308 } },
  'orbital-server-ruins': { key: 'data-core', frame: { x: 728, y: 40, width: 229, height: 308 } },
  'wreck-graveyard': { key: 'derelict-station', frame: { x: 493, y: 40, width: 231, height: 308 } },
  'satellite-graveyard': { key: 'derelict-station', frame: { x: 493, y: 40, width: 231, height: 308 } },
  'vacuum-garden': { key: 'vacuum-garden', frame: { x: 961, y: 40, width: 234, height: 308 } },
  'whale-migration': { key: 'vacuum-garden', frame: { x: 961, y: 40, width: 234, height: 308 } },
  'lari-first-manifestation': { key: 'lari-manifestation', frame: { x: 1199, y: 40, width: 228, height: 308 } },
  'nano-diamond-corridor': { key: 'lari-manifestation', frame: { x: 1199, y: 40, width: 228, height: 308 } },
  'blood-cold-approach': { key: 'blood-cold', frame: { x: 1430, y: 40, width: 236, height: 308 } }
});

export function getSpaceRouteEnvironmentAsset(segmentId) {
  const asset = ENVIRONMENT_ART[segmentId];
  return asset ? {
    key: asset.key,
    src: './assets/space-route-02/production-art-atlas.png',
    frame: { ...asset.frame }
  } : null;
}

function drawEnvironmentArtwork(g, segmentId, segment, progress, time) {
  const asset = ENVIRONMENT_ART[segmentId];
  if (!asset || !environmentArtReady || !environmentArtSheet) return;
  const frame = asset.frame;
  const localProgress = clamp(
    (progress - segment.start) / Math.max(1, segment.end - segment.start), 0, 1
  );
  const scale = Math.max(960 / frame.width, 540 / frame.height);
  const imageWidth = frame.width * scale;
  const imageHeight = frame.height * scale;
  const motion = 1.015 + 0.018 * Math.sin(time * 0.00016 + segment.start * 0.0001);
  const width = imageWidth * motion;
  const height = imageHeight * motion;
  const travel = Math.max(0, height - 540) * 0.72;
  const x = (960 - width) / 2 + Math.sin(time * 0.00011 + segment.start * 0.001) * 7;
  const y = (540 - height) / 2 - (localProgress - 0.5) * travel;

  g.save();
  g.globalAlpha *= 0.96;
  if (!environmentArtAsset?.draw(g, frame.x, frame.y, frame.width, frame.height, x, y, width, height)) {
    g.restore();
    return false;
  }
  const depthShade = g.createLinearGradient(0, 0, 0, 540);
  depthShade.addColorStop(0, '#02061170');
  depthShade.addColorStop(0.48, '#02061112');
  depthShade.addColorStop(1, '#01040d85');
  g.globalAlpha *= 0.72;
  g.fillStyle = depthShade;
  g.fillRect(0, 0, 960, 540);
  g.restore();
}

export function getSpaceRouteShipSpriteSourceRect(frame) {
  if (![0, 1, 3].includes(frame)) return null;
  return { x: frame * 128, y: 0, width: 128, height: 128 };
}

function polygon(g, points, fill, stroke = null, width = 1) {
  g.beginPath(); points.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
}
function glow(g, x, y, radius, color, alpha = 1) {
  const gradient = g.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color); gradient.addColorStop(1, 'rgba(0,0,0,0)');
  g.save(); g.globalAlpha = alpha; g.fillStyle = gradient; g.fillRect(x - radius, y - radius, radius * 2, radius * 2); g.restore();
}
function hex(g, x, y, r, fill, stroke = null, rotation = Math.PI / 6) {
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = rotation + i * TAU / 6;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2; g.stroke(); }
}
function drawNebulaVeils(g,state,time){
  const progress=clamp((state.cameraY||0)/Math.max(1,state.routeLength||SPACE_ROUTE_02.length),0,1);
  g.save();g.globalAlpha=.15;
  for(let i=0;i<4;i++){
    const x=80+i*260+Math.sin(time*.00013+i*1.4)*26;
    const y=((i*157+state.cameraY*.045)%760)-110;
    const radius=170+(i%2)*70;
    glow(g,x,y,radius,i%2?'#4a6c9b':'#396d79',.14+progress*.02);
  }
  g.restore();
}
function drawNearFieldDust(g,state,time){
  const progress=clamp((state.cameraY||0)/Math.max(1,state.routeLength||SPACE_ROUTE_02.length),0,1);
  g.save();g.globalAlpha=.10+progress*.035;g.strokeStyle='#a8d9e8';g.lineWidth=.7;
  for(let i=0;i<42;i++){
    const x=hash(i*83+23)*960;
    const y=((hash(i*47+7)*640+state.cameraY*(.8+(i%4)*.11)+time*(4+i%6))%640)-40;
    const length=2+hash(i*19)*8;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+length*.22,y+length);g.stroke();
  }
  g.restore();
}
function drawStars(g, state, time) {
  const layers = [
    { count: 72, speed: 0.09, size: 0.8, alpha: 0.42, color: '#9eb7d2' },
    { count: 54, speed: 0.25, size: 1.2, alpha: 0.66, color: '#b6d5e8' },
    { count: 30, speed: 0.62, size: 1.8, alpha: 0.84, color: '#e0f7ff' },
  ];
  for (let layerIndex = 0; layerIndex < layers.length; layerIndex++) {
    const layer = layers[layerIndex];
    g.save(); g.globalAlpha = layer.alpha;
    for (let i = 0; i < layer.count; i++) {
      const x = hash(i * 11 + layerIndex * 89) * 960;
      const baseY = hash(i * 31 + layerIndex * 137) * 620;
      const y = ((baseY + state.cameraY * layer.speed + time * (2 + layerIndex)) % 620) - 40;
      const twinkle = 0.72 + Math.sin(time * 1.7 + i * 2.4) * 0.24;
      g.globalAlpha = layer.alpha * twinkle; g.fillStyle = layer.color;
      g.fillRect(x, y, layer.size, layer.size * (layerIndex === 2 ? 2.6 : 1));
      if (layerIndex === 2 && i % 7 === 0) { g.strokeStyle = '#a9d8f2'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 4, y); g.moveTo(x, y - 3); g.lineTo(x, y + 4); g.stroke(); }
    }
    g.restore();
  }
  const speedProgress = clamp(state.cameraY / (state.routeLength || SPACE_ROUTE_02.length), 0, 1);
  const streakLength = 3 + speedProgress * 15;
  g.save(); g.globalAlpha = .12 + speedProgress * .12; g.strokeStyle = '#a9c9e8'; g.lineWidth = .8;
  for (let i = 0; i < 14; i++) {
    const x = hash(i * 71 + 19) * 960;
    const baseY = hash(i * 43 + 7) * 620;
    const y = ((baseY + state.cameraY * (0.72 + (i % 3) * .16) + time * (8 + i % 4)) % 620) - 40;
    g.beginPath(); g.moveTo(x, y - streakLength); g.lineTo(x, y + streakLength); g.stroke();
  }
  g.restore();
}
function drawKardashevIII(g, time, progress) {
  // A star-system-scale collector swarm: the civilization is harvesting stellar output, not merely orbiting a planet.
  const cx = 860, cy = 70;
  g.save(); g.translate(cx, cy); g.rotate(-.18 + time * .006);
  for (let ring = 0; ring < 3; ring++) {
    const rx = 116 + ring * 34, ry = 34 + ring * 13;
    g.strokeStyle = ring === 1 ? '#8ad9df55' : '#d4b77b33'; g.lineWidth = ring === 1 ? 2 : 1;
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * TAU + ring * .18 + time * (.012 + ring * .003);
      const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2);
      const panel = g.createLinearGradient(-10, -4, 10, 5); panel.addColorStop(0, '#a6d8df'); panel.addColorStop(.5, '#345d79'); panel.addColorStop(1, '#16283e');
      g.fillStyle = panel; g.fillRect(-9, -4, 18, 8); g.strokeStyle = '#bce8e766'; g.lineWidth = .7; g.strokeRect(-9, -4, 18, 8);
      g.restore();
    }
  }
  // Energy conduits vanish toward the edge of the visible system.
  g.strokeStyle = '#5dd7d177'; g.lineWidth = 2;
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + time * .01; const sx = Math.cos(a) * 170, sy = Math.sin(a) * 48; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx * 1.4, sy * 1.8, sx * 2.2, sy * 2.8); g.stroke(); }
  g.restore();
  // Remote orbital habitats establish a populated, engineered system on a galactic scale.
  for (let i = 0; i < 4; i++) {
    const x = 150 + i * 195 + Math.sin(time * .05 + i) * 9;
    const y = 110 + (i % 2) * 48 + Math.sin(progress * .0002 + i) * 6;
    g.save(); g.translate(x, y); g.globalAlpha = .36;
    g.strokeStyle = '#70c6d8'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 0, 27, 8, -.2, 0, TAU); g.stroke();
    g.fillStyle = '#547d91'; g.fillRect(-12, -3, 24, 6); g.fillStyle = '#9ee7dc'; g.fillRect(-4, -8, 8, 4);
    g.strokeStyle = '#6dc8d8'; g.beginPath(); g.moveTo(-24, 0); g.lineTo(-40, -7); g.moveTo(24, 0); g.lineTo(40, 7); g.stroke();
    g.restore();
  }
}

function drawSun(g, time) {
  const x = 860, y = 70;
  glow(g, x, y, 170, '#ffb36a', .16);
  const sun = g.createRadialGradient(x - 12, y - 10, 2, x, y, 54); sun.addColorStop(0, '#fff6d2'); sun.addColorStop(.45, '#ffc477'); sun.addColorStop(1, '#d95d52');
  g.fillStyle = sun; g.beginPath(); g.arc(x, y, 42, 0, TAU); g.fill();
  g.save(); g.translate(x, y); g.rotate(time * .025); g.strokeStyle = '#ffca8c44'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 92, 23, -.15, 0, TAU); g.stroke(); g.restore();
}
function drawDatacenter(g, progress, time) {
  const baseAlpha = g.globalAlpha;
  const intro = clamp((progress - 28000) / 760, 0, 1);
  const smooth = intro * intro * (3 - 2 * intro);
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < 5; i++) {
      const worldY = 28380 + i * 470 + side * 190;
      const y = getSpaceRouteParallaxY(worldY, progress, .58, 1540, 260);
      const w = 112 + (i % 2) * 48, h = 236 + (i % 3) * 38;
      const x = side ? 960 - 240 * smooth + i * 9 : -190 + 105 * smooth - i * 8;
      if (y < -h - 30 || y > 570) continue;
      const grad = g.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, '#1a4e66'); grad.addColorStop(.45, '#102c43'); grad.addColorStop(1, '#07121f');
      g.fillStyle = grad; g.fillRect(x, y, w, h);
      g.strokeStyle = '#5fc9d366'; g.lineWidth = 2; g.strokeRect(x + 8, y + 8, w - 16, h - 16);
      for (let row = 0; row < 8; row++) for (let col = 0; col < 3; col++) {
        const pulse = .3 + .7 * Math.abs(Math.sin(time * .8 + i * 2 + row + col + side));
        g.globalAlpha = baseAlpha * pulse * .55; g.fillStyle = (row + col + i) % 4 ? '#58c9d6' : '#e6bd79';
        g.fillRect(x + 16 + col * 24, y + 20 + row * 24, 7, 11);
      }
      g.globalAlpha = baseAlpha;
      g.strokeStyle = '#9de9e455'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w / 2, y + h); g.lineTo(x + w / 2, y + h + 52); g.stroke();
    }
  }
  // Fixed world-anchored conduits bridge the two server banks; no per-frame random reshuffle.
  for (let i = 0; i < 5; i++) {
    const y = getSpaceRouteParallaxY(28420 + i * 310, progress, .48, 1380, 220);
    g.strokeStyle = '#42b7c233'; g.lineWidth = 2 + i % 2;
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(280, y - 55, 640, y + 55, 960, y - 20); g.stroke();
  }
}

function drawWrecks(g, progress, time) {
  for (let i = 0; i < 11; i++) {
    const trigger = 42000 + i * 175;
    const entry = clamp((progress - trigger) / 430, 0, 1);
    const ease = entry * entry * (3 - 2 * entry);
    const fromLeft = i % 2 === 0;
    const edgeX = fromLeft ? -150 : 1110;
    const targetX = hash(i * 19 + 3) * 1000 - 20;
    const x = edgeX + (targetX - edgeX) * ease;
    const worldY = 42400 + i * 405;
    const y = getSpaceRouteParallaxY(worldY, progress, .64, 1600, 260);
    const scale = .45 + hash(i * 73 + 7) * 1.25;
    if (y < -120 || y > 660 || x < -180 || x > 1140) continue;
    g.save(); g.translate(x, y); g.rotate((hash(i * 5) - .5) * .5 + time * .02); g.scale(scale, scale);
    const body = g.createLinearGradient(-60, -20, 70, 34); body.addColorStop(0, '#9b9da0'); body.addColorStop(.35, '#4b5a65'); body.addColorStop(1, '#111d2b');
    polygon(g, [[-65,-14],[-30,-30],[38,-22],[68,0],[34,22],[-45,18]], body, '#b5c4c966', 1.5);
    polygon(g, [[-22,-15],[4,-22],[28,-8],[15,15],[-16,10]], '#152230', '#718391', 1);
    for (let j = 0; j < 3; j++) { g.strokeStyle = j % 2 ? '#e5a36b55' : '#74d9e155'; g.lineWidth = 2; g.beginPath(); g.moveTo(-40 + j * 28, -10); g.lineTo(-22 + j * 24, 12); g.stroke(); }
    g.restore();
  }
}

function drawGarden(g, progress, time) {
  for (let side = 0; side < 2; side++) {
    const baseX = side ? 920 : 40;
    for (let i = 0; i < 4; i++) {
      const y = ((i * 170 + progress * .52) % 700) - 80;
      g.save(); g.translate(baseX, y); g.rotate(Math.sin(time * .4 + i) * .13); g.strokeStyle = '#3a997b'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(0, 130); g.bezierCurveTo(side ? -70 : 70, 80, side ? 50 : -50, 20, 0, -45); g.stroke();
      for (let n = 0; n < 4; n++) {
        const ny = 80 - n * 35; g.fillStyle = n % 2 ? '#287c72' : '#4ab18a';
        g.beginPath(); g.ellipse(side ? -24 : 24, ny, 28, 9, side ? -.45 : .45, 0, TAU); g.fill();
        g.strokeStyle = '#a3edb977'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, ny); g.lineTo(side ? -42 : 42, ny - 7); g.stroke();
      }
      glow(g, 0, -42, 28, '#73f0cf', .28); g.restore();
    }
  }
  // A distant cyborg whale gives the segment scale and a non-hostile silhouette.
  const wx = 475 + Math.sin(time * .24) * 150; const wy = ((180 + progress * .16) % 760) - 110;
  g.save(); g.translate(wx, wy); g.globalAlpha = .58; g.fillStyle = '#365b70'; g.beginPath(); g.ellipse(0, 0, 150, 48, -.08, 0, TAU); g.fill();
  polygon(g, [[-105,8],[-176,-32],[-154,12],[-176,43]], '#355a6b', '#7ac5d1', 1.5);
  g.fillStyle = '#1e3548'; g.beginPath(); g.ellipse(94, 0, 52, 32, .1, 0, TAU); g.fill();
  for (let i = -3; i <= 3; i++) { hex(g, i * 28, Math.sin(i) * 14, 10, '#74c8b9', '#b3f5e5'); }
  g.strokeStyle = '#79dfd2'; g.lineWidth = 2; g.beginPath(); g.moveTo(-60, 25); g.quadraticCurveTo(0, 75, 65, 28); g.stroke();
  g.restore();
}
const SINGULARITY_SILHOUETTES = [
  { x: -125, y: -20, r: 22, count: 5 }, { x: 120, y: -24, r: 23, count: 5 },
  { x: 0, y: 20, r: 25, count: 7 }, { x: -25, y: 112, r: 18, count: 4 },
  { x: -70, y: -110, r: 17, count: 4 }, { x: 72, y: -108, r: 17, count: 4 },
];
export function drawSingularity(g, progress, time) {
  const centerX = 480, centerY = 245;
  const rotation = time * .11;
  // The flock forms an enormous black avian/reptilian outline, then breaks into particles.
  g.save(); g.translate(centerX, centerY); g.rotate(rotation * .22); g.globalAlpha *= .65;
  SINGULARITY_SILHOUETTES.forEach((group, groupIndex) => {
    for (let i = 0; i < group.count; i++) {
      const a = i / group.count * TAU + rotation * (groupIndex % 2 ? -1 : 1);
      const x = group.x + Math.cos(a) * group.r * .8; const y = group.y + Math.sin(a) * group.r * .8;
      hex(g, x, y, 11 + hash(groupIndex * 9 + i) * 7, '#05070d', '#263342', a);
    }
  });
  polygon(g, [[-180,-8],[-85,-62],[-20,-28],[0,-90],[35,-35],[115,-82],[180,-25],[85,35],[25,20],[-25,90],[-80,38]], '#05070b', '#25323d', 2);
  g.restore();
  for (let i = 0; i < 24; i++) {
    const a = hash(i * 11) * TAU + time * .12; const r = 95 + hash(i * 17) * 175;
    const x = centerX + Math.cos(a) * r; const y = centerY + Math.sin(a) * r * .55;
    hex(g, x, y, 4 + hash(i * 29) * 6, '#080b12', '#34414c', a);
  }
  // Keep the boundary neutral and lightweight; no pink bloom over the playfield.
  g.save(); g.globalAlpha = .12; g.strokeStyle = '#35414b'; g.lineWidth = 1.2;
  g.beginPath(); g.ellipse(centerX, centerY, 188, 112, -.08, 0, TAU); g.stroke(); g.restore();
}
export function getBloodColdArrivalProfile(progress) {
  const t = clamp((progress - 85000) / 11000, 0, 1);
  const eased = t * t * (3 - 2 * t);
  return { x: 1080 - 360 * eased, y: -100 + 295 * eased, radius: 68 + 117 * eased };
}
function drawBloodCold(g, progress, time) {
  const arrival = getBloodColdArrivalProfile(progress);
  const x = arrival.x, y = arrival.y, radius = arrival.radius + Math.sin(time * .12) * 4;
  g.save(); g.globalAlpha = .20; g.strokeStyle = '#bd426b'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, radius * 1.42, radius * .46, -.22, 0, TAU); g.stroke(); g.restore();
  const planet = g.createRadialGradient(x - 60, y - 70, 12, x, y, radius); planet.addColorStop(0, '#d0a0a4'); planet.addColorStop(.25, '#9a4f68'); planet.addColorStop(.62, '#4a304c'); planet.addColorStop(1, '#0b1024');
  g.fillStyle = planet; g.beginPath(); g.arc(x, y, radius, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(x, y, radius, 0, TAU); g.clip();
  for (let i = 0; i < 8; i++) { g.strokeStyle = i % 2 ? '#e7a0a055' : '#7e8fa066'; g.lineWidth = 9 + i % 3 * 3; g.beginPath(); g.ellipse(x + (i - 4) * 18, y + (i - 3) * 24, radius * .9, 15 + i * 5, -.4, 0, TAU); g.stroke(); }
  g.restore();
  g.strokeStyle = '#e2a2b077'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, radius * 1.42, radius * .34, -.22, 0, TAU); g.stroke();
  if (progress >= 94000) { g.fillStyle = '#c5d8e4'; g.font = '600 10px system-ui'; g.fillText('FÄNG', x - 100, y + radius + 24); }
}
function smooth01(value) { const t = clamp(value, 0, 1); return t * t * (3 - 2 * t); }
export function drawEarthFallback(g, transition) {
  const earth = transition.earth;
  if (earth.opacity <= .002) return;
  const x = earth.x, y = earth.y, radius = earth.radius;
  g.save(); g.globalAlpha *= earth.opacity;
  glow(g, x, y, radius * 1.28, '#3c9bd7', .28);
  const globe = g.createRadialGradient(x - radius * .38, y - radius * .42, radius * .04, x, y, radius);
  globe.addColorStop(0, '#8ed6ed'); globe.addColorStop(.3, '#2879b6'); globe.addColorStop(.76, '#0b315e'); globe.addColorStop(1, '#041224');
  g.fillStyle = globe; g.beginPath(); g.arc(x, y, radius, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(x, y, radius, 0, TAU); g.clip();
  for (let i = 0; i < 9; i++) {
    const cx = x + Math.sin(i * 2.13) * radius * .64;
    const cy = y + (i - 4) * radius * .19;
    const w = radius * (.14 + (i % 3) * .06);
    const h = radius * (.09 + (i % 2) * .04);
    g.fillStyle = i % 2 ? '#4d9864' : '#65a878';
    g.beginPath(); g.ellipse(cx, cy, w, h, (i - 4) * .13, 0, TAU); g.fill();
  }
  g.strokeStyle = '#e9f7ff66'; g.lineWidth = radius * .045;
  for (let i = 0; i < 7; i++) {
    const cy = y - radius * .7 + i * radius * .22;
    g.beginPath(); g.ellipse(x + Math.sin(i * 1.8) * radius * .22, cy, radius * .88, radius * .08, -.12, .1, Math.PI * 1.9); g.stroke();
  }
  g.restore();
  g.strokeStyle = '#9fdcff88'; g.lineWidth = Math.max(2, radius * .018);
  g.beginPath(); g.arc(x, y, radius * .985, -.4, 2.9); g.stroke();
  g.restore();
}

function drawTitanTransit(g, state, time) {
  const routeLength = Math.max(1, state.routeLength || SPACE_ROUTE_02.length);
  const progress = clamp((state.cameraY || 0) / routeLength, 0, 1);
  const transition = getSpaceRoutePlanetTransition(progress);
  const titan = transition.titan;
  if (titan.opacity <= .002) return;
  const x = titan.x, y = titan.y, radius = titan.radius * titan.scale;
  g.save(); g.globalAlpha *= titan.opacity;
  // Titan's upper blue haze and amber hydrocarbon atmosphere are deliberately distinct.
  glow(g, x, y, radius * 1.65, '#d17b42', .18);
  glow(g, x - radius * .18, y - radius * .84, radius * .9, '#85b9df', .2);
  const globe = g.createRadialGradient(x - radius * .38, y - radius * .42, radius * .04, x, y, radius);
  globe.addColorStop(0, '#f1c68d'); globe.addColorStop(.32, '#c88550'); globe.addColorStop(.7, '#995539'); globe.addColorStop(1, '#30213a');
  g.fillStyle = globe; g.beginPath(); g.arc(x, y, radius, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(x, y, radius, 0, TAU); g.clip();
  for (let band = 0; band < 10; band++) {
    const bandY = y - radius * .82 + band * radius * .18;
    g.strokeStyle = band % 2 ? '#efb47745' : '#6b3d4566';
    g.lineWidth = radius * (.025 + (band % 3) * .012);
    g.beginPath(); g.ellipse(x + Math.sin(band * .8 + time * .01) * radius * .16, bandY, radius * .94, radius * .13, -.1, .1, Math.PI * 1.95); g.stroke();
  }
  g.restore();
  g.strokeStyle = '#a8d6f288'; g.lineWidth = Math.max(2, radius * .045);
  g.beginPath(); g.arc(x, y, radius * 1.015, Math.PI * 1.08, Math.PI * 1.95); g.stroke();
  g.strokeStyle = '#f3c38a88'; g.lineWidth = Math.max(1, radius * .014);
  g.beginPath(); g.arc(x, y, radius * 1.04, -.7, .9); g.stroke();
  g.restore();
}

function drawRouteNavigationGlyphs(g,state,time){
  const routeLength=Math.max(1,state.routeLength||SPACE_ROUTE_02.length);
  const progress=clamp((state.cameraY||0)/routeLength,0,1);
  const offsets=getSpaceRouteParallaxOffsets(progress,960,540,state.postBossRecovery||0);
  g.save();
  // Distant constellation traces use a slow plane; they are scenery, never target markers.
  g.globalAlpha=.16;g.strokeStyle='#79b9d0';g.lineWidth=1;
  for(let group=0;group<5;group++){
    const seed=group*131+23;
    const x=80+hash(seed)*800;
    const y=((group*151+offsets.distant*1.7)%690)-80;
    g.beginPath();
    g.moveTo(x-16,y-12);g.lineTo(x+8,y-26);g.lineTo(x+27,y+4);g.lineTo(x+48,y-8);g.stroke();
    for(const point of [[x-16,y-12],[x+8,y-26],[x+27,y+4],[x+48,y-8]]){
      g.beginPath();g.arc(point[0],point[1],2.2,0,TAU);g.fillStyle='#b5e7e8';g.fill();
    }
  }
  // Navigation glyphs slide along their own middle layer. They are deliberately peripheral.
  for(let i=0;i<9;i++){
    const side=i%2?1:-1;
    const x=side<0?70+hash(i*19+9)*120:770+hash(i*19+9)*120;
    const y=((i*83+offsets.mid*2.15)%680)-70;
    const size=13+hash(i*31+4)*15;
    g.save();g.translate(x,y);g.rotate(Math.sin(time*.12+i)*.12);
    g.globalAlpha=.11;
    g.strokeStyle=i%3===0?'#be9fdb':'#77c5d0';
    g.beginPath();g.arc(0,0,size,0,TAU);g.stroke();
    g.beginPath();g.moveTo(-size*.72,0);g.lineTo(size*.72,0);g.moveTo(0,-size*.72);g.lineTo(0,size*.72);g.stroke();
    g.beginPath();g.moveTo(0,-size);g.lineTo(size*.75,size*.55);g.lineTo(-size*.75,size*.55);g.closePath();g.stroke();
    g.fillStyle='#c5eff0';g.font='8px monospace';g.textAlign='center';g.fillText(['⌖','◇','⋈','⌬'][i%4],0,3);
    g.restore();
  }
  // Orbital rings and distant silhouettes increase depth without competing with the ship.
  for(let i=0;i<4;i++){
    const x=i%2?880:80;
    const y=((i*173+offsets.near*1.45)%760)-100;
    const radius=25+(i%3)*9;
    g.save();g.globalAlpha=.1;g.strokeStyle='#83c3d4';g.lineWidth=1.2;
    g.beginPath();g.ellipse(x,y,radius*1.5,radius*.55,time*.015+i,0,TAU);g.stroke();
    g.beginPath();g.arc(x,y,radius*.28,0,TAU);g.stroke();
    g.restore();
  }
  g.restore();
}

function drawTransitDepthLayers(g, state, time) {
  const routeLength = Math.max(1, state.routeLength || SPACE_ROUTE_02.length);
  const progress = clamp((state.cameraY || 0) / routeLength, 0, 1);
  const offsets = getSpaceRouteParallaxOffsets(progress, 960, 540, state.postBossRecovery || 0);
  g.save();
  // Distant nebula barely drifts; orbital dust and nearby debris move faster.
  for (let i = 0; i < 5; i++) {
    const x = 110 + i * 188 + Math.sin(time * .03 + i) * 12;
    const y = ((i * 137 + offsets.distant) % 680) - 70;
    glow(g, x, y, 90 + (i % 2) * 45, i % 2 ? '#426d9c' : '#315b74', .055);
  }
  for (let i = 0; i < 24; i++) {
    const x = hash(i * 29 + 4) * 960;
    const y = ((hash(i * 17 + 9) * 620 + offsets.mid) % 620) - 30;
    g.globalAlpha = .11 + hash(i * 47) * .13; g.fillStyle = i % 3 ? '#8cc7d7' : '#e4c28d';
    g.beginPath(); g.arc(x, y, .7 + hash(i * 31) * 1.5, 0, TAU); g.fill();
  }
  for (let i = 0; i < 7; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side < 0 ? 14 + hash(i * 13) * 52 : 894 + hash(i * 13) * 52;
    const y = ((i * 97 + offsets.foreground) % 720) - 90;
    const size = 5 + hash(i * 37) * 12;
    g.save(); g.translate(x, y); g.rotate(hash(i * 19) * TAU + time * .008);
    polygon(g, [[-size,-size*.35],[-size*.42,-size],[size*.45,-size*.7],[size,.18],[size*.3,size],[-size*.8,size*.6]], '#111925aa', '#77909a44', .8);
    g.restore();
  }
  g.restore();
}

export function getSpaceRouteSegmentBlend(segment, progress, width = 920) {
  const fadeIn = segment.start <= 0 ? 1 : smooth01((progress - (segment.start - width)) / width);
  const fadeOut = segment.end >= SPACE_ROUTE_02.length ? 1 : 1 - smooth01((progress - (segment.end - width)) / width);
  return clamp(fadeIn * fadeOut, 0, 1);
}
function drawSegmentEnvironment(g, segment, progress, time, bossActive) {
  g.save();
  // The vertical panorama owns this layer; legacy atlas crops are only an opaque fallback.
  if (!routeBackdropReady || !routeBackdropAsset?.isReady()) drawEnvironmentArtwork(g, segment.id, segment, progress, time);
  switch (segment.id) {
    case 'earth-orbit': {
      drawKardashevIII(g, time, progress); drawSun(g, time);
      break;
    }
    case 'asteroid-belt':
    case 'asteroid-belt-deep': break;
    case 'cislunar-transit': drawKardashevIII(g, time, progress); break;
    case 'forgotten-datacenter':
    case 'orbital-server-ruins': drawDatacenter(g, progress, time); break;
    case 'wreck-graveyard':
    case 'satellite-graveyard': drawWrecks(g, progress, time); break;
    case 'vacuum-garden':
    case 'whale-migration': drawWrecks(g, progress * .3, time); drawGarden(g, progress, time); break;
    case 'lari-first-manifestation':
    case 'nano-diamond-corridor': break;
    case 'blood-cold-approach':
      break;
  }
  g.restore();
}
export function getSpaceRouteShipSpriteFrame(player) {
  // Only use intact ship poses here. Dash, damage and Vector Rupture are
  // separate effects; effect-only atlas cells must never replace the ship.
  const bank = clamp((player?.vx || 0) / Math.max(1, player?.speed || 370), -1, 1);
  if (Math.abs(bank) > .16) return bank > 0 ? 1 : 3;
  return 0;
}

export function getSpaceRoutePanoramaZoom(state) {
  const routeLength = Math.max(1, Number(state?.routeLength) || SPACE_ROUTE_02.length);
  const progress = clamp(Number(state?.cameraY) || 0, 0, routeLength) / routeLength;
  const eased = progress * progress * (3 - 2 * progress);
  return 3.2 - 2.5 * eased;
}

function drawBackdrop(g, state, time) {
  const progress = state.cameraY;
  const routeLength = Math.max(1, state.routeLength || SPACE_ROUTE_02.length);
  const routeProgress = clamp(progress / routeLength, 0, 1);
  const segment = getRouteSegmentAt(progress);
  g.save();
  const sourceHeight = routeBackdrop?.naturalWidth > 0 ? routeBackdrop.naturalWidth * (540 / 960) : 0;
  const maxSourceY = routeBackdrop?.naturalHeight > 0 ? Math.max(0, routeBackdrop.naturalHeight - sourceHeight) : 0;
  const sourceY = maxSourceY * routeProgress;
  const backdropDrawn = !!routeBackdropReady && !!routeBackdropAsset?.draw(g, 0, sourceY, routeBackdrop.naturalWidth, sourceHeight, 0, 0, 960, 540);
  if (!backdropDrawn) {
    const base = g.createLinearGradient(0, 0, 0, 540);
    base.addColorStop(0, '#06172b'); base.addColorStop(.55, '#080d20'); base.addColorStop(1, '#030711');
    g.globalAlpha = 1; g.fillStyle = base; g.fillRect(0, 0, 960, 540);
    drawEarthFallback(g, getSpaceRoutePlanetTransition(routeProgress));
  }
  g.restore();
  drawNebulaVeils(g,state,time);
  drawStars(g, state, time);
  drawTransitDepthLayers(g, state, time);
  drawRouteNavigationGlyphs(g, state, time);
  const bossActive = !!state.boss && !state.boss.defeated;
  // Only current-sector gameplay structures render; no alpha crossfade between scene plates.
  drawSegmentEnvironment(g, segment, progress, time, bossActive);
  drawTitanTransit(g, state, time);
  if (progress >= 69000 && progress < 85000) {
    g.save(); g.globalAlpha = bossActive ? .16 : .82; drawSingularity(g, progress, time); g.restore();
  }
  drawNearFieldDust(g,state,time);
  g.save(); g.globalAlpha = .06; g.fillStyle = '#b6d8e9'; for (let y = 0; y < 540; y += 4) g.fillRect(0, y, 960, 1); g.restore();
  const vignette = g.createRadialGradient(480, 260, 130, 480, 260, 610);
  vignette.addColorStop(.28, '#02061000'); vignette.addColorStop(.66, '#01040c55'); vignette.addColorStop(1, '#000000ee');
  g.fillStyle = vignette; g.fillRect(0, 0, 960, 540);
  return segment;
}

function drawSpaceAsteroids(g,state,time){
  for(const asteroid of state.asteroids||[]){
    const depth=asteroid.depthScale||1;
    const radius=asteroid.radius||18;
    const size=radius*depth;
    const visualRadius=getRouteAsteroidVisualRadius(asteroid);
    const y=spaceWorldToScreenY(asteroid.y,state.cameraY);
    if(y < -visualRadius-38 || y > 578+visualRadius || asteroid.x+visualRadius < -40 || asteroid.x-visualRadius > 1000)continue;
    const vx=asteroid.vx||0,vy=(state.scrollSpeed||176)+(asteroid.vy||0);
    const trailLength=clamp(Math.hypot(vx,vy)*.14,18,76)*depth;
    g.save();
    g.globalAlpha=.42;
    g.strokeStyle=asteroid.loot?'#8cece3':'#8da2b7';
    g.lineWidth=Math.max(1.2,radius*.055);
    g.beginPath();
    g.moveTo(asteroid.x,y);
    g.lineTo(asteroid.x-vx/Math.max(1,Math.hypot(vx,vy))*trailLength,y-vy/Math.max(1,Math.hypot(vx,vy))*trailLength);
    g.stroke();
    g.restore();

    g.save();
    g.translate(asteroid.x,y);
    g.rotate(asteroid.rotation||0);
    g.scale(depth,depth);
    const nearLoot=!!asteroid.loot||asteroid.massClass==='heavy'||asteroid.massClass==='colossal';
    const accent=asteroid.secret?'#d5b5ff':asteroid.massClass==='colossal'?'#f0bd79':asteroid.loot?'#83f0d8':'#8aa9bb';
    const rock=g.createLinearGradient(-radius,-radius,radius,radius);
    rock.addColorStop(0,nearLoot?'#a7a49b':'#7c858b');
    rock.addColorStop(.24,nearLoot?'#596b70':'#505d68');
    rock.addColorStop(.68,nearLoot?'#263643':'#2b3540');
    rock.addColorStop(1,'#101722');
    if(nearLoot||asteroid.secret)glow(g,0,0,radius*1.68,accent,asteroid.secret?.28:.17);
    const vertices=Array.isArray(asteroid.vertices)&&asteroid.vertices.length>=8?asteroid.vertices:
      [[-.92*radius,-.22*radius],[-.58*radius,-.78*radius],[.08*radius,-radius],[.72*radius,-.66*radius],[radius,.05*radius],[.54*radius,.75*radius],[-.16*radius,.92*radius],[-.85*radius,.5*radius]];
    polygon(g,vertices,rock,nearLoot?accent:'#a9b1b4',nearLoot?1.8:1.1);
    for(const facet of (asteroid.facets||[]).slice(0,10)){
      if(!Array.isArray(facet)||facet.length<3)continue;
      g.save();g.globalAlpha=.12;
      polygon(g,facet,'#dce7e0','#b6c8d0',.6);
      g.restore();
    }
    for(const crater of (asteroid.craters||[]).slice(0,5)){
      g.save();
      const craterFill=g.createRadialGradient(crater.x-crater.r*.2,crater.y-crater.r*.3,1,crater.x,crater.y,crater.r*1.25);
      craterFill.addColorStop(0,'#111a26');craterFill.addColorStop(.66,'#283c48');craterFill.addColorStop(1,'#82939a');
      g.fillStyle=craterFill;g.beginPath();g.ellipse(crater.x,crater.y,crater.r*1.22,crater.r*.88,.24,0,TAU);g.fill();
      g.strokeStyle='#c0d2d0';g.globalAlpha=.35;g.lineWidth=1;g.beginPath();g.ellipse(crater.x,crater.y,crater.r*1.22,crater.r*.88,.24,Math.PI*1.05,Math.PI*1.92);g.stroke();
      g.restore();
    }
    g.save();
    g.strokeStyle=nearLoot?accent:'#c0c5bd';
    g.globalAlpha=nearLoot?.86:.35;
    g.lineWidth=nearLoot?2:1;
    g.beginPath();
    g.moveTo(-radius*.42,-radius*.18);
    g.lineTo(-radius*.12,radius*.02);
    g.lineTo(radius*.06,-radius*.08);
    g.lineTo(radius*.34,radius*.18);
    g.stroke();
    if(nearLoot){
      g.globalAlpha=.96;g.fillStyle=accent;
      g.beginPath();g.arc(radius*.12,-radius*.05,asteroid.massClass==='colossal'?5.5:3.4,0,TAU);g.fill();
      g.strokeStyle=accent;g.globalAlpha=.5;g.beginPath();g.arc(radius*.12,-radius*.05,9+Math.sin(time*5+asteroid.id.length)*1.4,0,TAU);g.stroke();
    }
    if(asteroid.secret){
      g.globalAlpha=.9;g.strokeStyle='#e2c5ff';g.lineWidth=1.5;
      g.beginPath();g.arc(0,0,radius*.58,-.6,1.1);g.stroke();
      g.beginPath();g.moveTo(-radius*.25,radius*.36);g.lineTo(radius*.24,-radius*.38);g.stroke();
    }
    g.restore();
    const ratio=clamp(asteroid.health/Math.max(1,asteroid.maxHealth),0,1);
    if(ratio<.999){
      g.strokeStyle='#121c26';g.lineWidth=3;g.beginPath();g.arc(0,0,radius*1.12,-Math.PI/2,Math.PI*1.5);g.stroke();
      g.strokeStyle='#8cebdc';g.lineWidth=2;g.beginPath();g.arc(0,0,radius*1.12,-Math.PI/2,-Math.PI/2+TAU*ratio);g.stroke();
    }
    g.restore();
  }
}

function drawSpaceSpecialEffects(g,state,time,reducedFlashes=false){
  for(const effect of state.specialEffects||[]){
    if(effect.type!=='emp-wave')continue;
    const x=effect.x,y=effect.screenSpace?effect.y:spaceWorldToScreenY(effect.y,state.cameraY);
    const radius=effect.radius||0;
    const progress=clamp(effect.age/Math.max(.01,effect.duration),0,1);
    const alpha=(reducedFlashes?.28:.62)*(1-progress);
    g.save();
    g.globalAlpha=alpha;
    g.strokeStyle='#8ffcff';
    g.lineWidth=reducedFlashes?1.5:2.5;
    g.shadowBlur=reducedFlashes?0:16;
    g.shadowColor='#64f7ff';
    for(let ring=0;ring<3;ring++){
      const r=Math.max(1,radius*(.58+ring*.2));
      g.globalAlpha=alpha*(1-ring*.16);
      g.beginPath();g.ellipse(x,y,r,r*(.78+ring*.06),0,0,TAU);g.stroke();
    }
    g.globalAlpha=alpha*.7;
    for(let ray=0;ray<18;ray++){
      const seed=(effect.seed+ray*97)>>>0;
      const angle=ray/18*TAU+Math.sin(time*7+ray)*.045;
      const inner=radius*(.72+((seed%23)/100));
      const outer=radius*(.91+((seed%17)/120));
      g.beginPath();g.moveTo(x+Math.cos(angle)*inner,y+Math.sin(angle)*inner);
      g.lineTo(x+Math.cos(angle)*outer,y+Math.sin(angle)*outer);g.stroke();
    }
    if(!reducedFlashes){
      g.globalAlpha=alpha*.34;
      g.fillStyle='#75f6ff';
      g.beginPath();g.arc(x,y,Math.max(2,radius*.12),0,TAU);g.fill();
    }
    g.restore();
  }
}

function drawDebrisBlocks(g, state) {
  for (const block of state.debrisBlocks || []) {
    const y = spaceWorldToScreenY(block.y, state.cameraY);
    if (y < -block.h - 24 || y > 564) continue;
    const x = block.x;
    g.save();
    const metal = g.createLinearGradient(x, y, x + block.w, y + block.h);
    metal.addColorStop(0, '#7b8c8b'); metal.addColorStop(.45, '#344b58'); metal.addColorStop(1, '#101d2a');
    g.fillStyle = metal; g.fillRect(x, y, block.w, block.h);
    g.strokeStyle = '#8bd8d0'; g.lineWidth = 1.5; g.strokeRect(x + 2, y + 2, block.w - 4, block.h - 4);
    g.strokeStyle = '#c5d4c966'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x + 6, y + 7); g.lineTo(x + block.w - 6, y + block.h - 7); g.moveTo(x + block.w - 6, y + 7); g.lineTo(x + 6, y + block.h - 7); g.stroke();
    g.fillStyle = '#b6f3dc'; g.fillRect(x + block.w * .42, y + block.h * .42, block.w * .16, block.h * .16);
    const ratio = clamp(block.health / block.maxHealth, 0, 1);
    if (ratio < 1) { g.fillStyle = '#101923'; g.fillRect(x, y - 5, block.w, 3); g.fillStyle = '#8ce5d7'; g.fillRect(x, y - 5, block.w * ratio, 3); }
    g.restore();
  }
}

function drawEnemy(g, enemy, cameraY, time) {
  const x = enemy.x, y = spaceWorldToScreenY(enemy.y, cameraY), w = enemy.w, h = enemy.h;
  if (y < -100 || y > 640) return;
  g.save(); g.translate(x + w / 2, y + h / 2); const flash = enemy.hitFlash > 0;
  if (enemy.type === 'cyborg-space-whale') {
    g.globalAlpha = .95; glow(g, 0, 0, w * .9, '#54cbbd', .22);
    g.fillStyle = flash ? '#e9fff6' : '#456f82'; g.beginPath(); g.ellipse(0, 0, w * .52, h * .28, -.08, 0, TAU); g.fill();
    polygon(g, [[-w*.4,0],[-w*.82,-h*.3],[-w*.7,0],[-w*.82,h*.3]], '#34566a', '#8bc8c8', 1.5);
    g.fillStyle = '#243c52'; g.beginPath(); g.ellipse(w*.35, 0, w*.19, h*.2, 0, 0, TAU); g.fill();
    for (let i = -2; i <= 2; i++) hex(g, i * 17, Math.sin(i) * 5, 7, '#78d4c6', '#c1fff0');
    g.strokeStyle = '#9de6d5'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w*.1,h*.2); g.quadraticCurveTo(0,h*.52,w*.25,h*.2); g.stroke();
  } else if (enemy.type === 'nano-serpent' || enemy.type === 'nano-diamond-flock' || enemy.type === 'nano-bird' || enemy.type === 'flock-anchor') {
    const count = enemy.type === 'nano-bird' ? 12 : enemy.type === 'flock-anchor' ? 7 : 18;
    for (let i = 0; i < count; i++) {
      const angle = i * TAU / count + time * (enemy.type === 'nano-serpent' ? .7 : -.22);
      const radius = enemy.type === 'nano-bird' ? w * .28 + Math.sin(i * 2) * 8 : w * .28;
      const px = Math.cos(angle) * radius; const py = Math.sin(angle) * radius * .7;
      hex(g, px, py, enemy.type === 'flock-anchor' ? 9 : 7, flash ? '#f3dfff' : '#05070c', '#586675', angle);
    }
    hex(g, 0, 0, w * .18, '#090c13', '#8d7ba7', time * .4);
    if (enemy.type === 'nano-bird') polygon(g, [[-w*.5,-4],[0,-h*.48],[w*.5,-4],[0,h*.16]], '#06080d', '#5d6877', 1.5);
  } else if (enemy.type === 'black-dart') {
    polygon(g, [[0,-h*.72],[w*.22,-h*.12],[w*.58,h*.34],[w*.16,h*.2],[0,h*.52],[-w*.16,h*.2],[-w*.58,h*.34],[-w*.22,-h*.12]], flash ? '#ffffff' : '#612d48', '#ff9aaf', 1.8);
    polygon(g, [[0,-h*.58],[w*.13,h*.12],[0,h*.33],[-w*.13,h*.12]], '#151c2b', '#ffd0cf', 1);
    g.fillStyle = '#ff617f'; g.beginPath(); g.arc(0,-h*.08,3.5,0,TAU); g.fill();
    g.strokeStyle = '#ff8ba0'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w*.42,-h*.2); g.lineTo(-w*.7,-h*.48); g.moveTo(w*.42,-h*.2); g.lineTo(w*.7,-h*.48); g.stroke();
  } else if (enemy.type === 'formation-wing') {
    polygon(g, [[0,-h*.6],[w*.2,-h*.12],[w*.66,h*.28],[w*.12,h*.16],[0,h*.5],[-w*.12,h*.16],[-w*.66,h*.28],[-w*.2,-h*.12]], flash ? '#ffffff' : '#7c405d', '#efb6c8', 1.6);
    polygon(g, [[0,-h*.48],[w*.1,h*.05],[0,h*.25],[-w*.1,h*.05]], '#141d2b', '#ffddd7', 1);
    for (let side of [-1,1]) { g.strokeStyle = '#ffbdca'; g.lineWidth = 2; g.beginPath(); g.moveTo(side*w*.24,0); g.lineTo(side*w*.52,-h*.2); g.stroke(); }
    g.fillStyle = '#ff6c93'; g.fillRect(-3,-h*.12,6,5);
  } else if (enemy.type === 'cyber-vine') {
    g.strokeStyle = flash ? '#fff' : '#58d5a2'; g.lineWidth = 7; g.beginPath(); g.moveTo(0,h*.5); g.bezierCurveTo(-w*.7,0,w*.7,-h*.2,0,-h*.5); g.stroke();
    for (let i = 0; i < 4; i++) { g.fillStyle = '#319c82'; g.beginPath(); g.ellipse(Math.sin(i * 4) * 18, -h*.3 + i*14, 14, 5, i, 0, TAU); g.fill(); }
  } else if (enemy.type === 'mineral-carrier') {
    const rock = g.createLinearGradient(-w/2,-h/2,w/2,h/2); rock.addColorStop(0,'#b6d0c5'); rock.addColorStop(.5,'#536c72'); rock.addColorStop(1,'#172b3a');
    polygon(g,[[-w*.5,-h*.15],[-w*.27,-h*.48],[w*.22,-h*.5],[w*.48,-h*.1],[w*.3,h*.42],[-w*.24,h*.48]],rock,'#a6e7d8',2);
    glow(g,0,0,24,'#52d7d3',.65); hex(g,0,0,8,'#a3fff2','#e2fff8');
  } else if (enemy.type === 'cargo-lock') {
    g.fillStyle = '#405769'; g.fillRect(-w*.42,-h*.36,w*.84,h*.72); g.strokeStyle = '#9cc4d1'; g.lineWidth = 3; g.strokeRect(-w*.42,-h*.36,w*.84,h*.72); hex(g,0,0,9,'#e9bc78','#fff0c5');
  } else {
    const color = flash ? '#ffffff' : enemy.type === 'relay-turret' ? '#d9a96c' : enemy.type === 'server-drone' ? '#76d9df' : enemy.type === 'wreck-leviathan' ? '#a6a5a0' : '#d98b9b';
    glow(g,0,0,w*.7,color,.13);
    if (enemy.type === 'relay-turret') { g.fillStyle = '#536b7d'; g.beginPath(); g.arc(0,0,w*.42,0,TAU); g.fill(); hex(g,0,0,w*.22,'#ffcf8c','#fff0ce'); }
    else if (enemy.type === 'server-drone') { hex(g,0,0,w*.43,'#1b5367','#8df4e9',time*.4); g.fillStyle = '#e6c58a'; g.fillRect(-4,-4,8,8); }
    else if (enemy.type === 'wreck-leviathan') { polygon(g,[[-w*.48,-h*.12],[-w*.25,-h*.42],[w*.34,-h*.3],[w*.5,0],[w*.2,h*.4],[-w*.42,h*.25]],'#485b6b','#b2c4c9',2); }
    else { polygon(g,[[0,-h*.52],[w*.42,-h*.08],[w*.22,h*.48],[-w*.22,h*.48],[-w*.42,-h*.08]],color,'#ffe0d5',1.4); }
  }
  // Telegraph is visible before any hostile projectile is emitted.
  if (enemy.fireTelegraph > 0 && (!enemy.neutralUntilProvoked || enemy.provoked)) {
    const pulse = .55 + Math.sin(time * 24) * .2;
    g.globalAlpha = pulse;
    g.strokeStyle = '#ffd58b'; g.lineWidth = 1.5; g.setLineDash([3, 3]);
    g.beginPath(); g.arc(0, 0, Math.max(w, h) * (.54 + (0.34 - enemy.fireTelegraph) * .55), 0, TAU); g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#ffe7bd'; g.font = '700 7px system-ui'; g.textAlign = 'center'; g.fillText('!', 0, -h * .62);
  }
  // Enemy health pip only appears after damage.
  if (enemy.health < enemy.maxHealth) { g.fillStyle = '#101923'; g.fillRect(-w*.5,-h*.68,w,4); g.fillStyle = '#ff8b8b'; g.fillRect(-w*.5,-h*.68,w*clamp(enemy.health/enemy.maxHealth,0,1),4); }
  g.restore();
}
export const LARI_HEAD_ART_PROFILE = Object.freeze({
  style: 'anunnaki-inspired',
  crownPoints: Object.freeze([[-42,-34],[-54,-62],[-35,-48],[-28,-88],[-12,-66],[0,-112],[12,-66],[28,-88],[35,-48],[54,-62],[42,-34],[30,-18],[0,-28],[-30,-18]]),
  facePoints: Object.freeze([[-38,-26],[-28,-48],[0,-58],[28,-48],[38,-26],[34,14],[18,47],[0,55],[-18,47],[-34,14]]),
  eyeOffset: 15,
  anchorOffsetY: -32,
});

function drawBoss(g, boss, cameraY, time) {
  if (!boss || boss.defeated || !boss.core) return;
  const x = boss.x, y = spaceWorldToScreenY(boss.y, cameraY);
  const coreX = boss.core.x + boss.core.w / 2 - (boss.x + boss.w / 2);
  const coreY = boss.core.y + boss.core.h / 2 - (boss.y + boss.h / 2);
  const exposed = boss.vulnerability > 0;
  g.save();
  g.translate(x + boss.w / 2, y + boss.h / 2);
  const flashElapsed = Math.max(0, time - (boss.hitFlashStartedAt ?? time));
  const hitBlink = (boss.hitFlash || 0) > 0 && Math.floor(flashElapsed * 20) % 2 === 0;
  const hitOutline = hitBlink ? '#f5ffff' : '#647282';
  polygon(g, [[-138,-12],[-116,-72],[-50,-50],[-18,-86],[0,-66],[30,-88],[66,-50],[126,-68],[144,-8],[88,36],[42,28],[18,94],[-12,74],[-42,38],[-94,52]], '#03060b', hitOutline, hitBlink ? 5 : 2);
  // Both arms are restored as readable, independently damageable boss parts.
  for (const side of ['left', 'right']) {
    const arm = boss.arms?.[side];
    if (!arm) continue;
    const sign = side === 'left' ? -1 : 1;
    const armX = sign * 142;
    const destroyed = arm.destroyed;
    const active = boss.phase === 1 && exposed && !destroyed;
    g.save();
    g.translate(armX, -28 + Math.sin(time * .8 + (side === 'left' ? 0 : 1.2)) * 4);
    g.globalAlpha = destroyed ? .22 : 1;
    polygon(g, [[-38,-38],[-65,-64],[-88,-32],[-72,12],[-38,28],[-12,4]], destroyed ? '#111820' : '#080d14', active ? '#bffff0' : '#536579', active ? 3 : 1.8);
    polygon(g, [[-60,-24],[-92,-50],[-100,-8],[-72,30],[-42,18]], destroyed ? '#202a32' : '#111923', active ? '#d7fff7' : '#718295', 1.4);
    if (!destroyed) {
      hex(g, -68, -9, 10, active ? '#b4fff0' : '#4b596a', active ? '#f3ffff' : '#8a9aa8', time * .12);
      if (active) { g.strokeStyle = '#c8fff2'; g.lineWidth = 2; g.beginPath(); g.arc(-68, -9, 18 + Math.sin(time * 8) * 2, 0, TAU); g.stroke(); }
    } else {
      g.strokeStyle = '#5d6974'; g.lineWidth = 2; g.beginPath(); g.moveTo(-86,-20); g.lineTo(-50,14); g.stroke();
    }
    g.restore();
  }
  g.save();
  g.strokeStyle = '#313c4a'; g.lineWidth = 17; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-48, 38); g.bezierCurveTo(-94, 70, 74, 84, 24, 108); g.stroke();
  g.strokeStyle = '#708091'; g.lineWidth = 2; g.stroke();
  g.restore();
  for (let i = 0; i < 11; i++) {
    const t = i / 10, px = -54 + t * 108;
    const py = -26 + Math.sin(t * Math.PI) * 17 + Math.sin(time * .7 + i) * 2;
    hex(g, px, py, 6 + (i % 3), '#070a11', '#3b4b5b', time * .04 + i * .19);
  }
  g.save();
  g.strokeStyle = boss.phase >= 2 && exposed ? '#bffff0' : '#788ba0'; g.lineWidth = boss.phase >= 2 && exposed ? 3 : 2;
  g.beginPath(); g.arc(coreX, coreY, 43, 0, TAU); g.stroke();
  hex(g, coreX, coreY, 31, '#111826', boss.phase >= 2 && exposed ? '#e0fff6' : '#8190a4', time * .22);
  hex(g, coreX, coreY, 16, boss.phase >= 2 && exposed ? '#b4fff0' : '#5e536b', '#f3ffff', -time * .28);
  if (boss.phase >= 2 && exposed) {
    g.strokeStyle = '#d7fff7'; g.lineWidth = 2; g.setLineDash([5, 4]);
    g.beginPath(); g.arc(coreX, coreY, 49, 0, TAU); g.stroke(); g.setLineDash([]);
  }
  g.restore();
  if(boss.phase>=4&&boss.head){
    const hx=0;
    const hy=LARI_HEAD_ART_PROFILE.anchorOffsetY;
    const crown=LARI_HEAD_ART_PROFILE.crownPoints,face=LARI_HEAD_ART_PROFILE.facePoints;
    g.save();g.translate(hx,hy);
    g.globalAlpha=exposed?1:.82;
    const crownMetal=g.createLinearGradient(0,-112,0,-18);
    crownMetal.addColorStop(0,'#f0d9a1');crownMetal.addColorStop(.34,'#8e81a2');crownMetal.addColorStop(.72,'#34475c');crownMetal.addColorStop(1,'#111824');
    polygon(g,crown,crownMetal,exposed?'#f1d7ff':'#9babc0',2.6);
    const mask=g.createLinearGradient(-38,-58,38,55);
    mask.addColorStop(0,'#19263a');mask.addColorStop(.48,'#53657a');mask.addColorStop(1,'#111a28');
    polygon(g,face,mask,exposed?'#f3d9ff':'#91a4b9',2.2);
    polygon(g,[[-30,-19],[-22,-38],[0,-48],[22,-38],[30,-19],[18,-8],[0,-14],[-18,-8]],'#0b1523',exposed?'#e9d2ff':'#8d9fb3',1.4);
    g.strokeStyle=exposed?'#e6d4ff':'#8e9db1';g.lineWidth=2.2;
    g.beginPath();g.moveTo(-37,-22);g.lineTo(-53,-5);g.lineTo(-35,16);g.moveTo(37,-22);g.lineTo(53,-5);g.lineTo(35,16);g.stroke();
    const eyeGlow=exposed?'#f1dcff':'#849bb4';
    for(const side of [-1,1]){
      const ex=side*LARI_HEAD_ART_PROFILE.eyeOffset;
      g.save();g.translate(ex,-4);
      g.shadowBlur=exposed?18:5;g.shadowColor=eyeGlow;g.fillStyle='#081322';
      g.beginPath();g.moveTo(-9,0);g.quadraticCurveTo(0,-7,9,0);g.quadraticCurveTo(0,7,-9,0);g.closePath();g.fill();
      g.fillStyle=eyeGlow;g.beginPath();g.ellipse(0,0,5.2,2.2,0,0,TAU);g.fill();
      g.fillStyle='#fff8df';g.beginPath();g.arc(0,0,1.1,0,TAU);g.fill();g.restore();
    }
    g.strokeStyle=exposed?'#e6d2ff':'#8c9db2';g.lineWidth=2;
    g.beginPath();g.moveTo(0,-49);g.lineTo(0,28);g.moveTo(-13,27);g.quadraticCurveTo(0,39,13,27);g.stroke();
    g.fillStyle=exposed?'#edd5ff':'#acb7c5';g.beginPath();g.moveTo(0,6);g.lineTo(6,20);g.lineTo(0,27);g.lineTo(-6,20);g.closePath();g.fill();
    g.strokeStyle=exposed?'#e7d8ff':'#8e9db0';g.lineWidth=1.3;
    g.beginPath();g.moveTo(-19,42);g.lineTo(0,48);g.lineTo(19,42);g.stroke();
    g.restore();
  }
  if (hitBlink) {
    // Clip the flash to Lari's actual artwork silhouette, including both arms and the head.
    // This gives a strong white blink without painting an oversized bounding rectangle.
    g.save();
    g.beginPath();
    g.moveTo(-138, -12);
    for (const [px, py] of [[-116,-72],[-50,-50],[-18,-86],[0,-66],[30,-88],[66,-50],[126,-68],[144,-8],[88,36],[42,28],[18,94],[-12,74],[-42,38],[-94,52]]) g.lineTo(px, py);
    g.closePath();
    g.ellipse(0, -32, 62, 70, 0, 0, TAU);
    for (const side of ['left', 'right']) {
      const sign = side === 'left' ? -1 : 1;
      const armX = sign * 142;
      const armY = -28 + Math.sin(time * .8 + (side === 'left' ? 0 : 1.2)) * 4;
      for (const points of [
        [[-38,-38],[-65,-64],[-88,-32],[-72,12],[-38,28],[-12,4]],
        [[-60,-24],[-92,-50],[-100,-8],[-72,30],[-42,18]],
      ]) {
        g.moveTo(armX + points[0][0], armY + points[0][1]);
        for (const [px, py] of points.slice(1)) g.lineTo(armX + px, armY + py);
        g.closePath();
      }
    }
    g.clip();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = .96;
    g.fillStyle = '#f4ffff';
    g.fillRect(-260, -120, 520, 240);
    g.restore();
  }
  g.restore();
  g.save();
  g.font = '700 10px system-ui'; g.textAlign = 'center';
  g.fillStyle = boss.pendingAttack ? '#f0d7bd' : exposed ? '#c8fff2' : '#b8c8d6';
  const label = boss.pendingAttack
    ? `FRAGMENTO DE LARI · ${boss.pendingAttack}`
    : boss.phase === 1 ? (exposed ? 'BRAÇOS EXPOSTOS · DESTRUA OS DOIS' : 'DESTRUA OS DOIS BRAÇOS')
      : boss.phase === 2 ? (exposed ? 'NÚCLEO EXPOSTO · ATIRE' : 'QUEBRE A PROTEÇÃO DO NÚCLEO')
        : boss.phase === 3 ? (exposed ? 'NÚCLEO INSTÁVEL · SOBRECARGA' : 'NÚCLEO INSTÁVEL') : (exposed ? 'CABEÇA DE LARI · ÚLTIMO PONTO VULNERÁVEL' : 'CABEÇA HUMANOIDE');
  g.fillText(label, 480, Math.max(22, y - 12));
  g.restore();
}

export function drawShip(g, player, time, state, reducedFlashes = false) {
  const x = Number.isFinite(player?.x) ? player.x : 480;
  const y = Number.isFinite(player?.screenY) ? player.screenY : 410;
  const width = Number.isFinite(player?.w) && player.w > 0 ? player.w : 44;
  const height = Number.isFinite(player?.h) && player.h > 0 ? player.h : 44;
  const cx = x + width/2; const cy = y + height/2;
  g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.translate(cx,cy);
  const damaged = player.invulnerable > 0;
  const bank = clamp((player.vx || 0) / Math.max(1, player.speed || 370), -1, 1);
  if (player.vectorShieldTimer > 0) {
    g.save(); g.globalAlpha = .86; g.strokeStyle = '#8ffcff'; g.lineWidth = 3;
    g.shadowBlur = reducedFlashes ? 0 : 18; g.shadowColor = '#72f7ff';
    g.beginPath(); g.ellipse(0, 0, 55, 62, 0, 0, TAU); g.stroke();
    g.globalAlpha = .16; g.fillStyle = '#6de8ff'; g.fill(); g.restore();
  }
  if (player.vectorSequence) {
    glow(g,0,0,82,'#8ffcff',reducedFlashes?.22:.52);
    g.strokeStyle='#b9ffff';g.lineWidth=2.4;g.beginPath();g.ellipse(0,0,42,52,0,0,TAU);g.stroke();
  }
  if (player.dashTimer > 0) {
    const tx = -(Number.isFinite(player.dashVectorX) ? player.dashVectorX : 0) * 42;
    const ty = -(Number.isFinite(player.dashVectorY) ? player.dashVectorY : -1) * 42;
    g.save(); g.globalAlpha = Math.min(.85, player.dashTimer * 4); g.strokeStyle = '#83f7ff'; g.lineWidth = 5; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const offset = (i - 1) * 11; g.beginPath(); g.moveTo(tx + offset, ty + offset); g.lineTo(tx * 1.8 + offset, ty * 1.8 + offset); g.stroke(); } g.restore();
  }
  if (player.dashCooldown > .5) { g.strokeStyle='#74e7f5aa';g.lineWidth=4;g.beginPath();g.moveTo(-7,20);g.lineTo(-18,56);g.moveTo(7,20);g.lineTo(18,56);g.stroke(); }
  const shipFrame = getSpaceRouteShipSpriteFrame(player);
  const sourceRect = getSpaceRouteShipSpriteSourceRect(shipFrame);
  const spriteReady = shipSpritesReady && shipSpriteAsset?.isReady() &&
    shipSpriteSheet?.naturalWidth >= 512 && shipSpriteSheet?.naturalHeight >= 384 && !!sourceRect;
  const useShipSprite = spriteReady && shipSpriteAsset.draw(g, sourceRect.x, sourceRect.y, sourceRect.width, sourceRect.height, -48, -48, 96, 96);
  if (useShipSprite) {
    g.globalAlpha = 1;
    if (damaged) {
      g.globalAlpha = 1;
      g.save(); g.globalAlpha = .52; g.strokeStyle = '#bafaff'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 43, 48, 0, 0, TAU); g.stroke(); g.restore();
    }
  } else {
    const bankAngle = bank * .22;
    g.rotate(bankAngle);
    glow(g,0,28,32,'#49cce8',.34);
    g.fillStyle=damaged?'#52758a':'#263f59'; polygon(g,[[0,-29],[17,9],[12,26],[0,18],[-12,26],[-17,9]],g.fillStyle,'#a7e9f2',2);
    polygon(g,[[0,-25],[8,8],[0,14],[-8,8]],'#c8f1ed','#ffffff',1);
    polygon(g,[[-13,8],[-35,23],[-13,22]],'#527f99','#9de1e6',1); polygon(g,[[13,8],[35,23],[13,22]],'#527f99','#9de1e6',1);
    g.fillStyle='#f4d7a0';g.beginPath();g.ellipse(0,-5,4,10,0,0,TAU);g.fill();
    g.fillStyle='#eaffff';g.beginPath();g.arc(0,10,2.2,0,TAU);g.fill();g.strokeStyle='#83eee5';g.lineWidth=1;g.beginPath();g.arc(0,10,4.2,0,TAU);g.stroke();
    g.fillStyle='#70f5e3';g.fillRect(-7,22,5,9+Math.sin(time*26)*3);g.fillRect(2,22,5,9+Math.sin(time*26+1)*3);
  }
  g.restore();
}

function drawSpaceEscorts(g,state,time,reducedFlashes=false){
  const units=state.escorts?.units||[];
  for(const unit of units){
    if(!unit||unit.destroyed||unit.integrity<=0)continue;
    const x=unit.x+10,y=spaceWorldToScreenY(unit.y+10,state.cameraY);
    const arriving=(unit.arrivalTimer||0)>0;
    const pulse=.8+Math.sin(time*5+unit.phase)*.12;
    g.save();
    if(arriving){
      const side=unit.entrySide==='left'?-1:1;
      g.strokeStyle='#a9faff';g.lineWidth=2;
      for(let streak=0;streak<4;streak++){
        const length=18+streak*9;
        g.globalAlpha=(reducedFlashes?.22:.36)*(1-streak*.14);
        g.beginPath();g.moveTo(x-side*length,y+streak*3);g.lineTo(x-side*(length+16),y+streak*3);g.stroke();
      }
      glow(g,x,y,26,'#7cecf4',reducedFlashes?.14:.34);
    }
    g.translate(x,y);g.rotate(time*(unit.id==='escort-1'?.7:-.7));
    g.globalAlpha=reducedFlashes?.84:1;
    glow(g,0,0,22,'#7cecf4',reducedFlashes?.18:.34);
    g.strokeStyle='#bdfaff';g.lineWidth=1.4;g.beginPath();g.ellipse(0,0,13*pulse,8*pulse,0,0,TAU);g.stroke();
    hex(g,0,0,7.5,'#54b9d1','#e5ffff',time*.55);
    g.fillStyle='#f1ffff';g.beginPath();g.arc(0,0,2,0,TAU);g.fill();
    g.restore();
  }
}

function drawProjectiles(g,state) {
  for(const shot of state.playerProjectiles){
    const y=spaceWorldToScreenY(shot.y,state.cameraY);
    if(shot.pattern==='homing'&&shot.targetId){
      const target=state.enemies.find(enemy=>enemy.id===shot.targetId&&enemy.health>0);
      if(target){const tx=target.x+target.w/2,ty=spaceWorldToScreenY(target.y+target.h/2,state.cameraY);g.save();g.globalAlpha=.22+(shot.lockProgress||0)*.34;g.strokeStyle='#ffd08a';g.setLineDash([4,5]);g.lineWidth=1.2;g.beginPath();g.moveTo(shot.x+shot.w/2,y+shot.h/2);g.lineTo(tx,ty);g.stroke();g.setLineDash([]);g.beginPath();g.arc(tx,ty,13+(shot.lockProgress||0)*8,0,TAU);g.stroke();g.restore();}
    }
    g.save();g.shadowBlur=14;g.shadowColor=shot.color;g.fillStyle=shot.color;
    if(shot.pattern==='pierce'){g.fillRect(shot.x-3,y-8,14,shot.h+12);g.globalAlpha=.3;g.fillRect(shot.x-10,y-10,28,shot.h+18);}
    else if(shot.pattern==='homing'){g.beginPath();g.moveTo(shot.x+shot.w/2,y);g.lineTo(shot.x+shot.w,y+shot.h);g.lineTo(shot.x+shot.w/2,y+shot.h-4);g.lineTo(shot.x,y+shot.h);g.closePath();g.fill();}
    else {
      g.beginPath();
      // Older Safari versions do not expose CanvasRenderingContext2D.roundRect().
      // Basic shots are still drawable with a plain rectangle; do not abort the
      // world layer and force a destructive full-canvas recovery for this shape.
      if (typeof g.roundRect === 'function') g.roundRect(shot.x, y, shot.w, shot.h, 5);
      else g.rect(shot.x, y, shot.w, shot.h);
      g.fill();
    }
    g.restore();
  }
  for(const shot of state.enemyProjectiles){
    const y=spaceWorldToScreenY(shot.y,state.cameraY), cx=shot.x+shot.w/2, cy=y+shot.h/2;
    g.save();g.shadowBlur=shot.pattern==='black-lance'?16:9;g.shadowColor=shot.color;g.fillStyle=shot.color;
    if(shot.pattern==='lance'||shot.pattern==='black-lance'||shot.pattern==='thorn-pair'){
      polygon(g,[[cx,y],[shot.x+shot.w,y+shot.h*.38],[cx,y+shot.h],[shot.x,y+shot.h*.38]],shot.color,'#ffe2ed',1);
    } else if(shot.pattern==='hex-weave') {
      hex(g,cx,cy,Math.max(4,shot.w*.62),shot.color,'#f0dfff',time*.8+shot.curvePhase);
    } else if(shot.pattern==='mine-trail') {
      g.strokeStyle='#ffe0b1aa';g.lineWidth=1.2;g.beginPath();g.arc(cx,cy,shot.w*.85,0,TAU);g.stroke();g.beginPath();g.arc(cx,cy,shot.w*.32,0,TAU);g.fill();
    } else if(shot.pattern==='sonic-arc') {
      g.strokeStyle=shot.color;g.lineWidth=2;g.beginPath();g.ellipse(cx,cy,shot.w*.8,shot.h*.55,0,0,TAU);g.stroke();
    } else if(shot.pattern==='fragment-burst') {
      polygon(g,[[cx,y],[shot.x+shot.w,y+shot.h*.5],[cx,y+shot.h],[shot.x,y+shot.h*.5]],shot.color,'#fff0d7',.8);
    } else {
      g.beginPath();g.ellipse(cx,cy,shot.w/2,shot.h/2,0,0,TAU);g.fill();
    }
    g.restore();
  }
}
export function getSpaceRouteEffectProfile(reducedFlashes = false) {
  return reducedFlashes
    ? { vectorAfterimages: 1, vectorSlashAlpha: .42, vectorGlowAlpha: .2, screenOverlayAlpha: 0, shipBlinkEnabled: false }
    : { vectorAfterimages: 4, vectorSlashAlpha: 1, vectorGlowAlpha: .48, screenOverlayAlpha: .18, shipBlinkEnabled: true };
}

function drawVectorAfterimages(g, player, reducedFlashes) {
  if (!player || player.vectorActive <= 0) return;
  const profile = getSpaceRouteEffectProfile(reducedFlashes);
  const trail = player.vectorTrail || [];
  if (trail.length > 1) {
    g.save(); g.strokeStyle = '#88fbff'; g.lineWidth = reducedFlashes ? 2 : 4; g.globalAlpha = reducedFlashes ? .28 : .68;
    g.beginPath(); trail.forEach((point, index) => index ? g.lineTo(point.x, point.y - (player.y - player.screenY)) : g.moveTo(point.x, point.y - (player.y - player.screenY))); g.stroke(); g.restore();
  }
  const direction = Math.hypot(player.vx || 0, player.vy || 0) > 20 ? Math.atan2(player.vy || -1, player.vx || 0) : -Math.PI / 2;
  const dx = Math.cos(direction), dy = Math.sin(direction);
  for (let i = profile.vectorAfterimages; i >= 1; i--) {
    const x = player.x + player.w / 2 - dx * i * 13;
    const y = player.screenY + player.h / 2 - dy * i * 13;
    g.save(); g.globalAlpha = (reducedFlashes ? .055 : .11) / i;
    g.translate(x, y); g.rotate(Math.atan2(dy, dx) + Math.PI / 2);
    polygon(g, [[0,-26],[12,7],[0,13],[-12,7]], '#91fbf5', '#b9ffff', .7);
    g.restore();
  }
}

function drawSpaceParticles(g,state,time,reducedFlashes=false) {
  const profile = getSpaceRouteEffectProfile(reducedFlashes);
  for (const particle of state.particles || []) {
    const x = particle.x, y = spaceWorldToScreenY(particle.y, state.cameraY);
    const progress = clamp(1 - particle.life / Math.max(.001, particle.maxLife || .35), 0, 1);
    if (particle.type === 'vector-slash') {
      const alpha = (1 - progress) * profile.vectorSlashAlpha;
      g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(-.65 + progress * .22);
      g.strokeStyle = '#b9ffff'; g.lineWidth = 4 * alpha + 1; g.shadowBlur = reducedFlashes ? 0 : 18; g.shadowColor = '#7df7ff';
      g.beginPath(); g.moveTo(-30, 20); g.lineTo(28, -22); g.stroke();
      g.strokeStyle = '#f6ffff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-20, 14); g.lineTo(18, -15); g.stroke();
      g.restore();
    } else if (['explosion','boss-burst','boss-victory-burst'].includes(particle.type)) {
      const alpha = (1 - progress) * (reducedFlashes ? .42 : .82);
      const radius = Math.max(2, particle.size * (.2 + progress * (particle.type === 'boss-victory-burst' ? 1.15 : .9)));
      g.save(); g.globalAlpha = alpha; g.translate(x, y);
      if (!reducedFlashes) glow(g, 0, 0, radius * .9, particle.color || '#f3ad78', .22);
      g.strokeStyle = particle.color || '#f3ad78'; g.lineWidth = particle.type === 'boss-victory-burst' ? 4 : 2.2;
      g.beginPath(); g.arc(0, 0, radius, progress * 1.2, TAU + progress * 1.2); g.stroke();
      g.strokeStyle = '#fff0d4'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, radius * .58, 0, TAU); g.stroke();
      for (let i = 0; i < 8; i++) {
        const angle = i / 8 * TAU + (particle.seed || 0) * .013;
        const inner = radius * .22, outer = radius * (.55 + .42 * progress);
        g.strokeStyle = i % 2 ? '#ffd8a1' : (particle.color || '#f3ad78'); g.lineWidth = i % 3 === 0 ? 2 : 1;
        g.beginPath(); g.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner); g.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer); g.stroke();
      }
      if (particle.type !== 'explosion' || !reducedFlashes) {
        g.fillStyle = '#fff1d9'; g.globalAlpha = alpha * .72; g.beginPath(); g.arc(0, 0, Math.max(2, radius * .13), 0, TAU); g.fill();
      }
      g.restore();
    }
  }
}

function drawPickups(g,state,time) {
  const colors={score:'#f6d67e','relay-fragment':'#9df3d2',core:'#b4a0ff',life:'#ff8b9d',armor:'#6cbcff',bomb:'#f39d70',weapon:'#fff0a8','vector-cell':'#7ef8ff',continue:'#f7e69a','space-elemental':'#b3f7ff'};
  for(const drop of state.pickups){const x=drop.x+12,y=spaceWorldToScreenY(drop.y,state.cameraY)+12,color=colors[drop.kind]||'#fff';g.save();g.translate(x,y);g.rotate(time*1.2);glow(g,0,0,24,color,.28);hex(g,0,0,11,color,'#ffffff',time*.5);g.fillStyle='#081522';g.font='bold 9px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(({ 'relay-fragment':'R',core:'C',life:'+',armor:'A',bomb:'B',weapon:'W','vector-cell':'V',continue:'C',score:'✦','space-elemental':'✧'})[drop.kind]||'•',0,0);g.restore();}
}
export function getSpaceRouteHudLayout() {
  return Object.freeze({
    left: Object.freeze({ x: 14, width: 260 }),
    center: Object.freeze({ x: 292, width: 376 }),
    right: Object.freeze({ x: 686, width: 260 }),
    height: 72,
  });
}

function drawHud(g, state, segment) {
  const p = state.player;
  const layout = getSpaceRouteHudLayout();
  const left = layout.left, center = layout.center, right = layout.right;
  g.save();
  const panel = g.createLinearGradient(0, 0, 0, layout.height);
  panel.addColorStop(0, '#02050bf0'); panel.addColorStop(1, '#02050b99');
  g.fillStyle = panel; g.fillRect(0, 0, 960, layout.height);
  g.strokeStyle = '#59758766'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(282, 9); g.lineTo(282, 63); g.moveTo(678, 9); g.lineTo(678, 63); g.stroke();

  // LEFT — hull, armor, lives, bombs and vector energy.
  g.textAlign = 'left'; g.fillStyle = '#9bb5c5'; g.font = '700 13px system-ui';
  g.fillText('CASCO', left.x, 15);
  if (p.infiniteHealth && state.testMode) {
    g.fillStyle = '#baffec'; g.font = '900 16px system-ui'; g.fillText('INF', left.x + 42, 15);
  } else {
    for (let i = 0; i < p.maxHealth; i++) {
      g.fillStyle = i < p.health ? '#ff8c9a' : '#26384b';
      g.fillRect(left.x + 43 + i * 13, 8, 11, 10);
    }
  }
  g.fillStyle = '#d5e5ec'; g.font = '700 13px system-ui';
  g.fillText(`VIDAS ${p.lives} · BOMBAS ${p.bombs}`, left.x + 120, 15);
  g.fillStyle = '#9bb5c5'; g.fillText(`BLINDAGEM ${p.armor}/${p.maxArmor}`, left.x, 31);
  g.fillStyle = '#152b3c'; g.fillRect(left.x + 91, 25, 68, 9);
  g.fillStyle = '#6caed0'; g.fillRect(left.x + 91, 25, 68 * (p.maxArmor ? p.armor / p.maxArmor : 0), 6);
  g.fillStyle = '#9bb5c5'; g.fillText('VETOR', left.x, 49);
  const vectorX = left.x + 43, vectorY = 43, vectorW = 150;
  g.fillStyle = '#152b3c'; g.fillRect(vectorX, vectorY, vectorW, 10);
  g.fillStyle = p.vectorEnergy >= p.vectorMax ? '#b7fff3' : '#72d9d5';
  g.fillRect(vectorX, vectorY, vectorW * clamp(p.vectorEnergy / p.vectorMax, 0, 1), 7);
  g.strokeStyle = '#83c8c4'; g.strokeRect(vectorX, vectorY, vectorW, 7);
  g.fillStyle = '#e1f5f2'; g.font = '700 13px system-ui'; g.fillText(`${Math.floor(p.vectorEnergy)}%`, vectorX + vectorW + 7, 50);

  // CENTER — phase, current sector and boss health.
  g.textAlign = 'center'; g.fillStyle = '#a5d5dd'; g.font = '800 15px system-ui';
  g.fillText('TRAVESSIA VETORIAL', center.x + center.width / 2, 17);
  g.fillStyle = '#f1dfb5'; g.font = '700 14px system-ui';
  g.fillText(segment.label, center.x + center.width / 2, 32);
  const progress = Math.min(100, Math.round(state.cameraY / state.routeLength * 100));
  if (state.boss && !state.boss.defeated) {
    g.fillStyle = state.boss.vulnerability > 0 ? '#c8fff2' : '#b9cbd5';
    g.font = '700 13px system-ui';
    const phaseLabel = state.boss.phase === 1 ? 'FASE 1 · BRAÇOS' : state.boss.phase === 2 ? 'FASE 2 · NÚCLEO' : 'FASE 3 · NÚCLEO INSTÁVEL';
    const targetLabel = state.boss.phase === 1
      ? `BRAÇO E ${state.boss.arms.left.destroyed ? '✓' : Math.ceil(state.boss.arms.left.health)}  ·  BRAÇO D ${state.boss.arms.right.destroyed ? '✓' : Math.ceil(state.boss.arms.right.health)}`
      : `${phaseLabel} · ${state.boss.vulnerability > 0 ? 'EXPOSTO' : 'PROTEGIDO'}`;
    g.fillText(targetLabel, center.x + center.width / 2, 46);
    const barW = 236, barX = center.x + (center.width - barW) / 2, barY = 54;
    g.fillStyle = '#1b2a37'; g.fillRect(barX, barY, barW, 11);
    g.fillStyle = '#83d6c7'; g.fillRect(barX, barY, barW * clamp(state.boss.health / state.boss.maxHealth, 0, 1), 8);
    g.strokeStyle = '#aee7df'; g.strokeRect(barX, barY, barW, 8);
  } else {
    g.fillStyle = '#92aebe'; g.font = '13px system-ui';
    g.fillText(`TERRA → FÄNG · ${progress}%`, center.x + center.width / 2, 49);
  }

  // RIGHT — equipped weapon, level, ammunition and switch hint.
  g.textAlign = 'left'; g.fillStyle = '#9bb5c5'; g.font = '700 13px system-ui';
  g.fillText('ARMAMENTO', right.x, 15);
  const weaponLabel = ({
    'vector-cannon': 'CANHÃO VETORIAL', 'wide-array': 'MATRIZ DISPERSORA',
    'phase-lance': 'LANÇA DE FASE', 'guided-missile': 'MÍSSIL GUIADO',
    'relay-chain': 'CADEIA DE RELÉ',
  })[p.weapon] || p.weapon;
  g.fillStyle = '#f1d99f'; g.font = '800 15px system-ui';
  g.fillText(weaponLabel, right.x, 32);
  const ammo = p.weapon === 'vector-cannon' ? '∞' : (p.ammo[p.weapon] || 0);
  g.fillStyle = '#d5e5ec'; g.font = '700 13px system-ui';
  g.fillText(`NÍVEL ${p.weaponLevels?.[p.weapon] || 1} · MUNIÇÃO ${ammo}`, right.x, 47);
  g.fillStyle = '#a8c4d5';
  g.fillText(`ARMA ${Math.max(1, p.unlockedWeapons.indexOf(p.weapon) + 1)}/${p.unlockedWeapons.length} · TROCAR [L]`, right.x, 61);
  if (state.testMode) {
    g.textAlign = 'right'; g.fillStyle = p.infiniteHealth ? '#baffec' : '#e7cf93';
    g.font = '900 13px system-ui'; g.fillText(p.infiniteHealth ? 'TESTE · INF' : 'MODO DE TESTE', right.x + right.width, 61);
  }
  const escorts = getSpaceEscortStatus(state.escorts);
  const escortLabel = escorts.map(slot => slot.alive ? `E${slot.slot} ${slot.integrity}/2` : slot.unlocked ? `E${slot.slot} ×` : `E${slot.slot} —`).join('  ');
  const secretLabel = state.secrets?.length
    ? ` · SEGREDOS ${state.secrets.filter(secret => secret.completed).length}/${state.secrets.length} · RELÉS ${state.relayFragments}`
    : '';
  g.textAlign = 'left'; g.fillStyle = '#a9f1d5'; g.font = '13px system-ui';
  g.fillText(`ESCOLTAS ${escortLabel} · VETOR ${Math.round(state.player.vectorEnergy)}/100${secretLabel}`, 12, 530);
  g.restore();
}

function drawNotice(g,state) {
  const event=state.cameraEvents[state.cameraEvents.length-1];
  const eventAge=event?state.elapsed-event.at:Infinity;
  const segmentAge=state.elapsed-(state.segmentEnteredAt||0);
  let text='',kind='segment',age=segmentAge;
  if(event&&eventAge>=0&&eventAge<2.3&&['secret-revealed','boss-intro','boss-defeated','vector-rupture','vector-shield','vector-shield-block','emp-bomb','dash','impact','weapon-unlocked','weapon-upgraded','weapon-refilled','weapon-switched','escort-unlocked','escort-impact','escort-destroyed','elemental-overflow','shortcut-unlocked','shortcut-activated'].includes(event.type)){
    age=eventAge;kind=event.type;
    if(event.type==='secret-revealed')text='SEGREDO DESBLOQUEADO · FRAGMENTO DE RELÉ';
    if(event.type==='boss-intro')text='ALERTA · ASSINATURA DE LARI DETECTADA';
    if(event.type==='boss-defeated')text='FORMA DESMONTADA · ROTA PARA FÄNG ABERTA';
    if(event.type==='vector-rupture')text='RUPTURA VETORIAL';
    if(event.type==='vector-shield')text='ESCUDO VETORIAL · 2 SEGUNDOS';
    if(event.type==='vector-shield-block')text='ESCUDO VETORIAL · ATAQUE BLOQUEADO';
    if(event.type==='emp-bomb')text='PULSO EMP · DESCARGA NEURAL';
    if(event.type==='dash')text='DASH VETORIAL';
    if(event.type==='impact')text='BLINDAGEM COMPROMETIDA';
    if(event.type==='weapon-unlocked')text='NOVA ARMA DESBLOQUEADA';
    if(event.type==='weapon-upgraded')text=`ARMA APRIMORADA · NÍVEL ${event.level}`;
    if(event.type==='weapon-refilled')text='MUNIÇÃO REABASTECIDA';
    if(event.type==='weapon-switched') {
      const selectedWeapon = event.weaponLabel || WEAPON_PROFILES.find(weapon => weapon.id === event.weapon)?.label || 'ARMA';
      text = `ARMAMENTO · ${selectedWeapon}`;
    }
    if(event.type==='escort-unlocked')text='ELEMENTAL CAPTURADO · ESCOLTA ATIVADA';
    if(event.type==='escort-impact')text='ESCOLTA ABSORVEU O IMPACTO';
    if(event.type==='escort-destroyed')text='ESCOLTA DESTRUÍDA · PROTEÇÃO PERDIDA';
    if(event.type==='elemental-overflow')text='RESSONÂNCIA ELEMENTAL · ENERGIA VETORIAL';
    if(event.type==='shortcut-unlocked')text='SEGREDO DESCOBERTO · CONDUÍTE ANTIGO DESBLOQUEADO';
    if(event.type==='shortcut-activated')text='ATALHO VETORIAL · TRECHO INTERMEDIÁRIO CONTORNADO';
  } else if(segmentAge>=0&&segmentAge<2.3&&state.segment?.id!=='earth-orbit') text=state.segment?.label||'';
  if(!text||age>2.3)return;
  const alpha=clamp(Math.min(age*5,(2.3-age)*2),0,1);g.save();g.globalAlpha=alpha;g.fillStyle='#06111ddf';g.fillRect(280,456,400,32);g.strokeStyle=kind==='impact'?'#ff8e9c':'#7fe7df';g.strokeRect(280,456,400,32);g.fillStyle=kind==='impact'?'#ffb4bd':'#c8fff2';g.font='700 12px system-ui';g.textAlign='center';g.fillText(text,480,477);g.restore();
}

function drawSidePanels() { /* Full-screen flight: no decorative side columns. */ }

function resetCanvasForEssentialLayers(ctx) {
  const canvas = ctx?.canvas;
  if (!canvas || !Number.isFinite(canvas.width) || canvas.width <= 0) return false;

  // Assigning width to itself resets the bitmap, clip region, transform and Canvas save stack.
  // This is the only reliable way to discard a clip or unbalanced save left by a failed scene draw.
  canvas.width = canvas.width;
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  if ('filter' in ctx) ctx.filter = 'none';
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);
  ctx.fillStyle = '#02050c';
  ctx.fillRect(0, 0, 960, 540);
  for (let index = 0; index < 56; index++) {
    ctx.globalAlpha = .2 + (index % 4) * .07;
    ctx.fillStyle = '#8bb5ce';
    ctx.fillRect((index * 173 + 37) % 960, (index * 97 + 19) % 540, 1, 1);
  }
  ctx.globalAlpha = 1;
  return true;
}

function reportSpaceRouteSceneFailure(error, state, segment) {
  const errorName = error?.name || 'Error';
  const errorMessage = error?.message || String(error);
  const signature = [segment?.id || 'unknown-sector', errorName, errorMessage].join('|');
  if (signature === lastSceneFailureSignature) return;
  lastSceneFailureSignature = signature;
  console.error('[Brumaflor][Space Route 02] Scene rendering failed; ship and HUD are being preserved.', {
    cameraY: Number(state.cameraY) || 0,
    segment: segment?.id || 'unknown-sector',
    error,
  });
}

export function renderSpaceRoute02(ctx, state, { time = state?.elapsed || 0, reducedFlashes = false } = {}) {
  if (!ctx || !state) return false;
  let segment = getRouteSegmentAt(state.cameraY);
  ctx.save();
  try {
    // Reset inherited Canvas paint state before any layer is drawn.
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if ('filter' in ctx) ctx.filter = 'none';
    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);

    let sceneFailed = false;
    try {
      segment = drawBackdrop(ctx, state, time);
      const bossActive = !!state.boss && !state.boss.defeated;
      const zoom = getSpaceRouteCameraZoom(state, time);
      const field = SPACE_ROUTE_02.playfield;

      // Keep the transformed, clipped scene isolated from the screen-space player/HUD.
      ctx.save();
      try {
        ctx.beginPath(); ctx.rect(0, 0, 960, 540); ctx.clip();
        ctx.translate(480, 270); ctx.scale(zoom, zoom); ctx.translate(-480, -270);
        const veil = ctx.createLinearGradient(field.x, field.y, field.x + field.width, field.y + field.height);
        veil.addColorStop(0, 'rgba(2,7,15,.18)'); veil.addColorStop(.5, 'rgba(1,5,12,.27)'); veil.addColorStop(1, 'rgba(2,7,15,.18)');
        ctx.fillStyle = veil; ctx.fillRect(field.x, field.y, field.width, field.height);
        drawSpaceAsteroids(ctx, state, time);
        drawDebrisBlocks(ctx, state);
        state.enemies.forEach(enemy => drawEnemy(ctx, enemy, state.cameraY, time));
        if (bossActive) {
          const bossRenderStart = state.testMode ? performance.now() : 0;
          drawBoss(ctx, state.boss, state.cameraY, time);
          if (state.testMode) {
            const metrics = state.testMetrics ||= {};
            const bossRenderMs = performance.now() - bossRenderStart;
            metrics.bossRenderFrames = (metrics.bossRenderFrames || 0) + 1;
            metrics.bossRenderAverageMs = (metrics.bossRenderAverageMs || 0) + (bossRenderMs - (metrics.bossRenderAverageMs || 0)) / metrics.bossRenderFrames;
            metrics.bossRenderMaxMs = Math.max(metrics.bossRenderMaxMs || 0, bossRenderMs);
          }
        }
        drawSpaceParticles(ctx, state, time, reducedFlashes);
        drawPickups(ctx, state, time);
        drawVectorAfterimages(ctx, state.player, reducedFlashes);
        drawProjectiles(ctx, state);
        drawSpaceSpecialEffects(ctx, state, time, reducedFlashes);
        if (state.player.hitFlash > 0 && !reducedFlashes) {
          ctx.save(); ctx.globalAlpha = state.player.hitFlash * .7; ctx.fillStyle = '#fff';
          ctx.fillRect(field.x, field.y, field.width, field.height); ctx.restore();
        }
        const effectProfile = getSpaceRouteEffectProfile(reducedFlashes);
        if (state.player.vectorActive > 0 && effectProfile.screenOverlayAlpha > 0) {
          ctx.save(); ctx.globalAlpha = effectProfile.screenOverlayAlpha; ctx.fillStyle = '#78fbff';
          ctx.fillRect(field.x, field.y, field.width, field.height); ctx.restore();
        }
      } finally {
        ctx.restore();
      }
    } catch (sceneError) {
      sceneFailed = true;
      // A scenery/entity exception must not skip the ship or HUD for the rest of this frame.
      // Reset the actual canvas, not just its transform: setTransform() cannot remove a clip path.
      if (!resetCanvasForEssentialLayers(ctx)) throw sceneError;
      reportSpaceRouteSceneFailure(sceneError, state, segment);
      // Canvas width reset clears the complete bitmap, including the backdrop.
      // Repaint the route's real background before restoring screen-space layers.
      try {
        segment = drawBackdrop(ctx, state, time);
      } catch (backdropError) {
        console.error('[Brumaflor][Space Route 02] Backdrop redraw failed during scene recovery.', {
          cameraY: Number(state.cameraY) || 0,
          segment: segment?.id || 'unknown-sector',
          error: backdropError,
        });
      }
    }
    if (!sceneFailed) lastSceneFailureSignature = null;

    // The player and HUD live in logical screen space, independent of world/parallax state.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if ('filter' in ctx) ctx.filter = 'none';
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);

    drawSpaceEscorts(ctx, state, time, reducedFlashes);
    drawShip(ctx, state.player, time, state, reducedFlashes);
    drawHud(ctx, state, segment); drawNotice(ctx, state);
    return true;
  } finally {
    ctx.restore();
  }
}

export function getSpaceRouteSegmentLabel(worldY) { return getRouteSegmentAt(worldY).label; }
export const SPACE_ROUTE_VIEW = Object.freeze({ width: 960, height: 540, title: SPACE_ROUTE_02.name });

export function getSpaceRouteRenderProfile(worldY) {
  const segment = getRouteSegmentAt(worldY);
  return {
    segmentId: segment.id,
    playfield: { ...SPACE_ROUTE_02.playfield },
    palette: segment.palette,
    parallaxPlanes: ['deep-stars', 'near-stars', 'distant-planet', 'environmental-structures', 'near-debris', 'gameplay-veil', 'enemies', 'boss', 'pickups', 'projectiles', 'ship', 'effects', 'hud'],
    drawOrder: ['background', 'segment-environment', 'gameplay-veil', 'enemies', 'boss', 'particles', 'pickups', 'vector-afterimages', 'projectiles', 'escorts', 'ship', 'hud'],
    verticalScroll: true,
    logicalViewport: { ...SPACE_ROUTE_VIEW },
  };
}

export function mapSpacePointerToLogical(rect, clientX, clientY) {
  if (!rect || ![rect.left, rect.top, rect.width, rect.height, clientX, clientY].every(Number.isFinite) || rect.width <= 0 || rect.height <= 0) return null;
  const x = (clientX - rect.left) * SPACE_ROUTE_VIEW.width / rect.width;
  const y = (clientY - rect.top) * SPACE_ROUTE_VIEW.height / rect.height;
  return { x: clamp(x, 0, SPACE_ROUTE_VIEW.width), y: clamp(y, 0, SPACE_ROUTE_VIEW.height) };
}

export function mapSpacePointerToPlayfield(rect, clientX, clientY) {
  const point = mapSpacePointerToLogical(rect, clientX, clientY);
  if (!point) return null;
  const field = SPACE_ROUTE_02.playfield;
  if (point.x < field.x || point.x >= field.x + field.width || point.y < field.y || point.y >= field.y + field.height) return null;
  return point;
}

export function getSpaceRouteCameraZoom(state, time = state?.elapsed || 0) {
  // Fixed 1:1 world scale: no cinematic zoom pulses that can disorient or crop the playfield.
  return state ? 1 : 1;
}
