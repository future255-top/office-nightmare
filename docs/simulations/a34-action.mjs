// A3.4 · time in seconds from confirmation. The rule and payment belong to K2.12d.
import assert from 'node:assert/strict'
import {arena} from './k212d-lab.mjs'
import {setup} from './k21-cards.mjs'
import {snapshot} from './k25-hand.mjs'
import {byKey} from './k212-audit.mjs'
import {pose as react} from './a33-action.mjs'
import {motion} from './a31-motion.mjs'
import {sample} from '../../v2/lab/a2/tracks.js'
import {spin,add,smooth as S} from '../../v2/lab/a01/pose.js'

export const release=.835,hit=1.145,passive=1.685,rest=1.69
export const echoCard={id:byKey.get('B').id,key:'B',cost:2,name:'Časová ozvena',animation:'chronos-echo'}
assert.equal(echoCard.id,'chrono-uzavierka')
export function experiment(rank=1,team=0,slot='u'){
 assert([1,2].includes(rank))
 const ctx=arena(team,'normal',slot,rank,'cap5',1,3)
 assert.equal(ctx.a.active(slot),echoCard.key)
 assert.equal(ctx.a.cost(slot),echoCard.cost)
 return {...ctx,rank,slot}
}
export function predict(ctx,s){
 const {rank,a,slot}=ctx
 assert(s.hand.includes(slot)&&s.e>=a.cost(slot)&&s.life[a.owner(slot)]>0&&s.boss>0)
 const prior=s.watchTurn===s.turn&&s.atLoan===s.loan?s.direct:0
 const bonus=Math.min(5,prior),base=rank===1?8:10
 return {base,prior,bonus,raw:base+bonus}
}
export function resolve(ctx,s){
 const {slot,rank}=ctx
 const value=predict(ctx,s)
 const x=structuredClone(s)
 ctx.cast(x,slot)
 assert.equal(x.direct,value.raw)
 assert.equal(x.e,s.e-2)
 assert.equal(x.feature,value.bonus>0)
 assert.deepEqual(x.fire,s.fire)
 let hp=s.boss,ward=s.ward
 const hits=[]
 function apply(kind,at,amount){
  if(!hp)return
  const block=Math.min(ward,amount),lost=Math.min(hp,amount-block)
  ward-=block;hp-=lost
  hits.push({kind,at,block,lost,hp,ward})
 }
 // The echo augments one strike. Only Presný súčet can cause a second hit.
 apply('direct',hit,value.raw)
 if(x.plus)apply('echo',passive,1)
 assert.deepEqual([hp,ward],[x.boss,x.ward])
 return {rank,...value,turn:s.turn,life:s.life.slice(),hp:s.boss,ward:s.ward,
  resolved:{hp,ward},hits,echo:hits.length===2?passive:null,total:s.boss-hp,blocked:s.ward-ward}
}
export function shot(rank,sequence,shield=false){
 const base=setup(),ctx=experiment(rank)
 // For visual comparison only: project one reward onto a Hydra deal on R2.1.
 const s={...base.begin(0,shield?1547:243),loan:0}
 if(shield)for(let i=0;i<3;i++)base.end(s)
 const start=s.boss
 for(const k of sequence)ctx.cast(s,k,0)
 const before=snapshot(ctx.a,s),v=resolve(ctx,s)
 const end=structuredClone(s);ctx.cast(end,ctx.slot)
 const after=snapshot(ctx.a,end)
 assert.deepEqual(ctx.a.intent(s).forces,[13,0,0])
 assert(before.keys.includes('B')&&!after.keys.includes('B'))
 if(rank===2)before.upgraded.push('B')
 return {...v,sequence,before,after,teamLoss:start-end.boss}
}
export const examples=()=>[shot(1,'dv'),shot(1,'vd'),shot(1,'d',true),shot(2,'a')]

// Cubic interpolation with a longer hold before the hourglass turns.
const keys=[[0,0],[.15,.087],[.35,.20],[.59,.232],[.72,.24],[release,.29],[1.00,.38],[1.24,.49],[1.48,.61],[rest,.7]]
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
export function pose(a,t,time=t+1.6,reduced=false){
 if(reduced)return sample(1.6)
 const p=t<=hit?sample(time):react(a,t,time)
 if(t<=0||t>=rest)return p
 const m=motion(time,phase(t),a.rank,false).chronos
 const hold=S(t,.07,.45)*(1-S(t,.74,1.08))
 const turn=S(t,.36,.71)*(1-S(t,.71,.955))
 const thrust=S(t,.745,.839)*(1-S(t,.84,.945))
 const recoil=S(t,release,.95)*(1-S(t,.95,1.32))
 const lean=-.072*hold+.039*thrust-.035*recoil
 const shift=[-2.1*hold+1.85*thrust-1.6*recoil,1.6*hold-2*thrust+1.07*recoil]
 for(const key of ['shoulder','elbow','hand','farElbow','farHand','head','other'])m[key]=add(spin(m[key],m.base,lean),shift)
 for(const key of ['base','belt'])m[key]=add(m[key],shift)
 for(const key of ['upper','lower','rear','lean'])m[key]+=lean
 m.swing+=.16*hold*Math.sin(7.7*t)+.18*recoil-.077*thrust
 m.tilt+=lean*.58-.09*hold
 // The right palm leads the turn. Rotate the forearms around the moving elbows.
 const lead=-.23*hold-.195*turn+.13*thrust
 m.lower+=lead;m.hand=spin(m.hand,m.elbow,lead)
 m.farHand=spin(m.farHand,m.farElbow,.20*hold-.36*turn+.12*thrust)
 p.chronos=m
 return p
}
