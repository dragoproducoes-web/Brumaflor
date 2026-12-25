export const EXPLOSIVE_GUIDANCE = Object.freeze([
  Object.freeze({id:'emp',title:'BOMBA EMP',description:'Duas cargas iniciais, máximo de quatro cargas. No instante da ativação, elimina os inimigos comuns presentes na tela. Causa 50% da vida máxima a cada chefe normal e 30% ao chefe final; uma descarga não pode derrotar o chefe final. Recurso raro de emergência, não atravessa salas nem atinge inimigos que chegam depois.'}),
  Object.freeze({id:'grenade',title:'GRANADA DE PULSO',description:'Recurso tático independente, máximo de cinco. Lançada na direção da mira em trajetória parabólica; detona após 1,25 s. Raio de 160 px, até 48 de dano no centro com queda pela distância e bloqueio por paredes sólidas. Não causa dano ao jogador.'})
]);

export const PAUSE_MENU_ITEMS = [
  { id: 'resume', label: 'Continuar', page: null },
  { id: 'map', label: 'Mapa', page: 'map' },
  { id: 'inventory', label: 'Inventário e armas', page: 'inventory' },
  { id: 'biome', label: 'Progresso do bioma', page: 'biome' },
  { id: 'secrets', label: 'Segredos e registros', page: 'secrets' },
  { id: 'hints', label: 'Dicas e puzzles', page: 'hints' },
  { id: 'controls', label: 'Controles', page: 'controls' },
  { id: 'totals', label: 'Totais da jornada', page: 'totals' },
  { id: 'settings', label: 'Configurações', page: 'settings' },
  { id: 'exit', label: 'Voltar ao título', page: 'exit-confirm' },
  { id: 'new', label: 'Nova jornada', page: 'new-confirm' }
];

export const PAUSE_PAGES = {
  root: { title: 'PAUSA', description: 'Expedição suspensa. Escolha uma seção.' },
  map: { title: 'MAPA', description: 'Salas, passagens conhecidas, bloqueios e posição atual.' },
  inventory: { title: 'INVENTÁRIO E ARMAS', description: 'Recursos, arsenal, munições e habilidades adquiridas.' },
  biome: { title: 'PROGRESSO DO BIOMA', description: 'O que já foi restaurado e o que ainda falta nesta região.' },
  secrets: { title: 'SEGREDOS E REGISTROS', description: 'Somente descobertas já reveladas são listadas.' },
  hints: { title: 'DICAS E PUZZLES', description: 'As pistas só ficam disponíveis após derrotar todos os inimigos do bioma atual.' },
  controls: { title: 'CONTROLES', description: 'Teclado e mouse são configuráveis separadamente.' },
  totals: { title: 'TOTAIS DA JORNADA', description: 'Panorama consolidado do que foi conquistado nesta expedição.' },
  settings: { title: 'CONFIGURAÇÕES', description: 'Ajustes de apresentação e acessibilidade.' },
  'exit-confirm': { title: 'VOLTAR AO TÍTULO?', description: 'O progresso salvo será preservado. A expedição atual será interrompida.' },
  'new-confirm': { title: 'NOVA JORNADA?', description: 'O save atual será apagado e a expedição começará do início.' }
};

export function createPauseMenuState() { return { stack: ['root'] }; }
export function currentPausePage(state) { return state?.stack?.at(-1) || 'root'; }
export function pushPausePage(state, page) {
  if (!state || !PAUSE_PAGES[page] || currentPausePage(state) === page) return false;
  state.stack.push(page);
  return true;
}
export function backPausePage(state) {
  if (!state?.stack?.length) return 'resume';
  if (state.stack.length > 1) { state.stack.pop(); return 'back'; }
  return 'resume';
}

export function getPuzzleHintGate(world, roomId) {
  const living = (world?.enemies || []).filter(enemy => enemy.room === roomId && enemy.alive);
  return { unlocked: living.length === 0, remainingEnemies: living.length };
}

function exactSolution(puzzle) {
  if (puzzle.kind === 'circuit') {
    const states = puzzle.target || [];
    const lines = puzzle.devices.filter(device => !device.console).map(device =>
      `${device.label}: ${states[device.index] ? 'LIGADA' : 'DESLIGADA'}`
    );
    const validator = puzzle.devices.find(device => device.console)?.label || 'VALIDAR';
    return `${lines.join('; ')}. Depois, ${validator}.`;
  }
  if (puzzle.kind === 'sequence') {
    const order = (puzzle.sequence || []).map(index => puzzle.devices.find(device => device.index === index)?.label || `NÓ ${index + 1}`);
    return `Ordem exata: ${order.join(' → ')}.`;
  }
  if (puzzle.kind === 'timing') {
    const order = [...puzzle.devices].sort((a, b) => a.index - b.index).map(device => device.label);
    return `Ordem exata: ${order.join(' → ')}. Acione cada nó durante sua janela luminosa de ressonância.`;
  }
  return 'Aproxime-se dos dispositivos e siga a ordem indicada pelo próprio mecanismo.';
}

function hintText(puzzle, level) {
  if (level === 1) return puzzle.clue || 'Observe o padrão indicado no ambiente.';
  if (level === 2) {
    if (puzzle.kind === 'circuit') return 'Ajuste primeiro os três terminais de linha; o terminal VALIDAR só confirma o estado final. LIGADA e DESLIGADA são estados persistentes até serem alterados novamente.';
    if (puzzle.kind === 'timing') return 'Os receptores seguem a ordem dos índices, do primeiro ao quarto. Cada interação precisa ocorrer dentro da janela luminosa; fora dela, a sequência reinicia.';
    return 'Os nomes dos nós indicam sua identidade, mas não a ordem de acionamento. Compare o padrão citado na pista com os índices dos consoles; um erro reinicia a sequência.';
  }
  return exactSolution(puzzle);
}

export function getVisiblePuzzleHint(world, roomId, puzzleId) {
  const puzzle = (world?.puzzles || []).find(item => item.id === puzzleId && item.room === roomId);
  if (!puzzle) return { status: 'missing', level: 0, text: '' };
  if (puzzle.solved) return { status: 'solved', level: 3, text: 'Este mecanismo já foi resolvido.' };
  const gate = getPuzzleHintGate(world, roomId);
  if (!gate.unlocked) return { status: 'locked', level: 0, remainingEnemies: gate.remainingEnemies, text: '' };
  const level = Math.max(0, Math.min(3, Number.isInteger(puzzle.hintLevel) ? puzzle.hintLevel : 0));
  return level === 0
    ? { status: 'unrevealed', level: 0, remainingEnemies: 0, text: '' }
    : { status: 'revealed', level, remainingEnemies: 0, text: hintText(puzzle, level) };
}

export function revealNextPuzzleHint(world, roomId, puzzleId) {
  const visible = getVisiblePuzzleHint(world, roomId, puzzleId);
  if (visible.status === 'locked') return { ok: false, reason: 'locked', remainingEnemies: visible.remainingEnemies, level: 0, text: '' };
  if (visible.status === 'missing' || visible.status === 'solved') return { ok: false, reason: visible.status, level: visible.level, text: visible.text };
  const puzzle = world.puzzles.find(item => item.id === puzzleId && item.room === roomId);
  puzzle.hintLevel = Math.min(3, visible.level + 1);
  return { ok: true, reason: null, level: puzzle.hintLevel, text: hintText(puzzle, puzzle.hintLevel) };
}

export function formatSecretEntry(secret) {
  const label = secret?.label || secret?.reward?.label || secret?.reward?.type || 'Registro oculto';
  return `${label} — ${secret?.completed ? 'RESOLVIDO' : 'DESCOBERTO · PENDENTE'}`;
}

export function getPauseExpeditionInfo(world, player) {
  const room = world?.room?.(player?.room);
  const puzzles = (world?.puzzles || []).filter(item => item.room === player?.room).map(item => ({
    id: item.id,
    name: item.name,
    kind: item.kind,
    solved: !!item.solved,
    progress: Number.isFinite(item.progress) ? item.progress : 0,
    total: item.devices?.length || 0,
    interaction: item.solved ? 'RESOLVIDO' : 'INTERAÇÃO DISPONÍVEL'
  }));
  const doors = (world?.portals || []).filter(item => item.room === player?.room && item.discovered).map(item => ({
    id: item.id, destination: world.room(item.to)?.name || item.to,
    state: item.completed ? 'CONCLUÍDA' : world.portalOpen(item, player) ? 'ABERTA' : 'BLOQUEADA'
  }));
  const secrets = (world?.secrets || []).filter(item => item.discovered).map(item => ({
    id: item.id, room: world.room(item.room)?.name || item.room,
    label: item.reward?.label || item.reward?.type || item.label || 'Registro revelado',
    state: item.completed ? 'RESOLVIDO' : 'DESCOBERTO · PENDENTE'
  }));
  const bosses = (world?.enemies || []).filter(item => item.boss && item.discovered).map(item => ({
    id: item.id, room: world.room(item.room)?.name || item.room,
    name: item.bossName || 'Guardião', state: item.alive ? 'ATIVO' : 'DERROTADO',
    hp: item.alive ? `${Math.max(0, Math.ceil(item.hp))}/${item.maxHp}` : '0'
  }));
  const currentBoss = (world?.enemies || []).find(item => item.boss && item.room === player?.room && item.discovered);
  const secretProgress = world?.secretProgress?.(player?.room) || {total:0,discovered:0,resolved:0,remaining:0,complete:false};
  const remainingEnemies = (world?.enemies || []).filter(item => item.room === player?.room && item.alive).length;
  const solvedPuzzles = puzzles.filter(item => item.solved).length;
  const currentObjective = puzzles.find(item => !item.solved);
  return {
    room: room?.name || player?.room || 'Região desconhecida',
    description: room?.desc || 'Explore a região e procure os mecanismos sinalizados.',
    objective: currentObjective ? `Resolver ${currentObjective.name}` : 'Explorar a região e concluir os segredos restantes',
    puzzles, doors, secrets, bosses, currentBoss,
    secretProgress, remainingEnemies, solvedPuzzles, totalPuzzles: puzzles.length,
    bossSummary: bosses.length ? bosses.map(item => `${item.name} — ${item.room}: ${item.state}${item.state==='ATIVO'?` · HP ${item.hp}`:''}`) : ['Nenhum chefe foi descoberto até agora.'],
    interactionSummary: [
      ...puzzles.map(item => `${item.name}: ${item.interaction}${item.solved?'':` · ${item.progress}/${item.total}`}`),
      ...doors.map(item => `Passagem para ${item.destination}: ${item.state}`)
    ]
  };
}
