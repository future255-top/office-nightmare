import {training, parties} from './k15-rules.mjs'
import assert from 'node:assert/strict'
export const maxHP=[48,32,28,34]
export const restores=['full','half','four']
export function recover(life,mode){
 assert(restores.includes(mode)&&life.length===3)
 return maxHP.map((m,i)=>{
  if(i===3)return m
  const hp=life[i]
  assert(Number.isInteger(hp)&&hp>=0&&hp<=m)
  if(mode==='full')return m
  return mode==='half'?hp+Math.ceil((m-hp)/2):Math.min(m,hp+4)
 })
}
export function entry(life,mode,team){
 const pool=recover(life,mode)
 return parties[team].map(h=>pool[h])
}
export const keeperSeed=seed=>(Math.imul(seed,48271) + 71)>>>0
export function match({handSize=4,restore='half',area=2,team=0,prize='',seed=53,previous=null,keeper=null}={}){
 assert(restores.includes(restore)&&Number.isSafeInteger(seed)&&seed>0)
 const b=Number(previous!==null)
 const a=training({handSize,team,prize,area,keeper})
 const hp=b?entry(previous,restore,team):a.life
 const s=a.begin(b,b?keeperSeed(seed):seed,hp)
 return {a,s,hp,seed,handSize,restore,area,team,prize,previous,keeper}
}
