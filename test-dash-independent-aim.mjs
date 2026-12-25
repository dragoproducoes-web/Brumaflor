import {Player} from './src/player.js';
import {ROOM} from './src/config.js';
const p=new Player();p.abilities.dash=true;p.grounded=true;p.x=100;p.y=ROOM.h-p.h-80;
const world={solids:()=>[{x:0,y:820,w:ROOM.w,h:80,kind:'ground'}]};
const fx={burst(){}};const input={held:k=>k==='right'||k==='aimLeft',edge:k=>k==='dash'};
p.update(1/60,input,world,[],fx);
if(p.dash<=0||p.dashDir!==1||p.vx<=0)throw new Error('Dash should travel right according to movement while aim points left');
if(Math.abs(Math.abs(p.aimAngle)-Math.PI)>1e-6)throw new Error('Weapon aim should remain left while dash goes right');
console.log('PASS: rightward dash remains independent from leftward weapon aim');
