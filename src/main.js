import {VIEW,ROOM} from './config.js';
import {Input,CONTROL_DEFS} from './input.js';
import {World} from './world.js';
import {Player} from './player.js';
import {AudioFeedback} from './audio.js';
import {Combat} from './combat.js';
import {Renderer} from './renderer.js';
import {saveGame,loadGame,clearSave,savedDifficulty,hasSavedGame} from './save.js';
import {snapCamera,easeCamera,createCameraState,easeCameraZoom,clampCamera,worldToScreen} from './camera.js';
import {awardPuzzle,applyProgressionPickup,revealAndPersistSecrets} from './progression.js';
import {advanceDoorFade,DOOR_FADE_DURATION} from './door-transition.js';
import {getFastTravelDestinations,travelToComputaflor,setComputaflorReturn} from './computaflor.js';
import {createPauseMenuState,currentPausePage,pushPausePage,backPausePage,PAUSE_MENU_ITEMS,PAUSE_PAGES,EXPLOSIVE_GUIDANCE,getPuzzleHintGate,getVisiblePuzzleHint,revealNextPuzzleHint,formatSecretEntry,getPauseExpeditionInfo} from './pause-menu.js';

const canvas=document.querySelector('#game');
const input=new Input();
const audio=new AudioFeedback();
window.addEventListener('pointerdown',()=>audio.unlock(),{once:true,capture:true});
window.addEventListener('keydown',()=>audio.unlock(),{once:true,capture:true});
const renderer=new Renderer(canvas);
const startScreen=document.querySelector('#start-screen');
const phaseHubScreen=document.querySelector('#phase-hub-screen');
const DEV_UNLOCK_SPACE_PHASE=true;
const victoryScreen=document.querySelector('#victory-screen');
const gameOverScreen=document.querySelector('#gameover-screen');
const controlsDialog=document.querySelector('#controls-dialog');
const pauseScreen=document.querySelector('#pause-screen');
const pauseTitle=document.querySelector('#pause-title');
const pauseDescription=document.querySelector('#pause-description');
const pauseContent=document.querySelector('#pause-content');
const pauseNavigation=document.querySelector('#pause-navigation');
let pauseMenuState=createPauseMenuState(),pauseMenuDirty=true,biomeBrowseIndex=0,showMinimap=true,checkpointMenuOpen=false;
try{showMinimap=JSON.parse(localStorage.getItem('brumaflor-minimap-visible-v1')??'true')!==false;}catch{showMinimap=true;}
const SETTINGS_KEY='brumaflor-presentation-settings-v1';
const presentationSettings=(()=>{try{return JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}')||{};}catch{return {};}})();
let reducedFlashes=!!presentationSettings.reducedFlashes;
let sfxVolume=Number.isFinite(presentationSettings.sfxVolume)?Math.max(0,Math.min(1,presentationSettings.sfxVolume)):.75;
audio.setSfxVolume(sfxVolume);
function savePresentationSettings(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify({reducedFlashes,sfxVolume,musicVolume:Number.isFinite(presentationSettings.musicVolume)?presentationSettings.musicVolume:.75}));}catch{}}
const controlsGrid=document.querySelector('#controls-grid');
const difficultySelect=document.querySelector('#difficulty');
let world=new World(savedDifficulty()),player=new Player(),combat=new Combat(world);combat.audio=audio;
let shots=[],state='title',map=false,last=0,time=0,notice='',noticeT=0,camX=0,camY=0,cameraState=createCameraState({x:0,y:0,zoom:1}),doorFade=null,shipBoarding=null,hasSave=loadGame(player,world);
if(new URLSearchParams(window.location.search).get('hub')==='1')state='phasehub';
player.difficulty=world.difficulty;difficultySelect.value=world.difficulty;
// The old startup path eased from world Y=0 to the floor-level camera target over several frames.
// That made the first seconds look like a falling/scrolling screen. Snap once for every spawn context.
function syncCameraToPlayer(){const target=snapCamera(player);camX=target.x;camY=target.y;cameraState={...cameraState,x:camX,y:camY};}
syncCameraToPlayer();
updateSpaceRouteMenuStatus();
window.addEventListener('pageshow', updateSpaceRouteMenuStatus);
window.__brumaBooted=true;

function say(s,t=2.8){notice=s;noticeT=t;}
function updateSpaceRouteMenuStatus(){const routeStatus=document.querySelector('#space-route-status');if(!routeStatus)return;let localRoute={};try{localRoute=JSON.parse(localStorage.getItem('brumaflor-space-route-02-progress-v1')||'{}')||{};}catch{}const route=player.spaceRouteProgress?.['space-route-02-earth-to-blood-cold']||localRoute;if(route.completed)routeStatus.textContent=`ROTA 02 CONCLUÍDA · ${Math.max(0,route.bestScore||0).toLocaleString('pt-BR')} PTS · ${route.attempts||0} TENTATIVA(S)`;else routeStatus.textContent='ROTA ESPACIAL DISPONÍVEL · TERRA → SANGUE FRIO';}
function syncMenus(){input.setPauseMenuOpen(state==='pause'||checkpointMenuOpen);document.body.classList.toggle('game-paused',state==='pause');startScreen.hidden=state!=='title';if(phaseHubScreen)phaseHubScreen.hidden=state!=='phasehub';victoryScreen.hidden=state!=='victory';if(gameOverScreen)gameOverScreen.hidden=state!=='gameover';if(pauseScreen)pauseScreen.hidden=state!=='pause';const cont=document.querySelector('#continue-game');if(cont)cont.hidden=!hasSave;const phaseContinue=document.querySelector('#phase-main-continue');if(phaseContinue)phaseContinue.hidden=!hasSave;if(state==='pause'&&pauseMenuDirty)renderPauseMenu();}
function beginNewGame(difficulty=difficultySelect.value){
  const level=['easy','normal','hard'].includes(difficulty)?difficulty:'normal';
  closeComputaflorMenu();clearSave();hasSave=false;doorFade=null;shipBoarding=null;world=new World(level);world.randomizeCircuitTargets();player=new Player();player.difficulty=level;combat=new Combat(world);combat.audio=audio;shots=[];map=false;camX=camY=0;cameraState=createCameraState({x:0,y:0,zoom:1});syncCameraToPlayer();time=0;notice='';noticeT=0;state='play';saveGame(player,world);hasSave=true;updateSpaceRouteMenuStatus();syncMenus();say(level==='easy'?'EXPEDIÇÃO EXPLORADOR INICIADA':level==='hard'?'MODO SOBREVIVENTE INICIADO':'EXPEDIÇÃO INICIADA',3);
}
function continueGame(){
  if(!hasSave){beginNewGame(difficultySelect.value);return;}
  closeComputaflorMenu();state=world.completed?'victory':'play';map=false;doorFade=null;syncCameraToPlayer();syncMenus();say('PROGRESSO RECUPERADO',2.5);
}
function returnToMenu(){state='title';syncMenus();}
function showVictory(){state='victory';hasSave=true;saveGame(player,world);syncMenus();}

function formatKey(code){const labels={Space:'ESPAÇO',Escape:'ESC',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Enter:'ENTER',ShiftLeft:'SHIFT',ShiftRight:'SHIFT'};if(labels[code])return labels[code];if(code?.startsWith('Numpad'))return 'NUM '+code.slice(6);if(code?.startsWith('Key'))return code.slice(3);if(code?.startsWith('Digit'))return code.slice(5);return code||'—';}
function buildControlsMenu(){
  controlsGrid.replaceChildren();
  const groups=[
    ['MOVIMENTO E MIRA',['left','right','aimUp','aimDown','aimLeft','aimRight','jump']],
    ['COMBATE',['fire','dash','grenade','emp','weapon1','weapon2','weapon3','weapon4','weapon5','weapon6','switch']],
    ['EXPLORAÇÃO E INTERFACE',['interact','map','minimap','pause']]
  ];
  for(const [heading,actions] of groups){
    const title=document.createElement('h3');title.className='control-group-title';title.textContent=heading;controlsGrid.append(title);
    for(const [action,label] of CONTROL_DEFS.filter(([id])=>actions.includes(id))){
      const row=document.createElement('div');row.className='control-row';
      const name=document.createElement('span');name.textContent=label;
      const change=document.createElement('button');change.type='button';change.textContent=formatKey(input.bindings[action]);change.title=`Teclado: ${label}`;change.setAttribute('aria-label',`Alterar tecla de ${label}`);
      const cancelCapture=document.createElement('button');cancelCapture.type='button';cancelCapture.textContent='CANCELAR';cancelCapture.hidden=true;cancelCapture.setAttribute('aria-label',`Cancelar captura de ${label}`);cancelCapture.addEventListener('click',()=>input.cancelCapture());
      change.addEventListener('click',()=>{
        change.textContent='PRESSIONE…';cancelCapture.hidden=false;
        input.captureNextKey(code=>{
          cancelCapture.hidden=true;if(!code){change.textContent=formatKey(input.bindings[action]);return;}
          const result=input.setBinding(action,code);
          if(!result.ok){change.textContent=formatKey(input.bindings[action]);say(result.reason,2.8);return;}
          change.textContent=formatKey(code);
        });
      });
      const mouseChange=document.createElement('button');mouseChange.type='button';mouseChange.dataset.mouseCapture='';mouseChange.textContent=input.formatMouseBinding(action);mouseChange.title=`Mouse: ${label}`;mouseChange.setAttribute('aria-label',`Alterar botão do mouse de ${label}`);
      mouseChange.addEventListener('click',()=>{
        mouseChange.textContent='CLIQUE…';cancelCapture.hidden=false;
        input.captureNextMouse(button=>{
          cancelCapture.hidden=true;if(button===null){mouseChange.textContent=input.formatMouseBinding(action);return;}
          const result=input.setMouseBinding(action,button);
          if(!result.ok){mouseChange.textContent=input.formatMouseBinding(action);say(result.reason,2.8);return;}
          mouseChange.textContent=input.formatMouseBinding(action);
        });
      });
      row.append(name,change,mouseChange,cancelCapture);controlsGrid.append(row);
    }
  }
}
buildControlsMenu();

function makePauseButton(label,onClick,primary=false){
  const button=document.createElement('button');button.type='button';button.textContent=label;if(primary)button.className='primary';button.addEventListener('click',onClick);return button;
}
function addPauseParagraph(text,className='pause-note'){
  const p=document.createElement('p');p.className=className;p.textContent=text;pauseContent.append(p);return p;
}
function addPauseList(items){
  const list=document.createElement('ul');list.className='pause-list';
  for(const item of items){const li=document.createElement('li');li.textContent=item;list.append(li);}pauseContent.append(list);
}
function resumeFromPause(){state='play';map=false;pauseMenuState=createPauseMenuState();pauseMenuDirty=true;syncMenus();}
function revealPauseHint(puzzleId,roomId=player.room){
  const result=revealNextPuzzleHint(world,roomId,puzzleId);
  if(result.ok){saveGame(player,world);hasSave=true;}
  pauseMenuDirty=true;renderPauseMenu();
}
function renderPauseMenu(){
  if(!pauseScreen||state!=='pause')return;
  const page=currentPausePage(pauseMenuState),meta=PAUSE_PAGES[page]||PAUSE_PAGES.root;
  pauseTitle.textContent=meta.title;pauseDescription.textContent=meta.description;
  pauseNavigation.replaceChildren();pauseContent.replaceChildren();
  pauseScreen.dataset.page=page;map=page==='map';
  if(page==='root'){
    for(const item of PAUSE_MENU_ITEMS){
      pauseNavigation.append(makePauseButton(item.label,()=>{
        if(item.id==='resume'){resumeFromPause();return;}
        pushPausePage(pauseMenuState,item.page);pauseMenuDirty=true;renderPauseMenu();
      },item.id==='resume'));
    }
  }else{
    pauseNavigation.append(makePauseButton('← VOLTAR',()=>{
      const result=backPausePage(pauseMenuState);if(result==='resume'){resumeFromPause();return;}
      pauseMenuDirty=true;renderPauseMenu();
    }));
  }
  const room=world.room(player.room);
  if(page==='map'){
    addPauseParagraph('O mapa da expedição permanece visível atrás deste painel. A posição luminosa indica a sala atual. Símbolos e conexões são explicados na legenda do mapa.');
    addPauseParagraph('Salas ainda desconhecidas e segredos não descobertos continuam ocultos.');
  }else if(page==='inventory'){
    const names=['Rifle de pulso','Dispersor','Foguete','Lançador de espinhos','Arco de fase','Míssil teleguiado'];
    const ids=['rifle','spread','rocket','thorn','arc','seeker'],glyphs=['⌁','✣','◉','✦','ϟ','➤'];
    const arsenal=document.createElement('div');arsenal.className='weapon-grid';
    ids.forEach((id,i)=>{if(!player.unlockedWeapons[id])return;const card=document.createElement('div');card.className='weapon-card'+(player.weapon===i?' equipped':'');const key=document.createElement('b');key.textContent=glyphs[i];key.title=`Arma ${i+1}`;const title=document.createElement('strong');title.textContent=`${i+1} · ${names[i]}`;const ammo=document.createElement('span');ammo.textContent=`${Number.isFinite(player.ammo[id])?player.ammo[id]:'∞'} munições`;card.append(key,title,ammo);arsenal.append(card);});pauseContent.append(arsenal);
    const resources=[['EMP',`${player.empCharges??2}/4`],['GRANADAS',`${player.grenades??0}/5`],['ENERGIA',`${Math.round(player.energy)}%`],['INTEGRIDADE',`${player.hp}/${player.maxHp}`],['BLINDAGEM',`${player.armorHp||0}/6`],['VIDAS',String(player.lives)],['CONTINUES',String(player.continues)]];
    const stats=document.createElement('div');stats.className='resource-grid';for(const [label,value] of resources){const chip=document.createElement('div');chip.className='resource-chip';chip.innerHTML=`<small>${label}</small><b>${value}</b>`;stats.append(chip);}pauseContent.append(stats);
    const explosiveGrid=document.createElement('div');explosiveGrid.className='weapon-grid explosive-grid';for(const [glyph,title,value] of [['◉','BOMBA EMP',`${player.empCharges??2}/4 cargas`],['✹','GRANADA DE PULSO',`${player.grenades??0}/5 unidades`]]){const card=document.createElement('div');card.className='weapon-card';const icon=document.createElement('b');icon.textContent=glyph;const name=document.createElement('strong');name.textContent=title;const amount=document.createElement('span');amount.textContent=value;card.append(icon,name,amount);explosiveGrid.append(card);}pauseContent.append(explosiveGrid);
    for(const guidance of EXPLOSIVE_GUIDANCE){const art=document.createElement('article');art.className='pause-puzzle';const h=document.createElement('h3');h.textContent=guidance.title;const d=document.createElement('p');d.textContent=guidance.description;art.append(h,d);pauseContent.append(art);}
    const skills=Object.entries(player.abilities).filter(([,on])=>on).map(([id])=>({dash:'Dash',tripleJump:'Salto triplo',pulse:'Canhão de pulso'}[id]||id));if(skills.length)addPauseParagraph(`HABILIDADES: ${skills.join(' · ')}`);
  }else if(page==='biome'){
    const info=getPauseExpeditionInfo(world,player),progress=info.secretProgress;
    addPauseParagraph(`MISSÃO DA REGIÃO: ${info.description}`);
    addPauseParagraph(`PRÓXIMO OBJETIVO: ${info.objective}`,'pause-objective');
    const metrics=[[`SEGREDOS`,`${progress.resolved}/${progress.total}`],[`INIMIGOS`,String(info.remainingEnemies)],[`MECANISMOS`,`${info.solvedPuzzles}/${info.totalPuzzles}`]];const metricGrid=document.createElement('div');metricGrid.className='resource-grid';for(const [label,value] of metrics){if(value==='0'&&label==='INIMIGOS')continue;const chip=document.createElement('div');chip.className='resource-chip';chip.innerHTML=`<small>${label}</small><b>${value}</b>`;metricGrid.append(chip);}pauseContent.append(metricGrid);
    const localBosses=info.bosses.filter(b=>b.room===info.room);if(localBosses.length){addPauseParagraph('GUARDIÃO DESTE BIOMA');addPauseList(localBosses.map(b=>`${b.name} · ${b.state}${b.state==='ATIVO'?` · HP ${b.hp}`:''}`));}
    const localInteractions=[...info.puzzles.map(p=>`${p.name} · ${p.solved?'RESOLVIDO':`${p.progress}/${p.total}`}`),...info.doors.map(d=>`PASSAGEM · ${d.destination} · ${d.state}`)];if(localInteractions.length){addPauseParagraph('MECANISMOS E PASSAGENS');addPauseList(localInteractions);}
    if(progress.complete)addPauseParagraph('SELO DE CONCLUSÃO TOTAL CONQUISTADO. Todos os segredos cadastrados desta região foram resolvidos.','pause-success');
  }else if(page==='secrets'){
    const browseRooms=world.rooms.filter(r=>r.isBiome&&(r.visited||r.discovered));if(!browseRooms.length)browseRooms.push(room);biomeBrowseIndex=Math.max(0,Math.min(biomeBrowseIndex,browseRooms.length-1));const selected=browseRooms[biomeBrowseIndex];const nav=document.createElement('div');nav.className='biome-pager';nav.append(makePauseButton('← ANTERIOR',()=>{biomeBrowseIndex=(biomeBrowseIndex-1+browseRooms.length)%browseRooms.length;pauseMenuDirty=true;renderPauseMenu();}),Object.assign(document.createElement('strong'),{textContent:selected?.name||'BIOMA'}),makePauseButton('PRÓXIMO →',()=>{biomeBrowseIndex=(biomeBrowseIndex+1)%browseRooms.length;pauseMenuDirty=true;renderPauseMenu();}));pauseContent.append(nav);
    const info=getPauseExpeditionInfo(world,player);
    const selectedSecrets=info.secrets.filter(secret=>secret.room===(selected?.name||''));
    if(!selectedSecrets.length)addPauseParagraph('Nenhum segredo foi revelado neste bioma. Os locais ainda ocultos não aparecem aqui.');
    else{const grid=document.createElement('div');grid.className='secret-grid';for(const secret of selectedSecrets){const card=document.createElement('article');card.className='secret-card';const icon=document.createElement('b');icon.textContent=secret.state.includes('PENDENTE')?'◈':'✦';const title=document.createElement('strong');title.textContent=secret.label;const status=document.createElement('span');status.textContent=secret.state;card.append(icon,title,status);grid.append(card);}pauseContent.append(grid);}
    const total=(world.secrets||[]).filter(secret=>secret.room===selected?.id).length,resolved=(world.secrets||[]).filter(secret=>secret.room===selected?.id&&secret.completed).length;if(total)addPauseParagraph(`Neste bioma: ${resolved}/${total} registros concluídos.`);
  }else if(page==='hints'){
    const browseRooms=world.rooms.filter(r=>r.isBiome&&(r.visited||r.discovered));if(!browseRooms.length)browseRooms.push(room);biomeBrowseIndex=Math.max(0,Math.min(biomeBrowseIndex,browseRooms.length-1));const selected=browseRooms[biomeBrowseIndex];const nav=document.createElement('div');nav.className='biome-pager';nav.append(makePauseButton('← ANTERIOR',()=>{biomeBrowseIndex=(biomeBrowseIndex-1+browseRooms.length)%browseRooms.length;pauseMenuDirty=true;renderPauseMenu();}),Object.assign(document.createElement('strong'),{textContent:selected?.name||'BIOMA'}),makePauseButton('PRÓXIMO →',()=>{biomeBrowseIndex=(biomeBrowseIndex+1)%browseRooms.length;pauseMenuDirty=true;renderPauseMenu();}));pauseContent.append(nav);
    const targetRoom=selected?.id||player.room,gate=getPuzzleHintGate(world,targetRoom),pending=world.puzzles.filter(p=>p.room===targetRoom);
    if(!gate.unlocked)addPauseParagraph(`PISTAS BLOQUEADAS. Derrote todos os inimigos desta região para desbloquear as dicas. Restantes: ${gate.remainingEnemies}. Nenhuma solução parcial será mostrada.`);
    else if(!pending.length)addPauseParagraph('Não há mecanismos pendentes nesta região.');
    for(const puzzle of pending){
      const article=document.createElement('article');article.className='pause-puzzle';
      const heading=document.createElement('h3');heading.textContent=puzzle.name;article.append(heading);
      const status=getVisiblePuzzleHint(world,targetRoom,puzzle.id);
      const meter=document.createElement('div');meter.className='puzzle-meter';const fill=document.createElement('span');fill.style.width=`${puzzle.solved?100:Math.max(0,Math.min(100,(puzzle.progress/(puzzle.devices?.length||4))*100))}%`;meter.append(fill);article.append(meter);const text=document.createElement('p');text.textContent=status.status==='locked'?'Pista bloqueada até derrotar todos os inimigos desta região.':status.status==='unrevealed'?'Primeira pista disponível. Revelar é opcional.':`PISTA ${status.level}/3 — ${status.text}`;article.append(text);
      if(gate.unlocked&&status.level<3){const reveal=makePauseButton(status.level===0?'REVELAR PRIMEIRA PISTA':'REVELAR PRÓXIMA PISTA',()=>revealPauseHint(puzzle.id,targetRoom));article.append(reveal);}
      pauseContent.append(article);
    }
  }else if(page==='totals'){
    const visited=world.rooms.filter(r=>r.isBiome&&r.visited).length,totalBiomes=world.rooms.filter(r=>r.isBiome).length,solved=(world.puzzles||[]).filter(q=>q.solved).length,secretDone=(world.secrets||[]).filter(q=>q.completed).length,secretTotal=(world.secrets||[]).length,bosses=(world.enemies||[]).filter(e=>e.boss),bossDone=bosses.filter(e=>!e.alive).length,weapons=Object.values(player.unlockedWeapons||{}).filter(Boolean).length;
    const totalsGrid=document.createElement('div');totalsGrid.className='resource-grid';for(const [label,value] of [['BIOMAS VISITADOS',`${visited}/${totalBiomes}`],['PUZZLES RESOLVIDOS',`${solved}/${world.puzzles.length}`],['SEGREDOS CONCLUÍDOS',`${secretDone}/${secretTotal}`],['CHEFES DERROTADOS',`${bossDone}/${bosses.length}`],['ARMAS DESBLOQUEADAS',`${weapons}/6`],['PONTUAÇÃO',String(player.score||0)],['RELÉS RESTAURADOS',String(player.relays||0)],['NÚCLEOS',String(player.cores||0)]]){const chip=document.createElement('div');chip.className='resource-chip';const small=document.createElement('small');small.textContent=label;const strong=document.createElement('b');strong.textContent=value;chip.append(small,strong);totalsGrid.append(chip);}pauseContent.append(totalsGrid);
    addPauseParagraph('Os totais consideram apenas registros efetivamente conquistados nesta jornada.');
  }else if(page==='controls'){
    addPauseParagraph(`A/D movimentam. W/S inclinam a mira; A ou D combinados com W/S formam diagonais. ${formatKey(input.bindings.aimDown)} + ${formatKey(input.bindings.fire)} desce através de uma plataforma quando você está apoiado nela. J ou clique esquerdo atiram. Todos os comandos podem ser remapeados.`);
    const actions=CONTROL_DEFS.map(([id,label])=>`${label}: ${formatKey(input.bindings[id])} · ${input.formatMouseBinding(id)}`);
    addPauseList(actions);
    const keyboard=document.createElement('div');keyboard.className='qwerty-board';const rows=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];const actionByKey=new Map(Object.entries(input.bindings).map(([action,key])=>[key,CONTROL_DEFS.find(([id])=>id===action)?.[1]||action]));for(const rowKeys of rows){const row=document.createElement('div');row.className='qwerty-row';for(const key of rowKeys){const cap=document.createElement('div');cap.className='qwerty-key'+(actionByKey.has('Key'+key)?' mapped':'');const k=document.createElement('b');k.textContent=key;const label=document.createElement('small');label.textContent=actionByKey.get('Key'+key)||'';cap.append(k,label);row.append(cap);}keyboard.append(row);}const keyLegend=document.createElement('p');keyLegend.className='control-help';keyLegend.textContent='Teclas destacadas indicam ações associadas. A legenda acima mostra também comandos numéricos, mouse e teclas remapeadas.';keyboard.append(keyLegend);pauseContent.append(keyboard);
    pauseContent.append(makePauseButton('CONFIGURAR TECLADO E MOUSE',()=>{buildControlsMenu();controlsDialog.showModal();},true));
  }else if(page==='settings'){
    const label=document.createElement('label');label.className='pause-setting';
    const check=document.createElement('input');check.type='checkbox';check.checked=reducedFlashes;
    check.addEventListener('change',()=>{reducedFlashes=check.checked;savePresentationSettings();});
    label.append(check,document.createTextNode(' Reduzir flashes e intensidade de efeitos luminosos'));pauseContent.append(label);
    const volumeLabel=document.createElement('label');volumeLabel.className='pause-setting';volumeLabel.textContent='Volume de efeitos sonoros';const volume=document.createElement('input');volume.type='range';volume.min='0';volume.max='1';volume.step='.05';volume.value=String(sfxVolume);volume.addEventListener('input',()=>{sfxVolume=Number(volume.value);audio.setSfxVolume(sfxVolume);savePresentationSettings();});volumeLabel.append(volume);pauseContent.append(volumeLabel);
    const musicLabel=document.createElement('label');musicLabel.className='pause-setting';musicLabel.textContent='Volume da música (trilha ainda não integrada)';const music=document.createElement('input');music.type='range';music.min='0';music.max='1';music.step='.05';music.value=String(Number.isFinite(presentationSettings.musicVolume)?presentationSettings.musicVolume:.75);music.disabled=true;musicLabel.append(music);pauseContent.append(musicLabel);
    addPauseParagraph('Os efeitos sonoros já respondem ao controle de volume. O campo de música fica reservado para quando a trilha for integrada.');
  }else if(page==='new-confirm'){
    addPauseParagraph('Esta ação apaga o save atual. O jogo não tenta fechar a aba do navegador.');
    pauseContent.append(makePauseButton('CONFIRMAR NOVA JORNADA',()=>beginNewGame(difficultySelect.value),true));
  }else if(page==='exit-confirm'){ 
    addPauseParagraph('Voltar ao título preserva o progresso salvo. Nova jornada apaga o save atual e reinicia a expedição.');
    pauseContent.append(makePauseButton('VOLTAR AO TÍTULO',()=>{saveGame(player,world);hasSave=true;state='title';map=false;pauseMenuState=createPauseMenuState();pauseMenuDirty=true;syncMenus();},true));
  }
  pauseMenuDirty=false;
  const first=pauseNavigation.querySelector('button')||pauseContent.querySelector('button');first?.focus();
}

document.querySelector('#start-new').addEventListener('click',()=>{state='phasehub';updateSpaceRouteMenuStatus();syncMenus();});
document.querySelector('#phase-main-start')?.addEventListener('click',()=>beginNewGame(difficultySelect.value));
document.querySelector('#phase-main-continue')?.addEventListener('click',continueGame);
document.querySelector('#phase-space-start')?.addEventListener('click',()=>{if(!DEV_UNLOCK_SPACE_PHASE&&!world.completed){say('CONCLUA A JORNADA PRINCIPAL PARA LIBERAR ESTA ROTA.',3);return;}window.location.href=`./space-route-02.html?difficulty=${encodeURIComponent(world.difficulty||'normal')}`;});
document.querySelector('#phase-hub-back')?.addEventListener('click',()=>{state='title';syncMenus();});
document.querySelector('#continue-game').addEventListener('click',continueGame);
document.querySelector('#open-controls').addEventListener('click',()=>{buildControlsMenu();controlsDialog.showModal();});
document.querySelector('#top-controls').addEventListener('click',()=>{buildControlsMenu();controlsDialog.showModal();});
document.querySelector('#close-controls').addEventListener('click',()=>controlsDialog.close());
document.querySelector('#save-controls').addEventListener('click',()=>controlsDialog.close());
document.querySelector('#reset-controls').addEventListener('click',()=>{input.resetBindings();buildControlsMenu();say('CONTROLES PADRÃO RESTAURADOS',2);});
document.querySelector('#victory-new').addEventListener('click',()=>beginNewGame(difficultySelect.value));
document.querySelector('#victory-continue').addEventListener('click',()=>{world.completed=false;state='play';victoryScreen.hidden=true;say('EXPLORAÇÃO LIVRE — A CIDADE AINDA GUARDA SEGREDOS',4);});
document.querySelector('#victory-menu').addEventListener('click',returnToMenu);
document.querySelector('#gameover-new').addEventListener('click',()=>beginNewGame(difficultySelect.value));
document.querySelector('#gameover-menu').addEventListener('click',returnToMenu);
document.querySelector('#map-toggle').addEventListener('click',()=>{if(state==='play')map=!map;});
document.querySelector('#computaflor-close').addEventListener('click',closeComputaflorMenu);
document.querySelector('#computaflor-screen').addEventListener('click',e=>{if(e.target.id==='computaflor-screen')closeComputaflorMenu();});

function pickupUpdate(){
  const revealedSecret=revealAndPersistSecrets(world,player,saveGame);
  if(revealedSecret)hasSave=true;
  for(const it of world.pickups){
    if(it.room!==player.room||it.taken||it.hidden)continue;
    const a={x:it.x-18,y:it.y-18,w:36,h:36};
    if(player.x<a.x+a.w&&player.x+player.w>a.x&&player.y<a.y+a.h&&player.y+player.h>a.y){
      const progressionReward=applyProgressionPickup(player,it);
      if((it.type==='empCharge'||it.type==='grenade')&&!progressionReward.applied)continue;
      it.taken=true;
      if(it.type==='ability'){player.abilities[it.ability]=true;say('TECNOLOGIA ADQUIRIDA: '+it.label,4);}
      if(progressionReward.applied&&progressionReward.kind==='weapon')say((progressionReward.story?progressionReward.story+' · ':'')+'ARMA ADQUIRIDA: '+progressionReward.label,5);
      if(progressionReward.applied&&progressionReward.kind==='armor')say((progressionReward.story?progressionReward.story+' · ':'')+'BLINDAGEM RESTAURADA · '+player.armorHp+'/6 QUADRADOS AZUIS',5);
      if(it.type==='core'){player.cores++;player.score+=250;say('NÚCLEO DE ENERGIA RECUPERADO',3);}
      if(it.type==='secret'){player.cores++;player.score+=500;player.energy=100;say('CÂMARA OCULTA DESCOBERTA · RECURSOS RECUPERADOS',3.5);}
      if(it.type==='health'){player.hp=Math.min(player.maxHp,player.hp+2);say('INTEGRIDADE RESTAURADA',2);}
      if(it.type==='log')say('REGISTRO: '+(it.text||'A rede esconde o Núcleo.'),7);
      if(it.type==='energy')player.energy=Math.min(100,player.energy+28);
      if(it.type==='ammo'){player.ammo.spread=Math.min(120,player.ammo.spread+12);player.ammo.rocket=Math.min(30,player.ammo.rocket+2);player.ammo.thorn=Math.min(60,player.ammo.thorn+6);player.ammo.arc=Math.min(48,player.ammo.arc+6);player.ammo.seeker=Math.min(24,player.ammo.seeker+3);player.score+=50;say('MUNIÇÃO RECUPERADA',1.5);}
      if(progressionReward.applied&&progressionReward.kind==='life')say('VIDA EXTRA RECUPERADA',2.5);
      if(progressionReward.applied&&progressionReward.kind==='emp')say('CARGA EMP RECUPERADA · '+progressionReward.count+'/4',2.8);
      if(progressionReward.applied&&progressionReward.kind==='grenade')say('GRANADAS DE PULSO · '+progressionReward.count+'/5',2.8);
      if(progressionReward.applied&&progressionReward.kind==='continue')say('CONTINUE RECUPERADO · '+progressionReward.count,3);
      combat.burst(it.x,it.y,'#7beaff',14);saveGame(player,world);hasSave=true;
    }
  }
  // One checkpoint exists in each biome. Activation is local to that biome; previously activated biomes remain valid.
  const cp=world.checkpoints.find(c=>c.room===player.room&&Math.abs(player.x-c.x)<48);
  if(cp&&!cp.active){cp.active=true;if(!player.returnCheckpointLocked)player.spawn={room:cp.room,x:cp.x,y:cp.y-player.h};say(player.returnCheckpointLocked?'COMPUTAFLOR SINCRONIZADA · RETORNO PREFERENCIAL PRESERVADO':'COMPUTAFLOR SINCRONIZADA · PONTO DE RETORNO REGISTRADO',3);saveGame(player,world);hasSave=true;}
}
function solvePuzzle(puzzle){
  const result=awardPuzzle(player,puzzle,{burst:(...args)=>combat.burst(...args)});
  if(!result.awarded)return;
  const abilityText=result.ability?({dash:' · DASH VETORIAL DESBLOQUEADO',tripleJump:' · SALTO TRIPLO DESBLOQUEADO',pulse:' · CANHÃO DE PULSO REATIVADO'}[result.ability]||''):'';
  const relayText=result.optional?'SEGREDO RESOLVIDO':'RELÉ RESTAURADO · RELÉS '+result.relays+'/3';
  world.lastStoryBeat={room:puzzle.room,text:result.storyBeat};
  say(relayText+' · '+puzzle.reward+abilityText,4.5);
  saveGame(player,world);hasSave=true;
}
function closeComputaflorMenu(){
 checkpointMenuOpen=false;const panel=document.querySelector('#computaflor-screen');if(panel)panel.hidden=true;input.setPauseMenuOpen(state==='pause');input.endFrame();}
function refreshComputaflorMenu(){
 const list=document.querySelector('#computaflor-destinations');if(!list)return;list.replaceChildren();
 const destinations=getFastTravelDestinations(world,player.room),current=player.room,returnRoom=player.spawn?.room;const bossActive=world.enemies.some(e=>e.boss&&e.room===player.room&&e.alive&&Math.hypot(e.x+e.w/2-(player.x+player.w/2),e.y+e.h/2-(player.y+player.h/2))<850);
 for(const cp of destinations){const room=world.room(cp.room),row=document.createElement('article');row.className='computaflor-destination';const info=document.createElement('div');info.className='computaflor-destination-info';const name=document.createElement('strong');name.textContent=room?.name||cp.room;const status=document.createElement('small');status.textContent=[cp.room===current?'LOCAL ATUAL':'BIOMA VISITADO',cp.room===returnRoom?'PONTO DE RETORNO':''].filter(Boolean).join(' · ');info.append(name,status);
  const actions=document.createElement('div');actions.className='computaflor-actions';const travel=document.createElement('button');travel.textContent=cp.room===current?'AQUI': 'VIAJAR';travel.disabled=cp.room===current||bossActive;travel.addEventListener('click',()=>{if(!travelToComputaflor(player,world,cp))return;shots=[];combat.enemyShots=[];closeComputaflorMenu();syncCameraToPlayer();saveGame(player,world);hasSave=true;say('TRANSFERÊNCIA CONCLUÍDA · '+(world.room(player.room)?.name||player.room),3);});
  const setReturn=document.createElement('button');setReturn.textContent=cp.room===returnRoom?'RETORNO ATUAL':'DEFINIR RETORNO';setReturn.disabled=cp.room===returnRoom;setReturn.addEventListener('click',()=>{if(!setComputaflorReturn(player,world,cp))return;saveGame(player,world);hasSave=true;refreshComputaflorMenu();say('PONTO DE RETORNO ATUALIZADO',2.5);});actions.append(travel,setReturn);row.append(info,actions);list.append(row);
 }
 const note=document.querySelector('#computaflor-note');if(note)note.textContent=bossActive?'TRANSPORTE BLOQUEADO DURANTE CONFRONTO COM CHEFE.':'Somente biomas visitados estão disponíveis. Viagem e ponto de retorno são operações independentes.';
}
function openComputaflorMenu(cp){
 checkpointMenuOpen=true;input.setPauseMenuOpen(true);const panel=document.querySelector('#computaflor-screen');if(!panel)return;const title=document.querySelector('#computaflor-title');if(title)title.textContent=world.room(cp.room)?.name||'COMPUTAFLOR';panel.hidden=false;refreshComputaflorMenu();document.querySelector('#computaflor-close')?.focus();
}
function transition(){
  if(!input.edge('interact'))return;
  const cx=player.x+player.w/2,cy=player.y+player.h/2;
  const ship=world.campaignShip;
  if(ship?.unlocked&&ship.room===player.room&&Math.hypot(cx-(ship.x+ship.w/2),cy-(ship.y+ship.h/2))<172){
    if(input.held('fire'))return;
    shipBoarding={elapsed:0,duration:1.15,startX:player.x,startY:player.y,targetX:ship.x+ship.w/2-player.w/2,targetY:ship.y+ship.h-player.h+4};
    player.vx=player.vy=0;player.state='doorEnter';
    say('EMBARCANDO · ROTA ESPACIAL 02',2);
    return;
  }
  const nearbyCheckpoint=world.checkpoints.find(cp=>cp.room===player.room&&Math.hypot(cx-cp.x,(player.y+player.h/2)-(cp.y-25))<122);
  if(nearbyCheckpoint){if(input.held('fire'))return;openComputaflorMenu(nearbyCheckpoint);return;}
  let nearest=null,nearestD=104;
  for(const puzzle of world.puzzles.filter(q=>q.room===player.room&&!q.solved))for(const device of puzzle.devices){const d=Math.hypot(cx-device.x,(player.y+player.h/2)-device.y);if(d<nearestD){nearest={puzzle,device};nearestD=d;}}
  if(nearest){const {puzzle,device}=nearest,result=world.interactPuzzle(puzzle.id,device.index);if(result.status==='solved')solvePuzzle(puzzle);else if(result.status==='wrong')say('ORDEM INCORRETA. A PISTA ESTÁ NO AMBIENTE.',2.2);else if(result.status==='progress')say('SEQUÊNCIA CORRETA · '+result.progress+'/'+puzzle.devices.length,1.5);else if(result.status==='incomplete')say('CIRCUITO INCOMPLETO · LEIA A PISTA E AJUSTE AS LINHAS.',2.5);else if(result.status==='mistimed')say('FORA DE SINCRONIA · AGUARDE O ARCO LUMINOSO.',1.8);else if(result.status==='toggled')say(device.label+': '+(result.active?'ATIVA':'DESATIVADA'),1.4);saveGame(player,world);hasSave=true;return;}
  const po=world.portals.filter(x=>x.room===player.room&&Math.hypot(cx-x.at,(player.y+player.h/2)-(x.y||760))<122).sort((a,b)=>Math.abs(cx-a.at)-Math.abs(cx-b.at))[0];
  if(!po){say('NENHUMA PASSAGEM AO ALCANCE',1.1);return;}if(!world.portalOpen(po,player)){say(po.gate==='finalAccess'?'PASSAGEM FINAL: SALTO TRIPLO + DASH NECESSÁRIOS':'FECHADURA SELADA — '+(po.gate||'REQUISITO DESCONHECIDO').toUpperCase(),2);return;}
  const dest=world.portals.find(q=>q.linkId===po.linkId&&q.room===po.to&&q.to===po.room);if(!dest){say('A PASSAGEM NÃO RESPONDE',2);return;}
  doorFade={portal:po,destination:dest,elapsed:0,switched:false,startX:player.x,startY:player.y,targetX:po.at-player.w/2,targetY:(po.floorY??820)-player.h};player.state='doorEnter';player.doorProgress=0;player.anim=0;
}
function update(dt){
  if(state!=='play'||controlsDialog.open||checkpointMenuOpen||input.orientationBlocked)return;
  if(shipBoarding){
    shipBoarding.elapsed+=dt;time+=dt;
    const t=Math.min(1,shipBoarding.elapsed/shipBoarding.duration),ease=t*t*(3-2*t);
    player.x=shipBoarding.startX+(shipBoarding.targetX-shipBoarding.startX)*ease;
    player.y=shipBoarding.startY+(shipBoarding.targetY-shipBoarding.startY)*ease;
    player.anim+=dt*10;player.state='doorEnter';
    if(t>=1){
      world.campaignShip.boarded=true;
      player.journeyTotals=player.journeyTotals||{score:player.score||0,kills:0,distance:0,seconds:0,phasesCompleted:1};
      player.journeyTotals.phasesCompleted=Math.max(1,player.journeyTotals.phasesCompleted||1);
      player.journeyTotals.score=Math.max(player.journeyTotals.score||0,player.score||0);
      saveGame(player,world);hasSave=true;
      window.location.href='./space-route-02.html?campaign=1';
    }
    input.endFrame();return;
  }
  if(doorFade){
    if(!doorFade.switched){
      const duration=DOOR_FADE_DURATION*.62,progress=Math.min(1,doorFade.elapsed/duration),ease=progress*progress*(3-2*progress);
      player.x=doorFade.startX+(doorFade.targetX-doorFade.startX)*ease;
      player.y=doorFade.startY+(doorFade.targetY-doorFade.startY)*ease;
      player.doorProgress=progress;player.face=doorFade.targetX>=doorFade.startX?1:-1;player.state='doorEnter';player.anim+=dt*10;
    }
    const result=advanceDoorFade(doorFade,dt,(po,dest)=>{
      player.room=po.to;shots=[];combat.enemyShots=[];
      player.x=dest.at<ROOM.w/2?dest.at+105:dest.at-105-player.w;
      player.y=(dest.floorY??820)-player.h;
      player.vx=player.vy=0;player.dash=0;player.state='idle';player.doorProgress=0;player.inv=Math.max(player.inv,.8);
      world.room(player.room).visited=true;world.room(player.room).discovered=true;world.room(player.room).mapHidden=false;world.completePortal?.(po);syncCameraToPlayer();say(world.room(player.room).name,2.5);
    });
    doorFade=result.fade;
    if(result.finished){saveGame(player,world);hasSave=true;}
    return;
  }
  time+=dt;world.update(dt);if(player.journeyTotals){player.journeyTotals.seconds=(player.journeyTotals.seconds||0)+dt;player.journeyTotals.distance=(player.journeyTotals.distance||0)+Math.abs(player.vx||0)*dt;player.journeyTotals.score=Math.max(player.journeyTotals.score||0,player.score||0);}if(noticeT>0)noticeT-=dt;
  map=input.consumeMapToggle(map);
  if(input.consumeMinimapToggle(false)!==false){showMinimap=!showMinimap;try{localStorage.setItem('brumaflor-minimap-visible-v1',JSON.stringify(showMinimap));}catch{}}
  if(map){input.endFrame();return;}
  const before=player.room,empBefore=player.empCharges,grenadesBefore=player.grenades;combat.reducedFlashes=reducedFlashes;player.update(dt,input,world,shots,combat,cameraState);
  if(player.empCharges!==empBefore||player.grenades!==grenadesBefore){saveGame(player,world);hasSave=true;}
  let discoveredDoor=false;for(const portal of world.portals.filter(q=>q.room===player.room)){if(Math.abs((player.x+player.w/2)-portal.at)<190)discoveredDoor=world.discoverPortal(portal)||discoveredDoor;}
  if(discoveredDoor)saveGame(player,world);
  const livingBefore=world.enemies.filter(e=>e.alive).length;combat.update(dt,player,shots);let bossDiscoveryChanged=false;for(const boss of world.enemies.filter(e=>e.boss&&e.room===player.room&&e.alive&&!e.discovered)){const d=Math.hypot((boss.x+boss.w/2)-(player.x+player.w/2),(boss.y+boss.h/2)-(player.y+player.h/2));if(d<760&&combat.lineOfSight(player.room,boss,player)){boss.discovered=true;bossDiscoveryChanged=true;}}if(bossDiscoveryChanged){saveGame(player,world);hasSave=true;}
  if(player.lastContinueUsed){player.lastContinueUsed=false;say('CONTINUE UTILIZADO · 5 VIDAS RESTAURADAS',3.5);saveGame(player,world);hasSave=true;}
  if(player.gameOver){state='gameover';clearSave();hasSave=false;shots=[];combat.enemyShots=[];syncMenus();input.endFrame();return;}
  if(world.enemies.filter(e=>e.alive).length<livingBefore){saveGame(player,world);hasSave=true;}
  if(player.justRespawned){syncCameraToPlayer();player.justRespawned=false;say('INTEGRIDADE RESTAURADA · RETORNO À COMPUTAFLOR',3);saveGame(player,world);hasSave=true;}
  pickupUpdate();transition();
  if(world.completed){showVictory();input.endFrame();return;}
  if(player.room!==before){input.endFrame();return;}
  const camera=easeCamera({x:camX,y:camY},player,dt);camX=camera.x;camY=camera.y;cameraState=clampCamera({...easeCameraZoom(cameraState,dt),x:camX,y:camY},ROOM,VIEW);camX=cameraState.x;camY=cameraState.y;
  if(Math.random()<.01){saveGame(player,world);hasSave=true;}input.endFrame();
}
function drawCampaignShip(){
  const ship=world.campaignShip;
  if(!ship?.unlocked||ship.room!==player.room)return;
  const p=worldToScreen({x:ship.x,y:ship.y},cameraState,VIEW),g=renderer.g;
  const near=Math.hypot((player.x+player.w/2)-(ship.x+ship.w/2),(player.y+player.h/2)-(ship.y+ship.h/2))<190;
  g.save();g.translate(p.x,p.y);g.globalAlpha=.96;
  const halo=g.createRadialGradient(ship.w/2,ship.h/2,8,ship.w/2,ship.h/2,116);
  halo.addColorStop(0,'#73e9e655');halo.addColorStop(1,'#73e9e600');g.fillStyle=halo;g.fillRect(-24,-54,ship.w+48,ship.h+108);
  g.fillStyle='#233d50';g.strokeStyle='#a9eee9';g.lineWidth=2;
  g.beginPath();g.moveTo(0,ship.h*.72);g.lineTo(28,ship.h*.23);g.lineTo(67,ship.h*.08);g.lineTo(108,ship.h*.23);g.lineTo(ship.w,ship.h*.72);g.lineTo(ship.w-24,ship.h*.9);g.lineTo(24,ship.h*.9);g.closePath();g.fill();g.stroke();
  g.fillStyle='#9fece5';g.beginPath();g.moveTo(59,11);g.lineTo(91,25);g.lineTo(104,43);g.lineTo(46,43);g.closePath();g.fill();
  g.fillStyle='#8df5ee';g.fillRect(10,ship.h*.73,22,5);g.fillRect(ship.w-32,ship.h*.73,22,5);
  g.restore();
  if(near){
    g.save();g.fillStyle='#06121ee8';g.strokeStyle='#79e6df';g.lineWidth=1;g.fillRect(Math.max(12,p.x-30),Math.max(14,p.y-48),210,30);g.strokeRect(Math.max(12,p.x-30),Math.max(14,p.y-48),210,30);
    g.fillStyle='#e6fffb';g.font='700 12px system-ui';g.textAlign='center';g.fillText('['+formatKey(input.bindings.interact)+'] EMBARCAR',Math.max(12,p.x-30)+105,Math.max(14,p.y-48)+19);g.restore();
  }
}
function render(){
  const room=world.room(player.room);renderer.draw(room,player,world,combat,shots,camX,camY,time,{map,showMinimap,fireHeld:input.held('fire'),bindings:input.bindings,interactKey:formatKey(input.bindings.interact),doorPortalId:doorFade?.portal?.id||null,reducedFlashes,camera:cameraState});
  drawCampaignShip();
  if(noticeT>0){
    const g=renderer.g,words=String(notice).split(/\s+/),lines=[];let line='';g.font='bold 10px system-ui';
    for(const word of words){const next=line?line+' '+word:word;if(g.measureText(next).width>670&&line){lines.push(line);line=word;}else line=next;}
    if(line)lines.push(line);const shown=lines.slice(0,2);renderer.rr(125,VIEW.h-72,710,60,8,'#07111ded','#5d9eaf');g.fillStyle='#dffaff';g.font='bold 10px system-ui';g.textAlign='center';
    shown.forEach((text,i)=>g.fillText(text,480,VIEW.h-48+i*14));g.textAlign='left';
  }
  if(doorFade){const g=renderer.g;const progress=doorFade.elapsed/DOOR_FADE_DURATION;g.fillStyle='rgba(2,7,13,'+Math.max(0,Math.min(.84,Math.sin(progress*Math.PI)*.82))+')';g.fillRect(0,0,VIEW.w,VIEW.h);}
  if(shipBoarding){const g=renderer.g,t=Math.min(1,shipBoarding.elapsed/shipBoarding.duration);g.fillStyle='rgba(1,5,12,'+(t*.92)+')';g.fillRect(0,0,VIEW.w,VIEW.h);}
  syncMenus();
}
function frame(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;if(input.pause){if(checkpointMenuOpen){closeComputaflorMenu();}else if(state==='play'){state='pause';map=false;pauseMenuState=createPauseMenuState();pauseMenuDirty=true;syncMenus();pauseNavigation.querySelector('button')?.focus();}else if(state==='pause'){const result=backPausePage(pauseMenuState);if(result==='resume')resumeFromPause();else{pauseMenuDirty=true;renderPauseMenu();}}input.pause=false;}if(state==='play')update(dt);else if(state==='pause')input.endFrame();render();requestAnimationFrame(frame);}

globalThis.addEventListener('keydown',e=>{
  if(e.code==='Enter'&&state==='title'){state='phasehub';updateSpaceRouteMenuStatus();syncMenus();}
  else if(e.code==='Enter'&&state==='victory'){state='play';world.completed=false;syncMenus();}
});
requestAnimationFrame(frame);
