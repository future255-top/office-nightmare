// K2.9 draft. This module has no storage, UI, sound or network access.
// Index by permanent hero ID, never by position in a shuffled party.
import assert from 'node:assert/strict'
import {maxHP} from './k16-match.mjs'

export const kitchens=Object.freeze([3,6,9])
export const kitchenAfter=boss=>kitchens.includes(boss)
const half=n=>Math.ceil(n/2)
export const limit=h=>h.wound?Math.ceil(3*h.max/4):h.max
export const recruit=(max)=>({max,hp:max,wound:false})
export const roster=()=>maxHP.slice(0,3).map(recruit)
const valid=(c,i)=>Number.isInteger(i)&&i>=0&&i<c.length
function check(pool){
 assert(pool.length>=3&&pool.length<=10)
 for(const h of pool){
  assert(Number.isInteger(h.max)&&h.max>=20&&typeof h.wound==='boolean')
  assert(Number.isInteger(h.hp)&&h.hp>0&&h.hp<=limit(h))
 }
}
function team(pool,ids){
 assert(ids.length===3&&new Set(ids).size===3&&ids.every(i=>valid(pool,i)))
}
// Call once after a new victory only. Retry always reuses the already paid lineup.
export function victory(boss,pool,party,hp,unlocks=[]){
 assert(Number.isInteger(boss)&&boss>=1&&boss<=10)
 check(pool);team(pool,party)
 assert(hp.length===3&&hp.some(n=>n>0))
 const next=pool.map(h=>({...h})),down=[]
 party.forEach((id,j)=>{
  const n=hp[j],h=next[id]
  assert(Number.isInteger(n)&&n>=0&&n<=limit(h))
  h.wound=n===0
  if(!n)down.push(id)
  // Revived HP is a target until the reward and next party are locked.
  h.hp=n+half(h.max-n)
 })
 next.push(...unlocks.map(recruit))
 check(next)
 return {boss,pool:next,last:party.slice(),down}
}
// Kitchen treatment clears the entire roster at the price of its one reward.
// Otherwise require all available substitutes, before an emergency is allowed.
export function available(s,idList,treat=false){
 team(s.pool,idList)
 const returning=s.down.filter(id=>idList.includes(id)).length
 return treat?kitchenAfter(s.boss):returning===Math.max(0,3-(s.pool.length-s.down.length))
}
export function lock(s,idList,choice,fee=4){
 if(s.ready)return s
 assert((kitchenAfter(s.boss)?['II','heal']:['II','NEW']).includes(choice))
 assert([0,4,6].includes(fee))
 assert(available(s,idList,choice==='heal'))
 const pool=s.pool.map(h=>({...h}))
 if(choice==='heal')pool.forEach((h,i)=>{pool[i]=recruit(h.max)})
 const emergency=choice==='heal'?[]:idList.filter(id=>s.down.includes(id))
 const donors=idList.filter(id=>!emergency.includes(id))
 const give=pool.map(()=>0),receive=pool.map(()=>0)
 if(emergency.length){
  // The transfer pays part of the revival. It cannot heal past the target.
  // An exhausted donor always keeps at least one HP.
  const due=fee*emergency.length/donors.length
  for(const id of donors){
   give[id]=Math.min(pool[id].hp-1,due)
   pool[id].hp-=give[id]
  }
  const paid=give.reduce((n,x)=>n+x,0)
  emergency.forEach((id,i)=>{
   receive[id]=Math.floor(paid/emergency.length)+Number(i<paid%emergency.length)
   const own=pool[id].hp-fee
   pool[id].hp=own+receive[id]
  })
 }
 check(pool)
 return {ready:true,pool,party:idList.slice(),choice,emergency,give,receive,
  rest:choice==='heal'?[]:s.down.filter(id=>!idList.includes(id))}
}
