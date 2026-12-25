const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};

export const SPACE_ROUTE_02 = freeze({
  id: 'space-route-02-earth-to-blood-cold',
  name: 'TRAVESSIA VETORIAL · TERRA → FÄNG',
  mode: 'ship-topdown',
  scrollAxis: 'vertical',
  length: 96000,
  scrollSpeed: 176,
  playfield: { x: 0, y: 0, width: 960, height: 540 },
  player: { x: 468, screenY: 420, width: 30, height: 38, speed: 370, acceleration: 1900, drag: 7.5, health: 4, lives: 3, armor: 2, bombs: 2 },
  segments: [
    { id: 'earth-orbit', label: 'ÓRBITA TERRESTRE', start: 0, end: 7000, palette: 'earth', threat: 1, lore: 'A Terra diminui atrás da nave.' },
    { id: 'cislunar-transit', label: 'CORREDOR CISLUNAR', start: 7000, end: 14000, palette: 'earth', threat: 2, lore: 'Estações e satélites abandonados cruzam a rota.' },
    { id: 'asteroid-belt', label: 'CINTURÃO DE ASTEROIDES', start: 14000, end: 21000, palette: 'asteroid', threat: 2, lore: 'Rochas antigas cruzam o corredor orbital.' },
    { id: 'asteroid-belt-deep', label: 'CAMPO DE ROCHAS PROFUNDAS', start: 21000, end: 28000, palette: 'asteroid', threat: 3, lore: 'O cinturão se adensa e exige manobras rápidas.' },
    { id: 'forgotten-datacenter', label: 'DATA CENTER ESQUECIDO', start: 28000, end: 35000, palette: 'datacenter', threat: 3, lore: 'Servidores sem energia continuam transmitindo.' },
    { id: 'orbital-server-ruins', label: 'RUÍNAS DE INFRAESTRUTURA ORBITAL', start: 35000, end: 42000, palette: 'datacenter', threat: 3, lore: 'Estruturas de processamento ocupam o vazio.' },
    { id: 'wreck-graveyard', label: 'CEMITÉRIO DE DESTROÇOS', start: 42000, end: 49000, palette: 'wrecks', threat: 3, lore: 'Cargueiros e máquinas de guerra foram desmontados.' },
    { id: 'satellite-graveyard', label: 'CEMITÉRIO DE SATÉLITES', start: 49000, end: 56000, palette: 'wrecks', threat: 4, lore: 'Fragmentos orbitais atravessam a rota.' },
    { id: 'vacuum-garden', label: 'JARDIM DE VÁCUO', start: 56000, end: 63000, palette: 'garden', threat: 4, lore: 'Raízes metálicas atravessam o vácuo.' },
    { id: 'whale-migration', label: 'ROTA DE MIGRAÇÃO DAS BALEIAS', start: 63000, end: 70000, palette: 'garden', threat: 4, lore: 'Baleias ciborgues migram entre jardins suspensos.' },
    { id: 'lari-first-manifestation', label: 'A PRIMEIRA FORMA', start: 70000, end: 77000, palette: 'singularity', threat: 5, lore: 'Losangos negros se agrupam e ensaiam uma forma.' },
    { id: 'nano-diamond-corridor', label: 'CORREDOR DE NANO-LOSANGOS', start: 77000, end: 85000, palette: 'singularity', threat: 5, lore: 'A formação escura fecha o corredor antes de Lari.' },
    { id: 'blood-cold-approach', label: 'APROXIMAÇÃO DE FÄNG', start: 85000, end: 96000, palette: 'blood-cold', threat: 5, lore: 'Depois do Fragmento, Fäng cresce no horizonte.' },
  ],
  secrets: [
    { id: 'relay-cache-asteroids', segment: 'asteroid-belt', trigger: 'destroy-mineral-carrier', target: 'mineral-carrier', reward: { kind: 'relay-fragment', amount: 1 }, hint: 'O asteroide de núcleo azul não é rocha: seus veios respondem ao disparo.' },
    { id: 'relay-cache-datacenter', segment: 'forgotten-datacenter', trigger: 'destroy-three-relay-nodes', target: 'relay-node-cluster', reward: { kind: 'relay-fragment', amount: 1 }, bonusReward: { kind: 'weapon', weapon: 'relay-chain', amount: 90 }, hint: 'Três nós de transmissão piscam em sequência. Interrompa os três antes que saiam de alcance.' },
    { id: 'weapon-cache-wrecks', segment: 'wreck-graveyard', trigger: 'destroy-cargo-lock', target: 'cargo-lock', reward: { kind: 'weapon', weapon: 'guided-missile' }, hint: 'O cargueiro mantém um compartimento selado. Procure a trava externa.' },
    { id: 'relay-cache-garden', segment: 'vacuum-garden', trigger: 'protect-cyborg-whale', target: 'cyborg-whale', reward: { kind: 'relay-fragment', amount: 1 }, hint: 'A baleia não ataca. Elimine os parasitas que a perseguem sem atingir o animal.' },
    { id: 'vector-cache-singularity', segment: 'lari-first-manifestation', trigger: 'destroy-flock-anchor', target: 'flock-anchor', reward: { kind: 'vector-cell', amount: 45 }, hint: 'A formação se recompõe a partir de um losango maior. Encontre o ponto de ancoragem.' },
    { id: 'survival-cache-ruins', segment: 'orbital-server-ruins', trigger: 'destroy-three-debris-blocks', target: 'sealed-supply-cluster', reward: { kind: 'life', amount: 1 }, hint: 'Três caixas de suprimento estão presas no mesmo módulo. Destrua as três para abrir o compartimento secreto.' },
    { id: 'survival-cache-ancient-asteroid', segment: 'asteroid-belt-deep', trigger: 'destroy-hidden-asteroid', target: 'colossal-asteroid', reward: { kind: 'life', amount: 1 }, bonusReward: { kind: 'weapon', weapon: 'phase-lance', amount: 56 }, hint: 'Uma rocha colossal guarda um núcleo antigo. Procure os veios azul-violeta e destrua o núcleo antes que saia da rota.' },
  ],
});

export const ENEMY_ARCHETYPES = freeze([
  { id: 'black-dart', label: 'Dardo de interceptação', hp: 20, score: 80, speed: 178, behavior: 'dive', fire: 'single-aimed', size: 22, loot: 0.12 },
  { id: 'formation-wing', label: 'Ala de formação', hp: 30, score: 120, speed: 112, behavior: 'formation', fire: 'fan-three', size: 30, loot: 0.18 },
  { id: 'server-drone', label: 'Drone de data center', hp: 38, score: 160, speed: 70, behavior: 'strafe', fire: 'double-aimed', size: 34, loot: 0.24 },
  { id: 'relay-turret', label: 'Torreta de relé', hp: 55, score: 220, speed: 0, behavior: 'sentry', fire: 'radial-six', size: 40, loot: 0.28 },
  { id: 'mineral-carrier', label: 'Asteroide de núcleo azul', hp: 75, score: 300, speed: 52, behavior: 'drift', fire: 'fragment-burst', size: 54, loot: 0.4 },
  { id: 'cargo-lock', label: 'Trava de carga selada', hp: 48, score: 190, speed: 0, behavior: 'anchor', fire: 'single-aimed', size: 36, loot: 0.18 },
  { id: 'wreck-leviathan', label: 'Sucateiro orbital', hp: 90, score: 360, speed: 48, behavior: 'ram', fire: 'mine-trail', size: 62, loot: 0.34 },
  { id: 'cyber-vine', label: 'Cipó de vácuo', hp: 42, score: 180, speed: 40, behavior: 'sway', fire: 'thorn-pair', size: 38, loot: 0.2 },
  { id: 'cyborg-space-whale', label: 'Baleia ciborgue', hp: 240, score: 900, speed: 24, behavior: 'glide', fire: 'sonic-arc', size: 116, loot: 0.08, neutralUntilProvoked: true },
  { id: 'nano-serpent', label: 'Serpente de losangos', hp: 138, score: 520, speed: 125, behavior: 'serpentine', fire: 'black-lance', size: 72, loot: 0.32 },
  { id: 'nano-bird', label: 'Ave de enxame', hp: 152, score: 600, speed: 138, behavior: 'swoop', fire: 'wing-fan', size: 76, loot: 0.32 },
  { id: 'nano-diamond-flock', label: 'Enxame de nano-losangos', hp: 210, score: 820, speed: 82, behavior: 'reassemble', fire: 'hex-weave', size: 94, loot: 0.42 },
  { id: 'flock-anchor', label: 'Âncora da singularidade', hp: 120, score: 700, speed: 0, behavior: 'anchor', fire: 'pulse-ring', size: 48, loot: 0.5 },
]);

export const WEAPON_PROFILES = freeze([
  { id: 'vector-cannon', label: 'CANHÃO VETORIAL', damage: 12, rate: 8.5, speed: 720, pattern: 'straight', color: '#9cf8ff', ammo: Infinity, unlock: 'default' },
  { id: 'wide-array', label: 'MATRIZ DISPERSORA', damage: 9, rate: 6.5, speed: 650, pattern: 'spread', color: '#83e8d5', ammo: 270, unlock: 'drop' },
  { id: 'phase-lance', label: 'LANÇA DE FASE', damage: 34, rate: 2.2, speed: 900, pattern: 'pierce', color: '#c4a0ff', ammo: 72, unlock: 'datacenter' },
  { id: 'guided-missile', label: 'MÍSSIL GUIADO', damage: 58, rate: 0.8, speed: 420, pattern: 'homing', color: '#ffbd78', ammo: 36, unlock: 'secret' },
  { id: 'relay-chain', label: 'CADEIA DE RELÉ', damage: 24, rate: 3.5, speed: 760, pattern: 'chain', color: '#ffe68a', ammo: 90, unlock: 'secret' },
]);

export const DROP_TABLE = freeze([
  { kind: 'score', weight: 28, amount: 250 },
  { kind: 'relay-fragment', weight: 8, amount: 1 },
  { kind: 'core', weight: 8, amount: 1 },
  { kind: 'life', weight: 3, amount: 1 },
  { kind: 'armor', weight: 10, amount: 1 },
  { kind: 'bomb', weight: 9, amount: 1 },
  { kind: 'weapon', weight: 20, amount: 48 },
  { kind: 'vector-cell', weight: 14, amount: 18 },
]);

function seededRandom(seed) {
  let value = (Number(seed) >>> 0) || 1;
  return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; };
}

const WAVE_BLUEPRINTS = [
  ['black-dart','black-dart','formation-wing','formation-wing'],
  ['formation-wing','formation-wing','formation-wing','black-dart'],
  ['server-drone','black-dart','server-drone','relay-turret'],
  ['mineral-carrier','black-dart','black-dart','formation-wing'],
  ['relay-turret','server-drone','server-drone','black-dart'],
  ['server-drone','black-dart','formation-wing','cyber-vine'],
  ['relay-turret','relay-turret','relay-turret','formation-wing'],
  ['relay-turret','formation-wing','black-dart','server-drone'],
  ['wreck-leviathan','black-dart','black-dart','formation-wing'],
  ['cargo-lock','wreck-leviathan','black-dart','server-drone'],
  ['wreck-leviathan','server-drone','black-dart','cyber-vine'],
  ['cyber-vine','cyber-vine','formation-wing','black-dart'],
  ['cyborg-space-whale','black-dart','cyber-vine','server-drone'],
  ['cyber-vine','cyber-vine','server-drone','formation-wing'],
  ['cyborg-space-whale','formation-wing','black-dart','cyber-vine'],
  ['nano-serpent','nano-bird','nano-bird','flock-anchor'],
  ['flock-anchor','nano-serpent','nano-serpent','nano-bird'],
  ['nano-serpent','nano-bird','nano-bird','nano-diamond-flock'],
  ['nano-diamond-flock','nano-bird','nano-bird','nano-serpent'],
  ['nano-diamond-flock','nano-bird','nano-serpent','flock-anchor','nano-bird'],
  ['lari-harbinger'],
];

export function createRouteWaves(seed = 1, difficulty = 'normal') {
  const random = seededRandom(seed);
  const extraCount = difficulty === 'hard' ? 3 : difficulty === 'easy' ? 0 : 1;
  const fillerTypes = ['black-dart', 'formation-wing', 'server-drone', 'nano-bird', 'cyber-vine'];
  return WAVE_BLUEPRINTS.map((baseBlueprint, index) => {
    const blueprint = index === WAVE_BLUEPRINTS.length - 1 ? baseBlueprint : [...baseBlueprint, ...Array.from({ length: extraCount }, (_, slot) => fillerTypes[(index * 2 + slot + (difficulty === 'hard' ? 1 : 0)) % fillerTypes.length])];
    const worldY = index === WAVE_BLUEPRINTS.length - 1
      ? 84420 + Math.floor(random() * 420)
      : index === WAVE_BLUEPRINTS.length - 2
        ? 83920 + Math.floor(random() * 160)
        : index === WAVE_BLUEPRINTS.length - 3
          ? 80000 + Math.floor(random() * 240)
          : 2700 + index * 4380 + Math.floor(random() * 780);
    const formationShape = ['vee', 'column', 'diamond', 'chain', 'pinch', 'flank'][index % 6];
    const formationId = `route02-wave-${index + 1}`;
    const centerX = SPACE_ROUTE_02.playfield.x + 150 + random() * (SPACE_ROUTE_02.playfield.width - 300);
    const middle = (blueprint.length - 1) / 2;
    const enemies = blueprint.map((type, slot) => {
      const spread = slot - middle;
      const offsetX = formationShape === 'vee' ? spread * 46
        : formationShape === 'column' ? (slot % 2 ? 26 : -26)
          : formationShape === 'diamond' ? (slot === 0 ? 0 : (slot % 2 ? 1 : -1) * Math.ceil(slot / 2) * 34)
            : formationShape === 'pinch' ? Math.sign(spread) * (78 - Math.min(50, Math.abs(spread) * 8))
              : formationShape === 'flank' ? (slot === 0 ? 0 : Math.sign(spread) * 126)
                : Math.sin(slot * .92) * 66;
      const offsetY = formationShape === 'vee' ? Math.abs(spread) * 24
        : formationShape === 'column' ? slot * 38
          : formationShape === 'diamond' ? Math.abs(spread) * 28
            : formationShape === 'pinch' ? Math.abs(spread) * 18
              : formationShape === 'flank' ? Math.abs(spread) * 12 : slot * 34;
      const fixedTurretX = index === 6 && type === 'relay-turret'
        ? [SPACE_ROUTE_02.playfield.x + 58, SPACE_ROUTE_02.playfield.x + SPACE_ROUTE_02.playfield.width / 2 - 20, SPACE_ROUTE_02.playfield.x + SPACE_ROUTE_02.playfield.width - 98][slot]
        : null;
      return {
        id: `route02-wave-${index + 1}-enemy-${slot + 1}`,
        type,
        x: fixedTurretX ?? centerX,
        offsetX: fixedTurretX === null ? offsetX : 0,
        offsetY,
        formation: index % 4,
        formationId,
        formationShape,
        formationSlot: slot,
        formationCount: blueprint.length,
      };
    });
    return { id: formationId, worldY, formationShape, enemies };
  });
}

const PATROL_BLUEPRINTS = [
  ['black-dart', 'formation-wing'],
  ['formation-wing', 'black-dart'],
  ['server-drone', 'black-dart'],
  ['mineral-carrier', 'formation-wing'],
  ['server-drone', 'cargo-lock'],
  ['wreck-leviathan', 'black-dart'],
  ['server-drone', 'cyber-vine'],
  ['cyber-vine', 'formation-wing'],
  ['nano-bird', 'nano-serpent'],
  ['nano-serpent', 'nano-bird'],
];

export function createRoutePatrols(seed = 1, difficulty = 'normal') {
  const random = seededRandom((Number(seed) ^ 0x5a17c9e3) >>> 0);
  const extraCount = difficulty === 'hard' ? 2 : difficulty === 'easy' ? 0 : 1;
  const fillerTypes = ['black-dart', 'formation-wing', 'server-drone', 'nano-bird'];
  return PATROL_BLUEPRINTS.map((baseBlueprint, index) => {
    const blueprint = [...baseBlueprint, ...Array.from({ length: extraCount }, (_, slot) => fillerTypes[(index + slot) % fillerTypes.length])];
    const worldY = 9200 + index * 7600 + Math.floor(random() * 420);
    const side = index % 2 ? 1 : -1;
    const enemies = blueprint.map((type, slot) => ({
      id: `route02-patrol-${index + 1}-enemy-${slot + 1}`,
      type,
      x: SPACE_ROUTE_02.playfield.x + 42 + random() * (SPACE_ROUTE_02.playfield.width - 84),
      offsetX: side * (slot === 0 ? 24 : -24),
      offsetY: slot * 24,
      formation: (index + 1) % 4,
    }));
    return { id: `route02-patrol-${index + 1}`, worldY, enemies };
  });
}

export function getRouteSegmentAt(worldY) {
  const y = Math.max(0, Number.isFinite(worldY) ? worldY : 0);
  return SPACE_ROUTE_02.segments.find(segment => y >= segment.start && y < segment.end)
    ?? SPACE_ROUTE_02.segments[SPACE_ROUTE_02.segments.length - 1];
}
