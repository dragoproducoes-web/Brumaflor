import {Combat} from './src/combat.js';
const thin={room:'test',x:100,y:40,w:20,h:260,collisionProfile:'vertical-thin',blocksVision:false};
const world={platforms:[thin],barriers:[],gates:[],destroyables:[],gateOpen:()=>false};
const combat=new Combat(world),enemy={x:0,y:100,w:30,h:40},player={x:200,y:100,w:30,h:40};
if(!combat.lineOfSight('test',enemy,player))throw new Error('Traversable vertical detail must not make the AI lose sight of the player');
world.platforms.push({room:'test',x:100,y:40,w:20,h:260,blocksVision:true});
if(combat.lineOfSight('test',enemy,player))throw new Error('A genuinely solid vertical obstruction must block line of sight');
console.log('PASS: enemy perception ignores traversable thin columns but respects solid vertical obstruction');
