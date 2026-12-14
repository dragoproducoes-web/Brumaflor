import {World} from './src/world.js';
import {ROOM} from './src/config.js';
import {Player} from './src/player.js';
import {getMapRoomInfo} from './src/map-data.js';
const world=new World();
const publicRooms=world.rooms.filter(r=>r.isBiome);
if(world.chambers.filter(c=>c.room!=='sanctum').length!==20)throw new Error('The ten public biomes must retain their 20 authored cave/gallery volumes');
if(world.chambers.filter(c=>c.room==='sanctum').length!==1)throw new Error('The hidden final arena must have its own authored chamber volume');
for(const room of publicRooms){
  const chambers=world.chambers.filter(c=>c.room===room.id);
  if(chambers.length!==2)throw new Error('Missing cave/gallery volumes in '+room.id);
  for(const c of chambers){
    if(c.x<0||c.x+c.w>ROOM.w||c.top<0||c.bottom>ROOM.h)throw new Error('Cave volume is outside world geometry: '+c.id);
    const platforms=world.platforms.filter(p=>p.room===room.id&&p.kind!=='ceiling'&&p.x+p.w>c.x&&p.x<c.x+c.w&&p.y<c.bottom);
    const levels=new Set(platforms.map(p=>Math.round(p.y/48)));
    if(levels.size<3)throw new Error('Gallery does not contain at least three real platform elevations: '+c.id);
  }
}
const src=await import('node:fs/promises').then(fs=>fs.readFile('./src/renderer.js','utf8'));
if(!src.includes('drawCaverns(room,world')||!src.includes("(world.chambers||[]).filter(q=>q.room===r.id)"))throw new Error('Map and renderer are not consuming the same cave geometry data');
const player=new Player();
if(getMapRoomInfo(world,'sanctum',player).visible)throw new Error('Hidden boss arena must stay off the public map before final-door discovery');
const finalDoor=world.portals.find(p=>p.to==='sanctum');world.discoverPortal(finalDoor);
if(!getMapRoomInfo(world,'sanctum',player).visible)throw new Error('Final arena should become map-visible after its entrance is discovered');
console.log('PASS: 20 public-biome gallery volumes and one hidden final-arena chamber map to real world-space platforms; final arena remains concealed until the entrance is discovered');
