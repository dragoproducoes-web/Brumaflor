import {Player} from './src/player.js';
const p=new Player();p.unlockedWeapons={rifle:true,spread:true,rocket:true,thorn:true,arc:true,seeker:true};
const specs=[['thorn',3,24,1],['arc',4,18,3],['seeker',5,8,1]];
for(const [name,index,initial,count] of specs){p.weapon=index;p.cool=0;p.ammo[name]=initial;const shots=[];p.fire({held:k=>k==='fire'},shots,{burst(){}});if(p.ammo[name]!==initial-1)throw new Error(`${name} ammo was not consumed exactly once`);if(shots.length!==count||shots.some(s=>s.kind!==name))throw new Error(`${name} did not create the expected projectile pattern`);if(shots.some(s=>!Number.isFinite(s.vx)||!Number.isFinite(s.vy)))throw new Error(`${name} projectile direction invalid`);}
p.weapon=5;p.cool=0;p.ammo.seeker=0;const empty=[];p.fire({held:k=>k==='fire'},empty,{burst(){}});if(p.weapon!==0||empty.some(s=>s.kind==='seeker'))throw new Error('Empty seeker should safely fall back to rifle');
console.log('PASS: thorn, arc and homing seeker consume finite ammunition and fire their configured patterns; empty special ammo falls back safely');
