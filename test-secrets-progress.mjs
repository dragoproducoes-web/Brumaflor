import {World} from './src/world.js';

const world=new World();
const catalog=world.secrets;
if(catalog.length!==14)throw new Error(`Expected 14 authored hidden rewards, got ${catalog.length}`);
for(const id of ['cache-secret-nest-1500','cache-secret-archive-2950','cache-secret-vault-4400','weapon-thorn-cache','weapon-arc-cache','life-secret-hub','life-secret-canopy','life-secret-vault']){
  if(!catalog.some(s=>s.pickupId===id))throw new Error(`Missing stable secret record for ${id}`);
}
for(const record of catalog){
  if(!record.biome||record.biome!==record.room)throw new Error(`Secret ${record.id} must identify its biome explicitly`);
  if(!record.discoveryCondition?.type||!record.completionCondition?.type)throw new Error(`Secret ${record.id} must expose structured discovery and completion conditions`);
}
const finalLife=catalog.find(s=>s.pickupId==='life-secret-vault');
if(finalLife.discoveryCondition.type!=='ability-proximity'||finalLife.discoveryCondition.requiresAbility!=='finalAccess'||finalLife.completionCondition.type!=='pickup-collected')throw new Error('Final-life secret must declare its ability-gated proximity and pickup completion conditions');
const hubLife=catalog.find(s=>s.pickupId==='life-secret-hub');
if(hubLife.discoveryCondition.type!=='destroyable-open'||hubLife.discoveryCondition.destroyableId!=='secret-hub-life-wall')throw new Error('Hub life must declare the wall-open discovery condition');
const nest=world.secrets.find(s=>s.pickupId==='cache-secret-nest-1500');
const pickup=world.pickups.find(p=>p.id===nest.pickupId);
pickup.hidden=false;
world.syncSecretStates();
if(!nest.discovered||nest.completed)throw new Error('Revealing a reward must discover, but not complete, its secret');
const progress=world.secretProgress('nest');
if(progress.total!==4||progress.discovered!==1||progress.resolved!==0||progress.remaining!==4)throw new Error(`Incorrect secret progress: ${JSON.stringify(progress)}`);
pickup.taken=true;
world.syncSecretStates();
if(!nest.completed||world.secretProgress('nest').resolved!==1)throw new Error('Collecting a reward must complete exactly that secret');
const empty=world.secretProgress('hub');
if(empty.total!==1||empty.resolved!==0)throw new Error('Hidden extra-life secret must be tracked in its authored biome');
const noSecrets=world.secretProgress('metro');
if(noSecrets.total!==0||noSecrets.complete)throw new Error('A biome without registered secrets must not receive a vacuous 100% seal');
console.log('PASS: 14 stable hidden-reward records, discovery differs from completion, per-biome progress is truthful and empty biomes do not receive a false seal');
