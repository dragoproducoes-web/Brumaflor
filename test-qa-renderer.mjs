import assert from 'node:assert/strict';
import { drawQaStageMode } from './src/stages/qa-renderer.js';

const calls = [];
const ctx = new Proxy({
  globalAlpha: 1, fillStyle: '', strokeStyle: '', lineWidth: 1, font: '',
  save() { calls.push('save'); }, restore() { calls.push('restore'); },
  fillRect() { calls.push('fillRect'); }, strokeRect() { calls.push('strokeRect'); },
  beginPath() { calls.push('beginPath'); }, ellipse() { calls.push('ellipse'); },
  moveTo() {}, lineTo() {}, stroke() {}, fill() {}, closePath() {},
  arc() {}, translate() {}, rotate() {}, fillText() { calls.push('fillText'); },
}, { get(target, key) { return target[key]; }, set(target, key, value) { target[key] = value; return true; } });

assert.equal(drawQaStageMode(ctx, 'topdown', { bounds: { width: 1000, height: 800 }, player: { x: 100, y: 120, w: 24, h: 32, health: 5 }, enemies: [{ x: 300, y: 300, w: 40, h: 40, health: 10 }], projectiles: [{ x: 160, y: 120 }], elapsed: 1 }, { id: 'qa-topdown', qaOnly: true, name: 'QA Topdown', archetype: 'exploration', camera: { zoom: 0.9 } }), true);
assert.ok(calls.includes('fillRect'));
assert.ok(calls.includes('strokeRect'));
assert.ok(calls.includes('fillText'));
assert.equal(calls[0], 'save');
assert.equal(calls.at(-1), 'restore');
assert.equal(drawQaStageMode(ctx, 'topdown', { player: { x: 0, y: 0 } }, { id: 'campaign', qaOnly: false }), false, 'QA geometry must never render as production stage art');
assert.equal(drawQaStageMode(null, 'topdown', {}, { qaOnly: true }), false);
console.log('PASS: QA renderer draws camera-scaled stage geometry and refuses non-QA campaign stages');
