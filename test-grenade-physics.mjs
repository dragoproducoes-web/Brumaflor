import {Combat} from './src/combat.js';
import {Player} from './src/player.js';

function setup(platforms=[]){
 const world={enemies:[],pickups:[],platforms,barriers:[],gates:[],destroyables:[],hazards:[],solids(room){return platforms.filter(p=>p.room===room);},projectileSolids(room){return this.solids(room).filter(q=>q.blocksProjectiles!==false);}};
 return {world,combat:new Combat(world),player:new Player()};
}
{
 const {combat,player}=setup();player.x=100;player.y=200;player.aimAngle=0;player.grenades=2;
 if(!combat.launchGrenade(player)||player.grenades!==1)throw new Error('Launching a grenade must consume exactly one independent grenade');
 const g=combat.grenadeProjectiles[0],startY=g.y;
 combat.updateGrenades(.3,player);
 if(!(g.y<startY))throw new Error('Grenade must initially rise under its upward launch impulse');
 combat.updateGrenades(.45,player);
 if(!(g.y>startY))throw new Error('Gravity must bend the grenade into a descending parabola');
}
{
 const wall={room:'hub',x:160,y:0,w:20,h:500,kind:'wall'};
 const {combat,player}=setup([wall]);player.x=100;player.y=100;player.aimAngle=0;player.grenades=1;
 combat.launchGrenade(player);combat.updateGrenades(.5,player);
 if(combat.grenadeProjectiles[0].x>wall.x+2)throw new Error('Grenade must not pass through a solid wall');
}
{
 const floor={room:'hub',x:0,y:300,w:1000,h:20,kind:'platform',oneWay:true};
 const {combat,player}=setup([floor]);player.x=100;player.y=205;player.aimAngle=0;player.grenades=1;
 combat.launchGrenade(player);const g=combat.grenadeProjectiles[0];g.x=200;g.y=280;g.vx=0;g.vy=250;
 combat.updateGrenades(.12,player);
 if(g.y>300-9+3)throw new Error('Grenade must collide/bounce on a one-way platform when descending from above');
}
{
 const {world,combat,player}=setup();player.x=100;player.y=100;player.aimAngle=0;player.grenades=1;
 const near={id:'near',room:'hub',x:190,y:110,w:30,h:30,hp:100,maxHp:100,alive:true,type:'crawler'};
 const far={id:'far',room:'hub',x:450,y:110,w:30,h:30,hp:100,maxHp:100,alive:true,type:'crawler'};
 const other={id:'other',room:'metro',x:190,y:110,w:30,h:30,hp:100,maxHp:100,alive:true,type:'crawler'};
 world.enemies=[near,far,other];combat.launchGrenade(player);const g=combat.grenadeProjectiles[0];g.x=200;g.y=125;g.fuse=.01;
 combat.updateGrenades(.02,player);
 if(!(near.hp<100)||far.hp!==100||other.hp!==100)throw new Error('Explosion must apply distance falloff and affect only the same room within radius');
 if(player.hp!==6)throw new Error('Grenade must not damage the player');
 if(combat.grenadePulses.length!==1)throw new Error('Detonation must create one visual pulse');
}

{
 const thin={room:'hub',x:160,y:0,w:18,h:500,kind:'root',collisionProfile:'vertical-thin',blocksProjectiles:false};
 const {combat,player}=setup([thin]);player.x=100;player.y=100;player.aimAngle=0;player.grenades=1;
 combat.launchGrenade(player);combat.updateGrenades(.5,player);
 if(combat.grenadeProjectiles[0].x<180)throw new Error('Grenade must pass through a classified thin vertical structure');
}
{
 const wall={room:'hub',x:250,y:0,w:20,h:300,kind:'wall',blocksVision:true};
 const {world,combat,player}=setup([wall]);player.x=100;player.y=100;player.aimAngle=0;player.grenades=1;
 const occluded={id:'occluded',room:'hub',x:290,y:110,w:30,h:30,hp:100,maxHp:100,alive:true,type:'crawler'};
 world.enemies=[occluded];combat.launchGrenade(player);const g=combat.grenadeProjectiles[0];g.x=200;g.y=125;g.fuse=.01;
 combat.updateGrenades(.02,player);
 if(occluded.hp!==100)throw new Error('Solid wall must block grenade blast line of sight');
}
console.log('PASS: grenade stock, parabolic flight, wall/platform collision, radial falloff, room isolation and no self-damage');
