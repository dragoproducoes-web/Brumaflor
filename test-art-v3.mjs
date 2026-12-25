import fs from 'node:fs';
const types=['crawler','drone','spitter','stalker','burrower','turret','brute','moth','skitter','sentinel','lantern','burster'];
for(const t of types){const p=`assets/art_v2/enemies/${t}.svg`;if(!fs.existsSync(p)||!fs.readFileSync(p,'utf8').includes('<svg'))throw new Error('Missing enemy art '+t);}
for(const skin of ['forge','storm','core'])if(!fs.existsSync(`assets/art_v2/enemies/warden_${skin}.svg`))throw new Error('Missing boss art '+skin);
if(!fs.existsSync('assets/art_v2/platforms_foreground_atlas.png'))throw new Error('Missing platform/foreground atlas');
if(!fs.existsSync('assets/art_v2/puzzles/resonance_node.svg'))throw new Error('Missing puzzle object art');
console.log('PASS: platform atlas, 12 enemy archetypes, 3 boss variants and puzzle-object artwork present');
