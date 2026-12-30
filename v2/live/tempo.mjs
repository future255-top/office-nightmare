// Original seconds remain the common coordinates of poses, damage and the
// WebP fallback. Each principal beat occupies twice its former span. Keep
// full velocity through release, contact and the start of recoil. Distribute
// the extra time inside each beat with continuous acceleration, no holds.
function area(u){
 // Integral of a trapezoid with smooth shoulders. Slope is zero at both
 // ends. The central 60% moves at a steady cadence.
 if(u<=0)return 0
 if(u>=1)return 1
 if(u>.8)return 1-area(1-u)
 if(u>=.2)return (u-.1)/.8
 const x=u*5
 return .25*x*x*x*(1-.5*x)
}
export function choreography(a,reduced=false){
 const end=a.until
 if(reduced)return {seconds:end,real:t=>t,sample:t=>t}
 // Defeat may begin during a spell's afterglow. Both the overlapped
 // original action and the ending must be exactly double in length.
 const beats=[0,a.at,a.duration,a.killAt,a.phaseAt,end]
 if(a.killAt!=null)beats.push(a.killAt+(a.before.b?1.24:1.914))
 if(a.phaseAt!=null)beats.push(a.phaseAt+.724)
 const points=[...new Set(beats.filter(x=>x>=0&&x<=end))].sort((a,b)=>a-b)
 const contacts=[a.at,a.tick,a.back,a.shieldAt,a.mendAt,...a.hits.map(h=>h.at)]
 const parts=[]
 for(let i=1;i<points.length;i++){
  const start=points[i-1],stop=points[i],len=stop-start
  const head=start===0?.025:.185,tail=stop===end?.08:.228
  const left=start+Math.min(len*.21,head),right=stop-Math.min(len*.27,tail)
  // Secondary strikes can occur between the principal beats. Put their
  // extra time into the gaps, never across the strike itself.
  const ranges=[]
  let from=left
  for(const at of contacts.filter(x=>x>start&&x<stop).sort((a,b)=>a-b)){
   const r=Math.min(.09,.13*len)
   if(at-r>from)ranges.push([from,Math.min(at-r,right)])
   from=Math.max(from,at+r)
   if(from>=right)break
  }
  if(from<right)ranges.push([from,right])
  if(!ranges.length)ranges.push([left,right])
  const total=ranges.reduce((s,[x,y])=>s+y-x,0)
  for(const [x,y] of ranges)parts.push({x,y,extra:len*(y-x)/total})
 }
 function real(t){
  if(t<=0)return t
  if(t>=end)return t+end
  let sum=t
  for(const {x,y,extra} of parts){
   if(t<=x)break
   sum+=extra*(t>=y?1:area((t-x)/(y-x)))
  }
  return sum
 }
 // No time integration over individual frames. A drop, pause or a renderer
 // switch cannot lose an event. Keep exact beat timestamps exact.
 function sample(seconds){
  if(seconds<=0)return 0
  if(seconds>=end*2)return end
  let lo=0,hi=end
  for(const u of points){
   if(seconds===2*u)return u
   if(seconds<2*u){hi=u;break}
   lo=u
  }
  for(let i=0;i<27;i++){
   const mid=(lo+hi)/2
   if(real(mid)<seconds)lo=mid
   else hi=mid
  }
  return hi
 }
 return {seconds:end*2,real,sample}
}
// Pose oscillation and loose sparks advance on the unscaled clock, including
// while an attack winds up. Sample the correct body at launch, not its later pose.
export const elapsedAt=(a,t)=>a.tempo?.real(t)??t
