import { AudioFeedback } from './src/audio.js';

class Param {
  setValueAtTime() {}
  exponentialRampToValueAtTime() {}
}
class Node {
  constructor() { this.frequency = new Param(); this.gain = new Param(); this.type = 'sine'; }
  connect() {}
  start() {}
  stop() {}
}
const context = {
  state: 'running', currentTime: 0, destination: {},
  createOscillator: () => new Node(),
  createGain: () => new Node(),
};
const audio = new AudioFeedback(() => context);
if (!audio.unlock()) throw new Error('Audio context did not unlock after user gesture');
if (audio.tone(440, 220, 0.2) !== true) throw new Error('Tone generation failed');
audio.emp();
audio.grenadeLaunch();
audio.grenadeExplosion();
const unavailable = new AudioFeedback(() => null);
if (unavailable.unlock() !== false || unavailable.tone(440, 220, .2) !== false) {
  throw new Error('Unavailable audio must fail safely without blocking gameplay');
}
console.log('PASS: WebAudio effects generate after unlock and fail safely when unavailable');
