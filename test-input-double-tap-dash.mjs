import {Input} from './src/input.js';
const listeners={};globalThis.addEventListener=(k,fn)=>{listeners[k]=fn;};globalThis.document={addEventListener(){},querySelectorAll(){return[]},querySelector(){return null;}};
const input=new Input();const down=code=>listeners.keydown({code,repeat:false,preventDefault(){}}),up=code=>listeners.keyup({code});
down('KeyA');up('KeyA');down('KeyA');if(!input.edge('dash'))throw new Error('Double tap left should trigger dash');
input.endFrame();up('KeyA');down('KeyD');up('KeyD');down('KeyD');if(!input.edge('dash'))throw new Error('Double tap right should trigger dash');
console.log('PASS: double-tapping A or D triggers the remappable dash action');
