// Canonical R2.1 pixels. Forward kinematics on A2 joints, without moving the feet.
import {sample} from '../../v2/lab/a2/tracks.js'
import {pt} from '../../v2/lab/a01/cuts.js'
import {add,spin,smooth as S} from '../../v2/lab/a01/pose.js'
export const launch=.29, contact=.38, echo=.595, settle=.70
const response=(d,rise,hz,drag,span)=>{
 const t=Math.max(0,d-rise)
 return S(d,0,rise)*Math.exp(-drag*t)*Math.cos(hz*t)*(1-S(d,span*.7,span))
}
const from=(origin,v,a)=>add(origin,spin(v,[0,0],a))
export function motion(time,t,rank,passive,reduced=false){
 const p=sample(time),m=p.chronos,h=p.hydra
 if(reduced)return p
 const v=rank===2?1.14:1
 if(t>0&&t<settle){
  const phase=(a,b,c,d)=>S(t,a,b)*(1-S(t,c,d))
  const load=phase(0,.089,.089,.22),push=phase(.062,.276,.344,.64)
  const open=phase(.012,.205,.41,.69)
  const rise=phase(.045,.222,.375,.63)
  const recoil=response(t-launch,.069,14,10,.357)*v
  const trail=response(t-launch-.04,.087,17,7,.369)
  m.lean+=-.044*load+.066*push-.071*recoil
  m.belt=add(m.belt,[1.34*push-1.6*load-1.43*recoil,2.4*load-1.15*push+2.42*recoil])
  m.base=add(m.belt,[0,-1.35*m.breath])
  const onBody=a=>add(spin(a,pt.belt,m.lean),[m.base[0]-808,m.base[1]-436])
  m.head=onBody(pt.head)
  m.tilt+=.028*load-.064*rise+.037*recoil
  m.swing+=.093*load-.119*push+.275*trail
  m.other=onBody(pt.left);m.shoulder=onBody(pt.right)
  m.upper+=.12*load-.54*open-.29*push+.21*recoil
  m.lower+=.08*load-.48*rise-.36*push+.085*recoil
  m.elbow=from(m.shoulder,[18,30],m.upper)
  m.hand=from(m.elbow,[42,2],m.lower)
  m.rear+=.42*open+.24*push-.14*recoil
  m.farElbow=from(m.other,[-28,28],m.rear)
  // Preserve the idle values and the sign of depth while the arm turns towards the lens.
  const neutral=sample(time).chronos
  const pitch0=Math.asin((neutral.farHand[1]-neutral.farElbow[1])/42)
  const yaw0=Math.atan2(neutral.farElbow[0]-neutral.farHand[0],neutral.depth)
  const pitch=pitch0-.43*open-.56*rise-.39*Math.sin(Math.PI*open)+.11*recoil
  const yaw=yaw0+1.91*open-.11*push
  const r=42*Math.cos(pitch)
  m.farHand=add(m.farElbow,[-r*Math.sin(yaw),42*Math.sin(pitch)])
  m.depth=r*Math.cos(yaw);m.expose=open;m.lift=rise
 }
 const impact=d=>v*response(t-contact-d,.068,15,9,.405)+(passive?.31*response(t-echo-d,.045,19,12,.25):0)
 h.chest=add(h.chest,[3.55*impact(0),-6.1*impact(0)])
 h.crest=add(pt.crest,h.chest)
 h.wings=h.wings.map((w,i)=>w+(i?.048:-.059)*impact(i?.069:.054))
 h.heads.forEach((head,i)=>{
  const d=impact([.048,.013,.067][i])
  head.angle+=[-.085,.073,.092][i]*d
  head.dst=add(head.dst,[d*2.7,-d*3.1])
  head.blink=Math.max(head.blink,Math.max(d,0)*.89)
 })
 return p
}
