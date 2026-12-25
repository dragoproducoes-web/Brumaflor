import {Combat} from './src/combat.js';
import {Player} from './src/player.js';
function runBoss(overrides={}){
 const boss={id:'boss-normal',room:'hub',x:500,y:180,w:100,h:100,hp:150,maxHp:150,alive:true,boss:true,type:'warden',...overrides};
 const world={enemies:[boss],pickups:[],platforms:[],barriers:[],gates:[],destroyables:[],hazards:[],room:id=>({id})};
 const player=new Player();player.empCharges=2;
 const combat=new Combat(world);combat.activateEMP(player,{x:0,y:0});
 return {boss,player};
}
for(const phase of [1,2,3]){
 const {boss}=runBoss({phase});
 if(boss.hp!==75)throw new Error(`Boss in attack phase ${phase} must take exactly 50% max HP when its phase is not invulnerable`);
}
const immune=runBoss({phase:2,empImmunePhases:[2]});
if(immune.boss.hp!==150||immune.player.empCharges!==1)throw new Error('Explicit phase immunity must protect the boss while the valid EMP activation still consumes one charge');
const final=runBoss({id:'boss-last-signal',hp:300,maxHp:300,phase:3,empImmunePhases:[]});
if(final.boss.hp!==210)throw new Error('Final boss damage must remain 30% max HP in a damageable phase');
console.log('PASS: EMP respects explicit immune boss phases; damageable normal phases take 50%, final boss takes 30%');
