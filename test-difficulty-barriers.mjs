import {World} from './src/world.js';
import {Player} from './src/player.js';
const easy=new World('easy'),normal=new World('normal'),hard=new World('hard');
const regular=w=>w.enemies.filter(e=>!e.boss);
if(!(regular(easy).length<regular(normal).length&&regular(hard).length>regular(normal).length))throw new Error('Difficulty must change the number of normal enemies');
const avg=w=>regular(w).reduce((n,e)=>n+e.maxHp,0)/regular(w).length;
if(!(avg(easy)<avg(normal)&&avg(hard)>avg(normal)))throw new Error('Difficulty must change enemy health');
for(const w of [easy,normal,hard]){
 if(w.checkpoints.length!==10||w.rooms.filter(r=>r.isBiome).some(r=>w.checkpoints.filter(c=>c.room===r.id).length!==1))throw new Error('Exactly one checkpoint per biome is required');
 if(w.barriers.length!==10||w.rooms.filter(r=>r.isBiome).some(r=>w.barriers.filter(b=>b.room===r.id).length!==1))throw new Error('A route barrier is required in every biome');
 for(const b of w.barriers){const over=w.platforms.some(p=>p.room===b.room&&p.x<b.x+b.w&&p.x+p.w>b.x&&p.y+p.h<=b.y);if(!over)throw new Error('Barrier lacks an upper platform route in '+b.room);if(!w.solids(b.room,new Player()).some(s=>s.id===b.id))throw new Error('Barrier missing from collision solids');}
}
const w=new World('normal'),p=new Player(),b=w.barriers.find(x=>x.room==='hub');p.room='hub';p.x=b.x-55;p.y=690;p.vx=320;p.vy=0;
const controls={held:k=>k==='right',edge:()=>false};p.update(.05,controls,w,[],{burst(){}});
if(p.x+p.w>b.x+1)throw new Error('Player passed through the route barrier from ground level');
console.log(`PASS: difficulty scales enemies (${regular(easy).length}/${regular(normal).length}/${regular(hard).length}), 10 unique checkpoints, 10 collidable platform-route barriers`);
