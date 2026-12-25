import {Input,CONTROL_DEFS} from './src/input.js';
const oldAdd=globalThis.addEventListener,oldDoc=globalThis.document;
const handlers={};globalThis.addEventListener=(type,fn)=>{handlers[type]=fn;};globalThis.document={querySelector:()=>null,addEventListener:()=>{},querySelectorAll:()=>[],hidden:false};
try{
 const input=new Input();
 if(input.bindings.minimap!=='KeyH'||!CONTROL_DEFS.some(([id,,code])=>id==='minimap'&&code==='KeyH'))throw new Error('H must be the default minimap visibility key');
 const key=(code,repeat=false)=>handlers.keydown({code,repeat,preventDefault(){},stopImmediatePropagation(){}});
 key('KeyH');if(input.consumeMinimapToggle(false)!==true)throw new Error('First H press must show or hide the minimap');
 key('KeyH',true);if(input.consumeMinimapToggle(true)!==true)throw new Error('OS repeat must not toggle the minimap twice');
 handlers.keyup({code:'KeyH'});key('KeyH');if(input.consumeMinimapToggle(true)!==false)throw new Error('Second distinct H press must restore the minimap');
 handlers.keyup({code:'KeyH'});key('KeyM');if(input.consumeMapToggle(false)!==true)throw new Error('M must continue to control the global map independently');
 console.log('PASS: H toggles minimap visibility once per key press; M remains the global-map control');
}finally{globalThis.addEventListener=oldAdd;globalThis.document=oldDoc;}
