import {Input} from './src/input.js';
const globalListeners=new Map(),canvasListeners=new Map();
const canvas={
  addEventListener(type,fn){if(!canvasListeners.has(type))canvasListeners.set(type,[]);canvasListeners.get(type).push(fn);},
  getBoundingClientRect(){return {left:0,top:0,width:960,height:540};}
};
globalThis.addEventListener=(type,fn)=>{if(!globalListeners.has(type))globalListeners.set(type,[]);globalListeners.get(type).push(fn);};
globalThis.document={addEventListener(){},querySelectorAll(){return[];},querySelector(selector){return selector==='#game'?canvas:null;}};
const dispatch=(target,type,event)=>{const table=target==='window'?globalListeners:canvasListeners;for(const fn of table.get(type)||[])fn(event);};
const input=new Input();
dispatch('canvas','pointerdown',{pointerType:'mouse',button:0,clientX:20,clientY:20,target:canvas,preventDefault(){}});
if(!input.held('fire'))throw new Error('Fixture must hold the configured left-mouse fire action');
dispatch('window','pointercancel',{pointerType:'mouse',button:-1});
if(input.held('fire')||input.mouseButtonsActive.size)throw new Error('Pointer cancellation must release all mouse actions even when button is -1');
console.log('PASS: pointercancel releases mouse actions even when browser reports button -1');
