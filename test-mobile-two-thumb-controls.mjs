import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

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
let portrait=false;globalThis.matchMedia=()=>({matches:portrait});
const canvas=makeElement({left:10,top:20,width:480,height:270});
const joystick=makeElement({left:0,top:0,width:240,height:270}),base=makeElement(),knob=makeElement();
const gesture=makeElement({left:240,top:0,width:240,height:270});
const touchRoot=makeElement();
const actions=['interact','switch','grenade','emp'].map(action=>{const el=makeElement();el.dataset.control=action;return el;});
const elements={'#game':canvas,'#virtual-joystick-zone':joystick,'#virtual-joystick-base':base,'#virtual-joystick-knob':knob,'#mobile-gesture-zone':gesture,'#touch':touchRoot,'#pause':makeElement(),'#map-toggle':makeElement()};
globalThis.document={hidden:false,body:makeElement(),querySelector:s=>elements[s]||null,querySelectorAll:s=>s==='[data-control]'?actions:[],addEventListener(type,fn){if(!listeners.has('document:'+type))listeners.set('document:'+type,[]);listeners.get('document:'+type).push(fn);}};
const {Input}=await import('./src/input.js');
const input=new Input();
portrait=true;for(const fn of listeners.get('orientationchange')||[])fn();assert.equal(input.orientationBlocked,true,'portrait orientation blocks gameplay input');
portrait=false;for(const fn of listeners.get('orientationchange')||[])fn();assert.equal(input.orientationBlocked,false,'landscape orientation restores gameplay input');
const originalNow=Date.now;let clock=1000;Date.now=()=>clock;
const left=(type,id,x,y)=>joystick.dispatch(type,{pointerId:id,clientX:x,clientY:y});
const right=(type,id,x,y)=>gesture.dispatch(type,{pointerId:id,clientX:x,clientY:y});
const action=key=>actions.find(el=>el.dataset.control===key);

// Left joystick: analog movement remains continuous and does not snap to eight directions.
left('pointerdown',11,100,180);clock+=80;left('pointermove',11,140,150);
assert.ok(input.axisX()>.4,'left stick moves player diagonally');
right('pointerdown',22,350,120);clock+=60;right('pointermove',22,350,160);
assert.equal(input.held('fire'),true,'down-drag starts continuous fire');
clock+=50;left('pointermove',11,145,125);
assert.ok(input.touchAimVector.x>0&&input.touchAimVector.y<0,'aim vector updates continuously while the left finger slides');
assert.notEqual(input.touchAimVector.x,Math.SQRT1_2,'aim is not quantized to eight directions');
assert.equal(input.held('fire'),true,'left-thumb aim adjustment does not stop right-thumb fire');

// Jump and dash are recognized during the same held firing contact.
right('pointermove',22,350,115);
assert.equal(input.edge('jump'),true,'first upward swipe during fire triggers jump');
assert.equal(input.held('fire'),true,'jump gesture does not interrupt firing');
input.endFrame();
right('pointermove',22,350,155); // return to neutral to re-arm the next jump
right('pointermove',22,350,110);
assert.equal(input.edge('jump'),true,'second upward swipe in the same contact triggers the double jump');
assert.equal(input.held('fire'),true,'double jump keeps continuous fire active');
input.endFrame();
right('pointermove',22,400,155);
assert.equal(input.edge('dash'),true,'sideways swipe during fire triggers dash immediately');
assert.equal(input.dashDirection,'right','dash direction follows swipe');
assert.equal(input.held('fire'),true,'dash gesture does not interrupt firing');
right('pointerup',22,400,160);
assert.equal(input.held('fire'),false,'lifting the right finger stops fire immediately');
left('pointerup',11,145,125);
input.endFrame();

// A fresh contact can dash left without first firing.
right('pointerdown',23,350,150);clock+=50;right('pointermove',23,295,150);
assert.equal(input.edge('dash'),true,'leftward swipe triggers dash');
assert.equal(input.dashDirection,'left');
right('pointercancel',23,295,150);
assert.equal(input.held('fire'),false,'cancelled contact leaves fire released');

// Two short stationary taps swap weapon; a single tap never starts fire.
right('pointerdown',24,350,120);clock+=70;right('pointerup',24,350,120);
assert.equal(input.held('fire'),false,'single tap does not fire');
input.endFrame();clock+=170;
right('pointerdown',25,352,121);clock+=65;right('pointerup',25,352,121);
assert.equal(input.edge('switch'),true,'double tap emits exactly one weapon switch');
assert.equal(input.held('fire'),false,'weapon double tap never creates ghost fire');
input.endFrame();

// Independent pointer cancellation must not cancel the other thumb.
left('pointerdown',31,100,180);right('pointerdown',32,350,100);clock+=50;right('pointermove',32,350,140);
assert.equal(input.held('fire'),true);
right('pointercancel',32,350,140);
assert.equal(input.held('fire'),false);
assert.equal(input.joystickActive,true,'right cancellation leaves left movement intact');
left('pointercancel',31,100,180);
assert.equal(input.joystickActive,false);

// Touch actions remain discrete and independent.
action('grenade').dispatch('pointerdown',{pointerId:44});
action('grenade').dispatch('pointerup',{pointerId:44});
assert.equal(input.edge('grenade'),true,'grenade utility button emits one edge');
input.endFrame();
left('pointerdown',51,100,180);right('pointerdown',52,350,100);clock+=60;right('pointermove',52,350,140);
input.releaseAll();
assert.equal(input.held('fire'),false,'releaseAll clears fire');
assert.equal(input.joystickActive,false,'releaseAll clears movement');
assert.equal(input.touchAimVector,null,'releaseAll clears aim');

// Stationary contact must not auto-fire; slow movement remains movement.
input.endFrame();right('pointerdown',62,350,120);clock+=400;right('pointerup',62,350,120);
assert.equal(input.held('fire'),false,'stationary right touch does not auto-fire');
left('pointerdown',63,100,180);clock+=300;left('pointermove',63,150,180);
assert.equal(input.touchAimVector,null,'movement outside active fire does not force aim');
assert.ok(input.axisX()>.5,'slow horizontal drag remains movement');
left('pointerup',63,150,180);

// Joystick upward flick replaces the old dedicated interact button.
left('pointerdown',64,100,180);left('pointermove',64,100,105);
assert.equal(input.edge('interact'),true,'upward joystick gesture emits contextual interact');
left('pointerup',64,100,105);

const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const main=readFileSync(new URL('./src/main.js',import.meta.url),'utf8');
assert.match(html,/user-select:none/,'game UI disables text selection');
assert.match(html,/-webkit-touch-callout:none/,'game UI disables iOS callout');
for(const actionName of ['grenade','emp'])assert.match(html,new RegExp('data-control="'+actionName+'"'),'utility action '+actionName+' has a dedicated button');
assert.doesNotMatch(html,/data-control="switch"/,'dedicated weapon button is removed; double tap remains the mobile switch gesture');
assert.match(html,/top:calc\(62px \+ env\(safe-area-inset-top\)\);bottom:auto/,'grenade and EMP controls sit discreetly below the top-right navigation');
assert.match(html,/min-width:38px;min-height:32px;height:32px;padding:4px 6px;font-size:8px;opacity:\.76/,'grenade and EMP controls are compact and visually discreet');
assert.match(main,/if\(nearbyCheckpoint\)\{if\(input\.held\('fire'\)\)return;openComputaflorMenu/,'Computaflor cannot open while firing');
assert.doesNotMatch(html,/id="mobile-interact"/,'dedicated interact button is removed');
assert.doesNotMatch(html,/id="legacy-touch-controls"/,'legacy touch pad is removed');
assert.doesNotMatch(html,/transform:rotate\(90deg\)/,'portrait mode no longer rotates the game with CSS');
assert.match(html,/id="orientation-gate"/,'portrait mode shows an orientation gate');
Date.now=originalNow;
elements['#virtual-joystick-knob']=null;
const noKnobInput=new Input();
joystick.dispatch('pointerdown',{pointerId:91,clientX:80,clientY:90});
joystick.dispatch('pointermove',{pointerId:91,clientX:115,clientY:100});
joystick.dispatch('pointerup',{pointerId:91,clientX:115,clientY:100});
assert.ok(noKnobInput.axisX()===0,'missing optional joystick knob does not crash or retain movement');
console.log('PASS: analog aim, continuous fire, double jump/dash gestures, no-knob fallback, raised utilities and Computaflor fire lock');
