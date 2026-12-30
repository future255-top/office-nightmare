import assert from 'node:assert/strict'
import {make,Path2D,loadImage} from '../lab/a41/scene.mjs'
import {segments} from '../lab/a43/keeper.mjs'
import {plateSheet,plate} from './plates.mjs'
import {glowSheet} from './ambient.mjs'
import {sheet} from './fire-plates.mjs'
import {artwork,bossFiles} from './boot.mjs'
import {display} from './display.mjs'
import {context,cards,action,finish,over,lineups} from './combat.mjs'
import {visibleState} from './presentation.mjs'
import {timeline} from './encounter.mjs'
import {hydraSteps,keeperSteps,testHydra,testKeeper,rewardForTest,phaseTrial,finalHit,sampleId} from './replay.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {phase,defeat} from '../lab/a47/transition.mjs'

const root=process.argv[2]+'/combat14/',dest=process.argv[3]
cards()
const art={packed:JSON.parse(readFileSync(root+'rig-142.json'))}
for(const [id,path] of Object.entries({...artwork.canvas,...bossFiles,fire:sheet,glows:glowSheet,tiles:plateSheet}))art[id]=await loadImage(root+path)
// The image filter can tune RGB, but every cutout must retain the
// approved silhouette. Compare in original coordinates after packing.
for(const [id,piece] of Object.entries(segments(art.keeper,true))){
 const {width:w,height:h}=piece
 const baked=make(w,h).getContext('2d')
 plate(art,'boss-'+id,baked)
 const src=piece.getContext('2d').getImageData(0,0,w,h).data
 const dst=baked.getImageData(0,0,w,h).data
 let changed=0
 for(let k=3;k<src.length;k+=4)if(src[k]!==dst[k])changed++
 assert.equal(changed,0,'Keeper silhouette changed in '+id)
}
for(const key of ['arena','elixir','keeper'])delete art[key]
art.down=[art.down0,art.down1,art.down2,art.down3]
const w=1116,h=628
const c=make(w,h),g=c.getContext('2d')
const draw=display(make,Path2D,art)
const count={frames:0,turns:0,phases:0,deaths:0}
const seen=new Set()
function render(ctx,run,fx,t,label,reduced=false){
 const state=JSON.stringify(run)
 g.save();g.scale(w/1672,h/941)
 const age=fx?.tempo.real(t)??t
 const sample=fx&&t>=0?fx.tempo.sample(age):t
 if(fx&&t>=0&&t<=fx.until)assert(Math.abs(t-sample)<.00001)
 draw(g,{ctx,run,fx,ult:null,info:null,key:null,reduced},age+1.6,sample)
 g.restore()
 assert.equal(JSON.stringify(run),state)
 if(dest&&label)writeFileSync(dest+'/'+label+'.jpg',c.toBuffer('image/jpeg',89))
 count.frames++
}
function round(run,steps){
 const ctx=context(run),b=run.s.b
 render(ctx,run,null,0,'idle'+b)
 let j=0
 for(const op of steps){
  const before=JSON.stringify(run)
  const raw=action(ctx,run.s,op)
  assert(raw)
  const fx=timeline(raw),small=timeline(raw,true)
  assert.equal(small.until,.14)
  assert.equal(fx.after,raw.after)
  assert.equal(JSON.stringify(run),before)
  run.s=fx.after
  const tag=sampleId(fx,0)
  seen.add(tag)
  const hit=fx.at
  render(ctx,run,fx,hit-.045,tag+b+'-'+j)
  render(ctx,run,fx,hit+.092)
  if(fx.strike){
   count.turns++
   assert.equal(visibleState(run,fx,fx.duration).state,fx.after)
   if(fx.strike.special==='signature')assert(fx.impact>raw.impact)
   if(fx.before.t===2)render(ctx,run,fx,hit-.57,'mark'+b)
  }
  if(fx.phaseAt!=null){
   assert(!fx.before.late&&fx.after.late&&fx.before.boss<=68&&fx.strike)
   count.phases++
   for(const u of [.01,.56,.81,1.56])render(ctx,run,fx,fx.phaseAt+u,'phase-'+u)
   assert.equal(phase(fx.until-fx.phaseAt).heat,1)
  }
  if(fx.killAt!=null){
   assert.equal(visibleState(run,fx,fx.killAt).hp,0)
   assert(fx.until>fx.duration)
   count.deaths++
   for(const u of [.05,.46,1.17,1.5,2.38,fx.until-fx.killAt-.03])render(ctx,run,fx,fx.killAt+u,'fall'+b+'-'+u)
   if(b)assert.equal(defeat(fx.until-fx.killAt,true).opacity,0)
  }
  j++
 }
 assert(over(run.s)&&!run.s.boss)
 return run
}
const first=round(testHydra(),hydraSteps)
assert.deepEqual(lineups(finish({...first}).reward),[0,1,2,3])
const next=rewardForTest(first)
assert.deepEqual(next,testKeeper())
round(next,keeperSteps)
assert.deepEqual([...seen].sort(),['cast','hydra','overtime','pressure','signature','ult'])
assert.equal(count.phases,1);assert.equal(count.deaths,2)
assert.equal(phaseTrial().s.t,2)
for(const second of [false,true]){
 const run=finalHit(second),ctx=context(run)
 assert.equal(action(ctx,run.s,'a').after.boss,0)
}
for(let team=0;team<4;team++){
 const run=testKeeper(team),ctx=context(run)
 ctx.field={boss:[750,245],party:[[1238,555],[461,572],[859,568]]}
 for(let i=0;i<3;i++){
  const fx=timeline(action(ctx,run.s,'end'))
  run.s=fx.after
  render(ctx,run,fx,fx.at-.17)
  render(ctx,run,fx,fx.at+.02)
  render(ctx,run,fx,fx.at+.59)
  render(ctx,run,null,0,null,true)
 }
}
for(const hp of [69,68,67]){
 const run=testKeeper(),ctx=context(run)
 run.s.boss=hp
 const fx=timeline(action(ctx,run.s,'end'))
 assert.equal(fx.phaseAt!=null,hp<=68)
 const next=timeline(action(ctx,fx.after,'end'))
 assert.equal(next.phaseAt,undefined)
 if(hp<=68)assert.equal(next.before.late,true)
}
for(const b of [0,1]){
 for(const how of ['burn','reflect']){
  const run=b?testKeeper():testHydra(),ctx=context(run)
  run.s.boss=1
  if(how==='burn')Object.assign(run.s,{fire:[4],burn:1})
  else Object.assign(run.s,{reflect:true,sh:[25,25,25]})
  const fx=timeline(action(ctx,run.s,'end'))
  run.s=fx.after
  assert.equal(run.s.boss,0,how+' '+b)
  assert(fx.killAt>=fx.hits.find(h=>!h.hp).at)
  assert.equal(fx.phaseAt,undefined)
  render(ctx,run,fx,fx.killAt-.03)
  render(ctx,run,fx,fx.killAt+1.29)
 }
}
console.log('PASS',count)
