import {Combat} from './src/combat.js';
function setup(enemy,playerX){
 const world={enemies:[enemy],platforms:[],movers:[],barriers:[],gates:[],destroyables:[],enemyBarriers:[],hazards:[],pickups:[],solids:()=>[],projectileSolids:()=>[],enemySolids:()=>[]};
 const player={room:'test',x:playerX,y:764,w:36,h:56,hp:6,inv:1,dash:0,vx:0,vy:0,score:0};
 return {combat:new Combat(world),player};
}
{
 const enemy={id:'flank',room:'test',x:150,y:774,w:44,h:46,type:'skitter',canJump:true,alive:true,hp:3,maxHp:3,dir:1,t:0,fire:100,origin:150,patrolMin:80,patrolMax:240,flankSide:-1,flankCooldown:1};
 const {combat,player}=setup(enemy,250);const start=enemy.x;
 for(let i=0;i<3;i++)combat.update(.08,player,[]);
 if(enemy.aiState!=='reposition'||enemy.x>=start)throw new Error(`Flanker must move toward a lateral offset instead of pursuing the player head-on (state=${enemy.aiState}, x=${enemy.x})`);
}
{
 const enemy={id:'guard',room:'test',x:40,y:774,w:44,h:46,type:'sentinel',alive:true,hp:4,maxHp:4,dir:-1,t:0,fire:100,origin:100,patrolMin:20,patrolMax:180};
 const {combat,player}=setup(enemy,500);const start=enemy.x;
 for(let i=0;i<3;i++)combat.update(.08,player,[]);
 if(enemy.aiState!=='return'||enemy.x<=start)throw new Error(`Defender must return to its authored guard zone when the player leaves it (state=${enemy.aiState}, x=${enemy.x})`);
}
console.log('PASS: flanker uses lateral repositioning and defender protects a guard zone instead of unbounded pursuit');
