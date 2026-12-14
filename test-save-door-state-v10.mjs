import {World} from './src/world.js';
import {Player} from './src/player.js';
import {saveGame,loadGame} from './src/save.js';
import {getMapPortalInfo} from './src/map-data.js';
const store=new Map();
globalThis.localStorage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)||null,removeItem:k=>store.delete(k)};
const world=new World(),player=new Player();
const door=world.portals.find(p=>p.room==='hub'&&p.to==='metro');
world.discoverPortal(door);world.room('metro').visited=true;
const otherDoor=world.portals.find(p=>p.to==='metro'&&p.id!==door.id&&p.linkId!==door.linkId);
if(otherDoor){
 const before=getMapPortalInfo(world,otherDoor,player);
 if(before.state==='completed')throw new Error('Visiting a destination must not mark every connection to it completed');
}
if(getMapPortalInfo(world,door,player).state==='completed')throw new Error('A visited destination alone cannot complete its incoming door');
world.completePortal?.(door);
if(getMapPortalInfo(world,door,player).state!=='completed')throw new Error('Traversed portal should show completed state');
if(!saveGame(player,world))throw new Error('Save failed');
const raw=JSON.parse(store.get('brumaflor-stage3-save'));
if(raw.version!==12||!raw.completedPortals?.includes(door.id))throw new Error('Schema 12 must preserve completed portal IDs');
const loadedWorld=new World(),loadedPlayer=new Player();
if(!loadGame(loadedPlayer,loadedWorld))throw new Error('Load failed');
const loaded=loadedWorld.portals.find(p=>p.id===door.id);
if(!loaded?.discovered||!loaded?.completed||getMapPortalInfo(loadedWorld,loaded,loadedPlayer).state!=='completed')throw new Error('Portal completion was not restored from save');
console.log('PASS: door completion is per-connection and survives schema 9 save/load');
