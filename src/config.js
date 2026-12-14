export const VIEW={w:960,h:540};
export const PHYSICS={gravity:1850,maxFall:1050,groundAccel:2200,airAccel:1250,groundFriction:.0000001,airFriction:.12,groundBrake:4600,maxSpeed:330,jumpVelocity:-690,airJumpVelocity:-610,dashSpeed:790,dashDuration:.19,dashCooldown:.62};
export const ROOM={w:4800,h:900,tile:48};
// Layout de mundo: coordenadas são apenas para o mapa; cada sala tem geometria e saídas próprias.
export const ROOMS=[
{id:'hub',name:'DISTRITO DAS RAÍZES',gx:0,gy:0,theme:'city',desc:'O último abrigo da superfície.'},
{id:'metro',name:'LINHA MORTA',gx:1,gy:0,theme:'transit',desc:'Túneis ferroviários inundados.'},
{id:'cistern',name:'CISTERNAS',gx:2,gy:0,theme:'water',desc:'Reservatórios sob a cidade.'},
{id:'canopy',name:'JARDINS DE VIDRO',gx:3,gy:0,theme:'garden',desc:'A vegetação rompeu a cúpula.'},
{id:'foundry',name:'FORJA SUBTERRÂNEA',gx:3,gy:1,theme:'forge',desc:'Caldeiras ainda alimentadas.'},
{id:'archive',name:'ARQUIVO CENTRAL',gx:2,gy:1,theme:'archive',desc:'Memórias armazenadas em máquinas.'},
{id:'spire',name:'TORRE DE SINAL',gx:1,gy:1,theme:'citadel',desc:'Um sinal atravessa a tempestade.'},
{id:'nest',name:'NINHO DE CABOS',gx:0,gy:1,theme:'organic',desc:'A infraestrutura tornou-se organismo.'},
{id:'reactor',name:'REATOR ABISSAL',gx:0,gy:2,theme:'reactor',desc:'O coração que não deveria pulsar.'},
{id:'vault',name:'CÂMARA DO NÚCLEO',gx:1,gy:2,theme:'core',desc:'Origem do silêncio.'}
];
export const THEME={city:{sky:'#101d2b',far:'#1b3540',mid:'#27434b',rock:'#34434a',top:'#78908b',glow:'#6ad6d3'},transit:{sky:'#0b1424',far:'#182a3c',mid:'#263a4c',rock:'#354454',top:'#8098a7',glow:'#60b8e9'},water:{sky:'#071b29',far:'#103444',mid:'#155064',rock:'#244d5a',top:'#75b7b8',glow:'#4ce1db'},garden:{sky:'#101d25',far:'#233d37',mid:'#365748',rock:'#40594c',top:'#9cae75',glow:'#a6e58c'},forge:{sky:'#21131a',far:'#40232a',mid:'#633a35',rock:'#55413d',top:'#d28a58',glow:'#ff9857'},archive:{sky:'#111629',far:'#202b48',mid:'#343c59',rock:'#41485c',top:'#9ba9c1',glow:'#a5c7ff'},citadel:{sky:'#121426',far:'#29263f',mid:'#3a3553',rock:'#4b465d',top:'#b2a4c8',glow:'#cf9cff'},organic:{sky:'#101b20',far:'#1e3937',mid:'#2d5147',rock:'#3b5149',top:'#a3b47c',glow:'#d2e88b'},reactor:{sky:'#170f20',far:'#34213e',mid:'#51334c',rock:'#51404e',top:'#ba7f9e',glow:'#ff79bd'},core:{sky:'#0b101d',far:'#1d263b',mid:'#303e5a',rock:'#485267',top:'#b7c5dc',glow:'#e7d28b'}};
