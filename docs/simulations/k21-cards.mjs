// Chronos K2.1 draft. Keys a/r/u/B are internal to the old simulator only.
// Stable IDs link to the game catalogue. This file must never rewrite a v1 save.
import assert from 'node:assert/strict'
import {training} from './k15-rules.mjs'
import {profile} from './k161-keeper.mjs'
const draft = [
 ['chrono-rez','a','Absolútna hodnota',1,'boss','attack',8,10,'absolute','Útok 8','Útok 10'],
 ['chrono-posun','r','Náhodná vzorka',1,'none','draw',2,3,'sample','Potiahni 2 karty','Potiahni 3 karty'],
 ['chrono-prepocet','u','Súčet hodnôt',2,'boss','detonate',10,12,'sum','Útok 10|Odpáľ horenie','Útok 12|Odpáľ horenie'],
 ['chrono-uzavierka','B','Maticový súčin',3,'boss','double',8,9,'matrix','Útok 2 × 8','Útok 2 × 9']
]
export const cards=Object.freeze(draft.map(([id,key,name,cost,target,effect,value,upgraded,animation,face,rankII],tile)=>Object.freeze({
 id,key,name,cost,target,effect,value,upgraded,animation:'chronos-'+animation,face,rankII,tile,
 heroId:'chronos',starter:key!=='B',artId:'card-'+id
})))
export const matrix=cards.find(c=>c.key==='B')
export function setup({team=0,prize='',rankII=false,power}={}){
 assert(!rankII||['*a','*r','*u'].includes(prize))
 assert(power===undefined||!rankII)
 const matrixPower=power??(rankII?matrix.upgraded:matrix.value)
 return training({team,handSize:5,keeper:profile(),prize,matrixPower})
}
// Derive the preview from an actual cast. Never show a future draw or a passive twice.
export function preview(a,s,k){
 const c=cards.find(v=>v.key===a.active(k))
 assert(c&&s.hand.includes(k)&&s.e>=a.cost(k))
 const x=structuredClone(s)
 a.cast(x,k)
 return {id:c.id,cost:s.e-x.e,damage:s.boss-x.boss,absorbed:s.ward-x.ward,
  cards:x.hand.length-s.hand.length+1,ignite:s.burn-x.burn,passive:x.plus,charge:x.charge,
  signer:s.b&&s.t===2?x.signer:null}
}
