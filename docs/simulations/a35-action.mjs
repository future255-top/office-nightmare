// A3.5. Time is measured relative to confirmation. No changes to the card rules.
import assert from 'node:assert/strict'
import {ULTIMATE_DURATION_MS,ULTIMATE_CHARGE_END,ULTIMATE_RELEASE_START} from '../../v2/src/game/ultimate-timing.js'
import {gauge,preview,pick} from './k26-ulti.mjs'
import {arena} from './k212d-lab.mjs'
import {contributions,connect,labIds} from './a35-links.mjs'
import {snapshot} from './k25-hand.mjs'
import {motion} from './a31-motion.mjs'
import {sample} from '../../v2/lab/a2/tracks.js'
import {spin,add,smooth as S} from '../../v2/lab/a01/pose.js'
import {windowAt as W} from './a32-watch.mjs'
export const rest=ULTIMATE_DURATION_MS/1000,signature=rest*ULTIMATE_CHARGE_END,release=rest*ULTIMATE_RELEASE_START,hit=release+.304
export function plan(ctx,s,formation){
 const {a}=ctx,i=a.slots.indexOf(1)
 assert(i>=0&&a.available(s,i))
 const team=a.slots.map(id=>labIds[id])
 const contributors=contributions(team,s.marks)
 const allies=contributors.map(id=>labIds.indexOf(id))
 const raw=14+4*allies.length,block=Math.min(s.ward,raw),lost=Math.min(s.boss,raw-block)
 const x=structuredClone(s)
 ctx.cast(x,'!'+i)
 assert.deepEqual([x.e,x.charge,x.used,x.fired,x.plus,x.turn],[s.e-2,0,true,1<<i,s.plus,s.turn])
 for(const key of ['hand','pile','discard','fire','marks','life','sh','loan'])assert.deepEqual(x[key],s[key])
 const hp=s.boss-lost,ward=s.ward-block
 assert.deepEqual([hp,ward],[x.boss,x.ward])
 const links=formation?connect(team,s.marks,formation):null
 return {team,contributors,links,allies,raw,hp:s.boss,ward:s.ward,life:s.life.slice(),turn:s.turn,
  hits:[{kind:'direct',at:hit,hp,ward,block,lost}],resolved:{hp,ward},next:x}
}
export function shot(seq){
 const ctx=arena(0,'hydra','-',1,'cap5',1,3),{a}=ctx,s=ctx.begin(206)
 ctx.advance(s,[['g'],['a'],['d']])
 for(const k of seq)ctx.cast(s,k,0)
 const v=plan(ctx,s,['aegis','chronos','ember']),x=v.next,options=gauge(a,s).choices.map(i=>preview(a,s,i))
 const ui=pick(a,s,1)
 for(const k of ['boss','ward','charge','fired','hand','e','life','sh'])assert.deepEqual(x[k],ui[k])
 assert.equal(options[1].hit,v.raw)
 assert.equal(options[1].after,x.boss)
 assert.equal(s.t,1)
 return {...v,seq,options,force:a.intent(s).force,before:snapshot(a,s),after:snapshot(a,x),
  ready:gauge(a,s),spent:gauge(a,x)}
}
export const examples=()=>['u','g','vw'].map(shot)
// A slow gather, an accent while the seals lock, and a short impulse through the shoulders.
const keys=[[0,0],[.32,.074],[.72,.148],[signature,.201],[1.55,.222],[1.93,.235],[2.033,.243],[release,.29],[2.35,.385],[hit,.439],[2.81,.573],[rest,.7]]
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
function impulse(t,rise,hz,drag,span){
 const x=Math.max(0,t-rise)
 return S(t,0,rise)*Math.exp(-drag*x)*Math.cos(hz*x)*(1-S(t,span*.7,span))
}
function impact(h,a,t){
 const d=t-hit
 if(d<=0||d>=.72)return
 const power=.9+(a.power??a.allies.length)*.18
 const pulse=delay=>power*impulse(d-delay,.087,14,7,.72-delay)
 const delta=[4.4*pulse(0),-9.2*pulse(0)]
 h.crest=add(h.crest,delta);h.chest=add(h.chest,delta)
 h.tail-=.070*pulse(.076)
 h.wings=h.wings.map((w,i)=>w+(i?.087:-.094)*pulse(i?.079:.058))
 for(const [i,n] of h.heads.entries()){
  const b=pulse([.058,.01,.088][i]),angle=[-.114,.115,.142][i]*b
  const shift=[(i-1)*3.76*b,-4.1*b]
  for(const key of ['jaw','eye'])n[key]=add(spin(n[key],n.dst,angle),shift)
  n.angle+=angle;n.dst=add(n.dst,shift);n.blink=Math.max(n.blink,.97*S(b,.08,.91))
 }
}
export function pose(a,t,time=t+1.6,reduced=false){
 if(reduced)return sample(1.6)
 const p=sample(time)
 if(t<=0||t>=rest)return p
 impact(p.hydra,a,t)
 const m=motion(time,phase(t),1,false).chronos
 const lower=W(t,.08,.45,.48,.95),raise=W(t,.61,1.67,1.916,2.25)
 const gather=W(t,1.7,2.037,2.04,release+.072)
 const push=W(t,2.012,release,release+.008,2.367)
 const recoil=impulse(t-release,.11,13,6,.76)
 const lean=.032*lower-.106*raise+.068*push-.044*recoil
 const shift=[-1.6*lower-2.7*raise+3.1*push-2.4*recoil,1.24*lower-.88*raise-1.7*push+2.55*recoil]
 for(const key of ['shoulder','elbow','hand','farElbow','farHand','head','other'])m[key]=add(spin(m[key],m.base,lean),shift)
 for(const key of ['base','belt'])m[key]=add(m[key],shift)
 for(const key of ['upper','lower','rear'])m[key]+=lean
 m.lean+=lean
 m.tilt+=.036*lower-.13*raise-.062*push+.058*recoil
 m.swing+=.11*Math.sin(6.6*t)*raise-.142*push+.23*impulse(t-release-.056,.12,17,5.4,.84)
 const bend=-.23*raise-.32*gather+.136*push-.10*recoil
 const rear=.27*raise+.24*gather-.09*push+.05*recoil
 m.lower+=bend;m.hand=spin(m.hand,m.elbow,bend)
 m.farHand=spin(m.farHand,m.farElbow,rear)
 p.chronos=m
 // Only a contributing ally tips the casting hand towards the centre.
 for(const id of a.contributors??[]){
  if(id!=='aegis'&&id!=='ember')continue
  const ice=id==='aegis',q=p[id]
  const grow=W(t,ice?.34:.53,ice?.83:1.04,1.36,1.99)
  if(!grow)continue
  const angle=(ice?-.245:.253)*grow
  if(ice){q.rl+=angle;q.palmR=spin(q.palmR,q.elbowR,angle)}
  else{q.ll+=angle;q.palmL=spin(q.palmL,q.elbowL,angle)}
 }
 return p
}
