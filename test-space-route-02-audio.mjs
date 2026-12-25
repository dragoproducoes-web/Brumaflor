import assert from 'node:assert/strict';
const audioModule = await import('./src/space/space-route-02-audio.js').catch(() => ({}));
assert.equal(typeof audioModule.getSpaceRouteAudioCue, 'function', 'space route must map gameplay events to reusable procedural audio cues');
const cue = audioModule.getSpaceRouteAudioCue;
for (const event of [
  { type: 'segment-enter' }, { type: 'boss-intro' }, { type: 'boss-telegraph', pattern: 'HEX-WEAVE' },
  { type: 'secret-revealed' }, { type: 'vector-rupture' }, { type: 'emp-bomb' },
  { type: 'impact' }, { type: 'enemy-destroyed' }, { type: 'player-fire', weapon: 'vector-cannon' },
  { type: 'player-fire', weapon: 'wide-array' }, { type: 'player-fire', weapon: 'phase-lance' },
  { type: 'player-fire', weapon: 'guided-missile' }, { type: 'player-fire', weapon: 'relay-chain' },
  { type: 'boss-part-destroyed' }, { type: 'boss-defeated' },
  { type: 'blood-cold-arrival' }, { type: 'dash' },
  { type: 'escort-unlocked' }, { type: 'escort-impact' }, { type: 'escort-destroyed' },
  { type: 'elemental-overflow' }, { type: 'checkpoint-ready' }, { type: 'checkpoint-saved' },
  { type: 'patrol-enter' }, { type: 'asteroid-impact' }, { type: 'asteroid-destroyed' },
  { type: 'shortcut-unlocked' }, { type: 'shortcut-activated' },
]) assert.ok(cue(event).length > 0, `${event.type} must have an audio cue`);
assert.deepEqual(cue({ type: 'unknown' }), [], 'unknown events must remain silent rather than fail the mission');
assert.ok(cue({ type: 'boss-telegraph', pattern: 'HEX-WEAVE' })[0].start !== cue({ type: 'boss-telegraph', pattern: 'SERPENT-LANCE' })[0].start,
  'boss attack telegraphs should be distinguishable by ear');
console.log('PASS: mission audio cues for weapons, movement, elemental escorts, checkpoints, patrols, asteroids, secrets, damage and Lari');
