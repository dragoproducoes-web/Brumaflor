import {findNavigationRoute} from './src/navigation.js';
const a={id:'a',edges:[]},b={id:'b',edges:[]},c={id:'c',edges:[]},goal={id:'goal',edges:[]};
a.edges=[{to:'goal',distance:10,risk:1},{to:'b',distance:6,risk:.01}];b.edges=[{to:'goal',distance:6,risk:.01}];
const graph={nodes:[a,b,c,goal],byId:new Map([a,b,c,goal].map(n=>[n.id,n]))};
const route=findNavigationRoute(graph,'a','goal');
if(route.map(n=>n.id).join(',')!=='a,b,goal')throw new Error(`Route planner must weigh traversal risk instead of choosing only the first/shortest edge; got ${route.map(n=>n.id).join(',')}`);
console.log('PASS: route planner trades modest distance for a substantially safer path');
