import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {add,spin,smooth as S,tau} from '../../v2/lab/a01/pose.js'
import {sample} from '../../v2/lab/a2/tracks.js'
import {ultimatePose} from '../../v2/src/game/ultimate-timing.js'
import {arena} from './k212d-lab.mjs'
import {preview,gauge,pick} from './k26-ulti.mjs'
import {state} from './a33-action.mjs'
import {core} from './a35-seal.mjs'
import {make} from './a35-scene.mjs'
import {plan,pose,rest,phase,signature,release,hit} from './a35-action.mjs'
import {source} from './a35-links.mjs'
import {centre,current,flight,sizeAt} from './a35-spell.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const near=(x,y)=>assert(Math.abs(x-y)<1e-5)
const distance=([x,y],[u,v],z=0)=>Math.hypot(u-x,v-y,z)
const {draw,tests}=await make()
const g=createCanvas(1672,941).getContext('2d')
const pixels=(...rect)=>Buffer.from(g.getImageData(...rect).data)
const tile=createCanvas(268,196),u=tile.getContext('2d')
const summary={plans:0,joints:0,connected:0,bootsAndPendant:0,peakDelta60:0,headerFrames:0,still:0}
summary.rejected=0
assert.equal(rest,3.2)
assert.deepEqual([.04,signature-.001,signature+.001,release-.001,release+.001].map(t=>ultimatePose(t/rest)),
 ['charge','charge','signature','signature','release'])
assert.deepEqual(tests.map(a=>[a.raw,a.hp,a.resolved.hp,a.options[1].team,a.before.energy,a.after.energy,a.force]),[
 [14,55,41,-24,2,0,8],[18,65,47,-9,2,0,8],[22,65,43,-10,2,0,5]
])
for(const team of [0,1,3]){
 const ctx=arena(team,'normal','-',1,'cap5',1,3),fresh=()=>ctx.begin(7),i=ctx.a.slots.indexOf(1)
 for(const change of [{charge:5},{e:0},{e:1},{boss:0},{life:[24,0,8]},{fired:1},{used:true}]){
  const s={...fresh(),charge:6,...change}
  assert.throws(()=>plan(ctx,s))
  summary.rejected++
 }
 for(let marks=0;marks<8;marks++)for(const ward of [0,1,7,11,14,17,18,21,22,32])
 for(const boss of [1,8,13,14,15,17,18,19,21,22,23,80,136])for(const e of [2,3,4,5]){
  const s={...fresh(),boss,ward,marks,charge:6,e,fire:[4,4],burn:2}
  const original=structuredClone(s)
  const v=plan(ctx,s)
  const raw=14+4*((marks&1)+((marks>>2)&1))
  assert.equal(v.raw,raw)
  assert.equal(v.hits.length,1)
  assert.equal(v.hits[0].at,hit)
  assert.equal(v.hits[0].lost,Math.min(boss,Math.max(0,raw-ward)))
  assert.equal(v.hits[0].block,Math.min(ward,raw))
  const k=preview(ctx.a,s,i)
  assert.equal(k.hit,v.hits[0].lost)
  assert.equal(k.ward,v.hits[0].block)
  assert.equal(state(v,hit-.001).hp,boss)
  assert.equal(state(v,hit).hp,boss-k.hit)
  assert.equal(state(v,hit).ward,ward-k.ward)
  assert.equal(v.next.e,e-2)
  assert(!v.next.plus)
  assert(!gauge(ctx.a,v.next).choices.length)
  assert.deepEqual(s,original)
  summary.plans++
 }
}
{
 const ctx=arena(0,'hydra','-',1,'cap5',1,3)
 const ready=seq=>{
  const s=ctx.begin(7)
  s.hand=ctx.a.deck.slice();s.pile=[];s.discard=[];s.charge=6
  for(const k of seq)ctx.cast(s,k,0)
  return s
 }
 for(const [seq,allies] of [['',[]],['a',[]],['vd',[0]],['wp',[2]],['av',[0]],['pw',[2]],['vp',[0,2]],['pvr',[0,2]]]){
  const s=ready(seq),v=plan(ctx,s)
  assert.deepEqual(v.allies,allies)
  assert.deepEqual(pick(ctx.a,s,null),s)
  assert.throws(()=>ctx.cast(v.next,'!1'))
 }
 const s=ready('vp')
 ctx.advance(s,[])
 assert.equal(plan(ctx,s).raw,14)
 const x=plan(ctx,s).next
 ctx.advance(x,[])
 assert.equal(x.charge,0)
 assert.equal(gauge(ctx.a,x).mode,'spent')
 assert.throws(()=>plan(ctx,x))
 for(const key of x.hand.slice(0,1)){ctx.cast(x,key);assert.equal(x.charge,0)}
 const absent=arena(2,'normal','-',1,'cap5',1,3)
 assert.throws(()=>plan(absent,{...absent.begin(4),charge:6}))
}
for(const a of tests){
 const {before,after}=a,saved=structuredClone(a)
 assert.deepEqual(after,{...before,energy:before.energy-2})
 assert.equal(a.spent.mode,'spent')
 for(const clock of [0,1.6,10.43,11.44]){
  const p=pose(a,release,clock+release),end=pose(a,hit,clock+hit)
  near(distance(flight(a,p,release)(0),centre(p.chronos,release)),0)
  near(distance(flight(a,end,hit)(1),end.hydra.crest),0)
  for(const link of a.links)for(const t of [.6,.99,1.46,1.65]){
   const q=pose(a,t,t+clock),o=centre(q.chronos,t),k=sizeAt(a,t)
   const f=current(q,o,link,k)
   near(distance(f(0),source(q,link.id)),0)
   near(distance(f(1),add(o,[link.side*123*k,0])),0)
  }
 }
 for(const hz of [30,60,120,240]){
  let last
  for(let i=0;i<=hz*3.4;i++){
   const t=i/hz,p=pose(a,t),m=p.chronos,idle=sample(t+1.6)
   for(const [id,hero] of [[0,'aegis'],[2,'ember']]){
    if(!a.allies.includes(id)||t>=2||t<=.34)assert.deepEqual(p[hero],idle[hero])
    for(const side of ['L','R']){
     const len=q=>distance(q[hero]['elbow'+side],q[hero]['palm'+side])
     near(len(p),len(idle))
    }
   }
   if(t===0||t>=rest)assert.deepEqual(m,idle.chronos)
   else assert(phase(t)>phase((i-1)/hz))
   if(t<=hit||t>=rest)assert.deepEqual(p.hydra,idle.hydra)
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
 for(let i=0;i<=Math.ceil(rest*240);i++){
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
   assert(seen[at(z)],'detached joint '+z+' at ' + a.raw + ' / '+i)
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
 for(const t of [-.3,.16,.51,.73,.975,1.15,1.31,1.52,1.9,2.1,2.29,2.48,2.7,3.05,3.23]){
  draw(g,a,t)
  const crop=Buffer.concat([pixels(0,0,490,79),pixels(1170,0,502,79)])
  if(header)assert(crop.equals(header),'header changed at '+t);else header=crop
  summary.headerFrames++
 }
 for(const [x,y] of [[-1,-.01],[.05,1],[1.17,2.47],[2.48,3.6]]){
  assert.deepEqual(draw(g,a,x,{red:true}),sample(1.6))
  const still=pixels(0,0,1672,941)
  draw(g,a,y,{red:true})
  assert(still.equals(pixels(0,0,1672,941)),'motion between '+x+' and '+y)
  summary.still++
 }
 draw(g,a,.62);const one=pixels(0,0,1672,941)
 draw(g,a,1.5);draw(g,a,.62)
 assert(one.equals(pixels(0,0,1672,941)))
 assert.deepEqual(a,saved)
}
assert(summary.peakDelta60<13)
// Opaque clock pixels in the head crop must stay off the silhouette. Faint light is allowed.
{
const c=createCanvas(90,90),f=createCanvas(90,90),g=c.getContext('2d'),h=f.getContext('2d')
summary.headClear=0
for(const a of tests)for(let i=37;i<151;i++){
 const t=i/60,p=pose(a,t),m=p.chronos
 const u=S(t,release,hit),centreNow=t<release?centre(m,t):flight(a,p,t)(u)
 const rot=-.56*(1-S(t,.63,1.53))+tau*u
 const scale=sizeAt(a,t)*(1-.67*u)*(1-S(t,hit-.021,hit+.036))
 const x=Math.floor(m.head[0]-37),y=Math.floor(m.head[1]-48)
 for(let ctx of [g,h]){ctx.clearRect(0,0,90,90);ctx.save();ctx.translate(-x,-y)}
 draw(g,a,t,{body:true})
 core(h,centreNow,t,a,scale,rot)
 for(let ctx of [g,h])ctx.restore()
 let one=g.getImageData(0,0,90,90).data,two=h.getImageData(0,0,90,90).data,n=0
 for(let j=3;j<one.length;j+=4)if(one[j]>96&&two[j]>152)n++
 assert.equal(n,0,'clock over head at '+a.raw+' / '+i)
 summary.headClear++
}
}
console.log(summary)
