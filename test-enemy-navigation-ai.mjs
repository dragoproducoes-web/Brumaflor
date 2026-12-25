import {Combat} from './src/combat.js';
import {buildPlatformNavigationGraph} from './src/navigation.js';
const platforms=[
 {id:'upper-left',room:'test',x:0,y:100,w:100,h:18},
 {id:'upper-right',room:'test',x:118,y:100,w:100,h:18},
 {id:'lower',room:'test',x:240,y:280,w:150,h:18},
 {id:'high',room:'test',x:255,y:45,w:120,h:18}
];
const world={platforms,movers:[],enemies:[],barriers:[],gates:[],destroyables:[],enemyBarriers:[],navigationGraph:(room,capabilities)=>buildPlatformNavigationGraph(platforms.filter(p=>p.room===room),capabilities)};
const combat=new Combat(world);
const enemy={room:'test',x:140,y:54,w:44,h:46,type:'crawler',canJump:false};
const player={room:'test',x:270,y:224,w:36,h:56};
const plan=combat.navigationPlan(enemy,player);
if(!plan?.reachable||plan.route.map(n=>n.id).join(',')!=='upper-right,lower'||plan.edge.type!=='drop')throw new Error('Ground AI must use an actual directed platform route instead of raw X/Y pursuit');
const impossible=combat.navigationPlan({room:'test',x:270,y:224,w:36,h:56,type:'crawler',canJump:false},enemy);
if(impossible?.reachable)throw new Error('Ground AI must not pursue a player through an impossible jump');
console.log('PASS: ground combat AI consumes the platform graph and refuses routes requiring unavailable jump capability');
