import assert from 'node:assert/strict';

const makeElement=(rect={left:0,top:0,width:480,height:270})=>{
 const listeners=new Map(),classes=new Set();
 return {hidden:false,style:{},dataset:{},textContent:'',children:[],
  addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn);},
  dispatch(type,event={}){for(const fn of listeners.get(type)||[])fn({pointerId:1,pointerType:'touch',button:0,preventDefault(){},...event});},
  setPointerCapture(){},releasePointerCapture(){},getBoundingClientRect(){return rect;},
  classList:{add(v){classes.add(v);},remove(v){classes.delete(v);},contains(v){return classes.has(v);},toggle(v,on){if(on)classes.add(v);else classes.delete(v);}},
  setAttribute(k,v){if(k==='hidden')this.hidden=true;this[k]=v;},removeAttribute(k){if(k==='hidden')this.hidden=false;},
  contains(target){return target===this;}
 };
};
const listeners=new Map(),storage=new Map();
globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
globalThis.addEventListener=(type,fn)=>{if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn);};
const canvas=makeElement({left:10,top:20,width:480,height:270});
const joystick=makeElement({left:0,top:0,width:240,height:270}),base=makeElement(),knob=makeElement();
const gesture=makeElement({left:240,top:0,width:240,height:270});
const utility=makeElement(),tray=makeElement();tray.hidden=true;
const actions=['interact','switch','grenade','emp'].map(action=>{const el=makeElement();el.dataset.control=action;return el;});
const elements={'#game':canvas,'#virtual-joystick-zone':joystick,'#virtual-joystick-base':base,'#virtual-joystick-knob':knob,'#mobile-gesture-zone':gesture,'#mobile-utility-toggle':utility,'#mobile-utility-tray':tray,'#pause':makeElement(),'#map-toggle':makeElement(),'#touch':makeElement()};
globalThis.document={hidden:false,body:makeElement(),querySelector:s=>elements[s]||null,querySelectorAll:s=>s==='[data-control]'?actions:[],addEventListener(type,fn){if(!listeners.has('document:'+type))listeners.set('document:'+type,[]);listeners.get('document:'+type).push(fn);}};
const {Input}=await import('./src/input.js');
const input=new Input();
const originalNow=Date.now;let clock=1000;Date.now=()=>clock;
const left=(type,id,x,y)=>joystick.dispatch(type,{pointerId:id,clientX:x,clientY:y});
const right=(type,id,x,y)=>gesture.dispatch(type,{pointerId:id,clientX:x,clientY:y});
const action=key=>actions.find(el=>el.dataset.control===key);

left('pointerdown',11,100,180);clock+=70;left('pointermove',11,100,140);
assert.deepEqual(input.touchAimVector,{x:0,y:-1},'left-thumb upward flick selects vertical aim independently');
assert.equal(input.axisX(),0,'recognised aim flick must not create unintended movement');
clock+=80;left('pointermove',11,145,140);
assert.ok(input.axisX()>0.5,'movement resumes from the rebased joystick origin');
assert.deepEqual(input.touchAimVector,{x:0,y:-1},'movement direction must not overwrite selected aim');
right('pointerdown',22,350,120);clock+=60;right('pointermove',22,350,160);
assert.equal(input.held('fire'),true,'right-thumb downward drag followed by hold starts continuous fire');
assert.deepEqual(input.touchAimVector,{x:0,y:-1},'right-thumb fire uses the independent left-thumb aim');
right('pointerup',22,350,160);
assert.equal(input.held('fire'),false,'lifting right thumb stops fire immediately');
assert.equal(input.touchAimVector,null,'aim returns to horizontal facing after fire ends');
assert.ok(input.axisX()>0.5,'ending fire does not cancel left-thumb movement');
left('pointerup',11,145,140);

input.endFrame();
right('pointerdown',23,350,180);clock+=80;right('pointermove',23,350,130);right('pointerup',23,350,130);
assert.equal(input.edge('jump'),true,'right-thumb upward flick triggers one jump');
input.endFrame();
right('pointerdown',24,350,150);clock+=70;right('pointermove',24,405,150);right('pointerup',24,405,150);
assert.equal(input.edge('dash'),true,'right-thumb horizontal flick triggers dash');
assert.equal(input.dashDirection,'right','right-thumb flick preserves dash direction for the player frame');
input.endFrame();
right('pointerdown',25,350,150);clock+=70;right('pointermove',25,295,150);right('pointerup',25,295,150);
assert.equal(input.edge('dash'),true,'leftward right-thumb flick triggers dash');
assert.equal(input.dashDirection,'left');

input.endFrame();
left('pointerdown',31,100,180);clock+=70;left('pointermove',31,140,140);
assert.deepEqual(input.touchAimVector,{x:Math.SQRT1_2,y:-Math.SQRT1_2},'diagonal aim flick is quantised to eight directions');
right('pointerdown',32,350,100);clock+=70;right('pointermove',32,350,140);
assert.equal(input.held('fire'),true,'independent right pointer can fire while left pointer moves and aims');
right('pointercancel',32,350,140);
assert.equal(input.held('fire'),false,'pointercancel releases fire');
assert.equal(input.touchAimVector,null,'pointercancel resets temporary aim');
assert.equal(input.joystickActive,true,'right pointer cancellation leaves left movement intact');
left('pointercancel',31,140,140);
assert.equal(input.joystickActive,false,'left pointer cancellation releases movement');

utility.dispatch('click');
assert.equal(tray.hidden,false,'secondary action tray opens');
action('grenade').dispatch('pointerdown',{pointerId:44});
action('grenade').dispatch('pointerup',{pointerId:44});
assert.equal(input.edge('grenade'),true,'secondary grenade action emits one edge');
assert.equal(tray.hidden,true,'secondary tray closes after selection');
input.endFrame();

left('pointerdown',51,100,180);right('pointerdown',52,350,100);clock+=70;right('pointermove',52,350,140);
input.releaseAll();
assert.equal(input.held('fire'),false,'releaseAll clears fire');
assert.equal(input.joystickActive,false,'releaseAll clears movement');
assert.equal(input.touchAimVector,null,'releaseAll clears temporary aim');
// A slow joystick drag remains movement and must not silently retarget aim.
input.endFrame();
left('pointerdown',61,100,180);clock+=300;left('pointermove',61,150,180);
assert.equal(input.touchAimVector,null,'slow movement is not interpreted as an aim flick');
assert.ok(input.axisX()>0.5,'slow horizontal drag remains movement');
left('pointerup',61,150,180);
input.endFrame();
// A stationary right touch is not an accidental shot.
right('pointerdown',62,350,120);clock+=400;right('pointerup',62,350,120);
assert.equal(input.held('fire'),false,'stationary right touch does not auto-fire');
Date.now=originalNow;
console.log('PASS: independent two-thumb movement/aim/fire, eight-way aim, right gestures, utility actions and cancellation');
