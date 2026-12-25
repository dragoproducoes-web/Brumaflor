/** Interactions with the world's persistent Computaflor checkpoints. */
export function getFastTravelDestinations(world,currentRoom){
  return (world?.checkpoints||[])
    .filter(cp=>{const room=world.room?.(cp.room);return !!room?.isBiome&&(room.visited===true||cp.room===currentRoom);})
    .sort((a,b)=>world.rooms.findIndex(r=>r.id===a.room)-world.rooms.findIndex(r=>r.id===b.room));
}

function safeCheckpoint(world,checkpoint){
  if(!checkpoint?.room||!world?.room?.(checkpoint.room)?.isBiome)return null;
  return (world.checkpoints||[]).find(cp=>cp.id===checkpoint.id&&cp.room===checkpoint.room)||null;
}

export function setComputaflorReturn(player,world,checkpoint){
  const cp=safeCheckpoint(world,checkpoint),room=cp&&world.room(cp.room);
  if(!cp||!(room.visited||cp.room===player.room))return false;
  cp.active=true;
  player.spawn={room:cp.room,x:cp.x,y:cp.y-player.h};
  player.returnCheckpointLocked=true;
  return true;
}

export function travelToComputaflor(player,world,checkpoint){
  const cp=safeCheckpoint(world,checkpoint),room=cp&&world.room(cp.room);
  if(!cp||!(room.visited||cp.room===player.room))return false;
  cp.active=true;room.visited=true;room.discovered=true;room.mapHidden=false;
  player.room=cp.room;player.x=cp.x;player.y=cp.y-player.h;
  player.vx=player.vy=0;player.dash=0;player.grounded=false;player.supportId=null;
  player.dropThroughId=null;player.dropThroughTimer=0;player.inv=Math.max(player.inv||0,.8);
  player.state='idle';player.jumps=0;player.coyote=0;player.jumpBuffer=0;
  return true;
}
