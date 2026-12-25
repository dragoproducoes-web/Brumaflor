import fs from 'node:fs';
const ids=['hub','metro','cistern','canopy','foundry','archive','spire','nest','reactor','vault'];
for(const id of ids){for(const p of [`assets/environment/biomes/${id}.jpg`,`assets/environment/biomes/${id}_far.jpg`,`assets/environment/tiles/${id}_texture.jpg`])if(!fs.existsSync(p)||fs.statSync(p).size<1000)throw new Error('Missing/empty art asset: '+p);}
console.log('PASS: 10 biome paintings, 10 softened far layers and 10 texture plates are present');
