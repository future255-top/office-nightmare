import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
import {createRequire} from 'node:module'
import {sample} from '../../v2/lab/a2/tracks.js'
import {contact,echo,settle,motion} from './a31-motion.mjs'
import {action,read} from './a31-action.mjs'
import {make} from './a31-scene.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const out=process.argv[2];if(out)mkdirSync(out,{recursive:true})
const revision=process.argv.includes('--r2')?await import('./a31r-force.mjs'):null
const {draw}=await make(revision)
const track=revision?.force??motion,frames=revision?63:49
if(revision){
 for(let i=1;i<=360;i++)assert(revision.phase(i/240)>revision.phase((i-1)/240))
}
const can=createCanvas(1672,941),g=can.getContext('2d')
let checked=0,probes=0,maxMove=0
for(const rank of [1,2])for(const bonus of [false,true]){
 for(const hp of [1,8,9,10,11,80])for(const ward of [0,5,8,9,10,11,15]){
  const a=action(rank,bonus,ward,hp)
  const raw=(rank===1?8:10)+Number(bonus)
  assert.equal(a.life,Math.max(0,hp-Math.max(0,raw-ward)))
  assert.equal(a.shield,Math.max(0,ward-raw))
  assert.equal(a.before.energy-a.after.energy,1)
  assert.equal(a.after.discard-a.before.discard,1)
  assert(!a.after.keys.includes('a'))
  assert.equal(read(a,contact-.001),hp)
  assert.equal(read(a,contact),a.hits[0].life)
  assert.equal(read(a,echo),a.life)
  if(revision){
   assert.equal(read(a,revision.phase(revision.hit-.001)),hp)
   assert.equal(read(a,revision.phase(revision.hit)),a.hits[0].life)
   assert.equal(read(a,revision.phase(revision.echo-.001)),a.hits[0].life)
   assert.equal(read(a,revision.phase(revision.echo)),a.life)
  }
  checked++
 }
 const a=action(rank,bonus),copy=structuredClone(a)
 for(const hz of [30,60,120,240]){
  let last
  for(let i=0;i<=hz;i++){
   const t=i/hz,m=track(t+1.4,t,rank,bonus).chronos
   const dist=([x,y],[u,v],z=0)=>Math.hypot(u-x,v-y,z)
   const check=(length,ref)=>assert(Math.abs(length-ref)<.00001)
   check(dist(m.elbow,m.hand),Math.hypot(42,2))
   check(dist(m.elbow,m.shoulder),Math.hypot(18,30))
   check(dist(m.farElbow,m.farHand,m.depth),42)
   check(dist(m.other,m.farElbow),Math.hypot(28,28))
   assert(m.depth>0)
   if(t>=(revision?.recover??settle)||t===0)assert.deepEqual(m,sample(t+1.4).chronos)
   if(last&&hz===60)maxMove=Math.max(maxMove,dist(last.hand,m.hand),dist(last.farHand,m.farHand))
   last=m;probes++
  }
 }
 for(const reduced of [true,false]){
  for(const t of [-.3,.249,.38,.599,.711,1.3]){
   const pose=draw(g,a,t,{reduced})
   if(reduced)assert.deepEqual(pose,sample(1.4))
   assert.deepEqual(a,copy)
  }
 }
 if(!bonus)continue
 const sheet=createCanvas(7*232,(frames/7)*178),r=sheet.getContext('2d')
 let feet
 for(let i=0;i<frames;i++){
  const t=i/60
  g.clearRect(0,0,1672,941)
  draw(g,a,t,{body:true})
  const boots=Buffer.from(g.getImageData(700,554,230,25).data)
  if(feet)assert(boots.equals(feet));else feet=boots
  const pix=g.getImageData(810,446,42,38).data
  let ruby=0
  for(let j=0;j<pix.length;j+=4)if(pix[j]>200&&pix[j+1]<100&&pix[j+2]<85&&pix[j+3]>200)ruby++
  assert(ruby>160)
  const x=i%7*232,y=Math.floor(i/7)*178
  r.fillStyle='#192940';r.fillRect(x,y,231,177)
  r.drawImage(can,701,309,232,178,x,y,232,178)
  r.font='12px serif';r.fillStyle='white';r.fillText(String(i),x+6,y+16)
 }
 if(out)writeFileSync(out+'/poses'+rank+'.png',sheet.toBuffer('image/png'))
}
assert(maxMove<15)
console.log({checked,probes,maxMove,bootsAndPendant:frames*2})
// Flood-fill the opaque figure alone. A glow or a cape must not bridge a missing wrist.
const tile=createCanvas(268,196),u=tile.getContext('2d')
let connected=0
for(const rank of [1,2]){
 const a=action(rank)
 for(let i=0;i<frames*4;i++){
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
    if(seen[v]||pix[4*v+3]<100||v<0||v>=q.length)continue
    seen[v]=1;q[end++]=v
   }
  }
  for(const z of [m.head,m.shoulder,m.elbow,m.hand,m.other,m.farElbow,m.farHand,[816,345],[831,460]])
   assert(seen[at(z)],'detached joint '+z+' at '+rank+' / '+i)
  connected++
 }
}
console.log({connected})
