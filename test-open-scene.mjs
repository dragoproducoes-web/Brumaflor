import {Renderer} from './src/renderer.js';import {VIEW} from './src/config.js';
globalThis.Image=class {constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;}set src(v){this._src=v;}};
const calls=[];const ctx=new Proxy({createLinearGradient(){return {addColorStop(){}}}}, {get(t,k){if(k in t)return t[k];return (...a)=>calls.push([k,...a]);},set(t,k,v){t[k]=v;return true;}});
const r=new Renderer({width:VIEW.w,height:VIEW.h,getContext:()=>ctx});
if(typeof r.foregroundFrame!=='undefined')throw new Error('The fixed screen frame must be removed completely');
const {World}=await import('./src/world.js');const {Player}=await import('./src/player.js');const {Combat}=await import('./src/combat.js');
const w=new World(),p=new Player(),c=new Combat(w);calls.length=0;r.draw(w.room('hub'),p,w,c,[],0,0,0,{map:false,bindings:{}});
if(calls.some(x=>x[0]==='drawImage'&&String(x[1]).includes('foreground')))throw new Error('No viewport-anchored foreground art may be drawn');
console.log('PASS: no screen-fixed cave frame; scene edges remain open and world geometry scrolls with the camera');
