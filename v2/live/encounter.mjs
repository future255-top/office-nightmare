// The same timeline drives the game, reduced motion and the phone replay.
// Damage is paid once by action(). Only the presentation can outlast the cast.
import {choreography,elapsedAt} from './tempo.mjs'
import {groupFor,bossShift} from './space.mjs'
import {partyStage} from './party.mjs'
import {plan as breath} from '../lab/a41/motion.mjs'
import {board,bases,bodies} from '../lab/a42/scene.mjs'
import {collapse,duration as fallTime} from '../lab/a42b/motion.mjs'
import {creature,fade} from '../lab/a42b/creature.mjs'
import {embers} from '../lab/a42b/energy.mjs'
import {champions,rings} from '../lab/a42b/cheer.mjs'
import {lights} from '../lab/a2/currents.js'
import {registered} from '../lab/a43/scene.mjs'
import {pose,clockwork} from '../lab/a43/keeper.mjs'
import {floorPainter} from './floor.mjs'
import {pressure} from '../lab/a44/motion.mjs'
import {overtime} from '../lab/a45/motion.mjs'
import {signature,windup} from '../lab/a46/motion.mjs'
import {stage as pressureScene} from '../lab/a44/scene.mjs'
import {stage as overtimeScene} from '../lab/a45/scene.mjs'
import {stage as signatureScene} from '../lab/a46/scene.mjs'
import {phase,defeat,shock,lastTick,transformTime,defeatTime} from '../lab/a47/transition.mjs'
import {S,W} from '../../docs/simulations/a37-jewels.mjs'

const moves=[[pressure,pressureScene],[overtime,overtimeScene],[signature,signatureScene]]
export function timeline(raw,reduced=false){
 if(!raw)return null
 if(reduced){
  const a={...raw,duration:.14,until:.14}
  a.tempo=choreography(a,true)
  return a
 }
 const a=raw.strike?.special==='signature'?windup(raw):{...raw}
 const {before,after}=a
 a.until=a.duration
 if(before.boss>0&&after.boss===0){
  // Let the return path or fire reach the body before releasing the rig.
  const at=a.hits.find(h=>h.hp===0&&h.lost>0)?.at??a.at
  a.killAt=at+(a.strike ? (a.strike.reflected||a.strike.echo ? .37 : .27) : 0)
  a.until=Math.max(a.until,a.killAt+(before.b?defeatTime:fallTime))
 }else if(a.strike&&before.b&&!before.late&&after.late&&after.life.some(Boolean)){
  a.phaseAt=a.duration
  a.until+=transformTime
 }
 a.tempo=choreography(a)
 return a
}
function renderReply(art,runtime,fx,clock,ctx){
 const a=fx.before.late?{...fx,field:{...fx.field,hot:true}}:fx
 const take={a,run:{s:a.after},ctx,runtime,clock}
 if(!a.before.b){
  take.plan=breath(a)
  return (g,t)=>runtime.volley(g,take,t,clock+elapsedAt(a,t))
 }
 const [plan,paint]=moves[a.before.t]
 take.plan=plan(a)
 return paint(art,take)
}
// One set of reusable masks, articulated bodies and small ornament plates.
// Creating another card or changing the party does not allocate another set.
export function encounter(make,Path,art,l,face,terrain,band){
 const hall=registered(art),cache=new Map()
 const floor=floorPainter(terrain,art,bases,band)
 const body=bodies(hall.layers,hall.media)
 const runtime={...hall,boss:clockwork(art.keeper,true,true,art),heroes:body,floor,
  volley:board(art,{heroes:body,floor}),
  pieces(id,red,create){
   const key=id+Number(red)
   if(!cache.has(key))cache.set(key,create(make,red))
   return cache.get(key)
  }}
 const fight=partyStage(make,hall.layers,hall.media,face)
 const down=creature(l,art.victory,Path),salute=champions(hall.layers,art,Path)
 let previous,reply
 return function show(g,s,fx,t,time,reduced,focus,external,ctx){
  if(reduced)time=1.6
  const a=reduced?null:fx,b=s.b
  const falling=t>=a?.killAt,turning=t>=a?.phaseAt
  if(a?.strike&&!falling&&!turning){
   if(previous!==a){
    reply=renderReply(art,runtime,a,time-elapsedAt(a,t),ctx)
    previous=a
   }
   reply(g,t)
   return
  }
  const action=a&&!a.strike&&t<a.duration?a:null
  const group=a??groupFor(ctx),field=group.field
  const elapsed=s.life.map(hp=>hp?-Infinity:Infinity)
  const scene={
   ground:(g,slots)=>floor(g,b,slots,elapsed,time),
   fallen:(g,p,slots,i)=>body.draw(g,p,slots,i,Infinity)
  }
  const age=t-a?.killAt
  if(b){
   const heat=!!(a?.before.late??s.late)
   const hit=action?.hits.findLast(h=>h.at<=t&&h.lost>0)
   const recoil=hit?W(t-hit.at,0,.071,.091,.35):0
   const move=turning?phase(t-a.phaseAt):falling?defeat(age,heat):
    {heat:+heat,lean:-.067*recoil,pitch:-.085*recoil,y:-8*recoil,open:-.122*recoil}
   scene.core=pose(time,move,field).core
   scene.keeper=g=>{
    if(!s.boss&&!a)return
    const k=runtime.boss(g,time,focus==='boss',move,field)
    if(turning)shock(g,k,t-a.phaseAt)
    if(falling)lastTick(g,k,age)
   }
  }else if(!s.boss&&!a){
   // A draw stays on the board after the fall, just like a defeat.
   // Don't let the idle Hydra reappear behind the result panel.
   scene.dragon=()=>{}
  }else if(falling){
   const lit=1-S(age,2.38,2.76)
   scene.illumination=lit
   scene.dragon=(g,p)=>down(g,collapse(p.hydra,age),age)
   if(s.life.every(Boolean)&&!group.custom&&group.caster<0)
    scene.actors=(g,p)=>{rings(g,age,group,s.life);salute(g,p,age,group,s.life)}
   scene.lights=(g,p,active)=>fade(g,lit,h=>lights(h,p,active))
  }
  fight(g,s,action,t,time,reduced,focus,external,ctx,scene)
  if(falling&&!b){
   g.save();g.beginPath();g.rect(0,79,1672,507);g.clip()
   g.translate(...bossShift(group,false));embers(g,age);g.restore()
  }
 }
}
