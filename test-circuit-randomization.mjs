import {World} from './src/world.js';
const values=new Map();const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};
const w1=new World();const first=w1.randomizeCircuitTargets(()=>0,storage);const puzzles1=w1.puzzles.filter(p=>p.kind==='circuit');
if(puzzles1.length!==3)throw new Error('Expected three A/B/C circuit puzzles');
const patterns=puzzles1.map(p=>p.target.join(''));
if(new Set(patterns).size!==3||patterns.some(v=>v==='000'||v==='111'))throw new Error('Each circuit must receive a distinct non-trivial three-line target');
for(const p of puzzles1){const active=p.target.map((v,i)=>v?['A','B','C'][i]:null).filter(Boolean);const inactive=p.target.map((v,i)=>!v?['A','B','C'][i]:null).filter(Boolean);for(const id of active)if(!p.clue.includes(id))throw new Error('Dynamic clue must mention each active line');for(const id of inactive)if(!p.clue.includes(id))throw new Error('Dynamic clue must mention each inactive line');}
const w2=new World();const second=w2.randomizeCircuitTargets(()=>0,storage);
for(const p of puzzles1)if(first[p.id].join('')===second[p.id].join(''))throw new Error('A new campaign must not repeat the same puzzle pattern for a given circuit');
const w3=new World();const third=w3.randomizeCircuitTargets(()=>.999,storage);if(Object.values(third).some(v=>!Array.isArray(v)||v.length!==3))throw new Error('Randomized target must remain a three-line binary pattern');
console.log('PASS: circuit targets vary between campaigns, avoid duplicate/degenerate patterns, and regenerate matching clues');
