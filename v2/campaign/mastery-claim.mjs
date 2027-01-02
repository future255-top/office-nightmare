import {confirmUpgrade,rewardChoices} from './progression.mjs'
import {rewardIdentity} from './second-kitchen.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
// A kitchen return can carry consecutive claims. A later abandoned attempt
// with no reward must not erase the last paid selection for that stage.
export function masteryClaim(stage,index){
 const slot=stage>=10?stage-9:stage-6
 const previous=p=>(stage>=10?p.thirdKitchen:p.secondKitchen).events.findLast(e=>e[0]==='return'&&e[slot])?.[slot].choice??null
 const claimFor=({key,tier,branch})=>tier==='III'?{kind:tier,key,branch}:{kind:tier,key}
 function restored(p,book){
  const old=previous(p)
  return old&&rewardChoices(book).some(c=>same(rewardIdentity(c),old))?old:null
 }
 function settle(p,win,paid){
  const auto=restored(p,win.book)
  if(!paid){
   if(auto)throw Error('Chýba obnovená odmena')
   return win
  }
  const claim=p.claims[index]
  const choice=rewardIdentity({key:claim.key,tier:claim.kind,branch:claim.branch})
  if(p.claims.length!==index+1||!same(claimFor(choice),claim)||auto&&!same(choice,auto))
   throw Error('Neplatná odmena')
  return {...win,choice,book:confirmUpgrade(win.book,choice)}
 }
 function offered(offers,choice){
  return !!choice&&offers.some(o=>same(o,choice)||same(rewardIdentity(o),choice))
 }
 return {previous,claimFor,settle,restored,offered}
}
