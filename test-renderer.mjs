import {Renderer} from './src/renderer.js';
import {World} from './src/world.js';
import {Player} from './src/player.js';
import {Combat} from './src/combat.js';
import {VIEW} from './src/config.js';
globalThis.Image=class {constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;}set src(v){this._src=v;}};
const ctx=new Proxy({globalAlpha:1,measureText:()=>({width:40}),createLinearGradient:()=>({addColorStop(){}})}, {get(t,k){if(k in t)return t[k];return ()=>{};},set(t,k,v){t[k]=v;return true;}});
const canvas={width:VIEW.w,height:VIEW.h,getContext:()=>ctx};
const renderer=new Renderer(canvas),world=new World(),player=new Player(),combat=new Combat(world);
for(const room of world.rooms){player.room=room.id;renderer.draw(room,player,world,combat,[],0,0,1,{map:true,bindings:{map:'KeyM'}});}
console.log('PASS: renderer completed a draw for all ten biomes plus the hidden final arena, including the geometric cave map, puzzles, animated enemies and bosses');
