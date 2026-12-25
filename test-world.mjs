import {World} from './src/world.js';
import {ROOM} from './src/config.js';
const w=new World();
const seen=new Set(['hub']),q=['hub'];while(q.length){const id=q.shift();for(const p of w.portals.filter(x=>x.room===id)){if(!seen.has(p.to)){seen.add(p.to);q.push(p.to);}}}
if(seen.size!==11||w.rooms.filter(r=>r.isBiome).length!==10)throw new Error('Ten public biomes plus the hidden final arena must remain connected');
if(ROOM.w<4500)throw new Error('Sectors are not long-form');
for(const p of w.portals){const reverse=w.portals.some(x=>x.linkId===p.linkId&&x.room===p.to&&x.to===p.room);if(!reverse)throw new Error('Unpaired doorway '+p.room+' -> '+p.to);if(p.at<105||p.at>ROOM.w-105)throw new Error('Door outside room bounds');}
for(const r of w.rooms){if(w.platforms.filter(p=>p.room===r.id&&p.y===820).length!==1)throw new Error('Missing continuous ground in '+r.id);}
if(w.enemies.length<180||w.pickups.length<100)throw new Error('Content target not met');
if(w.puzzles.length<6||new Set(w.puzzles.map(p=>p.kind)).size<3||w.puzzles.some(p=>p.devices.length<3))throw new Error('Six or more authored puzzles with different mechanics are required');
if(w.pickups.filter(p=>p.type==='secret'&&p.hidden).length!==9||w.pickups.filter(p=>p.type==='secret').some(p=>p.y<740))throw new Error('Nine reachable hidden cache rewards should be concealed behind destructible walls');
const elevated=w.platforms.filter(p=>p.y<ROOM.h-100&&p.kind!=='ceiling');const suspended=elevated.filter(p=>p.kind==='bridge');if(suspended.length>Math.max(1,Math.floor(elevated.length*.1)))throw new Error('Suspended platforms must remain a minority of elevated surfaces');if(w.movers.length>4)throw new Error('Moving platforms must remain a small special-case subset');
if(w.enemies.filter(e=>e.boss).length!==3)throw new Error('Three boss encounters are required');
const encounterLayouts=new Set(w.rooms.filter(r=>r.isBiome).map(r=>w.enemies.filter(e=>e.room===r.id&&!e.boss).map(e=>e.x).join(',')));if(encounterLayouts.size!==10)throw new Error('Enemy encounter layouts must differ by biome');
if(w.checkpoints.length!==10||w.rooms.filter(r=>r.isBiome).some(r=>w.checkpoints.filter(c=>c.room===r.id).length!==1))throw new Error('Exactly one Computaflor checkpoint per biome is required');for(const cp of w.checkpoints){if(w.hazards.some(h=>h.room===cp.room&&cp.x+40>h.x&&cp.x-40<h.x+h.w))throw new Error('Checkpoint overlaps hazard in '+cp.room);if(w.enemies.some(e=>e.room===cp.room&&Math.abs(e.x+e.w/2-cp.x)<e.w/2+45))throw new Error('Checkpoint overlaps enemy in '+cp.room);}if(w.barriers.length!==10||w.rooms.filter(r=>r.isBiome).some(r=>w.barriers.filter(b=>b.room===r.id).length!==1))throw new Error('One climb-route barrier per biome is required');for(const b of w.barriers)if(!w.platforms.some(p=>p.room===b.room&&p.x<b.x+b.w&&p.x+p.w>b.x&&p.y+p.h<=b.y))throw new Error('Barrier does not have a traversable upper platform route in '+b.room);
if(w.enemies.filter(e=>e.boss).some(b=>w.enemies.some(e=>e.room===b.room&&!e.boss&&Math.abs(e.x-b.x)<100)))throw new Error('Boss arena should not overlap ordinary enemies');
const archetypes=new Set(w.enemies.map(e=>e.type));for(const type of ['crawler','drone','spitter','stalker','burrower','turret','brute','moth','skitter','sentinel','lantern','burster','warden'])if(!archetypes.has(type))throw new Error('Missing enemy archetype '+type);
if(['foundry','spire','sanctum'].some(room=>!w.pickups.some(p=>p.type==='armor'&&p.room===room&&p.preBoss&&p.x<1000)))throw new Error('Each boss biome must have a preventive armor cache near first access');
if(w.pickups.filter(p=>p.type==='life'&&String(p.id).startsWith('life-secret-')).length!==3)throw new Error('Exactly three authored hidden extra lives must exist');
if(w.enemies.filter(e=>e.boss).some(b=>b.w<260||b.h<270||b.maxHp<220))throw new Error('Bosses must be five times the common enemy footprint and have increased HP');
if(w.enemies.filter(e=>!e.boss&&e.y<760).length<90)throw new Error('Enemy encounters must be distributed across elevated platforms as well as the ground');
console.log(`PASS: ${seen.size} connected areas, ${w.portals.length} interconnected doors, ${w.enemies.length} enemies, ${w.pickups.length} items, ${w.platforms.length} platforms, ${w.puzzles.length} puzzles, ${w.enemies.filter(e=>e.boss).length} bosses`);
