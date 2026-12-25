import {getMapRoomInfo,getMapPortalInfo,MAP_GLYPHS} from './map-data.js';
import {getTimingDeviceState} from './world.js';
import {VIEW,ROOM,THEME} from './config.js';
import {ART_V2} from './art.js';
import {drawLayerStack,splitLayerStack} from './render/layer-stack.js';
import {TilemapChunkCache} from './render/chunk-cache.js';
import {drawQaStageMode} from './stages/qa-renderer.js';
const controlLabel=code=>({Space:'ESPAÇO',Escape:'ESC',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→'}[code]||(code?.startsWith('Numpad')?'NUM '+code.slice(6):code?.startsWith('Key')?code.slice(3):code?.startsWith('Digit')?code.slice(5):code||'—'));
export class Renderer{
 constructor(canvas){
  this.c=canvas;this.g=canvas.getContext('2d');this.images={};this.imageStatus={};this.loadedArtRooms=new Set();this.debugEnabled=false;this.layerChunkCache=new TilemapChunkCache();
  this.debugKeyHandler=e=>{if(e.code==='F3'){this.debugEnabled=!this.debugEnabled;e.preventDefault?.();}};
  globalThis.addEventListener?.('keydown',this.debugKeyHandler);
  this.load('pulseGrenade','assets/art_v6/explosives/pulse_grenade.svg');if(this.g)this.g.imageSmoothingEnabled=true;
  this.load('city','assets/environment/cidade_base.png');
  for(const id of ['hub','metro','cistern','canopy','foundry','archive','spire','nest','reactor','vault']){this.load('bg_'+id,`assets/environment/biomes/${id}.jpg`);this.load('bgfar_'+id,`assets/environment/biomes/${id}_far.jpg`);this.load('tex_'+id,`assets/environment/tiles/${id}_texture.jpg`);}
  for(let i=0;i<12;i++)this.load('pose'+i,`assets/player/clean/pose_${String(i).padStart(2,'0')}.png`);
  for(const roomId of Object.keys(ART_V2.rooms))this.preloadRoomArt(roomId);
  this.load('computaflor',ART_V2.computaflor.src);this.load('organicAtlas','assets/art_v2/platforms_foreground_atlas.png');this.load('puzzleNode','assets/art_v2/puzzles/resonance_node.svg');
  for(const id of ['crawler','drone','spitter','stalker','burrower','turret','brute','moth','skitter','sentinel','lantern','burster'])this.load('enemy_'+id,`assets/art_v2/enemies/${id}.svg`);
  for(const id of ['crawler','stalker','skitter','burrower'])this.load('enemyAnim_'+id,`assets/art_v4/enemy_animations/${id}_4frame.png`);
  for(const skin of ['forge','storm','core'])this.load('enemy_warden_'+skin,`assets/art_v2/enemies/warden_${skin}.svg`);
  // The manifest is cheap to fetch; image files are loaded only after their slot is marked ready.
  if(typeof document!=='undefined'&&typeof fetch==='function'){this.v5ArtManifestPromise=fetch('assets/art_v5/manifest.json').then(r=>r.ok?r.json():null).then(m=>this.loadV5ArtManifest(m)).catch(()=>0);}
 }
 loadV5ArtManifest(manifest){
  if(!manifest||!Array.isArray(manifest.asset_slots))return 0;
  let loaded=0;
  for(const slot of manifest.asset_slots){
   if(slot?.status!=='ready'||typeof slot.file!=='string'||!slot.file.startsWith('assets/art_v5/'))continue;
   const id=slot.biome||slot.archetype||slot.skin;let key=null,expected=null;
   const templates={
    platform_surface:'assets/art_v5/platforms/${id}/surface.png',
    platform_body:'assets/art_v5/platforms/${id}/body.png',
    platform_cap:'assets/art_v5/platforms/${id}/cap.png',
    root_support:'assets/art_v5/platforms/${id}/root_support.png',
    biome_ground:'assets/art_v5/environment/${id}/ground.png',
    biome_ceiling:'assets/art_v5/environment/${id}/ceiling.png',
    integrated_door_arch:'assets/art_v5/doors/${id}_arch.png',
    puzzle_console:'assets/art_v5/puzzles/${id}_console.png'
   };
   if(templates[slot.category]){expected=templates[slot.category].replaceAll('${id}',id||'');if(slot.file!==expected)continue;const suffix={platform_surface:'platformTop_',platform_body:'platformBody_',platform_cap:'platformCap_',root_support:'platformRoot_',biome_ground:'groundArt_',biome_ceiling:'ceilingArt_',integrated_door_arch:'doorArch_',puzzle_console:'puzzleConsole_'}[slot.category];key=suffix+id;}
   else if(slot.category==='enemy_animation_strip'||slot.category==='boss_animation_strip'){
    const match=slot.file.split('/').pop().match(/^([a-z_]+)_8frame\.png$/i);if(!match)continue;key=slot.category==='boss_animation_strip'?'enemyBossAnimV5_'+match[1].replace('warden_',''):'enemyAnimV5_'+match[1];
   }
   if(!key||this.images[key])continue;this.load(key,slot.file);loaded++;
  }
  return loaded;
 }
 load(k,src){
  const im=new Image();this.images[k]=im;this.imageStatus[k]='loading';im.decoding='async';
  this.imagePromises||={};
  let settled=false,decoding=false,resolvePromise;
  this.imagePromises[k]=new Promise(resolve=>{resolvePromise=resolve;});
  const finish=status=>{if(settled)return;settled=true;this.imageStatus[k]=status;resolvePromise(status==='ready'?im:null);};
  const finalize=async()=>{
   if(settled||decoding||!im.complete)return;
   decoding=true;
   if(!im.naturalWidth||!im.naturalHeight){finish('error');return;}
   try{if(typeof im.decode==='function')await im.decode();}
   catch{finish('error');return;}
   finish(im.complete&&im.naturalWidth>0&&im.naturalHeight>0?'ready':'error');
  };
  im.onload=()=>{void finalize();};
  im.onerror=()=>finish('error');
  im.src=src;
  if(im.complete)void finalize();
  return im;
 }
 isImageReady(key){const im=this.images[key];return this.imageStatus[key]==='ready'&&!!im?.complete&&im.naturalWidth>0&&im.naturalHeight>0;}
 drawImageSafe(key,...args){if(!this.isImageReady(key))return false;try{this.g.drawImage(this.images[key],...args);return true;}catch{this.imageStatus[key]='error';return false;}}
 preloadRoomArt(roomId){const layer=ART_V2.rooms[roomId];if(!layer||this.loadedArtRooms.has(roomId))return;this.loadedArtRooms.add(roomId);this.load('art_'+roomId,layer.src);}
 artBackground(room,cx,cy){
  const layer=ART_V2.rooms[room.id],key='art_'+room.id;
  if(!layer||!this.isImageReady(key))return false;
  const im=this.images[key],g=this.g,width=im.naturalWidth,height=im.naturalHeight;
  const maxOffset=width-VIEW.w,travel=Math.max(1,ROOM.w-VIEW.w);
  const progress=Math.max(0,Math.min(1,cx/travel));
  const x=Math.round(-maxOffset*progress),y=Math.round((VIEW.h-height)*.5-cy*layer.verticalParallax);
  g.save();g.globalAlpha=layer.alpha;const drawn=this.drawImageSafe(key,x,y);g.restore();return drawn;
 }
 rr(x,y,w,h,r,fill,stroke){const g=this.g;g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}}
 drawCaverns(room,world,theme,t){
  const g=this.g;
  for(const chamber of (world.chambers||[]).filter(c=>c.room===room.id)){
   const x=chamber.x,w=chamber.w,top=chamber.top,bottom=chamber.bottom,mid=x+w/2;
   // Broad masonry ribs frame the gallery; they live in world space and scroll with the scene.
   g.save();g.globalAlpha=.26;g.lineCap='round';g.lineJoin='round';
   g.strokeStyle='#0a1513';g.lineWidth=54;g.beginPath();g.moveTo(x+12,bottom);g.lineTo(x+12,top+185);g.quadraticCurveTo(x+18,top+8,mid,top+18);g.quadraticCurveTo(x+w-18,top+8,x+w-12,top+185);g.lineTo(x+w-12,bottom);g.stroke();
   g.globalAlpha=.22;g.strokeStyle=theme.rock||'#52604d';g.lineWidth=30;g.beginPath();g.moveTo(x+12,bottom);g.lineTo(x+12,top+185);g.quadraticCurveTo(x+18,top+8,mid,top+18);g.quadraticCurveTo(x+w-18,top+8,x+w-12,top+185);g.lineTo(x+w-12,bottom);g.stroke();
   g.globalAlpha=.3;g.strokeStyle=theme.top||'#9ab27b';g.lineWidth=5;g.beginPath();g.moveTo(x+20,top+188);g.quadraticCurveTo(x+w*.22,top+12,mid,top+30);g.quadraticCurveTo(x+w*.78,top+12,x+w-20,top+188);g.stroke();
   // Stalactites/root tendrils make the ceiling legible without creating fake collision geometry.
   for(let k=0;k<7;k++){
    const sx=x+90+k*(w-180)/6,depth=25+((k*37+Math.round(x))%58);
    g.fillStyle=k%2?'#1b2e25':'#253a2a';g.beginPath();g.moveTo(sx-11,top+27);g.lineTo(sx+2,top+27+depth);g.lineTo(sx+13,top+27);g.closePath();g.fill();
    if(k%2===0){g.strokeStyle='#688454';g.lineWidth=2;g.beginPath();g.moveTo(sx+4,top+35);g.quadraticCurveTo(sx+15,top+depth+24,sx+20,top+depth+43);g.stroke();}
   }
   // Gallery ledges are read from the real platform data; the architecture frames, never invents, a floor.
   const levels=(world.platforms||[]).filter(q=>q.room===room.id&&q.x+q.w>x&&q.x<x+w&&q.y>top+130&&q.y<bottom-30&&q.kind!=='ceiling');
   const ys=[...new Set(levels.map(q=>Math.round(q.y/24)*24))].sort((a,b)=>a-b);
   g.globalAlpha=.18;g.strokeStyle=theme.top||'#9ab27b';g.lineWidth=2;
   for(const yy of ys.slice(0,4)){g.beginPath();g.moveTo(x+32,yy);g.lineTo(x+w-32,yy);g.stroke();}
   g.restore();
  }
 }
 background(room,cx,cy,t){
  const g=this.g,th=THEME[room.theme]||THEME.city;
  g.fillStyle=th.sky;g.fillRect(0,0,VIEW.w,VIEW.h);
  const bgKey='bg_'+room.id,farKey='bgfar_'+room.id,artKey='art_'+room.id;
  const hasArt=!!ART_V2.rooms[room.id]&&this.isImageReady(artKey);
  if(this.isImageReady(farKey)){
   const offFar=(cx*.055)%VIEW.w;g.globalAlpha=hasArt ? .30 : .62;
   for(let x=-offFar-VIEW.w;x<VIEW.w*2;x+=VIEW.w)this.drawImageSafe(farKey,x,0,VIEW.w,VIEW.h);
   g.globalAlpha=1;
  }
  if(hasArt)this.artBackground(room,cx,cy);
  if(this.isImageReady(bgKey)){
   const offset=(cx*.13)%VIEW.w;g.globalAlpha=hasArt ? .14 : .76;
   for(let x=-offset-VIEW.w;x<VIEW.w*2;x+=VIEW.w)this.drawImageSafe(bgKey,x,0,VIEW.w,VIEW.h);
   g.globalAlpha=1;
  }else if(this.isImageReady('city')){
   g.globalAlpha=.18;this.drawImageSafe('city',-(cx*.12%VIEW.w),-cy*.06,VIEW.w*1.2,VIEW.h*1.1);g.globalAlpha=1;
  }
  for(let layer=0;layer<2;layer++){
   const speed=[.18,.34][layer],base=[330,440][layer];
   g.fillStyle=[th.far,th.mid][layer];g.globalAlpha=layer===0?.42:.28;
   for(let i=-2;i<13;i++){
    let x=((i*137-cx*speed)%(VIEW.w+160));if(x<-100)x+=VIEW.w+160;
    let h=70+((i*71+room.gx*19+room.gy*31+layer*43)%150);
    g.fillRect(x,base-h,35+(i*29%75),h+180);
   }
  }
  g.globalAlpha=1;g.fillStyle=th.glow;g.globalAlpha=.16;
  for(let i=0;i<26;i++){let x=(i*71-cx*.3+t*(i%3+1)*3)%(VIEW.w+20);if(x<0)x+=VIEW.w;g.beginPath();g.arc(x,(i*47+t*(i%2?4:-3))%VIEW.h,1.4+(i%3),0,Math.PI*2);g.fill();}
  g.globalAlpha=1;const grd=g.createLinearGradient(0,0,0,VIEW.h);
  grd.addColorStop(0,'#02050a16');grd.addColorStop(1,'#02050a99');g.fillStyle=grd;g.fillRect(0,0,VIEW.w,VIEW.h);
 }
  // Distant silhouettes remain as a restrained foreground depth layer.
  for(let layer=0;layer<2;layer++){const speed=[.18,.34][layer],base=[330,440][layer];g.fillStyle=[th.far,th.mid][layer];g.globalAlpha=layer===0?.42:.28;for(let i=-2;i<13;i++){let x=((i*137-cx*speed)%(VIEW.w+160));if(x<-100)x+=VIEW.w+160;let h=70+((i*71+room.gx*19+room.gy*31+layer*43)%150);g.fillRect(x,base-h,35+(i*29%75),h+180);}}g.globalAlpha=1;
  g.globalAlpha=.16;g.fillStyle=th.glow;for(let i=0;i<26;i++){let x=(i*71-cx*.3+t*(i%3+1)*3)%(VIEW.w+20);if(x<0)x+=VIEW.w;g.beginPath();g.arc(x,(i*47+t*(i%2?4:-3))%VIEW.h,1.4+(i%3),0,Math.PI*2);g.fill();}g.globalAlpha=1;const grd=g.createLinearGradient(0,0,0,VIEW.h);grd.addColorStop(0,'#02050a16');grd.addColorStop(1,'#02050a99');g.fillStyle=grd;g.fillRect(0,0,VIEW.w,VIEW.h);
 }
 tile(q,theme,platforms=[]){
  const g=this.g,colors={ground:['#263c32','#526c4a','#a6bd7b'],stone:['#35483b','#657351','#b5c58b'],metal:['#36463b','#62725a','#aab98b'],upper:['#30483d','#607755','#a9c58c'],ceiling:['#192b26','#3e5544','#829b70'],root:['#294a39','#638056','#b8cf86'],waterfloor:['#24464a','#4b7770','#9bc9a0'],lavafloor:['#3e4030','#6c7547','#d2a16a'],bridge:['#2c493b','#637b57','#b6c991'],reactor:['#394337','#6e7850','#c5b77b'],core:['#34483c','#657b5c','#c1d09a'],gate:['#25463c','#4e7963','#9de6c5'],barrier:['#263d32','#526746','#a7b97b']};
  const c=colors[q.kind]||colors.stone,ground=q.y>=ROOM.h-100&&q.h>=50,ceiling=q.kind==='ceiling',barrier=q.kind==='barrier',vertical=q.h>70&&!ground&&!ceiling;
  const roomId=q.room,topKey='platformTop_'+roomId,bodyKey='platformBody_'+roomId,capKey='platformCap_'+roomId,rootKey='platformRoot_'+roomId,groundKey='groundArt_'+roomId,ceilingKey='ceilingArt_'+roomId,topArt=this.images[topKey],bodyArt=this.images[bodyKey],capArt=this.images[capKey],rootArt=this.images[rootKey],groundArt=this.images[groundKey],ceilingArt=this.images[ceilingKey],hasSurface=this.isImageReady(topKey),hasBody=this.isImageReady(bodyKey),hasCaps=this.isImageReady(capKey),hasRoots=this.isImageReady(rootKey);
  if(ceiling){
   if(this.isImageReady(ceilingKey)){let drawn=true;for(let xx=q.x;xx<q.x+q.w;xx+=ceilingArt.naturalWidth){const sw=Math.min(ceilingArt.naturalWidth,q.x+q.w-xx);drawn=this.drawImageSafe(ceilingKey,0,0,sw,ceilingArt.naturalHeight,xx,q.y,sw,q.h+20)&&drawn;}if(drawn)return;}
   const grad=g.createLinearGradient(0,0,0,q.h+35);grad.addColorStop(0,'#111e1b');grad.addColorStop(1,c[1]);g.fillStyle=grad;g.fillRect(q.x,q.y,q.w,q.h+12);
   g.fillStyle='#1b2d25';g.beginPath();g.moveTo(q.x,q.y+q.h-5);for(let x=q.x;x<=q.x+q.w;x+=48)g.lineTo(x,q.y+q.h-5+Math.sin(x*.017)*7);g.lineTo(q.x+q.w,q.y+q.h+20);g.lineTo(q.x,q.y+q.h+20);g.closePath();g.fill();
   for(let x=q.x+90;x<q.x+q.w;x+=260){const len=18+((Math.floor(x/13)%4)*8);g.fillStyle='#27392e';g.beginPath();g.moveTo(x-8,q.y+q.h-3);g.lineTo(x,q.y+q.h+len);g.lineTo(x+10,q.y+q.h-2);g.closePath();g.fill();}
   return;
  }
  if(barrier){
   const grad=g.createLinearGradient(q.x,q.y,q.x+q.w,q.y+q.h);grad.addColorStop(0,'#182e27');grad.addColorStop(.48,c[0]);grad.addColorStop(1,'#1d3029');g.fillStyle=grad;
   g.beginPath();g.moveTo(q.x+4,q.y+12);g.lineTo(q.x+14,q.y);g.lineTo(q.x+q.w-12,q.y+5);g.lineTo(q.x+q.w,q.y+22);g.lineTo(q.x+q.w-4,q.y+q.h);g.lineTo(q.x+2,q.y+q.h-8);g.closePath();g.fill();
   g.fillStyle=c[1];g.fillRect(q.x+3,q.y+8,q.w-6,8);g.strokeStyle='#9eaf70';g.lineWidth=3;g.beginPath();g.moveTo(q.x+8,q.y+20);g.bezierCurveTo(q.x+30,q.y+70,q.x+45,q.y+95,q.x+q.w-10,q.y+q.h-5);g.stroke();
   for(let i=0;i<3;i++){const x=q.x+12+i*28;g.strokeStyle=i===1?'#7bdac1':'#87986a';g.lineWidth=2+i%2;g.beginPath();g.moveTo(x,q.y+q.h-5);g.quadraticCurveTo(x-15,q.y+q.h-45,x+8,q.y+q.h-92);g.stroke();}
   return;
  }
  if(ground||vertical){
   if(ground&&this.isImageReady(groundKey)){let drawn=true;for(let xx=q.x;xx<q.x+q.w;xx+=groundArt.naturalWidth){const sw=Math.min(groundArt.naturalWidth,q.x+q.w-xx);drawn=this.drawImageSafe(groundKey,0,0,sw,groundArt.naturalHeight,xx,q.y,sw,q.h)&&drawn;}if(drawn)return;}
   const grad=g.createLinearGradient(q.x,q.y,q.x,q.y+q.h);grad.addColorStop(0,c[1]);grad.addColorStop(.16,c[0]);grad.addColorStop(1,'#17251f');g.fillStyle=grad;g.fillRect(q.x,q.y,q.w,q.h);
   g.fillStyle=c[2];g.beginPath();g.moveTo(q.x,q.y+4);for(let x=q.x;x<=q.x+q.w;x+=34)g.lineTo(x,q.y+2+Math.sin(x*.031+q.y)*3);g.lineTo(q.x+q.w,q.y+17);g.lineTo(q.x,q.y+17);g.closePath();g.fill();
   if(ground){g.fillStyle='#263d2f';g.fillRect(q.x,q.y+17,q.w,q.h-17);for(let x=q.x+20;x<q.x+q.w;x+=95){g.strokeStyle='#8fae67';g.lineWidth=2;g.beginPath();g.moveTo(x,q.y+5);g.lineTo(x-4,q.y-2);g.moveTo(x+3,q.y+5);g.lineTo(x+8,q.y-3);g.stroke();}}
   else for(let y=q.y+25;y<q.y+q.h;y+=34){g.strokeStyle='#89a66d66';g.lineWidth=2;g.beginPath();g.moveTo(q.x+3,y);g.quadraticCurveTo(q.x+q.w*.5,y-9,q.x+q.w-3,y+4);g.stroke();}
   return;
  }
  // Suspended bridges are intentionally rare; the other ledges grow out of rock and root systems.
  const suspended=q.kind==='bridge'||q.kind==='platform';
  if(!suspended){
   const anchors=[q.x+Math.min(24,q.w*.18),q.x+q.w-Math.min(24,q.w*.18)];
   for(const ax of anchors){const below=platforms.filter(o=>o!==q&&o.x<=ax+8&&o.x+o.w>=ax-8&&o.y>=q.y+q.h+18).sort((a,b)=>a.y-b.y)[0];const targetY=below?below.y:ROOM.h-2;const reach=Math.max(24,targetY-q.y-q.h);
    if(hasRoots&&this.drawImageSafe(rootKey,0,0,rootArt.naturalWidth,rootArt.naturalHeight,ax-27,q.y+q.h-2,54,reach+2)){}else{
     g.strokeStyle='#263b2a';g.lineWidth=9;g.beginPath();g.moveTo(ax,q.y+q.h-3);g.bezierCurveTo(ax-12,q.y+q.h+reach*.34,ax+14,q.y+q.h+reach*.68,ax+((ax<q.x+q.w/2)?-7:9),q.y+q.h+reach);g.stroke();
     g.strokeStyle='#81975a';g.lineWidth=3;g.beginPath();g.moveTo(ax-3,q.y+q.h);g.quadraticCurveTo(ax+10,q.y+q.h+reach*.45,ax,q.y+q.h+reach);g.stroke();
     for(let n=0;n<3;n++){const yy=q.y+q.h+reach*(.25+n*.22);g.strokeStyle='#557846';g.lineWidth=2;g.beginPath();g.moveTo(ax,yy);g.quadraticCurveTo(ax+(n%2?18:-16),yy+7,ax+(n%2?27:-24),yy+18);g.stroke();}
    }
   }
  }
  const depth=Math.min(42,Math.max(18,q.h+18));
  if(hasBody){let drawn=true;for(let xx=q.x;xx<q.x+q.w;xx+=bodyArt.naturalWidth){const sw=Math.min(bodyArt.naturalWidth,q.x+q.w-xx);drawn=this.drawImageSafe(bodyKey,0,0,sw,bodyArt.naturalHeight,xx,q.y+8,sw,depth)&&drawn;}if(!drawn){g.fillStyle=c[0];g.fillRect(q.x,q.y+8,q.w,depth);}}else{const grad=g.createLinearGradient(q.x,q.y,q.x,q.y+depth+12);grad.addColorStop(0,c[1]);grad.addColorStop(1,'#1b2d25');g.fillStyle=grad;g.beginPath();g.moveTo(q.x,q.y+4);g.lineTo(q.x+8,q.y+10);for(let x=q.x+16;x<q.x+q.w;x+=32)g.lineTo(x,q.y+depth+Math.sin(x*.03)*5);g.lineTo(q.x+q.w-6,q.y+depth+5);g.lineTo(q.x+q.w,q.y+5);g.closePath();g.fill();}
  if(hasSurface){let drawn=true;for(let xx=q.x;xx<q.x+q.w;xx+=topArt.naturalWidth){const sw=Math.min(topArt.naturalWidth,q.x+q.w-xx);drawn=this.drawImageSafe(topKey,0,0,sw,topArt.naturalHeight,xx,q.y,sw,Math.min(18,topArt.naturalHeight))&&drawn;}if(!drawn){g.fillStyle=c[2];g.fillRect(q.x,q.y,q.w,10);}}else{g.fillStyle=c[2];g.beginPath();g.moveTo(q.x,q.y+5);for(let x=q.x;x<=q.x+q.w;x+=28)g.lineTo(x,q.y+Math.sin(x*.023)*2);g.lineTo(q.x+q.w,q.y+10);g.lineTo(q.x,q.y+10);g.closePath();g.fill();g.strokeStyle='#a8bf78';g.lineWidth=2;g.beginPath();g.moveTo(q.x+5,q.y+3);g.quadraticCurveTo(q.x+q.w*.38,q.y-5,q.x+q.w*.7,q.y+4);g.stroke();}
  if(hasCaps){if(this.drawImageSafe(capKey,0,0,capArt.naturalWidth,capArt.naturalHeight,q.x-1,q.y-1,Math.min(32,q.w/2),Math.min(40,q.h+20))){g.save();g.translate(q.x+q.w,q.y-1);g.scale(-1,1);this.drawImageSafe(capKey,0,0,capArt.naturalWidth,capArt.naturalHeight,0,0,Math.min(32,q.w/2),Math.min(40,q.h+20));g.restore();}}
  // Thin mineral seams and bioluminescent veins are accents, not industrial rails.
  for(let x=q.x+36;x<q.x+q.w-24;x+=96){g.strokeStyle='#87a16b88';g.lineWidth=1.5;g.beginPath();g.moveTo(x,q.y+11);g.lineTo(x-5,q.y+depth-5);g.stroke();if(Math.floor(x/96)%3===0){g.fillStyle='#73d9c5aa';g.beginPath();g.arc(x+8,q.y+5,2.2,0,Math.PI*2);g.fill();}}
 }
 drawPortal(portal,dest,locked,theme,nearby,t=0,enterProgress=0){
  const g=this.g,cx=portal.at,floor=portal.floorY??820,width=portal.drawWidth??328,height=portal.drawHeight??300,left=cx-width/2,top=floor-height,color=portal.color||theme.glow;
  const artKey='doorArch_'+portal.room;
  if(this.isImageReady(artKey)&&this.drawImageSafe(artKey,left,top,width,height)){}
  else{
   // The doorway is a piece of the biome's rock/root wall, anchored into the ground.
   const mass=g.createLinearGradient(left,top,left+width,floor);mass.addColorStop(0,'#14231c');mass.addColorStop(.46,theme.rock||'#435844');mass.addColorStop(1,'#17251e');
   g.fillStyle=mass;g.strokeStyle='#101b16';g.lineWidth=5;g.beginPath();
   g.moveTo(left-14,floor);g.lineTo(left-5,top+154);g.lineTo(left+20,top+91);g.lineTo(left+61,top+51);g.lineTo(cx-30,top+8);g.lineTo(cx+32,top+12);g.lineTo(left+width-54,top+55);g.lineTo(left+width+12,top+147);g.lineTo(left+width+8,floor);g.closePath();g.fill();g.stroke();
   // The opening is a dark, receding architectural passage—not a glowing oval portal marker.
   g.fillStyle='#03090c';g.beginPath();g.moveTo(cx-58,floor);g.lineTo(cx-58,top+104);g.quadraticCurveTo(cx-58,top+30,cx,top+27);g.quadraticCurveTo(cx+58,top+30,cx+58,top+104);g.lineTo(cx+58,floor);g.closePath();g.fill();
   const depth=g.createLinearGradient(cx,top+35,cx,floor);depth.addColorStop(0,'#0b171a');depth.addColorStop(.72,'#101c1a');depth.addColorStop(1,locked?'#27231d':'#14312c');g.fillStyle=depth;g.beginPath();g.moveTo(cx-42,floor);g.lineTo(cx-42,top+111);g.quadraticCurveTo(cx-42,top+48,cx,top+46);g.quadraticCurveTo(cx+42,top+48,cx+42,top+111);g.lineTo(cx+42,floor);g.closePath();g.fill();
   // Architectural arch stones follow the opening; the light is a narrow inset seam in the masonry.
   g.strokeStyle='#4c654b';g.lineWidth=26;g.lineCap='round';g.beginPath();g.moveTo(cx-63,floor-2);g.lineTo(cx-63,top+112);g.quadraticCurveTo(cx-63,top+4,cx,top+4);g.quadraticCurveTo(cx+63,top+4,cx+63,top+112);g.lineTo(cx+63,floor-2);g.stroke();
   g.strokeStyle=locked?'#a77d50':color;g.lineWidth=3;g.beginPath();g.moveTo(cx-61,floor-3);g.lineTo(cx-61,top+112);g.quadraticCurveTo(cx-61,top+17,cx,top+17);g.quadraticCurveTo(cx+61,top+17,cx+61,top+112);g.lineTo(cx+61,floor-3);g.stroke();
   // Recessed perspective seams make the doorway read as depth beyond the foreground plane.
   g.globalAlpha=.28;g.strokeStyle=theme.glow;g.lineWidth=2;g.beginPath();g.moveTo(cx-37,top+121);g.lineTo(cx-25,floor-18);g.moveTo(cx+37,top+121);g.lineTo(cx+25,floor-18);g.moveTo(cx,top+93);g.lineTo(cx,floor-22);g.stroke();g.globalAlpha=1;
   // Side buttresses and roots physically meet the ground plane and spread into the surrounding biome.
   for(const side of [-1,1]){
    const ax=cx+side*91;g.fillStyle='#293c2d';g.beginPath();g.moveTo(ax-side*18,floor);g.lineTo(ax-side*14,top+139);g.lineTo(ax+side*8,top+103);g.lineTo(ax+side*35,top+145);g.lineTo(ax+side*32,floor);g.closePath();g.fill();
    g.strokeStyle='#7b925c';g.lineWidth=6;g.beginPath();g.moveTo(cx+side*139,top+65);g.bezierCurveTo(cx+side*110,top+103,cx+side*130,top+185,cx+side*89,floor-10);g.bezierCurveTo(cx+side*72,floor-5,cx+side*44,floor-7,cx+side*28,floor+1);g.stroke();
    g.strokeStyle='#435f3e';g.lineWidth=3;g.beginPath();g.moveTo(cx+side*112,top+135);g.quadraticCurveTo(cx+side*150,top+220,cx+side*177,floor-5);g.stroke();
    for(let i=0;i<3;i++){const sx=cx+side*(76+i*28),sy=top+166+i*39;g.strokeStyle=i%2?'#61794b':'#384d36';g.lineWidth=2;g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(sx+side*17,sy+19,sx+side*10,floor-8);g.stroke();}
   }
   // A small carved destination sigil is part of the right buttress, not a floating label.
   g.fillStyle='#17251e';g.strokeStyle='#71845a';g.lineWidth=2;g.fillRect(cx+86,top+138,39,42);g.strokeRect(cx+86,top+138,39,42);g.strokeStyle=locked?'#9f7855':color;g.lineWidth=2;g.beginPath();g.moveTo(cx+105,top+146);g.lineTo(cx+115,top+159);g.lineTo(cx+105,top+172);g.lineTo(cx+95,top+159);g.closePath();g.stroke();
   // The threshold overlaps the floor visually, while the portal itself adds no collision box.
   g.fillStyle='#344a37';g.beginPath();g.moveTo(cx-78,floor-13);g.lineTo(cx-58,floor-21);g.lineTo(cx+58,floor-21);g.lineTo(cx+78,floor-13);g.lineTo(cx+68,floor-3);g.lineTo(cx-68,floor-3);g.closePath();g.fill();
   for(let side of [-1,1])for(let i=0;i<3;i++){g.fillStyle=i%2?'#60774b':'#334a36';g.beginPath();g.ellipse(cx+side*(87+i*17),floor-8,13-i*2,5,side*.16,0,Math.PI*2);g.fill();}
  }
  if(!locked){
   // A quiet inner current makes the doorway feel active without turning it into a floating UI marker.
   g.save();g.globalAlpha=.12+Math.sin(t*3.2+cx*.01)*.045;g.strokeStyle=color;g.lineWidth=3;g.beginPath();g.ellipse(cx,floor-height*.48,Math.max(22,width*.19),height*.32,0,0,Math.PI*2);g.stroke();g.globalAlpha=.28;
   for(let i=0;i<5;i++){const phase=t*1.35+i*1.256;const py=floor-28-((t*38+i*37)%Math.max(80,height-60));const px=cx+Math.sin(phase)*Math.max(12,width*.13);g.fillStyle=color;g.beginPath();g.arc(px,py,1.5+(i%2),0,Math.PI*2);g.fill();}g.restore();
  }
  if(enterProgress>0){
   const k=Math.max(0,Math.min(1,enterProgress)),midY=floor-height*.5;
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.18+.42*Math.sin(k*Math.PI*.5);
   g.strokeStyle=color;g.lineWidth=4+5*k;g.beginPath();g.ellipse(cx,midY,width*(.17+.06*k),height*(.29+.04*k),0,0,Math.PI*2);g.stroke();
   g.globalAlpha=.38*(1-k*.35);
   for(let i=0;i<10;i++){const a=t*2.2+i*Math.PI*.2,rx=width*(.24-.11*k),ry=height*(.31-.13*k);const px=cx+Math.cos(a)*rx,py=midY+Math.sin(a)*ry;g.fillStyle=color;g.beginPath();g.arc(px,py,1.7+(i%3)*.7,0,Math.PI*2);g.fill();}
   g.globalAlpha=.12+.18*k;g.fillStyle=color;g.beginPath();g.ellipse(cx,midY,width*.13,height*.22,0,0,Math.PI*2);g.fill();g.restore();
  }
  if(nearby&&!enterProgress){g.fillStyle='#f4f1de';g.font='bold 11px system-ui';g.textAlign='center';g.fillText(locked?'PASSAGEM SELADA':'INTERAGIR · '+(dest?.name||portal.to),cx,floor+21);}
  g.textAlign='left';
 }

 drawGardenPulseNetwork(puzzle,t){
  const g=this.g,devices=[...puzzle.devices].sort((a,b)=>a.index-b.index),nodes=devices.map(d=>({x:d.x,y:d.y-22}));
  g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
  for(let i=0;i<nodes.length-1;i++){const a=nodes[i],b=nodes[i+1];g.globalAlpha=.28;g.strokeStyle='#78cba1';g.lineWidth=2;g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-20,b.x,b.y);g.stroke();}
  const phase=((puzzle.phase||0)/puzzle.period)%1,segment=phase*(nodes.length-1),index=Math.min(nodes.length-2,Math.floor(segment)),k=segment-index,a=nodes[index],b=nodes[index+1];
  const px=a.x+(b.x-a.x)*k,py=a.y+(b.y-a.y)*k-Math.sin(k*Math.PI)*20;
  g.globalAlpha=.85;g.shadowBlur=18;g.shadowColor='#c4ffad';g.fillStyle='#d8ffb5';g.beginPath();g.arc(px,py,4.5,0,Math.PI*2);g.fill();
  g.globalAlpha=.42;g.strokeStyle='#adf6b8';g.lineWidth=1.5;g.beginPath();g.arc(px,py,10+Math.sin(t*5)*2,0,Math.PI*2);g.stroke();
  g.restore();
 }
 drawPuzzleDevice(puzzle,device,t,theme,nearby){
  const g=this.g,x=device.x,y=device.y;
  const timing= puzzle.kind==='timing' ? getTimingDeviceState(puzzle,device) : null;
  const active=puzzle.kind==='sequence'?puzzle.solved||device.index===puzzle.sequence[puzzle.progress]:puzzle.kind==='timing'?puzzle.solved||timing.inWindow:(device.console?false:puzzle.states[device.index]===1);
  const isGarden=puzzle.room==='canopy'&&puzzle.name==='PULSO DOS JARDINS';
  const art=this.images['puzzleConsole_'+puzzle.room]||this.images.puzzleNode;
  g.save();
  if(timing){
   const cx=x,cy=y-22,r=isGarden?29:24;
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=active?.85:.36;g.strokeStyle=active?'#c2ffd9':'#75b6a4';g.lineWidth=active?3.2:1.5;g.beginPath();g.arc(cx,cy,r,-Math.PI/2+(puzzle.window[0]/puzzle.period)*Math.PI*2,-Math.PI/2+(puzzle.window[1]/puzzle.period)*Math.PI*2);g.stroke();
   g.globalAlpha=active?.95:.58;g.strokeStyle=active?'#e5ffb8':'#4d887a';g.lineWidth=1.2;g.beginPath();g.arc(cx,cy,r+5,0,Math.PI*2);g.stroke();
   const angle=-Math.PI/2+timing.progress*Math.PI*2;const px=cx+Math.cos(angle)*(r+5),py=cy+Math.sin(angle)*(r+5);g.fillStyle=active?'#f7ffb9':'#9bdac5';g.shadowBlur=active?18:8;g.shadowColor=g.fillStyle;g.beginPath();g.arc(px,py,active?4.4:3,0,Math.PI*2);g.fill();g.restore();
  }

  // Natural stone pedestal is scenery only; the interaction is proximity-based and has no damage/collision box.
  g.fillStyle='#24392d';g.strokeStyle='#788c5b';g.lineWidth=2;g.beginPath();g.moveTo(x-35,y+17);g.lineTo(x-28,y+3);g.lineTo(x+27,y+3);g.lineTo(x+35,y+17);g.closePath();g.fill();g.stroke();
  g.fillStyle='#3b5540';g.fillRect(x-24,y+8,48,9);g.strokeStyle='#a2b87a';g.lineWidth=1;g.strokeRect(x-24,y+8,48,9);
  if(this.isImageReady('puzzleNode'))this.drawImageSafe('puzzleNode',x-30,y-56,60,64);
  else{g.shadowBlur=14;g.shadowColor=active?'#a4ffd5':theme.glow;g.fillStyle=active?'#347c69':device.console?'#493c6b':'#203d4a';g.strokeStyle=active?'#b9ffdb':device.console?'#e3bdff':theme.glow;g.lineWidth=2.5;g.beginPath();g.moveTo(x,y-43);g.bezierCurveTo(x+23,y-40,x+24,y-6,x,y+1);g.bezierCurveTo(x-24,y-6,x-23,y-40,x,y-43);g.closePath();g.fill();g.stroke();g.shadowBlur=0;g.fillStyle=active?'#fff0af':theme.glow;g.beginPath();g.arc(x,y-22,6,0,Math.PI*2);g.fill();}
  if(timing&&isGarden){
   const cx=x,cy=y-22,phase=timing.progress*Math.PI*2,petalOpen=timing.inWindow?1:.35;
   g.save();g.globalCompositeOperation='lighter';g.shadowBlur=timing.inWindow?24:8;g.shadowColor=timing.inWindow?'#b8ffbd':'#5ba98e';
   for(let petal=0;petal<6;petal++){const a=petal*Math.PI/3+phase*.12;g.save();g.translate(cx+Math.cos(a)*8,cy+Math.sin(a)*8);g.rotate(a);g.globalAlpha=timing.inWindow?.9:.32;g.fillStyle=timing.inWindow?'#b5ffb4':'#5d9c83';g.beginPath();g.ellipse(0,-8,4.2,8*petalOpen,0,0,Math.PI*2);g.fill();g.restore();}
   g.globalAlpha=timing.inWindow?.95:.48;g.fillStyle=timing.inWindow?'#f4ffc0':'#8ec9a8';g.beginPath();g.arc(cx,cy,5,0,Math.PI*2);g.fill();g.restore();
  }
  g.fillStyle='#e5efdc';g.font='bold 8px system-ui';g.textAlign='center';g.fillText(device.label,x,y+31);
  if(nearby&&!puzzle.solved){g.fillStyle='#fff3d5';g.font='bold 9px system-ui';g.fillText('INTERAGIR',x,y-48);}
  g.restore();g.textAlign='left';
 }
 draw(room,p,world,combat,shots,cx,cy,t,ui={}){const g=this.g,th=THEME[room.theme]||THEME.city;this.lastBindings=ui.bindings||this.lastBindings;this.currentRoomId=room.id;this.preloadRoomArt(room.id);for(const portal of world.portals)if(portal.room===room.id)this.preloadRoomArt(portal.to);
  const camera=ui.camera||{x:cx,y:cy,zoom:1},cameraX=Number.isFinite(camera.x)?camera.x:cx,cameraY=Number.isFinite(camera.y)?camera.y:cy,zoom=Number.isFinite(camera.zoom)&&camera.zoom>0?camera.zoom:1;
  const layerGroups=splitLayerStack(Array.isArray(ui.depthLayers)?ui.depthLayers:[]),layerAssets=ui.depthAssets||this.images,layerFrame={width:VIEW.w,height:VIEW.h};
  this.background(room,cameraX,cameraY,t);
  if(layerGroups.behindActors.length)drawLayerStack(g,layerGroups.behindActors,layerAssets,{...camera,x:cameraX,y:cameraY,zoom},layerFrame,{chunkCache:this.layerChunkCache,cacheNamespace:ui.stageId||room.id});
  g.save();if(zoom===1)g.translate(-cameraX,-cameraY);else{g.translate(VIEW.w/2,VIEW.h/2);g.scale(zoom,zoom);g.translate(-VIEW.w/2-cameraX,-VIEW.h/2-cameraY);}
  this.drawCaverns(room,world,th,t);
  // Fios, tubulações e detalhes ambientais para distinguir corredores, tetos e pisos.
  g.strokeStyle=th.glow+'55';g.lineWidth=5;g.beginPath();g.moveTo(0,90);g.bezierCurveTo(350,160,600,15,900,100);g.lineTo(4800,55);g.stroke();
  const roomPlatforms=world.platforms.filter(a=>a.room===room.id);
  for(const q of roomPlatforms)this.tile(q,th,roomPlatforms);
  for(const b of (world.barriers||[]).filter(a=>a.room===room.id))this.tile(b,th,roomPlatforms);
  for(const b of (world.enemyBarriers||[]).filter(a=>a.room===room.id)){g.save();g.globalAlpha=.74;this.tile(b,th,roomPlatforms);g.restore();}
  for(const m of world.movers.filter(a=>a.room===room.id)){this.tile(m,th);g.fillStyle='#b7e9ef';g.globalAlpha=.75;for(let i=0;i<4;i++)g.fillRect(m.x+12+i*28,m.y+7,15,3);g.globalAlpha=1;}
  for(const h of world.hazards.filter(a=>a.room===room.id)){g.fillStyle=h.type==='lava'?'#f36b42':h.type==='acid'?'#79d96d':'#d56cff';g.globalAlpha=.35+Math.sin(t*5+h.phase)*.12;g.fillRect(h.x,h.y,h.w,h.h);g.globalAlpha=1;g.fillStyle='#ffe1a0';for(let x=h.x+8;x<h.x+h.w;x+=24)g.fillRect(x,h.y-3+Math.sin(t*4+x)*3,10,3);}
  for(const d of world.destroyables.filter(a=>a.room===room.id&&!a.destroyed)){this.tile({...d,kind:'stone'},th,roomPlatforms);g.strokeStyle='#f4d19a';g.globalAlpha=.65;g.beginPath();g.moveTo(d.x+8,d.y+12);g.lineTo(d.x+d.w-10,d.y+d.h-14);g.moveTo(d.x+d.w-12,d.y+8);g.lineTo(d.x+12,d.y+d.h-10);g.stroke();g.globalAlpha=1;}
  for(const portal of world.portals.filter(a=>a.room===room.id)){
   const locked=!world.portalOpen(portal,p),dest=world.room(portal.to),nearby=Math.abs((p.x+p.w/2)-portal.at)<112;
   const enterProgress=p.state==='doorEnter'&&ui.doorPortalId===portal.id?(p.doorProgress||0):0;
   this.drawPortal(portal,dest,locked,th,nearby,t,enterProgress);
  }
  for(const gate of world.gates.filter(a=>a.room===room.id&&!world.gateOpen(a,p))){this.tile(gate,th,roomPlatforms);g.fillStyle='#80e9f4';g.font='11px system-ui';g.fillText('BLOQUEIO: '+gate.label,gate.x-30,gate.y-10);}
  for(const puzzle of world.puzzles.filter(a=>a.room===room.id)){
   if(puzzle.kind==='timing'&&puzzle.room==='canopy'&&puzzle.name==='PULSO DOS JARDINS')this.drawGardenPulseNetwork(puzzle,t);
   for(const d of puzzle.devices){const nearby=Math.hypot((p.x+p.w/2)-d.x,(p.y+p.h/2)-d.y)<102;this.drawPuzzleDevice(puzzle,d,t,th,nearby);}
   const nearDevice=puzzle.devices.find(d=>Math.abs((p.x+p.w/2)-d.x)<390);
   if(!puzzle.solved&&nearDevice){g.fillStyle='#f4e7c5';g.font='bold 11px system-ui';g.textAlign='center';g.fillText(puzzle.name+' · '+(puzzle.kind==='sequence'||puzzle.kind==='timing'?puzzle.progress+'/'+puzzle.devices.length:puzzle.kind==='circuit'?'AJUSTE AS LINHAS':'INTERAJA'),nearDevice.x,nearDevice.y-80);g.textAlign='left';}
  }
  for(const cp of world.checkpoints.filter(a=>a.room===room.id)){const device=this.images.computaflor,nearby=Math.hypot((p.x+p.w/2)-cp.x,(p.y+p.h/2)-(cp.y-25))<122;if(this.isImageReady('computaflor')){const w=ART_V2.computaflor.width,h=ART_V2.computaflor.height,pulse=(Math.sin(t*2.15+cp.x*.012)+1)*.5;g.save();g.globalAlpha=cp.active?1:.78;this.drawImageSafe('computaflor',Math.round(cp.x-w/2),ART_V2.computaflor.groundY-h);g.globalAlpha=cp.active ? 0.12+pulse*0.08 : 0.04;g.fillStyle=cp.active?'#65f1db':th.glow;g.beginPath();g.ellipse(cp.x,ART_V2.computaflor.groundY-2,27,6,0,0,Math.PI*2);g.fill();g.restore();}else{this.rr(cp.x-9,cp.y-62,18,64,6,cp.active?'#3ba99e':'#526d7d','#c9fff5');g.fillStyle=th.glow;g.beginPath();g.arc(cp.x,cp.y-64,11,0,Math.PI*2);g.fill();}if(nearby){g.save();g.textAlign='center';g.font='bold 9px system-ui';g.fillStyle='#e5fff7';g.shadowBlur=10;g.shadowColor='#65f1db';g.fillText((ui.interactKey||'I')+' · INTERAGIR / COMPUTAFLOR',cp.x,cp.y-82);g.restore();}}
  for(const it of world.pickups.filter(a=>a.room===room.id&&!a.taken&&!a.hidden)){g.save();g.translate(it.x,it.y+Math.sin(t*3)*5);g.shadowBlur=20;g.shadowColor=th.glow;g.fillStyle=it.type==='ability'?'#d18cff':it.type==='health'?'#ff7586':it.type==='core'||it.type==='secret'?'#ffd078':it.type==='weapon'?'#d69aff':'#7ce5eb';g.beginPath();g.moveTo(0,-16);g.lineTo(13,0);g.lineTo(0,16);g.lineTo(-13,0);g.fill();if(it.type==='ability'){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(0,0,20,0,Math.PI*2);g.stroke();}g.restore();if((it.type==='ability'||it.type==='secret'||it.type==='weapon'||it.type==='grenade'||it.type==='empCharge'||it.type==='armor')&&Math.abs((p.x+p.w/2)-it.x)<210){g.fillStyle='#fff0d0';g.font='bold 10px system-ui';g.textAlign='center';g.fillText(it.label,it.x,it.y-28);g.textAlign='left';}}
  for(const e of world.enemies.filter(a=>a.room===room.id&&a.alive))this.drawEnemy(e,t);
  for(const pulse of combat.empPulses||[]){const progress=Math.min(1,pulse.age/pulse.life),radius=pulse.maxRadius*progress,alpha=(1-progress)*(ui.reducedFlashes?.22:.42);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=alpha;for(let ring=0;ring<3;ring++){const r=radius*(.54+ring*.22);g.strokeStyle=ring===1?'#f4d78c':'#9afaff';g.lineWidth=ring===0?4:2;g.beginPath();g.arc(pulse.x,pulse.y,r,0,Math.PI*2);g.stroke();}g.globalAlpha=alpha*.68;g.lineWidth=1.5;for(let i=0;i<12;i++){const a=i*Math.PI/6+pulse.age*2.8,inner=radius*.64,outer=radius*(.9+(i%3)*.035);g.beginPath();g.moveTo(pulse.x+Math.cos(a)*inner,pulse.y+Math.sin(a)*inner);g.lineTo(pulse.x+Math.cos(a)*outer,pulse.y+Math.sin(a)*outer);g.stroke();}g.restore();}
  for(const pulse of combat.grenadePulses||[]){const k=Math.min(1,pulse.age/pulse.life);g.save();g.globalAlpha=(1-k)*.58;g.strokeStyle='#c1f1ff';g.lineWidth=3;g.beginPath();g.arc(pulse.x,pulse.y,pulse.radius*k,0,Math.PI*2);g.stroke();g.restore();}
  for(const b of shots){g.fillStyle=b.kind==='rocket'?'#ffae64':b.kind==='seeker'?'#d7a6ff':b.kind==='thorn'?'#b9e879':b.kind==='arc'?'#83aaff':b.kind==='spread'?'#b7fbff':'#83f5ff';g.shadowBlur=b.kind==='rocket'||b.kind==='seeker'?20:12;g.shadowColor=g.fillStyle;g.beginPath();g.ellipse(b.x,b.y,b.kind==='rocket'||b.kind==='seeker'?14:10,b.kind==='rocket'||b.kind==='seeker'?6:3,Math.atan2(b.vy,b.vx),0,Math.PI*2);g.fill();}g.shadowBlur=0;
  for(const b of combat.enemyShots){g.fillStyle='#ff596c';g.beginPath();g.arc(b.x,b.y,6,0,Math.PI*2);g.fill();}
  for(const grenade of combat.grenadeProjectiles||[]){const art=this.images.pulseGrenade;g.save();g.translate(grenade.x,grenade.y);g.rotate(Math.atan2(grenade.vy,grenade.vx));if(this.isImageReady('pulseGrenade'))this.drawImageSafe('pulseGrenade',-14,-14,28,28);else{g.fillStyle='#263d4b';g.strokeStyle='#d7edda';g.lineWidth=2;g.beginPath();g.roundRect(-10,-7,20,14,4);g.fill();g.stroke();g.fillStyle='#f4c37d';g.fillRect(-3,-9,7,3);}g.restore();}

  for(const f of combat.fx){g.globalAlpha=Math.max(0,f.life/f.max);g.fillStyle=f.color;g.fillRect(f.x,f.y,f.size,f.size);}g.globalAlpha=1;
  this.drawPlayer(p,t,ui);
  for(const pulse of combat.empPulses||[])if(!pulse.room||pulse.room===p.room)this.drawEMPPlayerCore(pulse,p,!!ui.reducedFlashes);
  this.drawForegroundDepth(room,p,t);
  if(this.debugEnabled)this.drawDebug(room,world,p,combat);
  g.restore();
  if(layerGroups.overActors.length)drawLayerStack(g,layerGroups.overActors,layerAssets,{...camera,x:cameraX,y:cameraY,zoom},layerFrame,{chunkCache:this.layerChunkCache,cacheNamespace:ui.stageId||room.id});
  this.hud(room,p,ui,world);
 }
 drawEMPPlayerCore(pulse,player,reducedFlashes=false){
  const age=Number(pulse?.age);
  if(!Number.isFinite(age)||age<0||age>=.24||!player)return;
  const g=this.g,fade=1-age/.24,x=player.x+player.w/2,y=player.y+player.h*.52;
  const intensity=fade*(reducedFlashes?.16:.38),radius=7+age*26;
  g.save();g.globalCompositeOperation='lighter';
  g.globalAlpha=intensity;g.fillStyle='#e8ffff';g.beginPath();g.arc(x,y,Math.max(3,5-age*5),0,Math.PI*2);g.fill();
  g.globalAlpha=intensity*.72;g.strokeStyle='#8cf3ff';g.lineWidth=2.5;g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.stroke();
  g.globalAlpha=intensity*.38;g.strokeStyle='#f6dfa0';g.lineWidth=1.2;g.beginPath();g.arc(x,y,radius*1.55,0,Math.PI*2);g.stroke();
  g.restore();
 }
 drawEnemyRig(e,phase,walk,wing,boss){
  const g=this.g,flying=['drone','moth','lantern'].includes(e.type)||boss,legCount=e.type==='brute'||boss?4:e.type==='crawler'||e.type==='skitter'||e.type==='burrower'?6:4;
  g.save();g.lineCap='round';g.lineJoin='round';
  const glow=e.type==='moth'?'#cda5ff':e.type==='burster'?'#ffa27a':e.type==='spitter'?'#9ce0a0':boss?(e.skin==='forge'?'#ffad75':e.skin==='storm'?'#a9caff':'#e4aaff'):'#83d9d1';
  if(flying){for(const side of [-1,1]){g.save();g.rotate(side*wing*.10);g.fillStyle=glow+'55';g.strokeStyle=glow;g.lineWidth=2;g.beginPath();g.moveTo(side*e.w*.22,-e.h*.08);g.quadraticCurveTo(side*e.w*.62,-e.h*.7,side*e.w*.75,-e.h*.18);g.quadraticCurveTo(side*e.w*.55,e.h*.06,side*e.w*.22,e.h*.08);g.closePath();g.fill();g.stroke();g.restore();}}
  else {for(let i=0;i<legCount;i++){const side=i<legCount/2?-1:1,slot=i%(legCount/2),baseX=side*(e.w*.18+slot*e.w*.12),swing=Math.sin(phase*10+i*Math.PI*.85)*7;g.strokeStyle=i%2?glow:'#7f9668';g.lineWidth=boss?5:2.5;g.beginPath();g.moveTo(baseX,-e.h*.02);g.quadraticCurveTo(baseX+side*9+swing*.25,e.h*.18,baseX+side*15+swing,e.h*.37);g.lineTo(baseX+side*19-swing*.4,e.h*.47);g.stroke();g.fillStyle=glow;g.beginPath();g.arc(baseX+side*19-swing*.4,e.h*.47,2.3,0,Math.PI*2);g.fill();}}
  // Breathing plates, feelers and a moving core make the sprite read as alive rather than a static decal.
  const breath=1+Math.sin(phase*4.2)*.025;g.strokeStyle=glow;g.lineWidth=boss?3:1.8;g.globalAlpha=.85;g.beginPath();g.moveTo(-e.w*.15,-e.h*.27);g.quadraticCurveTo(-e.w*.32,-e.h*.52,-e.w*.18,-e.h*.62);g.moveTo(e.w*.15,-e.h*.27);g.quadraticCurveTo(e.w*.32,-e.h*.52,e.w*.18,-e.h*.62);g.stroke();g.globalAlpha=.95;g.fillStyle=glow;g.shadowBlur=12;g.shadowColor=glow;g.beginPath();g.ellipse(0,0,e.w*.08*breath,e.h*.07/breath,phase*.3,0,Math.PI*2);g.fill();g.shadowBlur=0;
  if(boss&&e.telegraph>0){g.globalAlpha=.42;g.strokeStyle='#fff0af';g.lineWidth=3;g.beginPath();g.arc(0,0,e.w*.7+Math.sin(phase*27)*7,0,Math.PI*2);g.stroke();}
  g.restore();
 }
 drawEnemy(e,t){const g=this.g,phase=e.t||t,bob=Math.sin(phase*5)*2;const boss=e.type==='warden';const sprite=this.images[boss?'enemy_warden_'+(e.skin||'core'):'enemy_'+e.type],animSprite=!boss?this.images['enemyAnim_'+e.type]:null,v5Sprite=this.images[boss?'enemyBossAnimV5_'+(e.skin||'core'):'enemyAnimV5_'+e.type],hasV5=!!(v5Sprite?.complete&&v5Sprite.naturalWidth>=2048&&v5Sprite.naturalHeight>=256),hasAnim=!!(animSprite?.complete&&animSprite.naturalWidth>=1536&&animSprite.naturalHeight>=256),hasSprite=!!(sprite?.complete&&sprite.naturalWidth);
  if(hasV5||hasAnim||hasSprite){g.save();g.globalAlpha=e.flash>0?.62:1;g.translate(e.x+e.w/2,e.y+e.h/2+bob);if(e.dir<0)g.scale(-1,1);const sw=e.w*((hasV5||hasAnim)?1.72:boss?1:1.36),sh=e.h*((hasV5||hasAnim)?1.55:boss?1:1.36);if(hasV5){const frame=Math.floor((phase*7.5)%8);g.drawImage(v5Sprite,frame*256,0,256,256,-sw/2,-sh/2,sw,sh);}else if(hasAnim){const frame=Math.floor((phase*7.5)%4);g.drawImage(animSprite,frame*384,0,384,256,-sw/2,-sh/2,sw,sh);}else g.drawImage(sprite,-sw/2,-sh/2,sw,sh);g.restore();if(e.hp<e.maxHp||boss){this.rr(e.x+5,e.y-17,e.w-10,5,2,'#17251e','#b3d8bd');this.rr(e.x+5,e.y-17,(e.w-10)*e.hp/e.maxHp,5,2,boss?'#df9fff':'#7fe5c8');}if(boss){g.fillStyle='#fff0ce';g.font='bold 10px system-ui';g.textAlign='center';g.fillText(e.bossName||'GUARDIÃO',e.x+e.w/2,e.y-26);g.textAlign='left';}return;}
  // Asset-load fallback is deliberately limited to the brief before the real SVG loads or if it fails.
  g.save();g.translate(e.x+e.w/2,e.y+e.h/2+bob);if(e.dir<0)g.scale(-1,1);if(e.flash>0)g.globalAlpha=.55+Math.sin(t*80)*.35;
  if(boss){const skin=e.skin||'core',col=skin==='forge'?'#ff9b59':skin==='storm'?'#a9caff':'#e3a0ff';g.shadowBlur=e.telegraph>0?32:18;g.shadowColor=col;g.fillStyle=skin==='forge'?'#59352e':skin==='storm'?'#303a5e':'#342642';g.strokeStyle=col;g.lineWidth=4;g.beginPath();g.moveTo(-e.w*.48,-e.h*.08);g.lineTo(-e.w*.34,-e.h*.55);g.lineTo(-e.w*.12,-e.h*.36);g.lineTo(0,-e.h*.72);g.lineTo(e.w*.16,-e.h*.36);g.lineTo(e.w*.4,-e.h*.56);g.lineTo(e.w*.5,-e.h*.08);g.lineTo(e.w*.34,e.h*.46);g.lineTo(0,e.h*.58);g.lineTo(-e.w*.34,e.h*.46);g.closePath();g.fill();g.stroke();g.shadowBlur=0;g.fillStyle=col;g.fillRect(-e.w*.2,-5,e.w*.4,7);if(e.telegraph>0){g.globalAlpha=.45;g.strokeStyle='#fff0a5';g.lineWidth=3;g.beginPath();g.arc(0,0,e.w*.72+Math.sin(t*28)*8,0,Math.PI*2);g.stroke();}}
  else {const palette={crawler:['#3b5662','#a7d7df'],drone:['#34324d','#c4a7ff'],spitter:['#315b4e','#9ce0a0'],stalker:['#3c5360','#a4d5e4'],burrower:['#574b38','#d7b77a'],turret:['#45536b','#9bcbd2'],brute:['#574047','#d28d83'],moth:['#492f66','#dba9ff'],skitter:['#344b50','#b0e3ce'],sentinel:['#4a465e','#f0c98b'],lantern:['#57436a','#ffd28b'],burster:['#5a3d38','#ff9b74']};const [body,glow]=palette[e.type]||palette.crawler;g.shadowBlur=8;g.shadowColor=glow;g.fillStyle=body;g.strokeStyle=glow;g.lineWidth=2;g.beginPath();g.ellipse(0,0,e.w*.46,e.h*.35,0,0,Math.PI*2);g.fill();g.stroke();g.shadowBlur=0;g.fillStyle=glow;g.beginPath();g.arc(e.w*.17,-e.h*.05,4,0,Math.PI*2);g.fill();}
  g.restore();if(e.hp<e.maxHp||boss){this.rr(e.x+5,e.y-17,e.w-10,5,2,'#17251e','#b3d8bd');this.rr(e.x+5,e.y-17,(e.w-10)*e.hp/e.maxHp,5,2,boss?'#df9fff':'#7fe5c8');}if(boss){g.fillStyle='#fff0ce';g.font='bold 10px system-ui';g.textAlign='center';g.fillText(e.bossName||'GUARDIÃO',e.x+e.w/2,e.y-26);g.textAlign='left';}
 }
 drawDebug(room,world,player,combat){
  const g=this.g;g.save();g.globalAlpha=.9;g.lineWidth=1.5;g.setLineDash([5,4]);
  for(const q of world.platforms.filter(item=>item.room===room.id)){
   g.strokeStyle=(q.collisionProfile==='vertical-thin'||q.collisionProfile==='traversable-column')?'#39d9ff':q.supportsPlayer===false?'#e8a3ff':q.h>32?'#ff8c78':'#8df5a8';g.strokeRect(q.x,q.y,q.w,q.h);
  }
  for(const q of [...(world.barriers||[]),...(world.enemyBarriers||[]),...(world.destroyables||[]).filter(item=>!item.destroyed)])if(q.room===room.id){g.strokeStyle='#ff536f';g.strokeRect(q.x,q.y,q.w,q.h);}
  g.setLineDash([]);g.strokeStyle='#ffe38a';g.strokeRect(player.x,player.y,player.w,player.h);
  for(const e of world.enemies.filter(item=>item.room===room.id&&item.alive)){g.strokeStyle=e.boss?'#ff9ee8':'#ff8c78';g.strokeRect(e.x,e.y,e.w,e.h);}
  for(const shot of combat.enemyShots||[]){g.strokeStyle='#ff536f';g.strokeRect(shot.x-(shot.radius||6),shot.y-(shot.radius||6),(shot.radius||6)*2,(shot.radius||6)*2);}
  g.globalAlpha=1;g.fillStyle='#c7f4ff';g.font='bold 10px monospace';g.fillText('DEBUG F3 · HITBOXES E CLASSES DE COLISÃO',player.x,player.y-24);g.restore();
 }

 drawPlayer(p,t,ui){
  const g=this.g;let idx=4;
  if(p.state==='run')idx=Math.floor(p.anim)%4;
  else if(p.state==='fire')idx=4+Math.floor(p.anim)%4;
  else if(p.state==='dash')idx=8;
  else if(p.state==='jump')idx=9;
  else if(p.state==='fall'||p.state==='drop')idx=10;
  else if(p.state==='hurt')idx=11;
  else if(p.state==='doorEnter')idx=Math.floor(p.anim)%4;
  const requestedKey='pose'+idx;
  const spriteKey=this.isImageReady(requestedKey)?requestedKey:this.isImageReady('pose4')?'pose4':null;
  g.save();
  if(p.inv>0&&Math.floor(t*18)%2===0)g.globalAlpha=.4;
  const doorProgress=p.state==='doorEnter'?Math.max(0,Math.min(1,p.doorProgress||0)):0;
  g.translate(p.x+p.w/2,p.y+p.h);
  if(p.state==='doorEnter'){const pull=doorProgress*doorProgress*(3-2*doorProgress);g.translate(0,-pull*19-Math.sin(doorProgress*Math.PI)*5);g.rotate(Math.sin(doorProgress*Math.PI)*-.10);g.scale(1-pull*.58,1-pull*.48);g.globalAlpha*=1-pull*.94;}
  if(p.face<0)g.scale(-1,1);
  if(p.dashTrail>0&&p.state!=='doorEnter'){
   const localDir=(p.dashDir||p.face)*(p.face<0?-1:1),tail=-localDir;
   g.save();g.globalAlpha=Math.min(.55,p.dashTrail*2.1);g.lineCap='round';
   for(let i=0;i<4;i++){const y=-18-i*9,back=tail*(24+i*10),length=20+(i%2)*12;g.strokeStyle=i===0?'#c3fbff':i%2?'#65ddec':'#4c9ec1';g.lineWidth=4-i*.65;g.beginPath();g.moveTo(back,y);g.lineTo(back+tail*length,y+(i-1.5)*2);g.stroke();}
   g.restore();
  }
  if(!spriteKey||!this.drawImageSafe(spriteKey,-31,-69,62,69))this.drawPlayerFallback();
  g.restore();
 }
 drawPlayerFallback(){
  const g=this.g;g.save();g.lineJoin='round';g.lineCap='round';
  g.fillStyle='#243b4d';g.strokeStyle='#b7e8df';g.lineWidth=2;
  g.beginPath();g.moveTo(-12,-44);g.lineTo(-16,-32);g.lineTo(-13,-11);g.lineTo(-7,-7);g.lineTo(-5,-2);g.lineTo(5,-2);g.lineTo(7,-7);g.lineTo(13,-11);g.lineTo(16,-32);g.lineTo(12,-44);g.closePath();g.fill();g.stroke();
  g.fillStyle='#395b6b';g.strokeStyle='#bfece5';
  g.beginPath();g.ellipse(0,-53,14,16,0,0,Math.PI*2);g.fill();g.stroke();
  g.fillStyle='#102b42';g.strokeStyle='#75e7df';g.lineWidth=1.5;
  g.beginPath();g.ellipse(0,-54,10,8,0,0,Math.PI*2);g.fill();g.stroke();
  g.fillStyle='#d8c58e';g.beginPath();g.arc(0,-54,2,0,Math.PI*2);g.fill();
  g.strokeStyle='#bfece5';g.lineWidth=4;
  g.beginPath();g.moveTo(-13,-36);g.lineTo(-20,-22);g.lineTo(-17,-16);g.moveTo(13,-36);g.lineTo(20,-22);g.lineTo(17,-16);g.stroke();
  g.fillStyle='#172b3b';g.strokeStyle='#8eddd6';g.lineWidth=1.5;
  g.beginPath();g.moveTo(-10,-8);g.lineTo(-9,0);g.lineTo(-2,0);g.lineTo(-2,-8);g.closePath();g.fill();g.stroke();
  g.beginPath();g.moveTo(2,-8);g.lineTo(2,0);g.lineTo(9,0);g.lineTo(10,-8);g.closePath();g.fill();g.stroke();
  g.fillStyle='#9ce9df';g.fillRect(-8,-42,16,2);g.restore();
 }
 hud(room,p,ui,world){
  const g=this.g;
  // Compact status clusters retain the same information while opening more of the playfield.
  this.rr(10,8,166,52,6,'#07101dba','#536f8266');
  g.fillStyle='#f3d5a0';g.font='bold 8px system-ui';g.fillText('HP',17,19);
  const count=Math.max(1,p.maxHp||6),gap=3,cell=9;
  for(let i=0;i<count;i++){
   const color=i<(p.armorHp||0)?'#55d8f4':i<p.hp?'#ec596b':'#384554';
   g.fillStyle=color;g.fillRect(17+i*(cell+gap),24,cell,cell);g.strokeStyle='#ffffff55';g.lineWidth=.7;g.strokeRect(17+i*(cell+gap),24,cell,cell);
  }
  g.fillStyle='#d8e5eb';g.font='bold 7px system-ui';g.fillText(`VIDAS ${p.lives??5} · CONT. ${p.continues??0}`,17,43);
  // Energy is drawn as a true vector bar and reads the live gameplay resource (0–100).
  const energy=Math.max(0,Math.min(100,Number(p.energy)||0));
  g.fillStyle='#a7c6cf';g.font='bold 6px system-ui';g.fillText('ENERGIA',17,54);
  this.rr(59,48,105,7,2,'#07121b','#476c78');
  if(energy>0){g.save();g.beginPath();g.roundRect(60,49,103*energy/100,5,1.5);g.clip();const grad=g.createLinearGradient(60,0,163,0);grad.addColorStop(0,'#4f9f8b');grad.addColorStop(.7,'#8ee4c3');grad.addColorStop(1,'#d5ffd6');g.fillStyle=grad;g.fillRect(60,49,103*energy/100,5);g.restore();}
  this.rr(340,8,280,24,6,'#07101db8','#536f8255');g.fillStyle='#f3e4c6';g.font='bold 10px system-ui';g.textAlign='center';g.fillText(room.name||room.id,480,24);g.textAlign='left';
  // Weapon and ammunition status sits below health, clear of pause/map controls.
  this.rr(10,66,166,52,6,'#07101dba','#536f8266');
  const names=['RIFLE','DISPERSOR','FOGUETE','ESPINHOS','ARCO DE FASE','MÍSSIL'],keys=['rifle','spread','rocket','thorn','arc','seeker'];
  const ammo=p.weapon===0?'∞':String(p.ammo?.[keys[p.weapon]]??0);
  g.fillStyle='#8fe7df';g.font='bold 7px system-ui';g.fillText('ARMA',17,77);
  g.fillStyle='#f4e6c8';g.font='bold 9px system-ui';g.fillText(names[p.weapon]||'RIFLE',17,89);
  g.fillStyle='#c3d8e3';g.font='bold 6.5px system-ui';g.fillText(`MUN. ${ammo} · EMP ${p.empCharges??2}/4`,17,101);g.fillText(`GRANADAS ${p.grenades??0}/5`,17,112);
  if(!ui.map&&ui.showMinimap!==false)this.miniMap(world,room.id,p);
  if(ui.map)this.map(world,room.id,p);
 }
 miniMap(world,current,player){
  const g=this.g,x=830,y=466,w=122,h=64;
  g.save();g.globalAlpha=.72;g.fillStyle='#06101b44';g.fillRect(x,y,w,h);g.globalAlpha=.86;g.strokeStyle='#9cc5bd55';g.lineWidth=1;g.strokeRect(x,y,w,h);
  const rooms=world.rooms.filter(r=>r.isBiome&&(r.visited||r.discovered));
  const coords=r=>({x:x+13+r.gx*8.7,y:y+16+r.gy*7.4});
  g.lineWidth=1.2;g.strokeStyle='#83c6aa99';
  for(const po of world.portals.filter(po=>po.discovered&&po.room!=='sanctum'&&po.to!=='sanctum')){const a=world.room(po.room),b=world.room(po.to);if(!a||!b||!rooms.includes(a)||!rooms.includes(b))continue;const A=coords(a),B=coords(b);g.beginPath();g.moveTo(A.x,A.y);g.lineTo(B.x,B.y);g.stroke();}
  for(const r of rooms){const q=coords(r);g.fillStyle=r.id===current?'#ffe18b':'#8ed8c0';g.beginPath();g.arc(q.x,q.y,r.id===current?3.8:2.5,0,Math.PI*2);g.fill();}
  g.fillStyle='#d8e7e4';g.font='bold 6px system-ui';g.fillText('MAPA · H OCULTA',x+6,y+9);g.restore();
 }

 drawForegroundDepth(room,p,t){
  if(room.id!=='hub')return;
  const g=this.g;
  // Low-contrast roots/foliage cross the actor plane at the edges of the secret route.
  // They are visual occluders only: no collider and no false landing surface.
  g.save();g.globalAlpha=.76;g.fillStyle='#07140f';g.strokeStyle='#334a35';g.lineWidth=10;g.lineCap='round';
  for(const [x,y,sign] of [[1115,620,1],[3150,610,-1],[3515,640,1]]){
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+sign*42,y+42,x-sign*24,y+120,x+sign*10,820);g.quadraticCurveTo(x+sign*38,785,x+sign*48,820);g.lineTo(x-24,820);g.bezierCurveTo(x-sign*8,730,x+sign*22,690,x,y);g.closePath();g.fill();g.stroke();
   for(let k=0;k<4;k++){const sx=x+sign*(18+k*8),sy=y+80+k*34;g.strokeStyle=k%2?'#405a3b':'#1a3026';g.lineWidth=3;g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(sx+sign*24,sy+18,sx+sign*13,sy+42);g.stroke();}
  }
  g.globalAlpha=1;g.restore();
 }

 map(world,current,player){
  const g=this.g;g.fillStyle='#020711f4';g.fillRect(0,0,VIEW.w,VIEW.h);
  g.fillStyle='#e8d7b4';g.font='bold 20px system-ui';g.fillText('CARTOGRAFIA DA ÚLTIMA CIDADE',30,34);
  g.fillStyle='#c1d2dc';g.font='bold 11px system-ui';g.fillText('RAÍZES: conexões reais entre biomas · nós luminosos: visitados · âmbar: bloqueados',31,57);g.fillStyle='#a9c1ce';g.font='11px system-ui';g.fillText('◆ chefe · ✦ arena final · ◇ acesso · ! segredo pendente · ★ 100% dos segredos · ✓ passagem concluída',31,76);
  const cw=178,ch=76,center=(r)=>({x:112+r.gx*243,y:116+r.gy*156});
  const cardPath=(x,y)=>{g.beginPath();g.moveTo(x+10,y+17);g.lineTo(x+18,y+8);g.quadraticCurveTo(x+30,y+1,x+48,y+7);g.lineTo(x+cw-45,y+6);g.quadraticCurveTo(x+cw-20,y+2,x+cw-9,y+18);g.lineTo(x+cw-7,y+ch-17);g.quadraticCurveTo(x+cw-18,y+ch-5,x+cw-43,y+ch-8);g.lineTo(x+45,y+ch-7);g.quadraticCurveTo(x+17,y+ch-3,x+8,y+ch-19);g.closePath();};
  const edge=(c,target)=>{const dx=target.x-c.x,dy=target.y-c.y;if(Math.abs(dx)>Math.abs(dy))return{x:c.x+Math.sign(dx)*(cw/2-1),y:c.y+Math.max(-ch*.28,Math.min(ch*.28,dy*.14))};return{x:c.x+Math.max(-cw*.32,Math.min(cw*.32,dx*.14)),y:c.y+Math.sign(dy)*(ch/2-1)};};
  const anchor=(room,portal)=>{const c=center(room);return{x:c.x-cw/2+12+(Math.max(0,Math.min(ROOM.w,portal.at))/ROOM.w)*(cw-24),y:c.y-ch/2+15+(Math.max(0,Math.min(ROOM.h,portal.y||760))/ROOM.h)*(ch-30)};};
  // A faint root-bed gives the cartography its arboreal identity; only portal strokes below encode actual routes.
  g.save();g.globalAlpha=.16;g.strokeStyle='#6f936b';g.lineWidth=3;g.lineCap='round';
  const rootX=112,rootY=116;for(let i=0;i<8;i++){const targetX=112+(i%4)*243,targetY=116+Math.floor(i/4)*156;g.beginPath();g.moveTo(rootX,rootY+8);g.bezierCurveTo(rootX+(targetX-rootX)*.25,rootY+55,targetX-(targetX-rootX)*.22,targetY-42,targetX,targetY);g.stroke();}
  for(let i=0;i<18;i++){const bx=80+i*44,by=490-(i%5)*18;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx+((i%2)?24:-24),by+18,bx+((i%2)?43:-43),by+42);g.stroke();}
  g.restore();
  const drawn=new Set();
  for(const po of world.portals){
   const portalInfo=getMapPortalInfo(world,po,player);
   if(!portalInfo.visible)continue;
   const id=po.linkId||`${po.room}-${po.to}`;if(drawn.has(id))continue; 
   const a=world.room(po.room),b=world.room(po.to);if(!a||!b)continue;
   const ca=center(a),cb=center(b),pa=edge(ca,cb),pb=edge(cb,ca);
   const partner=world.portals.find(q=>q.linkId===id&&q.room===b.id&&q.to===a.id);
   const aa=anchor(a,po),ab=partner?anchor(b,partner):pb;
   const open=portalInfo.state==='open'||portalInfo.state==='completed',known=!!po.discovered,main=id.startsWith('main-'),pathColor=portalInfo.visual.color;
   const mx=(pa.x+pb.x)/2,my=(pa.y+pb.y)/2;
   g.save();g.lineCap='round';g.lineJoin='round';g.globalAlpha=known?1:.48;
   // A tunnel is drawn as a dark passage with an illuminated interior, not as a teleport line.
   g.strokeStyle='#02090f';g.lineWidth=main?18:14;g.setLineDash(main?[]:[8,6]);
   g.beginPath();g.moveTo(aa.x,aa.y);g.lineTo(pa.x,pa.y);
   if(Math.abs(ca.x-cb.x)>Math.abs(ca.y-cb.y))g.bezierCurveTo(mx,my-13,mx,my+13,pb.x,pb.y);else g.bezierCurveTo(mx+13,my,mx-13,my,pb.x,pb.y);
   g.lineTo(ab.x,ab.y);g.stroke();
   g.strokeStyle=pathColor;g.lineWidth=main?9:6;
   g.beginPath();g.moveTo(aa.x,aa.y);g.lineTo(pa.x,pa.y);
   if(Math.abs(ca.x-cb.x)>Math.abs(ca.y-cb.y))g.bezierCurveTo(mx,my-13,mx,my+13,pb.x,pb.y);else g.bezierCurveTo(mx+13,my,mx-13,my,pb.x,pb.y);
   g.lineTo(ab.x,ab.y);g.stroke();g.setLineDash([]);
   g.strokeStyle=portalInfo.state==='completed'?'#d7fff2':pathColor;g.lineWidth=portalInfo.state==='completed'?3:2;
   g.beginPath();g.moveTo(aa.x,aa.y);g.lineTo(pa.x,pa.y);g.lineTo(pb.x,pb.y);g.lineTo(ab.x,ab.y);g.stroke();
   // Small doorway glyphs at both endpoints make the connection read as an opening in each wall.
   for(const point of [aa,ab]){g.strokeStyle=!open?'#e4b67c':'#b4dfcc';g.lineWidth=2;g.beginPath();g.moveTo(point.x-4,point.y+5);g.lineTo(point.x-4,point.y-2);g.quadraticCurveTo(point.x,point.y-10,point.x+4,point.y-2);g.lineTo(point.x+4,point.y+5);g.stroke();}
   if(portalInfo.state==='blocked'){g.fillStyle='#f3ca83';g.beginPath();g.arc(mx,my,3.5,0,Math.PI*2);g.fill();}
   if(portalInfo.visual.marker){g.fillStyle='#07131b';g.beginPath();g.arc(mx+(portalInfo.glyph?13:0),my-(portalInfo.glyph?12:0),7,0,Math.PI*2);g.fill();g.fillStyle='#e4fff4';g.font='bold 10px system-ui';g.textAlign='center';g.fillText(portalInfo.visual.marker,mx+(portalInfo.glyph?13:0),my-(portalInfo.glyph?9:0));g.textAlign='left';}
   if(portalInfo.glyph){g.fillStyle='#08131d';g.beginPath();g.arc(mx,my,10,0,Math.PI*2);g.fill();g.strokeStyle='#f0d47b';g.lineWidth=1.5;g.stroke();g.fillStyle='#fff0b5';g.font='bold 16px system-ui';g.textAlign='center';g.fillText(portalInfo.glyph,mx,my+4);g.textAlign='left';}
   g.restore();
  }
  for(const r of world.rooms){
   const info=getMapRoomInfo(world,r.id,player);
   if(!info.visible){
    // Public biomes can be acknowledged as unknown without exposing their name,
    // chamber shape, platforms, rewards or the separate final arena.
    if(!r.isBiome)continue;
    const c=center(r),x=c.x-cw/2,y=c.y-ch/2;
    g.save();g.globalAlpha=.5;cardPath(x,y);g.fillStyle='#0c1722';g.fill();g.setLineDash([5,4]);g.strokeStyle='#586b79';g.lineWidth=1.2;g.stroke();g.setLineDash([]);
    g.fillStyle='#91a4b1';g.font='bold 24px system-ui';g.textAlign='center';g.fillText('?',c.x,y+35);
    g.fillStyle='#738797';g.font='bold 8px system-ui';g.fillText('DESCONHECIDA',c.x,y+ch-15);g.restore();
    continue;
   }
   const c=center(r),known=r.visited||info.status!=='unknown',active=r.id===current,x=c.x-cw/2,y=c.y-ch/2;
   const statusColor={visited:'#a4f3dd',accessible:'#8ee0b8',blocked:'#e8b77f',discovered:'#93b9d4',unknown:'#536574'}[info.status]||'#536574';
   g.save();cardPath(x,y);g.fillStyle=active?'#244b50':known?'#172e36':'#101b27';g.fill();g.strokeStyle=active?'#a4f3dd':statusColor;g.lineWidth=active?2.5:1.3;g.stroke();
   g.save();cardPath(x,y);g.clip();
   // Miniature floorplan comes from the actual platforms and authored cave galleries in world units.
   for(const chamber of (world.chambers||[]).filter(q=>q.room===r.id)){
    const x1=x+10+(chamber.x/ROOM.w)*(cw-20),x2=x+10+((chamber.x+chamber.w)/ROOM.w)*(cw-20),top=y+17+(chamber.top/ROOM.h)*42,bottom=y+17+(chamber.bottom/ROOM.h)*42;
    g.globalAlpha=known?.23:.11;g.fillStyle='#5a7b69';g.beginPath();g.moveTo(x1,bottom);g.lineTo(x1,top+9);g.quadraticCurveTo(x1+7,top,x1+18,top);g.lineTo(x2-18,top);g.quadraticCurveTo(x2-7,top,x2,top+9);g.lineTo(x2,bottom);g.closePath();g.fill();
    g.globalAlpha=known?.48:.24;g.strokeStyle='#98b69a';g.lineWidth=1;g.beginPath();g.moveTo(x1,top+9);g.quadraticCurveTo((x1+x2)/2,top-6,x2,top+9);g.stroke();
   }
   const roomPlatforms=world.platforms.filter(q=>q.room===r.id&&q.kind!=='ceiling'&&q.y<ROOM.h-70).sort((a,b)=>a.x-b.x);
   g.globalAlpha=known?.9:.4;g.strokeStyle=known?'#b2c8ad':'#627784';g.lineWidth=1.5;
   for(const q of roomPlatforms){
    const x1=x+10+(q.x/ROOM.w)*(cw-20),x2=x+10+((q.x+q.w)/ROOM.w)*(cw-20),yy=y+17+(q.y/ROOM.h)*42;
    g.beginPath();g.moveTo(x1,yy);g.lineTo(Math.max(x1+1,x2),yy);g.stroke();
    if(q.h>70&&q.w<90){g.beginPath();g.moveTo(x1,yy);g.lineTo(x1,Math.min(y+ch-12,yy+(q.h/ROOM.h)*42));g.stroke();}
   }
   g.globalAlpha=known?1:.4;g.strokeStyle='#d0c99a';g.lineWidth=3;g.beginPath();g.moveTo(x+10,y+ch-13);g.lineTo(x+cw-10,y+ch-13);g.stroke();
   g.restore();g.restore();
   g.fillStyle=known?'#e0edf4':'#8395a4';g.font='bold 8px system-ui';g.textAlign='center';g.fillText(known?r.name:'SINAL NÃO MAPEADO',c.x,y+13);
   const floorCount=new Set(roomPlatforms.map(q=>Math.round(q.y/48))).size;
   if(info.glyph){g.fillStyle='#0b1520';g.beginPath();g.arc(x+cw-17,y+17,9,0,Math.PI*2);g.fill();g.fillStyle=info.glyph===MAP_GLYPHS.finalBoss?'#f0d47b':'#f1b184';g.font='bold 14px system-ui';g.textAlign='center';g.fillText(info.glyph,x+cw-17,y+22);}
   if(info.pendingSecretGlyph){g.fillStyle='#0b1520';g.beginPath();g.arc(x+17,y+ch-19,9,0,Math.PI*2);g.fill();g.strokeStyle='#e6c27f';g.stroke();g.fillStyle='#ffe1a3';g.font='bold 16px system-ui';g.textAlign='center';g.fillText(info.pendingSecretGlyph,x+17,y+ch-14);}
   if(info.seal){g.fillStyle='#0b1520';g.beginPath();g.arc(x+cw-17,y+ch-19,9,0,Math.PI*2);g.fill();g.fillStyle='#baffd9';g.font='bold 13px system-ui';g.textAlign='center';g.fillText(MAP_GLYPHS.secretSeal,x+cw-17,y+ch-14);}
   const secretLine=info.secretProgress.total?`SEGREDOS ${info.secretProgress.resolved}/${info.secretProgress.total} · VISÍVEIS ${info.secretProgress.discovered} · RESTAM ${info.secretProgress.remaining}`:'SEM SEGREDOS CADASTRADOS';
   g.fillStyle=known?'#9cc8b4':'#647888';g.font='7px system-ui';g.textAlign='center';g.fillText(`${secretLine} · ${(world.chambers||[]).filter(q=>q.room===r.id).length} CÂMARAS · ${floorCount} NÍVEIS`,c.x,y+ch-2);
   g.fillStyle=statusColor;g.font='bold 6px system-ui';g.fillText(({visited:'VISITADA',accessible:'ACESSÍVEL',blocked:'BLOQUEADA',discovered:'DESCOBERTA',unknown:'DESCONHECIDA'})[info.status],c.x,y+ch-12);
   if(active){
    g.fillStyle='#bfffe8';g.beginPath();g.arc(x+cw-12,y+12,3.5,0,Math.PI*2);g.fill();
    const playerX=x+10+(Math.max(0,Math.min(ROOM.w,player.x+player.w/2))/ROOM.w)*(cw-20),playerY=y+17+(Math.max(0,Math.min(ROOM.h,player.y+player.h/2))/ROOM.h)*42;
    g.fillStyle='#07131b';g.beginPath();g.arc(playerX,playerY,6,0,Math.PI*2);g.fill();g.strokeStyle='#baffed';g.lineWidth=1.5;g.stroke();g.fillStyle='#fff4c6';g.beginPath();g.arc(playerX,playerY,2.3,0,Math.PI*2);g.fill();
   }
  }
  g.textAlign='left';g.fillStyle='#d9e7f3';g.font='10px system-ui';g.fillText(`FECHAR MAPA: ${controlLabel(this.lastBindings?.map||'Numpad5')}`,30,512);
  g.fillStyle='#78d7c3';g.fillRect(420,505,18,4);g.fillStyle='#9ab1c4';g.fillText('rota principal',443,510);g.setLineDash([4,3]);g.strokeStyle='#8ca9ba';g.beginPath();g.moveTo(555,507);g.lineTo(574,507);g.stroke();g.setLineDash([]);g.font='8px system-ui';g.fillText('atalho / porta selada',579,510);g.font='7px system-ui';g.fillText('◆ chefe · ✦ arena final · ◇ acesso · ! segredo revelado pendente · ★ 100% · ✓ concluída',666,510);
 }

 drawStageMode(modeId,state,definition,cameraState=null){return drawQaStageMode(this.g,modeId,state,definition,cameraState);}
 drawStageLayers(layers,cameraState=null,phase='behind',assets=this.images,stageId='stage'){
  const groups=splitLayerStack(Array.isArray(layers)?layers:[]),selected=phase==='over'?groups.overActors:groups.behindActors;
  const camera=cameraState||{x:0,y:0,zoom:1};
  return drawLayerStack(this.g,selected,assets,camera,{width:VIEW.w,height:VIEW.h},{chunkCache:this.layerChunkCache,cacheNamespace:stageId});
 }
 drawStageScene(layers,cameraState,drawContent,assets=this.images,stageId='stage'){
  const g=this.g,camera=cameraState||{x:0,y:0,zoom:1};
  const zoom=Number.isFinite(camera.zoom)&&camera.zoom>0?camera.zoom:1;
  const behind=this.drawStageLayers(layers,camera,'behind',assets,stageId);
  let content=true;
  g.save();
  try{
   if(zoom===1)g.translate(-(Number.isFinite(camera.x)?camera.x:0),-(Number.isFinite(camera.y)?camera.y:0));
   else{g.translate(VIEW.w/2,VIEW.h/2);g.scale(zoom,zoom);g.translate(-VIEW.w/2-(Number.isFinite(camera.x)?camera.x:0),-VIEW.h/2-(Number.isFinite(camera.y)?camera.y:0));}
   if(typeof drawContent==='function')content=drawContent(g)!==false;
  }finally{g.restore();}
  const over=this.drawStageLayers(layers,camera,'over',assets,stageId);
  return {behind,content,over};
 }
 overlay(title,lines){const g=this.g;g.fillStyle='#020711cf';g.fillRect(0,0,VIEW.w,VIEW.h);this.rr(74,40,812,460,18,'#0b1729f7','#728ba5');g.textAlign='center';g.fillStyle='#7be3ed';g.font='bold 12px system-ui';g.fillText('BRUMAFLOR // INFORMAÇÕES DA EXPEDIÇÃO',480,78);g.fillStyle='#f2d8a0';g.font='900 30px system-ui';g.fillText(title,480,119);g.textAlign='left';let y=164;for(const line of lines){g.fillStyle='#e0e9f2';g.font='12px system-ui';const words=String(line).split(/\s+/);let row='';for(const word of words){const test=row?row+' '+word:word;if(g.measureText(test).width>730&&row){g.fillText(row,114,y);y+=18;row=word;}else row=test;}if(row)g.fillText(row,114,y);y+=26;}g.textAlign='center';g.fillStyle='#76dbe9';g.font='bold 12px system-ui';g.fillText('ESC / BOTÃO PAUSAR PARA RETOMAR',480,472);g.textAlign='left';}
}
