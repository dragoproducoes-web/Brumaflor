import {Combat} from './src/combat.js';
let builds=0;
const world={enemies:[],platforms:[],movers:[],barriers:[],gates:[],destroyables:[],enemyBarriers:[],hazards:[],pickups:[],solids:()=>[],projectileSolids:()=>[],enemySolids:()=>[],navigationGraph:()=>{builds++;return {nodes:[],byId:new Map()};}};
const combat=new Combat(world),enemy={room:'test',canJump:false,speed:80},target={x:10,y:10,w:36,h:56};
combat.navigationPlan(enemy,target);
combat.update(.016,{room:'test',x:0,y:0,w:36,h:56,hp:6,inv:1,dash:0,vx:0,vy:0,score:0,abilities:{}},[]);
combat.navigationPlan(enemy,target);
if(builds!==1)throw new Error(`Unchanged room navigation topology must reuse its graph across frames; rebuilt ${builds} times`);
console.log('PASS: navigation graph cache survives frames while topology is unchanged');
