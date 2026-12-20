import {ROOMS,ROOM} from './config.js';
import {buildPlatformNavigationGraph} from './navigation.js';
import {classifyCollisionGeometry} from './collision-profiles.js';
export function refreshCircuitClue(puzzle){
 if(!puzzle||puzzle.kind!=='circuit'||!Array.isArray(puzzle.target))return '';
 const active=puzzle.target.map((v,i)=>v?['A','B','C'][i]:null).filter(Boolean);
 const inactive=puzzle.target.map((v,i)=>!v?['A','B','C'][i]:null).filter(Boolean);
 puzzle.clue=`A sequência luminosa indica quais linhas devem conduzir energia. Ative ${active.join(' e ')}; mantenha ${inactive.join(' e ')} em repouso. Depois valide no último terminal.`;
 return puzzle.clue;
}
export function getTimingDeviceState(puzzle,device){
 const period=Math.max(.001,Number(puzzle?.period)||1),phase=Number(puzzle?.phase)||0,offset=Number(device?.phaseOffset)||0;
 const current=((phase+offset)%period+period)%period;
 const window=Array.isArray(puzzle?.window)?puzzle.window:[0,period];
 return {phase:current,progress:current/period,inWindow:current>=window[0]&&current<=window[1],windowStart:window[0]/period,windowEnd:window[1]/period};
}

const W=ROOM.w,H=ROOM.h;
const COLORS={hub:'#56d7c8',metro:'#62b9ef',cistern:'#48e1d7',canopy:'#a6df75',foundry:'#ff9259',archive:'#a8baff',spire:'#ce9aff',nest:'#c3d878',reactor:'#f078b5',vault:'#f0d47b'};
const MATERIAL={hub:'ground',metro:'metal',cistern:'waterfloor',canopy:'root',foundry:'lavafloor',archive:'metal',spire:'upper',nest:'root',reactor:'reactor',vault:'core'};
// Cavern/gallery regions are authored as world-space scene volumes. They frame existing
// reachable platform tiers without replacing the original collision geometry.
const CHAMBER_PLAN={
 hub:[['CRIPTA DAS RAÍZES',520,185,1180,'root'],['GALERIA DA FLOR',2760,155,1180,'canopy']],
 metro:[['TÚNEL DE MANUTENÇÃO',380,145,1120,'transit'],['CÂMARA DAS LINHAS',2640,165,1260,'transit']],
 cistern:[['RESERVATÓRIO INFERIOR',360,145,1320,'water'],['GALERIA DE PRESSÃO',2670,120,1280,'water']],
 canopy:[['GRUTA DAS SEMENTES',380,115,1240,'root'],['PASSARELA DA CÚPULA',2580,130,1320,'root']],
 foundry:[['CÂMARA DAS CALDEIRAS',420,150,1200,'forge'],['POÇO DE RESFRIAMENTO',2680,120,1280,'forge']],
 archive:[['ARQUIVO SUBMERSO',400,145,1260,'archive'],['GALERIA DE MEMÓRIAS',2690,135,1280,'archive']],
 spire:[['CÂMARA DOS RELÉS',350,115,1240,'citadel'],['GALERIA DA TEMPESTADE',2700,125,1280,'citadel']],
 nest:[['CAVERNA DE CABOS',380,145,1200,'organic'],['NÓ VASCULAR',2650,130,1300,'organic']],
 reactor:[['POÇO DE CONTENÇÃO',360,120,1260,'reactor'],['CÂMARA DE PRESSÃO',2680,110,1320,'reactor']],
 vault:[['VESTÍBULO DO NÚCLEO',360,135,1260,'core'],['CÂMARA DA VOZ',2670,105,1420,'core']]
};
const PROFILES={
 hub:[[380,690,220,22],[760,560,260,24],[1120,690,230,22],[1510,500,270,24],[1900,650,240,22],[2310,520,260,22],[2730,680,260,22],[3150,500,260,22],[3560,650,280,22],[4020,510,300,22]],
 metro:[[300,700,260,20],[700,560,250,20],[1080,420,260,20],[1480,650,270,20],[1900,500,260,20],[2310,360,280,20],[2750,620,260,20],[3160,470,260,20],[3590,330,280,20],[4050,590,300,20]],
 cistern:[[280,620,300,18],[700,450,260,18],[1100,690,260,18],[1510,520,300,18],[1950,350,260,18],[2360,580,300,18],[2800,420,260,18],[3200,650,300,18],[3650,470,280,18],[4100,330,300,18]],
 canopy:[[250,700,300,20],[650,560,260,20],[1030,410,300,20],[1450,600,280,20],[1880,450,280,20],[2300,300,300,20],[2740,560,280,20],[3160,410,300,20],[3600,260,280,20],[4050,520,300,20]],
 foundry:[[280,690,260,22],[700,520,280,22],[1120,680,260,22],[1530,430,300,22],[1970,600,280,22],[2400,380,280,22],[2820,640,280,22],[3240,450,300,22],[3680,300,280,22],[4100,570,300,22]],
 archive:[[280,640,280,20],[700,460,280,20],[1120,620,280,20],[1540,400,280,20],[1960,560,280,20],[2380,340,280,20],[2800,600,280,20],[3220,420,280,20],[3640,260,280,20],[4070,520,300,20]],
 spire:[[260,720,260,20],[650,570,260,20],[1040,420,260,20],[1430,270,260,20],[1840,430,260,20],[2250,590,260,20],[2660,440,260,20],[3070,290,260,20],[3500,450,260,20],[4010,610,300,20]],
 nest:[[300,660,280,20],[720,480,280,20],[1140,650,280,20],[1560,470,280,20],[1980,290,280,20],[2400,520,280,20],[2820,680,280,20],[3240,480,280,20],[3660,300,280,20],[4080,560,300,20]],
 reactor:[[280,700,280,20],[700,520,280,20],[1120,340,280,20],[1540,600,280,20],[1960,420,280,20],[2380,240,280,20],[2800,520,280,20],[3220,680,280,20],[3640,450,280,20],[4070,300,300,20]],
 vault:[[280,660,280,20],[700,480,280,20],[1120,300,280,20],[1540,520,280,20],[1960,700,280,20],[2380,480,280,20],[2800,260,280,20],[3220,500,280,20],[3640,680,280,20],[4070,420,300,20]]
};
const ENCOUNTERS={
 hub:[420,610,900,1140,1380,1620,1900,2180,2450,2720,3010,3300,3570,3830,4080,4290,4470,4620],
 metro:[300,520,690,1280,1480,1690,1960,2200,2450,2710,2980,3250,3520,3780,4020,4280,4500,4630],
 cistern:[260,520,820,1080,1380,1580,1810,2050,2310,2580,2850,3120,3400,3680,3950,4200,4470,4630],
 canopy:[360,690,980,1240,1510,1780,2060,2330,2600,2870,3140,3410,3680,3930,4150,4320,4500,4630],
 foundry:[300,480,760,1060,1360,1630,1900,2170,2440,2710,2980,3250,3520,3700,3820,3920,4010,4100],
 archive:[300,620,930,1240,1550,1840,2120,2400,2680,2960,3240,3520,3800,4040,4230,4380,4520,4630],
 spire:[400,720,1010,1290,1570,1850,2130,2410,2690,2970,3250,3530,3700,3820,3920,4010,4060,4100],
 nest:[320,500,760,1040,1320,1600,1880,2160,2440,2720,3000,3280,3560,3840,4100,4310,4500,4630],
 reactor:[300,600,900,1200,1500,1800,2100,2400,2700,3000,3300,3600,3900,4150,4320,4460,4570,4630],
 vault:[350,650,950,1250,1550,1850,2150,2450,2750,3050,3350,3550,3700,3820,3920,4010,4060,4100]
};
export class World{
 constructor(difficulty='normal'){this.difficulty=['easy','normal','hard'].includes(difficulty)?difficulty:'normal';this.rooms=ROOMS.map(r=>({...r,isBiome:true,visited:r.id==='hub',discovered:r.id==='hub',mapHidden:r.id!=='hub'}));this.rooms.push({id:'sanctum',name:'SANTUÁRIO DA VOZ',gx:2,gy:2,theme:'core',desc:'A arena que guarda a última voz.',isBiome:false,isFinalArena:true,visited:false,discovered:false,mapHidden:true});this.platforms=[];this.chambers=[];this.portals=[];this.gates=[];this.barriers=[];this.enemyBarriers=[];this.enemies=[];this.pickups=[];this.checkpoints=[];this.hazards=[];this.movers=[];this.destroyables=[];this.puzzles=[];this.campaignShip={room:'sanctum',x:4100,y:770,w:150,h:58,unlocked:false,boarded:false};this.journeyTotals={score:0,kills:0,distance:0,seconds:0,phasesCompleted:0};this.completed=false;this.build();this.registerSecrets();}
 room(id){return this.rooms.find(r=>r.id===id)}
 add(room,x,y,w,h=24,kind='stone',options={}){const geometry={room,x,y,w,h,kind,...options};const collision=classifyCollisionGeometry(geometry);const platform={id:`${room}-platform-${this.platforms.length+1}`,...geometry,...collision};this.platforms.push(platform);return platform;}
 portal(room,to,at,linkId=`${room}-${to}`,options={}){const floorY=options.floorY??820;this.portals.push({id:`door-${linkId}-${room}`,linkId,room,to,at,y:floorY-60,floorY,side:'end',size:84,color:COLORS[to]||'#70dce8',hidden:true,discovered:false,completed:false,architecture:'rooted-bulkhead',...options});}
 build(){
  // Longitudinal expedition: each biome has its own vertical rhythm, material and hazard language.
  const ids=ROOMS.map(r=>r.id);
  this.chambers=ids.flatMap(id=>(CHAMBER_PLAN[id]||[]).map(([name,x,top,w,material],index)=>({id:`${id}-chamber-${index+1}`,room:id,name,x,top,w,bottom:H-70,material,level:index===0?'GALERIA INFERIOR':'GALERIA SUPERIOR'})));
  for(const id of ids){const kind=MATERIAL[id];this.add(id,0,820,W,80,kind);this.add(id,0,0,W,34,'ceiling');
   for(const [x,y,w,h] of PROFILES[id])this.add(id,x,y,w,h,kind==='metal'?'metal':kind);
   // distinct structural signatures per biome
   if(id==='metro'){for(let x=520;x<4500;x+=840){this.add(id,x,150,18,520,'metal');this.add(id,x+210,180,18,480,'metal');}}
   if(id==='cistern'){for(let x=420;x<4500;x+=760)this.hazards.push({room:id,x,y:800,w:230,h:20,type:'acid',phase:x*.01});}
   if(id==='foundry'){for(let x=380;x<4500;x+=820)this.hazards.push({room:id,x,y:800,w:260,h:20,type:'lava',phase:x*.01});}
   if(id==='reactor'){for(let x=500;x<4500;x+=780)this.hazards.push({room:id,x,y:800,w:220,h:20,type:'energy',phase:x*.01});}
   if(id==='canopy'){for(let x=500;x<4500;x+=900){this.add(id,x,250,24,250,'root');this.add(id,x+180,120,24,260,'root');}}
   if(id==='archive'){for(let x=600;x<4500;x+=900){this.add(id,x,250,220,14,'core');this.add(id,x+310,360,180,14,'metal');}}
   if(id==='spire'){for(let x=500;x<4500;x+=800)this.add(id,x,160+(x%3)*55,150,18,'upper');}
   if(id==='nest'){for(let x=450;x<4500;x+=720){this.add(id,x,260,24,300,'root');this.add(id,x+250,500,180,18,'root');}}
   if(id==='vault'){for(let x=500;x<4500;x+=780){if(x===4400){this.add(id,x,420,180,18,'core');continue;}this.add(id,x,220,260,18,'core');this.add(id,x+300,460,180,18,'core');}}
   if(id==='hub'){for(const [x,y,w] of [[520,430,180],[1320,350,220],[2240,420,190],[3180,340,240],[3970,430,180]])this.add(id,x,y,w,18,'bridge');}
   if(id==='metro'){for(const [x,y,w] of [[560,330,420],[1510,290,360],[2480,370,440],[3540,300,390]])this.add(id,x,y,w,22,'metal');for(const x of [1020,2050,3100,4140])this.add(id,x,260,24,470,'metal');}
   if(id==='cistern'){for(const [x,y,w] of [[480,500,130],[930,350,110],[1370,470,140],[1860,300,120],[2390,440,150],[2910,320,120],[3440,480,150],[3980,300,130]])this.add(id,x,y,w,16,'waterfloor');}
   if(id==='canopy'){for(const [x,y,w] of [[520,380,260],[1160,300,220],[1770,390,280],[2410,250,250],[3040,350,260],[3670,220,240]])this.add(id,x,y,w,18,'root');}
   if(id==='foundry'){for(const [x,y,w] of [[520,420,340],[1430,300,360],[2350,420,340],[3260,300,360]])this.add(id,x,y,w,22,'metal');for(const x of [900,1800,2700,3600])this.add(id,x,260,20,500,'metal');}
   if(id==='archive'){for(const [x,y,w] of [[520,330,210],[1120,250,250],[1810,340,230],[2520,250,270],[3260,340,230],[3940,250,250]])this.add(id,x,y,w,14,'core');}
   if(id==='spire'){for(let i=0;i<8;i++){const x=520+i*520,y=210+(i%2)*110;this.add(id,x,y,150,18,'upper');}for(const x of [1250,2600,3850])this.add(id,x,120,22,560,'upper');}
   if(id==='nest'){for(let i=0;i<9;i++){const x=460+i*470,y=250+(i%3)*95;this.add(id,x,y,190,18,'root');}for(const x of [1180,2480,3650])this.add(id,x,180,22,420,'root');}
   if(id==='reactor'){for(let i=0;i<8;i++){const x=520+i*510,y=260+(i%2)*180;this.add(id,x,y,210,18,'reactor');}for(const x of [1500,3000,4050])this.add(id,x,160,24,520,'reactor');}
   if(id==='vault'){for(const [x,y,w] of [[2780,560,180],[3040,430,200],[3330,310,230],[3650,430,210],[3940,560,180],[4200,340,200]])this.add(id,x,y,w,20,'core');}
  }
  // The last boss lives in a dedicated arena reached from an elevated, ability-gated doorway.
  this.add('sanctum',0,820,W,80,'core');this.add('sanctum',0,0,W,34,'ceiling');
  for(const [x,y,w] of [[520,690,260],[1060,560,280],[1710,650,260],[2280,520,300],[2910,640,280],[3500,560,320],[4100,690,240]])this.add('sanctum',x,y,w,20,'core');
  this.chambers.push({id:'sanctum-final-chamber',room:'sanctum',name:'CÂMARA DA VOZ',x:650,top:180,w:3700,bottom:H-70,material:'core',level:'ARENA FINAL'});
  // A single obvious route through each biome; no teleport pads in the middle of rooms.
  for(let i=0;i<ids.length-1;i++){const link=`main-${i}`;this.portal(ids[i],ids[i+1],W-105,link);this.portal(ids[i+1],ids[i],105,link);}
  // Optional cross-links create a genuinely interconnected world graph, not a single corridor.
  for(const [a,b,xA,xB,key] of [['hub','canopy',3600,900,'greenway'],['metro','archive',3650,1150,'underpass'],['cistern','reactor',3100,900,'deepflow'],['foundry','nest',3300,1100,'rootline'],['spire','vault',3550,900,'highsignal']]){this.portal(a,b,xA,key);this.portal(b,a,xB,key);}
  // Ability- and puzzle-gated connections are deliberate exceptions; most doors remain open.
  const gateByLink={'main-2':'tripleJump','main-4':'pulse',greenway:'dash',underpass:'pulse',deepflow:'puzzle:reactor-sequence-9',rootline:'puzzle:nest-circuit-8'};
  for(const po of this.portals){if(po.to==='vault'&&po.room!=='vault')po.gate='finalAccess';else if(gateByLink[po.linkId])po.gate=gateByLink[po.linkId];}
  // The final door stands on a high ledge; both abilities are required to make the ledge solid and open the passage.
  const finalLedge={id:'vault-final-door-ledge',room:'vault',x:4640,y:180,w:140,h:18,kind:'core',oneWay:true,collisionProfile:'one-way-platform',blocksPlayer:true,blocksEnemies:true,blocksProjectiles:true,blocksVision:true,supportsPlayer:true,requiresAbility:'finalAccess',finalAccessLedge:true};
  this.platforms.push(finalLedge);
  this.portal('vault','sanctum',4690,'final-sanctum',{y:140,floorY:180,drawWidth:160,drawHeight:180,gate:'finalAccess',mapHidden:true,approachSafeWidth:170,color:'#e7d28b',architecture:'crown-seal'});
  this.portal('sanctum','vault',140,'final-sanctum',{y:760,floorY:820,mapHidden:true,drawWidth:260,drawHeight:300,color:'#e7d28b',architecture:'return-arch'});
  // Ground-level barriers force traversal of the existing high route above each choke point.
  for(const id of ids){const x=2360;this.barriers.push({id:`route-barrier-${id}`,room:id,x,y:640,w:86,h:180,kind:'barrier',route:{x:2250,y:'existing-upper-platform'}});}

  // Enemy-only root buttresses in the Hub: the player can slip through the scenery,
  // but ground enemies cannot patrol through these physical obstructions.
  this.enemyBarriers=[
   {id:'hub-enemy-root-east',room:'hub',x:1760,y:716,w:34,h:104,kind:'root',enemyBlock:true},
   {id:'hub-enemy-root-west',room:'hub',x:3360,y:716,w:34,h:104,kind:'root',enemyBlock:true}
  ];
  // Doors are recessed into the end bulkheads. They are not collision solids or floor triggers.
  this.gates=[{id:'dash',room:'spire',x:2320,y:744,w:70,h:76,ability:'dash',label:'CAMPO VETORIAL'},{id:'pulse',room:'archive',x:3220,y:744,w:70,h:76,ability:'pulse',label:'FECHADURA DE FASE'},{id:'core',room:'vault',x:2350,y:744,w:90,h:76,ability:'cores',label:'SELO DO NÚCLEO'}];
  // Dense, distributed encounters: patrols, ranged nests, ambushes and elite guardians.
  const types=['crawler','crawler','drone','spitter','stalker','burrower','turret','brute','moth','skitter','sentinel','lantern','burster'];let ei=0;
  for(let ri=0;ri<ids.length;ri++){
   const id=ids[ri],layout=[...ENCOUNTERS[id]],hpScale=this.difficulty==='easy'?.78:this.difficulty==='hard'?1.45:1;
   const count=this.difficulty==='easy'?Math.ceil(layout.length*.72):this.difficulty==='hard'?layout.length+2:layout.length;
   if(this.difficulty==='hard'){
    const gaps=layout.slice(1).map((x,i)=>({x:(layout[i]+x)/2,gap:x-layout[i]})).sort((a,b)=>b.gap-a.gap);
    for(const candidate of gaps){if(layout.every(x=>Math.abs(x-candidate.x)>100)&&layout.length<count){layout.push(candidate.x);}if(layout.length>=count)break;}
   }
   for(let j=0;j<Math.min(count,layout.length);j++){
    const type=types[(j+ri*3)%types.length],flying=['drone','moth','lantern'].includes(type),w=type==='brute'?62:flying?48:44,h=type==='brute'?58:flying?42:46;
    let x=layout[j],support=null;
    if(!flying){
     // Place ground enemies on the nearest usable ledge when the encounter point is close;
     // otherwise retain the authored floor encounter. Tall pillars are never treated as floors.
     const candidates=this.platforms.filter(q=>q.room===id&&q.h<=28&&q.w>=w+28&&q.y>180&&q.y<810&&x>=q.x-105&&x<=q.x+q.w+105)
      .map(q=>({q,d:x<q.x?q.x-x:x>q.x+q.w?x-(q.x+q.w):0}))
      .filter(v=>v.d<=105).sort((a,b)=>a.d-b.d||b.q.y-a.q.y);
     if(candidates.length){support=candidates[0].q;x=Math.max(support.x+8,Math.min(x,support.x+support.w-w-8));}
    }
    const y=flying?250+((j*3+ri)%5)*76:support?support.y-h:820-h;
    const baseHp=['brute','sentinel','burster'].includes(type)?7:['turret','stalker','moth'].includes(type)?4:['drone','lantern'].includes(type)?3:2,hp=Math.max(1,Math.round(baseHp*hpScale));
    const patrolMin=support?support.x+5:Math.max(20,x-145),patrolMax=support?support.x+support.w-w-5:Math.min(W-w-20,x+145);
    this.enemies.push({id:'enemy-'+ei++,room:id,x,y,w,h,type,hp,maxHp:hp,archetype:({crawler:'patroller',stalker:'pursuer',spitter:'shooter',turret:'shooter',skitter:'flanker',burster:'flanker',burrower:'pursuer',brute:'defender',sentinel:'defender',drone:'flyer',moth:'flyer',lantern:'flyer'})[type]||'patroller',canJump:type==='skitter'||type==='stalker',jumpVelocity:type==='skitter'?-650:-560,jumpHorizontalSpeed:type==='skitter'?220:175,alive:true,dir:(j+ri)%2?1:-1,t:0,fire:1+(j%5)*.3,origin:x,yBase:y,alert:false,phase:1,formation:(j%4),animPhase:(j%5)*.23,patrolMin,patrolMax,supportY:support?.y??820,supportId:support?.id??null,strafing:(j+ri)%2===0});
   }
  }
  // Three authored boss encounters, each with a different arena identity.
  const bossScale=this.difficulty==='easy'?.82:this.difficulty==='hard'?1.4:1;
  // Boss collision bodies are five times the standard 44x46 enemy footprint.
  this.enemies.push({id:'boss-foundry',room:'foundry',x:4260,y:590,w:264,h:276,type:'warden',discovered:false,hp:Math.round(220*bossScale),maxHp:Math.round(220*bossScale),alive:true,dir:-1,t:0,fire:1.25,origin:4260,yBase:590,alert:false,phase:1,boss:true,bossName:'O COLOSSO DA FORJA',skin:'forge'});
  this.enemies.push({id:'boss-spire',room:'spire',x:4260,y:590,w:264,h:276,type:'warden',discovered:false,hp:Math.round(255*bossScale),maxHp:Math.round(255*bossScale),alive:true,dir:-1,t:0,fire:1.1,origin:4260,yBase:590,alert:false,phase:1,boss:true,bossName:'A SENTINELA DO SINAL',skin:'storm'});
  this.enemies.push({id:'boss-last-signal',room:'sanctum',x:3560,y:590,w:286,h:298,type:'warden',discovered:false,hp:Math.round(420*bossScale),maxHp:Math.round(420*bossScale),alive:true,dir:-1,t:0,fire:1,origin:3560,yBase:590,alert:false,phase:1,boss:true,bossName:'A VOZ SEM ROSTO',skin:'core'});
  // Preventive armor caches sit near the entrance of each boss biome, before the arena.
  for(const [id,x,label,story] of [['foundry',390,'BLINDAGEM DA FORJA','Uma camada de lastro absorve seis impactos antes de expor a integridade.'],['spire',390,'BLINDAGEM DO SINAL','A malha de tempestade recompõe a proteção azul.'],['sanctum',330,'BLINDAGEM DO SANTUÁRIO','A última couraça restaura a proteção antes do confronto final.']])this.pickups.push({id:`armor-cache-${id}`,room:id,x,y:760,type:'armor',taken:false,label,story,preBoss:true});
  // Pickups reward exploration: health, ammunition, lore, cores and ability upgrades.
  const lore={hub:'O primeiro protocolo da Flor-Âncora ensina a converter inércia em impulso. Reordenar os quatro selos restaura o DASH VETORIAL.',metro:'Os trens pararam, mas os cabos continuam levando energia para baixo. A cidade não está morta: está se escondendo.',cistern:'O relé hidráulico regula a pressão dos reservatórios. A sequência correta segue a água: jusante, nascente, canal central. A câmara libera o segundo ciclo de impulso: SALTO TRIPLO.',canopy:'A Flor-Âncora cresceu sobre a antiga rede. Seus jardins guardam atalhos que só se tornam legíveis depois de dominar o Dash e o Salto Triplo.',foundry:'A forja selou o Canhão de Pulso num circuito de três linhas. Uma blindagem de lastro aguarda antes do Colosso; o Míssil Guiado permanece como recompensa da oficina.',archive:'A Voz Sem Rosto reorganizou as lembranças para esconder a rota até a Torre. As memórias aqui são opcionais, mas revelam por que os relés foram separados.',spire:'A blindagem de tempestade pode ser recolhida antes da Sentinela. Ela recompõe a proteção azul, sem ampliar a integridade máxima.',nest:'A rede deixou de ser máquina. Ela cresce, respira e usa cabos como nervos. As criaturas são seus mecanismos de defesa.',reactor:'O Núcleo está adormecido, não destruído. Três relés estabilizados permitirão entrar sem colapsar a cidade.',vault:'Você não veio destruir Brumaflor. Veio silenciar a voz que a mantém presa e devolver o pulso à Flor-Âncora.'};
  let pi=0;for(let ri=0;ri<ids.length;ri++){const id=ids[ri];for(let j=0;j<10;j++){const x=420+j*420+(ri%2)*45;const profile=PROFILES[id][j%10];const type=j===4?'health':j===7?'log':j===9?'core':'ammo';this.pickups.push({id:'item-'+pi++,room:id,x,y:Math.max(170,profile[1]-48),type,taken:false,label:type==='log'?'REGISTRO DE MEMÓRIA':type.toUpperCase(),text:type==='log'?lore[id]:''});}}
  // Limited explosive resources are authored in safe spaces and later exploration routes.
  this.pickups.push({id:'grenade-cache-hub',room:'hub',x:250,y:760,type:'grenade',count:2,taken:false,label:'GRANADAS DE PULSO'});
  this.pickups.push({id:'grenade-cache-metro',room:'metro',x:2100,y:760,type:'grenade',count:1,taken:false,label:'GRANADA DE PULSO'});
  this.pickups.push({id:'grenade-cache-foundry',room:'foundry',x:2100,y:760,type:'grenade',count:1,taken:false,label:'GRANADA DE PULSO'});
  this.pickups.push({id:'grenade-cache-vault',room:'vault',x:3550,y:760,type:'grenade',count:1,taken:false,label:'GRANADA DE PULSO'});
  this.pickups.push({id:'emp-cache-foundry',room:'foundry',x:3900,y:760,type:'empCharge',count:1,taken:false,label:'CARGA EMP'});
  this.pickups.push({id:'emp-cache-vault',room:'vault',x:4100,y:760,type:'empCharge',count:1,taken:false,label:'CARGA EMP'});
  // Movement abilities are earned by restoring their corresponding mandatory biome puzzles, not by accidental pickups.

  const checkpointX={hub:180,metro:800,cistern:700,canopy:500,foundry:900,archive:750,spire:850,nest:600,reactor:1100,vault:1100};for(const id of ids){if(!this.checkpoints.some(c=>c.room===id))this.checkpoints.push({id:`computaflor-${id}`,room:id,x:checkpointX[id],y:770,active:id==='hub'});}
  this.movers=[{id:'lift-metro',room:'metro',x:1700,y:690,w:150,h:18,baseX:1700,baseY:690,ampX:0,ampY:145,speed:.8,t:0,kind:'platform'},{id:'lift-spire',room:'spire',x:2500,y:650,w:140,h:18,baseX:2500,baseY:650,ampX:130,ampY:0,speed:.7,t:1,kind:'platform'},{id:'lift-reactor',room:'reactor',x:3100,y:690,w:160,h:18,baseX:3100,baseY:690,ampX:0,ampY:140,speed:.85,t:2,kind:'platform'}];
  // Ten distributed environmental puzzles. Each puzzle spans the biome instead of occupying one cluster.
  // Four safe, traversable consoles sit on small one-way natural shelves above ground hazards.
  const stations={
   hub:[500,1450,2850,3950],metro:[500,1450,2850,3950],cistern:[500,1450,2850,3950],
   canopy:[1300,2100,3000,3950],foundry:[500,1450,2850,3950],archive:[500,1450,2850,3950],
   spire:[650,1450,2850,3950],nest:[1450,2100,3000,3950],reactor:[500,1450,2850,3950],vault:[500,1450,2850,3500]
  };
  const puzzleSpecs=[
   ['hub','sequence','CÂNTICO DAS RAÍZES','Leia os quatro selos pelo ritmo de luz: III → I → IV → II. O primeiro pulso restaura o módulo vetorial.',[2,0,3,1],false,'dash'],
   ['metro','circuit','REDE DE SINALIZAÇÃO','Ative A e C, mantenha B desligado e valide no último terminal.',[1,0,1],true],
   ['cistern','sequence','VÁLVULAS DA MARÉ','A água indica a ordem: JUSANTE → NASCENTE → CANAL → RETORNO. O reservatório libera o terceiro impulso.',[2,0,1,3],false,'tripleJump'],
   ['canopy','timing','PULSO DOS JARDINS','Cada flor acende em um intervalo próprio. Ative os quatro nós durante o brilho.',[],true],
   ['foundry','circuit','CIRCUITO DA FORJA','Duas linhas conduzem energia. A linha central deve permanecer fria. A forja reativa o Canhão de Pulso.',[1,0,1],false,'pulse'],
   ['archive','sequence','ORDEM DAS MEMÓRIAS','A lembrança correta percorre: PERDA → PROMESSA → ORIGEM → RETORNO.',[1,2,0,3],true],
   ['spire','timing','RESSONÂNCIA DO SINAL','Sincronize os quatro receptores durante a janela de ressonância.',[],true],
   ['nest','circuit','NÓS VITAIS','Ative os nós externos e deixe o nó central em repouso antes de validar.',[1,0,1],true],
   ['reactor','sequence','SEQUÊNCIA DE CONTENÇÃO','Reative os quatro relés na ordem marcada pelos pulsos: II → IV → I → III.',[1,3,0,2],true],
   ['vault','timing','SELO DA ÚLTIMA CÂMARA','Os quatro selos devem ser sincronizados. A última estação fica antes da barreira final.',[],true]
  ];
  const deviceLabels=['NÓ I','NÓ II','NÓ III','NÓ IV'];
  const relayShelfY={
   hub:[690,570,650,520],metro:[690,560,430,650],cistern:[700,590,480,620],
   canopy:[690,560,460,520],foundry:[680,520,430,470],archive:[690,550,430,490],
   spire:[690,530,400,460],nest:[690,540,440,480],reactor:[690,540,410,460],vault:[690,540,400,450]
  };
  const storyBeats={
   hub:'A Flor-Âncora foi programada para devolver movimento à rede. O primeiro relé recupera a capacidade de converter energia em deslocamento: o Dash.',
   metro:'Os sinais ferroviários ainda guardam a última rota de evacuação. A rede não precisa de força: precisa que as linhas certas voltem a conversar.',
   cistern:'As válvulas preservam a ordem do fluxo subterrâneo. A pressão acumulada libera um terceiro impulso para alcançar galerias altas: o Salto Triplo.',
   canopy:'As flores transmitem em ciclos. A rede vegetal está tentando sincronizar a cidade com o pulso da superfície.',
   foundry:'O circuito da forja reconstrói o Canhão de Pulso; o Colosso guarda a tecnologia de orientação térmica que se tornou o Míssil Guiado.',
   archive:'As memórias foram separadas para impedir que a população descobrisse a origem do silêncio. Reordená-las recompõe o caminho da evacuação.',
   spire:'A torre transmite em intervalos. Seus receptores repetem o último pedido de socorro enviado antes da queda da cidade.',
   nest:'Os cabos tornaram-se nervos. Os nós externos reanimam a rede sem despertar o núcleo central.',
   reactor:'A contenção precisa ser reativada antes que o fluxo alcance a Câmara do Núcleo. O reator registra a assinatura da Voz Sem Rosto.',
   vault:'O último selo não protege uma máquina, mas uma memória. Sincronizá-lo abre a câmara onde a cidade guardou sua última decisão.'
  };
  this.puzzles=[];
  for(let pi=0;pi<puzzleSpecs.length;pi++){
   const [room,kind,name,clue,pattern,optional,rewardAbility]=puzzleSpecs[pi];
   const xs=stations[room],levels=relayShelfY[room]||[760,680,620,560];
   const devices=xs.map((x,index)=>{
    const desired=levels[index];
    const support=this.platforms.filter(q=>q.room===room&&q.h<=28&&q.y>180&&q.y<800&&q.x<=x&&q.x+q.w>=x&&Math.abs(q.y-desired)<=45)
     .sort((a,b)=>Math.abs(a.y-desired)-Math.abs(b.y-desired))[0];
    const shelfY=support?support.y:desired;
    return {x,y:shelfY-17,shelfY,label:kind==='circuit'?['LINHA A','LINHA B','LINHA C','VALIDAR'][index]:deviceLabels[index],index,console:kind==='circuit'&&index===3,phaseOffset:index*.37};
   });
   const puzzle={id:`${room}-${kind}-${pi+1}`,room,name,kind,clue,storyBeat:storyBeats[room],sequence:kind==='sequence'?pattern:undefined,progress:0,solved:false,optional,rewardAbility,reward:['CÉLULA DE ENERGIA','CHAVE DE SINTONIA','RELÉ SECUNDÁRIO'][pi%3],devices};
   if(kind==='circuit'){puzzle.target=pattern;puzzle.states=[0,0,0];}
   if(kind==='timing'){puzzle.period=3.8;puzzle.phase=pi*.41;puzzle.speed=1.12;puzzle.window=[.5,3.05];}
   this.puzzles.push(puzzle);
   for(let di=0;di<devices.length;di++){
    const d=devices[di],sx=d.x-68,top=d.shelfY;
    const overlaps=this.platforms.some(q=>q.room===room&&q.x<=d.x&&q.x+q.w>=d.x&&Math.abs(q.y-top)<2&&q.h<=30);
    if(!overlaps)this.platforms.push({id:`puzzle-shelf-${room}-${di}`,room,x:sx,y:top,w:136,h:16,kind:MATERIAL[room],...classifyCollisionGeometry({x:sx,y:top,w:136,h:16,oneWay:true,puzzleShelf:true}),oneWay:true,puzzleShelf:true});
   }
  }
  this.pickups.push({id:'weapon-thorn-cache',room:'nest',x:4280,y:390,type:'weapon',weapon:'thorn',taken:false,hidden:true,requiresDestroyableId:'secret-nest-4400',label:'LANÇADOR DE ESPINHOS'});
  this.pickups.push({id:'weapon-arc-cache',room:'vault',x:4380,y:390,type:'weapon',weapon:'arc',taken:false,hidden:true,requiresDestroyableId:'secret-vault-4400',label:'ARCO DE FASE'});
  this.destroyables=[];
  for(const id of ['nest','archive','vault'])for(let x=1500;x<4500;x+=1450){
   const wall={id:`secret-${id}-${x}`,room:id,x,y:650,w:54,h:170,hp:3,maxHp:3,kind:'brittle',destroyed:false};
   this.destroyables.push(wall);this.pickups.push({id:'cache-'+wall.id,room:id,x:x+27,y:760,type:'secret',taken:false,hidden:true,requiresDestroyableId:wall.id,label:'CÂMARA OCULTA'});
  }
  this.destroyables.push({id:'secret-hub-life-wall',room:'hub',x:3160,y:650,w:56,h:170,hp:4,maxHp:4,kind:'brittle',destroyed:false});
  this.destroyables.push({id:'secret-canopy-4180',room:'canopy',x:4180,y:650,w:54,h:170,hp:4,maxHp:4,kind:'brittle',destroyed:false});
  // Three fixed extra lives are placed intentionally; no random kill-streak lives replace these secrets.
  this.pickups.push({id:'life-secret-hub',room:'hub',x:3188,y:760,type:'life',taken:false,hidden:true,requiresDestroyableId:'secret-hub-life-wall',label:'VIDA EXTRA'});
  this.pickups.push({id:'life-secret-canopy',room:'canopy',x:4207,y:760,type:'life',taken:false,hidden:true,requiresDestroyableId:'secret-canopy-4180',label:'VIDA EXTRA'});
  this.pickups.push({id:'life-secret-vault',room:'vault',x:4660,y:135,type:'life',taken:false,hidden:true,requiresAbility:'finalAccess',revealWhenNear:{x:4595,y:65,w:185,h:145},label:'VIDA EXTRA'});
  // Keep the actual doorway aperture clear: a ledge may not bridge across the door opening.
  // Thin horizontal platforms are split around the aperture; bulky intersecting geometry is removed.
  for(const po of this.portals){
   const half=Math.max(58,(po.drawWidth||84)*.48),top=(po.floorY??820)-(po.drawHeight||180),bottom=(po.floorY??820)-6;
   const next=[];
   for(const q of this.platforms){
    if(q.room!==po.room||q.y>=bottom||q.y+q.h<=top||q.x+q.w<=po.at-half||q.x>=po.at+half){next.push(q);continue;}
    if(q.h<=34&&q.w>half*2){
     if(po.at-half>q.x+8)next.push({...q,id:`${q.id}-door-left-${po.id}`,w:po.at-half-q.x});
     if(po.at+half<q.x+q.w-8)next.push({...q,id:`${q.id}-door-right-${po.id}`,x:po.at+half,w:q.x+q.w-(po.at+half)});
    }
   }
   this.platforms=next;
  }
  const safeDoors=this.portals.map(po=>({room:po.room,left:po.at-(po.approachSafeWidth||Math.max(190,(po.drawWidth||0)*.55)),right:po.at+(po.approachSafeWidth||Math.max(190,(po.drawWidth||0)*.55))}));
  const safeHazards=[];
  for(const h of this.hazards){
   let segments=[{...h}];
   for(const z of safeDoors.filter(v=>v.room===h.room)){
    const next=[];
    for(const seg of segments){
     if(z.right<=seg.x||z.left>=seg.x+seg.w){next.push(seg);continue;}
     if(z.left>seg.x)next.push({...seg,w:z.left-seg.x});
     if(z.right<seg.x+seg.w)next.push({...seg,x:z.right,w:(seg.x+seg.w)-z.right});
    }
    segments=next;
   }
   safeHazards.push(...segments.filter(seg=>seg.w>8));
  }
  this.hazards=safeHazards;
 }

 registerSecrets(){
  const authored=new Set(['secret','weapon','life']);
  this.secrets=this.pickups.filter(p=>p.hidden===true&&authored.has(p.type)).map(p=>({
   id:`secret:${p.id}`,biome:p.room,room:p.room,pickupId:p.id,discovered:false,completed:false,
   reward:{type:p.type,label:p.label||p.type},
   discoveryCondition:p.requiresDestroyableId
    ?{type:'destroyable-open',destroyableId:p.requiresDestroyableId}
    :p.revealWhenNear
     ?{type:'ability-proximity',requiresAbility:p.requiresAbility||null,region:{...p.revealWhenNear}}
     :{type:'authored-visible'},
   completionCondition:{type:'pickup-collected',pickupId:p.id},
   // Compatibility view for older pause/save consumers; discoveryCondition is authoritative.
   discovery:{destroyableId:p.requiresDestroyableId||null,requiresAbility:p.requiresAbility||null,revealWhenNear:p.revealWhenNear?{...p.revealWhenNear}:null}
  }));
  this.syncSecretStates();
 }
 syncSecretStates(savedState=null){
  const saved=new Map((Array.isArray(savedState)?savedState:[]).filter(s=>s&&typeof s.id==='string').map(s=>[s.id,s]));
  for(const secret of this.secrets||[]){
   const pickup=this.pickups.find(p=>p.id===secret.pickupId),prior=saved.get(secret.id);
   if(!pickup)continue;
   secret.discovered=!!pickup.taken||!pickup.hidden||!!prior?.discovered||!!secret.discovered;
   if(secret.discovered)pickup.hidden=false;
   secret.completed=!!pickup.taken;
  }
  return this.secrets;
 }
 secretProgress(roomId){
  const records=(this.secrets||[]).filter(s=>s.room===roomId);
  const resolved=records.filter(s=>s.completed).length;
  const discovered=records.filter(s=>s.discovered).length;
  return {room:roomId,total:records.length,discovered,resolved,remaining:records.length-resolved,complete:records.length>0&&resolved===records.length};
 }
 discoverPortal(portal){
  if(!portal)return false;
  const link=portal.linkId||portal.id;
  let changed=false;
  for(const item of this.portals.filter(p=>p.id===portal.id||p.linkId===link)){
   if(!item.discovered){item.discovered=true;changed=true;}
   const source=this.room(item.room),destination=this.room(item.to);
   for(const knownRoom of [source,destination])if(knownRoom){if(!knownRoom.discovered)changed=true;knownRoom.discovered=true;knownRoom.mapHidden=false;}
  }
  return changed;
 }
 completePortal(portal){
  if(!portal)return false;
  this.discoverPortal(portal);
  const link=portal.linkId||portal.id;let changed=false;
  for(const item of this.portals.filter(p=>p.id===portal.id||p.linkId===link)){
   if(!item.completed){item.completed=true;changed=true;}
  }
  return changed;
 }
 applyPortalDiscovery(ids=[],completedIds=[],discoveredRoomIds=[]){
  const known=new Set(Array.isArray(ids)?ids:[]),completed=new Set(Array.isArray(completedIds)?completedIds:[]),rooms=new Set(Array.isArray(discoveredRoomIds)?discoveredRoomIds:[]);
  for(const portal of this.portals){portal.discovered=known.has(portal.id);portal.completed=completed.has(portal.id);}
  for(const room of this.rooms){
   const linked=this.portals.some(portal=>portal.discovered&&(portal.room===room.id||portal.to===room.id));
   room.discovered=room.id==='hub'||room.visited||rooms.has(room.id)||linked;
   room.mapHidden=!room.discovered;
  }
  return this.portals;
 }

 randomizeCircuitTargets(random=Math.random,storage=globalThis.localStorage){
  const key='brumaflor-circuit-patterns-v1',candidates=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1]];
  let previous={};try{previous=JSON.parse(storage?.getItem(key)||'{}')||{};}catch{previous={};}
  const used=new Set(),next={};
  for(const puzzle of this.puzzles.filter(q=>q.kind==='circuit')){
   const old=Array.isArray(previous[puzzle.id])?previous[puzzle.id].join(''):'';
   const available=candidates.filter(pattern=>pattern.join('')!==old&&!used.has(pattern.join('')));
   const choices=available.length?available:candidates.filter(pattern=>!used.has(pattern.join('')));
   const pick=choices[Math.min(choices.length-1,Math.floor(Math.max(0,Math.min(.999999,Number(random())||0))*choices.length))]||candidates[0];
   puzzle.target=[...pick];puzzle.states=[0,0,0];puzzle.progress=0;puzzle.solved=false;puzzle.rewardGranted=false;puzzle.relayGranted=false;
   refreshCircuitClue(puzzle);
   next[puzzle.id]=[...pick];used.add(pick.join(''));
  }
  try{storage?.setItem(key,JSON.stringify(next));}catch{}
  return next;
 }
 interactPuzzle(id,deviceIndex){const puzzle=this.puzzles.find(q=>q.id===id);if(!puzzle||puzzle.solved)return {status:'already-solved'};
  if(puzzle.kind==='sequence'){const expected=puzzle.sequence[puzzle.progress];if(deviceIndex!==expected){puzzle.progress=0;return {status:'wrong',progress:0};}puzzle.progress++;if(puzzle.progress>=puzzle.sequence.length){puzzle.solved=true;return {status:'solved',progress:puzzle.progress};}return {status:'progress',progress:puzzle.progress};}
  if(puzzle.kind==='timing'){const device=puzzle.devices.find(d=>d.index===deviceIndex);if(!device||deviceIndex!==puzzle.progress){puzzle.progress=0;return {status:'wrong',progress:0};}const timing=getTimingDeviceState(puzzle,device);const phase=timing.phase;if(!timing.inWindow){puzzle.progress=0;return {status:'mistimed',progress:0,phase};}puzzle.progress++;if(puzzle.progress>=puzzle.devices.length){puzzle.solved=true;return {status:'solved',progress:puzzle.progress};}return {status:'progress',progress:puzzle.progress};}
  if(puzzle.kind==='circuit'){const device=puzzle.devices.find(d=>d.index===deviceIndex);if(!device)return {status:'invalid'};if(device.console){if(puzzle.states.every((v,i)=>v===puzzle.target[i])){puzzle.solved=true;return {status:'solved'};}return {status:'incomplete'};}puzzle.states[deviceIndex]=1-puzzle.states[deviceIndex];return {status:'toggled',active:!!puzzle.states[deviceIndex]};}return {status:'invalid'};
 }
 gateOpen(g,p){if(g.ability==='cores')return (p.relays||0)>=3;if(g.ability==='finalAccess')return !!p.abilities.tripleJump&&!!p.abilities.dash;if(String(g.ability).startsWith('puzzle:'))return !!this.puzzles.find(q=>q.id===g.ability.slice(7))?.solved;return !!p.abilities[g.ability];}
 portalOpen(po,p){if(!po.gate)return true;if(po.gate==='cores')return (p.relays||0)>=3;if(po.gate==='finalAccess')return !!p.abilities.tripleJump&&!!p.abilities.dash;if(String(po.gate).startsWith('puzzle:'))return !!this.puzzles.find(q=>q.id===po.gate.slice(7))?.solved;return !!p.abilities[po.gate];}
 update(dt){for(const puzzle of this.puzzles)if(puzzle.kind==='timing'&&!puzzle.solved)puzzle.phase=(puzzle.phase+dt*puzzle.speed)%puzzle.period;for(const m of this.movers){const ox=m.x,oy=m.y;m.t+=dt*m.speed;m.x=m.baseX+Math.sin(m.t)*m.ampX;m.y=m.baseY+Math.sin(m.t)*m.ampY;m.dx=m.x-ox;m.dy=m.y-oy;}}
 enemySolids(room,p){return [...this.platforms.filter(q=>q.room===room&&q.blocksEnemies===true&&q.blocksPlayer===false),...this.barriers.filter(q=>q.room===room),...this.gates.filter(q=>q.room===room&&!this.gateOpen(q,p)),...this.destroyables.filter(q=>q.room===room&&!q.destroyed),...this.enemyBarriers.filter(q=>q.room===room)];}
 solids(room,p){let s=this.platforms.filter(q=>q.room===room&&q.blocksPlayer!==false&&(!q.requiresAbility||(q.requiresAbility==='finalAccess'?!!p.abilities.tripleJump&&!!p.abilities.dash:!!p.abilities[q.requiresAbility]))).map(q=>({...q}));s.push(...this.barriers.filter(q=>q.room===room).map(q=>({...q})));s.push(...this.movers.filter(m=>m.room===room).map(m=>({...m})));s.push(...this.gates.filter(g=>g.room===room&&!this.gateOpen(g,p)).map(g=>({...g,kind:'gate'})));s.push(...this.destroyables.filter(d=>d.room===room&&!d.destroyed).map(d=>({...d,kind:'wall'})));return s;}
 projectileSolids(room,p){const playerSolids=this.solids(room,p).filter(q=>q.blocksProjectiles!==false);const projectileOnly=this.platforms.filter(q=>q.room===room&&q.blocksProjectiles===true&&q.blocksPlayer===false);return [...playerSolids,...projectileOnly];}
 navigationSignature(room,actor={abilities:{}}){
  const bucket=value=>Math.round((Number(value)||0)/12);
  const shape=q=>[q.id,bucket(q.x),bucket(q.y),bucket(q.w),bucket(q.h),q.collisionProfile||'',q.blocksEnemies!==false,q.destroyed===true];
  const platforms=this.platforms.filter(q=>q.room===room).map(shape);
  const movers=this.movers.filter(q=>q.room===room).map(shape);
  const barriers=this.barriers.filter(q=>q.room===room).map(shape);
  const gates=this.gates.filter(q=>q.room===room).map(q=>[...shape(q),this.gateOpen(q,actor)]);
  const destroyables=this.destroyables.filter(q=>q.room===room).map(shape);
  const enemyBarriers=this.enemyBarriers.filter(q=>q.room===room).map(shape);
  return JSON.stringify([platforms,movers,barriers,gates,destroyables,enemyBarriers]);
 }
 navigationGraph(room,capabilities={}){
  const actor=capabilities.actor||{abilities:{}};
  const moving=this.movers.filter(m=>m.room===room),roomPlatforms=this.platforms.filter(q=>q.room===room);
  const supports=roomPlatforms.filter(q=>q.supportsPlayer!==false&&q.collisionProfile!=='vertical-thin'&&q.collisionProfile!=='traversable-column'&&((q.h<=32&&q.w>=50)||(q.y>=760&&q.w>=500)));
  const structural=roomPlatforms.filter(q=>q.blocksEnemies!==false&&q.collisionProfile!=='vertical-thin'&&q.collisionProfile!=='traversable-column'&&!supports.includes(q));
  const blockers=[...structural,...this.barriers.filter(q=>q.room===room),...this.gates.filter(q=>q.room===room&&!this.gateOpen(q,actor)),...this.destroyables.filter(q=>q.room===room&&!q.destroyed),...this.enemyBarriers.filter(q=>q.room===room)];
  return buildPlatformNavigationGraph([...supports,...moving],{...capabilities,blockers});
 }
 navigationNodes(room,capabilities={}){return this.navigationGraph(room,capabilities).nodes;}
}
