import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {action} from '../../v2/live/combat.mjs'
import {scene} from './a39-scene.mjs'
import {state,pose,source,clock,body,project,place,offset,target} from './a39-actions.mjs'
const {createCanvas:make}=createRequire(import.meta.url)('@napi-rs/canvas')
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y].join(' vs '))
const length=([x,y],[a,b])=>Math.hypot(x-a,y-b)
const stats={rules:0,rejected:0,turns:0,poses:0,connected:0,boots:0,reduced:0,handMax60:0}
const {draw,cases}=await scene(process.argv[2])
assert.deepEqual(cases.map(a=>[a.id,a.rank]),[
 ['l',1],['l',2],['t',1],['t',2],['x',1],['x',2],['x',1],['x',2],['E',1],['E',2],['ult',1]
])
assert.deepEqual(cases.map(a=>a.power),[0,0,0,0,6,8,16,18,0,0,0])
assert.deepEqual(cases.map(a=>a.patient),[1,-1,0,0,1,2,-1,-1,0,2,0])
assert.deepEqual(cases.filter(a=>a.next).map(a=>a.next.gains),[[1,0,0],[5,0,0],[0,0,6]])
assert.deepEqual(cases[10].delta,[8,1,8])
assert.deepEqual(cases[10].guard,[0,5,0])
assert.deepEqual(cases[0].guard,[0,4,0])
assert.deepEqual(cases[1].guard,[0,0,9])
for(const a of cases){
 const {ctx,before,after,id,hit,rank,key,caster}=a
 const cost=['x','t','ult'].includes(id)?2:1,cap=ctx.a.life
 assert.equal(state(a,-.01),before)
 assert.equal(state(a,0).e,before.e-cost)
 assert.deepEqual(state(a,hit-.00001).sh,before.sh)
 assert.deepEqual(state(a,hit-.00001).life,before.life)
 assert.equal(state(a,hit-.00001).boss,before.boss)
 assert.equal(state(a,hit).boss,after.boss)
 assert.deepEqual(state(a,a.mendAt||hit).life,after.life)
 if(a.shieldAt)assert.deepEqual(state(a,a.shieldAt-.001).sh,before.sh)
 if(a.mendAt)assert.deepEqual(state(a,a.mendAt-.001).life,before.life)
 assert.equal(state(a,a.mendAt||a.shieldAt||hit),after)
 assert.equal(before.hand.length-after.hand.length,Number(id!=='ult'))
 assert.equal(a.slots[caster],3)
 assert.equal(a.pos[caster],2)
 assert.deepEqual(a.order.map(i=>place(a,i)),[433,816,1232])
 assert.equal(offset(a,caster),0)
 if(a.strike){
  assert.deepEqual(state(a,a.impact-.001).life,after.life)
  assert.deepEqual(state(a,a.impact).life,after.life.map((hp,i)=>hp-a.loss[i]))
  assert.deepEqual(state(a,a.turn).life,state(a,a.impact).life)
  assert.equal(state(a,a.turn).turn,after.turn+1)
  assert.deepEqual(state(a,a.release).life,a.struck.life.map((n,i)=>n+a.next.gains[i]))
  assert.deepEqual(state(a,a.release),action(ctx,after,'end').after)
 }
 if(id==='ult'){
  assert.equal(before.charge,6)
  assert(after.used&&after.fired===4&&!after.charge)
  for(const key of ['!0','!1','!2'])assert.equal(action(ctx,{...after,e:4,used:false,charge:6},key),null)
 }
 for(const mask of [1,2,3,4,5,6,7])for(const e of [0,1,2,4])for(const diff of [0,1,4,13])
 for(const ward of [0,3,11])for(const fire of [[],[4,5]])for(const aim of ['l','t','E'].includes(id)?[0,1,2]:[0]){
  const s=structuredClone(before)
  s.e=e;s.ward=ward;s.fire=fire.slice();s.burn=fire.length
  s.life=cap.map((n,i)=>(mask>>i)&1?n-diff:0)
  const saved=structuredClone(s)
  const fx=action(ctx,s,key,aim)
  assert.deepEqual(s,saved)
  if(e<cost||!s.life[caster]||(['l','t','E'].includes(id)&&!s.life[aim])){
   assert.equal(fx,null);stats.rejected++;continue
  }
  assert.equal(fx.owner,caster)
  const x=fx.after
  assert.equal(x.e,s.e-cost)
  assert.deepEqual(x.fire,s.fire)
  const hit=id==='x'?4+rank*2+(fire.length?10:0):0
  assert.equal(x.boss,s.boss-Math.max(0,hit-ward))
  assert.equal(x.ward,Math.max(0,ward-hit))
  const patient=s.life.map((v,i)=>i).filter(i=>s.life[i]&&s.life[i]<cap[i]).sort((l,r)=>s.life[l]-s.life[r])[0]
  const doses=s.life.map((hp,i)=>!hp?0:id==='ult'?8:id==='t'?1+rank+(i===aim?3:0):
   id==='x'?(!fire.length&&i===patient?2:0):i!==aim?0:id==='E'?3+rank:5+2*rank)
  const heal=doses.map((n,i)=>Math.min(n,cap[i]-s.life[i]))
  const next=heal.findIndex(n=>n>0)
  assert.deepEqual(x.life,s.life.map((n,i)=>n+heal[i]))
  assert.deepEqual(x.sh,s.sh.map((n,i)=>n+(id==='l'?doses[i]-heal[i]:id==='ult'?Math.min(5,doses[i]-heal[i]):0)))
  assert.equal(x.mended,next)
  assert.deepEqual(x.recover,s.recover.map((v,i)=>v+(id==='E'&&i===aim?3+rank:0)+Number(next===i)))
  stats.rules++
 }
}
// The second dose is consumed once, heals only survivors and cannot revive.
for(const a of [cases[8],cases[9]])for(const hp of [1,10,15,16,22,38])
for(const full of [false,true])for(const shield of [0,7,15]){
 const s=structuredClone(a.before)
 s.life[0]=full?a.ctx.a.life[0]:hp;s.sh[0]=shield
 const x=action(a.ctx,s,a.key,0).after,delay=3+a.rank+Number(!full)
 assert.equal(x.recover[0],delay)
 const y=action(a.ctx,x,'end').after
 const expected=Math.max(0,x.life[0]-Math.max(0,15-shield))
 assert.equal(y.life[0],expected?Math.min(a.ctx.a.life[0],expected+delay):0)
 assert.deepEqual(y.recover,[0,0,0])
 assert.equal(y.mended,-1)
 stats.turns++
}
console.log('Rules',stats.rules,stats.rejected,stats.turns)
const small=make(316,226),k=small.getContext('2d')
function attached(a,t,time){
 k.clearRect(0,0,316,226);k.save();k.translate(-1072,-288)
 const m=draw(k,a,t,{time,bodyOnly:true}).elixir
 k.restore()
 const points=[m.hip,m.head,m.shoulder,m.elbow,m.palm,m.strap].map(project)
 const index=([x,y])=>Math.round(x-1072)+Math.round(y-288)*316
 const data=k.getImageData(0,0,316,226).data,seen=new Uint8Array(316*226),q=new Int32Array(316*226)
 let n=1;q[0]=index(points[0]);seen[q[0]]=1
 for(let j=0;j<n;j++){
  const p=q[j]
  for(const i of [p-1,p+1,p-316,p+316])if(!seen[i]&&data[i*4+3]>80){seen[i]=1;q[n++]=i}
 }
 for(const [j,pt] of points.entries())assert(seen[index(pt)],'Detached '+j+' @ '+t+' for '+a.title+' '+a.rank+' '+pt)
 stats.connected++
}
const g=make(1672,941).getContext('2d')
const stripe=(x,y,w,h)=>Buffer.from(g.getImageData(x,y,w,h).data)
for(const [index,a] of cases.entries()){
 const {before,after}=a,saved=JSON.stringify([before,after,a.events])
 const base=clock[index]
 for(const hz of [30,60,120,240]){
  let last
  for(let f=0;f<=Math.ceil(hz*a.duration);f++){
   const t=f/hz,time=t+base,p=pose(a,t,time),m=p.elixir
   if(t>=a.duration||t===0)assert.deepEqual(p,pose(a,-.01,time))
   for(const [x,y] of [['hip','shoulder'],['hip','strap'],['shoulder','elbow'],['elbow','palm']])
    near(length(body[x],body[y]),length(m[x],m[y]))
   const o=source(p),palm=project(m.palm)
   near(o[0],palm[0]-6);near(o[1],palm[1]-21.5+1.5*Math.sin(3.14*p.t))
   for(const i of a.order)assert(Math.abs(target(a,p,i)[0]-place(a,i))<71)
   if(hz===60&&last)stats.handMax60=Math.max(stats.handMax60,length(palm,last))
   last=palm
   if(hz===60)attached(a,t,time)
   stats.poses++
  }
 }
 const stance=t=>{
  g.clearRect(0,0,1672,941)
  draw(g,a,t,{time:base+t,bodyOnly:true})
 }
 stance(-.18)
 const boots=stripe(1139,557,29,12),other=stripe(1301,557,26,12)
 for(const b of [boots,other])assert(b.filter((v,i)=>i%4===3&&v>=240).length>100)
 const times=[0,.117,.22,.29,.34,.40,.48,.56,.64,.78,.96,a.hit,a.shieldAt||a.mendAt||1.02,a.duration]
 if(a.strike)times.push(a.impact-.12,a.impact,a.turn,a.release-.082,a.release,a.release+.18)
 if(a.id==='ult')times.push(1.37,1.58,1.91,2.273,2.4,2.523,2.631,2.702,3.2)
 for(const t of times){
  draw(g,a,t,{time:base+t})
  stance(t)
  assert(boots.equals(stripe(1139,557,29,12)),a.id+' L '+t)
  assert(other.equals(stripe(1301,557,26,12)),a.id+' R '+t)
  stats.boots++
 }
 const still=t=>{draw(g,a,t,{red:true});return stripe(0,0,1672,941)}
 const finish=a.shieldAt||a.mendAt||a.hit
 const pairs=[[.021,.16],[finish+.034,finish+.112]]
 if(a.strike)pairs.push([a.impact+.064,a.impact+.175],[a.release+.038,a.release+.213])
 for(const pair of pairs) {
  assert(still(pair[0]).equals(still(pair[1])),a.id+' '+pair)
  stats.reduced++
 }
 assert.equal(JSON.stringify([before,after,a.events]),saved)
}
assert(stats.handMax60<10,stats.handMax60)
console.log('PASS',JSON.stringify(stats))
