import {Combat} from './src/combat.js';
const platform={room:'test',x:100,y:100,w:220,h:18,kind:'platform'};
const brittle={id:'brittle',room:'test',x:400,y:100,w:40,h:80,hp:3,maxHp:3,destroyed:false};const world={platforms:[platform],movers:[],gates:[],destroyables:[brittle],hazards:[],enemies:[],pickups:[],solids:()=>[platform,{...brittle,kind:'wall'}]};
const combat=new Combat(world);const player={room:'test',x:700,y:700,w:36,h:56,hp:6,inv:0,vy:0};
const playerShot={x:150,y:80,vx:0,vy:250,life:1,damage:1,kind:'rifle',room:'test',radius:4};
combat.update(.1,player,[playerShot]);if(playerShot.life>0)throw new Error('Player projectile must collide with vertical/one-way platform geometry');
const enemyShot={x:150,y:80,vx:0,vy:250,life:1,room:'test',radius:7};combat.enemyShots=[enemyShot];combat.update(.1,player,[]);if(enemyShot.life>0||player.hp!==6)throw new Error('Enemy projectile must also be blocked by platform geometry');
const wallShot={x:410,y:80,vx:0,vy:250,life:1,damage:1,kind:'rifle',room:'test',radius:4};combat.update(.1,player,[wallShot]);if(brittle.hp!==2)throw new Error('Destructible wall must take player projectile damage');
console.log('PASS: player/enemy projectiles collide with platforms and player shots can still damage destructible walls');
