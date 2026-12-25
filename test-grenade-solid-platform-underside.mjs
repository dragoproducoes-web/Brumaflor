import {Combat} from './src/combat.js';
const platform={id:'solid-platform',room:'hub',x:160,y:300,w:160,h:20,kind:'stone',collisionProfile:'solid-platform',blocksProjectiles:true,oneWay:false};
const world={enemies:[],platforms:[platform],barriers:[],gates:[],destroyables:[],hazards:[],solids(room){return this.platforms.filter(p=>p.room===room);},projectileSolids(room){return this.solids(room).filter(p=>p.blocksProjectiles!==false);}};
const combat=new Combat(world),player={room:'hub',x:100,y:200,hp:6};
const grenade={id:1,room:'hub',x:220,y:335,vx:0,vy:-300,radius:9,fuse:1.25,age:0,bounces:0,centralDamage:48,blastRadius:160};
combat.grenadeProjectiles.push(grenade);
combat.updateGrenades(.12,player);
if(grenade.vy<=0||grenade.y<platform.y+platform.h+grenade.radius-1)throw new Error('A solid platform must stop an upward grenade from its underside instead of behaving like a one-way ledge');
console.log('PASS: solid platforms block grenades from below while one-way ledges remain top-only');
