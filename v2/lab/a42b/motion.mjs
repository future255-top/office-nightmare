// A4.2b · time in seconds from the first lethal hit, in R2.1 board units.
import {dealt,cards,context,action,finish} from '../../live/combat.mjs'
import {pt} from '../a01/cuts.js'
import {S,W,inter,add,sin} from '../../../docs/simulations/a37-jewels.mjs'
import {spine,land,rest} from './spine.mjs'

export const start=-.85,frames=348,duration=3.75
// Compute from integral ticks, including both exact transition boundaries.
export const timeAt=frame=>(frame+Math.round(start*60))/60
export {land,rest}
export const chestAt=1.914,wingLand=[2.342,2.411]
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
// One support phase. The claws brace first, then slide apart as the
// elbows fold. The sternum reaches the floor before the necks settle.
export function collapse(h,t){
 const kick=W(t,0,.147,.21,.56),lean=S(t,.113,.92)
 const bend=S(t,.835,1.703),set=S(t,1.331,chestAt)**1.55
 const roll=-.33*kick+.71*W(t,.31,.64,.78,1.355)-.21*W(t,1.04,1.445,1.59,1.91)
 const pitch=S(t,1.059,2.17)
 const body={kick,lean,bend,set,roll}
 const heads=h.heads.map((one,i)=>spine(i,one,t,body))
 const bearing=inter(inter(h.crest,[892,282],lean),[873,302],bend)
 const crest=inter(add(bearing,[4*kick,-13*kick+roll*2]),[868,246],pitch)
 const sternum=inter(add(h.crest,[-40,65-14*kick]),[843,372],.38*bend+.62*set)
 const arms=[0,1].map(i=>{
  const side=i?1:-1
  const slide=S(t,.811+i*.037,1.936+i*.058)**1.36
  const shoulder=add(heads[i*2].root,[side*(34+7*slide),21-13*slide])
  const paw=inter(i?[1047,385]:[672,386],i?[1143,358]:[543,359],slide)
  // Two rigid bones in the plane through shoulder, planted paw and elbow.
  // The elbow comes toward the viewer when the forelegs are foreshortened.
  const [u,v]=[paw[0]-shoulder[0],paw[1]-shoulder[1]],l=Math.hypot(u,v)
  const upper=112,lower=126,r=(upper*upper-lower*lower+l*l)/(2*l)
  const z=Math.sqrt(upper*upper-r*r)
  const elbow=[shoulder[0]+u*r/l,shoulder[1]+v*r/l,z]
  return {i,side,slide,shoulder,paw,elbow}
 })
 const wings=wingLand.map((at,i)=>{
  const dt=t-at,side=i?1:-1,spread=W(t,.03,.297,.345,.926)
  const yieldAt=S(t,.728+.05*i,1.864+.019*i)
  const pressure=.33*yieldAt+.39*set
  const fold=pressure+.28*S(t,1.841,at)
  const flutter=sin(15*t-i)*W(t,.173,.455,.95,1.47)
  const hinge=add(pt.wings[i],[-7*bend+side*6*fold,7*spread+44*fold])
  const angle=h.wings[i]*(1-fold)+side*(-.053*spread+.014*flutter+.068*fold)
  return {i,at,dt,hinge,angle,fold,switch:S(dt,-.174,-.038)}
 })
 return {...body,crest,heads,arms,wings,sternum,body:S(t,2.273,2.56),pitch,
  tail:h.tail+.16*kick-.069*bend,tilt:-.066*kick+.049*roll-.13*pitch,spent:S(t,.6,2.56)}
}
