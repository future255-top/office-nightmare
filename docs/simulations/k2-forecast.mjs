// For K2 spells with no draw: assess one play and then end the turn.
// Never read the next card or expose future draws. The source state stays untouched.
import assert from 'node:assert/strict'
export function forecast(cards,a,s,k,aim){
 const c=cards.find(v=>v.key===a.active(k))
 assert(c&&s.hand.includes(k)&&s.e>=a.cost(k))
 if(a.targeted(k))assert(Number.isInteger(aim)&&s.life[aim]>0)
 const x=structuredClone(s)
 a.cast(x,k,aim)
 const live=x.life.slice()
 const immediate={id:c.id,cost:s.e-x.e,damage:s.boss-x.boss,absorbed:s.ward-x.ward,
  heal:live.map((hp,i)=>hp-s.life[i]),shield:x.sh.map((n,i)=>n-s.sh[i]),
  charge:x.charge,signer:s.b&&s.t===2?x.signer:null,queued:x.fire.slice(),weak:x.weak}
 const r=a.resolve(x)
 // Recovery is conditional on the target surviving and combat continuing.
 const ongoing=x.boss>0&&x.life.some(Boolean)
 const recovery=x.life.map((hp,i)=>ongoing&&hp>0?Math.min(a.life[i]-hp,x.recover[i]):0)
 return {...immediate,targets:r.target,loss:live.map((hp,i)=>hp-x.life[i]),recovery,
  tick:r.tick,echo:r.echo,reflected:r.reflected,crystal:x.crystal,remaining:x.boss,
  interrupted:x.interrupted,remainingFire:x.fire.slice()}
}
