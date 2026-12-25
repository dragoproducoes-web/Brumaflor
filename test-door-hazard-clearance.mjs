import {World} from './src/world.js';
const w=new World();
for(const door of w.portals){
 const safe=door.approachSafeWidth||Math.max(190,(door.drawWidth||0)*.55);
 for(const h of w.hazards.filter(x=>x.room===door.room)){
  if(h.x+h.w>door.at-safe&&h.x<door.at+safe)throw new Error(`Damage carpet reaches the approach of ${door.id}`);
 }
}
console.log('PASS: no hazard strip intersects any doorway approach or activation zone');
