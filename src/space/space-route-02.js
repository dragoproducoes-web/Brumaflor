import { Input } from '../input.js';
import { createSpaceTouchState, beginLeftTouch, moveLeftTouch, endLeftTouch, beginRightTouch, moveRightTouch, endRightTouch, pressSpaceAuxAction, readSpaceTouchFrame, createSpaceKeyboardGestureState, registerSpaceFocusTap } from './spacecraft-touch-controls.js';
import { createSpaceRoute02, updateSpaceRoute02, getSpaceMissionResult, setSpaceRouteTestInfiniteHealth } from './space-route-02-engine.js';
import { renderSpaceRoute02, mapSpacePointerToPlayfield } from './space-route-02-renderer.js';
import { applySpaceRoute02Result, getSpaceRoute02Profile } from './space-route-02-progression.js';
import { AudioFeedback } from '../audio.js';
import { getSpaceRouteAudioCue } from './space-route-02-audio.js';
import { readSpaceRouteCheckpoint, applySpaceRouteCheckpoint, writeSpaceRouteCheckpoint, clearSpaceRouteCheckpoint, getSpaceRouteCheckpointLabel } from './space-route-02-checkpoints.js';
import { SPACE_ROUTE_02, WEAPON_PROFILES } from './space-route-02-data.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d', { alpha: false });
const input = new Input();
input.setContext('ship-topdown');
const keyboardGestureState = createSpaceKeyboardGestureState();
let pendingVectorShield = false;
let pendingWeaponSlot = 0;
const spaceTouchState = createSpaceTouchState();
const audio = new AudioFeedback();
const SETTINGS_KEY = 'brumaflor-presentation-settings-v1';
const presentationSettings = (() => { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {}; } catch { return {}; } })();
let sfxVolume = Number.isFinite(presentationSettings.sfxVolume) ? Math.max(0, Math.min(1, presentationSettings.sfxVolume)) : 0.75;
audio.setSfxVolume(sfxVolume);
const byId = id => document.getElementById(id);
const intro = byId('intro'), pauseOverlay = byId('pause-overlay'), endOverlay = byId('end-overlay');
const pauseButton = byId('pause-button');
const controlsPanel = byId('controls-panel'), controlsList = byId('controls-list');
const pauseNavigation = byId('space-pause-navigation'), pauseContent = byId('space-pause-content');
const sfxVolumeControl = byId('sfx-volume'), reducedFlashesControl = byId('reduced-flashes');
const testTools = byId('test-tools'), testInfiniteButton = byId('test-infinite-toggle');
const checkpointResumeButton = byId('checkpoint-resume-button'), endResumeButton = byId('end-resume');
const testDiagnostics = byId('test-diagnostics'), testInfiniteStart = byId('test-infinite-start');
let state = null, paused = false, started = false, previous = 0, raf = 0, endSaved = false, activePausePage = 'status';
const requestedDifficulty = new URLSearchParams(window.location.search).get('difficulty');
const routeDifficulty = ['easy','normal','hard'].includes(requestedDifficulty) ? requestedDifficulty : 'normal';
let reducedFlashes = !!presentationSettings.reducedFlashes;
let audioEventIndex = 0, lastAudioKills = 0, currentRunMode = 'campaign';

function fitCanvas() {
  const shell = document.querySelector('#shell');
  const ratio = 960 / 540;
  const width = shell.clientWidth, height = shell.clientHeight;
  if (width / height > ratio) { canvas.style.width = `${height * ratio}px`; canvas.style.height = `${height}px`; }
  else { canvas.style.width = `${width}px`; canvas.style.height = `${width / ratio}px`; }
}
window.addEventListener('resize', fitCanvas); fitCanvas();

// iOS Safari can still deliver gesture events despite viewport user-scalable=no.
// Block only multi-touch page gestures; the game's single-pointer controls remain active.
const preventPageZoom = event => { if (event.cancelable) event.preventDefault(); };
document.addEventListener('gesturestart', preventPageZoom, { passive: false });
document.addEventListener('gesturechange', preventPageZoom, { passive: false });
document.addEventListener('gestureend', preventPageZoom, { passive: false });
document.addEventListener('touchmove', event => { if (event.touches?.length > 1) preventPageZoom(event); }, { passive: false });
window.visualViewport?.addEventListener('resize', fitCanvas);

function drawIntroBackdrop() {
  const gradient = ctx.createLinearGradient(0, 0, 0, 540);
  gradient.addColorStop(0, '#030a18'); gradient.addColorStop(.58, '#0b1b2c'); gradient.addColorStop(1, '#02050c');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 960, 540);
  for (let i = 0; i < 120; i++) {
    const x = (Math.sin(i * 71.1) * .5 + .5) * 960; const y = (Math.sin(i * 13.7) * .5 + .5) * 540;
    ctx.globalAlpha = .25 + (i % 5) * .12; ctx.fillStyle = i % 7 === 0 ? '#a2f2ec' : '#c1d9ef'; ctx.fillRect(x, y, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1);
  }
  // Intro keeps a neutral starfield; the only Earth in the mission is the photographic panorama.
  ctx.globalAlpha = 1;
}

drawIntroBackdrop();
if (sfxVolumeControl) sfxVolumeControl.value = String(sfxVolume);
if (reducedFlashesControl) reducedFlashesControl.checked = reducedFlashes;
sfxVolumeControl?.addEventListener('input', () => { sfxVolume = Number(sfxVolumeControl.value); audio.setSfxVolume(sfxVolume); savePresentationSettings(); });
reducedFlashesControl?.addEventListener('change', () => { reducedFlashes = !!reducedFlashesControl.checked; savePresentationSettings(); });
window.addEventListener('pointerdown', () => audio.unlock(), { once: true, capture: true });
window.addEventListener('keydown', () => audio.unlock(), { once: true, capture: true });

function setPause(value) {
  if (!started || !state || state.status !== 'running') return;
  paused = !!value; pauseOverlay.hidden = !paused;
  if (pauseButton) pauseButton.hidden = paused;
  if (paused) { releaseSpaceTouchControls(); input.releaseAll(); renderSpacePausePage(activePausePage); }
}
function renderSpacePausePage(page = activePausePage) {
  if (!state || !pauseContent || !pauseNavigation) return;
  activePausePage = page;
  pauseNavigation.querySelectorAll('[data-space-page]').forEach(button => button.classList.toggle('active', button.dataset.spacePage === page));
  pauseContent.replaceChildren();
  const heading = document.createElement('h3');
  const paragraph = value => { const node = document.createElement('p'); node.textContent = value; pauseContent.append(node); };
  const list = items => { const ul = document.createElement('ul'); for (const item of items) { const li = document.createElement('li'); li.textContent = item; ul.append(li); } pauseContent.append(ul); };
  const action = (label, callback) => { const button = document.createElement('button'); button.type = 'button'; button.textContent = label; button.addEventListener('click', callback); pauseContent.append(button); };
  if (page === 'status') {
    heading.textContent = 'ESTADO DA NAVE'; pauseContent.append(heading);
    paragraph(`Casco ${state.player.health}/${state.player.maxHealth} · blindagem ${state.player.armor} · vidas ${state.player.lives} · bombas ${state.player.bombs}.`);
    paragraph(`Energia Vetorial ${Math.floor(state.player.vectorEnergy)}/100 · arma ativa ${WEAPON_PROFILES.find(item => item.id === state.player.weapon)?.label || 'CANHÃO VETORIAL'}.`);
    paragraph(`Pontuação ${state.score.toLocaleString('pt-BR')} · inimigos destruídos ${state.kills} · fragmentos de relé ${state.relayFragments}.`);
    const bar = document.createElement('div'); bar.className = 'space-progress'; const fill = document.createElement('span'); fill.style.width = `${Math.min(100, state.cameraY / state.routeLength * 100)}%`; bar.append(fill); pauseContent.append(bar);
    paragraph(`Travessia concluída: ${Math.floor(state.cameraY / state.routeLength * 100)}%.`);
    paragraph(state.lastCheckpointId ? `Último marco salvo: ${getSpaceRouteCheckpointLabel(state.lastCheckpointId)}.` : 'Nenhum checkpoint salvo nesta tentativa ainda.');
  } else if (page === 'route') {
    heading.textContent = 'MAPA DA TRAVESSIA'; pauseContent.append(heading);
    const current = SPACE_ROUTE_02.segments.find(segment => state.cameraY >= segment.start && state.cameraY < segment.end) || SPACE_ROUTE_02.segments.at(-1);
    paragraph(`Setor atual: ${current.label}. A nave percorre Terra → Fäng.`);
    list(SPACE_ROUTE_02.segments.map(segment => `${state.cameraY >= segment.end ? '✓' : segment.id === current.id ? '▶' : '○'} ${segment.label}`));
    const shortcutStatus = state.routeShortcut?.used ? 'Conduíte antigo utilizado · setor intermediário contornado.'
      : state.routeShortcut?.unlocked ? 'Conduíte antigo desbloqueado · aproximação do próximo marco.'
        : 'Conduíte antigo oculto · procure o núcleo colossal no cinturão profundo.';
    paragraph(shortcutStatus);
  } else if (page === 'arsenal') {
    heading.textContent = 'ARSENAL'; pauseContent.append(heading);
    list(WEAPON_PROFILES.map(weapon => {
      const unlocked = state.player.unlockedWeapons.includes(weapon.id);
      const ammo = weapon.ammo === Infinity ? '∞' : (state.player.ammo[weapon.id] || 0);
      const active = state.player.weapon === weapon.id ? ' · EQUIPADA' : '';
      return `${unlocked ? '●' : '○'} ${weapon.label} · munição ${ammo}${active}`;
    }));
    paragraph('Armas secundárias podem ser desbloqueadas nos caches e segredos durante a rota.');
  } else if (page === 'escorts') {
    heading.textContent = 'ESCOLTAS ELEMENTAIS'; pauseContent.append(heading);
    const units = state.escorts?.units || [];
    units.forEach((unit, index) => {
      const status = !unit ? 'Ainda não recuperada' : unit.destroyed || unit.integrity <= 0 ? 'Destruída' : `Ativa · integridade ${unit.integrity}/2`;
      paragraph(`Unidade ${index + 1}: ${status}.`);
    });
    paragraph('As duas escoltas orbitais acompanham a nave desde a partida. Cada uma absorve dois impactos e dispara automaticamente. Elementais excedentes convertem-se em energia vetorial.');
  } else if (page === 'controls') {
    heading.textContent = 'CONTROLES DA NAVE'; pauseContent.append(heading);
    const bindings = input.getContextBindings('ship-topdown');
    const names = { moveLeft:'Esquerda', moveRight:'Direita', moveUp:'Cima', moveDown:'Baixo', fire:'Disparo', focus:'Foco', boost:'Dash', special:'Escudo Vetorial', bomb:'Bomba / EMP', switchWeapon:'Trocar arma', pause:'Pausa' };
    list(Object.entries(names).map(([key,label]) => `${label}: ${bindings[key] || '—'}`));
    paragraph('TECLADO — K segurado mantém o foco; dois toques rápidos em K ativam o escudo. Teclas 1–5 selecionam armas conquistadas, na ordem de aquisição. L avança para a próxima arma.');
    paragraph('TOQUE — polegar esquerdo pilota e executa dash por dois flicks. Polegar direito: arraste para baixo para disparar, deslize para cima para foco, deslize para a esquerda para escudo e toque duas vezes para trocar arma.');
    paragraph('BOMBA / EMP e ESCUDO VETORIAL ficam nos dois comandos separados no canto inferior direito. O escudo dura 2 s, custa 50 unidades vetoriais e bloqueia projéteis e colisões hostis.');
    action('EDITAR MAPEAMENTO', openControls);
  } else if (page === 'settings') {
    heading.textContent = 'APRESENTAÇÃO E ÁUDIO'; pauseContent.append(heading);
    const volumeLabel = document.createElement('label'); volumeLabel.className = 'space-setting'; volumeLabel.textContent = 'Volume SFX';
    const volume = document.createElement('input'); volume.type = 'range'; volume.min = '0'; volume.max = '1'; volume.step = '.05'; volume.value = String(sfxVolume);
    volume.addEventListener('input', () => { sfxVolume = Number(volume.value); audio.setSfxVolume(sfxVolume); if (sfxVolumeControl) sfxVolumeControl.value = String(sfxVolume); savePresentationSettings(); }); volumeLabel.append(volume); pauseContent.append(volumeLabel);
    const flashLabel = document.createElement('label'); flashLabel.className = 'space-setting';
    const flash = document.createElement('input'); flash.type = 'checkbox'; flash.checked = reducedFlashes;
    flash.addEventListener('change', () => { reducedFlashes = flash.checked; if (reducedFlashesControl) reducedFlashesControl.checked = reducedFlashes; savePresentationSettings(); });
    flashLabel.append(flash, document.createTextNode('Reduzir flashes e pulsos intensos')); pauseContent.append(flashLabel);
    paragraph('A redução de flashes preserva sinais de perigo, projéteis e indicações de vulnerabilidade.');
  }
}

function refreshCheckpointButtons() {
  let record = null;
  try { record = readSpaceRouteCheckpoint(globalThis.localStorage); } catch {}
  const available = !!record;
  if (checkpointResumeButton) {
    checkpointResumeButton.hidden = !available;
    checkpointResumeButton.textContent = available ? `RETOMAR · ${getSpaceRouteCheckpointLabel(record.checkpointId).toUpperCase()}` : 'RETOMAR DO CHECKPOINT';
  }
  if (endResumeButton) {
    endResumeButton.hidden = !available;
    endResumeButton.textContent = available ? `RETOMAR · ${getSpaceRouteCheckpointLabel(record.checkpointId).toUpperCase()}` : 'RETOMAR CHECKPOINT';
  }
  return record;
}

function persistPendingSpaceCheckpoint() {
  if (!state?.pendingCheckpoint || state.testMode) return false;
  const marker = state.pendingCheckpoint;
  const saved = writeSpaceRouteCheckpoint(globalThis.localStorage, state, marker);
  state.pendingCheckpoint = null;
  if (!saved) return false;
  state.lastCheckpointId = marker.id;
  state.cameraEvents.push({ type: 'checkpoint-saved', checkpointId: marker.id, at: state.elapsed });
  refreshCheckpointButtons();
  return true;
}

function startMission(mode = 'campaign', resumeCheckpoint = false) {
  const testMode = mode === 'test';
  currentRunMode = testMode ? 'test' : 'campaign';
  audio.unlock(); audioEventIndex = 0; lastAudioKills = 0;
  let profile = null;
  if (!testMode) {
    try { profile = getSpaceRoute02Profile(globalThis.localStorage); }
    catch { /* continue with the default ship loadout if storage is unavailable */ }
  }
  const seed = testMode ? 8303 : (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  state = createSpaceRoute02({ seed, profile, difficulty: routeDifficulty, testMode, infiniteHealth: testMode && !!testInfiniteStart?.checked, resumeCheckpoint: !testMode && !!resumeCheckpoint });
  if (!testMode && resumeCheckpoint) {
    const record = refreshCheckpointButtons();
    if (!record || !applySpaceRouteCheckpoint(state, record)) resumeCheckpoint = false;
    else state.lastCheckpointId = record.checkpointId;
  } else if (!testMode && !resumeCheckpoint) {
    try { clearSpaceRouteCheckpoint(globalThis.localStorage); } catch {}
  }
  started = true; paused = false; endSaved = false; previous = 0;
  if (pauseButton) pauseButton.hidden = false;
  intro.hidden = true; pauseOverlay.hidden = true; endOverlay.hidden = true; controlsPanel.hidden = true;
  testTools.hidden = !testMode;
  testDiagnostics.hidden = !testMode;
  testDiagnostics.textContent = '';
  if (testMode && testInfiniteStart) testInfiniteStart.checked = !!state.player.infiniteHealth;
  updateTestTools();
  releaseSpaceTouchControls(); input.releaseAll();
}
function updateTestTools() {
  if (!testInfiniteButton) return;
  const enabled = !!(state?.testMode && state.player.infiniteHealth);
  testInfiniteButton.textContent = `VIDA INF: ${enabled ? 'ON' : 'OFF'} [I]`;
  testInfiniteButton.setAttribute('aria-pressed', String(enabled));
}
function toggleTestInfiniteHealth() {
  if (!state?.testMode || state.status !== 'running') return false;
  const enabled = !state.player.infiniteHealth;
  setSpaceRouteTestInfiniteHealth(state, enabled);
  if (testInfiniteStart) testInfiniteStart.checked = enabled;
  updateTestTools();
  return true;
}
function updateTestDiagnostics(frameIntervalMs, processingMs, renderMs) {
  if (!state?.testMode || state.status !== 'running' || !testDiagnostics || testDiagnostics.hidden) return;
  const metrics = state.testMetrics ||= {
    frames: 0, averageFrameMs: 0, maxFrameMs: 0,
    averageProcessingMs: 0, maxProcessingMs: 0,
    averageRenderMs: 0, maxRenderMs: 0,
  };
  metrics.frames += 1;
  metrics.frameMs = frameIntervalMs;
  metrics.fps = frameIntervalMs > 0 ? 1000 / frameIntervalMs : 0;
  metrics.averageFrameMs += (frameIntervalMs - metrics.averageFrameMs) / metrics.frames;
  metrics.maxFrameMs = Math.max(metrics.maxFrameMs, frameIntervalMs);
  metrics.averageProcessingMs += (processingMs - metrics.averageProcessingMs) / metrics.frames;
  metrics.maxProcessingMs = Math.max(metrics.maxProcessingMs, processingMs);
  metrics.averageRenderMs += (renderMs - metrics.averageRenderMs) / metrics.frames;
  metrics.maxRenderMs = Math.max(metrics.maxRenderMs, renderMs);
  const heapBytes = globalThis.performance?.memory?.usedJSHeapSize;
  metrics.heapMb = Number.isFinite(heapBytes) ? heapBytes / (1024 * 1024) : null;
  metrics.enemies = state.enemies.length;
  metrics.playerProjectiles = state.playerProjectiles.length;
  metrics.enemyProjectiles = state.enemyProjectiles.length;
  metrics.particles = state.particles.length;
  metrics.bossState = state.boss?.state || state.bossEncounterState;
  const heapLabel = metrics.heapMb == null ? 'N/D' : `${metrics.heapMb.toFixed(1)} MB`;
  testDiagnostics.textContent = `FPS ${Math.round(metrics.fps)} · INTERVALO ${frameIntervalMs.toFixed(1)} ms · EXEC. ${processingMs.toFixed(2)} ms (méd. ${metrics.averageProcessingMs.toFixed(2)} / pico ${metrics.maxProcessingMs.toFixed(2)}) · RENDER ${renderMs.toFixed(2)} ms (chefe méd. ${(metrics.bossRenderAverageMs || 0).toFixed(3)} / pico ${(metrics.bossRenderMaxMs || 0).toFixed(3)}) · HEAP ${heapLabel} · INIMIGOS ${metrics.enemies} · PROJÉTEIS ${metrics.playerProjectiles}/${metrics.enemyProjectiles} · PARTÍCULAS ${metrics.particles} · ${metrics.bossState}`;
}
function savePresentationSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...presentationSettings, reducedFlashes, sfxVolume })); } catch { /* presentation settings are best-effort */ }
}

function playMissionAudio(previousFireCooldown, wasFiring) {
  if (!state) return;
  const events = state.cameraEvents.slice(audioEventIndex);
  for (const event of events) {
    for (const cue of getSpaceRouteAudioCue(event)) audio.tone(cue.start, cue.end, cue.duration, cue.volume, cue.type);
  }
  audioEventIndex = state.cameraEvents.length;
  if (wasFiring && state.player.fireCooldown > previousFireCooldown + 0.001) {
    for (const cue of getSpaceRouteAudioCue({ type: 'player-fire', weapon: state.player.weapon })) audio.tone(cue.start, cue.end, cue.duration, cue.volume, cue.type);
  }
  if (state.kills > lastAudioKills) {
    for (const cue of getSpaceRouteAudioCue({ type: 'enemy-destroyed' })) audio.tone(cue.start, cue.end, cue.duration, cue.volume, cue.type);
    lastAudioKills = state.kills;
  }
}

function persistLocalResult() {
  if (endSaved || !state || !['victory', 'defeat'].includes(state.status)) return;
  if (state.testMode) {
    endSaved = true;
    testTools.hidden = true; testDiagnostics.hidden = true;
    byId('end-kicker').textContent = 'MODO DE TESTE · SESSÃO ENCERRADA';
    byId('end-title').textContent = state.boss?.defeated ? 'LARI FOI DERROTADA' : 'TESTE INTERROMPIDO';
    const metrics = state.testMetrics;
    const summary = metrics ? `FPS médio aproximado: ${Math.round(1000 / Math.max(1, metrics.averageFrameMs))}. Pico de quadro: ${metrics.maxFrameMs.toFixed(1)} ms.` : '';
    byId('end-copy').textContent = `${state.boss?.defeated ? 'A batalha final foi concluída.' : 'A sessão terminou antes da derrota de Lari.'} Nenhum progresso, inventário ou recompensa foi gravado. ${summary} Reinicie para repetir a última formação.`;
    endOverlay.hidden = false;
    if (pauseButton) pauseButton.hidden = true;
    return;
  }
  endSaved = true;
  const result = getSpaceMissionResult(state);
  if (result.status === 'victory') { try { clearSpaceRouteCheckpoint(globalThis.localStorage); } catch {} }
  let persistence = { campaignUpdated: false, rewardsApplied: false };
  try { persistence = applySpaceRoute02Result(globalThis.localStorage, result); }
  catch { /* mission remains playable even if browser storage is unavailable */ }
  byId('end-kicker').textContent = result.status === 'victory' ? 'ROTA CONCLUÍDA' : 'SINAL PERDIDO';
  byId('end-title').textContent = result.status === 'victory' ? 'FÄNG À VISTA' : 'A TRAVESSIA FOI INTERROMPIDA';
  const localOnlyMessage = persistence.reason === 'no-campaign-save'
    ? 'Recorde local salvo; inicie ou carregue uma campanha para integrar recompensas permanentes.'
    : 'O registro local foi preservado; o save da campanha não foi sobrescrito para evitar perda de progresso.';
  refreshCheckpointButtons();
  byId('end-copy').textContent = result.status === 'victory'
    ? `O Fragmento de Lari foi desfeito. Fragmentos de relé recuperados: ${result.relayFragments}. Segredos encontrados: ${result.secrets.length}. Pontuação: ${result.score}. A nave alcançou a aproximação de Fäng. ${persistence.rewardsApplied ? 'Recompensas da primeira conclusão integradas à campanha.' : persistence.campaignUpdated ? 'Progresso da rota atualizado; recompensas permanentes já haviam sido recebidas.' : localOnlyMessage}`
    : `A nave não completou a travessia. Pontuação: ${result.score}. Fragmentos de relé recuperados: ${result.relayFragments}. A tentativa foi registrada sem conceder recompensas de conclusão.`;
  endOverlay.hidden = false;
  if (pauseButton) pauseButton.hidden = true;
}

function releaseSpaceTouchControls() {
  const now = performance.now();
  if (spaceTouchState.leftPointerId !== null) endLeftTouch(spaceTouchState, spaceTouchState.leftPointerId, spaceTouchState.leftStart?.x || 0, spaceTouchState.leftStart?.y || 0, now, true);
  if (spaceTouchState.rightPointerId !== null) endRightTouch(spaceTouchState, spaceTouchState.rightPointerId, spaceTouchState.rightStart?.x || 0, spaceTouchState.rightStart?.y || 0, now, true);
  spaceTouchState.previousFlick = null;
  readSpaceTouchFrame(spaceTouchState);
}

function inputFrame() {
  const touch = readSpaceTouchFrame(spaceTouchState);
  if (touch.dash) input.dashDirection = touch.dashDirection;
  const doubleK = pendingVectorShield; pendingVectorShield = false;
  const weaponSlot = pendingWeaponSlot; pendingWeaponSlot = 0;
  return {
    moveLeft: input.held('moveLeft'), moveRight: input.held('moveRight'),
    moveUp: input.held('moveUp'), moveDown: input.held('moveDown'),
    moveX: touch.moveX !== null ? touch.moveX : (input.joystickActive ? input.touchAxes.x : null),
    moveY: touch.moveY !== null ? touch.moveY : (input.joystickActive ? input.touchAxes.y : null),
    focus: input.held('focus') || touch.focus,
    fire: input.held('fire') || touch.fire,
    boost: input.held('boost') || input.edge('dash') || touch.dash,
    boostDirection: input.dashDirection,
    specialPressed: input.edge('special') || doubleK || touch.specialPressed,
    weaponSlot,
    bombPressed: input.edge('bomb') || touch.bombPressed,
    switchWeapon: input.edge('switchWeapon') || touch.switchWeapon,
  };
}

function frame(now) {
  const processingStart = performance.now();
  raf = requestAnimationFrame(frame);
  const frameMs = previous ? Math.max(0, now - previous) : 1000 / 60;
  const dt = Math.min(.05, frameMs / 1000);
  previous = now;
  if (!started || !state) return;
  if (input.pause) {
    if (!controlsPanel.hidden) { controlsPanel.hidden = true; setPause(false); }
    else setPause(!paused);
  }
  if (!paused && !controlsPanel.hidden) input.releaseAll();
  const fireCooldownBefore = state.player.fireCooldown;
  const wasFiring = input.held('fire') || spaceTouchState.fire;
  if (!paused && controlsPanel.hidden && state.status === 'running') updateSpaceRoute02(state, inputFrame(), dt);
  if (!paused && controlsPanel.hidden) playMissionAudio(fireCooldownBefore, wasFiring);
  let renderMs = 0;
  persistPendingSpaceCheckpoint();
  if (state.status === 'running' || state.status === 'victory' || state.status === 'defeat') {
    const renderStart = performance.now();
    renderSpaceRoute02(ctx, state, { time: state.elapsed, reducedFlashes });
    renderMs = performance.now() - renderStart;
  }
  if (state.testMode) updateTestDiagnostics(frameMs, performance.now() - processingStart, renderMs);
  if (state.status === 'victory' || state.status === 'defeat') persistLocalResult();
  input.endFrame();
}

function openControls() {
  if (!started) return;
  setPause(true); controlsPanel.hidden = false; renderControls();
}
function renderControls() {
  controlsList.replaceChildren();
  const actions = [
    ['moveLeft','Mover à esquerda'],['moveRight','Mover à direita'],['moveUp','Mover para cima'],['moveDown','Mover para baixo'],
    ['fire','Disparar'],['focus','Foco preciso (K segurado)'],['boost','Dash curto (Shift ou duplo flick no polegar esquerdo)'],['special','Escudo Vetorial (K duplo / deslize à esquerda)'],['bomb','Bomba / EMP'],['switchWeapon','Trocar arma'],['pause','Pausar'],
  ];
  const bindings = input.getContextBindings('ship-topdown');
  for (const [action,label] of actions) {
    const row = document.createElement('label'); row.textContent = label;
    const button = document.createElement('button'); button.type = 'button'; button.textContent = (bindings[action] || '—').replace(/^Key/,'').replace(/^Arrow/,'↑').replace('ShiftLeft','SHIFT').replace('Escape','ESC');
    button.addEventListener('click', () => {
      button.textContent = 'PRESSIONE…';
      input.captureNextKey(code => {
        if (!code) { button.textContent = (input.getContextBindings('ship-topdown')[action] || '—').replace(/^Key/,'').replace('ShiftLeft','SHIFT'); return; }
        const result = input.setContextBinding('ship-topdown', action, code);
        button.textContent = result.ok ? code.replace(/^Key/,'').replace(/^Arrow/,'↑').replace('ShiftLeft','SHIFT') : 'CONFLITO';
      });
    });
    row.append(button); controlsList.append(row);
  }
}

byId('start-button').addEventListener('click', () => startMission('campaign'));
checkpointResumeButton?.addEventListener('click', () => startMission('campaign', true));
endResumeButton?.addEventListener('click', () => startMission('campaign', true));
byId('test-start-button').addEventListener('click', () => startMission('test'));
testInfiniteButton?.addEventListener('click', toggleTestInfiniteHealth);
pauseButton?.addEventListener('click', () => setPause(!paused));
byId('resume-button').addEventListener('click', () => setPause(false));
byId('restart-button').addEventListener('click', () => startMission(currentRunMode));
byId('end-restart').addEventListener('click', () => startMission(currentRunMode));
pauseNavigation?.addEventListener('click', event => { const button = event.target.closest('[data-space-page]'); if (button) renderSpacePausePage(button.dataset.spacePage); });
byId('controls-close').addEventListener('click', () => { controlsPanel.hidden = true; setPause(false); });
byId('end-overlay').addEventListener('pointerdown', event => { if (event.target === endOverlay) return; });
window.addEventListener('keydown', event => {
  if (event.code === 'Escape' && !controlsPanel.hidden) { controlsPanel.hidden = true; setPause(false); }
  if (event.code === 'KeyI' && state?.testMode && !event.repeat) { event.preventDefault(); toggleTestInfiniteHealth(); }
  if (event.repeat || !started || paused || !controlsPanel.hidden || !intro.hidden) return;
  if (event.code === 'KeyK' && registerSpaceFocusTap(keyboardGestureState, performance.now(), event.repeat)) pendingVectorShield = true;
  const weaponSlot = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(event.code);
  if (weaponSlot >= 0) pendingWeaponSlot = weaponSlot + 1;
});
window.addEventListener('pointerdown', event => {
  if (event.target !== canvas || event.pointerType !== 'mouse') return;
  const rect = canvas.getBoundingClientRect();
  const point = mapSpacePointerToPlayfield({ left: rect.left, top: rect.top, width: rect.width, height: rect.height }, event.clientX, event.clientY);
  if (!point) { event.preventDefault(); event.stopImmediatePropagation(); }
}, true);
canvas.addEventListener('pointerdown', event => {
  const rect = canvas.getBoundingClientRect();
  const point = mapSpacePointerToPlayfield({ left: rect.left, top: rect.top, width: rect.width, height: rect.height }, event.clientX, event.clientY);
  if (point) canvas.dataset.pointer = `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
});
window.addEventListener('blur', () => { if (started && state?.status === 'running') setPause(true); });
window.addEventListener('pagehide', () => { releaseSpaceTouchControls(); input.releaseAll(); cancelAnimationFrame(raf); });

function bindSpaceTouchControls() {
  const leftZone = byId('space-touch-left-zone');
  const rightZone = byId('space-touch-right-zone');
  const active = () => started && !paused && state?.status === 'running' && intro.hidden && controlsPanel.hidden;
  if (leftZone) {
    leftZone.addEventListener('pointerdown', event => {
      if (!active() || event.button !== 0) return;
      if (!beginLeftTouch(spaceTouchState, event.pointerId, event.clientX, event.clientY, performance.now())) return;
      event.preventDefault();
      try { leftZone.setPointerCapture(event.pointerId); } catch {}
    });
    leftZone.addEventListener('pointermove', event => {
      if (event.pointerId !== spaceTouchState.leftPointerId) return;
      event.preventDefault(); moveLeftTouch(spaceTouchState, event.pointerId, event.clientX, event.clientY);
    });
    const finishLeft = (event, cancelled = false) => {
      if (event.pointerId !== spaceTouchState.leftPointerId) return;
      event.preventDefault?.();
      endLeftTouch(spaceTouchState, event.pointerId, event.clientX, event.clientY, performance.now(), cancelled);
    };
    leftZone.addEventListener('pointerup', event => finishLeft(event));
    leftZone.addEventListener('pointercancel', event => finishLeft(event, true));
    leftZone.addEventListener('lostpointercapture', event => finishLeft(event, true));
  }
  if (rightZone) {
    rightZone.addEventListener('pointerdown', event => {
      if (!active() || event.button !== 0) return;
      if (!beginRightTouch(spaceTouchState, event.pointerId, event.clientX, event.clientY, performance.now())) return;
      event.preventDefault();
      try { rightZone.setPointerCapture(event.pointerId); } catch {}
    });
    rightZone.addEventListener('pointermove', event => {
      if (event.pointerId !== spaceTouchState.rightPointerId) return;
      event.preventDefault(); moveRightTouch(spaceTouchState, event.pointerId, event.clientX, event.clientY);
    });
    const finishRight = (event, cancelled = false) => {
      if (event.pointerId !== spaceTouchState.rightPointerId) return;
      event.preventDefault?.();
      endRightTouch(spaceTouchState, event.pointerId, event.clientX, event.clientY, performance.now(), cancelled);
    };
    rightZone.addEventListener('pointerup', event => finishRight(event));
    rightZone.addEventListener('pointercancel', event => finishRight(event, true));
    rightZone.addEventListener('lostpointercapture', event => finishRight(event, true));
  }
  document.querySelectorAll('[data-space-action]').forEach(button => {
    button.addEventListener('pointerdown', event => {
      event.preventDefault(); event.stopPropagation();
      if (!active()) return;
      pressSpaceAuxAction(spaceTouchState, button.dataset.spaceAction);
    });
    button.addEventListener('click', event => event.preventDefault());
  });
}
bindSpaceTouchControls();

refreshCheckpointButtons();
requestAnimationFrame(frame);
