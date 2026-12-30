// Independent takes, using the released rules. All HP, reservations, targets
// and time stamps come from the game, including the last turn of a defeat.
import {action,cards,context} from '../../live/combat.mjs'
import {replay,pose as attack,world,socket} from '../a41/motion.mjs'
import {S,W,add} from '../../../docs/simulations/a37-jewels.mjs'
import {pose as medicine,project,offset,place} from '../../../docs/simulations/a39-actions.mjs'
import {spin} from '../a01/pose.js'

export const ids=['aegis','chronos','ember','elixir']
export const takes=[
 ['burn','Horenie','Hydra stratí 5 HP. Štít Aegis pohltí 8 z 13.',7,'v0 h'],
 ['echo','Tepelná poistka','Chronos zablokuje útok. Poistka vráti Hydre 4 body poškodenia.',2,'. v1 p'],
 ['return','Odraz','Tri štíty zachytia výdych. Hydra stratí spolu 8 HP.',15,'g a d . u !0'],
 ['aegis','Aegis','8. ťah  ·  Kryštál sa roztriešti. Aegis stratí posledných 6 HP.',3,'. . . . . . v1 .',0],
 ['ember','Ember','10. ťah  ·  Po zásahu Ember zostáva v boji už iba Chronos.',3,'. . . . . . v1 . . .',2],
 ['chronos','Chronos','11. ťah  ·  Výdych zasiahne posledného hrdinu.',3,'. . . . . . v1 . . . .',1],
 ['renew','Automatická obnova','Aegis získa 4 HP hneď a ďalších 5 na začiatku ťahu.',1,'',0],
 ['elixir','Elixir','Zásah vyradí Elixir. Druhá dávka sa už nespustí.',1,'. . . . . v',2]
]
function postRescue(seed,steps,aim){
 const run={team:3,prize:'*t',seed,rescue:'Elixir',reward:null},ctx=context(run)
 let s=ctx.begin(seed)
 for(const op of steps.split(' ').filter(Boolean))s=action(ctx,s,op==='.'?'end':op,0).after
 const lead=action(ctx,s,'t',aim)
 const a=action(ctx,lead.after,'end')
 const rays=a.strike.target.filter(i=>a.before.life[i]&&a.strike.forces[i]).map(slot=>{
  const lane=a.pos[slot],stop=a.stop[slot],loss=a.loss[slot]
  return {slot,lane,stop,loss,full:stop>0&&!loss,broken:stop>0&&loss>0,falls:!a.after.life[slot]}
 })
 return {a,lead,plan:{rays,fortify:false},ctx,run:{...run,s:a.after}}
}
export function example(index){
 cards()
 const [id,title,note,seed,steps,focus]=takes[index]
 const take=index<6?replay(seed,steps):postRescue(seed,steps,focus)
 const {a,lead}=take
 const start=-.46-(lead?.duration||0)
 const end=Math.max(a.duration+.4,a.impact+(take.plan.rays.some(r=>r.falls)?1.632:1.04))
 return {...take,id,title,note,index,focus,start,end,frames:Math.ceil((end-start)*60)}
}
export function age(a,i,t,reduced=false){
 if(!a.before.life[i])return Infinity
 if(a.after.life[i]||t<a.impact)return -Infinity
 return reduced?Infinity:t-a.impact
}
export function recoil(p,t,power){
 if(t<=0||t>=.48)return
 const d=p.hydra
 const j=W(t,0,.082,.097,.285)-.21*W(t,.132,.278,.29,.48)
 const y=-9*j*power
 d.chest=add(d.chest,[0,y]);d.crest=add(d.crest,[0,y])
 d.wings=d.wings.map((w,i)=>w+(i?1:-1)*.059*j*power)
 d.tail+=.07*power*j
 for(const [i,h] of d.heads.entries()){
  const kick=W(t,.012*i,.097+i*.016,.131+i*.016,.414+i*.018)*power
  const side=i-1
  const v=[6*side*kick,(i===1?-4:-9)*kick]
  const angle=[.108,.039,-.115][i]*kick
  h.dst=add(h.dst,v);h.angle+=angle
  h.eye=spin(add(h.eye,v),h.dst,angle)
  h.blink=Math.max(h.blink,W(t,.017,.087,.11,.203))
  h.jaw=world(h,socket(i,h.open||0))
 }
}
function lean(m,id,k,lift){
 const anchor=[m.waist,m.belt,m.waist,m.hip][id]
 const parts=id===1?'base head shoulder elbow hand other farElbow farHand':
  id===3?'hip head shoulder elbow palm strap':'waist head hair left elbowL palmL right elbowR palmR'
 const angles=id===1?'lean tilt upper lower rear':id===3?'lean tilt arm fore':'lean tilt lu ll ru rl'
 for(const key of parts.split(' '))if(m[key])m[key]=add(spin(m[key],anchor,k),[0,lift])
 for(const key of angles.split(' '))m[key]+=k
}
export function frame(a,plan,t,time,reduced=false){
 const u=reduced?-1:t
 // In the rescued party the boss has no Hydra rig. Reuse the breathing
 // and shield memory only. Recoil is indexed by actual hero below.
 const p=attack(a,a.before.b?{rays:[],fortify:false}:plan,u,reduced?1.6:time)
 if(a.caster>=0)p.elixir=medicine({id:'idle',duration:0},0,reduced?1.6:time).elixir
 if(!reduced){
  const d=t-a.impact
  if(!a.before.b){
   if(a.tick)recoil(p,t-a.tick,.59)
   if(a.strike.echo||a.strike.reflected)recoil(p,t-a.back,a.strike.reflected?1:.73)
  }
  for(const [slot,id] of a.slots.entries()){
   const m=p[ids[id]],dir=id<2?1:-1
   if(a.before.b&&(a.stop[slot]||a.loss[slot])){
    const j=(a.loss[slot]?1:.21)*(W(d,0,.089,.129,.309)-.16*W(d,.175,.332,.352,.53))
    lean(m,id,-dir*.12*j,(id===3?8:3)*j)
    if(id===3){m.hair+=.197*j;m.bag+=.163*j}
   }
   if(a.gains[slot]){
    const lag=t-a.release
    const lift=W(lag,-.027,.149,.209,.63)
    lean(m,id,-dir*.049*lift,(id===3?-6:-2.6)*lift)
    m.tilt-=dir*.105*lift
    if(id===0)m.tail+=.119*W(lag,.052,.237,.271,.749)
   }
  }
 }
 return p
}
export function sockets(p,a,i){
 const id=a.slots[i],m=p[ids[id]],x=place(a,i)
 const h=id===3?project(m.head):m.head
 const hand=[m.palmR,m.hand,m.palmL,id===3?project(m.palm):null][id]
 const dx=offset(a,i)
 return {x,head:add(h,[dx,0]),spell:add(hand,[dx+(id===3?-6:0),[-27,-32,-21,-21][id]])}
}
