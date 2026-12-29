// Požičaný čas. Read-only presentation snapshot of the approved K2.11 action.
import assert from 'node:assert/strict'
import {arena} from './k211-loan.mjs'
import {snapshot} from './k25-hand.mjs'
import {cards} from './k21-cards.mjs'
import {motion} from './a31-motion.mjs'
import {sample} from '../../v2/lab/a2/tracks.js'
import {add,spin,smooth as S} from '../../v2/lab/a01/pose.js'

export const slot=cards.find(c=>c.id==='chrono-posun')
export const send=.91,travel=.595,delay=.126,rest=1.60
export const when=(i,rank)=>send+i*delay+.052*(rank-1)
export function scene(rank=1,seed=2){
 assert([1,2].includes(rank))
 // Same first Hydra hand on both levels. The rank II upgrade is a presentation fixture.
 const ctx=arena(rank===1?'KeeperI':'KeeperII')
 const s=arena('HydraI').begin(seed)
 assert(s.hand.includes(slot.key))
 const before=snapshot(ctx.a,s)
 ctx.cast(s,slot.key)
 const after=snapshot(ctx.a,s),refund=after.energy-before.energy+1
 const next=structuredClone(s)
 ctx.advance(next,[])
 assert.equal(after.energy,4+rank);assert.equal(s.loan,1)
 assert.equal(s.boss,80);assert.equal(s.charge,1);assert(!s.plus)
 assert.equal(next.e,3);assert.equal(next.loan,0)
 const commit=when(refund-1,rank)+travel
 return {rank,refund,before,after,commit,net:after.energy-before.energy,next:next.e,loan:s.loan}
}
export const stateAt=(a,t)=>t<a.commit?a.before:a.after
// Map the approved reach to a longer, suspended two-hand gesture.
// The lift leads the wrist rotation, then the weight travels back to the heels.
const keys=[[0,0],[.128,.074],[.27,.152],[.49,.222],[.743,.252],[.895,.276],[1.04,.351],[1.18,.437],[1.39,.577],[rest,.7]]
export function phase(t){
 if(t<=0)return 0
 for(let i=1;i<keys.length;i++){
  const [b,v]=keys[i]
  if(t>b)continue
  const [a,u]=keys[i-1],[x,y]=keys[Math.max(0,i-2)],[z,w]=keys[Math.min(i+1,keys.length-1)]
  const q=(t-a)/(b-a)
  return u+(v-u)*q*q*(3-2*q)+(b-a)*q*(1-q)*((1-q)*(v-y)/(b-x)-q*(w-u)/(z-a))
 }
 return .7
}
export function pose(time,t,rank,reduced=false){
 const p=sample(reduced?1.4:time)
 if(reduced||t<=0||t>=rest)return p
 // Bring over only the actor. A time loan never sends a hit to the boss.
 const m=motion(time,phase(t),1,false).chronos
 const lift=S(t,.09,.59)*(1-S(t,1.05,1.58))
 const recoil=S(t,.86,1.048)*(1-S(t,1.048,1.415))
 const lean=-.071*lift-.022*recoil
 const shift=[-1.6*lift,-.5*lift+recoil]
 for(const k of ['shoulder','elbow','hand','farElbow','farHand','head','other'])m[k]=add(spin(m[k],m.base,lean),shift)
 for(const k of ['belt','base'])m[k]=add(m[k],shift)
 for(const k of ['upper','lower','rear','lean'])m[k]+=lean
 m.tilt-=.114*lift
 m.swing+=.16*lift*Math.sin((t-.18)*8)-.10*recoil
 p.chronos=m
 return p
}
export const origin=(m,t)=>[(m.hand[0]+m.farHand[0])*.5,214+41*(1-S(t,.17,.56))-6*S(t,.72,1.14)]
