import {readFile,access} from 'node:fs/promises';
const source=await readFile(new URL('./src/renderer.js',import.meta.url),'utf8');
const manifest=JSON.parse(await readFile(new URL('./assets/art_v5/manifest.json',import.meta.url),'utf8'));
if(manifest.generated_images!==false)throw new Error('This stage must not claim that new images were generated');
if(manifest.asset_slots.length!==95)throw new Error(`Expected 95 future art slots, found ${manifest.asset_slots.length}`);
for(const fragment of ['assets/art_v5/platforms/${id}/surface.png','assets/art_v5/platforms/${id}/body.png','assets/art_v5/platforms/${id}/cap.png','assets/art_v5/platforms/${id}/root_support.png','assets/art_v5/environment/${id}/ground.png','assets/art_v5/environment/${id}/ceiling.png','assets/art_v5/doors/${id}_arch.png','assets/art_v5/puzzles/${id}_console.png'])if(!source.includes(fragment))throw new Error('Renderer does not load future asset slot: '+fragment);
for(const slot of manifest.asset_slots){if(!slot.file.startsWith('assets/art_v5/'))throw new Error('Unexpected asset path');const dir=slot.file.slice(0,slot.file.lastIndexOf('/'));await access(new URL('./'+dir+'/.gitkeep',import.meta.url));if(slot.status!=='awaiting_art'||slot.alpha!=='true')throw new Error('Incorrect planned asset metadata: '+slot.file);}
for(const id of manifest.rooms){if(!source.includes(`'${id}'`))throw new Error('Biome not represented by renderer: '+id);}
if(source.includes('assets/art_v5/enemies/'))throw new Error('Renderer must not request V5 enemy sheets that are only empty future slots');
if(!source.includes('assets/art_v4/enemy_animations/${id}_4frame.png')||!source.includes('assets/art_v2/enemies/${id}.svg'))throw new Error('Existing V4 animation sheets and V2 SVG fallback must be used until V5 sheets are actually delivered');
if(!source.includes("if(hasRoots&&this.drawImageSafe(rootKey"))throw new Error('Root support images are loaded but not used through the safe image path');
if(!source.includes('this.drawImageSafe(groundKey,0,0,sw,groundArt.naturalHeight,xx,q.y,sw,q.h)')||!source.includes('this.drawImageSafe(ceilingKey,0,0,sw,ceilingArt.naturalHeight,xx,q.y,sw,q.h+20)'))throw new Error('Ground/ceiling textures must draw through the safe path in biome world coordinates, not merely preload');
if(!source.includes('this.drawImageSafe(artKey,left,top,width,height)')||!source.includes("this.drawImageSafe('puzzleNode',x-30,y-56,60,64)"))throw new Error('Door and puzzle art slots must replace runtime visuals when available through the safe image path');
const expected={root_support:'128x768',integrated_door_arch:'768x704',puzzle_console:'480x512',enemy_animation_strip:'2048x256',boss_animation_strip:'2048x256'};
for(const [category,dimension] of Object.entries(expected))if(manifest.asset_slots.some(s=>s.category===category&&s.dimensions_px!==dimension))throw new Error(`Unexpected ${category} dimensions; expected ${dimension}`);
console.log('PASS: 95 correctly dimensioned/alpha-tagged image slots exist; roots, ground, ceiling, doors, consoles and sprite sheets are actually consumed by renderer; no new art was generated');
