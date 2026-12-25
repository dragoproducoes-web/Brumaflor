import {Combat} from './src/combat.js';
const enemy={id:'dash-target',room:'test',x:110,y:100,w:44,h:46,type:'crawler',hp:8,maxHp:8,alive:true,dir:1,t:0,fire:10,origin:110,yBase:100};
const world={platforms:[],movers:[],gates:[],destroyables:[],hazards:[],enemies:[enemy],pickups:[],solids:()=>[]};
const combat=new Combat(world);const p={room:'test',x:105,y:100,w:36,h:56,hp:6,inv:0,vy:0,dash:.15,dashHits:new Set(),energy:100,abilities:{dash:true},respawn(){}};
combat.update(.016,p,[]);const afterFirst=enemy.hp;if(afterFirst!==5)throw new Error('Dash should deal one discrete hit');combat.update(.016,p,[]);if(enemy.hp!==afterFirst)throw new Error('Dash must not apply repeated per-frame damage to the same enemy');
console.log('PASS: dash damage is applied once per enemy per activation');
