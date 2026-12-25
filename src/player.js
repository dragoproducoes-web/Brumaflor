import {PHYSICS as P,ROOM,VIEW} from './config.js';
import {screenToWorld} from './camera.js';
import {WEAPON_PROFILES} from './weapons.js';

export function pointerAimDirection(pointerAim, player, camera = { x: 0, y: 0, zoom: 1 }, view = VIEW) {
  if (!pointerAim || !player) return null;
  const worldPoint = screenToWorld(pointerAim, camera, view);
  const dx = worldPoint.x - (player.x + player.w / 2);
  const dy = worldPoint.y - (player.y + player.h / 2);
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared <= 100) return null;
  const length = Math.sqrt(lengthSquared);
  return { x: dx / length, y: dy / length, angle: Math.atan2(dy, dx) };
}

export class Player {
  constructor() {
    this.x=160; this.y=740; this.w=36; this.h=56; this.vx=0; this.vy=0;
    this.face=1; this.lastMoveDir=1; this.dashDir=1; this.aimY=0; this.grounded=false; this.jumps=0; this.inv=0;
    this.dash=0; this.dashCd=0; this.energy=100; this.journeyTotals={score:0,kills:0,distance:0,seconds:0,phasesCompleted:0}; this.hp=6; this.maxHp=6; this.armor=false; this.armorHp=0; this.maxArmorHp=6; this.lives=5; this.continues=0; this.killStreak=0; this.gameOver=false;
    this.anim=0; this.state='idle'; this.weapon=0;
    this.ammo={rifle:Infinity,spread:60,rocket:10,thorn:24,arc:18,seeker:8}; this.cool=0;
    this.abilities={dash:false,pulse:false,tripleJump:false};this.unlockedWeapons={rifle:true,spread:true,rocket:true,thorn:false,arc:false,seeker:false};this.aimX=1;this.aimAngle=0; this.cores=0; this.relays=0; this.score=0; this.stageProgress={};
    this.room='hub'; this.spawn={room:'hub',x:160,y:740};
    this.coyote=0; this.jumpBuffer=0; this.facingLock=0; this.fireFlash=0;
    this.dashTrail=0; this.hurtFlash=0; this.supportId=null;
    this.empCharges=2; this.maxEmpCharges=4; this.grenades=0; this.maxGrenades=5;
  }

  muzzle() {
    // Muzzle anchored to the rifle already painted into the character spritesheet.
    // The weapon art points horizontally; projectile direction still follows the full aim vector.
    const face=this.face<0?-1:1;
    return {x:this.x+this.w/2+face*23,y:this.y+this.h-48};
  }

  fire(input,shots,fx) {
    if(this.cool>0 || !input.held('fire')) return;
    const weaponNames=['rifle','spread','rocket','thorn','arc','seeker'];let name=weaponNames[this.weapon]||'rifle';
    if((name==='rocket'&&this.ammo.rocket<=0)||(name==='thorn'&&this.ammo.thorn<=0)||(name==='arc'&&this.ammo.arc<=0)||(name==='seeker'&&this.ammo.seeker<=0)||(name==='spread'&&this.ammo.spread<=0)){this.weapon=0;name='rifle';}
    const profile=WEAPON_PROFILES[name];
    if(profile.ammoCost>0)this.ammo[name]-=profile.ammoCost;
    this.cool=profile.cooldown;this.fireFlash=.09;
    const m=this.muzzle(),aim=this.aimAngle;
    for(const offset of profile.angles){
      const angle=aim+offset;
      shots.push({x:m.x,y:m.y,vx:Math.cos(angle)*profile.speed,vy:Math.sin(angle)*profile.speed,life:profile.life,damage:profile.damage,kind:name,room:this.room,radius:name==='rocket'?7:4});
    }
    fx.burst(m.x,m.y,name==='rocket'?'#ffad62':'#8df4ff',5);
  }

  update(dt,input,world,shots,fx,camera={x:0,y:0}) {
    const previousSupportId=this.supportId;
    const carried=previousSupportId?world.movers.find(m=>m.id===previousSupportId&&m.room===this.room):null;
    if(carried){this.x+=carried.dx||0;this.y+=carried.dy||0;}
    this.supportId=null;
    const dir=typeof input.axisX==='function'?input.axisX():((input.held('right')?1:0)-(input.held('left')?1:0));
    const touchAim=input.held('fire')?(input.touchAimVector||null):null;
    const aimY=touchAim?touchAim.y:Math.sign((input.held('aimDown')?1:0)-(input.held('aimUp')?1:0));
    const downFire=!!(input.held('fire')&&(input.held('aimDown')||(input.touchAxes?.y??0)>.55));
    if(downFire&&!this.downFireLatch&&this.grounded&&previousSupportId){
      const support=world.solids(this.room,this).find(q=>q.id===previousSupportId);
      const isPlatform=!!support&&(support.kind==='platform'||support.oneWay===true||support.supportsPlayer===true&&support.h<=32);
      if(isPlatform){this.dropThroughId=support.id;this.dropThroughTimer=1.2;this.supportId=null;this.grounded=false;this.vy=Math.max(this.vy,115);this.state='drop';}
    }
    this.downFireLatch=downFire;
    const aimHorizontal=touchAim?touchAim.x:(input.held('aimRight')?1:0)-(input.held('aimLeft')?1:0);
    const aimX=touchAim?touchAim.x:Math.sign(aimHorizontal||(aimY?dir:0));
    const pointerAim=!aimX&&!aimY&&input.pointerActive&&input.pointerAim?input.pointerAim:null;
    const pointerDirection=!aimX&&!aimY&&pointerAim?pointerAimDirection(pointerAim,this,camera):null;
    if(aimX||aimY){this.aimX=aimX;this.aimY=aimY;this.aimAngle=Math.atan2(aimY,aimX);}else if(pointerDirection){this.aimX=pointerDirection.x;this.aimY=pointerDirection.y;this.aimAngle=pointerDirection.angle;}else{this.aimX=this.face;this.aimY=0;this.aimAngle=this.face<0?Math.PI:0;}
    if(dir&&!this.dash){
      const accel=this.grounded?P.groundAccel:P.airAccel;
      if(this.grounded&&this.vx*dir<0){
        // Reverse input brakes first; the sprite only turns once velocity no longer carries it backward.
        this.vx+=dir*Math.min(Math.abs(this.vx),P.groundBrake*dt);
        if(Math.abs(this.vx)<10)this.vx=0;
      }else this.vx+=dir*accel*dt;
      if(!this.grounded||this.vx*dir>=-8)this.face=Math.sign(dir);
      this.lastMoveDir=Math.sign(dir);
    }else if(!dir&&!this.dash){
      // Apply friction every frame with no movement input. The old branch only ran while aiming,
      // which left the protagonist sliding indefinitely (the apparent moonwalk).
      this.vx*=Math.pow(this.grounded?P.groundFriction:P.airFriction,dt);
      if(this.grounded&&Math.abs(this.vx)<10)this.vx=0;
    }
    // Movement direction controls facing only after the reverse drift has been cancelled.
    if(!aimX&&!aimY&&!pointerAim){this.aimX=this.face;this.aimY=0;this.aimAngle=this.face<0?Math.PI:0;}
    this.vx=Math.max(-P.maxSpeed,Math.min(P.maxSpeed,this.vx));
    if(dir)this.vx=Math.max(-P.maxSpeed*Math.abs(dir),Math.min(P.maxSpeed*Math.abs(dir),this.vx));

    if(this.grounded){this.coyote=.12;this.jumps=0;}
    else this.coyote=Math.max(0,this.coyote-dt);
    if(input.edge('jump'))this.jumpBuffer=.14;
    else this.jumpBuffer=Math.max(0,this.jumpBuffer-dt);
    if(this.jumpBuffer>0&&(this.grounded||this.coyote>0||this.jumps<(this.abilities.tripleJump?3:2))){
      this.vy=this.jumps===0?P.jumpVelocity:P.airJumpVelocity;
      this.grounded=false;this.coyote=0;this.jumps++;this.jumpBuffer=0;
      fx.burst(this.x+this.w/2,this.y+this.h,'#83eaff',8);
    }

    if(input.edge('dash')&&this.dashCd<=0&&this.energy>=22){
      if(this.abilities.dash){
      this.dash=P.dashDuration;this.dashCd=P.dashCooldown;this.dashHits=new Set();this.energy-=22;
      this.dashDir=Math.sign(dir)||this.lastMoveDir||this.face||1;this.vy=0;this.vx=this.dashDir*P.dashSpeed;this.inv=Math.max(this.inv,P.dashDuration+.04);
      this.dashTrail=.24;fx.burst(this.x+this.w/2,this.y+this.h/2,'#63eaff',16);
      }
    }
    if(input.edge('switch')){const available=[0,1,2,3,4,5].filter(i=>this.unlockedWeapons[['rifle','spread','rocket','thorn','arc','seeker'][i]]);const at=available.indexOf(this.weapon);this.weapon=available[(at+1)%available.length];}
    for(let i=1;i<=6;i++)if(input.edge('weapon'+i)){const idx=i-1;if(this.unlockedWeapons[['rifle','spread','rocket','thorn','arc','seeker'][idx]])this.weapon=idx;}
    if(input.edge('emp'))fx.activateEMP?.(this,camera);
    if(input.edge('grenade'))fx.launchGrenade?.(this);
    this.fire(input,shots,fx);

    this.cool=Math.max(0,this.cool-dt);this.dashCd=Math.max(0,this.dashCd-dt);
    this.inv=Math.max(0,this.inv-dt);this.energy=Math.min(100,this.energy+13*dt);
    this.fireFlash=Math.max(0,this.fireFlash-dt);this.dashTrail=Math.max(0,this.dashTrail-dt);

    if(this.dash>0){this.dash=Math.max(0,this.dash-dt);this.vx=this.dashDir*P.dashSpeed;}
    else this.vy=Math.min(P.maxFall,this.vy+P.gravity*dt);

    const oldX=this.x,oldY=this.y;
    this.x+=this.vx*dt;this.y+=this.vy*dt;this.grounded=false;
    let solids=world.solids(this.room,this);
    if(this.dropThroughId){
      const origin=solids.find(q=>q.id===this.dropThroughId);
      if(!origin||this.y>origin.y+origin.h+1||this.dropThroughTimer<=0)this.dropThroughId=null;
      else solids=solids.filter(q=>q.id!==this.dropThroughId);
    }
    this.dropThroughTimer=Math.max(0,this.dropThroughTimer-dt);
    // Resolve vertical collision first; one-way platforms are solid only from above.
    for(const q of solids){
      const overlapX=this.x+this.w>q.x+2&&this.x<q.x+q.w-2;
      if(!overlapX)continue;
      if(oldY+this.h<=q.y+10&&this.y+this.h>=q.y&&this.vy>=0){
        this.y=q.y-this.h;this.vy=0;this.grounded=true;
        if(q.id&&(q.kind==='platform'||q.oneWay||q.supportsPlayer===true&&q.h<=32))this.supportId=q.id;
      } else if(oldY>=q.y+q.h-3&&this.y<q.y+q.h&&this.vy<0&&!(q.kind==='platform'||q.oneWay===true||q.collisionProfile==='one-way-platform'||q.collisionProfile==='semi-solid-platform'||q.supportsPlayer===true&&q.h<=32)){
        this.y=q.y+q.h;this.vy=0;
      }
    }
    // Solid gate walls and destructible blockers.
    for(const q of solids.filter(s=>s.kind==='gate'||s.kind==='wall'||s.kind==='barrier')){
      if(this.x+this.w>q.x&&this.x<q.x+q.w&&this.y+this.h>q.y&&this.y<q.y+q.h){
        if(oldX+this.w<=q.x){this.x=q.x-this.w;this.vx=0;}
        else if(oldX>=q.x+q.w){this.x=q.x+q.w;this.vx=0;}
      }
    }
    // Room edges are reserved for explicit portal transitions.
    if(this.x<0){this.x=0;this.vx=0;}
    if(this.x+this.w>ROOM.w){this.x=ROOM.w-this.w;this.vx=0;}
    if(this.y<0){this.y=0;this.vy=0;}
    if(this.y+this.h>ROOM.h){this.y=ROOM.h-this.h;this.vy=0;this.grounded=true;}

    if(this.dash>0)this.state='dash';
    else if(this.dropThroughId)this.state='drop';
    else if(!this.grounded)this.state=this.vy<0?'jump':'fall';
    else if(input.held('fire'))this.state='fire';
    else if(Math.abs(this.vx)>35)this.state='run';
    else this.state='idle';
    if(this.state==='run')this.anim+=dt*Math.min(15,8+Math.abs(this.vx)*.02);
    else if(this.state==='fire')this.anim+=dt*8;
    else if(this.state==='jump'||this.state==='fall')this.anim=0;
    else this.anim=0;
  }

  respawn(){
    this.room=this.spawn.room;this.x=this.spawn.x;this.y=this.spawn.y;
    this.vx=this.vy=0;this.hp=this.maxHp;this.armorHp=this.armor?this.maxArmorHp:0;this.inv=1.8;this.gameOver=false;this.dash=0;this.grounded=false;this.supportId=null;this.dropThroughId=null;this.dropThroughTimer=0;this.downFireLatch=false;this.justRespawned=true;this.jumps=0;this.supportId=null;
  }
}
