import {Player} from './src/player.js';
const p=new Player();p.x=100;p.y=764;p.grounded=true;p.vx=330;
const world={movers:[],solids:()=>[{x:0,y:820,w:4800,h:80,kind:'ground'}]};const fx={burst(){}};
const idle={held:()=>false,edge:()=>false};p.update(1/60,idle,world,[],fx);
if(Math.abs(p.vx)>=290)throw new Error('Ground friction did not reduce coasting speed');
p.vx=330;p.face=1;
const reverse={held:k=>k==='left',edge:()=>false};
for(let i=0;i<12;i++){p.grounded=true;p.update(1/60,reverse,world,[],fx);if(Math.abs(p.vx)>12&&Math.sign(p.vx)!==p.face)throw new Error('Player sprite is moving backward relative to facing (moonwalk)');}
if(p.face!==-1||p.vx>=0)throw new Error('Reverse movement did not settle into the requested direction');
console.log('PASS: ground momentum decays promptly and facing never counter-rotates against sustained movement');
