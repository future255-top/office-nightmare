// One complete take in the original R2.1 camera. No wall clock, RNG or game mutations.
import {pt} from '../a01/cuts.js'
import {tau,add,spin,smooth} from '../a01/pose.js'
export const duration=12
export const timeAt=t=>((t%duration)+duration)%duration
export const wave=(t,n,phase=0)=>Math.sin(t*tau*n/duration+phase)
export const aegis={waist:[432,441],neck:[449,375],hair:[423,362],left:[414,393],elbowL:[392,422],palmL:[374,446],right:[453,396],elbowR:[461,428],palmR:[499,430]}
export const ember={waist:[1231,447],neck:[1229,377],left:[1209,399],elbowL:[1185,435],palmL:[1150,442],right:[1258,400],elbowR:[1277,435],palmR:[1300,412]}
export const eyes=[[727.4,165],[902.1,121],[1035,177.8]]
const carry=(v,from,to,angle)=>add(to,spin([v[0]-from[0],v[1]-from[1]],[0,0],angle))
export const anchor=(p,f,v)=>carry(v,f.waist,p.waist,p.lean)
const breathe=(t,n,a,b)=>{
 const x=t*tau*n/duration+a+.22*wave(t,1,b)+.07*wave(t,2,b+.5)
 return Math.sin(x)+.125*Math.sin(2*x-.7)
}
function woman(t,f){
 const guard=f===aegis
 const breath=guard?breathe(t,3,-.67,1):breathe(t,4,1.3,3.8)
 const shift=guard?wave(t,1,.65):wave(t,2,2.1)
 const lean=.019*shift+(guard?-.012:.011)*breath
 const waist=add(f.waist,[shift*.95,-2.3*breath])
 const p={breath,shift,lean,waist}
 p.head=anchor(p,f,f.neck)
 p.tilt=lean*.45+.032*wave(t,2,guard?.1:3.7)+.008*breath
 p.tail=guard?.067*wave(t,3,-1.7)+.056*wave(t,2,.4):0
 p.hair=guard?carry(f.hair,f.neck,p.head,p.tilt):null
 // Independent small arm corrections counterbalance the weight shift.
 p.lu=guard?lean-.031*shift+.020*breath:lean-.025*shift+.051*breath
 p.ll=guard?-.04*wave(t,3,.4):.084*wave(t,4,.34)+.029*shift
 p.ru=guard?lean+.022*shift-.036*breath:lean-.034*breath
 p.rl=guard?-.089*wave(t,3,-1.48)-.04*wave(t,2,2):-.047*wave(t,4,1.08)+.058*shift
 for(const [which,start,u,l] of [['L','left',p.lu,p.ll],['R','right',p.ru,p.rl]]){
   const elbow='elbow'+which,palm='palm'+which
   p[start]=anchor(p,f,f[start])
   p[elbow]=carry(f[elbow],f[start],p[start],u)
   p[palm]=carry(f[palm],f[elbow],p[elbow],l)
 }
 // Three hinged sections carry the wind down the loose end of the scarf.
 if(!guard){
   p.scarf=[]
   let src=[1216,388],dst=anchor(p,f,src)
   for(let [j,end] of [[0,[1190,402]],[1,[1165,388]],[2,[1128,394]]]){
     const dt=t-.39*j
     const angle=lean*.55+(.037+j*.021)*wave(dt,3,2.3)+(.028+j*.02)*wave(dt,5,.3)-.045*wave(dt,1)
     p.scarf.push({src,dst,angle})
     dst=carry(end,src,dst,angle);src=end
   }
 }
 return p
}
function man(t){
 const b=breathe(t,3,2.2,3.25),s=wave(t,2,.91),lean=.016*s+.014*b
 const belt=add(pt.belt,[.72*s,-.65*b]),base=add(belt,[0,-1.35*b])
 const onBody=v=>carry(v,pt.belt,base,lean)
 const shoulder=onBody(pt.right),other=onBody(pt.left)
 const upper=lean-.037*b+.011*s,lower=-.075*wave(t,3,1.65)-.032*wave(t,1)
 const elbow=carry(pt.elbow,pt.right,shoulder,upper),hand=carry(pt.palm,pt.elbow,elbow,lower)
 const rear=lean+.037*b,farElbow=carry(pt.farElbow,pt.left,other,rear)
 const pitch=.21+.022*s,azimuth=-.81+.012*b
 const farHand=add(farElbow,[-42*Math.cos(pitch)*Math.sin(azimuth),42*Math.sin(pitch)])
 return {belt,base,head:onBody(pt.head),tilt:.026*wave(t,2,.29)+.011*b,lean,shoulder,upper,lower,other,elbow,hand,
   rear,farElbow,farHand,expose:0,lift:0,depth:42*Math.cos(pitch)*Math.cos(azimuth),
   swing:.061*wave(t,3,1.25)+.029*wave(t,2,.22),breath:b}
}
const blink=(t,at)=>smooth(t,at,at+.076)*(1-smooth(t,at+.095,at+.226))
function hydra(t){
 const w=(n,a)=>wave(t,n,a)
 const b=breathe(t,2,1.64,.52)
 const chest=[1.28*w(1,.7),-3.68*b]
 const wings=[-.031*w(2,.87)-.012*w(3,3.08),.033*w(2,.64)+.014*w(3,3.45)]
 const necks=[.061*w(2,2.9)+.024*w(3,2),.049*w(1,.3)+.029*w(3,.51),-.048*w(2,1.38)+.031*w(3,1.96)]
 const blinks=[[1.92,7.36],[3.58,10.38],[.53,6.11,9.3]]
 const heads=pt.necks.map((src,i)=>{
   const angle=necks[i],dst=add(src,[chest[0],i===1?2+chest[1]*.27:chest[1]*.8])
   const transform=v=>carry(v,src,dst,angle)
   return {src,dst,angle,jaw:transform(pt.jaws[i]),eye:transform(eyes[i]),blink:Math.max(...blinks[i].map(a=>blink(t,a)))}
 })
 return {chest,crest:add(pt.crest,chest),heads,wings,tail:.046*w(1,-.43)+.019*w(3,1.1),breath:b}
}
export function sample(t){
 t=timeAt(t)
 return {t,aegis:woman(t,aegis),chronos:man(t),ember:woman(t,ember),hydra:hydra(t)}
}
