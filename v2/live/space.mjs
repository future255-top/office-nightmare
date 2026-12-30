// Coordinates are in the 1672 × 941 battle viewport. A party entry is
// indexed by the combat slot, even if its screen order changes mid-battle.
import {visualFormation} from '../src/game/visual-formation.js'
// marker offsets are measured on the still pose used by bake.mjs at t=1.6.
const profiles=[
 {name:'aegis',gestures:['barrier','canopy'],x:433,hand:'palmR',light:[0,-26.5],ink:'#38e6ff',marker:[67.39,-171.89]},
 {name:'chronos',gestures:['pillars','seal'],x:816,hand:'hand',light:[0,-32],ink:'#ff563b',marker:[81.09,-173.11]},
 {name:'ember',gestures:['flare','eruption'],x:1232,hand:'palmL',light:[-11,-16],ink:'#ffad25',marker:[-92.29,-140.39]},
 {name:'elixir',gestures:['transfer','garden'],x:1232,hand:'palm',light:[-6,-21.5],ink:'#49ffad',marker:[-83.51,-171.86],project:true}
]
export const home=[433,816,1232]
export const zero=[0,0]
export const plus=([x,y],[u,v])=>[x+u,y+v]
export const minus=([x,y],[u,v])=>[x-u,y-v]
export const artId=(a,i)=>a.rigs?.[i]??a.slots[i]
export const profile=(a,i)=>profiles[artId(a,i)]
export const project=([x,y])=>[1232+(x-239)*.414,574+(y-604)*.414]
export function formation(slots,field){
 const rigs=slots.map(id=>field?.skins?.[id]??id)
 const order=visualFormation(rigs.map((rig,i)=>({id:profiles[rig]?.name,i}))).map(h=>h.i)
 // Slots identify actors. With explicit positions, only the presentation
 // order (including the HUD and direction of a side attack) follows X.
 const defaultPos=slots.map((_,i)=>order.indexOf(i))
 const feet=slots.map((_,i)=>field?.party?.[i]??[home[defaultPos[i]],572])
 if(field?.party)order.sort((a,b)=>feet[a][0]-feet[b][0])
 const pos=slots.map((_,i)=>order.indexOf(i))
 const left=feet[order[0]],right=feet[order.at(-1)]
 const centre=field?.party?[(left[0]+right[0]-home[0]-home[2])*.5,
  Math.max(...feet.map(v=>v[1]))-572]:zero
 return {slots,rigs,order,pos,defaultPos,field,centre,caster:rigs.findIndex(r=>profiles[r]?.project),
  custom:!!field?.party||!!field?.skins||order.some((i,j)=>i!==j)}
}
export function groupFor(ctx){
 const {a,field}=ctx
 if(ctx.group?.slots!==a.slots||ctx.group.field!==field)ctx.group=formation(a.slots,field)
 return ctx.group
}
export const feetAt=(a,i)=>a.field?.party?.[i]??[home[a.defaultPos?.[i]??a.pos[i]],572]
export const teamPoint=(a,point)=>a.field?.hub??plus(point,a.centre??zero)
export const liftAt=(a,i)=>feetAt(a,i)[1]-572
export const shiftAt=(a,i)=>minus(feetAt(a,i),[profile(a,i).x,572])
export function bossShift(a,keeper=a.before?.b){
 return a.field?.boss?minus(a.field.boss,keeper?[901,240]:[901,278]):zero
}
export function joints(p,a,i){
 const rig=profile(a,i),m=p[rig.name],delta=shiftAt(a,i)
 const point=v=>plus(rig.project?project(v):v,delta)
 const hand=point(m[rig.hand]),head=point(m.head)
 const light=plus(hand,rig.light)
 if(rig.hand==='palmR')light[1]-=.8*Math.sin(p.t*Math.PI*2/3+.5)
 if(rig.project)light[1]+=1.5*Math.sin(3.14*p.t)
 return {feet:feetAt(a,i),head,hand,light}
}
// Keep drawing transforms local to their own layer. Other actors and HUD
// never inherit a boss translation or the pose of an absent teammate.
export function worldBoss(p,delta){
 if(!delta[0]&&!delta[1])return p
 const h=p.hydra
 return {...p,hydra:{...h,crest:plus(h.crest,delta),
  heads:h.heads.map(head=>({...head,jaw:plus(head.jaw,delta),eye:plus(head.eye,delta),dst:plus(head.dst,delta)}))}}
}
export function anchors(p,a,owner=a.owner){
 const list=a.order.map(i=>joints(p,a,i)),who=list[a.pos[owner]]
 const core=plus(p.hydra.crest,a.before?.b?[0,-38]:zero)
 const boss=a.owner<0?core:(a.field?.target??core)
 return {heads:list.map(v=>v.head),feet:list.map(v=>v.feet),boss,
  source:a.field?.source??who?.light,base:who?.feet,owner:a.pos[owner]}
}
// Pose time and animation time may have different origins. Evaluate the
// actual release pose, even if the first sample arrives after release.
export function launchPoint(a,t,time,release,poseAt,attached=false){
 if(a.field?.source)return a.field.source
 const u=attached?t:Math.min(t,release)
 const body=poseAt(u,time+(a.tempo?a.tempo.real(u)-a.tempo.real(t):u-t))
 return joints(body,a,a.owner).light
}
// The count, damage, interception and deaths all come from the resolved
// strike. An earlier intent can differ from the actual recipients.
export function victims(a){
 if(a.lethal||a.strike.fortify)return []
 const rays=[]
 for(const slot of new Set(a.strike.target)){
  if(!a.before.life[slot]||!a.strike.forces[slot])continue
  const stop=a.stop[slot],loss=a.loss[slot]
  rays.push({slot,lane:a.pos[slot],stop,loss,full:stop>0&&!loss,
   broken:stop>0&&loss>0,falls:!a.after.life[slot]})
 }
 return rays
}
