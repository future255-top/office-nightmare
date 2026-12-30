// A4.4. No battle state is advanced while sampling the animation.
// Timings are relative to the single impact cue emitted by v15.
import {action} from '../../live/combat.mjs'
import {entry} from '../a43/scene.mjs'
import {pose} from '../a43/keeper.mjs'
import {frame,sockets} from '../a42/motion.mjs'
import {spin} from '../a01/pose.js'
import {S,W,add,inter,sin,PI} from '../../../docs/simulations/a37-jewels.mjs'

export const takes=[
 ['elixir',3,'',1.64,'Priamy zásah','Elixir stráca 15 HP. Zostáva jej 19 HP.'],
 ['aegis',0,'v0',4.42,'Prelomenie štítu','Štít pohltí 8 z 15 bodov. Aegis stráca 7 HP.'],
 ['chronos',0,'w v0 h . a g p . . !0 a v1',7.4,'Úplný blok','Chronos vykryje 15 bodov. Keeper stráca 7 HP. Aegis získa štít +1.'],
 ['ember',1,'h w r x . u w . !0 w l0 . u t1 . h . u p a .',10.12,'Druhá fáza','Ember stráca posledných 18 HP. V boji zostávajú Chronos a Elixir.']
]
export const launch=-.454,lock=-.166,drive=-.121
export function replay(team,steps,planFor=pressure){
 const {ctx,run}=entry(team)
 let state=run.s
 for(const op of steps.split(' ').filter(Boolean)){
  const id=op==='.'?'end':op.startsWith('!')?op:op[0]
  const move=action(ctx,state,id,Number(op[1]||0))
  if(!move)throw Error('Illegal play '+op+' in '+steps)
  state=move.after
 }
 const a=action(ctx,state,'end')
 if(!a)throw Error('Battle already over')
 return {ctx,run:{...run,s:a.after},a,plan:planFor(a)}
}
export function pressure(a){
 if(a.id!=='end'||a.before.b!==1||a.before.t!==0)throw Error('Expected Tlak termínu')
 const rays=[]
 if(!a.lethal){
  const slot=a.strike.target[0]
  if(a.strike.target.length!==1||!a.before.life[slot])throw Error('Missing living recipient')
  const stop=a.stop[slot],loss=a.loss[slot]
  if(a.strike.forces[slot])rays.push({slot,lane:a.pos[slot],stop,loss,full:stop>0&&!loss,
   broken:stop>0&&loss>0,falls:!a.after.life[slot]})
 }
 return {rays,fortify:false,late:a.before.late}
}
export function example(index){
 const [id,team,steps,clock,title,note]=takes[index]
 const take=replay(team,steps),{a,plan}=take
 const start=-.55,end=Math.max(a.duration+.59,a.impact+(plan.rays.some(r=>r.falls)?1.664:1.04))
 return {...take,id,index,clock,title,note,start,frames:Math.ceil((end-start)*60)}
}
// Raising the forearm tips the disc towards the viewer. After release the
// elbow uncoils and the shoulder presses down. The hanging watch lags behind.
export function gesture(a,plan,t){
 const ray=plan.rays[0]
 if(!ray)return null
 const d=t-a.impact,side=ray.lane-1
 const pull=W(d,-.72,-.56,-.535,-.366)
 const sweep=W(d,-.55,-.318,-.283,.19)
 const thrust=W(d,-.22,.002,.058,.482)
 const follow=W(d,.06,.231,.254,.627)
 const drag=W(d,-.52,-.237,-.226,.09)-.74*W(d,-.08,.24,.29,.661)+.28*W(d,.386,.664,.705,.985)
 // With a central guard, draw the fingers back clear of the line
 // between the flying hand and the shield.
 const draw=ray.lane===1&&ray.stop?W(d,-.287,-.045,.076,.412):0
 const counter=(a.strike.echo||a.strike.reflected)?W(t-a.back,0,.088,.106,.423):0
 const burn=a.tick?W(t-a.tick,0,.06,.084,.269):0
 return {
  lean:-.05*pull+(.056+.038*side)*sweep+(.025+.042*side)*thrust-.036*follow-.073*counter-.054*burn,
  pitch:-.096*pull+.026*sweep+.133*thrust-.024*follow-.125*counter-.057*burn,
  x:-4*pull+(4+3*side)*sweep-3*counter,
  y:4*pull+3*sweep+9*thrust-3*follow-8*counter-3*burn,
  open:-.345*pull+.461*sweep+.544*thrust-.763*draw-.142*follow-.234*counter-.089*burn,
  swing:.095*drag-.064*counter+.059*burn,
  light:1-W(d,-.714,-.619,.187,.529)
 }
}
export function emitter(k,time){
 const above=[6,-31+2.4*sin(time*PI/2)]
 return add(k.palm,spin(above,[0,0],.53*k.open+.69*k.lean))
}
export function contact(p,a,r){
 const {head}=sockets(p,a,r.slot)
 const shield=add(head,[[40,18,-34][r.lane],-76-(r.lane===1?17:0)])
 const shoulder=add(head,[[17,10,-16][r.lane],14])
 return {shield,shoulder,end:r.stop?shield:shoulder}
}
// Freeze release and contact in world space, not in the local coordinates
// of the hand. Skipping frames cannot move either end or fire another hit.
export function track(a,plan,origin){
 const r=plan.rays[0]
 if(!r)return null
 const at=a.impact,time=origin+at
 const point=frame(a,plan,at,time)
 const joint=pose(time+launch,gesture(a,plan,at+launch))
 const from=emitter(joint,time+launch)
 const hit=contact(point,a,r),end=hit.end
 // In the centre lane, stay to the right of the Keeper's face and chest.
 const pivot=add(end,[[r.stop?-114:36,312,r.stop?106:-6][r.lane],r.lane===1?(r.stop?-56:-162):r.stop?-108:-188])
 const skew=Math.atan2(end[1]-pivot[1],end[0]-pivot[0])
 const path=u=>{
  const q=inter(from,pivot,u)
  return add(q,[Math.sin(PI*u)*[15,47,19][r.lane],Math.sin(PI*u)*[98,16,-14][r.lane]])
 }
 return {from,pivot,skew,hit,path,spell:sockets(point,a,r.slot).spell}
}
export function fly(k,time,route,d,late){
 const charge=S(d,-.72,launch)
 const transit=S(d,launch,lock),stretch=S(d,drive,0)
 const c=d<launch?emitter(k,time):route.path(transit)
 const radius=(42+8*charge+(late?43:32)*transit)*(1-.105*stretch)
 const angle=route.skew-(1-S(d,-.327,drive))*.86
 const tip=add(c,[radius*.73*Math.cos(angle),radius*.73*sin(angle)])
 return {c,charge,radius,transit,stretch,angle,tip:inter(tip,route.hit.end,stretch)}
}
