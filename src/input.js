import { CONTROL_PROFILES } from './stages/control-profiles.js';

const STORAGE_KEY='brumaflor-controls-v3';
const CONTEXT_STORAGE_KEY='brumaflor-controls-context-v1';
export const CONTROL_DEFS=[
  ['left','Mover para esquerda','KeyA'],['right','Mover para direita','KeyD'],
  ['aimUp','Mirar para cima','KeyW'],['aimDown','Mirar para baixo','KeyS'],
  ['aimLeft','Mirar para esquerda','ArrowLeft'],['aimRight','Mirar para direita','ArrowRight'],
  ['jump','Pular / saltos adicionais (duplo/triplo)','KeyK'],['fire','Atirar','KeyJ'],['dash','Dash (ou toque duplo em A/D)','ShiftLeft'],
  ['grenade','Lançar granada','KeyG'],['emp','Pulso eletromagnético','KeyB'],
  ['interact','Interagir','KeyI'],['map','Mapa global','KeyM'],['minimap','Mostrar/esconder minimapa','KeyH'],['switch','Trocar arma','KeyL'],
  ['weapon1','Rifle','Digit1'],['weapon2','Dispersor','Digit2'],['weapon3','Foguete','Digit3'],
  ['weapon4','Lançador de Espinhos','Digit4'],['weapon5','Arco de Fase','Digit5'],['weapon6','Míssil Teleguiado','Digit6'],
  ['grab','Agarrar objeto','KeyE'],['shake','Sacudir / manipular objeto','KeyQ'],['throw','Arremessar objeto','KeyF'],['release','Soltar objeto','KeyR'],['pause','Pausar','Escape']
];
const DEFAULTS=Object.fromEntries(CONTROL_DEFS.map(([id,,code])=>[id,code]));
const DEFAULT_MOUSE={fire:0};
const MOUSE_LABELS=['ESQUERDO','MEIO','DIREITO','LATERAL 1','LATERAL 2'];
function readContextSettings(){
  try{const saved=JSON.parse(globalThis.localStorage?.getItem(CONTEXT_STORAGE_KEY)||'{}');return saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};}catch{return {}; }
}
function readSettings(){
  try{
    let saved=JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY)||'null');
    if(!saved){const legacy=JSON.parse(globalThis.localStorage?.getItem('brumaflor-controls-v2')||'null');if(legacy&&typeof legacy==='object'){const old=legacy.keyboard||legacy;const legacyDefaults={jump:'Space',dash:'Numpad4',interact:'Numpad0',map:'Numpad5',switch:'Numpad6',weapon1:'Numpad1',weapon2:'Numpad2',weapon3:'Numpad3',weapon4:'Numpad7',weapon5:'Numpad8',weapon6:'Numpad9'};saved={keyboard:{...old},mouse:legacy.mouse||{}};for(const [key,value] of Object.entries(legacyDefaults))if(old[key]===value)delete saved.keyboard[key];}}
    if(saved&&typeof saved==='object'&&(saved.keyboard||saved.mouse)){const keyboard={...DEFAULTS,...(saved.keyboard||{})};for(const obsolete of ['aimUpLeft','aimUpRight','aimDownLeft','aimDownRight'])delete keyboard[obsolete];return {keyboard,mouse:{...DEFAULT_MOUSE,...(saved.mouse||{})}};}
    // Schema 1 stored keyboard codes as the root object; preserve those user choices.
    return {keyboard:{...DEFAULTS,...(saved||{})},mouse:{...DEFAULT_MOUSE}};
  }catch{return {keyboard:{...DEFAULTS},mouse:{...DEFAULT_MOUSE}};}
}
export class Input{
  constructor(){
    this.down=new Set();this.pressed=new Set();this.touch={};this.mouseFire=false;this.mouseDown=new Set();this.mouseButtonsActive=new Map();
    this.pointerAim=null;this.pointerActive=false;this.touchAimVector=null;this.mobileGesturePointerId=null;this.mobileGestureStart=null;this.mobileGestureAnchor=null;this.mobileFireActive=false;this.mobileTapCandidate=null;this.joystickInteractLatched=false;this.touchAxes={x:0,y:0};this.joystickActive=false;this.joystickPointerId=null;this.joystickGestureStart=null;this.joystickAimRecognized=false;this.map=false;this.minimap=false;this.pause=false;this.pauseMenuOpen=false;this.lastMoveTap={left:0,right:0,up:0,down:0};this.dashDirection=null;
    const stored=readSettings();this.bindings=stored.keyboard;this.mouseBindings=stored.mouse;this.context='platformer';this.contextOverrides=readContextSettings();this.orientationBlocked=!!globalThis.matchMedia?.('(orientation: portrait)')?.matches;const syncOrientation=()=>{this.orientationBlocked=!!globalThis.matchMedia?.('(orientation: portrait)')?.matches;if(this.orientationBlocked)this.releaseAll();};globalThis.addEventListener?.('orientationchange',syncOrientation);globalThis.addEventListener?.('resize',syncOrientation);globalThis.visualViewport?.addEventListener?.('resize',syncOrientation);
    this.captureHandler=null;this.mouseCaptureHandler=null;this.bindKeys();this.bindTouch();this.bindPointer();globalThis.document?.body?.classList?.toggle?.('mobile-platformer',true);const touchRoot=globalThis.document?.querySelector?.('#touch');if(touchRoot)touchRoot.dataset.context='platformer';
  }
  bindKeys(){
    globalThis.addEventListener?.('keydown',e=>{
      if(this.captureHandler){
        if(e.code==='Escape'){e.preventDefault?.();e.stopImmediatePropagation?.();const cb=this.captureHandler;this.captureHandler=null;cb(null);return;}
        if(e.code){e.preventDefault?.();e.stopImmediatePropagation?.();const cb=this.captureHandler;this.captureHandler=null;cb(e.code);}return;
      }
      if(this.mouseCaptureHandler&&e.code==='Escape'){e.preventDefault?.();e.stopImmediatePropagation?.();const cb=this.mouseCaptureHandler;this.mouseCaptureHandler=null;cb(null);return;}
      if(this.mouseCaptureHandler){e.preventDefault?.();e.stopImmediatePropagation?.();return;}
      if(globalThis.document?.querySelector?.('#controls-dialog')?.open)return;
      if(e.code==='Escape'){e.preventDefault?.();if(!e.repeat){this.pause=true;this.pressed.add('pause');}return;}
      const activeBindings=this.getContextBindings(this.context)||this.bindings;
      const action=Object.keys(activeBindings).find(k=>activeBindings[k]===e.code);
      const moveSide=action==='left'||action==='moveLeft'?'left':action==='right'||action==='moveRight'?'right':action==='moveUp'?'up':action==='moveDown'?'down':null;
      if(moveSide&&!e.repeat&&(activeBindings.boost||activeBindings.dash)){const now=Date.now();if(now-this.lastMoveTap[moveSide]<280){this.pressed.add('dash');this.dashDirection=moveSide;}this.lastMoveTap[moveSide]=now;}
      if(!action)return;
      // Pause and map toggles are navigation edges: OS key-repeat must not pop pages or close the map.
      if((action==='pause'||action==='map'||action==='minimap')&&e.repeat)return;
      if(action==='fire'||action.startsWith('aim'))this.pointerActive=false;
      e.preventDefault?.();
      if(!this.down.has(e.code))this.pressed.add(action);
      this.down.add(e.code);
      if(action==='map')this.map=true;
      if(action==='minimap')this.minimap=true;
      if(action==='pause')this.pause=true;
    });
    globalThis.addEventListener?.('keyup',e=>this.down.delete(e.code));
    globalThis.addEventListener?.('blur',()=>{this.releaseAll();if(!this.pauseMenuOpen)this.pause=true;});
    globalThis.document?.addEventListener?.('visibilitychange',()=>{if(globalThis.document.hidden){this.releaseAll();if(!this.pauseMenuOpen)this.pause=true;}});
  }
  bindPointer(){
    const canvas=globalThis.document?.querySelector?.('#game');if(!canvas)return;
    const point=e=>{const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;this.pointerAim={x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*540/r.height};this.pointerActive=true;};
    // Capture on the window's capture phase so a modal control-binding click never reaches gameplay.
    globalThis.addEventListener?.('pointerdown',e=>{
      if(!this.mouseCaptureHandler||e.pointerType!=='mouse')return;
      if(e.target?.closest?.('[data-mouse-capture]'))return;
      const cb=this.mouseCaptureHandler;this.mouseCaptureHandler=null;e.preventDefault?.();e.stopImmediatePropagation?.();cb(Number.isInteger(e.button)&&e.button>=0&&e.button<=4?e.button:null);
    },true);
    canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')point(e);});
    canvas.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='mouse'||globalThis.document?.querySelector?.('#controls-dialog')?.open)return;
      point(e);
      const action=Object.keys(this.mouseBindings).find(k=>this.mouseBindings[k]===e.button);
      if(!action)return;
      this.mouseDown.add(action);this.mouseButtonsActive.set(e.button,action);this.pressed.add(action);
      if(action==='map')this.map=true;if(action==='pause')this.pause=true;
      e.preventDefault?.();
    });
    const release=e=>{
      if(e.pointerType!=='mouse')return;
      if(!Number.isInteger(e.button)){this.releaseAllMouse();return;}
      const action=this.mouseButtonsActive.get(e.button);
      if(action)this.mouseDown.delete(action);
      this.mouseButtonsActive.delete(e.button);this.mouseFire=this.mouseDown.has('fire');
    };
    globalThis.addEventListener?.('pointerup',release);
    globalThis.addEventListener?.('pointercancel',()=>this.releaseAllMouse());
    globalThis.addEventListener?.('mouseup',e=>release({...e,pointerType:'mouse'}));
    canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){this.releaseAllMouse();}});
    canvas.addEventListener('contextmenu',e=>e.preventDefault?.());
  }
  bindTouch(){
    // Discrete touch actions are reserved for the compact secondary tray and contextual interaction.
    globalThis.document?.querySelectorAll?.('[data-control]').forEach(button=>{
      const action=button.dataset.control;
      const down=e=>{e.preventDefault?.();if(!this.touch[action])this.pressed.add(action);this.touch[action]=true;if(action==='map')this.map=true;if(action==='pause')this.pause=true;button.classList?.add?.('held');try{button.setPointerCapture?.(e.pointerId);}catch{}};
      const up=e=>{e.preventDefault?.();this.touch[action]=false;button.classList?.remove?.('held');if(['interact','switch','grenade','emp'].includes(action)){const tray=globalThis.document?.querySelector?.('#mobile-utility-tray'),toggle=globalThis.document?.querySelector?.('#mobile-utility-toggle');if(tray)tray.hidden=true;toggle?.setAttribute?.('aria-expanded','false');}};
      button.addEventListener('pointerdown',down);button.addEventListener('pointerup',up);button.addEventListener('pointercancel',up);button.addEventListener('lostpointercapture',up);
    });
    // Left thumb: continuous analog movement. During fire, sliding this same finger
    // steers the weapon at any angle; no discrete flick or new touch is required.
    const stick=globalThis.document?.querySelector?.('#virtual-joystick-zone'),base=globalThis.document?.querySelector?.('#virtual-joystick-base'),knob=globalThis.document?.querySelector?.('#virtual-joystick-knob');
    if(stick){
      const radius=48,deadZone=.12;
      const reset=()=>{this.joystickPointerId=null;this.joystickActive=false;this.touchAxes={x:0,y:0};this.joystickInteractLatched=false;stick.classList?.remove?.('active');if(base)base.hidden=true;if(knob){knob.style.left='50%';knob.style.top='50%';}if(!this.mobileFireActive)this.touchAimVector=null;};
      const move=e=>{
        if(!this.joystickActive||e.pointerId!==this.joystickPointerId)return;
        const rect=stick.getBoundingClientRect(),dx=e.clientX-(rect.left+this.joystickOrigin.x),dy=e.clientY-(rect.top+this.joystickOrigin.y),distance=Math.hypot(dx,dy);
        const scale=distance>radius?radius/distance:1,px=dx*scale,py=dy*scale,magnitude=Math.min(1,distance/radius),output=magnitude<=deadZone?0:(magnitude-deadZone)/(1-deadZone);
        this.touchAxes=distance>0?{x:dx/distance*output,y:dy/distance*output}:{x:0,y:0};
        if(this.context==='platformer'&&this.touchAxes.y<-.72&&!this.joystickInteractLatched){this.pressed.add('interact');this.joystickInteractLatched=true;}else if(this.touchAxes.y>-.38)this.joystickInteractLatched=false;
        if(this.context==='platformer'&&this.mobileFireActive&&magnitude>deadZone){const length=Math.hypot(dx,dy)||1;this.touchAimVector={x:dx/length,y:dy/length};}
        else if(this.context==='platformer'&&!this.mobileFireActive)this.touchAimVector=null;
        if(knob){knob.style.left='calc(50% + '+px+'px)';knob.style.top='calc(50% + '+py+'px)';}
      };
      stick.addEventListener('pointerdown',e=>{if(this.joystickPointerId!==null||e.button!==0||this.context!=='platformer')return;e.preventDefault?.();const r=stick.getBoundingClientRect();this.joystickPointerId=e.pointerId;this.joystickActive=true;this.joystickOrigin={x:e.clientX-r.left,y:e.clientY-r.top};if(base){base.style.left=this.joystickOrigin.x+'px';base.style.top=this.joystickOrigin.y+'px';base.hidden=false;}if(knob){knob.style.left='50%';knob.style.top='50%';}stick.classList?.add?.('active');try{stick.setPointerCapture?.(e.pointerId);}catch{}move(e);});
      stick.addEventListener('pointermove',move);
      const end=e=>{if(e.pointerId===this.joystickPointerId)reset();};
      stick.addEventListener('pointerup',end);stick.addEventListener('pointercancel',end);stick.addEventListener('lostpointercapture',end);
    }
    // Persistent right-thumb combat contact: down-drag starts fire; upward/sideways
    // swipes trigger jump/dash during that same contact without releasing fire.
    const gesture=globalThis.document?.querySelector?.('#mobile-gesture-zone');
    if(gesture){
      const finish=(e,cancelled=false)=>{
        if(e.pointerId!==this.mobileGesturePointerId)return;
        if(!cancelled&&this.mobileGestureStart){
          const dx=e.clientX-this.mobileGestureStart.x,dy=e.clientY-this.mobileGestureStart.y,elapsed=Date.now()-this.mobileGestureStart.time;
          if(Math.hypot(dx,dy)<18&&elapsed<320){
            const prior=this.mobileTapCandidate;
            if(prior&&Date.now()-prior.time<=330&&Math.hypot(e.clientX-prior.x,e.clientY-prior.y)<42){this.pressed.add('switch');this.mobileTapCandidate=null;}
            else this.mobileTapCandidate={x:e.clientX,y:e.clientY,time:Date.now()};
          }
        }
        this.mobileFireActive=false;this.mobileGesturePointerId=null;this.mobileGestureStart=null;this.mobileGestureAnchor=null;this.mobileFireOrigin=null;this.touchAimVector=null;gesture.classList?.remove?.('active');gesture.classList?.remove?.('firing');
      };
      gesture.addEventListener('pointerdown',e=>{if(this.mobileGesturePointerId!==null||e.button!==0||this.context!=='platformer'||globalThis.document?.querySelector?.('#controls-dialog')?.open)return;e.preventDefault?.();this.mobileGesturePointerId=e.pointerId;this.mobileGestureStart={x:e.clientX,y:e.clientY,time:Date.now()};this.mobileGestureAnchor={x:e.clientX,y:e.clientY};this.mobileFireOrigin=null;this.mobileFireActive=false;this.mobileGestureJumped=false;this.mobileGestureDashed=false;this.mobileJumpLatched=false;this.mobileDashLatched=false;gesture.classList?.add?.('active');try{gesture.setPointerCapture?.(e.pointerId);}catch{}});
      gesture.addEventListener('pointermove',e=>{
        if(e.pointerId!==this.mobileGesturePointerId||!this.mobileGestureStart)return;
        const dx=e.clientX-this.mobileGestureStart.x,dy=e.clientY-this.mobileGestureStart.y;
        if(Math.hypot(dx,dy)>=18)this.mobileTapCandidate=null;
        if(!this.mobileFireActive&&dy>=28&&dy>Math.abs(dx)*1.15){this.mobileFireActive=true;this.mobileFireOrigin={x:e.clientX,y:e.clientY};this.mobileGestureAnchor={x:e.clientX,y:e.clientY};gesture.classList?.add?.('firing');}
        const anchor=this.mobileGestureAnchor||this.mobileGestureStart,fx=e.clientX-anchor.x,fy=e.clientY-anchor.y;
        if(!this.mobileJumpLatched&&fy<=-38&&Math.abs(fy)>Math.abs(fx)*1.15){this.pressed.add('jump');this.mobileJumpLatched=true;this.mobileGestureJumped=true;}
        else if(this.mobileJumpLatched&&fy>=-10){this.mobileJumpLatched=false;this.mobileGestureAnchor.y=e.clientY;}
        if(!this.mobileDashLatched&&Math.abs(fx)>=42&&Math.abs(fx)>Math.abs(fy)*1.15){this.pressed.add('dash');this.dashDirection=fx<0?'left':'right';this.mobileDashLatched=true;this.mobileGestureDashed=true;}
        else if(this.mobileDashLatched&&Math.abs(fx)<=10){this.mobileDashLatched=false;this.mobileGestureAnchor.x=e.clientX;}
      });
      gesture.addEventListener('pointerup',e=>finish(e,false));gesture.addEventListener('pointercancel',e=>finish(e,true));gesture.addEventListener('lostpointercapture',e=>finish(e,true));
    }
    for(const type of ['selectstart','contextmenu','dragstart'])globalThis.document?.addEventListener?.(type,e=>{if(e.target?.closest?.('input,textarea,select,[contenteditable="true"]'))return;e.preventDefault?.();});
    const toggle=globalThis.document?.querySelector?.('#mobile-utility-toggle'),tray=globalThis.document?.querySelector?.('#mobile-utility-tray');
    if(toggle&&tray){toggle.addEventListener('click',()=>{tray.hidden=!tray.hidden;toggle.setAttribute?.('aria-expanded',String(!tray.hidden));});globalThis.document?.addEventListener?.('pointerdown',e=>{if(!tray.hidden&&!tray.contains?.(e.target)&&!e.target?.closest?.('#mobile-utility-tray')&&!toggle.contains?.(e.target)&&!e.target?.closest?.('#mobile-utility-toggle')){tray.hidden=true;toggle.setAttribute?.('aria-expanded','false');}});}
    globalThis.document?.querySelector?.('#pause')?.addEventListener('click',()=>this.pause=true);
  }
  setPauseMenuOpen(open){this.pauseMenuOpen=!!open;if(this.pauseMenuOpen){this.releaseAll();this.pauseMenuOpen=true;}}
  setContext(modeId){
    if(modeId!=='platformer'&&!Object.hasOwn(CONTROL_PROFILES,modeId))return false;
    if(modeId===this.context)return true;
    this.releaseAll();this.context=modeId;globalThis.document?.body?.classList?.toggle?.('mobile-platformer',modeId==='platformer');const touchRoot=globalThis.document?.querySelector?.('#touch');if(touchRoot)touchRoot.dataset.context=modeId;return true;
  }
  getContextBindings(modeId=this.context){
    if(modeId==='platformer')return this.bindings;
    const defaults=CONTROL_PROFILES[modeId];if(!defaults)return null;
    return {...defaults,...(this.contextOverrides[modeId]||{})};
  }
  setContextBinding(modeId,action,code){
    if(modeId==='platformer'){
      if(!Object.hasOwn(this.bindings,action)||typeof code!=='string'||!code)return {ok:false,reason:'Ação inválida'};
      if(['Enter','Tab','Backspace','Escape'].includes(code))return {ok:false,reason:'Essa tecla é reservada pelo navegador ou pela pausa de emergência.'};
      const conflict=Object.entries(this.bindings).find(([key,value])=>key!==action&&value===code);
      if(conflict)return {ok:false,reason:`Tecla já usada em ${CONTROL_DEFS.find(d=>d[0]===conflict[0])?.[1]||conflict[0]}`};
      this.bindings[action]=code;this.saveBindings();return {ok:true};
    }
    const bindings=this.getContextBindings(modeId);
    if(!bindings||!Object.hasOwn(bindings,action)||typeof code!=='string'||!code)return {ok:false,reason:'Ação inválida'};
    if(['Enter','Tab','Backspace','Escape'].includes(code))return {ok:false,reason:'Essa tecla é reservada pelo navegador ou pela pausa de emergência.'};
    const conflict=Object.entries(bindings).find(([key,value])=>key!==action&&value===code);
    if(conflict)return {ok:false,reason:`Tecla já usada em ${conflict[0]}`};
    this.contextOverrides[modeId]={...(this.contextOverrides[modeId]||{}),[action]:code};
    this.saveContextBindings();return {ok:true};
  }
  saveContextBindings(){try{globalThis.localStorage?.setItem(CONTEXT_STORAGE_KEY,JSON.stringify(this.contextOverrides));return true;}catch{return false;}}
  releaseAllMouse(){this.mouseDown.clear();this.mouseButtonsActive.clear();this.mouseFire=false;}
  releaseAll(){this.cancelCapture();this.down.clear();this.pressed.clear();this.joystickActive=false;this.joystickPointerId=null;this.joystickGestureStart=null;this.dashDirection=null;this.mobileGesturePointerId=null;this.mobileGestureStart=null;this.mobileGestureAnchor=null;this.mobileFireActive=false;this.mobileFireOrigin=null;this.mobileTapCandidate=null;this.mobileJumpLatched=false;this.mobileDashLatched=false;this.mobileGestureJumped=false;this.mobileGestureDashed=false;this.touchAimVector=null;this.joystickAimRecognized=false;this.pointerActive=false;globalThis.document?.querySelector?.('#mobile-gesture-zone')?.classList.remove('active');globalThis.document?.querySelector?.('#mobile-gesture-zone')?.classList.remove('firing');this.touchAxes={x:0,y:0};globalThis.document?.querySelector?.('#virtual-joystick-base')?.setAttribute('hidden','');globalThis.document?.querySelector?.('#virtual-joystick-zone')?.classList.remove('active');this.map=false;this.minimap=false;this.pause=false;this.releaseAllMouse();const tray=globalThis.document?.querySelector?.('#mobile-utility-tray');const toggle=globalThis.document?.querySelector?.('#mobile-utility-toggle');if(tray)tray.hidden=true;toggle?.setAttribute?.('aria-expanded','false');for(const action of Object.keys(this.touch))this.touch[action]=false;}
  held(action){
    const bindings=this.getContextBindings(this.context)||this.bindings;
    const axis=this.joystickActive?this.touchAxes:null;
    const directions={left:axis?.x<-.16,right:axis?.x>.16,up:axis?.y<-.16,down:axis?.y>.16,moveLeft:axis?.x<-.16,moveRight:axis?.x>.16,moveUp:axis?.y<-.16,moveDown:axis?.y>.16};
    return !!this.touch[action]||!!directions[action]||(action==='fire'&&this.context==='platformer'&&this.mobileFireActive)||this.mouseDown.has(action)||this.down.has(bindings[action]);
  }
  axisX(){if(this.context==='platformer'&&this.dashDirection)return this.dashDirection==='left'?-1:1;return this.joystickActive?this.touchAxes.x:(Number(this.held('right'))-Number(this.held('left')));}
  edge(action){return this.pressed.has(action);}
  captureNextKey(callback){if(this.mouseCaptureHandler){const cb=this.mouseCaptureHandler;this.mouseCaptureHandler=null;cb(null);}this.captureHandler=callback;}
  captureNextMouse(callback){if(this.captureHandler){const cb=this.captureHandler;this.captureHandler=null;cb(null);}this.mouseCaptureHandler=callback;}
  cancelCapture(){if(this.captureHandler){const cb=this.captureHandler;this.captureHandler=null;cb(null);}if(this.mouseCaptureHandler){const cb=this.mouseCaptureHandler;this.mouseCaptureHandler=null;cb(null);}}
  formatMouseBinding(action){const button=this.mouseBindings[action];return Number.isInteger(button)&&button>=0&&button<=4?MOUSE_LABELS[button]:'—';}
  setBinding(action,code){
    if(this.context!=='platformer')return this.setContextBinding(this.context,action,code);
    if(!Object.hasOwn(this.bindings,action)||!code)return {ok:false,reason:'Ação inválida'};
    if(['Enter','Tab','Backspace','Escape'].includes(code))return {ok:false,reason:'Essa tecla é reservada pelo navegador ou pela pausa de emergência.'};
    const conflict=Object.entries(this.bindings).find(([key,value])=>key!==action&&value===code);
    if(conflict)return {ok:false,reason:`Tecla já usada em ${CONTROL_DEFS.find(d=>d[0]===conflict[0])?.[1]||conflict[0]}`};
    this.bindings[action]=code;this.saveBindings();return {ok:true};
  }
  setMouseBinding(action,button){
    if(!Object.hasOwn(this.bindings,action))return {ok:false,reason:'Ação inválida'};
    if(button===null){delete this.mouseBindings[action];this.saveBindings();return {ok:true};}
    if(!Number.isInteger(button)||button<0||button>4)return {ok:false,reason:'Botão de mouse não suportado por este navegador/dispositivo.'};
    const conflict=Object.entries(this.mouseBindings).find(([key,value])=>key!==action&&value===button);
    if(conflict)return {ok:false,reason:`Botão do mouse já usado em ${CONTROL_DEFS.find(d=>d[0]===conflict[0])?.[1]||conflict[0]}`};
    this.mouseBindings[action]=button;this.saveBindings();return {ok:true};
  }
  saveBindings(){try{globalThis.localStorage?.setItem(STORAGE_KEY,JSON.stringify({keyboard:this.bindings,mouse:this.mouseBindings}));return true;}catch{return false;}}
  resetBindings(){this.bindings={...DEFAULTS};this.mouseBindings={...DEFAULT_MOUSE};this.contextOverrides={};this.cancelCapture();this.releaseAll();this.saveBindings();this.saveContextBindings();}
  consumeMapToggle(current){if(!this.map&&!this.pressed.has('map'))return current;this.map=false;this.pressed.delete('map');return !current;}
  consumeMinimapToggle(current){if(!this.minimap&&!this.pressed.has('minimap'))return current;this.minimap=false;this.pressed.delete('minimap');return !current;}
  endFrame(){this.pressed.clear();this.dashDirection=null;this.pause=false;this.map=false;this.minimap=false;}
}
export const DEFAULT_CONTROL_BINDINGS=Object.freeze({...DEFAULTS});
export const DEFAULT_MOUSE_BINDINGS=Object.freeze({...DEFAULT_MOUSE});
