import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02, collectSpaceDrop, damageSpaceRoutePlayer } from './src/space/space-route-02-engine.js';

const state=createSpaceRoute02({seed:1702});
state.waves=[];state.patrols=[];
assert.deepEqual(state.escorts.units,[null,null],'no escort is present before the first elemental');
const firstPickup={id:'elemental-cislunar-resonance',kind:'space-elemental',amount:24,x:480,y:state.player.y,w:28,h:28,age:0,collected:false};
assert.equal(collectSpaceDrop(state,firstPickup),true);
const left=state.escorts.units[0];
assert.equal(left.id,'escort-1');
assert.equal(left.entrySide,'left');
assert.ok(left.x<0&&left.arrivalTimer>0,'first escort flies in from beyond the left edge');
assert.equal(state.escorts.units[1],null,'second escort remains locked until its own pickup');
for(let i=0;i<11;i++)updateSpaceRoute02(state,{},.1);
assert.ok(left.x>-10,'first escort flies into the playfield');
assert.equal(left.arrivalTimer,0,'first escort completes its flight into orbit');

const secondPickup={id:'elemental-vacuum-garden',kind:'space-elemental',amount:24,x:480,y:state.player.y,w:28,h:28,age:0,collected:false};
assert.equal(collectSpaceDrop(state,secondPickup),true);
const right=state.escorts.units[1];
assert.equal(right.id,'escort-2');
assert.equal(right.entrySide,'right');
assert.ok(right.x>960&&right.arrivalTimer>0,'second escort flies in from beyond the right edge');
for(let i=0;i<11;i++)updateSpaceRoute02(state,{},.1);
assert.equal(right.arrivalTimer,0);

const initialArmor=state.player.armor,initialHealth=state.player.health;
for(let i=0;i<4;i++){
  state.player.invulnerable=0;
  const result=damageSpaceRoutePlayer(state,1,'integration-test');
  assert.equal(result.escortAbsorbed,true,`incoming hit ${i+1} is intercepted by an arrived escort`);
  assert.equal(state.player.armor,initialArmor);
  assert.equal(state.player.health,initialHealth);
}
assert.deepEqual(state.escorts.units.map(unit=>unit.integrity),[0,0]);
state.player.invulnerable=0;
const fifth=damageSpaceRoutePlayer(state,1,'integration-test-after-escort-loss');
assert.equal(fifth.escortAbsorbed,undefined);
assert.equal(state.player.armor,initialArmor-1);

const overflowState=createSpaceRoute02({seed:1703});
assert.deepEqual(overflowState.escorts.units,[null,null]);
const energyBefore=overflowState.player.vectorEnergy;
collectSpaceDrop(overflowState,{id:'elemental-a',kind:'space-elemental',amount:24,collected:false});
collectSpaceDrop(overflowState,{id:'elemental-b',kind:'space-elemental',amount:24,collected:false});
collectSpaceDrop(overflowState,{id:'elemental-c',kind:'space-elemental',amount:24,collected:false});
assert.deepEqual(overflowState.escorts.units.map(unit=>unit?.id),['escort-1','escort-2']);
assert.equal(overflowState.escorts.overflowCount,1);
assert.equal(overflowState.player.vectorEnergy,Math.min(overflowState.player.vectorMax,energyBefore+24));
console.log('PASS: escorts are earned, fly in from opposite edges, protect only after arrival, and overflow to vector energy');
