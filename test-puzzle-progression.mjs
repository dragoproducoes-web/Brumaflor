import {World} from './src/world.js';
import {Player} from './src/player.js';
import {awardPuzzle,applyProgressionPickup} from './src/progression.js';

const world=new World(),player=new Player();
if(world.puzzles.length!==10)throw new Error('Expected one puzzle in each of the ten biomes');
for(const puzzle of world.puzzles){
  if(!puzzle.storyBeat||!puzzle.clue||puzzle.devices.length!==4)throw new Error('Puzzle lacks narrative, clue or four stations: '+puzzle.id);
  if(puzzle.kind==='sequence'){
    for(const index of puzzle.sequence){const result=world.interactPuzzle(puzzle.id,index);if(!['progress','solved'].includes(result.status))throw new Error('Sequence not solvable: '+puzzle.id);}
  }else if(puzzle.kind==='circuit'){
    for(let i=0;i<puzzle.target.length;i++)if(puzzle.target[i])world.interactPuzzle(puzzle.id,i);
    const result=world.interactPuzzle(puzzle.id,3);if(result.status!=='solved')throw new Error('Circuit not solvable: '+puzzle.id);
  }
  const result=awardPuzzle(player,puzzle);
  if(!result.awarded||!puzzle.rewardGranted)throw new Error('Puzzle reward not granted: '+puzzle.id);
  const score=player.score,relays=player.relays;
  if(awardPuzzle(player,puzzle).awarded||player.score!==score||player.relays!==relays)throw new Error('Puzzle reward duplicated: '+puzzle.id);
}
if(!player.abilities.dash||!player.abilities.tripleJump||!player.abilities.pulse||player.relays!==3)throw new Error('Mandatory ability/relay progression is incomplete');
const gateWorld=new World();
const main2=gateWorld.portals.find(q=>q.linkId==='main-2');
const main4=gateWorld.portals.find(q=>q.linkId==='main-4');
const underpass=gateWorld.portals.find(q=>q.linkId==='underpass');
const locked={abilities:{dash:false,tripleJump:false,pulse:false},relays:0};
if(gateWorld.portalOpen(main2,locked)||gateWorld.portalOpen(main4,locked)||gateWorld.portalOpen(underpass,locked))throw new Error('Puzzle/ability-locked doors should remain sealed before rewards');
locked.abilities.tripleJump=true;locked.abilities.pulse=true;
if(!gateWorld.portalOpen(main2,locked)||!gateWorld.portalOpen(main4,locked)||!gateWorld.portalOpen(underpass,locked))throw new Error('Ability rewards did not open their intended doors');

// Validate timing puzzles as a traversable sequence: run between the four stations at 330 px/s,
// allow a short interaction interval, and search a real start phase that solves every room.
const timingProbe=new World();
for(const puzzle of timingProbe.puzzles.filter(q=>q.kind==='timing')){
  let solved=false;
  for(let start=0;start<puzzle.period;start+=.02){
    const fresh=new World(),q=fresh.puzzles.find(v=>v.id===puzzle.id);q.phase=start;
    let prev=q.devices[0].x,ok=true;
    for(const device of q.devices){
      const travel=Math.max(0,device.x-prev)/330;
      fresh.update(travel);
      const result=fresh.interactPuzzle(q.id,device.index);
      if(!['progress','solved'].includes(result.status)){ok=false;break;}
      fresh.update(.4);prev=device.x;
    }
    if(ok&&q.solved){solved=true;break;}
  }
  if(!solved)throw new Error('Timing puzzle cannot be solved along its real room traversal: '+puzzle.id);
}

const rewardPlayer=new Player();
let r=applyProgressionPickup(rewardPlayer,{type:'weapon',weapon:'seeker',ammo:18,label:'MÍSSIL GUIADO'});
if(!r.applied||!rewardPlayer.unlockedWeapons.seeker||rewardPlayer.weapon!==5||rewardPlayer.ammo.seeker<18)throw new Error('First-boss missile reward is not usable');
r=applyProgressionPickup(rewardPlayer,{type:'armor',label:'ARMADURA DE LASTRO'});
if(!r.applied||!rewardPlayer.armor||rewardPlayer.maxHp!==6||rewardPlayer.hp!==6||rewardPlayer.armorHp!==6)throw new Error('Armor must add six blue shield hearts without increasing max health');
rewardPlayer.armorHp=2;r=applyProgressionPickup(rewardPlayer,{type:'armor',label:'BLINDAGEM DA SENTINELA'});if(!r.applied||rewardPlayer.armorHp!==6)throw new Error('Each boss-biome armor cache must restore the blue shield');
console.log('PASS: all ten narrative puzzles solve through their real mechanic, timing puzzles are traversable, rewards are idempotent, doors unlock, and boss upgrades are usable');
