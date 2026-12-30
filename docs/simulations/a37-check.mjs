import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {action} from '../../v2/live/combat.mjs'
import {aegis as body,sample} from '../../v2/lab/a2/tracks.js'
import {scene} from './a37-scene.mjs'
import {state,pose,source} from './a37-actions.mjs'
const {createCanvas:make}=createRequire(import.meta.url)('@napi-rs/canvas')
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y].join(' vs '))
const length=([x,y],[a,b])=>Math.hypot(x-a,y-b)
const stats={rules:0,rejected:0,reflection:0,poses:0,connected:0,boots:0,reduced:0,handMax60:0}
const {draw,cases}=await scene(process.argv[2])
assert.deepEqual(cases.map(a=>[a.id,a.rank,a.amount]),[
 ['v',1,8],['d',1,7],['d',2,9],['g',1,5],['g',2,6],
 ['A',1,11],['A',2,13],['!0',1,8],['v',2,10],['d',1,4]
])
assert.deepEqual(cases[9].before,cases[0].before)
assert.deepEqual(cases[0].after,cases[1].before)
for(const a of cases){
 const {ctx,before,after,id,at,rank,key}=a
 const cost=['g','!0'].includes(id)?2:1
 assert.equal(state(a,-.01),before)
 assert.equal(state(a,0).e,before.e-cost)
 assert.deepEqual(state(a,at-.00001).sh,before.sh)
 assert.equal(state(a,at-.00001).boss,before.boss)
 assert.equal(state(a,at),after)
 assert.equal(after.e,before.e-cost)
 assert.equal(before.hand.length-after.hand.length,Number(key!=='!0'))
 assert.equal(a.hits.length,Number(id==='d'))
 if(a.next){
  assert.deepEqual(state(a,a.last).life,before.life)
  assert.equal(state(a,a.last).boss,before.boss)
  assert.equal(state(a,a.back).boss,before.boss-a.strike.reflected)
  assert.equal(state(a,a.memory).sh[0],0)
  assert.deepEqual(state(a,a.memory+.323).sh,[1,0,0])
  assert.equal(state(a,a.duration),a.next)
  assert.equal(a.next.turn,before.turn+1)
  assert(a.next.remembered)
  assert.deepEqual(a.next,action(ctx,after,'end').after)
  if(id==='A'){
   assert.deepEqual(a.intent.target,[1])
   assert.deepEqual(a.strike.target,[0])
   assert.deepEqual(a.stop,[9,0,0])
   assert.equal(a.strike.reflected,0)
   assert(after.guard&&!after.reflect)
   // Spending the last energy changes the Keeper's plan to an area attack.
   const last=action(ctx,{...before,e:1},key).after
   assert.deepEqual(ctx.a.resolve(last).forces,[5,5,5])
  }else{
   assert(after.reflect&&after.used&&after.fired===1&&!after.charge)
   assert.equal(action(ctx,{...after,e:4,charge:6},key),null)
   assert.deepEqual(a.stop,[8,8,8])
   assert.equal(a.next.boss,47)
   for(let base=1;base<=16;base++)for(const value of [0,1,2,4,8,13]){
    const s=structuredClone(after)
    s.base=base;s.sh=[value,0,8]
    const strike=ctx.a.resolve(s)
    const blocked=Math.min(value,base)+Math.min(8,base)
    assert.equal(strike.reflected,Math.min(8,Math.floor(blocked/2)))
    stats.reflection++
   }
  }
 }
 for(let mask=1;mask<8;mask++)for(const e of [0,1,2,4])for(const extra of [0,1,5])
 for(const ward of [0,2,11])for(const aim of id==='v'?[0,1,2]:[0]){
  const s=structuredClone(before)
  s.e=e;s.ward=ward
  s.life=s.life.map((hp,i)=>(mask>>i)&1?hp:0)
  s.sh=s.life.map(hp=>hp?extra:0)
  const saved=structuredClone(s)
  const fx=action(ctx,s,key,aim)
  assert.deepEqual(s,saved)
  if(e<cost||!s.life[0]||(id==='v'&&!s.life[aim])){
   assert.equal(fx,null);stats.rejected++;continue
  }
  assert.equal(fx.id,id)
  assert.equal(fx.after.e,s.e-cost)
  assert.deepEqual(fx.after.life,s.life)
  const dmg=id==='d'?2+2*rank+(extra?3:0):0
  assert.equal(fx.after.boss,s.boss-Math.max(0,dmg-ward))
  assert.equal(fx.after.ward,Math.max(0,ward-dmg))
  const gain=i=>!s.life[i]?0:({v:i===aim?6+2*rank:0,d:0,g:4+rank,A:i===0?9+2*rank:0,'!0':8})[id]
  assert.deepEqual(fx.after.sh,s.sh.map((q,i)=>q+gain(i)))
  stats.rules++
 }
}
// A raster flood fill catches detached sleeves or hair that a joint-distance
// check alone wouldn't notice. Include the centre of both palms.
const small=make(264,194),k=small.getContext('2d')
function attached(a,t,time){
 k.clearRect(0,0,264,194);k.save();k.translate(-310,-291)
 const m=draw(k,a,t,{time,bodyOnly:true}).aegis
 k.restore()
 const points=[[m.waist[0],m.waist[1]-17],m.head,m.hair,m.left,m.elbowL,m.palmL,m.right,m.elbowR,m.palmR]
 const index=([x,y])=>Math.round(x-310)+Math.round(y-291)*264
 const data=k.getImageData(0,0,264,194).data,seen=new Uint8Array(264*194),q=new Int32Array(264*194)
 let n=1;q[0]=index(points[0]);seen[q[0]]=1
 for(let j=0;j<n;j++){
  const p=q[j]
  for(const i of [p-1,p+1,p-264,p+264])if(!seen[i]&&data[i*4+3]>80){seen[i]=1;q[n++]=i}
 }
 for(const [j,pt] of points.entries())assert(seen[index(pt)],'Detached '+j+' @ '+t+' for '+a.name)
 stats.connected++
}
const g=make(1672,941).getContext('2d')
const stripe=(x,y,w,h)=>Buffer.from(g.getImageData(x,y,w,h).data)
for(const [index,a] of cases.entries()){
 const {before,after}=a,saved=JSON.stringify([before,after,a.next])
 const base=[1.6,3.8,5.6,7.2,9.3,1.08,4.2,1.6,5.5,1.6][index]
 for(const hz of [30,60,120,240]){
  let last
  for(let f=0;f<=Math.ceil(hz*a.duration);f++){
   const t=f/hz,time=t+base,p=pose(a,t,time),m=p.aegis
   if(t>=a.duration||t===0)assert.deepEqual(p,sample(time))
   for(const [x,y,z] of [['left','elbowL','palmL'],['right','elbowR','palmR']]){
    near(length(body[x],body[y]),length(m[x],m[y]))
    near(length(body[y],body[z]),length(m[y],m[z]))
   }
   const o=source(p)
   near(o[0],m.palmR[0])
   assert(o[1]<m.palmR[1]-25&&o[1]>m.palmR[1]-28)
   if(hz===60&&last)stats.handMax60=Math.max(stats.handMax60,length(m.palmR,last))
   last=m.palmR
   if(hz===60)attached(a,t,time)
   stats.poses++
  }
 }
 // Compare the actor layer alone so that floor lighting and the passive
 // badge cannot affect the sample. Also render the full scene at each event.
 const stance=t=>{
  g.clearRect(0,0,1672,941)
  draw(g,a,t,{time:base+t,bodyOnly:true})
 }
 stance(-.18)
 const boots=stripe(338,557,27,9),other=stripe(493,564,28,8)
 for(const b of [boots,other])assert(b.some((v,i)=>i%4===3&&v===255))
 const times=[0,.16,.22,.29,.34,.40,.42,.48,.56,.64,.78,.96,1.1,a.at,a.duration]
 if(a.next)times.push(a.last-.16,a.last,a.last+.122,a.back,a.memory+.335)
 for(const t of times){
  draw(g,a,t,{time:base+t})
  stance(t)
  assert(boots.equals(stripe(338,557,27,9)),a.id+' L '+t)
  assert(other.equals(stripe(493,564,28,8)),a.id+' R '+t)
  stats.boots++
 }
 const still=t=>{draw(g,a,t,{red:true});return stripe(0,0,1672,941)}
 const pairs=[[.02,.216],[a.at+.064,a.at+.247]]
 if(a.next)pairs.push([a.last+.08,a.last+.17],[a.memory+.42,a.memory+.54])
 for(const pair of pairs){
  assert(still(pair[0]).equals(still(pair[1])),a.id+' '+pair)
  stats.reduced++
 }
 assert.equal(JSON.stringify([before,after,a.next]),saved)
}
assert(stats.handMax60<9,stats.handMax60)
console.log('PASS',JSON.stringify(stats))
