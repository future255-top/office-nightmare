import {artId,liftAt} from '../../live/space.mjs'
import {guardUI} from '../../../docs/simulations/k25-hand.mjs'
import {W as width,H} from '../../live/display.mjs'
import {visibleState} from '../../live/presentation.mjs'
import {interfaceLayer,registered} from '../a43/scene.mjs'
import {elapsedAt} from '../../live/tempo.mjs'
import {clockwork,displacement} from '../a43/keeper.mjs'
import {roomLight} from '../a43/room.mjs'
import {frame,age} from '../a42/motion.mjs'
import {bases,bodies,regeneration,atFloor,memory,handLight} from '../a42/scene.mjs'
import {fragments,settle,returns} from '../a42/effects.mjs'
import {numeral} from '../a41/impact.mjs'
import {place} from '../../../docs/simulations/a39-actions.mjs'
import {coals} from '../../../docs/simulations/a38-scene.mjs'
import {W,add,rgb} from '../../../docs/simulations/a37-jewels.mjs'
import {gesture,track} from './motion.mjs'
import {pressureDial} from './dial.mjs'
import {guard,strike,pool} from './impact.mjs'

export function stage(art,take){
 const {a,plan,clock}=take
 const route=track(a,plan,clock)
 return response(art,take,gesture,route?[route]:[],(g,k,time,d,guards)=>{
  guards()
  pressureDial(g,k,time,route,d,plan.late)
 })
}
// Register each hit with its own guard and return point. Draw the party,
// HP, backfire and next-hand effects only once for a simultaneous volley.
export function response(art,take,move,routes,cast,foreground){
 const {a,plan,ctx,run,clock}=take
 const {runtime}=take
 const boss=runtime?.boss??clockwork(art.keeper,true)
 const {layers,media}=runtime??registered(art)
 const heroes=runtime?.heroes??bodies(layers,media)
 const markers=plan.rays.map((r,j)=>({r,x:place(a,r.slot),dy:liftAt(a,r.slot),route:routes[j]}))
 const [bx,by]=displacement(a.field)
 const shields=Object.fromEntries(markers.map(({r,route})=>[r.slot,route.hit.shield]))
 const late=plan.late
 const hud=new Map()
 function overlay(s){
  if(!hud.has(s)){
   const layer=interfaceLayer(art,{ctx,run:{...run,s}},null)
   // These badges are outside the gold HP frames copied from A4.3.
   guardUI(layer.getContext('2d'),a.order.map(i=>s.sh[i]))
   hud.set(s,layer)
  }
  return hud.get(s)
 }
 return function paint(g,t,reduced=false){
  const time=reduced?1.6:clock+elapsedAt(a,t)
  const d=t-a.impact,{state:s}=visibleState(run,a,t)
  const p=frame(a,plan,t,time,reduced)
  const elapsed=a.slots.map((_,i)=>age(a,i,t,reduced))
  const active=markers.length>0&&!reduced
  g.save()
  // Cover subpixel seams at both HUD boundaries at fractional scales.
  if(runtime){g.beginPath();g.rect(0,79,width,507);g.clip()}
  else{g.fillStyle='#061327';g.fillRect(0,0,width,H)}
  if(runtime?.floor)runtime.floor(g,1,a,elapsed,time)
  else{g.drawImage(art.room,0,79);roomLight(g,time,!!runtime)}
  g.save();g.beginPath();g.rect(0,79,width,507);g.clip()
  if(!runtime?.floor)bases(g,a,elapsed)
  if(active){
   g.fillStyle=rgb('12,3,17',.286*W(d,-.72,-.422,-.01,.465))
   g.fillRect(0,79,width,507)
   for(const {r,x} of markers)atFloor(g,a,r.slot,()=>pool(g,x,d,late,false))
  }
  const k=boss(g,time,false,reduced?null:move(a,plan,t),a.field)
  if(!reduced&&a.tick){
   // coals() measures from the crest of the old stand-in. Register this
   // shared fire effect at the actor's chest without moving the actor.
   coals(g,{...p,hydra:{...p.hydra,crest:add(k.core,[0,38])}},{...a,burn:[]},t)
   numeral(g,639+bx,260+by,t-a.tick,'−'+a.strike.tick,1)
  }
  if(active){
   cast(g,k,time,d,()=>{
    for(const {r,route} of markers)guard(g,r,route,d)
   })
   returns(g,a,p,plan,t,{core:k.core,shields})
  }
  for(const i of a.order)heroes.draw(g,p,a,i,elapsed[i])
  const life=s.life.map(n=>n>0)
  heroes.items(g,p,a,{life})
  handLight(g,p,a,life,reduced)
  if(active){
   foreground?.(g,d)
   for(const {x,r,route,dy} of markers){
    atFloor(g,a,r.slot,()=>pool(g,x,d,late,true))
    strike(g,r,route,d,late)
    if(r.falls){
     const id=artId(a,r.slot)
     fragments(g,id,route.spell,d)
     atFloor(g,a,r.slot,()=>settle(g,x,id,d))
    }
    if(r.loss){
     const left=plan.spread&&r.lane===0
     const dx=left?-133:[132,r.stop?140:-163,132][r.lane]
     numeral(g,x+dx,dy+(left&&r.stop?415:r.lane===1?389:348),d,'−'+r.loss,1)
    }
    if(r.stop)numeral(g,x+[-128,-156,127][r.lane],dy+(r.lane===1?395:298),d,'Blok '+r.stop)
   }
   if(a.strike.echo||a.strike.reflected){
    const reply=a.hits.find(h=>h.kind==='direct')
    if(reply?.lost)numeral(g,667+bx,212+by,t-a.back,'−'+reply.lost,1)
   }
   if(a.remember)memory(g,p,a,t)
   if(a.before.recover.some(Boolean))regeneration(g,p,a,t)
  }
  g.restore()
  if(!runtime)g.drawImage(overlay(s),0,0,width,H)
  g.restore()
  return {k,p,s,route:routes[0],routes}
 }
}
