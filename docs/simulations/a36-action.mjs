// Validation is a presentation of one existing action, without a campaign or a clock.
import {action,cards,rules,names} from '../../v2/live/combat.mjs'
import {sample,aegis as body,anchor} from '../../v2/lab/a2/tracks.js'
import {add,spin,smooth as S} from '../../v2/lab/a01/pose.js'
import {windowAt as W} from './a32-watch.mjs'

export const release=.162, hit=.42, rest=.78, end=1.07
export function example(seed,rank,turn,recipient){
 cards()
 const prize=rank===2?'+v':'',ctx=rules(prize)
 let s=ctx.begin(seed)
 for(let i=1;i<turn;i++)s=action(ctx,s,'end').after
 const v=action(ctx,s,'v',recipient)
 if(!v||v.id!=='v'||v.rank!==rank)throw Error('Missing Validácia dát in example')
 const amount=v.after.sh[recipient]-s.sh[recipient]
 return {...v,at:hit,ctx,seed,prize,amount,name:names[recipient],
  paid:{...v.after,sh:s.sh.slice()}}
}
export const examples=()=>[
 example(2,1,2,1),example(9485,1,1,0),example(5,2,3,2),example(8,2,2,1)
]
export function state(a,t){
 return t<0?a.before:t<hit?a.paid:a.after
}
const joint=(start,end,origin,angle)=>spin(add(origin,[end[0]-start[0],end[1]-start[1]]),origin,angle)

// Counter-rotation starts at the hips. Both arm lengths are invariant. The open
// palm, the pivot of the ice crystal and the start of the cast share one joint.
export function pose(a,t,time,red=false){
 const p=sample(red?1.6:time)
 if(red||t<=0||t>=rest)return p
 const own=a.aim===(a.owner??0),m=p.aegis
 const draw=W(t,0,.117,.117,.225), reach=W(t,.096,.264,.337,.715)
 const recoil=W(t,.259,.356,.36,.509), settle=W(t,.43,.607,.607,rest)
 const flick=W(t,.057,.151,.151,.289)
 const press=reach-.285*recoil-.114*settle
 m.waist=add(m.waist,[-1.4*draw+1.6*press,2.1*draw-1.6*reach+1.6*recoil])
 m.lean+=-.071*draw+(own?.054:.123)*press
 m.head=anchor(m,body,body.neck)
 m.tilt+=-.063*draw-.127*reach+.052*recoil
 m.hair=joint(body.neck,body.hair,m.head,m.tilt)
 m.tail+=.107*draw+.26*W(t,.158,.325,.35,.54)-.097*W(t,.41,.589,.59,.78)
 m.ru+=.20*draw-(own?.45:.74)*reach+.163*recoil+.041*settle
 m.rl+=-.42*flick-(own?.72:.318)*reach+.10*recoil+.076*settle
 m.lu+=-.115*draw+.215*press
 m.ll+=.14*draw+.081*reach+.07*recoil
 for(const [side,key,up,lo] of [['L','left',m.lu,m.ll],['R','right',m.ru,m.rl]]){
  const elbow='elbow'+side,hand='palm'+side
  m[key]=anchor(m,body,body[key])
  m[elbow]=joint(body[key],body[elbow],m[key],up)
  m[hand]=joint(body[elbow],body[hand],m[elbow],lo)
 }
 return p
}
export function geometry(p,a){
 const head=p.points?.heads[a.aim]??[p.aegis.head,p.chronos.head,p.ember.head][a.aim]
 const sign=[1,0,-1][a.aim]
 // The far face of the shield is between the recipient and the boss.
 const center=add(head,[sign*34, -72])
 const source=p.points?.source??add(p.aegis.palmR,[0,-26.5-.8*Math.sin(p.t*2*Math.PI/3+.5)])
 const [ground,y]=p.points?.feet[a.aim]??[[433,814,1230][a.aim],572]
 return {source,center,sign,ground,y}
}
