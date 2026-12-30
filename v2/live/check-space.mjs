// Run from v2 with the combat14 directory. Uses the same optional native
// canvas dependency as the existing A4 review checks. No files are emitted.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {action,cards,context} from './combat.mjs'
import {trial,practices} from './practice.mjs'
import {prepared} from './display.mjs'
import {partyStage} from './party.mjs'
import {dialImage} from './effects.mjs'
import {formation,feetAt,plus,minus,worldBoss,bossShift} from './space.mjs'
import {make,board as hydra} from '../lab/a41/scene.mjs'
import {example as breath,pose as attack,destination} from '../lab/a41/motion.mjs'
import {board as reactions} from '../lab/a42/scene.mjs'
import {example as fall} from '../lab/a42/motion.mjs'
import {board as defeat} from '../lab/a42b/scene.mjs'
import {ending} from '../lab/a42b/motion.mjs'
import {assets,stage as ready,entry} from '../lab/a43/scene.mjs'
import {pose,displacement} from '../lab/a43/keeper.mjs'
import {example as pressure,track,fly,gesture as press,launch} from '../lab/a44/motion.mjs'
import {example as overtime,tracks,flight,gesture as pull} from '../lab/a45/motion.mjs'
import {stage as pressureStage} from '../lab/a44/scene.mjs'
import {stage as overtimeStage} from '../lab/a45/scene.mjs'

const media=await assets(process.argv[2])
const stage=partyStage(make,prepared(media),media,dialImage(make))
const surface=make(836,471),g=surface.getContext('2d')
const near=(a,b)=>assert(Math.hypot(...minus(a,b))<1e-6,JSON.stringify({a,b}))
const party=[[1170,526],[410,464],[785,502]]
const field={party,boss:[660,211]}
const digest=()=>createHash('sha256').update(surface.data()).digest('hex')
let frames=0,aliases=0,transfers=0,paths=0
function paint(draw){
 g.reset();g.scale(.5,.5);draw(g)
 assert(g.getImageData(367,170,1,1).data[3]>0)
 frames++
 return digest()
}
function render(ctx,f,t){
 return paint(g=>stage(g,f.before,f,t,t+1.6,false,null,true,ctx))
}
cards()
for(const [hero,keys] of practices.entries())for(const key of [...keys,'ult']){
 const {run,slot}=trial(hero,key),ctx=context(run)
 ctx.field=field
 const f=action(ctx,run.s,slot,1)
 const clone={...f,id:'new-'+aliases,hero:100+hero}
 const snapshot=structuredClone(run)
 for(const t of [f.at*.61,f.at+.07]){
  assert.equal(render(ctx,f,t),render(ctx,clone,t),key)
  aliases++
 }
 // Project the same approved art from a different body without its
 // original owner in that slot. No new clip is available for this pair.
 const other={...f,visual:null,owner:(f.owner+1)%3}
 render(ctx,other,f.at*.68)
 render(ctx,other,f.at+.03)
 transfers++
 assert.deepEqual(run,snapshot)
}
for(const [h,key] of [[0,'d'],[1,'a'],[2,'w'],[3,'x']]){
 const {run,slot}=trial(h,key),ctx=context(run)
 ctx.animations={[key]:{motif:'projectile'}}
 ctx.field={...field,source:[313,184],target:[1400,233]}
 const shot=action(ctx,run.s,slot)
 const pixel=()=>g.getImageData(700,116,1,1).data[0]
 render(ctx,shot,0)
 const idle=pixel()
 render(ctx,shot,shot.at)
 assert(pixel()>idle+40,'free projectile missed the target')
}
function reposition(take,field){
 take.ctx.field=field
 Object.assign(take.a,formation(take.a.slots,field))
 return take
}
const delta=[57,-14],neutral=minus([0,0],displacement({boss:[0,0]}))
function translated(a,boss){
 return {party:a.slots.map((_,i)=>plus(feetAt(a,i),delta)),boss:plus(boss,delta)}
}
const h=breath(3),at=h.a.impact
const raw=attack(h.a,h.plan,at,2.4)
const old=h.plan.rays.map(r=>destination(raw,r).end)
reposition(h,translated(h.a,[901,278]))
const shifted=worldBoss(attack(h.a,h.plan,at,2.4),bossShift(h.a))
for(const [j,r] of h.plan.rays.entries()){
 near(shifted.hydra.heads[r.lane].jaw,plus(raw.hydra.heads[r.lane].jaw,delta))
 near(destination(shifted,r).end,plus(old[j],delta))
 paths++
}
const dragon=hydra(media),hit=reactions(media)
paint(g=>dragon(g,h,at,2.4))
for(const i of [3,4,5,7]){
 const f=reposition(fall(i),field)
 for(const t of [.09,.37,.9])paint(g=>hit(g,f,f.a.impact+t,t+2))
}
const room=entry()
room.ctx.field=field
paint(g=>ready(media,room)(g,1.6))
for(const [take,maker,move,kind] of [[pressure(1),pressureStage,press,'shot'],[overtime(1),overtimeStage,pull,'chain']]){
 const {a,plan,clock}=take,time=clock+a.impact
 const routes=()=>kind==='shot'?[track(a,plan,clock)]:tracks(a,plan,clock)
 const original=routes()
 const field=translated(a,neutral)
 reposition(take,field)
 const moved=routes()
 const draw=maker(media,take)
 for(const d of [launch-.02,launch,-.32,-.1,0,.048]){
  const gesture=move(a,plan,a.impact+d)
  const k=pose(time+d,gesture),placed=pose(time+d,gesture,field)
  for(const key of ['core','palm','watch','elbow','loop'])near(placed[key],plus(k[key],delta))
  for(const [i,r] of moved.entries()){
   const sample=(k,r)=>kind==='shot'?fly(k,time+d,r,d,plan.late):flight(k,r,d)
   const f=sample(placed,r)
   near(f.tip,plus(sample(k,original[i]).tip,delta))
   if(d===0)near(f.tip,r.hit.end)
   if(kind==='chain'&&d<=0)near(f.path(0),placed.watch)
   if(kind==='shot'&&d>=launch)near(f.c,r.path(f.transit))
   paths++
  }
  paint(g=>draw(g,a.impact+d))
 }
}
const death=defeat(media)
for(const [hero,key] of [[0,'d'],[1,'a'],[2,'p'],[2,'ult']]){
 const {run,slot}=trial(hero,key),ctx=context(run)
 ctx.field=field
 run.s.boss=1
 const a=action(ctx,run.s,slot)
 run.s=a.after
 const cut=ending(run,a)
 assert(cut,key)
 for(const t of [0,.16,1.97,2.89])paint(g=>death(g,{ctx,run,a,cut},t))
 assert(!run.reward)
}
console.log('PASS',{frames,aliases,transfers,paths})
