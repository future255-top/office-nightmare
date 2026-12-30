// A drawn stroke followed by free projectiles. Coordinates are local to
// the pen and the recipients. Nothing here depends on a roster or card.
import {PI,add,inter,S,clamp,sin} from '../../../docs/simulations/a37-jewels.mjs'

export const begin=-1.42,launch=-.535,write=-1.185,done=-.619
export function cubic(p,q,r,s,u){
 const k=1-u
 return [0,1].map(i=>p[i]*k**3+3*q[i]*u*k*k+3*r[i]*k*u*u+s[i]*u**3)
}
// Calligraphic downstroke, tall loop, small counter and a long underline.
// The sampled distances keep the nib moving evenly through the loops.
const curves=[
 [[7,-1],[83,-72],[111,-24],[46,27]],
 [[46,27],[24,45],[55,-64],[92,-52]],
 [[92,-52],[122,-38],[40,38],[69,18]],
 [[69,18],[106,-6],[111,-18],[100,7]],
 [[100,7],[92,28],[128,-11],[137,-12]],
 [[137,-12],[132,13],[148,18],[162,-10]],
 [[162,-10],[187,-51],[115,20],[184,-2]],
 [[184,-2],[216,-16],[235,-25],[232,-15]],
 [[232,-15],[231,0],[64,29],[25,54]],
 [[25,54],[78,26],[186,22],[272,20]]
]
const nib=[{p:curves[0][0],len:0}]
for(const curve of curves)for(let i=1;i<=26;i++){
 const p=cubic(...curve,i/26),last=nib.at(-1)
 nib.push({p,len:last.len+Math.hypot(p[0]-last.p[0],p[1]-last.p[1])})
}
const count=148
const samples=Array.from({length:count+1},(_,i)=>{
 const length=nib.at(-1).len*i/count
 const n=i===count?nib.length-1:Math.max(1,nib.findIndex(p=>p.len>=length))
 const a=nib[n-1],b=nib[n]
 return inter(a.p,b.p,(length-a.len)/(b.len-a.len))
})
export function pen(origin,d,dir){
 const u=S(d,write,done),x=u*count,i=Math.min(count-1,Math.floor(x))
 const tip=inter(samples[i],samples[i+1],x-i)
 const loc=([x,y])=>add(origin,[dir*x,y])
 return {tip:loc(tip),ink:samples.slice(0,i+1).concat([tip]).map(loc),u}
}
export function paths(source,targets){
 // Write towards open space. A free emitter may also be at the right edge.
 const dir=source[0]>1254?-1:1
 const origin=add(source,[67*dir,source[1]>393?-74:88])
 // A single burst releases all the seals from the finished stroke.
 const from=pen(origin,launch,dir).tip
 return targets.map(target=>{
  const {hit:{end},r}=target
  const dx=end[0]-from[0],dist=Math.abs(dx)
  const side=Math.sign(dx)||dir
  // Split the fan by distance, keeping short paths visible too. A close
  // seal loops outwards while a long throw banks under the caster.
  const near=1-S(dist,153,385),far=S(dist,550,775),middle=1-near-far
  const lift=(r.stop?80:153)+(r.marked?44:0)
  // Keep the centre arc low enough for a clear view of the cast.
  const dip=middle*((r.marked?80:0)+(r.stop?41:11))
  const crest=add(end,[dir*(near*26-middle*76-dip*.67)+side*32*far,-lift+dip*.27])
  const first=add(from,[dx*.348+dir*near*160,-137*near-132*middle+70*far+dip*.91])
  const second=add(crest,[-dx*.27+dir*near*105,-39*near-21*middle-48*far+dip*.93])
  const skew=Math.atan2(end[1]-crest[1],end[0]-crest[0])
  const path=u=>{
   const v=1-(1-Math.min(1,u/.78))**1.47
   const c=cubic(from,first,second,crest,v)
   return inter(c,end,S(u,.697,1)**1.43)
  }
  return {...target,from,source,origin,dir,skew,path}
 })
}
export function flight(route,d){
 const u=clamp((d-launch)/-launch)
 const growth=S(u,.013,.314)*(1-S(d,.008,.113))
 const size=(route.r.marked?1.27:.79)*growth*(1+.116*sin(u*PI))
 const tilt=route.dir*(-.76*(1-S(u,0,.648))+.073*sin(11*u))
 return {tip:route.path(u),size,tilt,u}
}
export function trace(route,d){
 const {origin,dir,source}=route
 const p=pen(origin,d,dir)
 if(d<write)p.tip=inter(source,p.tip,S(d,begin,write))
 return p
}
