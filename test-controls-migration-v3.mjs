import {Input} from './src/input.js';
const listeners={};const store=new Map([['brumaflor-controls-v2',JSON.stringify({keyboard:{left:'KeyA',right:'KeyD',aimUp:'KeyW',aimDown:'KeyS',jump:'Space',fire:'KeyF',dash:'Numpad4',interact:'Numpad0',map:'Numpad5',switch:'Numpad6',weapon1:'Numpad1',weapon2:'Numpad2',weapon3:'Numpad3',weapon4:'Numpad7',weapon5:'Numpad8',weapon6:'Numpad9',aimUpLeft:'KeyQ'},mouse:{fire:0}})]]);
globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};globalThis.addEventListener=(k,fn)=>{listeners[k]=fn;};globalThis.document={addEventListener(){},querySelectorAll(){return[]},querySelector(){return null;}};
const input=new Input();
if(input.bindings.jump!=='KeyK'||input.bindings.interact!=='KeyI'||input.bindings.weapon1!=='Digit1')throw new Error('Old defaults must migrate to new defaults');
if(input.bindings.fire!=='KeyF')throw new Error('User-customized binding must survive migration');
if('aimUpLeft' in input.bindings)throw new Error('Removed diagonal action must not remain as a ghost binding');
console.log('PASS: v2 controls migrate to the new defaults while preserving genuine custom bindings and removing obsolete diagonal bindings');
