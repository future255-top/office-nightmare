import {CARD_BY_ID,HERO_BY_ID,rankedEffects} from './catalog.js';
export const rewardKey=r=>r.kind+':'+r.cardId;
export function rewardCard(r,rank=r.rank){
 const c=CARD_BY_ID[r.cardId],h=HERO_BY_ID[c.heroId];
 return {...c,color:h.color,rank,enabled:true,effects:rankedEffects(c.id,rank).map(e=>e.type==='damage'?{...e,amount:h.atk+e.bonus}:e)};
}
export function rewardPage(rewards,filter='all',page=0){
 const eligible=rewards.filter(r=>filter==='all'||r.heroId===filter);
 const count=Math.max(1,Math.ceil(eligible.length/4)),index=Math.max(0,Math.min(count-1,page));
 return {items:eligible.slice(index*4,index*4+4),count,index,total:eligible.length};
}
