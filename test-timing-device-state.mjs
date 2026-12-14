import {getTimingDeviceState} from './src/world.js';
const puzzle={period:4,phase:1,window:[1,2]},device={phaseOffset:.2};
const active=getTimingDeviceState(puzzle,device);
if(Math.abs(active.progress-.3)>.0001||!active.inWindow||Math.abs(active.phase-1.2)>.0001)throw new Error('Timing visual state must report the shared phase and valid interaction window');
const inactive=getTimingDeviceState({...puzzle,phase:3.2},device);
if(inactive.inWindow)throw new Error('Timing visual must clearly leave the valid window when phase moves outside it');
console.log('PASS: timing-puzzle visuals and interaction logic can consume one shared normalized phase/window calculation');
