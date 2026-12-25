import {World} from './src/world.js';
import {Player} from './src/player.js';
import {readFile} from 'node:fs/promises';
const w=new World(),p=new Player();
if(w.portals.length!==30)throw new Error('Preserve all 28 public doors plus the hidden final-arena pair');
for(const door of w.portals){if(!['rooted-bulkhead','crown-seal','return-arch'].includes(door.architecture))throw new Error(`Door ${door.id} lacks integrated architecture metadata`);if(w.solids(door.room,p).some(s=>s.id===door.id))throw new Error(`Door ${door.id} was incorrectly added as a collision hitbox`);}
const renderer=await readFile(new URL('./src/renderer.js',import.meta.url),'utf8');
if(!renderer.includes('drawPortal(portal,dest,locked,theme,nearby,t=0,enterProgress=0)')||!renderer.includes("piece of the biome's rock/root wall")||!renderer.includes('dark, receding architectural passage')||!renderer.includes('carved destination sigil')||!renderer.includes('threshold overlaps the floor'))throw new Error('Door renderer must use integrated stone/root bulkhead architecture');
if(renderer.includes('g.ellipse(cx,top+130')||renderer.includes("fillText(dest?.name||portal.to,cx,top"))throw new Error('Legacy floating oval/plaque marker treatment is still active');
if(renderer.includes('foregroundFrame('))throw new Error('Screen border renderer must stay removed');
console.log('PASS: 30 doors preserve layout, use integrated architecture, create no collision solids, old floating marker is absent, and screen frame remains removed');
