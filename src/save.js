import { normalizeStageProgress } from './stages/stage-result.js';
import {refreshCircuitClue} from './world.js';
const KEY='brumaflor-stage3-save';

const SPACE_ROUTE_WEAPONS=new Set(['vector-cannon','wide-array','phase-lance','guided-missile','relay-chain']);
export function normalizeSpaceRouteProgress(value){
  if(!value||typeof value!=='object'||Array.isArray(value))return {};
  const result={};
  for(const [id,record] of Object.entries(value).slice(0,100)){
    if(!/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,99}$/.test(id)||!record||typeof record!=='object'||Array.isArray(record))continue;
    const bestTime=record.bestTime===null||record.bestTime===undefined?null:Number.isFinite(record.bestTime)&&record.bestTime>=0?record.bestTime:null;
    const unlocked=Array.isArray(record.unlockedWeapons)?[...new Set(record.unlockedWeapons.filter(item=>SPACE_ROUTE_WEAPONS.has(item)))].slice(0,SPACE_ROUTE_WEAPONS.size):['vector-cannon'];
    if(!unlocked.includes('vector-cannon'))unlocked.unshift('vector-cannon');
    const weaponAmmo={};
    if(record.weaponAmmo&&typeof record.weaponAmmo==='object'&&!Array.isArray(record.weaponAmmo))for(const weapon of SPACE_ROUTE_WEAPONS){const amount=record.weaponAmmo[weapon];if(Number.isSafeInteger(amount))weaponAmmo[weapon]=Math.max(0,Math.min(999,amount));}
    result[id]={
      completed:record.completed===true,
      attempts:Number.isSafeInteger(record.attempts)&&record.attempts>=0?Math.min(1000000,record.attempts):0,
      completions:Number.isSafeInteger(record.completions)&&record.completions>=0?Math.min(1000000,record.completions):0,
      bestTime,
      bestScore:Number.isFinite(record.bestScore)&&record.bestScore>=0?Math.floor(record.bestScore):0,
      unlockedWeapons:unlocked,
      weaponAmmo,
      secrets:Array.isArray(record.secrets)?[...new Set(record.secrets.filter(item=>typeof item==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,99}$/.test(item)))].slice(0,64):[],
      lastStatus:['victory','defeat','abandoned'].includes(record.lastStatus)?record.lastStatus:'abandoned',
    };
  }
  return result;
}
function readData(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch{return null;}}
export function migrateSave(data){if(!data||typeof data!=='object'||Array.isArray(data))return null;if(Number.isInteger(data.version)&&data.version>12)return null;return {...data,version:12,stageProgress:normalizeStageProgress(data.stageProgress),spaceRouteProgress:normalizeSpaceRouteProgress(data.spaceRouteProgress),journeyTotals:data.journeyTotals&&typeof data.journeyTotals==='object'?data.journeyTotals:{score:Math.max(0,Number(data.score)||0),kills:0,distance:0,seconds:0,phasesCompleted:0}};}
export function hasSavedGame(){return !!readData();}
export function savedDifficulty(){const d=readData();return ['easy','normal','hard'].includes(d?.difficulty)?d.difficulty:'normal';}
export function saveGame(player,world){
  try{
    world.syncSecretStates?.();
    localStorage.setItem(KEY,JSON.stringify({version:12,campaignShip:world.campaignShip?{room:world.campaignShip.room||'sanctum',x:Number.isFinite(world.campaignShip.x)?world.campaignShip.x:4100,y:Number.isFinite(world.campaignShip.y)?world.campaignShip.y:770,w:150,h:58,unlocked:!!world.campaignShip.unlocked,boarded:!!world.campaignShip.boarded}:null,journeyTotals:player.journeyTotals||{score:player.score||0,kills:0,distance:0,seconds:0,phasesCompleted:0},completed:!!world.completed,stageProgress:normalizeStageProgress(player.stageProgress),spaceRouteProgress:normalizeSpaceRouteProgress(player.spaceRouteProgress),difficulty:world.difficulty||player.difficulty||'normal',room:player.room,x:player.x,y:player.y,spawn:player.spawn,returnCheckpointLocked:!!player.returnCheckpointLocked,hp:player.hp,maxHp:player.maxHp,armor:!!player.armor,armorHp:Math.max(0,Math.min(6,player.armorHp||0)),maxArmorHp:6,lives:player.lives,continues:player.continues,killStreak:player.killStreak,energy:player.energy,abilities:player.abilities,unlockedWeapons:player.unlockedWeapons,weapon:player.weapon,cores:player.cores,relays:player.relays||0,score:player.score,ammo:player.ammo,visited:world.rooms.filter(r=>r.visited).map(r=>r.id),taken:world.pickups.filter(p=>p.taken).map(p=>p.id),checkpoints:world.checkpoints.filter(c=>c.active).map(c=>c.room),puzzleState:world.puzzles.map(q=>({id:q.id,solved:q.solved,progress:q.progress||0,states:q.states||null,rewardGranted:!!q.rewardGranted,relayGranted:!!q.relayGranted,hintLevel:Math.max(0,Math.min(3,Number.isInteger(q.hintLevel)?q.hintLevel:0)),target:q.kind==='circuit'?[...q.target]:undefined})),deadEnemies:world.enemies.filter(e=>!e.alive).map(e=>e.id),discoveredBosses:world.enemies.filter(e=>e.boss&&e.discovered).map(e=>e.id),droppedLoot:world.pickups.filter(p=>(p.dropped===true||String(p.id).startsWith('loot-')||String(p.id).startsWith('continue-'))).map(p=>({...p})),destroyedWalls:world.destroyables.filter(d=>d.destroyed).map(d=>d.id),secretState:(world.secrets||[]).map(s=>({id:s.id,discovered:!!s.discovered,completed:!!s.completed})),discoveredPortals:world.portals.filter(p=>p.discovered).map(p=>p.id),completedPortals:world.portals.filter(p=>p.completed).map(p=>p.id),discoveredRooms:world.rooms.filter(r=>r.discovered||r.visited).map(r=>r.id),empCharges:Math.max(0,Math.min(4,Number.isFinite(player.empCharges)?player.empCharges:2)),grenades:Math.max(0,Math.min(5,Number.isFinite(player.grenades)?player.grenades:0))}));
    return true;
  }catch{return false;}
}
export function loadGame(player,world){
  try{
    const d=migrateSave(readData());if(!d||!world.room(d.room))return false;
    player.stageProgress=d.stageProgress;player.spaceRouteProgress=d.spaceRouteProgress;
    player.difficulty=['easy','normal','hard'].includes(d.difficulty)?d.difficulty:'normal';
    player.room=d.room;player.x=Number.isFinite(d.x)?d.x:160;player.y=Number.isFinite(d.y)?d.y:740;const spawnRoom=world.room(d.spawn?.room)?.id||'hub';const canonicalSpawn=world.checkpoints.find(c=>c.room===spawnRoom)||world.checkpoints.find(c=>c.room==='hub');player.spawn=canonicalSpawn?{room:canonicalSpawn.room,x:canonicalSpawn.x,y:canonicalSpawn.y-player.h}:{room:'hub',x:160,y:740};player.returnCheckpointLocked=!!d.returnCheckpointLocked;player.armor=!!d.armor;player.maxHp=6;player.hp=Math.max(1,Math.min(6,d.hp??6));player.maxArmorHp=6;player.armorHp=Math.max(0,Math.min(6,Number.isFinite(d.armorHp)?d.armorHp:(player.armor?6:0)));player.lives=Number.isFinite(d.lives)?Math.max(0,Math.min(9,d.lives)):5;player.continues=Number.isFinite(d.continues)?Math.max(0,d.continues):0;player.killStreak=Number.isFinite(d.killStreak)?Math.max(0,d.killStreak):0;player.gameOver=false;player.energy=d.energy??100;
    player.abilities={...player.abilities,...(d.abilities||{})};player.unlockedWeapons={...player.unlockedWeapons,...(d.unlockedWeapons||{})};player.weapon=d.weapon??player.weapon;player.cores=d.cores||0;player.relays=d.relays||0;player.score=d.score||0;player.ammo={...player.ammo,...d.ammo};
    for(const r of world.rooms){r.visited=(d.visited||[]).includes(r.id)||r.id==='hub';r.discovered=r.visited||(d.discoveredRooms||[]).includes(r.id);r.mapHidden=!r.discovered;}
    for(const item of (d.droppedLoot||[]))if(!world.pickups.some(p=>p.id===item.id))world.pickups.push({...item});
    for(const p of world.pickups)p.taken=(d.taken||[]).includes(p.id);
    const activeRooms=new Set(d.checkpoints||['hub']);for(const c of world.checkpoints)c.active=activeRooms.has(c.room);
    for(const q of world.puzzles){
      const saved=(d.puzzleState||[]).find(x=>x.id===q.id);
      if(!saved)continue;
      q.solved=!!saved.solved;q.progress=saved.progress||0;
      if(saved.states&&q.states)q.states=[...saved.states];
      if(q.kind==='circuit'&&Array.isArray(saved.target)&&saved.target.length===3&&saved.target.every(v=>v===0||v===1))q.target=[...saved.target];
      refreshCircuitClue(q);
      q.rewardGranted=!!saved.rewardGranted||!!saved.solved;
      q.relayGranted=!!saved.relayGranted||!!saved.solved;
      q.hintLevel=Number.isInteger(saved.hintLevel)?Math.max(0,Math.min(3,saved.hintLevel)):0;
      if(q.solved&&q.rewardAbility)player.abilities[q.rewardAbility]=true;
    }

    for(const e of world.enemies){if((d.deadEnemies||[]).includes(e.id))e.alive=false;if(e.boss)e.discovered=(d.discoveredBosses||[]).includes(e.id);}
    // Migrate older saves: a defeated boss must always have its one continue record.
    // If an older save already marked that pickup as taken, preserve the taken state.
    for(const boss of world.enemies.filter(e=>e.boss&&!e.alive)){
      const id=`continue-${boss.id}`;
      if(!world.pickups.some(item=>item.id===id))world.pickups.push({id,room:boss.room,x:boss.x+boss.w/2,y:Math.min(760,boss.y+boss.h-10),type:'continue',taken:(d.taken||[]).includes(id),dropped:true,label:'CONTINUE'});
    }
    for(const wall of world.destroyables)wall.destroyed=(d.destroyedWalls||[]).includes(wall.id);
    for(const item of world.pickups)if(item.requiresDestroyableId){const wall=world.destroyables.find(d=>d.id===item.requiresDestroyableId);item.hidden=!wall?.destroyed;}
    const lastBossDefeated=world.enemies.some(e=>e.id==='boss-last-signal'&&!e.alive);
    world.campaignShip=d.campaignShip&&typeof d.campaignShip==='object'
      ? {...d.campaignShip,room:world.room(d.campaignShip.room)?.id||'sanctum',x:Number.isFinite(d.campaignShip.x)?Math.max(0,Math.min(4650,d.campaignShip.x)):4100,y:Number.isFinite(d.campaignShip.y)?d.campaignShip.y:770,w:150,h:58,unlocked:!!d.campaignShip.unlocked||lastBossDefeated,boarded:!!d.campaignShip.boarded}
      : {room:'sanctum',x:4100,y:770,w:150,h:58,unlocked:lastBossDefeated,boarded:false};
    world.completed=!!d.completed&&!world.campaignShip.unlocked;
    player.journeyTotals={score:Math.max(0,Number(d.journeyTotals?.score??d.score)||0),kills:Math.max(0,Number(d.journeyTotals?.kills)||0),distance:Math.max(0,Number(d.journeyTotals?.distance)||0),seconds:Math.max(0,Number(d.journeyTotals?.seconds)||0),phasesCompleted:Math.max(lastBossDefeated?1:0,Number(d.journeyTotals?.phasesCompleted)||0)};
    world.applyPortalDiscovery?.(d.discoveredPortals||[],d.completedPortals||[],d.discoveredRooms||[]);
    world.syncSecretStates?.(d.secretState||[]);
    player.empCharges=Number.isFinite(d.empCharges)?Math.max(0,Math.min(4,d.empCharges)):2;
    player.grenades=Number.isFinite(d.grenades)?Math.max(0,Math.min(5,d.grenades)):0;
    return true;
  }catch{return false;}
}
export function clearSave(){try{localStorage.removeItem(KEY);}catch{}}
