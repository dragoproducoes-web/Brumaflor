import {Combat} from './src/combat.js';
import {buildPlatformNavigationGraph} from './src/navigation.js';
const platforms=[
 {id:'start',room:'test',x:0,y:300,w:150,h:18,blocksEnemies:true},
 {id:'upper',room:'test',x:80,y:200,w:150,h:18,blocksEnemies:true},
 {id:'floor',room:'test',x:0,y:820,w:1000,h:80,blocksEnemies:true}
];
const enemy={id:'jumper',room:'test',x:50,y:254,w:44,h:46,type:'skitter',archetype:'flanker',canJump:true,jumpVelocity:-560,jumpHorizontalSpeed:220,alive:true,hp:3,maxHp:3,dir:1,t:0,fire:20,origin:50,yBase:254,supportId:'start',patrolMin:5,patrolMax:105};
const world={platforms,movers:[],enemies:[enemy],barriers:[],gates:[],destroyables:[],enemyBarriers:[],hazards:[],pickups:[],solids:()=>[],projectileSolids:()=>[],enemySolids:()=>[],navigationGraph:(room,cap)=>buildPlatformNavigationGraph(platforms.filter(p=>p.room===room),cap)};
const initialX=enemy.x;
const combat=new Combat(world),player={room:'test',x:140,y:144,w:36,h:56,hp:6,inv:1,dash:0,vx:0,vy:0,score:0};
let launchObserved=false;
for(let i=0;i<75;i++){combat.update(.016,player,[]);if(enemy.navigationJumpStarted&&enemy.vy<0)launchObserved=true;}
if(!launchObserved)throw new Error('A jump-capable enemy must receive the actual ballistic impulse from its route edge');
if(enemy.supportId!=='upper'||Math.abs(enemy.y+enemy.h-200)>1)throw new Error(`Enemy must complete the route and settle on the target platform; support=${enemy.supportId}, foot=${enemy.y+enemy.h}`);
if(enemy.x+enemy.w<=80||enemy.x>=230)throw new Error('Enemy must land within the horizontal bounds of the destination platform');
console.log('PASS: a jump-capable enemy executes the ballistic route and settles on the intended upper platform');
