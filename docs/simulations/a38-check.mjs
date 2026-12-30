import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {action} from '../../v2/live/combat.mjs'
import {ember as body,sample,anchor} from '../../v2/lab/a2/tracks.js'
import {scene} from './a38-scene.mjs'
import {state,pose,source,clock} from './a38-actions.mjs'
const {createCanvas:make}=createRequire(import.meta.url)('@napi-rs/canvas')
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y].join(' vs '))
const length=([x,y],[a,b])=>Math.hypot(x-a,y-b)
const stats={rules:0,rejected:0,defense:0,passive:0,poses:0,connected:0,boots:0,reduced:0,handMax60:0}
const {draw,cases}=await scene(process.argv[2])
assert.deepEqual(cases.map(a=>[a.id,a.rank]),[
 ['w',1],['w',2],['h',1],['h',2],['p',1],['p',2],['C',1],['C',1],['C',2],['!2',1]
])
for(const a of cases){
 const {ctx,before,after,id,hit,finish,rank,key}=a
 const cost=['h','!2'].includes(id)?2:1
 assert.equal(state(a,-.01),before)
 assert.equal(state(a,0).e,before.e-cost)
 assert.deepEqual(state(a,hit-.00001).sh,before.sh)
 assert.deepEqual(state(a,hit-.00001).fire,before.fire)
 assert.equal(state(a,hit-.00001).boss,before.boss)
 assert.equal(state(a,finish),after)
 assert.equal(after.e,before.e-cost)
 assert.equal(before.hand.length-after.hand.length,Number(key!=='!2'))
 assert.equal(a.hits.length,Number(id==='p'||id==='!2'))
 if(a.tick){
  assert.equal(state(a,a.tick-.001).boss,after.boss)
  assert.equal(state(a,a.tick).boss,after.boss-after.fire[0]-1)
  assert.equal(state(a,a.tick).ward,after.ward)
  assert.deepEqual(state(a,a.tick).fire,after.fire.slice(1))
  assert.equal(state(a,a.tick).boss,action(ctx,after,'end').after.boss)
 }
 if(id==='!2'){
  assert.deepEqual([state(a,2.48).boss,state(a,2.48).burn,state(a,2.676).burn,state(a,2.842).burn],[43,0,1,2])
  assert.equal(state(a,a.tick).boss,38)
  assert(after.used&&after.fired===4&&!after.charge)
  for(const key of ['!0','!1','!2'])assert.equal(action(ctx,{...after,e:4,used:false,charge:6},key),null)
 }
 if(id==='h')assert.deepEqual(state(a,hit).fire,[rank===1?4:5])
 if(id==='C')assert.deepEqual(state(a,hit).sh,before.sh)
 if(id==='w')assert.equal(a.intent.force-a.plan.force,2+rank)
 if(a.counter){
  assert.deepEqual(a.block,[5,5,5])
  assert.deepEqual(state(a,a.impact).life,before.life)
  assert.equal(state(a,a.counter-.001).boss,77)
  assert.equal(state(a,a.counter).boss,65)
 }
 for(let mask=1;mask<=7;mask++)for(const e of [0,1,2,4])for(const count of [0,1,3,4])
 for(const ward of [0,2,11])for(const aim of id==='C'?[0,1,2]:[0]){
  const s=structuredClone(before)
  s.e=e;s.ward=ward
  s.life=s.life.map((hp,i)=>(mask>>i)&1?hp:0)
  s.fire=[4,5,4,5].slice(0,count);s.burn=count
  const saved=structuredClone(s)
  const fx=action(ctx,s,key,aim)
  assert.deepEqual(s,saved)
  if(e<cost||!s.life[2]||(id==='C'&&!s.life[aim])){
   assert.equal(fx,null);stats.rejected++;continue
  }
  assert.equal(fx.id,id)
  const x=fx.after
  assert.equal(x.e,s.e-cost)
  assert.deepEqual(x.life,s.life)
  const dmg=id==='p'?(rank===2?5:3):id==='!2'?12:0
  assert.equal(x.boss,s.boss-Math.max(0,dmg-ward))
  assert.equal(x.ward,Math.max(0,ward-dmg))
  const heat=rank===2?5:4
  const more=id==='h'?[heat,heat]:id==='!2'?[4,4]:id==='C'?[heat]:[]
  assert.deepEqual(x.fire,s.fire.concat(more).slice(0,4))
  assert.equal(x.burn,x.fire.length)
  const cover=id==='C'&&ctx.a.intent(x).target.length>1
  assert.deepEqual(x.sh,s.sh.map((q,i)=>q+(i===aim&&cover?4:0)))
  if(id==='p')assert(x.echo)
  if(id==='w')assert(x.weak)
  stats.rules++
 }
}
// The passive applies once and only if Ember is alive. The oldest fire bypasses ward.
for(const alive of [false,true])for(const ignited of [false,true])for(const boss of [1,4,5,20,80])for(const burn of [0,1,2,3,4]){
 const a=cases[2],s=structuredClone(a.after)
 s.fire=[4,5,5,4].slice(0,burn);s.burn=burn;s.boss=boss;s.ignited=ignited
 if(!alive)s.life[2]=0
 const strike=a.ctx.a.resolve(s)
 assert.equal(strike.tick,burn?Math.min(boss,4+Number(alive&&!ignited)):0)
 assert.equal(s.ward,11)
 assert.equal(s.burn,Math.max(0,burn-1))
 if(!s.boss)assert.deepEqual(strike.target,[])
 stats.passive++
}
for(const x of [0,4,5,8])for(const y of [0,4,5,8])for(const z of [0,4,5,8])for(const ward of [0,4,11]){
 const a=cases[4],s=structuredClone(a.after);s.sh=[x,y,z];s.ward=ward
 const n=s.sh.filter(v=>v>=5).length*4
 const strike=a.ctx.a.resolve(s)
 assert.equal(strike.echo,n)
 assert.equal(s.ward,Math.max(0,ward-n))
 assert.equal(s.boss,77-Math.max(0,n-ward))
 stats.defense++
}
// The last point of energy changes Nadčas to an area attack on payment.
{
 const {ctx}=cases[6],s=action(ctx,ctx.begin(4),'end').after
 assert(s.hand.includes('p'))
 for(const e of [1,2,4])for(const aim of [0,1,2]){
  const fx=action(ctx,{...s,e},'p',aim)
  assert.deepEqual(fx.after.fire,[4])
  assert.deepEqual(fx.after.sh,[0,1,2].map(i=>e===1&&aim===i?4:0))
  stats.defense++
 }
}
const small=make(282,212),k=small.getContext('2d')
function attached(a,t,time){
 k.clearRect(0,0,282,212);k.save();k.translate(-1083,-278)
 const m=draw(k,a,t,{time,bodyOnly:true}).ember
 k.restore()
 const points=[[m.waist[0],m.waist[1]-17],m.head,m.left,m.elbowL,m.palmL,m.right,m.elbowR,m.palmR,...m.scarf.map(j=>j.dst)]
 const index=([x,y])=>Math.round(x-1083)+Math.round(y-278)*282
 const data=k.getImageData(0,0,282,212).data,seen=new Uint8Array(282*212),q=new Int32Array(282*212)
 let n=1;q[0]=index(points[0]);seen[q[0]]=1
 for(let j=0;j<n;j++){
  const p=q[j]
  for(const i of [p-1,p+1,p-282,p+282])if(!seen[i]&&data[i*4+3]>80){seen[i]=1;q[n++]=i}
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
   const t=f/hz,time=t+base,p=pose(a,t,time),m=p.ember
   if(t>=a.duration||t===0)assert.deepEqual(p,sample(time))
   for(const [x,y,z] of [['left','elbowL','palmL'],['right','elbowR','palmR']]){
    near(length(body[x],body[y]),length(m[x],m[y]))
    near(length(body[y],body[z]),length(m[y],m[z]))
   }
   const o=source(p)
   near(o[0],m.palmL[0]-11);near(o[1],m.palmL[1]-16)
   near(length(m.scarf[0].dst,anchor(m,body,m.scarf[0].src)),0)
   for(let j=1;j<3;j++){
    const [u,v]=m.scarf.slice(j-1,j+1)
    near(length(u.src,v.src),length(u.dst,v.dst))
   }
   if(hz===60&&last)stats.handMax60=Math.max(stats.handMax60,length(m.palmL,last))
   last=m.palmL
   if(hz===60)attached(a,t,time)
   stats.poses++
  }
 }
 const stance=t=>{
  g.clearRect(0,0,1672,941)
  draw(g,a,t,{time:base+t,bodyOnly:true})
 }
 stance(-.18)
 const boots=stripe(1131,557,28,12),other=stripe(1306,559,27,12)
 for(const b of [boots,other])assert(b.some((v,i)=>i%4===3&&v===255))
 const times=[0,.117,.22,.29,.34,.40,.42,.48,.56,.64,.78,.96,a.hit,a.finish,a.duration]
 if(a.tick)times.push(a.tick-.22,a.tick,a.tick+.136,a.tick+.577)
 if(a.counter)times.push(a.impact-.117,a.impact,a.impact+.135,a.counter,a.counter+.133)
 if(a.id==='!2')times.push(1.37,1.58,1.91,2.273,2.4,2.523,2.631,2.702,3.2)
 for(const t of times){
  draw(g,a,t,{time:base+t})
  stance(t)
  assert(boots.equals(stripe(1131,557,28,12)),a.id+' L '+t)
  assert(other.equals(stripe(1306,559,27,12)),a.id+' R '+t)
  stats.boots++
 }
 const still=t=>{draw(g,a,t,{red:true});return stripe(0,0,1672,941)}
 const pairs=[[.021,.16],[a.finish+.034,a.finish+.237]]
 if(a.tick)pairs.push([a.tick+.094,a.tick+.281])
 if(a.counter)pairs.push([a.impact+.064,a.impact+.175],[a.counter+.03,a.counter+.203])
 for(const pair of pairs){
  assert(still(pair[0]).equals(still(pair[1])),a.id+' '+pair)
  stats.reduced++
 }
 assert.equal(JSON.stringify([before,after,a.events]),saved)
}
assert(stats.handMax60<10,stats.handMax60)
console.log('PASS',JSON.stringify(stats))
