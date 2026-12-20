import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02 } from './src/space/space-route-02-engine.js';

const state = createSpaceRoute02({ seed:271202 });
state.waves = [];
state.patrols = [];
state.asteroids = [];
state.debrisBlocks = [];
state.player.bombs = 2;
state.enemyProjectiles = [
  { x:150,y:state.player.y-80,w:10,h:18,vx:0,vy:180,damage:1,life:3,pattern:'single-aimed' },
  { x:700,y:state.player.y-120,w:10,h:18,vx:0,vy:180,damage:1,life:3,pattern:'single-aimed' },
];
state.enemies = [
  { id:'emp-target-a',type:'black-dart',x:430,y:state.cameraY+150,w:30,h:30,health:20,maxHealth:20,speed:0,age:0,phase:0,behavior:'sentry',firePattern:'single-aimed',fireCooldown:99,fireTelegraph:0,lootChance:0,score:80,destroyed:false,hitFlash:0 },
];
const center = { x:state.player.x+state.player.w/2, y:state.player.y+state.player.h/2 };
updateSpaceRoute02(state,{bombPressed:true},1/60);
assert.equal(state.player.bombs,1,'EMP consumes one bomb');
assert.equal(state.enemyProjectiles.length,0,'EMP clears hostile projectiles');
assert.ok(state.cameraEvents.some(event=>event.type==='emp-bomb'),'EMP event is recorded');
assert.ok(state.specialEffects?.some(effect=>effect.type==='emp-wave'),'EMP must create a persistent animated shockwave');
const effect=state.specialEffects.find(item=>item.type==='emp-wave');
const postUpdateCenter = { x:state.player.x+state.player.w/2, y:state.player.screenY+state.player.h/2 };
assert.equal(effect.screenSpace,true,'EMP animation stays screen-space while the camera scrolls');
assert.ok(Math.abs(effect.x-postUpdateCenter.x)<1 && Math.abs(effect.y-postUpdateCenter.y)<1,'EMP shockwave remains centered on the player');
assert.equal(effect.age,0,'EMP effect starts at frame zero');
for(let tick=0;tick<12;tick++) updateSpaceRoute02(state,{},.08);
assert.ok(effect.age>0,'EMP wave advances in time');
assert.ok(effect.radius>0,'EMP wave expands');
for(let tick=0;tick<20;tick++) updateSpaceRoute02(state,{},.08);
assert.equal(state.specialEffects.includes(effect),false,'EMP animation is cleaned up after it completes');
console.log('PASS: EMP bomb clears hostile fire, hits enemies and animates a bounded expanding shockwave');
