import {readFile} from 'node:fs/promises';
import {DOOR_FADE_DURATION,advanceDoorFade} from './src/door-transition.js';
const renderer=await readFile('./src/renderer.js','utf8');
const main=await readFile('./src/main.js','utf8');
if(DOOR_FADE_DURATION<1.1)throw new Error('Door entry should have enough time to read as an action');
for(const token of ['doorProgress','Math.sin(doorProgress*Math.PI)','g.scale(1-pull*.58,1-pull*.48)','enterProgress>0','globalCompositeOperation=\'lighter\''])if(!renderer.includes(token))throw new Error('Missing door-entry animation layer: '+token);
if(!main.includes('doorPortalId:doorFade?.portal?.id'))throw new Error('Renderer does not know which doorway is being entered');
let switched=0,fade={portal:{id:'door-test'},destination:{room:'test'},elapsed:0,switched:false};
for(let i=0;i<30;i++){const r=advanceDoorFade(fade,DOOR_FADE_DURATION/30,()=>switched++);fade=r.fade;if(r.finished)break;}
if(switched!==1)throw new Error('Animated doorway must switch exactly once');
console.log('PASS: visible approach, scale/fade, portal light pull and single room switch');
