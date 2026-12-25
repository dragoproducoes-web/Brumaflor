import {Combat} from './src/combat.js';
let builds=0;const widths=[];
const world={
  navigationSignature:()=> 'same-world-topology',
  navigationGraph:(_room,capabilities)=>{
    builds++;widths.push([capabilities.entityWidth,capabilities.entityHeight]);
    const node={id:'floor',x:0,y:0,w:500,h:10,cx:250,edges:[]};
    return {nodes:[node],byId:new Map([[node.id,node]])};
  }
};
const combat=new Combat(world),target={x:100,y:-56,w:36,h:56};
combat.navigationPlan({room:'test',x:100,y:-46,w:24,h:46,canJump:true,speed:80},target);
combat.navigationPlan({room:'test',x:100,y:-80,w:64,h:80,canJump:true,speed:80},target);
if(builds!==2)throw new Error(`Different enemy body dimensions need distinct ballistic graphs; expected 2 builds, received ${builds}`);
if(JSON.stringify(widths)!==JSON.stringify([[24,46],[64,80]]))throw new Error(`Graph builds must receive each actor's true dimensions; got ${JSON.stringify(widths)}`);
console.log('PASS: navigation graph cache separates actors by real body dimensions used in ballistic collision checks');
