import {Player} from './src/player.js';
import {Combat} from './src/combat.js';
import {applyProgressionPickup} from './src/progression.js';
const player=new Player(),combat=new Combat({});
applyProgressionPickup(player,{type:'armor'});
for(let i=0;i<6;i++){player.inv=0;combat.hurt(player);if(player.hp!==6||player.armorHp!==5-i)throw new Error(`Blue shield hit ${i+1} must convert one blue heart without reducing red HP`);}
player.inv=0;combat.hurt(player);if(player.hp!==5||player.armorHp!==0)throw new Error('Damage must reduce red HP after all blue hearts are consumed');
console.log('PASS: six blue armor hearts absorb six hits; subsequent damage reduces red health');
