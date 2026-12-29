import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {add,spin} from '../../v2/lab/a01/pose.js'
import {sample} from '../../v2/lab/a2/tracks.js'
import {setup} from './k21-cards.mjs'
import {make} from './a33-scene.mjs'
import {card,shot,plan,state,pose,rest,phase,release,hit,fire,echo} from './a33-action.mjs'
import {focus,shotPath} from './a33-sum.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const near=(x,y)=>assert(Math.abs(x-y)<1e-5)
const distance=([x,y],[u,v],z=0)=>Math.hypot(u-x,v-y,z)
const {draw,tests}=await make()
const g=createCanvas(1672,941).getContext('2d')
const pixels=(...rect)=>Buffer.from(g.getImageData(...rect).data)
const tile=createCanvas(268,196),u=tile.getContext('2d')
const summary={plans:0,joints:0,connected:0,bootsAndPendant:0,peakDelta60:0,headerFrames:0,still:0}
assert.throws(()=>shot(3))
assert.equal(card.key,'u')
assert.deepEqual(tests.map(a=>a.hits.map(k=>[k.lost,k.block])),[
 [[10,0]],[[10,0],[9,0],[1,0]],[[0,10],[9,0],[0,1]],[[12,0],[9,0],[1,0]]
])
// Exercise both HP caps and shields. No extra tick is allowed after detonation.
for(const team of [0,1,3])for(const rank of [1,2]){
 const a=setup({team,prize:rank===2?'+u':''})
 for(const life of [1,9,10,11,13,20,22,80])for(const shield of [0,5,10,11,12,17])
 for(const stack of [[],[4],[4,4],[5,4,5],[5,5,4,4]])for(const energy of [2,3,4])for(const ignited of [false,true]){
  const s=a.begin(1,8)
  s.hand=['u'];s.pile=a.deck.filter(k=>k!=='u')
  Object.assign(s,{boss:life,ward:shield,e:energy,fire:[...stack],burn:stack.length,ignited})
  const snap=structuredClone(s),v=plan(a,s)
  assert.deepEqual(s,snap)
  assert.equal(v.before.energy-v.after.energy,2)
  assert.equal(v.core,Number(team!==3&&stack.length>0&&!ignited))
  const raw=rank===1?10:12,loss=Math.max(0,raw-shield)
  const afterDirect=Math.max(0,life-loss),left=Math.max(0,shield-raw)
  const afterHeat=Math.max(0,afterDirect-stack.reduce((r,n)=>r+n,v.core))
  const extra=Number(energy===2)
  assert.deepEqual([state(v,hit-.001).hp,state(v,hit).hp,state(v,hit).ward],[life,afterDirect,left])
  if(stack.length){
   assert.deepEqual([state(v,fire-.001).hp,state(v,fire).hp],[afterDirect,afterHeat])
   if(afterDirect)assert.equal(v.hits.find(k=>k.kind==='fire').ward,left)
  }
  assert(!v.hits.some((k,i)=>i>0&&!v.hits[i-1].hp))
  assert.equal(v.hits.some(k=>k.kind==='fire'),stack.length>0&&afterDirect>0)
  assert.equal(v.echo,extra&&afterHeat?(stack.length?echo:1.31):null)
  assert.equal(state(v,3).hp,Math.max(0,afterHeat-(left?0:extra)))
  assert.equal(state(v,3).ward,Math.max(0,left-extra))
  a.cast(s,'u');assert.deepEqual(s.fire,[])
  if(s.boss)assert.equal(a.resolve(s).tick,0)
  summary.plans++
 }
}
for(const a of tests){
 const {rank,before,after}=a,saved=structuredClone(a)
 assert(before.keys.includes('u')&&!after.keys.includes('u'))
 assert.equal(after.discard-before.discard,1)
 assert.equal(before.stock,after.stock)
 assert.equal(before.energy-after.energy,2)
 assert.equal(before.upgraded.includes('u'),rank===2)
 for(const clock of [0,1.6,11.44]){
  const p=pose(a,release,clock+release),end=pose(a,hit,clock+hit)
  const trace=shotPath(a,end,hit)
  near(distance(trace(0),focus(p.chronos,release)),0)
  near(distance(trace(1),end.hydra.crest),0)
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
 for(const [x,y] of [[-.67,-.01],[.05,.82],[.901,1.15],[1.51,1.76],[2.01,2.7]]){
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
