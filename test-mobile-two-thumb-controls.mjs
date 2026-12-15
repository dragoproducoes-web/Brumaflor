import assert from 'node:assert/strict';
const makeElement=(rect={left:0,top:0,width:480,height:270})=>{
 const listeners=new Map(),classes=new Set();
 return {hidden:false,style:{},dataset:{},textContent:'',
  addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn);},
  dispatch(type,event={}){for(const fn of listeners.get(type)||[])fn({pointerId:1,pointerType:'touch',button:0,preventDefault(){},...event});},
  setPointerCapture(){},releasePointerCapture(){},getBoundingClientRect(){return rect;},
  classList:{add(v){classes.add(v);},remove(v){classes.delete(v);},contains(v){return classes.has(v);}},
  setAttribute(k,v){if(k==='hidden')this.hidden=true;},removeAttribute(k){if(k==='hidden')this.hidden=false;}
 };
};
const listeners=new Map(),storage=new Map();
globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
globalThis.addEventListener=(type,fn)=>{if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn);};
const canvas=makeElement({left:10,top:20,width:480,height:270});
const joystick=makeElement({left:0,top:0,width:440,height:270}),base=makeElement(),knob=makeElement();
const aim=makeElement({left:240,top:0,width:240,height:270});
const auto=makeElement(),utility=makeElement(),tray=makeElement();
tray.hidden=true;
const actions=['fire','interact','switch','grenade','emp'].map(action=>{const el=makeElement();el.dataset.control=action;return el;});
const manualFire=actions[0];manualFire.hidden=true;
const elements={'#game':canvas,'#virtual-joystick-zone':joystick,'#virtual-joystick-base':base,'#virtual-joystick-knob':knob,'#mobile-aim-zone':aim,'#mobile-auto-fire':auto,'#mobile-manual-fire':manualFire,'#mobile-utility-toggle':utility,'#mobile-utility-tray':tray,'#pause':makeElement()};
globalThis.document={hidden:false,querySelector:s=>elements[s]||null,querySelectorAll:s=>s==='[data-control]'?actions:[],addEventListener(type,fn){if(!listeners.has('document:'+type))listeners.set('document:'+type,[]);listeners.get('document:'+type).push(fn);}};
const {Input}=await import('./src/input.js');
const input=new Input();
assert.equal(input.mobileAutoFire,true,'mobile auto-fire should default to on');
aim.dispatch('pointerdown',{pointerId:22,clientX:250,clientY:155});
assert.deepEqual(input.pointerAim,{x:480,y:270},'touch aim maps to logical 960x540 coordinates');
assert.equal(input.mobileAimActive,true);
assert.equal(input.held('fire'),true,'auto-fire fires while the right thumb is held');
joystick.dispatch('pointerdown',{pointerId:11,clientX:80,clientY:180});
joystick.dispatch('pointermove',{pointerId:11,clientX:122,clientY:180});
assert.ok(input.touchAxes.x>0.5,'left joystick moves during right-thumb aiming');
assert.equal(input.mobileAimActive,true,'left joystick does not cancel right aim');
aim.dispatch('pointerup',{pointerId:22});
assert.equal(input.held('fire'),false,'auto-fire stops when right thumb lifts');
assert.equal(input.joystickActive,true,'releasing aim does not release movement');
joystick.dispatch('pointerup',{pointerId:11,clientX:122,clientY:180});

input.setMobileAutoFire(false);
assert.equal(manualFire.hidden,false,'manual fire button appears when auto-fire is disabled');
aim.dispatch('pointerdown',{pointerId:23,clientX:300,clientY:120});
assert.equal(input.held('fire'),false,'aiming with auto-fire disabled does not shoot');
manualFire.dispatch('pointerdown',{pointerId:24});
assert.equal(input.held('fire'),true,'manual fire works while held');
manualFire.dispatch('pointerup',{pointerId:24});
assert.equal(input.held('fire'),false,'manual fire releases');
aim.dispatch('pointerup',{pointerId:23});
assert.equal(JSON.parse(storage.get('brumaflor-mobile-controls-v1')).autoFire,false,'auto-fire preference persists');

utility.dispatch('click');
assert.equal(tray.hidden,false,'utility control opens the secondary tray');
for(const fn of listeners.get('document:pointerdown')||[])fn({target:makeElement()});
assert.equal(tray.hidden,true,'touching outside the tray should close it');
utility.dispatch('click');
assert.equal(tray.hidden,false,'utility tray can be reopened');
const grenade=actions.find(el=>el.dataset.control==='grenade');
grenade.dispatch('pointerdown',{pointerId:40});
grenade.dispatch('pointerup',{pointerId:40});
assert.equal(input.edge('grenade'),true,'secondary action emits an edge');
assert.equal(tray.hidden,true,'secondary tray closes after selection');
input.endFrame();
utility.dispatch('click');
assert.equal(tray.hidden,false,'secondary tray opens before pause');
aim.dispatch('pointerdown',{pointerId:41,clientX:330,clientY:130});
input.setPauseMenuOpen(true);
assert.equal(tray.hidden,true,'opening pause closes the secondary tray');
assert.equal(input.mobileAimActive,false,'opening pause releases the aim pointer');
assert.equal(input.held('fire'),false,'opening pause releases fire');
input.setPauseMenuOpen(false);

const swipe=(id,x1,y1,x2,y2)=>{joystick.dispatch('pointerdown',{pointerId:id,clientX:x1,clientY:y1});joystick.dispatch('pointermove',{pointerId:id,clientX:x2,clientY:y2});joystick.dispatch('pointerup',{pointerId:id,clientX:x2,clientY:y2});};
swipe(31,100,180,100,135);
assert.equal(input.edge('jump'),true,'upward flick creates one jump edge');
input.endFrame();
swipe(32,180,180,135,180);
swipe(33,180,180,225,180);
assert.equal(input.edge('dash'),false,'opposite flicks do not combine into dash');
input.lastTouchDashTap={direction:null,time:0};
input.endFrame();
swipe(34,180,180,225,180);
swipe(35,180,180,225,180);
assert.equal(input.edge('dash'),true,'two same-direction horizontal flicks create dash');
assert.equal(input.dashDirection,'right','dash direction must be retained after the finger lifts');
assert.equal(input.axisX(),1,'the dash frame must expose the gesture direction to the existing player input contract');

aim.dispatch('pointerdown',{pointerId:25,clientX:330,clientY:130});
aim.dispatch('pointercancel',{pointerId:25});
assert.equal(input.held('fire'),false,'pointercancel releases auto-fire');
assert.equal(input.pointerActive,false,'cancelled aim clears stale pointer aim');
input.releaseAll();
assert.equal(input.dashDirection,null,'releaseAll clears pending dash direction');
assert.equal(input.axisX(),0,'releaseAll cannot leave a stale movement impulse');
assert.equal(input.mobileAimActive,false);
assert.equal(input.joystickActive,false);
assert.equal(input.held('fire'),false);
console.log('PASS: two-thumb aim/fire, manual fire, independent pointers, gestures, utility tray and cancellation');
