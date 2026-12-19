const cues = Object.freeze({
  'segment-enter': Object.freeze([Object.freeze({ start: 220, end: 460, duration: 0.28, volume: 0.04, type: 'sine' })]),
  'boss-intro': Object.freeze([
    Object.freeze({ start: 92, end: 360, duration: 0.82, volume: 0.14, type: 'sawtooth' }),
    Object.freeze({ start: 58, end: 34, duration: 0.56, volume: 0.12, type: 'sine' }),
  ]),
  'secret-revealed': Object.freeze([
    Object.freeze({ start: 520, end: 1120, duration: 0.22, volume: 0.075, type: 'sine' }),
    Object.freeze({ start: 780, end: 1480, duration: 0.18, volume: 0.045, type: 'triangle' }),
  ]),
  'vector-rupture': Object.freeze([
    Object.freeze({ start: 1480, end: 72, duration: 0.42, volume: 0.13, type: 'sawtooth' }),
    Object.freeze({ start: 340, end: 1280, duration: 0.25, volume: 0.055, type: 'triangle' }),
  ]),
  'emp-bomb': Object.freeze([
    Object.freeze({ start: 820, end: 115, duration: 0.58, volume: 0.105, type: 'sawtooth' }),
    Object.freeze({ start: 54, end: 34, duration: 0.48, volume: 0.2, type: 'sine' }),
  ]),
  impact: Object.freeze([
    Object.freeze({ start: 142, end: 52, duration: 0.2, volume: 0.12, type: 'triangle' }),
  ]),
  'boss-part-destroyed': Object.freeze([
    Object.freeze({ start: 330, end: 94, duration: 0.24, volume: 0.095, type: 'sawtooth' }),
  ]),
  'boss-defeated': Object.freeze([
    Object.freeze({ start: 180, end: 880, duration: 0.72, volume: 0.12, type: 'triangle' }),
    Object.freeze({ start: 440, end: 1320, duration: 0.46, volume: 0.065, type: 'sine' }),
  ]),
  'blood-cold-arrival': Object.freeze([
    Object.freeze({ start: 260, end: 660, duration: 0.52, volume: 0.09, type: 'triangle' }),
    Object.freeze({ start: 520, end: 1040, duration: 0.7, volume: 0.075, type: 'sine' }),
  ]),
  dash: Object.freeze([
    Object.freeze({ start: 740, end: 230, duration: 0.12, volume: 0.055, type: 'triangle' }),
  ]),
  'escort-unlocked': Object.freeze([
    Object.freeze({ start: 390, end: 980, duration: 0.28, volume: 0.07, type: 'sine' }),
    Object.freeze({ start: 780, end: 1240, duration: 0.2, volume: 0.045, type: 'triangle' }),
  ]),
  'escort-impact': Object.freeze([
    Object.freeze({ start: 260, end: 120, duration: 0.16, volume: 0.07, type: 'triangle' }),
  ]),
  'escort-destroyed': Object.freeze([
    Object.freeze({ start: 320, end: 76, duration: 0.36, volume: 0.075, type: 'sawtooth' }),
  ]),
  'elemental-overflow': Object.freeze([
    Object.freeze({ start: 660, end: 1380, duration: 0.24, volume: 0.045, type: 'sine' }),
  ]),
  'checkpoint-ready': Object.freeze([
    Object.freeze({ start: 440, end: 660, duration: 0.2, volume: 0.04, type: 'sine' }),
  ]),
  'checkpoint-saved': Object.freeze([
    Object.freeze({ start: 660, end: 990, duration: 0.26, volume: 0.055, type: 'triangle' }),
    Object.freeze({ start: 990, end: 1320, duration: 0.18, volume: 0.035, type: 'sine' }),
  ]),
  'patrol-enter': Object.freeze([
    Object.freeze({ start: 210, end: 320, duration: 0.16, volume: 0.025, type: 'triangle' }),
  ]),
  'asteroid-impact': Object.freeze([
    Object.freeze({ start: 92, end: 42, duration: 0.22, volume: 0.09, type: 'sawtooth' }),
  ]),
  'asteroid-destroyed': Object.freeze([
    Object.freeze({ start: 190, end: 540, duration: 0.18, volume: 0.055, type: 'triangle' }),
  ]),
  'shortcut-unlocked': Object.freeze([
    Object.freeze({ start: 330, end: 880, duration: 0.32, volume: 0.06, type: 'sine' }),
    Object.freeze({ start: 550, end: 1100, duration: 0.22, volume: 0.035, type: 'triangle' }),
  ]),
  'shortcut-activated': Object.freeze([
    Object.freeze({ start: 110, end: 420, duration: 0.42, volume: 0.075, type: 'sawtooth' }),
    Object.freeze({ start: 660, end: 260, duration: 0.3, volume: 0.045, type: 'triangle' }),
  ]),
});

const fireCues = Object.freeze({
  'vector-cannon': Object.freeze({ start: 820, end: 560, duration: 0.055, volume: 0.025, type: 'square' }),
  'wide-array': Object.freeze({ start: 620, end: 390, duration: 0.075, volume: 0.035, type: 'triangle' }),
  'phase-lance': Object.freeze({ start: 1280, end: 420, duration: 0.16, volume: 0.055, type: 'sawtooth' }),
  'guided-missile': Object.freeze({ start: 360, end: 190, duration: 0.12, volume: 0.045, type: 'triangle' }),
  'relay-chain': Object.freeze({ start: 940, end: 710, duration: 0.11, volume: 0.045, type: 'sine' }),
});

const telegraphCues = Object.freeze({
  'HEX-WEAVE': Object.freeze({ start: 470, end: 920, duration: 0.24, volume: 0.07, type: 'triangle' }),
  'SERPENT-LANCE': Object.freeze({ start: 210, end: 74, duration: 0.34, volume: 0.09, type: 'sawtooth' }),
  'AVIAN-SWEEP': Object.freeze({ start: 680, end: 280, duration: 0.28, volume: 0.075, type: 'sine' }),
});

export function getSpaceRouteAudioCue(event) {
  if (!event || typeof event.type !== 'string') return [];
  if (event.type === 'player-fire') {
    const cue = fireCues[event.weapon];
    return cue ? [{ ...cue }] : [];
  }
  if (event.type === 'enemy-destroyed') return [{ start: 260, end: 88, duration: 0.1, volume: 0.035, type: 'triangle' }];
  if (event.type === 'boss-telegraph') {
    const cue = telegraphCues[event.pattern];
    return cue ? [{ ...cue }] : [];
  }
  return (cues[event.type] || []).map(cue => ({ ...cue }));
}
