import {World} from './src/world.js';
const w=new World();let checked=0;
for(const door of w.portals){const half=Math.max(58,(door.drawWidth||84)*.48),top=(door.floorY??820)-(door.drawHeight||180),bottom=(door.floorY??820)-6;
 for(const q of w.platforms.filter(q=>q.room===door.room&&q.y<bottom&&q.y+q.h>top&&q.x+q.w>door.at-half&&q.x<door.at+half))throw new Error(`Platform ${q.id} overlaps doorway ${door.id}`);checked++;}
console.log(`PASS: ${checked} doorway apertures are clear of overlapping platforms`);
