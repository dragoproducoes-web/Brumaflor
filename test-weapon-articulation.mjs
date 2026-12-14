import {readFile} from 'node:fs/promises';
import {Player} from './src/player.js';
const renderer=await readFile('./src/renderer.js','utf8');
const player=await readFile('./src/player.js','utf8');
const draw=renderer.slice(renderer.indexOf(' drawPlayer(p,t,ui){'),renderer.indexOf(' hud(room,p,ui,world){'));
if(draw.includes('this.drawWeapon(')||renderer.includes(' drawWeapon(p,localAim){'))throw new Error('Independent weapon overlay method still exists');
if(!draw.includes('Rifle is integrated into each approved player pose'))throw new Error('Integrated sprite weapon policy missing');
if(!player.includes('this.x+this.w/2+face*23')||!player.includes('this.y+this.h-48'))throw new Error('Muzzle anchor is not aligned to the integrated rifle sprite');
const p=new Player();for(let i=0;i<8;i++){p.aimAngle=i*Math.PI/4;const m=p.muzzle();if(!Number.isFinite(m.x)||!Number.isFinite(m.y))throw new Error('Muzzle failed at aim angle '+i);}
console.log('PASS: integrated rifle sprite is the only visible weapon layer; muzzle anchor remains finite across all aim angles');
