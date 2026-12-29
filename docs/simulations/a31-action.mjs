import assert from 'node:assert/strict'
import {setup,cards,preview} from './k21-cards.mjs'
import {snapshot} from './k25-hand.mjs'
import {contact,echo} from './a31-motion.mjs'
const card=cards.find(c=>c.id==='chrono-rez')
assert.equal(card.animation,'chronos-absolute')
// The isolated level II comparison uses the same Hydra deal, with one K2.7 upgrade.
// In the campaign itself the upgrade is not issued before Hydra.
export function action(rank,last=false,ward=0,hp=80){
 assert([1,2].includes(rank))
 const a=setup({prize:rank===2?'+a':''})
 const s=setup().begin(0,9485)
 if(last){a.cast(s,'r');a.cast(s,'g')}
 s.ward=ward;s.boss=hp
 const before=snapshot(a,s),test=preview(a,s,'a')
 a.cast(s,'a')
 const after=snapshot(a,s)
 let life=hp,shield=ward
 const hits=[]
 function apply(amount,at,source){
  if(!life)return
  const block=Math.min(amount,shield),damage=Math.min(life,amount-block)
  shield-=block;life-=damage
  hits.push({source,at,block,damage,life,shield})
 }
 apply(rank===2?card.upgraded:card.value,contact,card.id)
 if(s.plus)apply(1,echo,'passive')
 assert.deepEqual([life,shield,hp-life,ward-shield],[s.boss,s.ward,test.damage,test.absorbed])
 return {rank,passive:hits.length===2,before,after,hp,ward,hits,life,shield}
}
export const read=(a,t)=>a.hits.reduce((h,k)=>t>=k.at?k.life:h,a.hp)
