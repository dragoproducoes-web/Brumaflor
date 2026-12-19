import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('./space-route-02.html', import.meta.url), 'utf8');
const manifestPath = new URL('./space-route-02.webmanifest', import.meta.url);
const serviceWorker = fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
const routePage = new URL('./space-route-02.html', import.meta.url);

assert.match(html, /<link[^>]+rel=["']manifest["'][^>]+space-route-02\.webmanifest/i,
  'the route page must load its own install manifest');
assert.match(html, /<link[^>]+rel=["']apple-touch-icon["'][^>]+icons\/apple-touch-icon\.png/i,
  'the route page must declare the Brumaflor Apple home-screen icon');
assert.match(html, /name=["']apple-mobile-web-app-capable["']\s+content=["']yes["']/i,
  'the route page must request iOS standalone display');
assert.match(html, /name=["']apple-mobile-web-app-title["']\s+content=["']Brumaflor/i,
  'the route page must identify itself as Brumaflor');
assert.ok(fs.existsSync(manifestPath), 'the phase-specific web manifest must exist');

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
assert.equal(manifest.name, 'Brumaflor — Travessia Vetorial');
assert.equal(manifest.short_name, 'Brumaflor');
assert.equal(manifest.start_url, './space-route-02.html',
  'the home-screen icon must reopen the space route, not the central hub');
assert.equal(manifest.scope, './');
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.orientation, 'landscape');
assert.ok(manifest.icons.some(icon => icon.src === './icons/icon-192.png' && icon.sizes === '192x192'));
assert.ok(manifest.icons.some(icon => icon.src === './icons/icon-512.png' && icon.sizes === '512x512'));
assert.ok(fs.existsSync(new URL('./icons/apple-touch-icon.png', import.meta.url)));
assert.ok(fs.existsSync(new URL('./icons/icon-192.png', import.meta.url)));
assert.ok(fs.existsSync(new URL('./icons/icon-512.png', import.meta.url)));

assert.match(html, /navigator\.serviceWorker\.register\(['"]\.\/sw\.js['"]/,
  'the route must install the preview-scoped service worker');
assert.match(serviceWorker, /space-route-02\.html/,
  'the offline shell must precache the route entry point');
assert.match(serviceWorker, /space-route-02\.webmanifest/,
  'the offline shell must precache the phase-specific manifest');

const { SPACE_ROUTE_02 } = await import('./src/space/space-route-02-data.js');
const { getSpaceRouteEnvironmentAsset } = await import('./src/space/space-route-02-renderer.js');
const mappedAssets = new Set();
for (const segment of SPACE_ROUTE_02.segments) {
  const asset = getSpaceRouteEnvironmentAsset(segment.id);
  assert.ok(asset?.key && asset?.frame && asset?.src,
    `segment ${segment.id} must have a dedicated environment artwork mapping`);
  assert.ok(fs.existsSync(new URL(asset.src, routePage)), `missing environment artwork: ${asset.src}`);
  assert.ok(asset.frame.width > 0 && asset.frame.height > 0, 'artwork crop bounds must be positive');
  mappedAssets.add(asset.key);
}
assert.ok(mappedAssets.size >= 7, 'all major environment plates from the reference board must be integrated');
assert.ok(fs.existsSync(new URL('./assets/space-route-02/production-art-atlas.png', routePage)),
  'the original Brumaflor production-art board must be used by the live route');
assert.match(fs.readFileSync(new URL('./src/space/space-route-02-renderer.js', import.meta.url), 'utf8'),
  /drawEnvironmentArtwork\(g,\s*segment\.id/,
  'segment artwork must be rendered in the active environment transition');
console.log('PASS: Space Route 02 PWA identity, standalone install, offline shell, and all sector artwork mappings');
