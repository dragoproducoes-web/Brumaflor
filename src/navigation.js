function segmentIntersectsRect(x1,y1,x2,y2,rect){
  let t0=0,t1=1;const dx=x2-x1,dy=y2-y1;
  for(const [origin,delta,min,max] of [[x1,dx,rect.x,rect.x+rect.w],[y1,dy,rect.y,rect.y+rect.h]]){
    if(Math.abs(delta)<1e-9){if(origin<min||origin>max)return false;continue;}
    let lo=(min-origin)/delta,hi=(max-origin)/delta;if(lo>hi)[lo,hi]=[hi,lo];t0=Math.max(t0,lo);t1=Math.min(t1,hi);if(t0>t1)return false;
  }
  return t1>=0&&t0<=1;
}

function rectanglesOverlap(a,b){
  return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
}

function isSupport(platform){
  if(!platform||(platform.collisionProfile==='vertical-thin'||platform.collisionProfile==='traversable-column')||platform.supportsPlayer===false||platform.blocksEnemies===false)return false;
  const floor=platform.y>=760&&platform.w>=500&&platform.h>=50;
  return floor||(platform.w>=50&&platform.h<=32);
}

/**
 * Build a directed platform graph from the movements an archetype can really execute.
 * Jump edges sample the full ballistic AABB, not a straight chord between platform centers.
 */
export function buildPlatformNavigationGraph(platforms,capabilities={}){
  const sourcePlatforms=platforms||[];
  const nodes=sourcePlatforms.filter(isSupport).map((platform,index)=>({
    id:String(platform.id??`platform-${index}`),x:platform.x,y:platform.y,w:platform.w,h:platform.h,
    cx:platform.x+platform.w/2,edges:[]
  }));
  const maxWalkGap=Number.isFinite(capabilities.maxWalkGap)?capabilities.maxWalkGap:30;
  const maxDropHeight=Number.isFinite(capabilities.maxDropHeight)?capabilities.maxDropHeight:330;
  const maxDropGap=Number.isFinite(capabilities.maxDropGap)?capabilities.maxDropGap:110;
  const canJump=capabilities.canJump===true;
  const structuralBlockers=(capabilities.blockers||[]).filter(b=>b&&b.blocksEnemies!==false&&b.h>20&&b.w>0);
  // The combat integrator treats authored platform surfaces as one-way for enemies.
  // Only structural solids block the airborne body from below. Keep this rule aligned
  // with moveGroundEnemy() so the route graph never rejects a jump the physics allows.
  const supportBlockers=sourcePlatforms.filter(p=>isSupport(p)&&p.oneWay!==true&&p.kind!=='platform'&&p.collisionProfile!=='one-way-platform'&&p.collisionProfile!=='solid-platform');
  const maxJumpGap=Number.isFinite(capabilities.maxJumpGap)?capabilities.maxJumpGap:110;
  const jumpSpeed=Math.abs(Number.isFinite(capabilities.jumpVelocity)?capabilities.jumpVelocity:690);
  const gravity=Number.isFinite(capabilities.gravity)&&capabilities.gravity>0?capabilities.gravity:980;
  const horizontalSpeed=Number.isFinite(capabilities.horizontalSpeed)&&capabilities.horizontalSpeed>0?capabilities.horizontalSpeed:330;
  const entityWidth=Math.max(8,Number.isFinite(capabilities.entityWidth)?capabilities.entityWidth:36);
  const entityHeight=Math.max(8,Number.isFinite(capabilities.entityHeight)?capabilities.entityHeight:46);
  const maxJumpHeight=Math.min(Number.isFinite(capabilities.maxJumpHeight)?capabilities.maxJumpHeight:Infinity,(jumpSpeed*jumpSpeed)/(2*gravity));
  const gapBetween=(a,b)=>Math.max(0,b.x-(a.x+a.w),a.x-(b.x+b.w));
  const edgeBlockers=(from,to)=>[...structuralBlockers,...supportBlockers].filter(b=>String(b.id)!==from.id&&String(b.id)!==to.id);
  const jumpEnvelope=(from,to,blockers)=>{
    const height=from.y-to.y;
    if(height<=22||height>maxJumpHeight)return null;
    const discriminant=jumpSpeed*jumpSpeed-2*gravity*height;
    if(discriminant<0)return null;
    const flightTime=(jumpSpeed+Math.sqrt(discriminant))/gravity;
    const centerDistance=Math.abs(to.cx-from.cx);
    const horizontalReach=horizontalSpeed*flightTime;
    if(centerDistance>horizontalReach)return null;
    const direction=Math.sign(to.cx-from.cx)||1;
    const requiredHorizontalSpeed=centerDistance/Math.max(.001,flightTime);
    const steps=Math.max(2,Math.ceil(flightTime*120));
    for(let i=1;i<=steps;i++){
      const t=flightTime*i/steps;
      const centerX=from.cx+direction*requiredHorizontalSpeed*t;
      const feetY=from.y-jumpSpeed*t+.5*gravity*t*t;
      const body={x:centerX-entityWidth/2,y:feetY-entityHeight,w:entityWidth,h:entityHeight};
      if(blockers.some(obstacle=>rectanglesOverlap(body,obstacle)))return null;
    }
    return {flightTime,horizontalReach,launchVelocity:-jumpSpeed,gravity,horizontalSpeed:requiredHorizontalSpeed,maximumHorizontalSpeed:horizontalSpeed,centerDistance};
  };

  for(let i=0;i<nodes.length;i++){
    for(let j=0;j<nodes.length;j++){
      if(i===j)continue;
      const from=nodes[i],to=nodes[j],vertical=to.y-from.y,gap=gapBetween(from,to),blockers=edgeBlockers(from,to);
      const edgeBlocked=blockers.some(b=>segmentIntersectsRect(from.cx,from.y-entityHeight/2,to.cx,to.y-entityHeight/2,b));
      if(edgeBlocked)continue;
      if(Math.abs(vertical)<=22&&gap<=maxWalkGap){
        from.edges.push({to:to.id,type:'walk',direction:Math.sign(to.cx-from.cx),distance:gap+Math.abs(to.cx-from.cx),heightDelta:vertical,gap,launchVelocity:0,gravity,horizontalSpeed,flightTime:0,requiresDash:false,risk:.02});
      }else if(vertical>22&&vertical<=maxDropHeight&&gap<=maxDropGap&&(to.x<from.x||to.x+to.w>from.x+from.w)){
        from.edges.push({to:to.id,type:'drop',direction:Math.sign(to.cx-from.cx),distance:vertical+gap+Math.abs(to.cx-from.cx),dropHeight:vertical,heightDelta:vertical,gap,launchVelocity:0,gravity,horizontalSpeed,flightTime:Math.sqrt((2*vertical)/gravity),requiresDash:false,risk:Math.min(1,.08+vertical/500)});
      }else if(canJump&&vertical<-22&&gap<=maxJumpGap){
        const envelope=jumpEnvelope(from,to,blockers);
        if(envelope)from.edges.push({to:to.id,type:'jump',direction:Math.sign(to.cx-from.cx),distance:-vertical+gap+envelope.centerDistance,heightDelta:vertical,gap,requiresDash:false,risk:Math.max(.04,.22-(envelope.horizontalReach-envelope.centerDistance)/Math.max(1,envelope.horizontalReach)*.18),...envelope});
      }
    }
  }
  return {nodes,byId:new Map(nodes.map(node=>[node.id,node]))};
}

/** Dijkstra route cost = traversal distance + a meaningful penalty for risky transitions. */
export function findNavigationRoute(graph,fromId,toId){
  if(!graph?.byId?.has(fromId)||!graph.byId.has(toId))return null;
  if(fromId===toId)return [graph.byId.get(fromId)];
  const frontier=new Set([fromId]),costs=new Map([[fromId,0]]),previous=new Map([[fromId,null]]);
  while(frontier.size){
    let current=null,best=Infinity;
    for(const id of frontier){const cost=costs.get(id)??Infinity;if(cost<best){best=cost;current=id;}}
    frontier.delete(current);
    if(current===toId){const route=[toId];let cursor=toId;while(previous.get(cursor)){cursor=previous.get(cursor).from;route.unshift(cursor);}return route.map(id=>graph.byId.get(id));}
    const node=graph.byId.get(current);
    for(const edge of node.edges){
      if(!graph.byId.has(edge.to))continue;
      const step=Math.max(1,Number(edge.distance)||1)+Math.max(0,Number(edge.risk)||0)*500;
      const nextCost=best+step;
      if(nextCost>=(costs.get(edge.to)??Infinity))continue;
      costs.set(edge.to,nextCost);previous.set(edge.to,{from:current,edge});frontier.add(edge.to);
    }
  }
  return null;
}

export function nearestNavigationNode(graph,entity,maxVerticalOffset=125){
  if(!graph?.nodes?.length||!entity)return null;
  const centerX=entity.x+entity.w/2,footY=entity.y+entity.h;
  let best=null,bestScore=Infinity;
  for(const node of graph.nodes){
    const horizontalGap=Math.max(0,node.x-centerX,centerX-(node.x+node.w));
    const verticalGap=Math.abs(footY-node.y);
    if(verticalGap>maxVerticalOffset)continue;
    const score=verticalGap*4+horizontalGap;
    if(score<bestScore){best=node;bestScore=score;}
  }
  return best;
}

export function planPlatformRoute(graph,fromEntity,targetEntity,maxVerticalOffset=125){
  const from=nearestNavigationNode(graph,fromEntity,maxVerticalOffset),target=nearestNavigationNode(graph,targetEntity,maxVerticalOffset);
  if(!from||!target)return null;
  const route=findNavigationRoute(graph,from.id,target.id);
  if(!route)return {from,target,route:null,next:null,edge:null,reachable:false};
  const next=route[1]||null,edge=next?from.edges.find(item=>item.to===next.id):null;
  return {from,target,route,next,edge,reachable:true};
}
