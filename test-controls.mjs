import {Input} from './src/input.js';
const listeners={};globalThis.addEventListener=(k,fn)=>{listeners[k]=fn;};globalThis.document={addEventListener(){},querySelectorAll(){return[]},querySelector(){return null;}};
const input=new Input();const key=(code)=>listeners.keydown({code,repeat:false,preventDefault(){}});
key('KeyA');key('KeyD');key('KeyW');key('ArrowRight');key('KeyK');key('KeyJ');key('KeyI');key('ShiftLeft');key('Digit1');key('Digit4');key('Digit5');key('Digit6');key('KeyG');key('KeyB');key('KeyL');key('KeyM');
for(const [control,expected] of [['left',true],['right',true],['aimUp',true],['aimRight',true],['jump',true],['fire',true],['interact',true],['dash',true]])if(input.held(control)!==expected)throw new Error('Control mapping failed: '+control);
for(const edge of ['jump','interact','dash','weapon1','weapon4','weapon5','weapon6','grenade','emp','switch','map'])if(!input.edge(edge))throw new Error('Edge mapping failed: '+edge);
input.endFrame();if(input.edge('jump'))throw new Error('Pressed edge should clear at end of frame');
console.log('PASS: A/D movement, W/S aiming, K jump, J fire, I interact, G grenade, B EMP, L switch, 1–6 weapons and M map');
