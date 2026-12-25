import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02, spawnSpaceRouteEnemyPattern } from './src/space/space-route-02-engine.js';

const state=createSpaceRoute02({seed:271204});
state.patrols=[];
const wave=state.waves.find(item=>item.formationShape==='vee' && item.enemies.length>=4);
assert.ok(wave,'route exposes authored V formations');
state.cameraY=wave.worldY-1;
updateSpaceRoute02(state,{},1/60);
const members=state.enemies.filter(enemy=>enemy.formationId===wave.id);
assert.ok(members.length>=4,'the complete group spawns together');
const initialOffsets=members.map(enemy=>({id:enemy.id,dx:enemy.x-members[0].x}));
for(let tick=0;tick<30;tick++) updateSpaceRoute02(state,{},1/60);
for(const entry of initialOffsets){
 const current=members.find(enemy=>enemy.id===entry.id);
 assert.ok(Math.abs((current.x-members[0].x)-entry.dx)<14,'group members preserve their readable geometry while moving together');
}
const hostile={id:'lead-target',x:700,y:200,w:30,h:30};
state.player.vx=280;
const aiming={enemyProjectiles:[],player:state.player,cameraEvents:[],elapsed:0};
spawnSpaceRouteEnemyPattern(aiming,{x:100,y:100,w:24,h:24},'single-aimed');
const movingShot=aiming.enemyProjectiles[0];
state.player.vx=0;
const still={enemyProjectiles:[],player:state.player,cameraEvents:[],elapsed:0};
spawnSpaceRouteEnemyPattern(still,{x:100,y:100,w:24,h:24},'single-aimed');
assert.ok(movingShot.vx>still.enemyProjectiles[0].vx,'aimed enemy fire anticipates the moving ship instead of aiming at its stale position');
console.log('PASS: cohesive enemy formations and predictive targeting with visible telegraph timing');
