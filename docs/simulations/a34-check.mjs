import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {add,spin} from '../../v2/lab/a01/pose.js'
import {sample} from '../../v2/lab/a2/tracks.js'
import {make,effect} from './a34-scene.mjs'
import {echoCard,experiment,predict,resolve,pose,rest,phase,release,hit,passive} from './a34-action.mjs'
import {focus,route} from './a34-spell.mjs'
import {state} from './a33-action.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const near=(x,y)=>assert(Math.abs(x-y)<1e-5)
const distance=([x,y],[u,v],z=0)=>Math.hypot(u-x,v-y,z)
const {draw,tests}=await make()
const g=createCanvas(1672,941).getContext('2d')
const pixels=(...rect)=>Buffer.from(g.getImageData(...rect).data)
const tile=createCanvas(268,196),u=tile.getContext('2d')
const summary={plans:0,joints:0,connected:0,bootsAndPendant:0,peakDelta60:0,headerFrames:0,still:0}
assert.throws(()=>experiment(3))
assert.equal(echoCard.key,'B')
assert.deepEqual(tests.map(a=>a.hits.map(k=>[k.lost,k.block])),[
 [[8,0],[1,0]],[[13,0],[1,0]],[[5,7]],[[15,0]]
])
assert.deepEqual(tests.map(a=>a.teamLoss),[13,21,5,23])
assert.deepEqual(tests[0].before,tests[1].before)
assert.deepEqual(tests[0].before.sh,[8,0,0])
const fresh=ctx=>{
 const s=ctx.begin(4)
 s.hand=ctx.a.deck.slice();s.pile=[];s.discard=[]
 return s
}
for(const rank of [1,2]){
 const c=experiment(rank)
 for(const [prior,power] of [['',0],['d',4],['p',3],['a',8],['vd',7],['ar',0],['av',0],['ah',0],['ad',4],['a!1',0],['ra',8]]){
  for(const ward of [0,50]){
   const s=fresh(c);s.e=6;s.charge=6;s.ward=ward
   for(const k of prior.match(/!1|./g)??[])c.cast(s,k)
   assert.equal(resolve(c,s).prior,power)
  }
 }
 const turn=fresh(c)
 c.advance(turn,[['a',0]])
 assert.equal(turn.turn,2)
 turn.hand=c.a.deck.slice();turn.pile=[];turn.discard=[]
 assert.equal(resolve(c,turn).bonus,0)
 for(const team of [0,1,3])for(const slot of ['u','r','a']){
  const ctx=experiment(rank,team,slot),start=fresh(ctx)
  for(const change of [{e:1},{boss:0},{hand:[]},{life:[0,0,0]}])
   assert.throws(()=>predict(ctx,{...start,...change}))
  for(const prior of [0,3,4,5,7,8,16])for(const ward of [0,5,8,11,30])
  for(const energy of [2,3,4])for(const hp of [1,7,9,13,16,80,136])
  for(const [watchTurn,loan] of [[1,0],[0,0],[1,1]]){
   const s={...start,direct:prior,watchTurn,loan,atLoan:0,boss:hp,ward,e:energy,fire:[4,4],burn:2}
   const snap=structuredClone(s),v=resolve(ctx,s)
   assert.deepEqual(s,snap)
   const bonus=watchTurn===1&&!loan?Math.min(5,prior):0,base=rank===1?8:10,raw=base+bonus
   assert.equal(effect(v),'Útok '+base+'|Ozvena +'+bonus)
   const after=Math.max(0,hp-Math.max(0,raw-ward)),left=Math.max(0,ward-raw)
   const extra=Number(energy===2&&after>0)
   assert.deepEqual([state(v,hit-.001).hp,state(v,hit).hp,state(v,hit).ward],[hp,after,left])
   assert.equal(v.hits.length,1+extra)
   assert.equal(v.echo,extra?passive:null)
   assert.equal(state(v,3).hp,Math.max(0,after-(left?0:extra)))
   assert.equal(state(v,3).ward,Math.max(0,left-extra))
   summary.plans++
  }
 }
}
for(const a of tests){
 const {rank,before,after}=a,saved=structuredClone(a)
 assert(before.keys.includes('B')&&!after.keys.includes('B'))
 assert.equal(after.discard-before.discard,1)
 assert.equal(before.stock,after.stock)
 assert.equal(before.energy-after.energy,2)
 assert.equal(before.upgraded.includes('B'),rank===2)
 for(const clock of [0,1.6,11.44]){
  const p=pose(a,release,clock+release),end=pose(a,hit,clock+hit)
  for(const d of [-1,0,1]){
   const origin=add(focus(p.chronos,release),[135*d,d?9:0])
   near(distance(route(a,p,release,d)(0),origin),0)
   near(distance(route(a,end,hit,d)(1),end.hydra.crest),0)
  }
 }
 for(const hz of [30,60,120,240]){
  let last
  for(let i=0;i<=hz*2.8;i++){
   const t=i/hz,p=pose(a,t),m=p.chronos,idle=sample(t+1.6)
   for(const hero of ['aegis','ember'])assert.deepEqual(p[hero],idle[hero])
   if(t===0||t>=rest)assert.deepEqual(m,idle.chronos)
   else assert(phase(t)>phase((i-1)/hz))
   if(t<=hit||t>=a.hits.at(-1).at+.8)assert.deepEqual(p.hydra,idle.hydra)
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
 for(const t of [-.3,.16,.51,.73,.975,1.15,1.31,1.52,1.9,2.1,2.7]){
  draw(g,a,t)
  const crop=Buffer.concat([pixels(0,0,490,79),pixels(1170,0,502,79)])
  if(header)assert(crop.equals(header),'header changed at '+t);else header=crop
  summary.headerFrames++
 }
 for(const [x,y] of [[-1,-.01],[.05,1],[1.17,1.60],[1.71,2.7]]){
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
console.log(summary)
