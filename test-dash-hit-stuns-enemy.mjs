import {Combat} from './src/combat.js';
const enemy={id:'spitter-dash-test',type:'spitter',archetype:'shooter',room:'test',x:108,y:100,w:44,h:46,hp:5,maxHp:5,alive:true,dir:1,t:0,fire:1,origin:108,yBase:100,alert:true,lastSeenX:120,lastSeenY:120,lastSeenT:0,noticeTime:.3};
const world={enemies:[enemy],platforms:[],movers:[],barriers:[],gates:[],destroyables:[],enemyBarriers:[],hazards:[],pickups:[],solids:()=>[],projectileSolids:()=>[],enemySolids:()=>[],navigationGraph:()=>({nodes:[],byId:new Map()})};
const player={room:'test',x:100,y:100,w:36,h:56,hp:6,inv:1,dash:0.2,dashHits:new Set(),vx:0,vy:0,score:0,abilities:{}};
new Combat(world).update(.016,player,[]);
if(enemy.hp!==2)throw new Error(`Dash should preserve its established 3 damage, got ${5-enemy.hp}`);
if(enemy.stunTime<.3)throw new Error('A non-lethal dash hit must apply a short stun that affects the enemy AI');
console.log('PASS: dash hit keeps the existing damage and applies a short, real enemy stun');
