import {access,readFile} from 'node:fs/promises';
import {Renderer} from './src/renderer.js';
const srcs=[],listeners=[];
class FakeImage{constructor(){this.complete=true;this.naturalWidth=1;this.naturalHeight=1;}set src(value){this._src=value;srcs.push(value);if(value.endsWith('_4frame.png')){this.naturalWidth=1536;this.naturalHeight=256;}this.onload?.();}get src(){return this._src;}}
globalThis.Image=FakeImage;globalThis.addEventListener=(type,fn)=>{if(type==='keydown')listeners.push(fn);};
const renderer=new Renderer({getContext(){return {imageSmoothingEnabled:false};}});
for(const path of srcs.filter(path=>path.includes('art_v2/enemies/')||path.includes('art_v4/enemy_animations/')))await access(path);
if(srcs.some(path=>path.includes('art_v5/enemies/')))throw new Error('Renderer still requests enemy sprite sheets that are not in the shipped asset tree');
for(const id of ['crawler','stalker','skitter','burrower']){
 const path=`assets/art_v4/enemy_animations/${id}_4frame.png`;
 const png=await readFile(path);
 if(png.readUInt32BE(16)!==1536||png.readUInt32BE(20)!==256)throw new Error(`${id} sheet dimensions are not 1536×256`);
}
if(!srcs.includes('assets/art_v2/enemies/drone.svg')||!srcs.includes('assets/art_v2/enemies/warden_core.svg'))throw new Error('Non-sheet enemies and bosses must retain their real SVG artwork');
if(renderer.debugEnabled)throw new Error('Hitbox/debug visualization must be off in normal play');
for(const handler of listeners)handler({code:'F3',preventDefault(){}});
if(!renderer.debugEnabled)throw new Error('F3 must explicitly enable the development hitbox overlay');
for(const handler of listeners)handler({code:'F3',preventDefault(){}});
if(renderer.debugEnabled)throw new Error('F3 must turn the development overlay back off');
let images=0,strokes=0;
renderer.g={save(){},restore(){},translate(){},scale(){},drawImage(...args){images++;if(args.length!==9||args[3]!==384||args[4]!==256)throw new Error('Animated sprite must draw one 384×256 frame from the 4-column source sheet');},stroke(){strokes++;}};
renderer.images.enemyAnim_crawler={complete:true,naturalWidth:1536,naturalHeight:256};
renderer.images.enemy_crawler={complete:true,naturalWidth:100,naturalHeight:100};
renderer.drawEnemy({id:'crawler',type:'crawler',x:10,y:10,w:44,h:46,hp:2,maxHp:2,alive:true,dir:1,t:0},0);
if(images!==1||strokes!==0)throw new Error('A real sprite frame must render without the redundant procedural rig overlay');
console.log('PASS: renderer uses present 4-frame sheets/SVG fallbacks, exact frame crops and opt-in F3 collision debug');
