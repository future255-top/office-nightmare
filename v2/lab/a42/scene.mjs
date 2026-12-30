import {anchors,artId,feetAt,liftAt,joints,bossShift,worldBoss} from '../../live/space.mjs'
// Offline preview. The HUD, post-rescue spell and battle logic come from
// v15. Only this end-of-turn stage is replaced for review.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {artwork} from '../../live/boot.mjs'
import {cards} from '../../live/combat.mjs'
import {prepared,display,W,H} from '../../live/display.mjs'
import {visibleState} from '../../live/presentation.mjs'
import {dialImage,keeper} from '../../live/effects.mjs'
import {make,Path2D,loadImage} from '../a41/scene.mjs'
import {cast} from '../a2/cast.js'
import {pose as resting,offset} from '../../../docs/simulations/a39-actions.mjs'
import {articulated} from '../a41/jaws.mjs'
import {darken,reflection,breath} from '../a41/breath.mjs'
import {deflect,flashHit,numeral} from '../a41/impact.mjs'
import {shield} from '../a41/ward.mjs'
import {actors,pedestal} from '../../../docs/simulations/a39-actor.mjs'
import {palm,pending,response} from '../../../docs/simulations/a39-spells.mjs'
import {receive} from '../../../docs/simulations/a39-garden.mjs'
import {place,target,scale as herbScale} from '../../../docs/simulations/a39-actions.mjs'
import {afterimage} from '../../../docs/simulations/a37-scene.mjs'
import {coals} from '../../../docs/simulations/a38-scene.mjs'
import {numerals} from '../../../docs/simulations/a33-scene.mjs'
import {S,arc,rgb,add} from '../../../docs/simulations/a37-jewels.mjs'
import {ids,frame,age,sockets} from './motion.mjs'
import {kneeling,crouch,flinch,cut,land} from './descent.mjs'
import {hue,returns,fragments,settle} from './effects.mjs'
export {make}
export async function resources(dir){
 cards()
 const art={packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json')))}
 for(const [k,path] of Object.entries(artwork.canvas))art[k]=await loadImage(resolve(dir,path))
 art.down=await Promise.all(ids.map(id=>loadImage(fileURLToPath(new URL('../../src/art/heroes/'+id+'-fallen.webp',import.meta.url)))))
 return art
}
export function atFloor(g,a,i,draw){
 g.save();g.translate(0,liftAt(a,i));draw();g.restore()
}
export function bases(g,a,elapsed){
 for(const i of a.order)atFloor(g,a,i,()=>base(g,place(a,i),artId(a,i),elapsed[i]))
}
export function handLight(g,p,a,life,red){
 if(life[a.caster]){
  const source=joints(p,a,a.caster).light
  palm(g,{...p,points:{source}},{id:'idle',hit:-1},-1,red)
 }
}
export function memory(g,p,a,t){
 const points=anchors(p,a,a.rememberSlot)
 afterimage(g,{...a,next:a.after},{...p,points},t)
 numeral(g,...add(points.base,[120,-219]),t-a.release,'+1')
}
export function base(g,x,id,t){
 const v=S(t,.065,land+.085)
 if(v<1){
  g.save();g.globalAlpha*=1-v;pedestal(g,x,hue[id]);g.restore()
 }
 if(!v)return
 g.save();g.translate(x,570);g.scale(1,.17)
 const shade=g.createRadialGradient(0,0,9,0,0,143)
 shade.addColorStop(0,'#000414');shade.addColorStop(.687,'#010517d7');shade.addColorStop(1,'#02142100')
 g.globalAlpha*=v;g.fillStyle=shade;g.fillRect(-157,-150,314,300)
 arc(g,0,0,139-22*v,139-22*v,rgb(hue[id],.26),3)
 g.restore()
}
// Both arenas use the identical four joint assemblies on the floor.
const sharedDescent=new WeakMap()
export function bodies(l,art){
 const party=actors(l,art),bend=crouch(make)
 const torso=cast({...l,layer:path=>/^(M745 486|M782 435)/.test(path)?()=>{}:l.layer(path)})
 const neutral=resting({id:'idle',duration:0},0,1.5)
 // Capture the trouser texture without the original hand or pendant.
 neutral.chronos.base=[808,100]
 neutral.chronos.farElbow=[760,88];neutral.chronos.farHand=[783,95]
 neutral.chronos.shoulder=[835,108];neutral.chronos.elbow=[849,155]
 if(!sharedDescent.has(art.down))
  sharedDescent.set(art.down,art.down.map((image,i)=>kneeling(make,Path2D,image,i)))
 const floor=sharedDescent.get(art.down),restingTiles=[]
 const dim=make(284,312),v=dim.getContext('2d')
 function draw(g,p,a,i,d){
  const id=artId(a,i),x=place(a,i)
  g.save();g.translate(0,liftAt(a,i))
  if(d<cut){
   if(d>.1)flinch(p[ids[id]],id,d)
   bend(g,x,id,d,b=>party.draw(b,p,a,i,true),b=>{
    b.save()
    if(id===3){
     b.beginPath()
     for(const [dx,y] of [[-144,294],[150,294],[150,472],[63,482],[22,481],[8,464],[-43,457],[-146,451]])b.lineTo(x+dx,y)
     b.clip();party.draw(b,p,a,i,true)
    }else{
     b.translate(offset(a,i),0)
     if(id===1){
      b.beginPath();b.ellipse(807,441,30,11,0,0,Math.PI*2);b.fillStyle='#281e2a';b.fill()
     }
     ;[torso.guard,torso.man,torso.mage][id](b,p[ids[id]])
    }
    b.restore()
   },b=>party.draw(b,neutral,a,i,true))
  }else if(d>=land){
   // An opaque, cooler silhouette keeps the floor from showing through.
   if(d>=.94&&restingTiles[id]){
    g.drawImage(restingTiles[id],x-142,290);g.restore();return
   }
   v.save();v.clearRect(0,0,dim.width,dim.height)
   v.translate(0,-290);floor[id](v,142,d);v.resetTransform()
   v.globalCompositeOperation='source-atop'
   v.fillStyle=rgb('6,17,50',.39*S(d,land,.939))
   v.fillRect(0,0,dim.width,dim.height)
   v.restore()
   if(d>=.94){
    const c=restingTiles[id]=make(dim.width,dim.height)
    c.getContext('2d').drawImage(dim,0,0)
   }
   g.drawImage(dim,x-142,290)
  }else floor[id](g,x,d)
  g.restore()
 }
 return {draw,items:party.items}
}
export function regeneration(g,p,a,t){
 const dt=t-a.release
 for(const [i,n] of a.before.recover.entries()){
  if(!n||(!a.before.life[i]))continue
  if(!a.gains[i]&&t>=a.impact+.108)continue
  g.save()
  if(!a.gains[i])g.globalAlpha*=1-S(t-a.impact,-.02,.108)
  pending(g,{...a,id:n>1||i!==a.patient?'E':'t',hit:0,release:a.release+2,patient:i},p,t+2,false)
  g.restore()
 }
 if(a.gains.some(Boolean)&&dt>-.195){
  const healed={...a,next:{gains:a.gains},guard:[0,0,0],delta:[0,0,0],hit:-1,after:a.before,
   power:0,strike:null}
  receive(g,healed,p,t)
  for(const [i,n] of a.gains.entries())if(n){
   const b=+(a.patient===i&&n>1&&n===a.before.recover[i])
   const [x,y]=target(a,p,i)
   numeral(g,x-26*b,y,dt,'+'+(n-b),2)
   if(b)numeral(g,x+45,y,dt,'+1',3)
  }
 }
}
// The Keeper is still the existing placeholder. Here it serves only as
// the post-rescue context. Reuse the A3.9 return strike at actual targets.
function rescue(g,p,a,plan,d,t){
 // The original Elixir study stops high above the ally, at the heal icon.
 // For an unblocked strike put the contact at the moving shoulder instead.
 const recipients={...p}
 for(const {slot,lane,stop} of plan.rays)if(!stop){
  const id=artId(a,slot),key=ids[id],unit=id===3?herbScale:1
  const head=add(p[key].head,[[-7,6,9][lane]/unit,102/unit])
  recipients[key]={...p[key],head}
 }
 response(g,{...a,loss:a.strike.forces},recipients,t)
 for(const r of plan.rays)if(r.stop){
  const i=r.lane,head=sockets(p,a,r.slot).head
  const destination=target(a,p,r.slot)
  const q={...p,contact:[destination[0]-[47,15,-42][i],head[1]-14]}
  deflect(g,q,r,d)
 }
}
export function board(art,runtime=null){
 const layers=prepared(art),dragon=articulated(layers),face=dialImage(make)
 const party=runtime?.heroes??bodies(layers,art)
 const hud=!runtime&&make(W,H),buffer=!runtime&&make(32,18).getContext('2d')
 const paint=!runtime&&display(make,Path2D,art,{hud,damage(){},loan(){}})
 let last,previous
 return (g,take,t,time,red=false)=>{
  const {a,plan,run,ctx,lead}=take
  if(lead&&t<0){
   const u=lead.duration+t
   paint(g,{ctx,run:{...run,s:u<0?lead.before:lead.after},key:null,ult:null,
    fx:u<0?null:lead,reduced:red},time,u)
   g.drawImage(hud,0,0);last=null;return
  }
  const local=frame(a,plan,t,time,red),delta=bossShift(a),p=worldBoss(local,delta)
  const d=t-a.impact,{state:s}=visibleState(run,a,t)
  if(!runtime&&s!==last){
   buffer.save();buffer.scale(32/W,18/H)
   paint(buffer,{ctx,run:{...run,s},key:null,ult:null,fx:null,reduced:true},1.6,0)
   buffer.restore();last=s
  }
  if(a!==previous){
   previous=a
   // Cache only the emitter on contact, never a bitmap from a previous frame.
   const point=frame(a,plan,a.impact,time-d)
   take.emit=a.slots.map((_,i)=>sockets(point,a,i).spell)
  }
  const elapsed=a.slots.map((_,i)=>age(a,i,t,red))
  g.save();g.beginPath();g.rect(0,79,W,507);g.clip()
  if(runtime?.floor)runtime.floor(g,0,a,elapsed,time)
  else{g.drawImage(art.office,0,0);bases(g,a,elapsed)}
  if(s.b)keeper(g,p,p.t,face)
  else{g.save();g.translate(...delta);dragon.dragon(g,local.hydra,p.t);g.restore()}
  if(!red&&!a.lethal)darken(g,d,plan.fortify)
  shield(g,p,a,red?{fortify:false}:plan,red?0:t,s)
  if(!red){
   if(a.tick)coals(g,p,{...a,burn:[]},t)
   if(s.b)rescue(g,p,a,plan,d,t)
   else for(const r of plan.rays){
    reflection(g,p,r,d);deflect(g,p,r,d);breath(g,p,r,d)
   }
   returns(g,a,p,plan,t)
  }
  for(const i of a.order)party.draw(g,p,a,i,elapsed[i])
  const life=s.life.map(n=>n>0)
  party.items(g,p,a,{life})
  handLight(g,p,a,life,red)
  if(!red){
   for(const r of plan.rays){
    const i=r.slot,id=artId(a,i),[x,y]=feetAt(a,i)
    if(!s.b)flashHit(g,p,r,d)
    if(r.falls){fragments(g,id,take.emit[i],d);atFloor(g,a,i,()=>settle(g,x,id,d))}
    if(r.loss)numeral(g,x+[125,-103,-117][r.lane],y-239,d,'−'+r.loss,1)
    if(r.stop)numeral(g,x+[6,-5,9][r.lane],y-335,d,'Blok '+r.stop)
   }
   if(a.remember)memory(g,p,a,t)
   if(a.before.recover.some(Boolean))regeneration(g,p,a,t)
   numerals(g,a,t)
  }
  g.restore()
  if(!runtime)g.drawImage(hud,0,0)
 }
}
export async function setup(dir){return board(await resources(dir))}
