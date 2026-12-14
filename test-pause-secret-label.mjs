import {formatSecretEntry} from './src/pause-menu.js';
const secret={id:'secret:cache-hub',discovered:true,completed:false,reward:{type:'secret',label:'CÂMARA OCULTA'}};
if(formatSecretEntry(secret)!=='CÂMARA OCULTA — DESCOBERTO · PENDENTE'){
  throw new Error('Secret log must render its human label and state, never [object Object]');
}
secret.completed=true;
if(formatSecretEntry(secret)!=='CÂMARA OCULTA — RESOLVIDO')throw new Error('Completed secret must be labeled as resolved');
console.log('PASS: pause secret log formats reward labels and completion state as readable text');
