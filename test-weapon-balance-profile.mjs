import {WEAPON_PROFILES,weaponDps} from './src/weapons.js';
import {Player} from './src/player.js';
const expected={rifle:[1,1,.13,900,1.25],spread:[1,5,.38,690,.9],rocket:[5,1,.62,520,2.2],thorn:[2,1,.22,760,1.35],arc:[2,3,.48,620,1.05],seeker:[6,1,.72,450,3.4]};
for(const [id,values] of Object.entries(expected)){
 const p=WEAPON_PROFILES[id],actual=[p.damage,p.projectiles,p.cooldown,p.speed,p.life];
 if(actual.some((v,i)=>v!==values[i]))throw new Error(`${id} does not match the 6.3 audited profile: ${actual}`);
}
const expectedDps={rifle:7.6923076923,spread:13.1578947368,rocket:8.064516129,thorn:9.0909090909,arc:12.5,seeker:8.3333333333};
for(const [id,want] of Object.entries(expectedDps))if(Math.abs(weaponDps(id)-want)>.0001)throw new Error(`${id} DPS mismatch: ${weaponDps(id)}`);
const p=new Player();p.unlockedWeapons={rifle:true,spread:true,rocket:true,thorn:true,arc:true,seeker:true};
for(const [id,index] of Object.entries({rifle:0,spread:1,rocket:2,thorn:3,arc:4,seeker:5})){
 p.weapon=index;p.cool=0;const shots=[];p.fire({held:key=>key==='fire'},shots,{burst(){}});
 const profile=WEAPON_PROFILES[id];if(shots.length!==profile.projectiles||shots.some(s=>s.damage!==profile.damage))throw new Error(`${id} runtime fire does not follow the shared profile`);
}
console.log('PASS: six weapon profiles audited against 6.2; seeker is rebalanced to 6 damage; DPS and runtime fire use shared profiles');
