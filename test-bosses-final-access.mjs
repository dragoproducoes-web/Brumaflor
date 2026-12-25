import {World} from './src/world.js';import {Player} from './src/player.js';import {Combat} from './src/combat.js';
const w=new World(),p=new Player(),bosses=w.enemies.filter(e=>e.boss);
if(bosses.length!==3)throw new Error('Three bosses are expected');
for(const b of bosses){if(b.w<260||b.h<270)throw new Error('Boss collision body is not five times the common enemy footprint');if(b.maxHp<150)throw new Error('Boss durability was not increased');}
const final=bosses.find(b=>b.id==='boss-last-signal');if(final.room!=='sanctum'||final.maxHp<420)throw new Error('Last boss must inhabit a dedicated arena with a larger health pool');
const door=w.portals.find(q=>q.id==='door-final-sanctum-vault');
const ledge=w.platforms.find(q=>q.id==='vault-final-door-ledge');
if(!door||door.to!=='sanctum'||door.room!=='vault'||door.at<4650||!ledge||ledge.y>190||ledge.requiresAbility!=='finalAccess')throw new Error('Final boss door must be on the elevated ability-gated platform');
const launch=w.platforms.find(q=>q.room==='vault'&&q.x===4400&&q.y===420&&q.w===180);
if(!launch||launch.x+launch.w>=ledge.x||ledge.y+150>launch.y||w.platforms.some(q=>q.room==='vault'&&q.id!==ledge.id&&q.kind!=='ceiling'&&!q.requiresAbility&&q.x+q.w>ledge.x&&q.x<ledge.x+ledge.w&&q.y<=ledge.y+10))throw new Error('Final ascent must require a long dash and triple-jump rise without an ordinary platform overlapping the landing');
if(door.at<ledge.x||door.at>ledge.x+ledge.w)throw new Error('Final portal must sit within the upper landing platform');
if(w.solids('vault',p).some(q=>q.id==='vault-final-door-ledge'))throw new Error('Final ledge must not exist before the player has both abilities');
p.abilities.tripleJump=true;p.abilities.dash=true;
if(!w.solids('vault',p).some(q=>q.id==='vault-final-door-ledge')||!w.portalOpen(door,p))throw new Error('Final ledge and door must unlock with triple jump plus dash');
const combat=new Combat(w);combat.kill(final,p);if(w.completed)throw new Error('Final boss defeat must keep the campaign playable until boarding');if(!w.campaignShip?.unlocked||w.campaignShip.room!=='sanctum')throw new Error('Final boss defeat must unlock the parked campaign ship in the sanctum');
console.log('PASS: enlarged boss bodies, raised boss HP, hidden final arena, elevated dash/triple-jump ascent, and ship-unlock transition');
