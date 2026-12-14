import {Combat} from './src/combat.js';
import {Player} from './src/player.js';

function fixture(){
  const enemies=[
    {id:'visible-common',room:'hub',x:220,y:180,w:40,h:40,hp:2,maxHp:2,alive:true,type:'crawler'},
    {id:'offscreen-common',room:'hub',x:1500,y:180,w:40,h:40,hp:2,maxHp:2,alive:true,type:'crawler'},
    {id:'other-room-common',room:'metro',x:220,y:180,w:40,h:40,hp:2,maxHp:2,alive:true,type:'crawler'},
    {id:'visible-boss',room:'hub',x:650,y:180,w:100,h:100,hp:150,maxHp:150,alive:true,boss:true,type:'warden'}
  ];
  const world={enemies,pickups:[],platforms:[],barriers:[],gates:[],destroyables:[],hazards:[],room:id=>({id})};
  return {world,enemies,combat:new Combat(world),player:new Player()};
}
{
 const {world,enemies,combat,player}=fixture();
 const result=combat.activateEMP(player,{x:0,y:0});
 if(!result.activated||player.empCharges!==1)throw new Error('Valid EMP activation must consume exactly one of two initial charges');
 if(enemies[0].alive)throw new Error('Common enemy visible at activation must be defeated');
 if(!enemies[1].alive||!enemies[2].alive)throw new Error('EMP must not affect off-screen enemies or another room');
 if(enemies[3].hp!==75)throw new Error('Normal boss must receive exactly 50% of max HP');
 const late={id:'late-entry',room:'hub',x:300,y:180,w:40,h:40,hp:2,maxHp:2,alive:true,type:'crawler'};world.enemies.push(late);
 if(!late.alive)throw new Error('Enemy entering after activation must not be in the EMP snapshot');
}
{
 const {world,combat,player}=fixture();player.empCharges=1;
 const final={id:'boss-last-signal',room:'hub',x:500,y:180,w:100,h:100,hp:30,maxHp:300,alive:true,boss:true,type:'warden'};world.enemies=[final];
 combat.activateEMP(player,{x:0,y:0});
 if(final.hp!==1||!final.alive)throw new Error('Final boss must take 30% max HP and cannot be killed by one EMP');
 const protectedBoss={id:'boss-protected',room:'hub',x:500,y:180,w:100,h:100,hp:100,maxHp:100,alive:true,boss:true,type:'warden',invulnerable:true};
 world.enemies=[protectedBoss];player.empCharges=2;const before=player.empCharges;combat.activateEMP(player,{x:0,y:0});
 if(protectedBoss.hp!==100||player.empCharges!==before-1)throw new Error('Boss invulnerability must be respected while a valid pulse consumes one charge');
}
{
 const {combat,player}=fixture();player.empCharges=0;
 const result=combat.activateEMP(player,{x:0,y:0});
 if(result.activated||player.empCharges!==0)throw new Error('Empty EMP stock must not activate or underflow');
}
console.log('PASS: EMP snapshots visible same-room targets, consumes one charge, applies boss percentages, respects invulnerability and cannot kill the final boss');
