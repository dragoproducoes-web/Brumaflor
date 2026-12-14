import {Renderer} from './src/renderer.js';
const calls=[];
const ctx={save(){},restore(){},translate(){},scale(){},drawImage(...args){calls.push(args);},fillRect(){},beginPath(){},ellipse(){},fill(){},stroke(){},arc(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},strokeRect(){},fillText(){}};
const renderer=Object.create(Renderer.prototype);renderer.g=ctx;renderer.images={};renderer.rr=()=>{};
const sheet={complete:true,naturalWidth:2048,naturalHeight:256};
renderer.images.enemyAnimV5_crawler=sheet;
renderer.drawEnemy({type:'crawler',x:10,y:20,w:36,h:46,t:.3,dir:1,flash:0,hp:10,maxHp:10},0);
if(calls.length!==1||calls[0][0]!==sheet||calls[0][1]!==512||calls[0][2]!==0||calls[0][3]!==256||calls[0][4]!==256)throw new Error('Approved 8-frame enemy spritesheet was loaded but not rendered with its real frame rectangle');
console.log('PASS: ready V5 enemy animation strips are selected and cropped as 8 native 256x256 frames');
