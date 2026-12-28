import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const failures = [];
function check(name, run) {
  try { run(); console.log('PASS:', name); }
  catch (error) { failures.push({ name, message: error.message }); console.error('FAIL:', name, '-', error.message); }
}
async function checkAsync(name, run) {
  try { await run(); console.log('PASS:', name); }
  catch (error) { failures.push({ name, message: error.message }); console.error('FAIL:', name, '-', error.message); }
}

const metadata = JSON.parse(readFileSync(new URL('./assets/space-route-02/ship-spritesheet-v2.json', import.meta.url), 'utf8'));
const png = readFileSync(new URL('./assets/space-route-02/ship-spritesheet-v2.png', import.meta.url));
check('ship atlas file is a valid 512x384 PNG matching its 4x3 frame manifest', () => {
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'PNG signature must be intact');
  assert.equal(png.readUInt32BE(16), 512, 'PNG width must match four 128px columns');
  assert.equal(png.readUInt32BE(20), 384, 'PNG height must match three 128px rows');
  assert.equal(metadata.columns * metadata.cellWidth, 512);
  assert.equal(metadata.rows * metadata.cellHeight, 384);
});

class FakeImage {
  constructor() {
    this.complete = false;
    this.naturalWidth = 0;
    this.naturalHeight = 0;
    this.decoding = '';
    this._src = '';
    this.decodeCalls = 0;
    FakeImage.instances.push(this);
  }
  set src(value) { this._src = value; }
  get src() { return this._src; }
  decode() {
    this.decodeCalls++;
    return Promise.reject(new Error('simulated decode() rejection after successful load'));
  }
  fail() { this.onerror?.(); }
  load(width = 512, height = 384) {
    this.complete = true;
    this.naturalWidth = width;
    this.naturalHeight = height;
    this.onload?.();
  }
}
FakeImage.instances = [];
globalThis.Image = FakeImage;

const renderer = await import('./src/space/space-route-02-renderer.js');
const rendererSource = readFileSync(new URL('./src/space/space-route-02-renderer.js', import.meta.url), 'utf8');
const drawShipSource = rendererSource.match(/function drawShip\([\s\S]*?\n}\n\nfunction drawSpaceEscorts/)?.[0] || '';

check('renderer exposes the ship asset loader for direct lifecycle regression coverage', () => {
  assert.equal(typeof renderer.createDecodedImageAsset, 'function');
});
check('renderer exposes the production ship drawing path for end-to-end sprite regression coverage', () => {
  assert.equal(typeof renderer.drawShip, 'function');
});
check('no route segment is allowed to bypass the real ship sprite and force a procedural-only ship', () => {
  assert.doesNotMatch(drawShipSource, /forceProceduralShip|nano-diamond-corridor/,
    'the real ship atlas must remain eligible throughout the entire vector route');
});
check('valid sprite frames are selected from metadata-backed top-row cells only', () => {
  assert.equal(typeof renderer.getSpaceRouteShipSpriteSourceRect, 'function');
  for (const [index, x] of [[0, 0], [1, 128], [3, 384]]) {
    assert.deepEqual(renderer.getSpaceRouteShipSpriteSourceRect(index), { x, y: 0, width: 128, height: 128 });
    const frame = metadata.frames.find(item => item.index === index);
    assert.ok(frame, `manifest must define ship body frame ${index}`);
  }
  for (const index of [2, 4, 5, 6, 7, 8, 9, 10, 11, -1, 12]) {
    assert.equal(renderer.getSpaceRouteShipSpriteSourceRect(index), null,
      `effect or invalid frame ${index} must never replace the ship body`);
  }
});

const makeContext = (failOnce = false) => {
  let shouldFail = failOnce;
  return {
    draws: [],
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    closePath() {},
    fill() {},
    stroke() {},
    arc() {},
    ellipse() {},
    fillRect() {},
    createRadialGradient() { return { addColorStop() {} }; },
    drawImage(image, ...args) {
      this.draws.push({ image, args });
      if (shouldFail) {
        shouldFail = false;
        throw new Error('simulated transient canvas draw failure');
      }
    },
  };
};

await checkAsync('decode() rejection after a successful image load does not permanently poison a valid sprite', async () => {
  if (typeof renderer.createDecodedImageAsset !== 'function') return;
  const asset = renderer.createDecodedImageAsset('./assets/space-route-02/ship-spritesheet-v2.png');
  const image = FakeImage.instances.at(-1);
  image.load(512, 384);
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(image.decodeCalls > 0, 'test must exercise the browser decode() rejection path');
  assert.equal(asset.isReady(), true, 'a loaded image with valid dimensions remains drawable when decode() rejects');
});

await checkAsync('a failed ship asset gets exactly one cache-busted network retry and can recover', async () => {
  if (typeof renderer.createDecodedImageAsset !== 'function') return;
  const asset = renderer.createDecodedImageAsset('./assets/space-route-02/ship-spritesheet-v2.png', null, { retryOnError: true });
  const image = FakeImage.instances.at(-1);
  const originalSource = image.src;
  image.fail();
  assert.match(image.src, /brumaflor-retry=1/, 'first load error must request one cache-busted retry');
  assert.notEqual(image.src, originalSource);
  assert.equal(asset.isReady(), false, 'an asset remains unavailable while its retry is loading');
  image.load(512, 384);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(asset.isReady(), true, 'the retried valid atlas becomes drawable');
  image.fail();
  assert.equal(asset.isReady(), false, 'a second network failure is terminal and cannot loop forever');
});

await checkAsync('one transient drawImage exception never makes the loaded ship atlas permanently unavailable', async () => {
  if (typeof renderer.createDecodedImageAsset !== 'function') return;
  const asset = renderer.createDecodedImageAsset('./assets/space-route-02/ship-spritesheet-v2.png');
  const image = FakeImage.instances.at(-1);
  image.load(512, 384);
  await new Promise(resolve => setImmediate(resolve));
  const context = makeContext(true);
  assert.equal(asset.draw(context, 0, 0, 128, 128, 0, 0, 96, 96), false,
    'the current frame should fall back after a transient Canvas exception');
  assert.equal(asset.isReady(), true, 'the exception must not change the decoded asset state');
  assert.equal(asset.draw(makeContext(), 0, 0, 128, 128, 0, 0, 96, 96), true,
    'the next frame must retry the real sprite draw');
});

await checkAsync('the actual ship atlas renders in every route segment, including nano-diamond corridor and Fäng approach', async () => {
  if (typeof renderer.drawShip !== 'function') return;
  const shipImage = FakeImage.instances.find(image => image.src.endsWith('/ship-spritesheet-v2.png'));
  assert.ok(shipImage, 'renderer must request the authored ship spritesheet');
  shipImage.load(512, 384);
  await new Promise(resolve => setImmediate(resolve));

  const segments = [
    'earth-orbit', 'cislunar-transit', 'asteroid-belt', 'asteroid-belt-deep',
    'forgotten-datacenter', 'orbital-server-ruins', 'wreck-graveyard', 'satellite-graveyard',
    'vacuum-garden', 'whale-migration', 'lari-first-manifestation', 'nano-diamond-corridor',
    'blood-cold-approach',
  ];
  const poses = [{ vx: 0, frame: 0 }, { vx: 120, frame: 1 }, { vx: -120, frame: 3 }];
  for (const segmentId of segments) {
    for (const pose of poses) {
      const context = makeContext();
      renderer.drawShip(context, {
        x: 100, screenY: 180, w: 44, h: 44, vx: pose.vx, speed: 370,
        invulnerable: 0, vectorShieldTimer: 0, vectorSequence: null,
        dashTimer: 0, dashCooldown: 0,
      }, 0, { segment: { id: segmentId } });
      assert.equal(context.draws.length, 1, `real ship sprite must draw in ${segmentId} at frame ${pose.frame}`);
      assert.equal(context.draws[0].image, shipImage, 'drawImage must receive the authored ship spritesheet');
      assert.equal(context.draws[0].args[0], pose.frame * 128, 'drawImage must use the correct source cell');
      assert.equal(context.draws[0].args[1], 0, 'ship body poses live on the first atlas row');
    }
  }
});

await checkAsync('a transient failure in the real ship draw path recovers on the next animation frame', async () => {
  if (typeof renderer.drawShip !== 'function') return;
  const context1 = makeContext(true);
  const player = {
    x: 100, screenY: 180, w: 44, h: 44, vx: 0, speed: 370,
    invulnerable: 0, vectorShieldTimer: 0, vectorSequence: null, dashTimer: 0, dashCooldown: 0,
  };
  renderer.drawShip(context1, player, 0, { segment: { id: 'earth-orbit' } });
  const context2 = makeContext();
  renderer.drawShip(context2, player, 0.016, { segment: { id: 'earth-orbit' } });
  assert.equal(context2.draws.length, 1, 'the next animation frame must retry the original atlas instead of remaining on procedural fallback');
});

if (failures.length) {
  throw new Error('Ship sprite reliability regressions: ' + failures.map(item => item.name + ' => ' + item.message).join(' | '));
}
console.log('PASS: ship sprite file, atlas frames, recoverable loading and rendering across all 13 route segments');
