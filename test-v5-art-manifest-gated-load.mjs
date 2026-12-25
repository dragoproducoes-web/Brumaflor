import {readFile} from 'node:fs/promises';
import {Renderer} from './src/renderer.js';

const requested=[];
class FakeImage {
  constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;}
  set src(value){this._src=value;requested.push(value);}
  get src(){return this._src;}
}
globalThis.Image=FakeImage;
globalThis.addEventListener=()=>{};
const canvas={getContext(){return {imageSmoothingEnabled:false};}};
const renderer=new Renderer(canvas);
const manifest=JSON.parse(await readFile(new URL('./assets/art_v5/manifest.json',import.meta.url),'utf8'));

const countBefore=requested.length;
const loadedAwaiting=renderer.loadV5ArtManifest(manifest);
if(loadedAwaiting!==0)throw new Error('Artwork slots marked awaiting_art must not be requested');
if(requested.slice(countBefore).some(path=>path.includes('assets/art_v5/')))throw new Error('Renderer requested unshipped V5 art from the real manifest');

const ready={...manifest,asset_slots:manifest.asset_slots.map((slot,index)=>index===0?{...slot,status:'ready'}:slot)};
const loadedReady=renderer.loadV5ArtManifest(ready);
if(loadedReady!==1)throw new Error(`Expected one ready art slot to load, got ${loadedReady}`);
if(!requested.includes('assets/art_v5/platforms/hub/surface.png'))throw new Error('Ready platform surface was not loaded');
if(requested.some(path=>path.includes('assets/art_v5/enemies/')))throw new Error('Enemy animation sheets must continue using shipped V2/V4 art until reviewed V5 sheets exist');
console.log('PASS: renderer loads only manifest-approved shipped V5 art, skips awaiting slots, and preserves existing enemy spritesheets');
