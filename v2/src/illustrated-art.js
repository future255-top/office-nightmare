// Asset IDs follow the existing game catalog. WebP files are compiled by Vite.
export const arenaArt = {
  'excel-hydra': new URL('./art/arena-hydra.webp', import.meta.url).href
};
// The old baked Hydra remains a safe, backwards-compatible loading fallback.
// The independent boss is only drawn when BOTH clean plate and idle are decoded.
export const arenaPlates = {
  'excel-hydra': new URL('./art/arena-hydra-clean.webp', import.meta.url).href
};
export const bossArt = {
  'excel-hydra': {
    idle: new URL('./art/bosses/hydra-idle.webp', import.meta.url).href,
    attack: new URL('./art/bosses/hydra-attack.webp', import.meta.url).href,
    hit: new URL('./art/bosses/hydra-hit.webp', import.meta.url).href,
    defeat: new URL('./art/bosses/hydra-defeat.webp', import.meta.url).href
  }
};
const cardFiles=import.meta.glob('./art/cards/*.webp',{eager:true,query:'?url',import:'default'});
export const cardArt=Object.fromEntries(Object.entries(cardFiles).map(([path,url])=>[path.split('/').pop().replace('.webp',''),url]));
const poseFiles=import.meta.glob('./art/heroes/*.webp',{eager:true,query:'?url',import:'default'});
export const heroArt=Object.fromEntries(['aegis','chronos','ember','elixir'].map(id=>[
  id,Object.fromEntries(['idle','cast','guard','hit','fallen','victory','signature','charge','release'].map(p=>[p,poseFiles['./art/heroes/'+id+'-'+p+'.webp']]).filter(([,url])=>url))
]));
