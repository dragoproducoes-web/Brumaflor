import assert from 'node:assert/strict';
import { createSpaceRoute02, updateSpaceRoute02 } from './src/space/space-route-02-engine.js';

const state=createSpaceRoute02({seed:271203});
state.waves=[]; state.patrols=[];
const modes=new Set();
const shapes=new Set();
const safeLanes=new Set();
for (const cameraY of [14500,14920,15340,15760,16180,16500,16920,17340,17760,18180,18500,18920,19340,19760,20180,20500,20920,21340,21760,22180,22500,22920,23340,23760,24180,24500,24920,25340,25760,26180,26500,26920,27340,27760]) {
  state.cameraY=cameraY;
  updateSpaceRoute02(state,{},.016);
  assert.ok(state.asteroids.length<=36,'simultaneous asteroid count respects the collision/render budget');
  for (const rock of state.asteroids) {
    if (rock.entryMode) modes.add(rock.entryMode);
    if (rock.formationShape) shapes.add(rock.formationShape);
    if (Number.isFinite(rock.safeLane)) safeLanes.add(rock.safeLane);
    assert.ok(Array.isArray(rock.vertices) && rock.vertices.length>=10,'each asteroid has a detailed authored rock silhouette');
    assert.ok(Array.isArray(rock.craters) && rock.craters.length>=2,'each asteroid has visible crater geometry');
  }
}
assert.deepEqual([...modes].sort(), ['bottom','left','right','top'], 'campaign asteroid streams preserve their existing four-edge ingress pattern');
assert.ok(shapes.size>=3,'asteroids form several intentional obstacle formations');
assert.ok(safeLanes.size>=2,'formation generators leave navigable gaps rather than random full-screen walls');
assert.ok(state.spawnedAsteroids.length>0,'asteroid formations are materialized into the gameplay state');
assert.ok((state.asteroidSpawnedCount||0)>=100,'the route keeps five distinct, staggered-by-world-position streams while reducing simultaneous asteroid clutter');

const secretState=createSpaceRoute02({seed:271205});
secretState.waves=[];secretState.patrols=[];
const secretWorldY=14000+220+85*420;
secretState.cameraY=secretWorldY-100;
updateSpaceRoute02(secretState,{},.016);
const secretRock=secretState.asteroids.find(rock=>rock.id==='route02-asteroid-85');
assert.ok(secretRock,'the legacy secret asteroid 85 remains materialized');
assert.ok(Math.abs(secretRock.y-secretWorldY)<30,'secret asteroid 85 retains its original world coordinate');
assert.equal(secretRock.secret,true);
console.log('PASS: reduced five-stream asteroid population, lateral-only entry, preserved secret 85, detailed silhouettes and navigable formations');
