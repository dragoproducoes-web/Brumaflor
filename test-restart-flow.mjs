import {World} from './src/world.js';import {Player} from './src/player.js';import {saveGame,loadGame,clearSave,hasSavedGame,savedDifficulty} from './src/save.js';
const data=new Map();globalThis.localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
clearSave();if(hasSavedGame())throw new Error('Clear save did not remove previous run');
let w=new World('hard'),p=new Player();p.difficulty='hard';p.relays=3;w.enemies.find(e=>e.id==='boss-last-signal').alive=false;w.completed=true;
if(!saveGame(p,w)||!hasSavedGame()||savedDifficulty()!=='hard')throw new Error('Completed run was not persisted');
w=new World(savedDifficulty());p=new Player();if(!loadGame(p,w)||w.completed||!w.campaignShip?.unlocked||p.relays!==3)throw new Error('Continue did not restore the final-boss ship boarding state');
clearSave();w=new World('easy');p=new Player();if(hasSavedGame()||w.difficulty!=='easy'||p.relays!==0||p.abilities.dash)throw new Error('New game does not start from a clean state');
console.log('PASS: legacy completed saves migrate to ship boarding, saves can be cleared, and a new run resets state with selected difficulty');
