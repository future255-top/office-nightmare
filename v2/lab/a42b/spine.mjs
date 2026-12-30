// A4.2b R2. The moving shoulders are the only parents. The points below
// trace the neutral, braced, folding and supported postures of a neck.
// Each cubic ends at the joint BEHIND the jaw, never at the eye.
import {eyes} from '../a2/tracks.js'
import {spin} from '../a01/pose.js'
import {S,W,clamp,add,inter} from '../../../docs/simulations/a37-jewels.mjs'

export const land=[2.09,2.25,2.164],rest=[[641,356],[979,364],[1104,356]]
export const count=16
const lengths=[171,174,167]
export const jointLength=lengths.map(v=>v/count)
const zero=[0,0]
const minus=([x,y],[a,b])=>[x-a,y-b]
const offsets=[[-25.8,-1.7],[29.8,-7.5],[26,-2.2]]
const tilt=[-.33,.414,.32]
const back=(i,pt,a)=>minus(pt,spin(offsets[i],zero,a))
const sockets=[
 [[823,260],[818,274],[812,294],[805,298]],
 [[890,261],[887,271],[885,279],[886,282]],
 [[950,259],[949,275],[941,291],[937,296]]
]
function postures(i){
 const base=sockets[i],tip=back(i,rest[i],tilt[i]),first=back(i,eyes[i],0)
 const keys=[
  [[807,204],[788,176],first,[793,210],[757,165],[724,176],
   [767,257],[726,248],[690,250],[749,311],[719,343],tip],
  [[899,211],[815,156],first,[900,199],[830,167],[894,148],
   [891,199],[888,174],[944,198],[942,292],[964,339],tip],
  [[962,202],[977,175],first,[959,214],[996,172],[1030,187],
   [987,263],[1035,256],[1065,259],[986,305],[1035,331],tip]
 ][i]
 return base.map((p,j)=>vertebrae([p,...keys.slice(3*j,3*j+3)],jointLength[i]))
}
function vertebrae([o,a,b,n],len){
 // Use equal projected arc samples; the z component takes up foreshortening.
 const points=[o],dist=[0]
 for(let j=1;j<=128;j++){
  const t=j/128,l=inter(o,a,t),m=inter(a,b,t),r=inter(b,n,t)
  const p=inter(inter(l,m,t),inter(m,r,t),t)
  dist.push(dist.at(-1)+Math.hypot(...minus(p,points.at(-1))))
  points.push(p)
 }
 let last=o,k=1
 return Array.from({length:count},(_,s)=>{
  const d=dist.at(-1)*(s+1)/count
  while(k<128&&dist[k]<d)k++
  const p=inter(points[k-1],points[k],(d-dist[k-1])/(dist[k]-dist[k-1]))
  const [x,y]=minus(p,last),z2=len*len-x*x-y*y
  if(z2<0)throw Error('Neck section would stretch '+dist.at(-1)+' / '+len*count)
  last=p
  return [x/len,y/len,Math.sqrt(z2)/len]
 })
}
const keys=[0,1,2].map(postures)
function turn(a,b,k){
 if(k===0)return a
 if(k===1)return b
 const x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k
 // The vertebra pitches towards the viewer. Keep the projected bend
 // inside the floor constraint instead of overextending a normalized lerp.
 return [x,y,Math.sqrt(Math.max(0,1-x*x-y*y))]
}
export function spine(i,h,t,body){
 const dir=i===0?-1:1,mid=i===1,dt=t-land[i],at=land[i],delay=at-land[0]
 const {lean,bend,set,roll,kick}=body
 const [o,a,b,c]=sockets[i]
 const neutral=add(h.dst,spin(minus(o,h.src),zero,h.angle))
 const root=inter(inter(inter(neutral,a,lean),b,bend),c,set)
 root[0]+=kick*4+roll*2
 root[1]+=kick*(mid?1:-8)+roll*(o[0]-888)*.08
 const line=[[...root,0]]
 let tipYaw
 for(let j=0;j<count;j++){
  const u=(j+.5)/count
  // The head resists the change of direction. The impulse reaches the
  // skull after the shoulders have already started taking the load.
  const brace=S(t,.07+.105*u,.79+.135*u)
  const bow=S(t,.877+.17*u+delay*.52,1.752+.127*u+delay*.33)
  const fold=S(t,1.449+.178*u+delay*.48,at-(1-u)*.113)**1.54
  const [v,w,q,r]=keys[i]
  const [x,y,z]=turn(turn(turn(v[j],w[j],brace),q[j],bow),r[j],fold)
  const lift=W(t,.03+.065*u,.265+.052*u,.34+.04*u,.708+.079*u)
  const fatigue=W(t,.834+.074*u,1.18+.08*u,1.29+.045*u,1.71+.04*u)
  const yaw=h.angle*(1-brace)-dir*(mid?.134:.16)*lift+dir*.102*fatigue
  const [X,Y]=spin([x,y],zero,yaw),prev=line.at(-1),d=jointLength[i]
  line.push([prev[0]+X*d,prev[1]+Y*d,prev[2]+z*d])
  if(j===count-1)tipYaw=Math.atan2(Y,dir*X)
 }
 const strain=W(t,.106,.315,.43,.909)
 const droop=S(t,1.01+delay*.37,1.7+delay*.54)
 const lay=S(t,at-.317,at-.065)
 const nod=dir*(mid?.55:.405)*droop
 const chin=dir*(mid?.236:.189)*S(t,1.566+delay*.66,1.787+delay*.51)*(1-S(t,at-.335,at-.093))
 const angle=chin+(h.angle*(1-lean)-dir*(mid?.12:.179)*strain+nod+
   dir*.118*clamp(tipYaw)*droop)*(1-lay)+tilt[i]*lay
 const nape=line.at(-1).slice(0,2)
 const eye=add(nape,spin(offsets[i],zero,angle))
 const dim=S(t,.92+delay,1.636+delay)
 const shut=S(t,1.553+delay*.79,1.62+delay*.79)
 const open=(1-S(t,.926,1.233))*Math.max(.92*strain,.29*lean)
 return {i,dt,root,line,nape,eye,angle,open,dim,blink:h.blink*(1-lean),bite:mid?S(t,1.282,1.666):0,
  lay,shut,faceAngle:angle-tilt[i],s:S(t,1.14,at),blend:S(t,.17,.76)}
}
