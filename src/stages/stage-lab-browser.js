import { Renderer } from '../renderer.js';
import { CONTROL_PROFILES, CONTROL_PROFILE_VISIBLE_ACTIONS } from './control-profiles.js';
import { createBuiltinStageRegistry } from './register-builtin-modes.js';
import { createStageLab } from './stage-lab.js';

const canvas = document.querySelector('#qa-canvas');
const renderer = new Renderer(canvas);
const lab = createStageLab({ registry: createBuiltinStageRegistry() });
const select = document.querySelector('#stage-select');
const startButton = document.querySelector('#start');
const pauseButton = document.querySelector('#pause');
const stopButton = document.querySelector('#stop');
const stageStatus = document.querySelector('#stage-status');
const cameraStatus = document.querySelector('#camera-status');
const cameraEventSelect = document.querySelector('#camera-event');
const cameraTriggerButton = document.querySelector('#camera-trigger');
const cameraResetButton = document.querySelector('#camera-reset');
const archetypeStatus = document.querySelector('#archetype-status');
const modeDescription = document.querySelector('#mode-description');
const controls = document.querySelector('#controls');
const down = new Set();
const pressed = new Set();

for (const stage of lab.list()) {
  const option = document.createElement('option');
  option.value = stage.id;
  option.textContent = `${stage.name} · ${stage.mode}`;
  select.append(option);
}
select.value = 'qa-topdown-navigation';

const actionLabels = {
  moveLeft: 'Esquerda', moveRight: 'Direita', moveUp: 'Cima', moveDown: 'Baixo',
  aimLeft: 'Mira esquerda', aimRight: 'Mira direita', aimUp: 'Mira cima', aimDown: 'Mira baixo',
  thrust: 'Impulso jetpack', accelerate: 'Acelerar', brake: 'Frear / ré',
  steerLeft: 'Virar esquerda', steerRight: 'Virar direita', fire: 'Disparar',
  boost: 'Impulso', special: 'Especial', interact: 'Interagir', grab: 'Agarrar', shake: 'Sacudir', throw: 'Arremessar',
};

function setControlHelp(stage) {
  controls.replaceChildren();
  cameraEventSelect.replaceChildren();
  const events = stage?.camera?.zoomEvents ?? [];
  for (const event of events) {
    const option = document.createElement('option');
    option.value = event.id;
    option.textContent = `${event.id} · ${event.zoom.toFixed(2)}×`;
    cameraEventSelect.append(option);
  }
  cameraEventSelect.disabled = events.length === 0;
  cameraTriggerButton.disabled = events.length === 0;
  cameraResetButton.disabled = events.length === 0;
  const profile = CONTROL_PROFILES[stage.mode];
  const help = stage.mode === 'platformer'
    ? 'O adaptador clássico é um contrato de compatibilidade; a campanha real e seus controles continuam na página principal.'
    : 'Os comandos abaixo usam o perfil padrão da modalidade. Os perfis de remapeamento da engine continuam disponíveis para a futura conexão com o menu de controles.';
  modeDescription.textContent = help;
  if (!profile) return;
  const visibleActions = new Set(CONTROL_PROFILE_VISIBLE_ACTIONS[stage.mode] ?? []);
  for (const [action, key] of Object.entries(profile)) {
    if (!visibleActions.has(action) || !actionLabels[action]) continue;
    const item = document.createElement('span');
    item.append(document.createTextNode(`${actionLabels[action]} `));
    const badge = document.createElement('kbd');
    badge.textContent = key.replace(/^Key/, '').replace(/^Arrow/, '↑');
    item.append(badge);
    controls.append(item);
  }
}

function activeStage() { return lab.list().find(stage => stage.id === lab.activeStageId) ?? null; }

function inputFor(modeId) {
  const profile = CONTROL_PROFILES[modeId] ?? {};
  const actionForKey = new Map(Object.entries(profile).map(([action, code]) => [code, action]));
  return {
    held(action) { const code = profile[action]; return !!code && down.has(code); },
    edge(action) { const code = profile[action]; return !!code && pressed.has(code); },
    pointerAim: null,
    archetypeContext: {},
    isBoundActionDown(action) { const code = [...actionForKey].find(([, name]) => name === action)?.[0]; return !!code && down.has(code); },
  };
}

function showIdle() {
  const g = renderer.g;
  g.fillStyle = '#07131c'; g.fillRect(0, 0, 960, 540);
  g.fillStyle = '#8bdab8'; g.font = 'bold 22px system-ui'; g.fillText('BRUMAFLOR 8.0 · LABORATÓRIO MULTIMODAL', 40, 74);
  g.fillStyle = '#d4e4dc'; g.font = '15px system-ui';
  g.fillText('Selecione um cenário QA e pressione INICIAR ESTÁGIO.', 40, 112);
  g.fillText('Este laboratório não modifica a campanha original.', 40, 140);
  stageStatus.textContent = 'LAB IDLE · Nenhum estágio ativo';
  archetypeStatus.textContent = 'ARQUÉTIPO · —';
  cameraStatus.textContent = 'CÂMERA · —';
}

async function startSelected() {
  const wasPaused = lab.state === 'paused';
  if (wasPaused) lab.resume();
  await lab.start(select.value);
  down.clear(); pressed.clear();
  const stage = activeStage();
  setControlHelp(stage);
  pauseButton.disabled = false; pauseButton.textContent = 'Pausar'; stopButton.disabled = false;
  select.disabled = true; startButton.disabled = true;
}

startButton.addEventListener('click', () => startSelected().catch(showError));
pauseButton.addEventListener('click', () => {
  if (lab.state === 'active') { lab.pause(); pauseButton.textContent = 'Retomar'; }
  else if (lab.state === 'paused') { lab.resume(); pauseButton.textContent = 'Pausar'; }
});
cameraTriggerButton.addEventListener('click', () => {
  if (lab.triggerZoom(cameraEventSelect.value)) cameraStatus.textContent = `CÂMERA · evento ${cameraEventSelect.value}`;
});
cameraResetButton.addEventListener('click', () => {
  lab.returnCameraToBase();
  cameraStatus.textContent = 'CÂMERA · retorno ao zoom-base';
});
stopButton.addEventListener('click', async () => {
  await lab.stop(); down.clear(); pressed.clear();
  pauseButton.disabled = true; stopButton.disabled = true; startButton.disabled = false; select.disabled = false;
  showIdle();
  cameraEventSelect.disabled = true; cameraTriggerButton.disabled = true; cameraResetButton.disabled = true;
});
select.addEventListener('change', () => setControlHelp(lab.get(select.value)));

function showError(error) {
  stageStatus.textContent = `ERRO · ${error?.message ?? String(error)}`;
  console.error(error);
}

window.addEventListener('keydown', (event) => {
  if (['Escape', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  if (event.code === 'Escape') {
    if (lab.state === 'active') { lab.pause(); pauseButton.textContent = 'Retomar'; }
    else if (lab.state === 'paused') { lab.resume(); pauseButton.textContent = 'Pausar'; }
    return;
  }
  if (!down.has(event.code)) pressed.add(event.code);
  down.add(event.code);
});
window.addEventListener('keyup', event => down.delete(event.code));
window.addEventListener('blur', () => { down.clear(); pressed.clear(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { down.clear(); pressed.clear(); } });

let previousTime = 0;
function frame(now) {
  const dt = previousTime ? Math.min(0.05, Math.max(0, (now - previousTime) / 1000)) : 1 / 60;
  previousTime = now;
  try {
    if (lab.state === 'active' || lab.state === 'paused') {
      const stage = activeStage();
      if (lab.state === 'active') lab.update(dt, inputFor(stage.mode));
      lab.render(renderer);
      const archetype = lab.archetypeState;
      stageStatus.textContent = `${lab.state.toUpperCase()} · ${stage.name} · ${lab.activeModeId}`;
      archetypeStatus.textContent = `ARQUÉTIPO · ${archetype?.status?.toUpperCase() ?? '—'} · ${archetype?.elapsed?.toFixed?.(1) ?? '0.0'}s`;
      cameraStatus.textContent = `CÂMERA · ${lab.cameraState?.profile ?? '—'} · ${lab.cameraState?.zoom?.toFixed?.(2) ?? '1.00'}×`;
    } else if (!lab.activeStageId) showIdle();
  } catch (error) { showError(error); }
  pressed.clear();
  requestAnimationFrame(frame);
}

setControlHelp(lab.get(select.value));
showIdle();
requestAnimationFrame(frame);
