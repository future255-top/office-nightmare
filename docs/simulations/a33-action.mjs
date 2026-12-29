// Timeline for chrono-prepocet. All times are seconds since confirmation.
import assert from 'node:assert/strict'
import {setup,cards,preview} from './k21-cards.mjs'
import {snapshot} from './k25-hand.mjs'
import {motion} from './a31-motion.mjs'
import {sample} from '../../v2/lab/a2/tracks.js'
import {add,spin,smooth as S} from '../../v2/lab/a01/pose.js'

export const release=.705,hit=.875,fire=1.42,echo=1.89,rest=1.49
export const card=cards.find(c=>c.id==='chrono-prepocet')
assert.equal(card.animation,'chronos-sum')
export function plan(a,s){
 const rank=a.up('u')?2:1,profile=preview(a,s,'u'),raw=rank===1?card.value:card.upgraded
 const before=snapshot(a,s),x=structuredClone(s)
 a.cast(x,'u')
 const doses=s.fire.slice(),core=Number(!s.ignited&&x.ignited)
 let hp=s.boss,ward=s.ward
 const hits=[]
 function apply(kind,at,amount,bypass=false){
  const alive=hp>0
  const block=bypass?0:Math.min(ward,amount)
  const lost=Math.min(hp,amount-block)
  ward-=block;hp-=lost
  if(alive&&(block||lost))hits.push({kind,at,block,lost,hp,ward})
 }
 apply('direct',hit,raw)
 if(doses.length)apply('fire',fire,doses.reduce((a,b)=>a+b,core),true)
 if(x.plus)apply('echo',doses.length?echo:1.31,1)
 assert.deepEqual([hp,ward,s.boss-hp,s.ward-ward,x.burn,x.fire],[x.boss,x.ward,profile.damage,profile.absorbed,0,[]])
 assert.equal(x.e,s.e-2)
 return {rank,raw,before,after:snapshot(a,x),hp:s.boss,ward:s.ward,life:s.life.slice(),turn:s.turn,
   hits,doses,core,resolved:{hp,ward},echo:hits.find(v=>v.kind==='echo')?.at??null,total:s.boss-hp,blocked:s.ward-ward}
}
export function shot(rank=1,heated=false,armored=false){
 assert([1,2].includes(rank))
 const base=setup(),a=rank===2?setup({prize:'+u'}):base
 // Two actual deals. On turn 4 Hydra has fortified after three passes.
 const s=base.begin(0,armored?98:50)
 if(armored)for(let i=0;i<3;i++)base.end(s)
 assert.equal(s.ward,armored?11:0)
 assert.deepEqual(a.intent(s).forces,[13,0,0])
 if(heated)a.cast(s,'h')
 return plan(a,s)
}
export const examples=()=>[shot(),shot(1,true),shot(1,true,true),shot(2,true)]
export function state(a,t){
 const v=a.hits.filter(k=>t>=k.at).at(-1)??a
 // The simulator can still settle one point of shield after a lethal burn.
 // Preserve that final balance without launching another spell at a dead target.
 return {hp:v.hp,ward:v.hp?v.ward:a.resolved.ward,hand:t<0?a.before:a.after}
}
const keys=[[0,0],[.12,.075],[.32,.194],[.49,.222],[.59,.231],[release,.29],[hit,.38],[1.09,.472],[1.31,.602],[rest,.7]]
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
const spring=(x,rise,omega,drag,end)=>{
 const d=Math.max(0,x-rise)
 return S(x,0,rise)*Math.cos(d*omega)*Math.exp(-drag*d)*(1-S(x,end*.66,end))
}
export function pose(a,t,time=t+1.6,reduced=false){
 const p=sample(reduced?1.6:time)
 if(reduced)return p
 if(t>0&&t<rest){
  const m=motion(time,phase(t),a.rank,false).chronos
  const open=S(t,.07,.39)*(1-S(t,.59,.78))
  const thrust=spring(t-.613,.083,12,8,.52)
  const recoil=spring(t-release,.095,14,7,.55)
  const lean=-.055*open+.036*thrust-.036*recoil
  const shift=[-2.1*open+1.9*thrust-1.6*recoil,1.1*open-1.5*thrust+.95*recoil]
  for(const key of ['shoulder','elbow','hand','farElbow','farHand','head','other'])m[key]=add(spin(m[key],m.base,lean),shift)
  for(const key of ['base','belt'])m[key]=add(m[key],shift)
  for(const key of ['upper','lower','rear','lean'])m[key]+=lean
  m.tilt+=lean*.66-.054*open
  m.swing+=.11*open+.13*spring(t-release,.13,15,7,.64)
  // Curl both forearms inward as the two numbers coalesce.
  const curl=S(t,.29,.57)*(1-S(t,.57,.772))
  m.lower-=.285*curl;m.hand=spin(m.hand,m.elbow,-.285*curl)
  m.farHand=spin(m.farHand,m.farElbow,.205*curl)
  p.chronos=m
 }
 const h=p.hydra
 for(const k of a.hits){
  const d=t-k.at
  if(d<=0||d>=.8)continue
  const flame=k.kind==='fire',direct=k.kind==='direct'
  const scale=flame?1.25:direct?(k.lost>0?.95+.15*(a.rank-1):.49):.22
  const pulse=delay=>scale*spring(d-delay,flame?.108:.079,flame?12:15,flame?6:8,.69)
  const delta=[(flame?-1.6:3.1)*pulse(0),-(flame?8.7:8)*pulse(0)]
  h.chest=add(h.chest,delta);h.crest=add(h.crest,delta)
  h.wings=h.wings.map((w,i)=>w+(i?.069:-.071)*pulse(i?.079:.066))
  for(const [i,n] of h.heads.entries()){
   const r=pulse([.052,.018,.074][i]),rot=[-.093,.082,.107][i]*r
   const move=[(flame?(i-1)*3.2:1.3)*r,-3*r]
   for(const key of ['jaw','eye'])n[key]=add(spin(n[key],n.dst,rot),move)
   n.angle+=rot;n.dst=add(n.dst,move);n.blink=Math.max(n.blink,.89*S(r,.1,.84))
  }
 }
 return p
}
