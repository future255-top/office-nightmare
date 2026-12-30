import assert from 'node:assert/strict'
import {make,board,resources,bodies} from './scene.mjs'
import {example,takes,frame,ids,age,sockets} from './motion.mjs'
import {paths} from './effects.mjs'
import {spin} from '../a01/pose.js'
import {bend,cut,land,joints,rig} from './descent.mjs'
import {pose,place,body as medic} from '../../../docs/simulations/a39-actions.mjs'
import {snapshot} from '../../../docs/simulations/k25-hand.mjs'
import {replay} from '../a41/motion.mjs'
import {aegis,ember} from '../a2/tracks.js'
import {prepared} from '../../live/display.mjs'
import {visibleState} from '../../live/presentation.mjs'

const art=await resources(process.argv[2])
const draw=board(art),players=bodies(prepared(art),art)
const distance=([x,y],[u,v])=>Math.hypot(u-x,v-y)
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,String(x)+' != '+y)
const W=288,H=318,area=W*H
const image=make(W,H).getContext('2d')
const stage=make(836,471).getContext('2d')
const q=new Int32Array(area),ink=new Uint8Array(area)
let frames=0,bodiesSeen=0,painted=0,contacts=0,lowest=Infinity,worst=0
function connected(id,d,label){
 const data=image.getImageData(0,0,W,H).data
 const standing=d<cut
 const charm=standing?[14,460+(d>=.117?bend(1,d).y:0)]:spin([187,305],rig[1].knee,joints(1,d).pitch)
 const px=W/2+(standing?charm[0]:(charm[0]-rig[1].pin)*rig[1].s)
 const py=(standing?charm[1]:575+(charm[1]-rig[1].base)*rig[1].s)-274
 let bottom=0,total=0,max=0,red=0
 for(let k=0;k<area;k++){
  const alpha=data[4*k+3]
  ink[k]=+(alpha>105)
  if(ink[k]){
   bottom=k;total++
   if(id===1&&Math.abs(k%W-px)<=21&&Math.abs(Math.floor(k/W)-py)<=15&&
      data[4*k]>105&&data[4*k]>data[4*k+1]*2.05&&data[4*k+2]<87)red++
  }
 }
 for(let k=0;k<area;k++)if(ink[k]){
  let size=1
  q[0]=k;ink[k]=0
  for(let j=0;j<size;j++){
   const v=q[j]
   for(const a of [v-1,v+1,v-W,v+W,v-W-1,v-W+1,v+W-1,v+W+1]){
    if(ink[a]){ink[a]=0;q[size++]=a}
   }
  }
  max=Math.max(max,size)
 }
 assert(total>9600&&total<48000,label+' silhouette '+total)
 assert(Math.floor(bottom/W)+274>=560&&Math.floor(bottom/W)+274<=582,label+' feet')
 if(id===1)lowest=Math.min(lowest,red)
 worst=Math.max(worst,total-max)
 assert(total-max<12,label+' detached pixels '+(total-max))
 if(id===1)assert(red>102,label+' lost pendant '+red)
}
function inspect(p,a,i,t,label){
 const d=age(a,i,t),id=a.slots[i],m=p[ids[id]],x=place(a,i)
 image.reset();image.translate(W/2-x,-274)
 players.draw(image,p,a,i,d)
 image.resetTransform()
 if(d<cut){
  if(id===0||id===2){
   const f=id===0?aegis:ember
   for(const [x,y,z] of [['left','elbowL','palmL'],['right','elbowR','palmR']]){
    near(distance(f[x],f[y]),distance(m[x],m[y]))
    near(distance(f[y],f[z]),distance(m[y],m[z]))
   }
  }else if(id===1){
   near(Math.hypot(distance(m.farElbow,m.farHand),m.depth),42)
   near(distance(m.elbow,m.hand),Math.hypot(42,2))
  }else{
   near(distance(m.shoulder,m.elbow),distance(medic.shoulder,medic.elbow))
   near(distance(m.elbow,m.palm),distance(medic.elbow,medic.palm))
  }
  if(d>=.117)for(const b of bend(id,d).bones){
   near(distance(b.hip,b.knee),distance(b.top,b.mid))
   near(distance(b.mid,b.ankle),distance(b.knee,b.ankle))
  }
 }else{
  const k=joints(id,d)
  near(distance(k.neck,rig[id].knee),distance(rig[id].neck,rig[id].knee))
  if(d>=land)near(k.pitch,0)
 }
 connected(id,d,label+' '+ids[id])
 bodiesSeen++
}
function countBolt(buf,lane){
 // Count blue-violet pixels along the two unobstructed approaches outside
 // the dial. Compare the same lane before launch and during flight.
 let n=0
 const x=lane===0?255:509
 for(let y=72;y<202;y++)for(let j=x;j<x+94;j++){
  const k=4*(836*y+j),r=buf[k],g=buf[k+1],b=buf[k+2]
  if(b>186&&r>113&&r>g+18&&b>g+37)n++
 }
 return n
}
function paint(take,t,red=false,time=t+3){
 stage.reset();stage.scale(.5,.5)
 draw(stage,take,t,time,red)
 painted++
 const buf=stage.getImageData(0,0,836,471).data
 for(const y of [25,156,215,281,307,433])for(const x of [72,260,404,607,712])assert(buf[(836*y+x)*4+3]>235)
 return Buffer.from(buf.buffer)
}
const expect=[
 [[0],[5,0,0],[8,0,0],75],[[0,1,2],[8,0,8],[0,8,0],73],
 [[0,1,2],[0,0,0],[8,8,8],47],[[0,1,2],[6,8,8],[0,0,0],80],
 [[2],[0,0,4],[0,0,0],80],[[1],[0,3,0],[0,0,0],80],
 [[0],[15,0,0],[0,0,0],136],[[0,1,2],[0,8,12],[8,0,0],136]
]
for(const [index] of takes.entries()){
 const take=example(index),{a,plan,run,ctx,lead}=take
 const start=JSON.stringify(run)
 const at=t=>visibleState(run,a,t).state
 assert.deepEqual([plan.rays.map(r=>r.lane),a.loss,a.stop,a.after.boss],expect[index])
 for(const [,s] of a.events)snapshot(ctx.a,s)
 assert.deepEqual(at(a.impact-.0001).life,a.before.life)
 assert.deepEqual(at(a.impact).life,a.before.life.map((n,i)=>n-a.loss[i]))
 assert.deepEqual(at(a.duration),a.after)
 assert.deepEqual(at(a.release).life,a.after.life)
 for(const hit of a.hits){
  assert.equal(at(hit.at).boss,hit.hp)
  assert.equal(at(hit.at-.0001).boss-hit.lost,hit.hp)
 }
 for(const r of plan.rays){
  assert(a.before.life[r.slot]>0)
  assert.equal(a.order[r.lane],r.slot)
  if(r.falls){
   assert.equal(age(a,r.slot,a.impact),0)
   assert.equal(age(a,r.slot,a.impact,true),Infinity)
   assert(!a.gains[r.slot])
   contacts++
  }
 }
 if(index===1||index===2){
  assert.deepEqual(paths(a,plan).map(f=>[f.r.lane,f.ember]),index===1?[[1,true]]:[[0,false],[1,false],[2,false]])
  assert.equal(a.hits.length,1)
  assert.equal(a.hits[0].at,a.back)
  assert.equal(a.after.sh[0],1)
 }
 if(index===5)assert.equal(a.after.life.reduce((x,y)=>x+y),0)
 if(lead){
  assert.equal(lead.id,'E');assert.equal(a.before.b,1)
  assert.deepEqual(lead.after,a.before)
  assert.equal(lead.delta[take.focus],4)
  assert.equal(a.before.recover[take.focus],5)
  assert.equal(a.gains[take.focus],index===6?5:0)
  assert.equal(at(a.release-.0001).life[take.focus],index===6?29:0)
  for(const time of [-1.52,-1,-.72,-.09])paint(take,time)
  const waiting=paint(take,a.impact-.38),flight=paint(take,a.impact-.097)
  assert(countBolt(flight,0)>countBolt(waiting,0)+350)
  if(index===7)assert(countBolt(flight,2)>countBolt(waiting,2)+350)
  else assert(countBolt(flight,2)<100)
 }else assert(!a.slots.includes(3))
 const clock=[1.49,3.98,7.19,8.52,10.06,5.51,7.88,3.54][index]
 for(let j=0;j<take.frames;j++){
  const t=take.start+j/60,time=clock+t
  const p=lead&&t<0?pose(lead,t+lead.duration,time):frame(a,plan,t,time)
  for(const i of a.order){
   assert(sockets(p,a,i).spell.every(Number.isFinite))
   inspect(p,a,i,t,take.id+' '+j)
  }
  frames++
 }
 for(const d of [-.677,-.092,0,.088,.173,.25,cut-.005,cut+.005,.41,land,.631,.811,1.091,1.4])paint(take,a.impact+d)
 const end=paint(take,a.duration,true,2)
 assert(end.equals(paint(take,a.duration,true,4.7)),'reduced mode depends on clock')
 assert.equal(JSON.stringify(run),start)
 console.log('ok',take.id,take.frames)
}
assert.equal(contacts,4)
for(const [seed,steps] of [[2,'. v1 p'],[15,'g a d . u !0']]){
 const take=replay(seed,steps),{a,plan}=take
 const both={...a,strike:{...a.strike,echo:4,reflected:4}}
 const mixed=paths(both,plan)
 assert.equal(mixed.length,plan.rays.filter(r=>r.full).length+plan.rays.filter(r=>r.stop).length)
 assert.equal(paths(both,{rays:[]}).length,0)
}
console.log({frames,bodiesSeen,painted,contacts,lowest,worst})
