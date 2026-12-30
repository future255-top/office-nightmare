import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {action,rules,byKey} from '../../v2/live/combat.mjs'
import {aegis as body,sample} from '../../v2/lab/a2/tracks.js'
import {scene} from './a36-scene.mjs'
import {state,pose,geometry,release,hit,rest,end} from './a36-action.mjs'
import {plane,facetFrame} from './a36-shield.mjs'
const {createCanvas:make}=createRequire(import.meta.url)('@napi-rs/canvas')
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y].join(' vs '))
const length=([x,y],[a,b])=>Math.hypot(x-a,y-b)
const stats={rules:0,rejected:0,poses:0,connected:0,paths:0,boots:0,reduced:0,handMax60:0}
const {draw,cases}=await scene(process.argv[2])
const v=byKey.get('v')
assert.equal(v.name,'Validácia dát')
assert.equal(v.cost,1)
assert.equal(v.target,'ally')
for(const rank of [1,2]){
 const ctx=rules(rank===2?'+v':'')
 for(let seed=1;seed<=36;seed++){
  const initial=ctx.begin(seed)
  if(!initial.hand.includes('v'))continue
  for(let mask=1;mask<8;mask++)for(let aim=0;aim<3;aim++)for(const e of [0,1,4])for(const extra of [0,5]){
   const s=structuredClone(initial)
   s.e=e
   s.life=s.life.map((hp,i)=>(mask>>i)&1?hp:0)
   s.sh=s.sh.map(()=>extra)
   const saved=structuredClone(s)
   const fx=action(ctx,s,'v',aim)
   assert.deepEqual(s,saved)
   if(!e||!s.life[0]||!s.life[aim]){
    assert.equal(fx,null);stats.rejected++;continue
   }
   assert.equal(fx.rank,rank)
   assert.equal(fx.after.e,s.e-1)
   assert.equal(fx.after.boss,s.boss)
   assert.deepEqual(fx.after.life,s.life)
   assert.deepEqual(fx.after.sh,s.sh.map((q,i)=>q+(i===aim?(rank===2?10:8):0)))
   assert.equal(fx.after.hand.length,s.hand.length-1)
   stats.rules++
  }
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
 const {before,after}=a,saved=JSON.stringify([before,after])
 assert.equal(state(a,-.01),before)
 assert.equal(state(a,0).e,before.e-1)
 assert.deepEqual(state(a,hit-.00001).sh,before.sh)
 assert.equal(state(a,hit),after)
 assert.equal(after.sh[a.aim]-before.sh[a.aim],a.rank===1?8:10)
 assert.equal(a.hits.length,0)
 const base=[1.6,3.8,5.5,1.6][index]
 for(const hz of [30,60,120,240]){
  let last
  for(let f=0;f<=Math.ceil(hz*end);f++){
   const t=f/hz,time=t+base,p=pose(a,t,time),m=p.aegis
   if(t>=rest||t===0)assert.deepEqual(p,sample(time))
   for(const [x,y,z] of [['left','elbowL','palmL'],['right','elbowR','palmR']]){
    near(length(body[x],body[y]),length(m[x],m[y]))
    near(length(body[y],body[z]),length(m[y],m[z]))
   }
   const geo=geometry(p,a)
   near(geo.source[0],m.palmR[0])
   assert(geo.source[1]<m.palmR[1]-25&&geo.source[1]>m.palmR[1]-28)
   if(hz===60&&last)stats.handMax60=Math.max(stats.handMax60,length(m.palmR,last))
   last=m.palmR
   if(hz===60)attached(a,t,time)
   if(t>=release&&t<=.74){
    const P=plane(geo,t)
    for(const pt of [[0,-126],[-107,-87],[107,-87],[0,145]]){
     const [x,y]=P(pt)
     assert(x>0&&x<1672&&y>79&&y<586)
    }
    for(let i=0;i<14;i++){
     const piece=facetFrame(i,t,geo),start=facetFrame(i,piece.start,geo)
     near(length(start.c,geo.source),0)
     assert(piece.stop<=hit)
     if(t>=hit)near(length(piece.point([0,-26]),P([0,-26])),0)
     stats.paths++
    }
   }
   stats.poses++
  }
 }
 draw(g,a,-.18,{time:base-.18})
 const boots=stripe(338,557,27,9),other=stripe(493,564,28,8)
 for(const t of [0,.16,.22,.29,.34,.40,.42,.48,.56,.64,.78,.96,1.1]){
  draw(g,a,t,{time:base+t})
  assert(boots.equals(stripe(338,557,27,9)))
  assert(other.equals(stripe(493,564,28,8)))
  stats.boots++
 }
 const still=t=>{draw(g,a,t,{red:true});return stripe(0,79,1672,507)}
 for(const pair of [[.05,.34],[.48,.67],[.626,.978]]){
  assert(still(pair[0]).equals(still(pair[1])))
  stats.reduced++
 }
 assert.equal(JSON.stringify([before,after]),saved)
}
assert(stats.handMax60<9)
console.log('PASS',JSON.stringify(stats))
