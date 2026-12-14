import {Player} from './src/player.js';
const cases=[
 [['aimRight'],0],[['right','aimDown'],Math.PI/4],[['aimDown'],Math.PI/2],[['left','aimDown'],3*Math.PI/4],
 [['aimLeft'],Math.PI],[['left','aimUp'],-3*Math.PI/4],[['aimUp'],-Math.PI/2],[['right','aimUp'],-Math.PI/4]
];
for(const [held,expected] of cases){const p=new Player();const input={held:k=>held.includes(k),edge:()=>false};p.update(1/60,input,{movers:[],solids:()=>[]},[],{burst(){}});let d=Math.atan2(Math.sin(p.aimAngle-expected),Math.cos(p.aimAngle-expected));if(Math.abs(d)>.02)throw new Error(`Wrong aim angle for ${held.join('+')}: ${p.aimAngle}`);}
console.log('PASS: eight-way aim uses W/S plus horizontal direction; no diagonal aim keys required');
