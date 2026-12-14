import {createPauseMenuState,currentPausePage,pushPausePage,backPausePage,PAUSE_MENU_ITEMS} from './src/pause-menu.js';
const state=createPauseMenuState();
if(currentPausePage(state)!=='root'||PAUSE_MENU_ITEMS.length!==11)throw new Error('Pause root must expose eleven clear navigation options');
pushPausePage(state,'inventory');pushPausePage(state,'controls');
if(currentPausePage(state)!=='controls')throw new Error('Opening a submenu must place it on top of the stack');
if(backPausePage(state)!=='back'||currentPausePage(state)!=='inventory')throw new Error('ESC from a nested page must return exactly one level');
if(backPausePage(state)!=='back'||currentPausePage(state)!=='root')throw new Error('ESC from the next page must return to root');
if(backPausePage(state)!=='resume'||currentPausePage(state)!=='root')throw new Error('ESC at root must request resume without corrupting the stack');
console.log('PASS: pause menu navigation stack supports nested pages and ESC returns one level before resuming');
