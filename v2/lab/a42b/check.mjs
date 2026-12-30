import assert from 'node:assert/strict'
import {action,finish,context,dealt,cards} from '../../live/combat.mjs'
import {prepared,display,W,H} from '../../live/display.mjs'
import {visibleState} from '../../live/presentation.mjs'
import {sample} from '../a2/tracks.js'
import {make,Path2D} from '../a41/scene.mjs'
import {resources} from '../a42/scene.mjs'
import {replay} from '../a41/motion.mjs'
import {ending,example,lethal,collapse,land,wingLand,rest,duration,frames,timeAt} from './motion.mjs'
import {board} from './scene.mjs'
import {champions} from './cheer.mjs'
import {inspector} from './verify.mjs'
import {launch} from '../../live/effects.mjs'

cards()
const take=example()
const never=dealt(1),notDead=action(context(never),never.s,'a')
assert.equal(lethal(notDead),null)
assert.equal(lethal(null),null)
assert.equal(lethal({...take.a,before:{...take.a.before,b:1}}),null)
assert.equal(lethal({...take.a,before:{...take.a.before,boss:0}}),null)
assert.equal(ending({...take.run,s:take.a.before},take.a),null)
assert.equal(take.a.before.turn,6)
assert.equal(take.a.after.e,2)
assert.deepEqual(take.a.after.hand,['d','h','w','v'])
assert.deepEqual(take.a.after.life,[14,21,17])
const examples=[
 [take,'direct',.525,7],
 [replay(1,'p w r a h . u v . g !1 . v u d . w a p r h'),'fire',.49,3],
 [replay(22,'p d h . h !2 . v a d r p . g r w . d r p v a'),'echo',1.695,2],
 [replay(660,'g p w . u r g a . u w . h g . v d u . w h d . v u p . w !0 a'),'reflect',1.286,3]
]
for(const [{a,run,ctx},way,when,lost] of examples){
 const snap=structuredClone(run)
 const clip=ending(run,a),red=ending(run,a,true)
 assert(Math.abs(clip.at-when)<1e-8)
 assert.equal(a.hits.filter(h=>h.hp===0).length,1)
 assert.equal(a.hits.at(-1).lost,lost)
 assert(visibleState(run,a,clip.at-.0001).hp>0)
 assert.equal(visibleState(run,a,clip.at).hp,0)
 if(way==='fire'){
  assert(a.lethal);assert.deepEqual(a.strike.target,[])
  assert.deepEqual(a.before.life,a.after.life);assert.equal(a.strike.force,0)
 }
 if(way==='echo'){
  assert.equal(a.strike.echo,4)
  assert.equal(a.hits[0].hp,2)
  assert.equal(clip.frame(a.hits[0].at),'combat')
 }
 if(way==='reflect')assert.equal(a.strike.reflected,7)
 assert.equal(action(ctx,a.after,'end'),null)
 assert.equal(action(ctx,a.after,'a'),null)
 assert.equal(clip.frame(clip.at-.01),'combat')
 assert.equal(clip.frame(clip.at),'fall')
 assert.equal(clip.frame(clip.due-.0001),'fall')
 const prize=clip.frame(clip.due)
 assert.strictEqual(clip.frame(clip.due+6),prize)
 assert.deepEqual(prize.reward.before,a.after.life)
 assert.equal(prize.reward.prize,null)
 assert.strictEqual(finish(prize).reward,prize.reward)
 assert.equal(ending(prize,a),null)
 assert.deepEqual(red.frame(red.at),prize)
 assert.deepEqual(ending(run,a).frame(100),prize)
 assert.deepEqual(run,snap)
 console.log('OK',way,'seed',run.seed,'impact',when,'s')
}
assert(land[0]<land[2]&&land[2]<land[1]&&land[1]<wingLand[0]&&wingLand[1]<duration)
const art=await resources(process.argv[2]),draw=board(art),canvas=make(W,H),g=canvas.getContext('2d')
const win=make(W,H),finishTake=finish(structuredClone(take.run))
display(make,Path2D,art)(win.getContext('2d'),{run:finishTake,ctx:take.ctx,key:null,ult:null,fx:null},1.6,0)
const saved=structuredClone(take.run)
// Exercise the actual renderer for every terminal cause, including the
// turn-end paths that have no attacking hero.
for(const [{a,run,ctx}] of examples){
 const snap=structuredClone(run)
 const replay={a,run,ctx,cut:ending(run,a)}
 for(const t of [0,.117,.431,1.416]){
  g.reset();draw(g,replay,t)
  assert.equal(g.getImageData(836,277,1,1).data[3],255)
 }
 assert.deepEqual(run,snap)
}
const group=champions(prepared(art),art,Path2D),inspect=inspector(art)
const pose=make(1080,330).getContext('2d')
let last,peak=0,painted=0,arms=0,watch=Infinity
const dist=([x,y],[u,v])=>Math.hypot(x-u,y-v)
for(let n=0;n<frames;n++){
 const t=timeAt(n)
 if(t>=0&&t<duration){
  const age=t+take.cut.at
  const rig=age<take.a.duration?launch(take.a,age,t+2.4):sample(t+2.4),c=collapse(rig.hydra,t)
  inspect.check(c,t)
  for(const [i,h] of c.heads.entries()){
   assert(h.eye[1]>99&&h.eye[1]<=rest[i][1]+1e-6)
   if(last)peak=Math.max(peak,dist(last.heads[i].eye,h.eye))
   if(t>land[i]+.25)assert(dist(h.eye,rest[i])<.001)
   if(t>land[i])assert.equal(h.open,0)
  }
  for(const w of c.wings)if(t>wingLand[w.i])assert.equal(w.switch,1)
  last=c
  if(t>2.42&&t<3.36){
   pose.reset();pose.translate(-300,-266);group(pose,rig,t,take.a,take.a.after.life)
   // The pendant must survive the transition, even when both fists close.
   const pixels=pose.getImageData(500,163,60,55).data
   let count=0
   for(let j=0;j<pixels.length;j+=4)if(pixels[j]>125&&pixels[j]>pixels[j+1]*2.05&&pixels[j]>pixels[j+2]*1.7)count++
   watch=Math.min(watch,count)
   assert(count>110,'watch at '+t)
   for(const [p,q] of [[rig.aegis.elbowR,rig.aegis.palmR],[rig.chronos.elbow,rig.chronos.hand],
    [rig.ember.elbowL,rig.ember.palmL],[rig.ember.elbowR,rig.ember.palmR]]){
    assert(dist(p,q)>30&&dist(p,q)<44)
    const f=pose.getImageData(Math.round(q[0])-306,Math.round(q[1])-272,12,12).data
    let ink=0
    for(let j=3;j<f.length;j+=4)if(f[j]>95)ink++
    assert(ink>27,'missing hand at '+t)
    arms++
   }
  }
 }
 if(n%7===0||n===frames-1){
  g.reset();draw(g,take,t);painted++
  if(t>=duration)assert(Buffer.from(canvas.data()).equals(Buffer.from(win.data())))
 }
}
for(const [i,t] of land.entries()){
 const h=collapse(sample(2.4+t).hydra,t).heads[i]
 assert.equal(h.lay,1);assert(dist(h.eye,rest[i])<1e-6)
}
assert(peak<10.5,'head travel '+peak)
for(const [t,reduced] of [[0,true],[duration,false],[99,false]]){
 g.reset();draw(g,take,t,reduced);painted++
 assert(Buffer.from(canvas.data()).equals(Buffer.from(win.data())))
}
assert.deepEqual(take.run,saved)
assert.equal(inspect.measurements.poses,duration*60)
console.log({frames,painted,arms,watch,peak,...inspect.measurements,finalMatches:true})
