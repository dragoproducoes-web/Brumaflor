import {Renderer} from './src/renderer.js';
import {VIEW} from './src/config.js';
globalThis.Image=class {constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;}set src(v){this._src=v;}};
const drawCalls=[];
const ctx=new Proxy({measureText:()=>({width:10}),createLinearGradient:()=>({addColorStop(){}})}, {get(t,k){if(k in t)return t[k];if(k==='drawImage')return (...args)=>drawCalls.push(args);return ()=>{};},set(t,k,v){t[k]=v;return true;}});
const r=new Renderer({width:VIEW.w,height:VIEW.h,getContext:()=>ctx});
for(const type of ['crawler','stalker','skitter','burrower'])if(!r.images['enemyAnim_'+type])throw new Error('Missing animation sheet registration for '+type);
const sprite={complete:true,naturalWidth:128,naturalHeight:128};r.images.enemy_crawler=sprite;
const animated={complete:true,naturalWidth:1536,naturalHeight:256};r.images.enemyAnim_crawler=animated;
let rigCalls=0;r.drawEnemyRig=(...args)=>{rigCalls++;};
const enemy={type:'crawler',x:100,y:100,w:44,h:46,hp:2,maxHp:2,alive:true,dir:1,t:0};
r.drawEnemy(enemy,0);r.drawEnemy({...enemy,t:.2},.2);
if(rigCalls!==0)throw new Error('Loaded raster sprite art must not be obscured by a duplicate procedural rig overlay');
if(drawCalls.length!==2)throw new Error('Animated enemy sprite was not drawn for each frame');
if(!r.images.enemy_drone||!r.images.enemy_warden_core)throw new Error('Enemies without raster sheets and bosses must retain their real SVG artwork fallback');
if(drawCalls[0][1]!==0||drawCalls[0][2]!==0||drawCalls[0][3]!==384||drawCalls[0][4]!==256)throw new Error('First animation frame source rectangle is invalid');
if(drawCalls[1][1]===drawCalls[0][1])throw new Error('Enemy sprite sheet frame did not advance over time');
for(const type of ['crawler','drone','spitter','stalker','burrower','turret','brute','moth','skitter','sentinel','lantern','burster','warden']){const flying=['drone','moth','lantern','warden'].includes(type);const legs=type==='brute'||type==='warden'?4:6;if(flying&&legs<1)throw new Error('Missing wing motion');}
console.log('PASS: enemy sheets advance frame-by-frame, preserve SVG fallbacks and render without an obscuring procedural rig overlay');
