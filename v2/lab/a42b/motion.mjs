// A4.2b · time in seconds from the first lethal hit, in R2.1 board units.
import {dealt,cards,context,action,finish} from '../../live/combat.mjs'
import {pt} from '../a01/cuts.js'
import {S,W,clamp,inter,add,sin,PI} from '../../../docs/simulations/a37-jewels.mjs'

export const start=-.85,frames=348,duration=3.75
export const land=[1.39,2.38,1.87],rest=[[641,356],[979,364],[1104,356]]
export const wingLand=[2.6,2.735]
export function lethal(a){
 if(!a||a.before.b!==0||a.before.boss<=0||a.after.boss!==0)return null
 return a.hits.find(h=>h.hp===0&&h.lost>0)?.at??null
}
// A terminal action can be sampled at any frame rate, including a skipped
// interval. Neither the attack nor the choice of a prize is replayed.
export function ending(run,a,reduced=false){
 const at=lethal(a)
 if(run.reward||run.s!==a?.after||at===null)return null
 const due=reduced?at:at+duration
 let result
 // The recorder may prepare the still before the transition starts.
 // Reuse it for the first interactive frame, even after a skipped interval.
 const plate=()=>result??=finish({...run})
 return {at,due,plate,frame(t){
  if(t<at)return 'combat'
  if(t<due)return 'fall'
  return plate()
 }}
}
export function example(){
 cards()
 const run=dealt(47),ctx=context(run)
 let a
 for(const op of 'u p w end a d !1 end u p r g end a d p end u p r g end a'.split(' ')){
  a=action(ctx,run.s,op)
  if(!a)throw Error('Replay diverged at '+op)
  run.s=a.after
 }
 const cut=ending(run,a)
 if(!cut||a.id!=='a'||a.before.boss!==7||a.after.life.includes(0))throw Error('Review the take')
 return {run,a,ctx,cut}
}
const travel=(t,from,to)=>clamp((t-from)/(to-from))
const rebound=(dt,height,span)=>{
 const q=clamp(dt/span)
 return 4*height*q*(1-q)
}
function head(h,i,t,shake){
 const mid=i===1,dir=i===0?-1:1,hit=land[i],dt=t-hit
 const q=travel(t,hit-(mid?.76:.66),hit),s=q*q*(1.46-.46*q)
 const away=W(t,.015+i*.019,.24+i*.034,.29,.76)
 const strain=W(t,hit-1.11,hit-.72,hit-.63,hit-.25)
 const defeat=S(t,hit-.8,hit-.13)
 const wait=S(t,.07,.63)
 const yaw=dir*(mid?.37:.25)*sin(PI*q)
 const dx=dir*((mid?12:17)*away+strain*(mid?24:12)+shake*.6)
 // Keep the tallest horn below the fixed upper frame. The middle neck
 // bows before its last effort, then passes in front of the breastplate.
 const dy=mid?8*away+30*wait-26*strain:-17*away+14*wait-24*strain
 const initial=add(h.eye,[dx,dy])
 const bounce=rebound(dt,mid?12:8.5,.165)+rebound(dt-.165,2,.084)
 const eye=inter(initial,rest[i],s)
 eye[0]+=dir*(mid?9:16)*sin(PI*q)
 eye[1]+=bounce===0?0:-bounce
 const angle=(h.angle-dir*(.18*away+.165*strain))*(1-s)+yaw+dir*(mid?.48:.12)*s
 const open=(1-S(t,hit-.33,hit-.035))*Math.max(.92*away,.86*strain,.24*wait)
 return {i,eye,angle,open,q,dt,s,bounce,dim:defeat,blink:h.blink*(1-wait),
  rest:mid?S(dt,-.167,-.121):S(dt,-.079,-.036),bridge:S(q,.002,.21),front:mid?q>.54:q>.59}
}
export function collapse(h,t){
 const kick=W(t,0,.148,.176,.51),shake=sin(49*t)*W(t,.22,.38,.72,1.13)
 const stagger=S(t,.46,1.39),kneel=S(t,1.4,2.25),down=S(t,2.07,2.59)
 const crest=inter(add(h.crest,[6*kick-13*stagger-19*kneel+shake*2,
  -16*kick+10*stagger+15*kneel+shake*1.6]),[868,246],down)
 crest[1]+=5*W(t,2.42,2.55,2.56,2.73)
 const heads=h.heads.map((one,i)=>head(one,i,t,shake))
 const wings=wingLand.map((at,i)=>{
  const dt=t-at,side=i?1:-1
  const spread=W(t,.025,.25,.35,.87)
  const sag=S(t,.67,2.12)*.24,fold=sag+.76*travel(t,at-.78,at-.051)**1.85
  const flutter=sin(16*t-i)*W(t,.14,.42,1.34,2.37)
  const drift=[side*1*fold,10*spread+fold*44-rebound(dt,6,.22)]
  const hinge=add(pt.wings[i],drift)
  const angle=h.wings[i]*(1-fold)+side*(-.058*spread+.014*flutter+.036*fold)
  return {i,at,dt,hinge,angle,fold,switch:S(dt,-.109,-.042),lift:rebound(dt,6,.22)}
 })
 return {crest,heads,wings,kick,stagger,kneel,down,body:S(t,2.298,2.466),tail:h.tail+.16*kick-.069*stagger,
  tilt:-.073*kick+.038*stagger-.127*down,spent:S(t,.6,2.75)}
}
