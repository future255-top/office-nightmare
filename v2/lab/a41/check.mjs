import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {make,loadImage,setup} from './scene.mjs'
import {prepared} from '../../live/display.mjs'
import {visibleState} from '../../live/presentation.mjs'
import {action,context,dealt} from '../../live/combat.mjs'
import {aegis,ember,eyes} from '../a2/tracks.js'
import {takes,example,replay,plan,pose,destination,world,socket} from './motion.mjs'
import {articulated} from './jaws.mjs'
import {flight} from './breath.mjs'
import {plateFrame} from './ward.mjs'
const dir=resolve(process.argv[2])
const rig=await loadImage(resolve(dir,'rig-142.png'))
const l=prepared({packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json'))),rig})
const cast=articulated(l),draw=await setup(dir)
const distance=([x,y],[u,v])=>Math.hypot(u-x,v-y)
const near=(x,y)=>assert(Math.abs(x-y)<1e-6)
const local=make(266,194).getContext('2d')
const live=make(836,471).getContext('2d')
live.scale(.5,.5)
function connected(points,g,x,y,key){
 const w=266,h=194,area=w*h
 const alpha=g.getImageData(0,0,w,h).data
 const at=([u,v])=>w*Math.round(v-y)+Math.round(u-x)
 const seen=new Uint8Array(area),queue=new Int32Array(area)
 let len=1
 queue[0]=at(points[0])
 seen[queue[0]]=1
 for(let j=0;j<len;j++){
  const k=queue[j]
  for(const a of [k-1,k+1,k-w,k+w])if(!seen[a]&&alpha[4*a+3]>80){
   seen[a]=1;queue[len++]=a
  }
 }
 points.forEach((v,i)=>assert(seen[at(v)],key+' joint '+i+' separated'))
}
let clips=0,frames=0,silhouettes=0,rasters=0,delta=0
function checkActor(p,frame){
 const a=p.aegis,e=p.ember,m=p.chronos
 for(const [f,v] of [[aegis,a],[ember,e]])for(const [x,y,z] of [['left','elbowL','palmL'],['right','elbowR','palmR']]){
  near(distance(f[x],f[y]),distance(v[x],v[y]))
  near(distance(f[y],f[z]),distance(v[y],v[z]))
 }
 near(Math.hypot(distance(m.farElbow,m.farHand),m.depth),42)
 for(const [name,actor,v,x,extra] of [
  ['aegis',cast.guard,a,315,[a.hair]],
  ['ember',cast.mage,e,1070,e.scarf.slice(1).map(s=>s.dst)],
  ['chronos',cast.man,m,687,[[831,460]]]]){
   const y=300
   local.reset();local.save();local.translate(-x,-y);actor(local,v);local.restore()
   const points=v===m?[[808,410],m.head,m.shoulder,m.elbow,m.hand,m.other,m.farElbow,m.farHand]:
    [[v.waist[0],v.waist[1]-17],v.head,v.left,v.elbowL,v.palmL,v.right,v.elbowR,v.palmR]
   connected([...points,...extra],local,x,y,frame+' '+name)
   if(v===m){
    const rgba=local.getImageData(118,141,54,49).data
    let red=0
    for(let i=0;i<rgba.length;i+=4)if(rgba[i]>177&&rgba[i+1]<90&&rgba[i+2]<85)red++
    assert(red>110,'missing pendant in '+frame)
   }
   silhouettes++
 }
}
const expected=[
 [[0],[13,0,0],[0,0,0]],[[1],[0,5,0],[0,8,0]],[[2],[0,0,0],[0,0,13]],
 [[0,1,2],[3,0,3],[5,8,5]],[[],[0,0,0],[0,0,0]],[[],[0,0,0],[0,0,0]]
]
for(const [index] of takes.entries()){
 const take=example(index),{a,plan:q,run}=take
 const snapshot=JSON.stringify([a.before,a.after])
 assert.deepEqual([q.rays.map(r=>r.lane),a.loss,a.stop],expected[index])
 assert.deepEqual(visibleState(run,a,a.impact-.0001).state.life,a.before.life)
 assert.deepEqual(visibleState(run,a,a.impact).state.life,a.after.life)
 if(index>=4){
  assert.equal(q.progress,index===4?17:18)
  assert.equal(q.interrupted,index===5)
  assert.equal(visibleState(run,a,a.impact-.0001).ward,0)
  assert.equal(visibleState(run,a,a.impact).ward,index===4?11:0)
  const h=pose(a,q,a.at,5).hydra
  const plates=[0,1,2].map(i=>plateFrame(h,i,0,q.interrupted))
  const gap=distance(plates[0].hub,plates[2].hub)
  if(q.interrupted)assert(gap>30)
  else near(gap,0)
 }
 if(index===4){
  assert.equal(a.strike.tick,5)
  assert.equal(visibleState(run,a,a.tick-.001).hp,68)
  assert.equal(visibleState(run,a,a.tick).hp,63)
 }
 let prev
 for(let n=0;n<Math.ceil((.93+a.duration)*60);n++){
  const t=n/60-.5,time=[1.49,3.98,7.19,8.52,10.06,5.51][index]+t
  const p=pose(a,q,t,time)
  checkActor(p,take.id+' '+n)
  for(const [i,h] of p.hydra.heads.entries()){
   if(h.open!==undefined){
    near(distance(world(h,socket(i,h.open)),h.jaw),0)
    near(distance(world(h,eyes[i]),h.eye),0)
    assert(h.open>=0&&h.open<=1)
   }
   if(prev&&prev[i].open!==undefined&&h.open!==undefined)delta=Math.max(delta,distance(h.jaw,prev[i].jaw))
  }
  prev=p.hydra.heads
  for(const r of q.rays){
   const f=flight(t-a.impact,r)
   if(t<a.impact)assert(f.front<1)
   else near(f.front,1)
   const [x,y]=destination(p,r).end
   assert(Math.abs(x-[433,816,1232][r.lane])<98&&y>=240&&y<460)
  }
  frames++
 }
 for(const t of [-.22,.19,a.at-.056,a.at,a.at+.165,a.at+.392,a.turn,a.duration]){
  live.save();draw(live,take,t,2+t);live.restore()
  assert.equal(live.getImageData(382,173,1,1).data[3],255)
  rasters++
 }
 const still=t=>{live.save();draw(live,take,t,2+t,true);live.restore();return live.getImageData(0,40,836,250).data}
 assert(Buffer.from(still(.019)).equals(Buffer.from(still(.211))),'reduced '+index)
 rasters+=2
 assert.equal(JSON.stringify([a.before,a.after]),snapshot)
 clips++
}
assert(delta<9,'jaw travel '+delta)
const extras=[replay(6,'. . . . . . . v0 . . v0 g .'),replay(3,'. . . . . . v1 . . . .')]
assert.deepEqual(extras.map(x=>x.plan.rays.map(r=>r.lane)),[[0,2],[1]])
for(const x of extras)assert(x.plan.rays.every(r=>r.spread))
const initial=dealt(1),ctx=context(initial)
for(let mask=1;mask<8;mask++){
 const s=action(ctx,initial.s,'end').after
 s.life=s.life.map((hp,i)=>mask&(1<<i)?hp:0)
 s.target=ctx.a.indices(s)
 for(const stack of ['pile','hand','discard'])s[stack]=s[stack].filter(key=>s.life[ctx.a.owner(key)]>0)
 const move=action(ctx,s,'end')
 assert.deepEqual(plan(move).rays.map(r=>r.slot),s.target)
}
const dying={...initial.s,boss:4,burn:1,fire:[4]}
const lethal=action(ctx,dying,'end')
assert(lethal.lethal&&plan(lethal).rays.length===0&&!plan(lethal).fortify)
assert.deepEqual(lethal.after.life,dying.life)
const old=replay(1,'. . . . . d')
assert.equal(old.a.before.ward,7);assert.equal(old.a.after.ward,11)
const blocked={...old.a.before,ward:4,boss:52,before:70}
const stop=action(ctx,blocked,'end')
assert(plan(stop).interrupted);assert.equal(stop.after.ward,4)
const counter=replay(2,'. v1 p')
assert.equal(counter.a.strike.echo,4)
const boosted=replay(15,'g a d . u !0')
assert.equal(boosted.a.strike.reflected,8)
for(const take of [...extras,counter,boosted]){
 for(const t of [take.a.at-.13,take.a.at+.09,take.a.back-.06,take.a.back+.16]){
  live.save();draw(live,take,t,t+1);live.restore()
  assert.equal(live.getImageData(289,180,1,1).data[3],255)
  rasters++
 }
}
console.log('PASS',{clips,frames,silhouettes,rasters,delta,masks:7})
