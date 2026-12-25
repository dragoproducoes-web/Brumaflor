import {World} from './src/world.js';
import {Player} from './src/player.js';
import {getMapRoomInfo,getMapPortalInfo,MAP_GLYPHS} from './src/map-data.js';
const world=new World(),player=new Player();
const normalDoor=world.portals.find(p=>p.to==='foundry');world.discoverPortal(normalDoor);
const normal=getMapRoomInfo(world,'foundry',player);
const final=getMapRoomInfo(world,'sanctum',player);
const finalDoor=world.portals.find(p=>p.id==='door-final-sanctum-vault');
const door=getMapPortalInfo(world,finalDoor,player);
if(normal.glyph!==MAP_GLYPHS.normalBoss)throw new Error('Normal boss arena must have its own room glyph');
if(final.glyph!==null||final.visible)throw new Error('Hidden final arena must not leak its icon or presence before discovering its final door');
if(!door.glyph||door.glyph!==MAP_GLYPHS.finalDoor)throw new Error('Final access door must have its own distinct glyph');
world.discoverPortal(finalDoor);
const finalAfter=getMapRoomInfo(world,'sanctum',player);
if(!finalAfter.visible||finalAfter.glyph!==MAP_GLYPHS.finalBoss||finalAfter.glyph===door.glyph)throw new Error('Final arena should appear with its own glyph only after its access door is discovered');
const blocked=getMapPortalInfo(world,finalDoor,player);
if(blocked.state!=='blocked')throw new Error('Discovered but gated final door must be marked blocked');
player.abilities.dash=true;player.abilities.tripleJump=true;
if(getMapPortalInfo(world,finalDoor,player).state!=='open')throw new Error('Final door must become open when its movement requirements are met');
const foundrySecret=world.secrets.find(s=>s.room==='nest');
for(const secret of world.secrets.filter(s=>s.room==='nest')){const pickup=world.pickups.find(p=>p.id===secret.pickupId);pickup.hidden=false;pickup.taken=true;}
world.syncSecretStates();
if(!getMapRoomInfo(world,'nest',player).seal)throw new Error('A biome seal must appear only when all its registered secrets are resolved');
if(getMapRoomInfo(world,'archive',player).seal)throw new Error('A pending secret must prevent a completion seal');
// Door progression must be visually distinguishable at each state, not merely stored in the model.
const completedDoor=world.portals.find(p=>p.room==='hub'&&p.to==='metro');
world.discoverPortal(completedDoor);
const openInfo=getMapPortalInfo(world,completedDoor,player);
world.room('metro').visited=true;
const visitedInfo=getMapPortalInfo(world,completedDoor,player);
if(visitedInfo.state==='completed')throw new Error('Visiting a room alone must not mark a door traversed');
world.completePortal(completedDoor);
const completedInfo=getMapPortalInfo(world,completedDoor,player);
if(openInfo.state!=='open'||completedInfo.state!=='completed')throw new Error('Door progression states must distinguish open from completed');
if(!openInfo.visual?.color||!completedInfo.visual?.color||openInfo.visual.color===completedInfo.visual.color||completedInfo.visual.marker!=='✓'){
 throw new Error('Open and completed paths must use distinct visible colors and a completion marker');
}
console.log('PASS: boss/arena/final-door symbols, hidden final arena, open/blocked/completed route styles and secret seals derive from real state');
