import {World} from './src/world.js';
import {Combat} from './src/combat.js';
import {Player} from './src/player.js';
const world=new World(),combat=new Combat(world),player=new Player();
const bosses=world.enemies.filter(e=>e.boss);
if(bosses.length!==3)throw new Error(`Expected all three bosses, found ${bosses.length}`);
for(const boss of bosses){
 if(combat.kill(boss,player)!==true)throw new Error(`First defeat failed for ${boss.id}`);
 if(combat.kill(boss,player)!==false)throw new Error(`Repeated kill was not ignored for ${boss.id}`);
 const drops=world.pickups.filter(i=>i.type==='continue'&&i.id===`continue-${boss.id}`);
 if(drops.length!==1)throw new Error(`${boss.id} must leave exactly one continue; found ${drops.length}`);
}
if(!world.completed)throw new Error('Defeating the final boss must still complete the world while leaving its continue loot');
console.log('PASS: all three bosses leave exactly one continue; repeated same-frame kill resolution cannot duplicate it, including final-boss victory');
