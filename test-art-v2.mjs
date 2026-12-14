import fs from 'node:fs';
import {ART_V2} from './src/art.js';
import {Renderer} from './src/renderer.js';
import {World} from './src/world.js';
import {Player} from './src/player.js';
import {Combat} from './src/combat.js';
import {VIEW} from './src/config.js';

const requested=[];
globalThis.Image=class {
  constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;this.decoding='';}
  set src(value){
    this._src=value; requested.push(value); this.complete=true;
    if(value.includes('computaflor')){this.naturalWidth=98;this.naturalHeight=123;}
    else if(value.includes('/art_v2/runtime/')){this.naturalWidth=1286;this.naturalHeight=724;}
    else {this.naturalWidth=1440;this.naturalHeight=810;}
  }
  get src(){return this._src;}
};
const drawCalls=[];
const ctx=new Proxy({
  globalAlpha:1,
  measureText:()=>({width:40}),
  createLinearGradient:()=>({addColorStop(){}}),
  drawImage:(image,...args)=>drawCalls.push({src:image.src,args,alpha:ctx.globalAlpha})
},{get(target,key){if(key in target)return target[key];return ()=>{};},set(target,key,value){target[key]=value;return true;}});
const canvas={width:VIEW.w,height:VIEW.h,getContext:()=>ctx};
const renderer=new Renderer(canvas);
if(requested.some(path=>path.includes('/art_v2/runtime/')&&!path.includes('computaflor')))throw new Error('Concept vistas must be lazy-loaded, not requested at boot');
if(!requested.some(path=>path.endsWith('/computaflor_98x123.webp')))throw new Error('Computaflor must be ready as a shared checkpoint asset');
const world=new World(),player=new Player(),combat=new Combat(world);
for(const room of world.rooms){player.room=room.id;renderer.draw(room,player,world,combat,[],1200,0,2,{map:false});}
const expectedRooms=['hub','canopy','reactor','cistern','spire','vault'];
for(const room of expectedRooms){
  const path=ART_V2.rooms[room].src;
  if(!requested.includes(path))throw new Error('Missing lazy-loaded concept art for '+room);
  const calls=drawCalls.filter(call=>call.src===path);
  if(!calls.length)throw new Error('Concept art not drawn for '+room);
  if(calls.some(call=>call.args.length!==2))throw new Error('Runtime vista must draw at native resolution without per-frame scaling: '+room);
  if(!fs.existsSync(path)||fs.statSync(path).size<10000)throw new Error('Runtime vista missing or empty: '+path);
}
for(const room of ['metro','foundry','archive','nest']){
  if(ART_V2.rooms[room])throw new Error('An unmatched biome must retain its original background: '+room);
}
const checkpointPath=ART_V2.computaflor.src;
if(!fs.existsSync(checkpointPath)||fs.statSync(checkpointPath).size<1000)throw new Error('Runtime Computaflor asset missing or empty');
const checkpointCalls=drawCalls.filter(call=>call.src===checkpointPath);
if(!checkpointCalls.length)throw new Error('Computaflor was not drawn at existing checkpoints');
if(checkpointCalls.some(call=>call.args.length!==2))throw new Error('Computaflor should draw at its native runtime size');
if(ART_V2.computaflor.width!==98||ART_V2.computaflor.height!==123)throw new Error('Computaflor runtime dimensions changed unexpectedly');

// Failure path: if a new WebP cannot load, the original full-strength backgrounds must return.
const fallbackCalls=[];
globalThis.Image=class {
  constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;}
  set src(value){this._src=value;this.complete=true;if(value.includes('/art_v2/runtime/')&&!value.includes('computaflor')){this.naturalWidth=0;}else if(value.includes('computaflor')){this.naturalWidth=98;this.naturalHeight=123;}else{this.naturalWidth=1440;this.naturalHeight=810;}}
  get src(){return this._src;}
};
const fallbackCtx=new Proxy({globalAlpha:1,createLinearGradient:()=>({addColorStop(){}}),drawImage:(image,...args)=>fallbackCalls.push({src:image.src,args,alpha:fallbackCtx.globalAlpha})},{get(target,key){if(key in target)return target[key];return ()=>{};},set(target,key,value){target[key]=value;return true;}});
const fallbackRenderer=new Renderer({width:VIEW.w,height:VIEW.h,getContext:()=>fallbackCtx});
fallbackRenderer.preloadRoomArt('hub');
fallbackRenderer.background(world.room('hub'),0,0,0);
if(!fallbackCalls.some(call=>call.src.endsWith('/hub_far.jpg')&&call.alpha===0.62))throw new Error('Original far background opacity was not restored after art failure');
if(!fallbackCalls.some(call=>call.src.endsWith('/hub.jpg')&&call.alpha===0.76))throw new Error('Original main background opacity was not restored after art failure');
console.log('PASS: six curated art layers lazy-load and draw at native resolution; four unmatched biomes retain original backgrounds; transparent Computaflor draws at existing checkpoints; failed concept art restores original background opacities');
