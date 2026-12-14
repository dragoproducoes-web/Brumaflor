import {World} from './src/world.js';
import {Player} from './src/player.js';
import {Combat} from './src/combat.js';
const world=new World(),combat=new Combat(world),p=new Player();
if(p.lives!==5||p.continues!==0)throw new Error('New expedition must begin with five lives and no continues');
for(let i=0;i<5;i++){p.hp=1;p.inv=0;combat.hurt(p);if(i<4&&(p.lives!==4-i||p.gameOver))throw new Error('A lost life must respawn at the checkpoint while lives remain');}
if(p.lives!==0||!p.gameOver)throw new Error('Losing all five lives without continues must trigger Game Over');
const p2=new Player();p2.lives=1;p2.continues=1;p2.hp=1;combat.hurt(p2);
if(p2.lives!==5||p2.continues!==0||p2.gameOver||!p2.lastContinueUsed)throw new Error('A stored continue must restore five lives after the last life is lost');
const p3=new Player();for(let i=0;i<14;i++)combat.kill({id:'streak-'+i,type:'crawler',boss:false,room:'hub',x:600+i*12,y:700,w:40,h:40},p3);
if(p3.killStreak!==14||world.pickups.some(i=>String(i.id).startsWith('loot-life-')))throw new Error('Random enemy kill streaks must not create undocumented extra lives');
const authored=world.pickups.filter(i=>i.type==='life'&&String(i.id).startsWith('life-secret-'));
if(authored.length!==3||authored.filter(i=>i.requiresDestroyableId).length!==2||authored.filter(i=>i.requiresAbility==='finalAccess').length!==1)throw new Error('Three extra lives must be fixed, hidden and gated by wall-breaking or movement abilities');
const boss={id:'boss-test-continue',type:'warden',boss:true,room:'foundry',x:4100,y:740,w:220,h:230};combat.kill(boss,p3);
if(!world.pickups.some(i=>i.type==='continue'&&i.id==='continue-boss-test-continue'&&i.dropped))throw new Error('Every boss must drop a collectible continue');
console.log('PASS: five lives, Game Over, continues, exactly three authored hidden extra lives and boss continue loot');
