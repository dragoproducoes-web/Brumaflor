import {ROOM,VIEW} from './config.js';
import {ENEMY_ARCHETYPES,ENEMY_STATES} from './enemy-ai.js';
import {planPlatformRoute} from './navigation.js';
export class Combat {
  constructor(world){this.world=world;this.enemyShots=[];this.fx=[];this.time=0;this.empPulses=[];this.grenadeProjectiles=[];this.grenadePulses=[];this.nextExplosiveId=1;this.reducedFlashes=false;this.navigationGraphCache=new Map();}
  burst(x,y,color,n=10){for(let i=0;i<n;i++)this.fx.push({x,y,vx:(Math.random()-.5)*300,vy:(Math.random()-.8)*300,life:.3+Math.random()*.55,max:.85,color,size:2+Math.random()*4});}
  hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
  navigationPlan(enemy,target,actor={abilities:{}}){
    if(!this.world.navigationGraph)return null;
    const capabilities={canJump:enemy.canJump===true,jumpVelocity:enemy.jumpVelocity,gravity:enemy.jumpGravity||980,horizontalSpeed:enemy.jumpHorizontalSpeed||enemy.speed||330,maxJumpHeight:enemy.maxJumpHeight,maxJumpGap:enemy.maxJumpGap,entityWidth:enemy.w,entityHeight:enemy.h,actor};
    const key=[enemy.room,capabilities.canJump,capabilities.jumpVelocity,capabilities.gravity,capabilities.horizontalSpeed,capabilities.maxJumpHeight,capabilities.maxJumpGap,capabilities.maxWalkGap,capabilities.maxDropHeight,capabilities.maxDropGap,capabilities.entityWidth,capabilities.entityHeight].join(':');
    const signature=this.world.navigationSignature?.(enemy.room,actor)??'static';
    const cached=this.navigationGraphCache.get(key);
    let graph=cached?.signature===signature?cached.graph:null;
    if(!graph){graph=this.world.navigationGraph(enemy.room,capabilities);this.navigationGraphCache.set(key,{signature,graph});}
    return planPlatformRoute(graph,enemy,target);
  }
  moveGroundEnemy(e,dx,blockers){
    const old=e.x,next=old+dx;let resolved=next,blocked=false;
    for(const b of blockers){
      if(!(b.kind==='barrier'||b.kind==='gate'||b.kind==='wall'||b.enemyBlock||(b.blocksEnemies===true&&b.collisionProfile!=='vertical-thin'&&b.collisionProfile!=='traversable-column'&&b.h>32)))continue;
      if(e.y+e.h<=b.y+2||e.y>=b.y+b.h-2)continue;
      if(dx>0&&old+e.w<=b.x+2&&next+e.w>b.x){resolved=Math.min(resolved,b.x-e.w);e.dir=-1;blocked=true;}
      else if(dx<0&&old>=b.x+b.w-2&&next<b.x+b.w){resolved=Math.max(resolved,b.x+b.w);e.dir=1;blocked=true;}
    }
    const min=Number.isFinite(e.navigationBounds?.min)?e.navigationBounds.min:Number.isFinite(e.patrolMin)?e.patrolMin:Math.max(20,e.origin-145),max=Number.isFinite(e.navigationBounds?.max)?e.navigationBounds.max:Number.isFinite(e.patrolMax)?e.patrolMax:Math.min(ROOM.w-e.w-20,e.origin+145);
    if(resolved<min){resolved=min;e.dir=1;blocked=true;}
    if(resolved>max){resolved=max;e.dir=-1;blocked=true;}
    e.x=Math.max(20,Math.min(ROOM.w-20-e.w,resolved));
    return !blocked&&Math.abs(resolved-next)<.01;
  }
  predictiveAngle(e,p,projectileSpeed=230,leadMax=.52){
    const sx=e.x+e.w/2,sy=e.y+e.h/2,tx=p.x+p.w/2,ty=p.y+p.h/2;
    const distance=Math.hypot(tx-sx,ty-sy),lead=Math.min(leadMax,distance/Math.max(1,projectileSpeed));
    return Math.atan2((ty+(p.vy||0)*lead)-sy,(tx+(p.vx||0)*lead)-sx);
  }
  activateEMP(player,camera={x:0,y:0}){
    const charges=Math.max(0,Math.min(4,Number.isFinite(player.empCharges)?player.empCharges:2));
    if(charges<=0)return {activated:false,targets:[]};
    player.empCharges=charges-1;this.audio?.emp?.();
    const view={x:Number.isFinite(camera.x)?camera.x:0,y:Number.isFinite(camera.y)?camera.y:0,w:VIEW.w,h:VIEW.h};
    const targets=this.world.enemies.filter(e=>e.alive&&e.room===player.room&&e.x+e.w>view.x&&e.x<view.x+view.w&&e.y+e.h>view.y&&e.y<view.y+view.h);
    const affected=new Set(),center={x:player.x+player.w/2,y:player.y+player.h/2};
    for(const enemy of targets){
      if(affected.has(enemy.id))continue;
      affected.add(enemy.id);
      if(enemy.boss){
        // Boss phases may explicitly opt into EMP immunity; the warden's current phases only
        // change attack patterns, so they remain damageable unless a phase declares otherwise.
        const protectedPhase=!!(enemy.invulnerable||enemy.phaseInvulnerable||(enemy.inv||0)>0||(Array.isArray(enemy.empImmunePhases)&&enemy.empImmunePhases.includes(enemy.phase)));
        if(protectedPhase)continue;
        const fraction=enemy.id==='boss-last-signal' ? 0.30 : 0.50;
        const damage=Math.max(0,(enemy.maxHp||enemy.hp||1)*fraction);
        enemy.hp=enemy.id==='boss-last-signal'?Math.max(1,enemy.hp-damage):enemy.hp-damage;
        enemy.flash=.18;
        this.burst(enemy.x+enemy.w/2,enemy.y+enemy.h/2,'#a8f8ff',this.reducedFlashes?4:9);
        if(enemy.hp<=0)this.kill(enemy,player);
      }else this.kill(enemy,player);
    }
    const life=this.reducedFlashes ? 0.48 : 0.68;
    this.empPulses.push({id:this.nextExplosiveId++,room:player.room,x:center.x,y:center.y,age:0,life,maxLife:life,maxRadius:this.reducedFlashes?340:560,affectedIds:[...affected]});
    if(!this.reducedFlashes)this.burst(center.x,center.y,'#b9fbff',16);
    return {activated:true,targets:[...affected]};
  }
  launchGrenade(player){
    const stock=Math.max(0,Math.min(5,Number.isFinite(player.grenades)?player.grenades:0));
    if(stock<=0)return false;
    const angle=Number.isFinite(player.aimAngle)?player.aimAngle:(player.face<0?Math.PI:0);
    const speed=350;
    player.grenades=stock-1;this.audio?.grenadeLaunch?.();
    this.grenadeProjectiles.push({id:this.nextExplosiveId++,room:player.room,x:player.x+player.w/2+Math.cos(angle)*20,y:player.y+player.h/2+Math.sin(angle)*20,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-210,radius:9,fuse:1.25,age:0,bounces:0,centralDamage:48,blastRadius:160});
    return true;
  }
  detonateGrenade(grenade,player){
    const center={x:grenade.x,y:grenade.y,w:1,h:1};
    for(const enemy of this.world.enemies.filter(e=>e.alive&&e.room===grenade.room)){
      const dx=enemy.x+enemy.w/2-grenade.x,dy=enemy.y+enemy.h/2-grenade.y,distance=Math.hypot(dx,dy);
      if(distance>grenade.blastRadius||!this.lineOfSight(grenade.room,center,enemy,player))continue;
      const damage=grenade.centralDamage*(1-distance/grenade.blastRadius);
      if(damage<=0)continue;
      enemy.hp-=damage;enemy.flash=.14;
      if(enemy.hp<=0)this.kill(enemy,player);
    }
    this.audio?.grenadeExplosion?.();
    this.grenadePulses.push({id:grenade.id,x:grenade.x,y:grenade.y,age:0,life:.42,radius:grenade.blastRadius});
    this.burst(grenade.x,grenade.y,'#a9e9ff',this.reducedFlashes?6:18);
  }
  updateGrenades(dt,player){
    const maxStep=1/120,steps=Math.max(1,Math.ceil(dt/maxStep)),step=dt/steps;
    for(const grenade of this.grenadeProjectiles){
      if(grenade.fuse<=0)continue;
      for(let n=0;n<steps;n++){
        grenade.age+=step;grenade.vy=Math.min(760,grenade.vy+900*step);
        const oldX=grenade.x,oldY=grenade.y,nextX=oldX+grenade.vx*step,nextY=oldY+grenade.vy*step,r=grenade.radius;
        const solids=this.world.projectileSolids?.(grenade.room,player)||this.world.solids?.(grenade.room,player)||[];
        let collided=false;
        for(const wall of solids.filter(q=>q.room===grenade.room&&q.blocksProjectiles!==false)){
          const overlapsX=nextX+r>wall.x&&nextX-r<wall.x+wall.w;
          if(!overlapsX)continue;
          const oneWay=wall.oneWay===true||wall.collisionProfile==='one-way-platform'||wall.puzzleShelf||(!wall.collisionProfile&&wall.kind==='platform');
          if(oneWay){
            if(grenade.vy>0&&oldY+r<=wall.y+3&&nextY+r>=wall.y){
              grenade.y=wall.y-r;grenade.vy=-Math.max(48,Math.abs(grenade.vy)*.32);grenade.vx*=.76;grenade.bounces++;collided=true;break;
            }
            continue;
          }
          const overlapsY=nextY+r>wall.y&&nextY-r<wall.y+wall.h;
          if(!overlapsY)continue;
          if(oldX+r<=wall.x&&nextX+r>wall.x){grenade.x=wall.x-r;grenade.vx=-Math.abs(grenade.vx)*.56;collided=true;break;}
          if(oldX-r>=wall.x+wall.w&&nextX-r<wall.x+wall.w){grenade.x=wall.x+wall.w+r;grenade.vx=Math.abs(grenade.vx)*.56;collided=true;break;}
          if(oldY+r<=wall.y&&nextY+r>wall.y){grenade.y=wall.y-r;grenade.vy=-Math.max(42,Math.abs(grenade.vy)*.28);grenade.vx*=.72;grenade.bounces++;collided=true;break;}
          if(oldY-r>=wall.y+wall.h&&nextY-r<wall.y+wall.h){grenade.y=wall.y+wall.h+r;grenade.vy=Math.abs(grenade.vy)*.35;collided=true;break;}
        }
        if(!collided){grenade.x=nextX;grenade.y=nextY;}
        if(grenade.bounces>4&&Math.abs(grenade.vy)<55){grenade.vy=0;grenade.vx*=.94;}
      }
      grenade.fuse-=dt;
      if(grenade.fuse<=0)this.detonateGrenade(grenade,player);
    }
    this.grenadeProjectiles=this.grenadeProjectiles.filter(g=>g.fuse>0);
    for(const pulse of this.grenadePulses)pulse.age+=dt;
    this.grenadePulses=this.grenadePulses.filter(p=>p.age<p.life);
    for(const pulse of this.empPulses)pulse.age+=dt;
    this.empPulses=this.empPulses.filter(p=>p.age<p.life);
  }
  updateExplosives(dt,player){this.updateGrenades(dt,player);}
  hurt(p){if(p.inv>0)return;p.killStreak=0;const absorbed=(p.armorHp||0)>0;if(absorbed)p.armorHp=Math.max(0,p.armorHp-1);else p.hp--;p.inv=1.05;this.burst(p.x+p.w/2,p.y+25,absorbed?'#65dfff':'#ff6470',16);if(p.hp<=0){p.lives=Math.max(0,(p.lives??5)-1);if(p.lives>0)p.respawn();else if((p.continues||0)>0){p.continues--;p.lives=5;p.lastContinueUsed=true;p.respawn();}else{p.gameOver=true;p.vx=p.vy=0;}}}
  lineOfSight(room,a,b,actor=b){
    const blockers=[...(this.world.barriers||[]),...(this.world.gates||[]).filter(q=>!this.world.gateOpen(q,actor)),...(this.world.destroyables||[]).filter(q=>!q.destroyed),...(this.world.platforms||[]).filter(q=>q.room===room&&q.blocksVision!==false&&q.h>28)];
    const ax=a.x+a.w/2,ay=a.y+a.h*.48,bx=b.x+b.w/2,by=b.y+b.h*.5;
    const intersects=(rect)=>{let t0=0,t1=1;const dx=bx-ax,dy=by-ay;for(const [origin,delta,min,max] of [[ax,dx,rect.x,rect.x+rect.w],[ay,dy,rect.y,rect.y+rect.h]]){if(Math.abs(delta)<1e-9){if(origin<min||origin>max)return false;continue;}let lo=(min-origin)/delta,hi=(max-origin)/delta;if(lo>hi)[lo,hi]=[hi,lo];t0=Math.max(t0,lo);t1=Math.min(t1,hi);if(t0>t1)return false;}return t1>=0&&t0<=1;};
    return !blockers.some(q=>q.room===room&&q.h>28&&intersects(q));
  }
  updateGroundFall(e,dt,room){
    const supports=[...(this.world.platforms||[]),...(this.world.movers||[])].filter(q=>q.room===room&&q.blocksEnemies!==false&&q.collisionProfile!=='vertical-thin'&&q.collisionProfile!=='traversable-column'&&((q.h<=32&&q.w>=50)||(q.y>=760&&q.w>=500)));
    const foot=e.y+e.h,overlap=q=>e.x+e.w>q.x+2&&e.x<q.x+q.w-2;
    const grounded=(e.vy||0)>=0?supports.find(q=>overlap(q)&&Math.abs(foot-q.y)<8):null;
    if(grounded){e.y=grounded.y-e.h;e.vy=0;e.supportId=grounded.id||null;e.supportY=grounded.y;e.patrolMin=grounded.x+5;e.patrolMax=grounded.x+grounded.w-e.w-5;if(e.navigationTargetNode&&grounded.id===e.navigationTargetNode){e.navigationBounds=null;e.navigationTargetNode=null;e.navigationRoute=null;e.navigationJumpStarted=false;e.navigationJumpHorizontalSpeed=0;e.navigationJumpTarget=null;}return;}
    const previousFoot=foot;e.vy=(e.vy||0)+980*dt;const nextY=e.y+e.vy*dt,nextFoot=nextY+e.h;
    const landing=supports.filter(q=>overlap(q)&&q.y>=previousFoot-2&&q.y<=nextFoot).sort((a,b)=>a.y-b.y)[0];
    if(landing){e.y=landing.y-e.h;e.vy=0;e.supportId=landing.id||null;e.supportY=landing.y;e.patrolMin=landing.x+5;e.patrolMax=landing.x+landing.w-e.w-5;if(e.navigationTargetNode&&landing.id===e.navigationTargetNode){e.navigationBounds=null;e.navigationTargetNode=null;e.navigationRoute=null;e.navigationJumpStarted=false;e.navigationJumpHorizontalSpeed=0;e.navigationJumpTarget=null;}}
    else {e.y=nextY;if(e.y+e.h>820){e.y=820-e.h;e.vy=0;e.navigationBounds=null;e.navigationTargetNode=null;e.navigationRoute=null;}}
  }
  update(dt,p,shots){
    this.time+=dt;
    const enemies=this.world.enemies.filter(e=>e.room===p.room&&e.alive);
    const solids=this.world.solids(p.room,p);
    const projectileSolids=this.world.projectileSolids?.(p.room,p)||solids;
    const enemyBlockers=[...solids,...(this.world.enemySolids?.(p.room,p)||[])];
    for(const e of enemies){
      const stunned=(e.stunTime||0)>0;
      e.t+=dt;if(!stunned)e.fire-=dt;e.flash=Math.max(0,(e.flash||0)-dt);
      const playerX=p.x+p.w/2,playerY=p.y+p.h/2;
      const directDx=playerX-(e.x+e.w/2),directDy=playerY-(e.y+e.h/2),directDist=Math.hypot(directDx,directDy);
      const visible=this.lineOfSight(p.room,e,p),wasAlert=!!e.alert;
      const archetype=ENEMY_ARCHETYPES[e.archetype]||ENEMY_ARCHETYPES[e.type]||ENEMY_ARCHETYPES.patroller;
      const guardX=(Number.isFinite(e.origin)?e.origin:e.x)+e.w/2;
      const defenderReturning=archetype.id==='defender'&&Math.abs(playerX-guardX)>archetype.guardRadius;
      e.archetype=archetype.id;
      if(visible){e.lastSeenX=playerX;e.lastSeenY=playerY;e.lastSeenT=0;e.noticeTime=Math.min(archetype.reactionTime,(e.noticeTime||0)+dt);}
      else {if(Number.isFinite(e.lastSeenX))e.lastSeenT=(e.lastSeenT||0)+dt;e.noticeTime=Math.max(0,(e.noticeTime||0)-dt*1.5);}
      const memory=wasAlert&&Number.isFinite(e.lastSeenX)&&(e.lastSeenT||0)<1.9;
      const perception=visible&&directDist<=(wasAlert?archetype.memoryRange:archetype.perceptionRange)&&((e.noticeTime||0)>=archetype.reactionTime||directDist<90);
      e.alert=defenderReturning?false:(perception||memory);
      e.searching=defenderReturning?false:(!visible&&memory);
      if(stunned){e.stunTime=Math.max(0,e.stunTime-dt);e.aiState='stunned';}
      else if(defenderReturning)e.aiState='return';
      else if(e.searching)e.aiState='reposition';
      else if(e.alert&&visible){
        if(archetype.id==='shooter'||(archetype.id==='flyer'&&directDist<archetype.attackRange)||(archetype.id==='defender'&&e.type==='sentinel'&&directDist<archetype.attackRange))e.aiState='attack';
        else if(archetype.id==='flanker'&&directDist<archetype.attackRange)e.aiState='reposition';
        else if(archetype.id==='pursuer'&&directDist<150)e.aiState='retreat';
        else e.aiState='pursuit';
      }else if(visible&&directDist<archetype.perceptionRange)e.aiState='suspicion';
      else if(wasAlert&&!e.alert)e.aiState='return';
      else e.aiState='patrol';
      if(!ENEMY_STATES.includes(e.aiState))e.aiState='patrol';
      const flying=['drone','moth','lantern'].includes(e.type);
      if(!stunned){
      // When sight is interrupted, enemies search the last confirmed position briefly instead of
      // instantly forgetting the player or shooting through the obstacle.
      let targetX=e.searching?e.lastSeenX:playerX;
      const targetY=e.searching?e.lastSeenY:playerY;
      if(defenderReturning)targetX=guardX;
      if(archetype.id==='flanker'&&e.alert&&visible){
        if(!Number.isFinite(e.flankSide))e.flankSide=e.dir<0?1:-1;
        e.flankCooldown=(e.flankCooldown??archetype.flankSwitchInterval)-dt;
        if(e.flankCooldown<=0){e.flankSide*=-1;e.flankCooldown=archetype.flankSwitchInterval;}
        targetX=Math.max(24,Math.min(ROOM.w-24,playerX+e.flankSide*archetype.flankOffset));
      }
      const dx=targetX-(e.x+e.w/2),dy=targetY-(e.y+e.h/2),dist=Math.hypot(dx,dy);
      if(!flying&&e.alert&&(Math.abs(dy)>=80||e.navigationRoute)){
        const routeTargetX=Math.abs(dy)>=80?playerX:targetX;
        const target={x:routeTargetX-(p.w||36)/2,y:targetY-(p.h||56)/2,w:p.w||36,h:p.h||56};
        const plan=this.navigationPlan(e,target,p);
        if(plan?.reachable&&plan.edge&&plan.next){
          const direction=plan.edge.type==='drop'?(plan.next.x+plan.next.w/2<(plan.from.x+plan.from.w/2)?-1:1):Math.sign(plan.next.cx-(e.x+e.w/2));
          e.dir=direction||e.dir;e.navigationRoute=plan.route.map(node=>node.id);e.navigationTargetNode=plan.next.id;
          e.navigationBounds={min:Math.min(plan.from.x,plan.next.x)-8,max:Math.max(plan.from.x+plan.from.w,plan.next.x+plan.next.w)-e.w+8};
          if(plan.edge.type==='jump'&&Math.abs((e.y+e.h)-plan.from.y)<12&&(e.vy||0)>=0&&!e.navigationJumpStarted){e.vy=plan.edge.launchVelocity;e.navigationJumpStarted=true;e.navigationJumpHorizontalSpeed=plan.edge.horizontalSpeed;e.navigationJumpTarget=plan.next.id;}
          e.navigationBlocked=false;
        }else if(plan?.reachable===false&&!(e.vy>0)){e.navigationBounds=null;e.navigationRoute=null;e.navigationTargetNode=null;e.navigationBlocked=true;}
        // A route is retained while the enemy is falling; nearest-node matching can
        // briefly switch to the destination before the feet actually land on it.
      }else if(!flying&&!e.navigationRoute&&!(e.vy>0)){e.navigationBounds=null;e.navigationTargetNode=null;e.navigationBlocked=false;}
      if(e.type==='drone'||e.type==='moth'||e.type==='lantern'){
        if(e.alert){
          const flank=(e.strafing?1:-1)*(Math.abs(dx)<210?1:-1),flightTargetX=targetX+flank*150,flightTargetY=targetY-58;
          const vx=Math.max(-170,Math.min(170,(flightTargetX-(e.x+e.w/2))*1.25)),vy=Math.max(-125,Math.min(125,(flightTargetY-(e.y+e.h/2))*1.15));
          e.x=Math.max(24,Math.min(ROOM.w-e.w-24,e.x+vx*dt));e.y=Math.max(80,Math.min(690,e.y+vy*dt));
          e.maneuverCooldown=(e.maneuverCooldown||0)-dt;if(Math.abs(dx)<230&&e.maneuverCooldown<=0){e.strafing=!e.strafing;e.maneuverCooldown=1.1;}
        }else{
          e.x=e.origin+Math.sin(e.t*(e.type==='moth'?1.8:1.35))*(e.type==='moth'?145:105);
          e.y=e.yBase+Math.sin(e.t*(e.type==='lantern'?1.25:2.1))*(e.type==='moth'?38:22);
        }
        if(e.type==='moth'&&e.fire<=0&&e.alert&&visible){e.fire=2.0;const a=this.predictiveAngle(e,p,260);this.enemyShots.push({x:e.x+e.w/2,y:e.y+e.h/2,vx:Math.cos(a)*260,vy:Math.sin(a)*260,life:2.4,room:p.room,radius:7,acid:true});}
        if(e.type==='lantern'&&e.fire<=0&&e.alert&&visible){e.fire=2.35;const a=this.predictiveAngle(e,p,240);for(let k=-1;k<=1;k++){const angle=a+k*.19;this.enemyShots.push({x:e.x+e.w/2,y:e.y+e.h/2,vx:Math.cos(angle)*240,vy:Math.sin(angle)*240,life:2.2,room:p.room,radius:8,acid:true});}}
      } else if(e.type==='crawler'||e.type==='brute'||e.type==='skitter'||e.type==='sentinel'||e.type==='burster'){
        const sameTier=Math.abs(dy)<145;
        if(defenderReturning)e.dir=Math.sign(dx)||e.dir;
        else if(e.alert&&sameTier&&!e.navigationRoute&&!e.navigationJumpStarted&&['crawler','skitter','burster'].includes(e.type))e.dir=Math.sign(dx)||e.dir;
        const roleSpeed=e.navigationJumpStarted?e.navigationJumpHorizontalSpeed:(e.type==='brute'?57:e.type==='skitter'?156:e.type==='burster'?120:e.type==='sentinel'?34:e.alert&&sameTier?112:76);
        const speed=e.type==='sentinel'&&e.alert&&!defenderReturning?0:roleSpeed;
        this.moveGroundEnemy(e,e.dir*speed*dt,enemyBlockers);
        if(e.type==='burster'&&e.alert&&sameTier&&e.fire<=0){e.fire=1.55;e.charging=.42;e.dir=Math.sign(dx)||e.dir;}
        if(e.type==='burster'&&e.charging>0){e.charging-=dt;if(!this.moveGroundEnemy(e,e.dir*285*dt,enemyBlockers))e.charging=0;}
        if(e.type==='sentinel'&&e.alert&&dist<360&&e.fire<=0&&visible){e.fire=2.4;const base=this.predictiveAngle(e,p,175);for(let k=0;k<8;k++){const a=base+k*Math.PI/4;this.enemyShots.push({x:e.x+e.w/2,y:e.y+e.h/2,vx:Math.cos(a)*180,vy:Math.sin(a)*180,life:2.1,room:p.room,radius:6});}}
      } else if(e.type==='stalker'){
        if(e.alert&&Math.abs(dy)<190){const distance=Math.abs(dx);if(distance<185){e.dir=dx>=0?-1:1;this.moveGroundEnemy(e,e.dir*92*dt,enemyBlockers);}else if(distance>330){e.dir=Math.sign(dx)||e.dir;this.moveGroundEnemy(e,e.dir*142*dt,enemyBlockers);}else this.moveGroundEnemy(e,e.dir*24*dt,enemyBlockers);}
        else this.moveGroundEnemy(e,e.dir*62*dt,enemyBlockers);
      } else if(e.type==='burrower'){
        e.charge=(e.charge||0)-dt;
        if(e.alert&&Math.abs(dy)<170&&e.charge<=0){e.dir=Math.sign(dx)||e.dir;e.charge=1.3;e.charging=.38;}
        if(e.charging>0){e.charging-=dt;if(!this.moveGroundEnemy(e,e.dir*290*dt,enemyBlockers))e.charging=0;}
        else this.moveGroundEnemy(e,e.dir*42*dt,enemyBlockers);
      } else if(e.type==='spitter'){
        // Keep a useful firing distance and lead moving targets instead of firing at their old position.
        if(e.alert&&Math.abs(dy)<210){e.dir=Math.sign(dx)||e.dir;const distance=Math.abs(dx);if(distance<250)this.moveGroundEnemy(e,-e.dir*64*dt,enemyBlockers);else if(distance>440)this.moveGroundEnemy(e,e.dir*48*dt,enemyBlockers);}
        if(e.fire<=0&&e.alert&&visible){e.fire=2.0;const a=this.predictiveAngle(e,p,225);for(const spread of [-.075,.075])this.enemyShots.push({x:e.x+e.w/2,y:e.y+e.h/2,vx:Math.cos(a+spread)*225,vy:Math.sin(a+spread)*225,life:3,room:p.room,radius:8,acid:true});}
      } else if(e.type==='turret'||e.type==='warden'){
        e.aim=this.predictiveAngle(e,p,e.type==='warden'?300:260,.7);
        if(e.type==='warden'){
          e.phase=e.hp<=e.maxHp*.32?3:e.hp<=e.maxHp*.66?2:1;
          if(e.windup>0){e.windup-=dt;e.telegraph=Math.max(0,e.windup);if(e.windup<=0){
            const cx=e.x+e.w/2,cy=e.y+e.h*.45,phase=e.phase;
            const count=phase===1?3:phase===2?5:7,speed=phase===3?390:330;
            // Each guardian keeps a readable wind-up but changes the geometry of its attack.
            if(e.id==='boss-foundry'){
              for(let i=0;i<count;i++){const spread=(i-(count-1)/2)*(phase===3?.15:.21),a=e.aim+spread;this.enemyShots.push({x:cx,y:cy,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:3,room:p.room,radius:10,bossShot:true});}
              if(phase>=2)for(const side of [-1,1])this.enemyShots.push({x:cx,y:cy,vx:side*250,vy:-95,life:2.8,room:p.room,radius:11,bossShot:true});
            }else if(e.id==='boss-spire'){
              const base=e.aim;for(let i=0;i<count;i++){const a=base+(i-(count-1)/2)*(phase===3?.22:.29);this.enemyShots.push({x:cx,y:cy,vx:Math.cos(a)*speed*.9,vy:Math.sin(a)*speed*.9,life:3,room:p.room,radius:9,bossShot:true});}
              if(phase>=2)for(const side of [-1,1]){const a=base+side*.78;this.enemyShots.push({x:cx,y:cy,vx:Math.cos(a)*270,vy:Math.sin(a)*270,life:3,room:p.room,radius:8,bossShot:true});}
            }else{
              for(let i=0;i<count;i++){const a=e.aim+(i-(count-1)/2)*(phase===3?.17:.23);this.enemyShots.push({x:cx,y:cy,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:3,room:p.room,radius:10,bossShot:true});}
              if(phase>=2)for(let i=0;i<8;i++){const a=i*Math.PI/4+e.t*.18;this.enemyShots.push({x:cx,y:cy,vx:Math.cos(a)*235,vy:Math.sin(a)*235,life:3,room:p.room,radius:8,bossShot:true});}
            }
          }}
          else if(e.fire<=0&&dist<980&&visible){e.windup=e.phase===3?.52:.82;e.fire=e.phase===3?1.05:1.6;e.telegraph=e.windup;}
        }else if(e.fire<=0&&dist<740&&visible){e.fire=1.65;const count=dist<360?3:1;for(let i=0;i<count;i++){const a=e.aim+(i-(count-1)/2)*.1;this.enemyShots.push({x:e.x+e.w/2,y:e.y+e.h*.45,vx:Math.cos(a)*270,vy:Math.sin(a)*270,life:3,room:p.room,radius:7});}}
      }
      if(!flying&&(e.navigationRoute||(e.vy||0)>0))this.updateGroundFall(e,dt,p.room);
      if(e.type==='warden'){
        e.hover=e.yBase+Math.sin(e.t*2.4)*30;
        e.y+=(e.hover-e.y)*Math.min(1,dt*3);
        const home=e.origin+Math.sin(e.t*.62)*95;e.x+=(home-e.x)*Math.min(1,dt*.8);
      }
      } // End non-stunned movement/attack update. Gravity and contact checks continue below.
      if(p.dash>0&&this.hit(p,e)){p.dashHits=p.dashHits||new Set();if(!p.dashHits.has(e.id)){p.dashHits.add(e.id);e.hp-=3;e.stunTime=Math.max(e.stunTime||0,.32);e.flash=.12;this.burst(e.x+e.w/2,e.y+e.h/2,'#75f4ee',8);if(e.hp<=0)this.kill(e,p);}continue;}
      if(this.hit(p,e)){
        if(p.vy>100&&p.y+p.h<e.y+e.h*.45){e.hp--;p.vy=-420;this.burst(e.x+e.w/2,e.y,'#ffb36b',14);if(e.hp<=0)this.kill(e,p);else e.stunTime=Math.max(e.stunTime||0,.38);}
        else this.hurt(p);
      }
    }
    // Preserve hostile trajectories so fast projectiles can be intercepted even when they cross between frames.
    for(const hostile of this.enemyShots){hostile.prevX=hostile.x;hostile.prevY=hostile.y;}
    // Player shots collide with terrain before they can hit creatures behind walls.
    for(const b of shots){
      if(b.room!==p.room)continue;
      if(b.kind==='seeker'){const target=enemies.filter(e=>e.alive).map(e=>({e,d:Math.hypot(e.x+e.w/2-b.x,e.y+e.h/2-b.y)})).filter(v=>v.d<920).sort((a,c)=>a.d-c.d)[0];if(target){const speed=Math.hypot(b.vx,b.vy),current=Math.atan2(b.vy,b.vx),desired=Math.atan2(target.e.y+target.e.h/2-b.y,target.e.x+target.e.w/2-b.x);let delta=((desired-current+Math.PI*3)%(Math.PI*2))-Math.PI;delta=Math.max(-2.6*dt,Math.min(2.6*dt,delta));const a=current+delta;b.vx=Math.cos(a)*speed;b.vy=Math.sin(a)*speed;}}
      const oldX=b.x,oldY=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
      let intercepted=false;for(const hostile of this.enemyShots){if(hostile.life<=0)continue;const radius=(b.radius||4)+(hostile.radius||7)+3;const r0x=oldX-(hostile.prevX??hostile.x),r0y=oldY-(hostile.prevY??hostile.y);const rvx=(b.x-oldX)-hostile.vx*dt,rvy=(b.y-oldY)-hostile.vy*dt;const den=rvx*rvx+rvy*rvy;const u=den?Math.max(0,Math.min(1,-(r0x*rvx+r0y*rvy)/den)):0;const dx=r0x+rvx*u,dy=r0y+rvy*u;if(dx*dx+dy*dy<=radius*radius){hostile.life=0;b.life=0;this.burst(oldX+(b.x-oldX)*u,oldY+(b.y-oldY)*u,'#a4f8ff',9);intercepted=true;break;}}if(intercepted)continue;
      const box={x:b.x-(b.radius||4),y:b.y-(b.radius||4),w:(b.radius||4)*2,h:(b.radius||4)*2};
      const wall=projectileSolids.find(q=>q.kind!=='wall'&&this.hit(box,q));
      if(wall){b.life=0;this.burst(b.x,b.y,'#9bb9c8',4);continue;}
      const destruct=this.world.destroyables.find(d=>d.room===p.room&&!d.destroyed&&this.hit(box,d));
      if(destruct){destruct.hp-=b.damage;b.life=0;this.burst(b.x,b.y,'#e8b47b',8);if(destruct.hp<=0){destruct.destroyed=true;this.burst(destruct.x+destruct.w/2,destruct.y+destruct.h/2,'#e8b47b',28);}continue;}
      for(const e of enemies)if(e.alive&&this.hit(box,e)){
        e.hp-=b.damage;b.life=0;e.flash=.12;this.burst(b.x,b.y,b.kind==='rocket'?'#ff9c59':'#71eaff',b.kind==='rocket'?22:8);
        if(e.hp<=0)this.kill(e,p);
        break;
      }
    }
    for(const b of this.enemyShots){
      if(b.life<=0)continue; // intercepted/expired shots must not continue into player collision this frame
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
      const box={x:b.x-7,y:b.y-7,w:14,h:14};
      if(projectileSolids.some(q=>this.hit(box,q))){b.life=0;continue;}
      if(this.hit(p,box)){b.life=0;this.hurt(p);}
    }
    this.updateExplosives(dt,p);
    for(const h of this.world.hazards.filter(h=>h.room===p.room)){
      h.phase+=dt;
      if(this.hit(p,{x:h.x,y:h.y+Math.sin(h.phase*3)*3,w:h.w,h:h.h})&&p.inv<=0)this.hurt(p);
    }
    for(const f of this.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=360*dt;f.life-=dt;}
    this.fx=this.fx.filter(f=>f.life>0);
    this.enemyShots=this.enemyShots.filter(b=>b.life>0);
    for(let i=shots.length-1;i>=0;i--)if(shots[i].life<=0)shots.splice(i,1);
  }
  kill(e,p){
    // Idempotency guard: a boss hit by several projectiles in the same frame must drop one continue only.
    if(!e||e.alive===false||e._lootResolved)return false;
    e._lootResolved=true;e.alive=false;p.score+=e.type==='warden'?1500:100;
    if(!e.boss){p.killStreak=(p.killStreak||0)+1;const roll=Math.random();if(roll<.24)this.world.pickups.push({id:'loot-'+e.id+'-'+Math.floor(this.time*1000),room:e.room,x:e.x+e.w/2,y:e.y+e.h/2,type:roll<.07?'health':roll<.15?'ammo':'energy',taken:false,dropped:true,label:'ESPÓLIO'});
    }else{
      // Every boss leaves one continue. The first two bosses also unlock the campaign's authored upgrades.
      this.world.pickups.push({id:'continue-'+e.id,room:e.room,x:e.x+e.w/2,y:Math.min(760,e.y+e.h-10),type:'continue',taken:false,dropped:true,label:'CONTINUE'});
      if(e.id==='boss-foundry')this.world.pickups.push({id:'boss-reward-seeker',room:e.room,x:Math.min(ROOM.w-80,e.x+e.w/2+72),y:760,type:'weapon',weapon:'seeker',ammo:18,taken:false,dropped:true,label:'MÍSSIL GUIADO',story:'O Colosso guardava o protótipo de orientação por assinatura térmica.'});
      p.killStreak=0;
    }
    this.burst(e.x+e.w/2,e.y+e.h/2,e.type==='warden'?'#e9a6ff':'#8deaff',e.type==='warden'?48:22);
    if(p.journeyTotals){p.journeyTotals.kills=(p.journeyTotals.kills||0)+1;p.journeyTotals.score=(p.journeyTotals.score||0)+(e.type==='warden'?1500:100);}
    if(e.boss&&e.id==='boss-last-signal'){
      this.world.completed=false;
      const firstUnlock=!this.world.campaignShip?.unlocked;
      this.world.campaignShip={...(this.world.campaignShip||{}),room:'sanctum',x:4100,y:770,w:150,h:58,unlocked:true,boarded:false};
      if(firstUnlock&&p.journeyTotals)p.journeyTotals.phasesCompleted=Math.max(1,(p.journeyTotals.phasesCompleted||0)+1);
    }
    return true;
  }
}
