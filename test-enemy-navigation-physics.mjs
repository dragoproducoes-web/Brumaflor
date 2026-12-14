import {Combat} from './src/combat.js';
import {buildPlatformNavigationGraph} from './src/navigation.js';
const platforms=[
 {id:'upper-left',room:'test',x:0,y:100,w:100,h:18},
 {id:'upper-right',room:'test',x:118,y:100,w:100,h:18},
 {id:'lower',room:'test',x:240,y:280,w:150,h:18},
 {id:'floor',room:'test',x:0,y:820,w:1000,h:80}
];
const enemy={id:'walker',room:'test',x:130,y:54,w:44,h:46,type:'crawler',hp:2,maxHp:2,alive:true,dir:1,t:0,fire:10,origin:140,yBase:54,patrolMin:123,patrolMax:174};
const world={platforms,movers:[],enemies:[enemy],barriers:[],gates:[],destroyables:[],enemyBarriers:[],hazards:[],pickups:[],navigationGraph:(room,cap)=>buildPlatformNavigationGraph(platforms.filter(p=>p.room===room),cap),solids:()=>[],enemySolids:()=>[]};
const combat=new Combat(world),player={room:'test',x:270,y:224,w:36,h:56,hp:6,inv:1,dash:0,vx:0,vy:0};
for(let i=0;i<140;i++)combat.update(.033,player,[]);
if(Math.abs(enemy.y-(280-enemy.h))>1||enemy.x+enemy.w<=240)throw new Error(`A grounded enemy with a valid drop route must reach and land on the lower platform, not fall to the floor (x=${enemy.x}, y=${enemy.y})`);
console.log('PASS: ground AI follows a physically reachable drop route and lands on the intended platform');
