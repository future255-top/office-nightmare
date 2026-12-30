import {artId,joints as anchors,victims} from '../../live/space.mjs'
import {pose as medicine} from '../../../docs/simulations/a39-actions.mjs'
// A4.1. All times are seconds from the v15 end-turn action. A clip has
// no local damage calculator. Even the burn preceding the breath is a cue.
import {action,cards,dealt,context} from '../../live/combat.mjs'
import {sample} from '../a2/tracks.js'
import {pt} from '../a01/cuts.js'
import {spin} from '../a01/pose.js'
import {S,W,add,inter} from '../../../docs/simulations/a37-jewels.mjs'
import {pose as onMemory} from '../../../docs/simulations/a37-actions.mjs'

export const takes=[
 ['vzorec',1,'','Chyba vzorca','Aegis  ·  priamy zásah'],
 ['prienik',3,'. . . . . . v1','Chyba vzorca','Chronos  ·  prelomenie štítu'],
 ['blok',3,'. . . . v2 . . v2 g','Chyba vzorca','Ember  ·  úplný blok'],
 ['vydych',1,'. v1 g','Trojitý výdych','Tri ciele  ·  jediný okamih zásahu'],
 ['ochrana',16,'. . h a d','Ochrana dát','Horenie zvýši poškodenie na 17 z 18'],
 ['prerusenie',2,'. . a u','Ochrana dát','18 z 18  ·  štít sa rozpadne']
]
export function replay(seed,steps){
 cards()
 const run=dealt(seed),ctx=context(run)
 for(const op of steps.split(' ').filter(Boolean)){
  const id=op==='.'?'end':op.startsWith('!')?op:op[0]
  const f=action(ctx,run.s,id,id==='v'?Number(op[1]||0):0)
  if(!f)throw Error('Illegal play '+op+' in '+steps)
  run.s=f.after
 }
 const a=action(ctx,run.s,'end')
 if(!a)throw Error('No Hydra move left')
 return {run:{...run,s:a.after},ctx,a,plan:plan(a)}
}
export function example(index){
 const [id,seed,steps,title,note]=takes[index]
 return {...replay(seed,steps),id,index,title,note}
}
export function plan(a){
 if(!a.strike||a.before.b)throw Error('Expected the end of a Hydra turn')
 const {strike,before}=a
 // Use the state immediately after resolve, before the next deal clears interrupted.
 const settled=a.events.findLast(([at])=>at<=a.back)?.[1]
 const fortify=!a.lethal&&strike.fortify
 const interrupted=fortify&&settled.interrupted===true
 const rays=victims(a).map(r=>({...r,spread:before.t===1,falls:!settled.life[r.slot]}))
 return {rays,fortify,interrupted,settled,progress:before.before-before.boss+strike.tick}
}
export const body=['aegis','chronos','ember']
// Local mouth sockets measured on the R2.1 layers. The left muzzle is
// closed at rest. The moving tip and the emitter use the same jaw hinge.
export const joints=[[726,177],[899,139],[1032,189]]
export const lips=[[704,191],[925,165],[1060,211]]
export const fangs=[[703,186],[929,137],[1065,196]]
export const gape=[-.686,.205,.425]
export function socket(i,open){
 return inter(fangs[i],spin(lips[i],joints[i],open*gape[i]),.51)
}
export function world(h,q){
 return spin(add(q,[h.dst[0]-h.src[0],h.dst[1]-h.src[1]]),h.dst,h.angle)
}
export function destination(p,r){
 const i=r.lane
 const [x,y]=p.contact??anchors(p,p.group,r.slot).head
 const shield=[x+[47,15,-42][i],y-71]
 const shoulder=[x+[16,9,-14][i],y+19]
 return {shield,shoulder,end:p.group.field?.target??(r.stop?shield:shoulder)}
}
export function pose(a,plan,t,time){
 const p=a.remember&&artId(a,a.rememberSlot)===0?onMemory({...a,next:a.after},t,time):sample(time)
 p.group=a
 if(a.caster>=0)p.elixir=medicine({id:'idle',duration:0},0,time).elixir
 const d=t-a.impact,H=p.hydra
 if(a.lethal||t<0||t>=a.duration)return p
 const k=plan.fortify
 const inlet=W(d,-.72,-.44,-.425,-.217), thrust=W(d,-.445,-.165,.062,.395)
 const shock=W(d,.04,.143,.15,.517), brace=W(d,-.69,-.269,-.037,.42)
 const recoil=k&&plan.interrupted?W(d,0,.082,.107,.441):0
 const bend=k?brace*.73-recoil*.54:inlet-thrust*.25
 const shift=[0,-3.3*bend+3.1*thrust-3.1*recoil]
 H.chest=add(H.chest,shift);H.crest=add(pt.crest,H.chest)
 H.wings=H.wings.map((w,i)=>w+(i?1:-1)*(-.044*bend+.036*thrust-.059*shock-.046*recoil))
 H.tail+=.039*inlet-.079*thrust+.033*shock
 for(const [i,h] of H.heads.entries()){
  const ray=plan.rays.find(r=>r.lane===i),side=i-1
  const active=!!ray
  const weight=active?1:.205
  const f=active&&ray.spread?.85:1
  const delay=active?i*.017:0
  const pull=W(d-delay,-.72,-.465,-.414,-.205)
  const lunge=W(d-delay,-.43,-.221,.043,.384)
  const open=W(d-delay,-.563,-.302,.04,.273)
  const draw=k?brace:pull*weight
  const drive=k?0:lunge*weight
  // The centre muzzle already faces down. Swing it toward Chronos as the
  // neck extends. Side heads coil into their respective shoulders first.
  const rotation=k?[.086,.072,-.072][i]*(brace-1.6*recoil):
   f*([.098,.009,-.115][i]*draw+[-.152,-.227,.197][i]*drive+[.043,.05,-.055][i]*shock*weight)
  const move=[side*(-4.5*draw+7.6*drive+4*recoil)-(i===1?4*drive:0),
   i===1?2*drive-1.1*draw:shift[1]-1*draw+3.5*drive-3*recoil]
  h.dst=add(h.dst,move);h.angle+=rotation
  h.open=active?open:k?.37*brace:0
  h.eye=spin(add(h.eye,move),h.dst,rotation)
  h.blink*=1-Math.max(h.open,k?brace:0)
  if(k&&plan.interrupted)h.blink=Math.max(h.blink,W(d,.018,.068,.084,.173))
  h.jaw=world(h,socket(i,h.open))
 }
 // Feet stay at their native pivots. Shoulders, elbows, props, hair and
 // scarf pivot together at the belt. The second motion trails the impulse.
 for(const r of plan.rays){
  const i=artId(a,r.slot),m=p[body[i]],at=r.broken?.064:0
  // Projected sprites use the same local reaction as other boss attacks.
  if(!m)continue
  const push=W(d,at,at+.077,at+.103,at+.301),settle=W(d,at+.157,at+.32,at+.334,at+.574)
  const brace=W(d,-.272,-.09,-.015,.145)*(r.stop?1:.22)
  const k=(r.full?.31:r.broken?.8:1)*(push-.23*settle)-.3*brace
  const pivot=i===1?m.belt:m.waist
  const tilt=[-.138,.072,.135][r.lane]*k
  const shift=[0,(i===1?5:3.3)*k]
  const carry=q=>add(spin(q,pivot,tilt),shift)
  const keys=i===1?['base','head','shoulder','elbow','hand','other','farElbow','farHand']:
    ['waist','head','hair','left','elbowL','palmL','right','elbowR','palmR']
  for(const name of keys)if(m[name])m[name]=carry(m[name])
  for(const key of (i===1?['lean','tilt','upper','lower','rear']:['lean','tilt','lu','ll','ru','rl']))m[key]+=tilt
  const lag=W(d,at+.035,at+.14,at+.165,at+.395)
  m.tilt+=(i===0?-.068:.07)*lag
  if(i===0)m.tail+=.23*lag
  if(i===1)m.swing+=.32*lag
  if(i===2){
   let end
   for(const [j,l] of m.scarf.entries()){
    l.dst=end||carry(l.dst)
    l.angle+=tilt+(.1+j*.054)*W(d,at+.036*j,at+.116+.039*j,at+.16+.036*j,at+.4+.045*j)
    if(j<2)end=spin(add(l.dst,[m.scarf[j+1].src[0]-l.src[0],m.scarf[j+1].src[1]-l.src[1]]),l.dst,l.angle)
   }
  }
 }
 return p
}
