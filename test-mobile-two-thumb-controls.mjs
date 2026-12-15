import assert from 'node:assert/strict';

const makeElement = (rect={left:0,top:0,width:480,height:270}) => {
  const listeners = new Map();
  const classes = new Set();
  return {
    hidden:false,style:{},dataset:{},textContent:'',
    addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn);},
    dispatch(type,event={}){for(const fn of listeners.get(type)||[])fn({pointerId:1,pointerType:'touch',button:0,preventDefault(){},...event});},
    setPointerCapture(){},releasePointerCapture(){},
    getBoundingClientRect(){return rect;},
    classList:{add(v){classes.add(v);},remove(v){classes.delete(v);},contains(v){return classes.has(v);}},
    setAttribute(k,v){if(k==='hidden')this.hidden=true;},
    removeAttribute(k){if(k==='hidden')this.hidden=false;}
  };
};
const listeners = new Map();
globalThis.addEventListener=(type,fn)=>{if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn);};
const canvas=makeElement({left:10,top:20,width:480,height:270});
const joystick=makeElement({left:0,top:0,width:440,height:270});
const base=makeElement(),knob=makeElement();
const aim=makeElement({left:240,top:0,width:240,height:270});
const auto=makeElement(),utility=makeElement(),tray=makeElement();
const actions=['interact','switch','grenade','emp'].map(action=>{const el=makeElement();el.dataset.control=action;return el;});
const elements={
  '#game':canvas,
  '#virtual-joystick-zone':joystick,
  '#virtual-joystick-base':base,
  '#virtual-joystick-knob':knob,
  '#mobile-aim-zone':aim,
  '#mobile-auto-fire':auto,
  '#mobile-utility-toggle':utility,
  '#mobile-utility-tray':tray,
  '#pause':makeElement()
};
globalThis.document={
  hidden:false,
  querySelector:s=>elements[s]||null,
  querySelectorAll:s=>s==='[data-control]'?actions:[],
  addEventListener(type,fn){if(!listeners.has('document:'+type))listeners.set('document:'+type,[]);listeners.get('document:'+type).push(fn);}
};
const {Input}=await import('./src/input.js');
const input=new Input();

assert.equal(input.mobileAutoFire,true,'mobile auto-fire should default to on');
aim.dispatch('pointerdown',{pointerId:22,clientX:250,clientY:155});
assert.deepEqual(input.pointerAim,{x:480,y:270},'touch aim must map to logical 960x540 coordinates');
assert.equal(input.mobileAimActive,true,'right-thumb aim pointer should be active');
assert.equal(input.held('fire'),true,'auto-fire should fire while aiming touch is held');

joystick.dispatch('pointerdown',{pointerId:11,clientX:80,clientY:180});
joystick.dispatch('pointermove',{pointerId:11,clientX:122,clientY:180});
assert.ok(input.touchAxes.x>0.5,'left joystick should keep moving while right aim pointer remains active');
assert.equal(input.mobileAimActive,true,'left joystick must not cancel the right aim pointer');
aim.dispatch('pointerup',{pointerId:22});
assert.equal(input.held('fire'),false,'auto-fire must stop when right thumb lifts');
assert.equal(input.joystickActive,true,'releasing aim must not release the joystick');

input.setMobileAutoFire(false);
aim.dispatch('pointerdown',{pointerId:23,clientX:300,clientY:120});
assert.equal(input.held('fire'),false,'disabling auto-fire must leave touch aim available without firing');
aim.dispatch('pointerup',{pointerId:23});

const swipe=(id,x1,y1,x2,y2)=>{
  joystick.dispatch('pointerdown',{pointerId:id,clientX:x1,clientY:y1});
  joystick.dispatch('pointermove',{pointerId:id,clientX:x2,clientY:y2});
  joystick.dispatch('pointerup',{pointerId:id});
};
swipe(31,100,180,100,135);
assert.equal(input.edge('jump'),true,'a deliberate upward flick should create one jump edge');
input.endFrame();
swipe(32,180,180,135,180);
swipe(33,180,180,225,180);
assert.equal(input.edge('dash'),false,'opposite horizontal flicks must not combine into a dash');
input.endFrame();
swipe(34,180,180,225,180);
swipe(35,180,180,225,180);
assert.equal(input.edge('dash'),true,'two same-direction horizontal flicks inside the gesture window should create dash');

input.releaseAll();
assert.equal(input.mobileAimActive,false,'releaseAll must release the aim pointer');
assert.equal(input.joystickActive,false,'releaseAll must release the joystick');
assert.equal(input.held('fire'),false,'releaseAll must never leave fire held');

console.log('PASS: mobile two-thumb aim/fire, independent pointers, jump flick, same-direction dash flick and release safety');
