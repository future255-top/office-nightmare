// A3.8. The recorder samples immutable rule results; it never runs the campaign.
import {action,cards,rules,byKey} from '../../v2/live/combat.mjs'
import {game,light} from './k212c-spells.mjs'
import {sample,ember as body,anchor} from '../../v2/lab/a2/tracks.js'
import {add,spin} from '../../v2/lab/a01/pose.js'
import {windowAt as W} from './a32-watch.mjs'

const settings={echoCap:5,serumShift:1,bashBonus:3,aimCover:true,
 emberReaction(a,s,caster,target){
  if(a.intent(s).target.length<2)return false
  s.sh[target]+=4;return true
 }}
const timing={w:[.38,.38,1.19],h:[.48,.64,2.77],p:[.31,.31,1.37],C:[.457,.682,2.72],'!2':[2.48,2.842,4.89]}
export const clock=[1.6,3.8,5.6,7.2,9.3,1.08,4.2,1.6,5.5,2.9]
export function prepare(seed,prize,prior,key,aim=0,demo=false){
 cards()
 // Only the second upgrade of the reward requires a dedicated lab fixture.
 const ctx=demo?game(0,'normal',prize,true,light,settings):rules(prize)
 let s=ctx.begin(seed)
 for(const k of prior)s=action(ctx,s,k,0).after
 const raw=action(ctx,s,key,aim)
 if(!raw||!(raw.id in timing))throw Error('Missing Ember action '+seed+' '+key)
 const {id,before,after}=raw,[hit,finish,duration]=timing[id]
 const title=id==='!2'?'Kolaps serverovne':byKey.get(id).name
 const paid={...after,sh:before.sh.slice(),weak:before.weak,echo:before.echo,boss:before.boss,
  ward:before.ward,fire:before.fire.slice(),burn:before.burn}
 const burn=after.fire.slice(before.fire.length),extra=after.sh.map((n,i)=>n-before.sh[i])
 const power=before.boss-after.boss,absorbed=before.ward-after.ward
 const a={...raw,hit,finish,duration,seed,ctx,prior,key,prize,title,paid,burn,extra,power,absorbed,
  demo,rank:demo?2:raw.rank,plan:ctx.a.intent(after)}
 const events=[[-Infinity,before],[0,paid]]
 if(id==='!2')events.push([hit,{...paid,boss:after.boss,ward:after.ward}])
 if(['!2','h','C'].includes(id)){
  const one=before.fire.concat(burn.slice(0,1))
  const time=id==='!2'?2.676:hit
  events.push([time,{...after,sh:before.sh.slice(),fire:one,burn:one.length}])
 }
 events.push([finish,after])
 if(id==='p'||burn.length){
  // Read the first part of End Turn on an isolated copy. Burning precedes
  // the enemy's attack. Stop the film here unless there is a real riposte.
  const strike=ctx.a.resolve(structuredClone(after))
  a.strike=strike
  if(burn.length){
   a.tick=id==='!2'?3.946:1.829
   a.core=Number(!after.ignited&&after.life[2]>0)
   a.lit={...after,fire:after.fire.slice(1),burn:after.burn-1,ignited:true,boss:after.boss-strike.tick}
   events.push([a.tick,a.lit])
  }else if(strike.echo){
   a.impact=1.625;a.counter=2.11
   a.duration=3.122
   a.block=strike.forces.map((n,i)=>Math.min(n,after.sh[i]))
   a.blocked={...after,sh:after.sh.map((n,i)=>n-a.block[i]),
    life:after.life.map((hp,i)=>Math.max(0,hp-strike.forces[i]+a.block[i]))}
   a.next=action(ctx,after,'end').after
   a.returned={...a.blocked,boss:a.next.boss,ward:a.next.ward}
   events.push([a.impact,a.blocked],[a.counter,a.returned])
  }
 }
 a.events=events
 return a
}
export function examples(){
 return [
  prepare(1,'',[],'w'),prepare(1,'+w',[],'w'),
  prepare(3,'',['end','end','end'],'h'),prepare(1,'+h',[],'h'),
  prepare(9,'',['end','w','g'],'p'),prepare(1,'+p',[],'p'),
  prepare(1,'*p',[],'p',1),prepare(1,'*p',['end','end'],'p',2),
  prepare(1,'*p',['end','end'],'p',0,true),
  prepare(15,'',['g','a','d','end','u'],'!2')
 ]
}
export const state=(a,t)=>a.events.findLast(e=>e[0]<=t)[1]
export const source=p=>p.points?.source??add(p.ember.palmL,[-11,-16])
export const focus=(a,p)=>p.points?.boss??add(p.hydra.crest,[0,a.before.b?-38:0])
export const shoulders=p=>(p.points?.heads??[p.aegis.head,p.chronos.head,p.ember.head]).map(([x,y],i)=>[x+[39,0,-38][i],y-80])
export const footX=[433,814,1230]
export function sockets(p,a){
 const b=focus(a,p)
 return [0,1,2,3].map(i=>add(b,[(i%2?1:-1)*(i<2?80:119),i<2?-6:-56]))
}
const carry=(v,from,to,angle)=>spin(add(to,[v[0]-from[0],v[1]-from[1]]),to,angle)
function adjust(m,t,lean,down,lift,roll,back,wrist,nod,wind){
 m.waist=add(m.waist,[lean*14,down]);m.lean+=lean
 m.head=anchor(m,body,body.neck);m.tilt+=nod
 m.lu+=lift;m.ll+=roll;m.ru+=back;m.rl+=wrist
 for(const [side,key,hi,lo] of [['L','left',m.lu,m.ll],['R','right',m.ru,m.rl]]){
  const elbow='elbow'+side,hand='palm'+side
  m[key]=anchor(m,body,body[key])
  m[elbow]=carry(body[elbow],body[key],m[key],hi)
  m[hand]=carry(body[hand],body[elbow],m[elbow],lo)
 }
 // The scarf is hinged to her collar. The wave reaches its end last.
 let dst=anchor(m,body,m.scarf[0].src)
 for(let i=0;i<3;i++){
  const seg=m.scarf[i]
  seg.angle+=lean*.59+wind(t-i*.069)*(.48+i*.31)
  seg.dst=dst
  if(i<2)dst=carry(m.scarf[i+1].src,seg.src,dst,seg.angle)
 }
}
export function pose(a,t,time,red=false){
 const p=sample(red?1.6:time),m=p.ember
 if(red||t<=0||t>=a.duration)return p
 const w=(s,z,h,e)=>W(t,s,z,h,e)
 let v
 if(a.id==='w'){
  const draw=w(0,.098,.109,.213),snap=w(.081,.24,.286,.579),recoil=w(.254,.346,.352,.648)
  v=[.1*draw-.127*snap+.09*recoil,2*draw+1.9*recoil,.89*snap-.18*draw-.24*recoil,
   .29*draw+.31*snap-.23*recoil,-.295*snap,-.156*snap,.08*draw-.099*snap,
   u=>.176*W(u,.103,.261,.304,.544)-.074*W(u,.293,.38,.403,.576)]
 }else if(a.id==='h'){
  const raise=w(0,.257,.548,.927),flick=w(.265,.389,.405,.555),flip=w(.404,.535,.578,.802)
  v=[.087*raise-.118*flick-.156*flip,-1.7*raise+2.6*flick+2*flip,
    .53*raise+.39*flick+.442*flip,.83*raise-.42*flick-.683*flip,.275*raise-.121*flip,.29*raise,
    -.162*raise+.045*flip,u=>.167*W(u,.083,.32,.5,.75)-.07*W(u,.524,.724,.745,.86)]
 }else if(a.id==='p'){
  const pull=w(0,.071,.075,.216),throwArm=w(.054,.221,.24,.535),hit=w(.195,.31,.327,.652)
  const kick=a.impact?w(1.465,1.624,1.69,2.076):0
  v=[.082*pull-.163*throwArm+.155*hit+.079*kick,2.24*pull+2*hit+2.5*kick,
   -.136*pull+1.044*throwArm-.406*hit+.431*kick,.21*pull+.372*throwArm-.253*hit+.29*kick,
   -.331*throwArm+.193*hit,-.416*throwArm+.191*hit,-.088*throwArm+.085*hit,
   u=>.238*W(u,.089,.235,.261,.525)-.129*W(u,.298,.42,.426,.563)+.162*W(u,1.541,1.71,1.739,1.98)]
 }else if(a.id==='C'){
  const arc=w(0,.236,.299,.655),sweep=w(.205,.383,.495,.888),catchFire=w(.419,.539,.584,.916)
  v=[.075*arc-.153*sweep+.078*catchFire,2.6*arc-2.2*sweep+.83*catchFire,.726*arc+.573*sweep-.218*catchFire,
    .758*arc-.12*sweep+.004*catchFire,.232*arc-.356*sweep,.155*arc-.423*sweep,
    -.147*arc+.065*catchFire,u=>.226*W(u,.155,.352,.458,.696)-.082*W(u,.405,.54,.582,.765)]
 }else{
  // Stoke, lift, release. The support arm opens out as the casting arm drives down.
  const stoke=w(0,.498,.606,1.12),lift=w(.499,1.347,1.84,2.37)
  const rise=w(.865,1.546,2.04,2.59),cast=w(1.864,2.279,2.382,2.68),shock=w(2.31,2.512,2.615,3.082)
  v=[.123*stoke+.136*lift-.211*cast+.182*shock,3.7*stoke-3.05*rise+1.6*cast+3.44*shock,
   -.145*stoke+.984*lift+.931*cast-.21*shock,.583*stoke+1.082*lift-.158*cast+.37*shock,
   -.17*stoke-.491*rise-.138*cast+.161*shock,.353*stoke-.201*rise-.421*cast+.301*shock,
   .084*stoke-.244*lift-.075*cast+.181*shock,
   u=>.175*W(u,.495,1.124,1.486,2.422)+.268*W(u,1.92,2.282,2.345,2.66)-.184*W(u,2.389,2.632,2.679,3.019)]
 }
 adjust(m,t,...v)
 if(!a.before.b){
  const attacks=[]
  if(a.power)attacks.push([a.hit,a.id==='!2'?1.66:.73])
  if(a.tick)attacks.push([a.tick,.68])
  if(a.counter)attacks.push([a.counter,1.27])
  const h=p.hydra
  const impulse=lag=>attacks.reduce((d,[at,k])=>d+k*W(t-at-lag,0,.081,.094,.418),0)
  const k=impulse(0),breath=a.impact?w(a.impact-.717,a.impact-.39,a.impact-.112,a.impact+.234):0
  const shift=[-5*k,-6.7*k+3*breath]
  h.chest=add(h.chest,shift);h.crest=add(h.crest,shift)
  h.wings=h.wings.map((v,i)=>v+(i?1:-1)*(.054*k+.033*breath))
  h.heads=h.heads.map((o,i)=>{
   const j=impulse([.058,0,.034][i]),z=[-.104,.078,.115][i]*j+[.076,.046,-.06][i]*breath
   const move=[-j*6,-j*8+5*breath]
   const q=v=>add(spin(v,o.dst,z),move)
   return {...o,angle:o.angle+z,dst:add(o.dst,move),jaw:q(o.jaw),eye:q(o.eye)}
  })
 }
 return p
}
