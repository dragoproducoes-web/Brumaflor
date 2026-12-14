import {Renderer} from './src/renderer.js';
function context(){
 const calls={arcs:[],fills:0,strokes:0,alphas:[]};
 const g={globalAlpha:1,save(){},restore(){},beginPath(){},arc(x,y,r){calls.arcs.push({x,y,r,alpha:this.globalAlpha});},fill(){calls.fills++;calls.alphas.push(this.globalAlpha);},stroke(){calls.strokes++;calls.alphas.push(this.globalAlpha);},set fillStyle(v){},set strokeStyle(v){},set lineWidth(v){},set globalCompositeOperation(v){}};
 return {g,calls};
}
const player={x:100,y:200,w:44,h:64};
const pulse={age:.06,life:.68};
const normal=context(),renderer=Object.create(Renderer.prototype);renderer.g=normal.g;
renderer.drawEMPPlayerCore(pulse,player,false);
if(normal.calls.arcs.length<2||normal.calls.fills<1)throw new Error('EMP must draw a luminous core and expanding interference rings over the player');
if(normal.calls.arcs.some(a=>Math.abs(a.x-122)>0.01||Math.abs(a.y-233.28)>0.1))throw new Error('EMP core must track the player torso in world coordinates');
const reduced=context();renderer.g=reduced.g;renderer.drawEMPPlayerCore(pulse,player,true);
const maxAlpha=arr=>Math.max(0,...arr.map(x=>x.alpha??x));
if(maxAlpha(normal.calls.alphas)<=maxAlpha(reduced.calls.alphas))throw new Error('Reduced-flash mode must lower EMP player-core intensity');
const quiet=context();renderer.g=quiet.g;renderer.drawEMPPlayerCore({...pulse,age:.3},player,false);
if(quiet.calls.arcs.length||quiet.calls.fills)throw new Error('Player core flash must dissipate quickly, before the broader pulse ends');
console.log('PASS: EMP draws a short-lived player-centered luminous core, distinct interference rings and reduced-flash intensity');
