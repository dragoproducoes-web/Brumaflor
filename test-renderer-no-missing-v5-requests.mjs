import {Renderer} from './src/renderer.js';
const requested=[];
class FakeImage{constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;}set src(value){this._src=value;requested.push(value);}get src(){return this._src;}}
globalThis.Image=FakeImage;
globalThis.addEventListener=()=>{};
new Renderer({getContext(){return {imageSmoothingEnabled:false};}});
const missingV5=requested.filter(path=>path.includes('assets/art_v5/'));
if(missingV5.length)throw new Error(`Renderer requested ${missingV5.length} unshipped V5 art files; it must only request assets present in the package`);
console.log('PASS: renderer does not issue network requests for absent V5 art assets');
