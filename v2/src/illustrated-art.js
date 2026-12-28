// Asset IDs follow the existing game catalog. WebP files are compiled by Vite.
export const arenaArt = {
  'excel-hydra': new URL('./art/arena-hydra.webp', import.meta.url).href
};
const cardFiles=import.meta.glob('./art/cards/*.webp',{eager:true,query:'?url',import:'default'});
export const cardArt=Object.fromEntries(Object.entries(cardFiles).map(([path,url])=>[path.split('/').pop().replace('.webp',''),url]));
const poseFiles=import.meta.glob('./art/heroes/*.webp',{eager:true,query:'?url',import:'default'});
export const heroArt=Object.fromEntries(['aegis','chronos','ember','elixir'].map(id=>[
  id,Object.fromEntries(['idle','cast','guard','hit','fallen','victory','signature','charge','release'].map(p=>[p,poseFiles['./art/heroes/'+id+'-'+p+'.webp']]).filter(([,url])=>url))
]));
