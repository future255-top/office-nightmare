import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {add,spin} from '../../v2/lab/a01/pose.js'
import {sample} from '../../v2/lab/a2/tracks.js'
import {make} from './a32-scene.mjs'
import {slot,scene,pose,when,travel,stateAt,rest,phase,origin} from './a32-action.mjs'
import {terminal} from './a32-spell.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const near=(x,y)=>assert(Math.abs(x-y)<1e-5)
const distance=([x,y],[u,v],z=0)=>Math.hypot(u-x,v-y,z)
const {draw,tests,set}=await make()
const g=createCanvas(1672,941).getContext('2d')
const pixels=(...rect)=>Buffer.from(g.getImageData(...rect).data)
const tile=createCanvas(268,196),u=tile.getContext('2d')
const summary={paths:0,joints:0,connected:0,bootsAndPendant:0,peakDelta60:0,headerFrames:0}
assert.throws(()=>scene(3))
assert.equal(slot.key,'r')
assert(!set.medium.get('r').toBuffer('image/png').equals(set.upgraded.get('r').toBuffer('image/png')))
for(const a of tests){
 const {rank,before,after,commit,paths}=a
 const saved=JSON.stringify(a)
 assert.deepEqual(before.keys,['g','h','r','w','a'])
 assert.deepEqual(before.upgraded,rank===2?['r']:[])
 assert.deepEqual(after.keys,['g','h','w','a'])
 assert.equal(after.discard-before.discard,1)
 assert.equal(before.stock,after.stock)
 assert.equal(before.energy,4);assert.equal(after.energy,4+rank)
 assert.equal(a.net,rank);assert.equal(a.next,3);assert.equal(a.loan,1)
 assert.equal(paths.length,rank+1)
 assert.equal(stateAt(a,commit-.0001),before)
 assert.equal(stateAt(a,commit),after)
 near(commit,when(rank,rank)+travel)
 for(const [i,path] of paths.entries()){
  const birth=when(i,rank),p=pose(birth+1.4,birth,rank)
  near(distance(path(0),origin(p.chronos,birth)),0)
  assert.deepEqual(path(1),terminal)
  for(let j=0;j<=300;j++){
   const xy=path(j/300)
   assert(xy[1]>130&&xy[1]<=751&&xy[0]>80&&xy[0]<850)
   assert(distance(xy,[448,357])>96)
  }
  summary.paths++
 }
 for(const hz of [30,60,120,240]){
  let last
  for(let i=0;i<=hz*1.7;i++){
   const t=i/hz,p=pose(t+1.4,t,rank),m=p.chronos,idle=sample(t+1.4)
   for(const hero of ['aegis','ember','hydra'])assert.deepEqual(p[hero],idle[hero])
   if(t===0||t>=rest)assert.deepEqual(p,idle)
   else assert(phase(t)>phase((i-1)/hz))
   near(distance(m.elbow,m.hand),Math.hypot(42,2))
   near(distance(m.elbow,m.shoulder),Math.hypot(18,30))
   near(distance(m.farElbow,m.farHand,m.depth),42)
   near(distance(m.other,m.farElbow),Math.hypot(28,28))
   assert(m.depth>0)
   if(last&&hz===60)summary.peakDelta60=Math.max(summary.peakDelta60,distance(last.hand,m.hand),distance(last.farHand,m.farHand))
   last=m;summary.joints++
  }
 }
 // Trace only the body. Foreground particles cannot hide a severed hand.
 let boots
 for(let i=0;i<=rest*240;i++){
  const t=i/240
  u.clearRect(0,0,268,196);u.save();u.translate(-682,-300)
  const m=draw(u,a,t,{body:true}).chronos
  u.restore()
  const at=([x,y])=>Math.round(x)-682+(Math.round(y)-300)*268
  const pix=u.getImageData(0,0,268,196).data
  const seen=new Uint8Array(268*196),q=new Int32Array(seen.length)
  q[0]=at([808,410]);seen[q[0]]=1
  let end=1
  for(let j=0;j<end;j++){
   const k=q[j]
   for(const v of [k-1,k+1,k-268,k+268]){
    if(v<0||v>=q.length||seen[v]||pix[4*v+3]<100||Math.abs(k%268-v%268)>1)continue
    seen[v]=1;q[end++]=v
   }
  }
  const hinge=add(m.base,[19,3]),crest=spin(add(hinge,[7,25]),hinge,m.swing)
  for(const z of [m.head,m.shoulder,m.elbow,m.hand,m.other,m.farElbow,m.farHand,crest])
   assert(seen[at(z)],'detached joint '+z+' at '+rank+' / '+i)
  summary.connected++
  if(i%4)continue
  g.clearRect(0,0,1672,941);draw(g,a,t,{body:true})
  const feet=pixels(700,554,230,25)
  if(boots)assert(feet.equals(boots));else boots=feet
  const ruby=pixels(Math.round(crest[0])-18,Math.round(crest[1])-17,36,34)
  let n=0
  for(let j=0;j<ruby.length;j+=4)
   if(ruby[j]>200&&ruby[j+1]<100&&ruby[j+2]<85&&ruby[j+3]>200)n++
  assert(n>160)
  summary.bootsAndPendant++
 }
 let header
 for(const t of [-.3,.16,.51,.73,.975,1.15,1.31,1.52,commit,2.1,2.7]){
  draw(g,a,t)
  const crop=pixels(0,0,1672,79)
  if(header)assert(crop.equals(header),'header changed at '+t);else header=crop
  summary.headerFrames++
 }
 let still
 for(const t of [-.55,.18,.72,commit-.001,commit,2.16]){
  const p=draw(g,a,t,{red:true})
  assert.deepEqual(p,sample(1.4))
  const frame=pixels(0,0,1672,941)
  if(t===commit)assert(!frame.equals(still))
  else if(still)assert(frame.equals(still),'unexpected movement at '+t)
  still=frame
 }
 assert.equal(JSON.stringify(a),saved)
}
assert(summary.peakDelta60<10)
console.log(summary)
