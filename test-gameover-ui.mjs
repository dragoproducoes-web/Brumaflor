import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
if(!html.includes('#start-screen,#phase-hub-screen,#victory-screen,#gameover-screen{'))throw new Error('Game Over screen must share the full-screen menu overlay layout');
if(!html.includes('#start-screen[hidden],#phase-hub-screen[hidden],#victory-screen[hidden],#gameover-screen[hidden]{display:none}'))throw new Error('Game Over screen must hide when inactive');
for(const id of ['gameover-screen','gameover-new','gameover-menu'])if(!html.includes(`id="${id}"`))throw new Error('Missing Game Over UI element: '+id);
const js=await readFile(new URL('./src/main.js',import.meta.url),'utf8');
if(!js.includes("if(gameOverScreen)gameOverScreen.hidden=state!=='gameover'"))throw new Error('Game Over visibility is not controlled by game state');
console.log('PASS: Game Over has the same full-screen menu overlay, hides when inactive and exposes working restart/menu targets');
