export const MAP_GLYPHS=Object.freeze({normalBoss:'◆',finalBoss:'✦',finalDoor:'◇',secretPending:'!',secretSeal:'★'});
const PORTAL_VISUALS=Object.freeze({unknown:{color:'#536574',marker:null},open:{color:'#91e2c8',marker:null},blocked:{color:'#e4b67c',marker:'•'},completed:{color:'#a4f3dd',marker:'✓'}});

export function getMapRoomInfo(world,roomId,player){
  const room=world.room(roomId);
  if(!room)return {visible:false,status:'unknown',glyph:null,seal:false,secretProgress:{total:0,resolved:0,remaining:0,discovered:0,complete:false}};
  const portals=world.portals.filter(p=>p.to===roomId||p.room===roomId);
  const known=!!room.visited||!!room.discovered||portals.some(p=>p.discovered);
  const incoming=world.portals.filter(p=>p.to===roomId&&p.discovered);
  const accessible=incoming.some(p=>world.room(p.room)?.visited&&world.portalOpen(p,player));
  const blocked=incoming.some(p=>world.room(p.room)?.visited&&!world.portalOpen(p,player));
  const status=room.visited?'visited':accessible?'accessible':blocked?'blocked':known?'discovered':'unknown';
  const boss=world.enemies.find(e=>e.room===roomId&&e.boss);
  const glyph=!known?null:roomId==='sanctum'||boss?.id==='boss-last-signal'?MAP_GLYPHS.finalBoss:boss?MAP_GLYPHS.normalBoss:null;
  const secretProgress=world.secretProgress?.(roomId)||{total:0,resolved:0,remaining:0,discovered:0,complete:false};
  const pendingDiscovered=Math.max(0,secretProgress.discovered-secretProgress.resolved);
  return {visible:known&&!room.mapHidden,status,glyph,seal:secretProgress.complete,pendingSecretGlyph:pendingDiscovered?MAP_GLYPHS.secretPending:null,secretProgress};
}

export function getMapPortalInfo(world,portal,player){
  if(!portal)return {visible:false,state:'unknown',glyph:null};
  const discovered=!!portal.discovered;
  const destination=world.room(portal.to);
  const state=!discovered?'unknown':portal.completed?'completed':world.portalOpen(portal,player)?'open':'blocked';
  const finalDoor=portal.linkId==='final-sanctum'||portal.to==='sanctum';
  return {visible:discovered,state,glyph:finalDoor?MAP_GLYPHS.finalDoor:null,finalDoor,visual:PORTAL_VISUALS[state]||PORTAL_VISUALS.unknown};
}
