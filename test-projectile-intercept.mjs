import {World} from './src/world.js';import {Player} from './src/player.js';import {Combat} from './src/combat.js';
const w=new World(),p=new Player(),c=new Combat(w);p.room='test';p.x=100;p.y=100;p.inv=0;
const friendly={x:500,y:400,vx:120,vy:0,life:1,damage:1,kind:'rifle',room:'test',radius:4};
const hostile={x:500,y:400,vx:0,vy:120,life:1,room:'test',radius:7};c.enemyShots=[hostile];c.update(.016,p,[friendly]);
if(friendly.life>0||c.enemyShots.some(b=>b.life>0))throw new Error('A player bullet must intercept and remove an enemy projectile');
if(p.hp!==p.maxHp)throw new Error('An intercepted enemy projectile must not damage the player');
console.log('PASS: player projectiles intercept enemy shots before they can hit the player');
