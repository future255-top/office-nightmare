import {victims,liftAt,minus} from '../../live/space.mjs'
// A4.5 – Nadčas. Each take replays legal inputs from the rescue after
// the Hydra. Only the very last card differs in the first two outcomes.
import {replay,contact} from '../a44/motion.mjs'
import {frame,sockets} from '../a42/motion.mjs'
import {pose,displacement} from '../a43/keeper.mjs'
import {S,W,clamp,add,inter,PI,sin} from '../../../docs/simulations/a37-jewels.mjs'

const beforeLast='. u a'
const emberDown='h w r x . u w . !0 w l0 . u t1 . h . u p a . .'
export const takes=[
 ['one',3,beforeLast,1.58,'Zostáva 1 energia','Jediné kyvadlo zasiahne Aegis. Stratí 9 HP.'],
 ['all',3,beforeLast+' d',1.58,'Energia na nule','Po karte Úder štítom dostane každý hrdina zásah za 5.'],
 ['return',0,'w d h . u !0',4.38,'Tri štíty','Každý štít zachytí 5 bodov. Odraz uberie Keeperovi spolu 7 HP.'],
 ['late',0,'v2 h w . p a g . d !1 v0 . u g .',7.23,'Druhá fáza','Zostali 4 body energie. Ember po zásahu za 12 zostanú 3 HP.'],
 ['pair',1,emberDown+' t1 l1 a',10.36,'Dvaja v boji','Chronos a Elixir stratia po 8 HP. Ember už padla. Elixir získa späť 1 HP.']
]
export const launch=-.492,fade=.335
export function overtime(a){
 if(!a.strike||a.before.b!==1||a.before.t!==1)throw Error('Expected Nadčas')
 const {before:b}=a
 // Use the actual target list, even for an intercepted attack. One survivor
 // with no energy still faces the lesser group force.
 const spread=b.e===0
 const rays=victims(a)
 return {spread,rays,fortify:false,late:b.late}
}
export function example(index){
 const [id,team,steps,clock,title,note]=takes[index]
 const take=replay(team,steps,overtime),{a}=take
 // Allow the intent and energy meter to be read before the gesture.
 const start=-.7,frames=Math.ceil((a.duration+.644-start)*60)
 return {...take,id,index,clock,title,note,start,frames}
}
export function gesture(a,plan,t){
 if(!plan.rays.length)return null
 const d=t-a.impact
 // The grip rises with the right shoulder. The pocket watch lags behind,
 // swings out on its bail and settles while the free hand balances the torso.
 const wind=W(d,-.72,-.51,-.494,-.245)
 const cast=W(d,-.51,-.262,-.225,.125)
 const pull=W(d,-.24,-.02,.04,.344)
 const follow=W(d,.04,.19,.218,.526)
 const recoil=(a.strike.echo||a.strike.reflected)?W(t-a.back,0,.082,.107,.416):0
 const fire=a.tick?W(t-a.tick,0,.066,.094,.291):0
 const lag=W(d,-.686,-.455,-.413,-.175)-.93*W(d,-.351,-.134,-.116,.114)
          +.54*W(d,-.074,.136,.171,.389)-.18*W(d,.255,.436,.462,.719)
 const side=plan.spread?0:plan.rays[0].lane-1
 return {
  lean:.082*wind-.091*cast+(.055+.021*side)*pull-.018*follow-.073*recoil-.054*fire,
  x:3*wind-5*cast+4*pull-3*recoil,
  y:-7*wind+10*cast-7*pull+3*follow-8*recoil-3*fire,
  pitch:.083*wind-.093*cast+.082*pull-.125*recoil-.057*fire,
  open:.249*wind-.32*cast+.267*pull-.129*follow-.185*recoil-.086*fire,
  swing:.29*lag-.063*recoil+.05*fire,
  light:1-W(d,-.712,-.573,.126,.48)
 }
}
function arcPoint(o,a,b,c,u){
 const v=1-u
 return [0,1].map(i=>v*v*v*o[i]+3*v*v*u*a[i]+3*v*u*u*b[i]+u*u*u*c[i])
}
import {elapsedAt} from '../../live/tempo.mjs'
export function tracks(a,plan,clock){
 const t=a.impact,time=clock+elapsedAt(a,t),p=frame(a,plan,t,time)
 const joint=pose(time,gesture(a,plan,t),a.field)
 return plan.rays.map(r=>{
  const hit=contact(p,a,r),end=hit.end,x=end[0]
  // Left: wide hook. Centre: short vertical loop. Right: sweep beneath
  // the chest clock. All three descend from above the heroes' heads.
  const [start,finish]=[
   [[547,136],[x-85,r.stop?119:108]],
   [[634,135],[x-41,r.stop?96:125]],
   [[863,269],[x-46,r.stop?92:101]]
  ][r.lane]
  // The first tangent belongs to the boss, the last to the recipient.
  const source=a.field?.source
  const rest=displacement(a.field)
  const u=add(start,source?add(rest,minus(source,joint.watch)):rest)
  const v=add(finish,[0,liftAt(a,r.slot)])
  const skew=Math.atan2(end[1]-v[1],x-v[0])
  const aim=sockets(p,a,r.slot)
  return {hit,skew,spell:aim.spell,u,v,source,origin:source??joint.watch,r,
   scale:(plan.spread?.89:1.13)*(plan.late?1.08:1)}
 })
}
// Each chain stays attached to the *moving* hub. Release, contacts and
// recoil are functions of time, including on the first frame after a skip.
export function flight(k,route,d){
 const {u,v,hit,origin,r}=route
 const travel=clamp((d-launch)/-launch)
 const snap=S(d,-.157,0)
 const progress=.74*travel*(2-travel)+.26*snap
 const detach=S(d,0,.064)
 const root=inter(route.source??k.watch,origin,detach)
 function path(z){
  const pt=arcPoint(root,u,v,hit.end,z)
  const sag=sin(PI*z)
  const ripple=12*sag*sin(PI*(z*2.35-travel*3.1)+r.lane)*sin(travel*PI)
  return add(pt,[ripple*.29,ripple+sag*8*(1-snap)])
 }
 const tip=path(progress)
 // Hinge the pendant at its eyelet, one rigid bob-length back along
 // the curve. A tangent at the tip would miss the last link on tight bends.
 const reach=Math.hypot(tip[0]-root[0],tip[1]-root[1])
 const size=Math.min(reach/66,route.scale*S(travel,0,.243))*(1-S(d,.008,.123))
 let lo=0,hi=progress
 for(let j=0;j<15;j++){
  const mid=(lo+hi)/2
  const p=path(mid)
  if(Math.hypot(p[0]-tip[0],p[1]-tip[1])>66*size)lo=mid
  else hi=mid
 }
 const clasp=(hi+lo)/2,near=path(clasp)
 const angle=size<.0001?Math.atan2(u[1]-root[1],u[0]-root[0]):
   Math.atan2(tip[1]-near[1],tip[0]-near[0])
 return {path,tip,angle,size,progress,clasp,travel}
}
