import {strict as assert} from 'node:assert';
import {Player} from './src/player.js';
import {ROOM} from './src/config.js';

const player=new Player();
player.abilities.dash=true;
player.grounded=true;
player.x=100;
player.y=ROOM.h-player.h-80;
const world={solids:()=>[{x:0,y:820,w:ROOM.w,h:80,kind:'ground'}]};
const input={
  touchAimVector:{x:0,y:-1},
  pointerAim:null,
  pointerActive:false,
  axisX:()=>1,
  held:action=>action==='fire',
  edge:()=>false
};
player.update(1/60,input,world,[],{burst(){}});
assert.ok(player.vx>0,'movement remains rightward');
assert.equal(player.aimX,0,'vertical touch aim must not inherit horizontal movement');
assert.equal(player.aimY,-1,'touch aim remains vertical while moving right');
console.log('PASS: touch aim vector is independent from movement direction');
