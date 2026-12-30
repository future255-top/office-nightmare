// A3.10. One shared battle renderer for all four parties. Only the visible
// order changes. Each pose and projectile is anchored to its own caster.
import {targetPlate} from './target.mjs'
import {cast} from '../lab/a2/cast.js'
import {sample} from '../lab/a2/tracks.js'
import {reflections,lights} from '../lab/a2/currents.js'
import {groupFor,feetAt,liftAt,shiftAt,artId,profile,joints,anchors,bossShift,worldBoss,minus,launchPoint} from './space.mjs'
import {targets} from './presentation.mjs'
import {motif} from './motifs.mjs'
import {keeper,launch,impact,magic,auxiliary,projectile} from './effects.mjs'
import {S,W,add,arc} from '../../docs/simulations/a37-jewels.mjs'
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
import {pose as herbPose,place,target} from '../../docs/simulations/a39-actions.mjs'
import {actors,pedestal} from '../../docs/simulations/a39-actor.mjs'
import {palm,transfer,share,serum,renewal,pending} from '../../docs/simulations/a39-spells.mjs'
import {garden,receive} from '../../docs/simulations/a39-garden.mjs'
import {marks} from '../../docs/simulations/a39-numbers.mjs'
const medicine={transfer,share,serum,renew:renewal,garden}
const color=['21,157,255','255,41,58','255,138,27','26,254,128']
const keys=['aegis','chronos','ember']
const poses={shield:guardPose,time:launch,fire:emberPose,water:herbPose}
// A borrowed effect uses the current actor's own arm movement. Align
// preparation, release and recovery with the effect's clock. Copy only
// the moving body so no other actor or monster can react to this sample.
export function motion(a,t,time){
 if(!a)return sample(time)
 if(a.family==='response'){
  return a.remember&&artId(a,a.rememberSlot)===0?guardPose({...a,next:a.after},t,time):sample(time)
 }
 if(a.field?.source)return sample(time)
 const draw=poses[a.family]
 if(draw&&artId(a,a.owner)===a.rig)return draw({...a,id:a.code},t,time)
 const rig=profile(a,a.owner)
 const gesture=motif({motif:rig.gestures[Number(a.code.startsWith('!'))]})
 const {at,duration,code,family}=gesture
 const u=t<=a.at?t*at/Math.max(.001,a.at):at+(t-a.at)*(duration-at)/Math.max(.001,a.duration-a.at)
 const pose=poses[family]({id:code,motif:gesture.name,at,duration,owner:a.owner,aim:a.aim,
  rank:a.rank,power:0,hit:at,last:99,back:100,hits:[],before:{b:1}},u,time)
 const p=sample(time)
 p[rig.name]=pose[rig.name]
 return p
}
function visual(a){
 if(a.visual)return a.visual
 if(a.family==='time')return a.visual={...a,id:a.code}
 const order=v=>v&&a.order.map(i=>v[i])
 const attack=v=>v&&({...v,target:v.target.map(i=>a.pos[i]),forces:order(v.forces)})
 if(a.family==='water')return a.visual={...a,caster:a.owner,id:a.motif==='garden'?'ult':a.code,externalNumbers:true}
 const before={...a.before,sh:order(a.before.sh),life:order(a.before.life)}
 return a.visual={...a,id:a.code,before,owner:a.owner<0?-1:a.pos[a.owner],aim:a.pos[a.aim],gain:order(a.gain),
  extra:order(a.extra),stop:order(a.stop),block:order(a.block),intent:attack(a.intent),strike:attack(a.strike)}
}
function attached(p,a,owner){
 return {...p,points:anchors(p,a,owner)}
}
function lightPalm(g,p,group,v,t,reduced){
 if(group.caster<0)return
 const q={...p,points:{source:joints(p,group,group.caster).light}}
 const active=v?.family==='water'&&v.owner===group.caster&&!v.field?.source
 palm(g,q,active?v:{id:'idle',hit:-1},active?t:-1,reduced)
}
// For free projectiles sample the pose at release even after a skipped
// frame. A moving hand can no longer pull an airborne particle backwards.
function shoot(g,p,a,t,time){
 const from=launchPoint(a,t,time,a.at*.46,(u,clock)=>{
  if(t===u)return p
  const pose=motion(a,u,clock)
  if(a.caster>=0&&!pose.elixir)pose.elixir=herbPose({duration:0},0,clock).elixir
  return pose
 })
 for(const i of targets(a)){
  const to=a.field?.target??(i<0?p.points.boss:add(joints(p,a,i).head,[0,18]))
  projectile(g,from,to,t,a.at,profile(a,a.owner).ink,a.rank>1)
 }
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
 const v=visual(a),dt=t-a.impact
 const q=attached(p,a,a.before.guard?a.strike.target[0]:a.rememberSlot)
 const scene=a.before.b?{...q,hydra:{...q.hydra,crest:add(q.hydra.crest,[0,-38]),
  heads:q.hydra.heads.map(()=>({jaw:add(q.hydra.crest,[0,-38])}))}}:q
 if(a.tick)coals(g,q,{...a,burn:[]},t)
 if(a.lethal)return
 const redirected=a.before.guard&&a.strike.target.length===1&&!a.strike.fortify
 if(redirected){
  g.save();g.globalAlpha*=W(dt,-.64,-.47,.21,.49)
  intercept(g,q,{...v,rank:1,last:1.72},1.72+dt);g.restore()
 }else if(a.before.reflect&&!a.strike.fortify){
  returnFire(g,scene,v,t)
 }else if(!a.strike.echo&&!a.strike.fortify){
  auxiliary(g,q,{...v,at:.72},dt+.72,targets(a).map(i=>a.pos[i]))
 }
 if(a.strike.echo){
  const hybrid={...v,hit:-2,impact:1.625,counter:2.11,rank:1,
   before:{...v.before,b:0},strike:a.before.reflect||redirected?{...v.strike,quiet:true}:v.strike}
  fuse(g,scene,hybrid,dt+1.625)
 }
 for(const i of a.strike.target){
  const [x,y]=feetAt(a,i)
  if(a.stop[i]){
   if(!a.strike.echo&&!a.before.reflect&&!redirected&&dt>-.2&&dt<.356)
    buckler(g,[x,y-263],W(dt,-.19,-.046,.044,.351)*49,0,0)
   number(g,x+85,y-208,dt,'Blok '+a.stop[i])
  }
  if(a.loss[i])number(g,x,y-290,dt,'−'+a.loss[i],2)
 }
 if(a.remember){
  const memory=attached(p,a,a.rememberSlot)
  afterimage(g,{...a,next:a.after,id:a.before.guard?'A':'end'},memory,t)
  number(g,...add(memory.points.base,[125,-223]),t-a.release,'+1')
 }
 if(a.core)number(g,...add(q.points.boss,[-186,-39]),t-a.tick+.453,'+1',3)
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
 const end=a?.family==='response'
 const src=end?a.before:s
 if(!src.recover?.some(Boolean))return
 for(const [i,n] of src.recover.entries()){
  if(!n||!s.life[i])continue
  const clock=n>1||i!==src.mended
  if(!end&&a?.motif==='renew'&&a.aim===i&&t<.84)continue
  const u=end?t+2:p.t%12+2
  const time=end?a.release+2:20
  pending(g,{...(a||p.group),id:clock?'E':'t',hit:0,release:time,patient:i},p,u,red)
 }
}
function channel(g,p,a,t,face,fore){
 const relocated=a.field?.source||artId(a,a.owner)!==a.rig
 // The two-hand time motif has its own local axis. Translate that axis
 // without translating the target, stage or another actor's body.
 const [dx,dy]=relocated?minus(p.points.source,add(p.chronos.hand,[0,-32])):shiftAt(a,a.owner)
 const q={...p,hydra:{...p.hydra,crest:minus(p.points.boss,[dx,dy])}}
 g.save();g.translate(dx,dy)
 if(fore)magic(g,q,a,t,face)
 else{
  if(a.motif==='loan')shadow(g,q,t,a.rank)
  if(a.motif==='sum')lighting(g,q,a,t)
  if(a.motif==='echo')darken(g,q,a,t)
  if(a.motif==='seal')shade(g,a,q,t)
  impact(g,q,a,t)
 }
 g.restore()
}
export function partyStage(make,l,art,face,isolated=false){
 const original=cast(l),party=actors(l,art),floors=new Map()
 const aimRing=isolated?null:targetPlate(make)
 function ground(g,group){
  if(group.caster<0&&!group.custom){l.ground(g);return}
  // Never cache a bitmap per coordinate or per team. Only the small set
  // of fixed MVP layouts benefit from a precomposed strip.
  if(group.field?.party||group.field?.skins){
   g.drawImage(art.office,0,0)
   for(const i of group.order){
    g.save();g.translate(0,liftAt(group,i))
    pedestal(g,place(group,i),color[artId(group,i)])
    g.restore()
   }
   return
  }
  const key=group.rigs.join(',')
  if(!floors.has(key)){
   const tile=make(1672,507),v=tile.getContext('2d')
   v.translate(0,-79);v.drawImage(art.office,0,0)
   for(const i of group.order)pedestal(v,place(group,i),color[group.slots[i]])
   floors.set(key,tile)
  }
  g.drawImage(floors.get(key),0,79)
 }
 return (g,s,fx,t,time,reduced,focus,external,ctx,scene)=>{
  const group=fx??groupFor(ctx),delta=bossShift(group,s.b)
  const a=reduced?null:fx
  if(reduced)time=1.6
  const p=motion(a,t,time)
  if(group.caster>=0&&!p.elixir)p.elixir=herbPose({id:'idle',duration:0},0,time).elixir
  p.group=group
  let world=worldBoss(p,delta)
  if(scene?.core)world={...world,hydra:{...world.hydra,crest:add(scene.core,[0,38])}}
  const v=a&&visual(a),q=a&&a.family!=='response'?attached(world,a,a.owner):null
  const classic=group.caster<0&&!group.custom
  g.save();g.beginPath();g.rect(0,79,1672,507);g.clip()
  if(!isolated){
   if(scene?.ground)scene.ground(g,group)
   else ground(g,group)
   g.save();if(!scene?.keeper)g.translate(...delta)
   if(!scene?.keeper&&focus==='boss'){
    const [x,y]=p.hydra.crest
    // The actor breathes, the target stays on the floor in local field space.
    if(!s.b)g.drawImage(aimRing,901-412,278+34)
    else{
     arc(g,x,y+108,184,39,'#ffd651',7)
     arc(g,x,y+108,184,39,'#fffada',2)
    }
   }
   if(scene?.keeper)scene.keeper(g,p)
   else if(scene?.dragon)scene.dragon(g,p)
   else if(s.b)keeper(g,p,time,face)
   else original.dragon(g,p.hydra,p.t)
   g.restore()
   if(!reduced&&classic&&!scene&&!delta.some(Boolean))reflections(g,p)
   g.save();g.translate(...delta)
   if(s.ward||a?.ward)guard(g,p,a?.ward?a:{ward:s.ward,hp:s.boss,hits:[],resolved:{hp:s.boss,ward:s.ward}},t,reduced)
   g.restore()
  }
  if(a){
   v.flow=a.tempo?.real(t)??t
   g.save()
   switch(a.family){
    case 'shield':
     if(a.motif==='barrier')barrier(g,q,v,t)
     else{
      if(a.motif==='intercept'||a.motif==='canopy')g.globalAlpha*=1-S(t,a.duration-.412,a.duration)
      protect(g,q,v,t)
     }
     break
    case 'time':channel(g,q,v,t,face,false);break
    case 'fire':
     v.sheet=art.fire
     ignite(g,q,v,t);break
    case 'water':
     if(a.motif==='garden'){
      g.fillStyle='rgba(0,12,23,'+.635*W(t,.027,.91,2.095,3.376)+')';g.fillRect(0,79,1672,507)
     }
     medicine[a.motif](g,v,q,t);receive(g,v,q,t);break
    case 'response':counter(g,world,a,t);break
    default:shoot(g,q,a,t,time)
   }
   g.restore()
  }
  const customActors=scene?.actors&&group.caster<0
  if(customActors)scene.actors(g,p)
  else for(const i of group.order){
   if(isolated&&a.owner!==i)continue
   if(!s.life[i]&&scene?.fallen){scene.fallen(g,p,group,i);continue}
   const who=artId(group,i)
   g.save()
   if(!s.life[i])g.globalAlpha=.27
   if(a?.loss?.[i]){
    const [x,y]=feetAt(group,i),k=W(t-a.impact,-.02,.087,.133,.369)
    g.translate(x,y-1);g.rotate((x>848?.047:-.047)*k);g.translate(-x,1-y)
   }
   if(classic){
    if(who!==1)for(const foot of l.feet.slice(who,who+2))foot(g)
    ;[original.guard,original.man,original.mage][who](g,p[keys[who]])
   }else party.draw(g,p,group,i)
   g.restore()
  }
  const lit=s.life.map((hp,i)=>(!isolated||i===a.owner)&&hp>0&&(!a||a.family!=='time'||a.owner!==i||t<=.06||t>=a.duration-.18))
  if(classic){
   if(scene?.lights)scene.lights(g,p,lit)
   else lights(g,p,lit)
  }
  else{
   g.save();g.globalAlpha*=scene?.illumination??1
   party.items(g,p,group,{life:lit})
   if(lit[group.caster])lightPalm(g,p,group,v,t,reduced)
   g.restore()
   if(!isolated)suspended(g,p,a,s,t,reduced)
  }
  if(a){
   if(a.family==='shield'){
    if(a.motif==='barrier')gather(g,q,v,t)
    else rune(g,q,v,t)
   }
   if(a.family==='time'){
    channel(g,q,v,t,face,true)
    if(v.paths)a.paths=v.paths
   }
   if(!isolated){
    if(a.family==='fire'&&a.motif==='flare'&&!a.intent.fortify)
     number(g,...add(q.points.boss,[192,-34]),t-a.hit,a.intent.force+' → '+a.plan.force,3)
    if(a.family==='water')marks(g,v,q,t,false)
    if(a.family==='shield'||a.family==='fire')for(const [i,n] of a.gain.entries())if(n)
     number(g,place(group,i)+(group.pos[i]===0?-138:146),374+liftAt(group,i),t-a.finish,'+'+n)
    if(!external)numerals(g,a,t)
   }
  }
  g.restore()
 }
}
