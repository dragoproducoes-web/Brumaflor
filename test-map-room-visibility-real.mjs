import {World} from './src/world.js';
import {Player} from './src/player.js';
import {getMapRoomInfo} from './src/map-data.js';
const world=new World(),player=new Player();
if(world.rooms.filter(room=>room.isBiome).length!==10)throw new Error('All ten public biome records must remain present independently of map discovery state');
const visible=world.rooms.filter(room=>getMapRoomInfo(world,room.id,player).visible).map(room=>room.id);
if(visible.length!==1||visible[0]!=='hub')throw new Error(`A new expedition must reveal only the hub, not every room: ${visible.join(', ')}`);
const door=world.portals.find(portal=>portal.room==='hub'&&portal.to==='metro');
world.discoverPortal(door);
const metro=getMapRoomInfo(world,'metro',player);
if(!metro.visible||metro.status==='unknown')throw new Error('Discovering a real exit must reveal its destination room');
for(const id of ['cistern','canopy','foundry','archive','spire','nest','reactor','vault','sanctum']){
  if(getMapRoomInfo(world,id,player).visible)throw new Error(`Undiscovered room ${id} leaked into the map`);
}
console.log('PASS: real map reveals only hub initially, then only rooms reached through discovered exits');
