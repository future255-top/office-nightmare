// A3.10. One shared battle renderer for all four parties. Only the visible
// order changes. Each pose and projectile is anchored to its own caster.
import {cast} from '../lab/a2/cast.js'
import {sample} from '../lab/a2/tracks.js'
import {reflections,lights} from '../lab/a2/currents.js'
import {formation} from './cues.mjs'
import {keeper,launch,impact,magic,auxiliary} from './effects.mjs'
import {S,W,add,glint,arc,burst,aura} from '../../docs/simulations/a37-jewels.mjs'
import {numerals} from '../../docs/simulations/a33-scene.mjs'
import {shadow} from '../../docs/simulations/a32-spell.mjs'
import {lighting,guard} from '../../docs/simulations/a33-impact.mjs'
import {darken} from '../../docs/simulations/a34-spell.mjs'
import {shade} from '../../docs/simulations/a35-spell.mjs'
import {barrier,gather} from '../../docs/simulations/a36-spell.mjs'
import {pose as guardPose} from '../../docs/simulations/a37-actions.mjs'
import {decorate as protect,afterimage,rune} from '../../docs/simulations/a37-scene.mjs'
import {returnFire} from '../../docs/simulations/a37-archive.mjs'
import {intercept,buckler} from '../../docs/simulations/a37-combat.mjs'
import {pose as emberPose} from '../../docs/simulations/a38-actions.mjs'
import {decorate as ignite,coals} from '../../docs/simulations/a38-scene.mjs'
import {fuse} from '../../docs/simulations/a38-cards.mjs'
import {pose as herbPose,project,source,place,offset,target} from '../../docs/simulations/a39-actions.mjs'
import {actors,pedestal} from '../../docs/simulations/a39-actor.mjs'
import {palm,transfer,share,serum,renewal,pending} from '../../docs/simulations/a39-spells.mjs'
import {garden,receive} from '../../docs/simulations/a39-garden.mjs'
import {marks} from '../../docs/simulations/a39-numbers.mjs'
const medicine={l:transfer,t:share,x:serum,E:renewal,'!3':garden}
const color=['21,157,255','255,41,58','255,138,27','26,254,128']
const feet=[433,816,1232]
const keys=['aegis','chronos','ember']
function motion(a,t,time){
 if(a?.hero===0)return guardPose(a,t,time)
 if(a?.hero===2)return emberPose(a,t,time)
 if(a?.hero===3)return herbPose(a,t,time)
 if(a?.hero===1)return launch(a,t,time)
 if(a?.remember)return guardPose({...a,next:a.after},t,time)
 return sample(time)
}
// The approved Aegis/Ember artwork uses screen slots for its three end
// points. Project only those points. Keep the actual articulated rig intact.
function projectTargets(a,p){
 if(a.caster<0)return p
 const heads=a.order.map(i=>{
  const id=a.slots[i]
  return id===3?project(p.elixir.head):add(p[keys[id]].head,[offset(a,i),0])
 })
 const e=a.slots.indexOf(2)
 return {...p,aegis:{...p.aegis,head:heads[0]},chronos:{...p.chronos,head:heads[1]},
  ember:{...p.ember,head:heads[2],palmL:add(p.ember.palmL,[e<0?0:offset(a,e),0])}}
}
function visual(a){
 if(a.visual)return a.visual
 const order=v=>v&&a.order.map(i=>v[i])
 const attack=v=>v&&({...v,target:v.target.map(i=>a.pos[i]),forces:order(v.forces)})
 const r={...a,aim:a.pos[a.aim],gain:order(a.gain),extra:order(a.extra),stop:order(a.stop),
  block:order(a.block),intent:attack(a.intent),strike:attack(a.strike)}
 if(a.hero===3)return a.visual={...a,id:a.id==='!3'?'ult':a.id,externalNumbers:true}
 return a.visual=r
}
function number(g,x,y,dt,text,tone=0){
 if(dt<0||dt>.69||!Number.isFinite(dt))return
 g.save();g.globalAlpha*=W(dt,0,.032,.407,.69)
 g.translate(x,y-48*S(dt,0,.589))
 const s=1+.17*W(dt,0,.062,.083,.176)
 g.scale(s,s);g.font='bold '+(text.length>5?33:45)+'px Georgia,serif';g.textAlign='center'
 g.lineJoin='round';g.lineWidth=7
 g.strokeStyle=['#062861','#004827','#630b11','#371308'][tone];g.strokeText(text,0,0)
 g.fillStyle=['#d7ffff','#d5ffb3','#fff1d2','#ffe29a'][tone];g.fillText(text,0,0);g.restore()
}
function counter(g,p,a,t){
 const v=visual(a),q=projectTargets(a,p),dt=t-a.impact
 const scene=a.before.b?{...q,hydra:{...q.hydra,crest:add(q.hydra.crest,[0,-38]),
  heads:q.hydra.heads.map(()=>({jaw:add(q.hydra.crest,[0,-38])}))}}:q
 if(a.tick)coals(g,p,{...a,burn:[]},t)
 if(a.lethal)return
 const redirected=a.before.guard&&a.strike.target.length===1&&!a.strike.fortify
 if(redirected){
  g.save();g.globalAlpha*=W(dt,-.64,-.47,.21,.49)
  intercept(g,q,{...v,rank:1,last:1.72},1.72+dt);g.restore()
 }else if(a.before.reflect&&!a.strike.fortify){
  returnFire(g,scene,v,t)
 }else if(!a.strike.echo&&!a.strike.fortify){
  auxiliary(g,q,{...v,at:.72},dt+.72,v.strike.target)
 }
 if(a.strike.echo){
  const hybrid={...v,hit:-2,impact:1.625,counter:2.11,rank:1,
   before:{...v.before,b:0},strike:a.before.reflect||redirected?{...v.strike,quiet:true}:v.strike}
  fuse(g,scene,hybrid,dt+1.625)
 }
 for(const i of a.strike.target){
  const x=place(a,i)
  if(a.stop[i]){
   if(!a.strike.echo&&!a.before.reflect&&!redirected&&dt>-.2&&dt<.356)
    buckler(g,[x,309],W(dt,-.19,-.046,.044,.351)*49,0,0)
   number(g,x+85,364,dt,'Blok '+a.stop[i])
  }
  if(a.loss[i])number(g,x,282,dt,'−'+a.loss[i],2)
 }
 if(a.remember){
  afterimage(g,{...a,next:a.after,id:a.before.guard?'A':'end'},q,t)
  number(g,558,349,t-a.release,'+1')
 }
 if(a.core)number(g,715,239,t-a.tick+.453,'+1',3)
 if(a.gains.some(Boolean)){
  const healed={...a,next:{gains:a.gains},id:'end',guard:[0,0,0],delta:[0,0,0],hit:-1,after:a.before,
   power:0,strike:null}
  if(t>a.release-.195)receive(g,healed,p,t)
  for(const [i,n] of a.gains.entries())if(n){
   const b=+(a.patient===i&&n>1&&n===a.before.recover[i])
   const [x,y]=target(a,p,i)
   number(g,x-23*b,y,t-a.release,'+'+(n-b),1)
   if(b)number(g,x+42,y,t-a.release,'+1',3)
  }
 }
}
function suspended(g,p,a,s,t,red){
 const end=a?.id==='end'
 const src=end?a.before:s
 if(!src.recover?.some(Boolean))return
 for(const [i,n] of src.recover.entries()){
  if(!n||!s.life[i])continue
  const clock=n>1||i!==src.mended
  if(!end&&a?.id==='E'&&a.aim===i&&t<.84)continue
  const u=end?t+2:p.t%12+2
  const time=end?a.release+2:20
  pending(g,{...(a||p.group),id:clock?'E':'t',hit:0,release:time,patient:i},p,u,red)
 }
}
function channel(g,p,a,t,face,fore){
 const dx=a.shift||0,dy=a.before.b?-38:0
 const q={...p,hydra:{...p.hydra,crest:add(p.hydra.crest,[-dx,dy])}}
 g.save();g.translate(dx,0)
 if(fore)magic(g,q,a,t,face)
 else{
  if(a.id==='r')shadow(g,q,t,a.rank)
  if(a.id==='u')lighting(g,q,a,t)
  if(a.id==='B')darken(g,q,a,t)
  if(a.id==='!1')shade(g,a,q,t)
  impact(g,q,a,t)
 }
 g.restore()
}
export function partyStage(make,l,art,face,isolated=false){
 const original=cast(l),party=actors(l,art),floors=new Map()
 function ground(g,group){
  if(group.caster<0){l.ground(g);return}
  // A single, cached strip per formation. No baked-in legs of a replaced hero.
  const key=group.caster
  if(!floors.has(key)){
   const tile=make(1672,507),v=tile.getContext('2d')
   v.translate(0,-79);v.drawImage(art.office,0,0)
   for(const i of group.order)pedestal(v,place(group,i),color[group.slots[i]])
   floors.set(key,tile)
  }
  g.drawImage(floors.get(key),0,79)
 }
 return (g,s,fx,t,time,reduced,focus,external,ctx)=>{
  const group=ctx.group??=formation(ctx.a.slots)
  const a=reduced?null:fx
  if(reduced)time=1.6
  const p=motion(a,t,time)
  if(group.caster>=0&&!p.elixir)p.elixir=herbPose({id:'idle',duration:0},0,time).elixir
  p.group=group
  const v=a&&visual(a),q=a&&projectTargets(group,p)
  g.save();g.beginPath();g.rect(0,79,1672,507);g.clip()
  if(!isolated){
   ground(g,group)
   if(focus==='boss'){
    const [x,y]=p.hydra.crest
    arc(g,x,y+108,s.b?184:354,39,'#ffd651',7)
    arc(g,x,y+108,s.b?184:354,39,'#fffada',2)
   }
   if(s.b)keeper(g,p,time,face)
   else original.dragon(g,p.hydra,p.t)
   if(!reduced&&group.caster<0)reflections(g,p)
   if(s.ward||a?.ward)guard(g,p,a?.ward?a:{ward:s.ward,hp:s.boss,hits:[],resolved:{hp:s.boss,ward:s.ward}},t,reduced)
  }
  if(a){
   g.save()
   switch(a.hero){
    case 0:
     if(a.id==='v')barrier(g,q,v,t)
     else{
      if(a.id==='A'||a.id==='!0')g.globalAlpha*=1-S(t,a.duration-.412,a.duration)
      protect(g,q,v,t)
     }
     break
    case 1:channel(g,p,a,t,face,false);break
    case 2:ignite(g,q,v,t);break
    case 3:
     if(a.id==='!3'){
      g.fillStyle='rgba(0,12,23,'+.635*W(t,.027,.91,2.095,3.376)+')';g.fillRect(0,79,1672,507)
     }
     medicine[a.id](g,v,p,t);receive(g,v,p,t);break
    default:counter(g,p,a,t)
   }
   g.restore()
  }
  for(const i of group.order){
   if(isolated&&a.owner!==i)continue
   const who=group.slots[i]
   g.save()
   if(!s.life[i])g.globalAlpha=.27
   if(a?.loss?.[i]){
    const x=place(group,i),k=W(t-a.impact,-.02,.087,.133,.369)
    g.translate(x,571);g.rotate((x>848?.047:-.047)*k);g.translate(-x,-571)
   }
   if(group.caster<0){
    if(who!==1)for(const foot of l.feet.slice(who,who+2))foot(g)
    ;[original.guard,original.man,original.mage][who](g,p[keys[who]])
   }else party.draw(g,p,group,i)
   g.restore()
  }
  const lit=s.life.map((hp,i)=>(!isolated||i===a.owner)&&hp>0&&(!a||a.hero!==1||a.owner!==i||t<=.06||t>=a.duration-.18))
  if(group.caster<0)lights(g,p,lit)
  else{
   party.items(g,p,group,{life:lit})
   if(lit[group.caster])palm(g,p,a?.hero===3?v:{id:'idle',hit:-1},a?.hero===3?t:-1,reduced)
   if(!isolated)suspended(g,p,a,s,t,reduced)
  }
  if(a){
   if(a.hero===0){
    if(a.id==='v')gather(g,q,v,t)
    else rune(g,q,v,t)
   }
   if(a.hero===1)channel(g,p,a,t,face,true)
   if(!isolated){
    if(a.hero===2&&a.id==='w'&&!a.intent.fortify)
     number(g,1093,244,t-a.hit,a.intent.force+' → '+a.plan.force,3)
    if(a.hero===3)marks(g,v,p,t,false)
    if(a.hero===0||a.hero===2)for(const [i,n] of a.gain.entries())if(n)
     number(g,place(group,i)+(group.pos[i]===0?-138:146),374,t-a.finish,'+'+n)
    if(!external)numerals(g,a,t)
   }
  }
  g.restore()
 }
}
