import {Combat} from './src/combat.js';
const enemy={id:'e1',room:'hub',x:30,y:770,w:44,h:46,type:'crawler',hp:3,maxHp:3,alive:true,dir:1,t:0,fire:10,origin:30,yBase:770};
const world={platforms:[],barriers:[],gates:[],destroyables:[],enemyBarriers:[],enemies:[enemy],pickups:[],hazards:[],solids:()=>[],enemySolids:()=>[{id:'root-block',x:100,y:700,w:20,h:130,kind:'root',enemyBlock:true}]};
const combat=new Combat(world),player={room:'hub',x:900,y:770,w:36,h:56,inv:1,dash:0};
combat.update(1,player,[]);
if(enemy.x>56.01||enemy.dir!==-1)throw new Error('Ground enemy should stop and turn at an enemy-only root barrier');
console.log('PASS: enemy-only scenery blocks ground enemy patrols without entering player collision geometry');
