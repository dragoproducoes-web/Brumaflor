import assert from 'node:assert/strict';
import { segmentIntersectsAabb } from './src/physics/collision-utils.js';

assert.equal(segmentIntersectsAabb({ x: 0, y: 10 }, { x: 100, y: 10 }, { x: 40, y: 0, w: 10, h: 20 }), true);
assert.equal(segmentIntersectsAabb({ x: 100, y: 10 }, { x: 0, y: 10 }, { x: 40, y: 0, w: 10, h: 20 }), true);
assert.equal(segmentIntersectsAabb({ x: 0, y: 0 }, { x: 100, y: 100 }, { x: 45, y: 45, w: 10, h: 10 }), true);
assert.equal(segmentIntersectsAabb({ x: 0, y: 0 }, { x: 30, y: 30 }, { x: 60, y: 60, w: 10, h: 10 }), false);
assert.equal(segmentIntersectsAabb({ x: 5, y: 5 }, { x: 5, y: 5 }, { x: 0, y: 0, w: 10, h: 10 }), true);
assert.equal(segmentIntersectsAabb({ x: 0, y: 0 }, { x: 20, y: 20 }, { x: 2, y: 2, w: 2, h: 2 }), true);
assert.equal(segmentIntersectsAabb({ x: 0, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 0, w: -1, h: 2 }), false);
console.log('PASS: swept projectile collision detects horizontal, reversed, diagonal and zero-length segments without false positives');
