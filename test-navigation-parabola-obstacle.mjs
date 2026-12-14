import {buildPlatformNavigationGraph} from './src/navigation.js';
const from={id:'from',x:0,y:300,w:100,h:18};
const to={id:'to',x:80,y:200,w:100,h:18};
const graph=buildPlatformNavigationGraph([from,to],{canJump:true,jumpVelocity:-500,gravity:1000,horizontalSpeed:180,entityWidth:36,entityHeight:46,blockers:[{id:'low-ceiling',x:50,y:168,w:20,h:24,blocksEnemies:true}]});
if(graph.byId.get('from').edges.some(edge=>edge.to==='to'&&edge.type==='jump'))throw new Error('A low ceiling that intersects the actual ballistic body path must block the jump even when the chord between platform centers is clear');
console.log('PASS: jump route tests the parabolic entity trajectory against obstacles');
