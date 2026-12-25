import {buildPlatformNavigationGraph,findNavigationRoute,nearestNavigationNode} from './src/navigation.js';
const platforms=[
 {id:'upper-left',x:0,y:100,w:100,h:18},
 {id:'upper-right',x:118,y:100,w:100,h:18},
 {id:'lower',x:240,y:280,w:150,h:18},
 {id:'high',x:255,y:45,w:120,h:18},
 {id:'thin-column',x:220,y:60,w:20,h:300,collisionProfile:'vertical-thin'}
];
const walker=buildPlatformNavigationGraph(platforms,{canJump:false});
const route=findNavigationRoute(walker,'upper-left','lower');
if(route.map(n=>n.id).join(',')!=='upper-left,upper-right,lower')throw new Error('A walker must route across a walk edge and a physically reachable one-way drop');
if(findNavigationRoute(walker,'lower','high')!==null)throw new Error('An enemy without jump capability must not receive an impossible upward route');
const jumper=buildPlatformNavigationGraph(platforms,{canJump:true,jumpVelocity:-690,gravity:980,horizontalSpeed:220,maxJumpHeight:260,maxJumpGap:120});
if(!findNavigationRoute(jumper,'lower','high'))throw new Error('A jump-capable archetype must be allowed to use a reachable upward jump');
if(walker.nodes.some(n=>n.id==='thin-column'))throw new Error('Vertical thin geometry must not become a navigation support node');
const obstructed=[
 {id:'start',x:0,y:100,w:100,h:18},
 {id:'direct',x:120,y:100,w:100,h:18},
 {id:'detour-a',x:90,y:250,w:110,h:18},
 {id:'detour-b',x:205,y:250,w:110,h:18},
 {id:'goal',x:320,y:400,w:120,h:18}
];
const wall={x:110,y:65,w:20,h:70};
const detour=buildPlatformNavigationGraph(obstructed,{blockers:[wall]});
const alternate=findNavigationRoute(detour,'start','goal');
if(alternate?.map(n=>n.id).join(',')!=='start,detour-a,detour-b,goal')throw new Error('Navigation must discard an obstructed direct edge and select the available directed detour');
const located=nearestNavigationNode(walker,{x:20,y:44,w:40,h:56});
if(located?.id!=='upper-left')throw new Error('Navigation should locate the support under an entity without relying on raw X/Y pursuit');
console.log('PASS: platform graph routes walkers across reachable drops, gates jumps by capability and ignores thin vertical decor');
