// A3.1 R2: time is in seconds from confirmation. Phase is the A3.1 pose coordinate.
// The fixed point in the pressure wave is the animated chest, never a screen centre.
import {motion} from './a31-motion.mjs'
import {facets} from './a31-spell.mjs'
import {add,spin,clamp,tau,smooth as S} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
const {cos,sin,PI}=Math
export const release=.435,hit=.525,echo=.77,recover=.94
const frames=[[0,0,.78],[.16,.135,.91],[.27,.215,.35],[.37,.245,.31],[release,.29,1.08],[hit,.38,.48],
 [.559,.389,.39],[.645,.48,1.14],[echo,.595,.84],[recover,.70,.87],[1.41,1.17,1]]
export function phase(t){
 if(t<=0)return t
 for(let i=1;i<frames.length;i++){
  const [b,v,r]=frames[i]
  if(t>b)continue
  if(t===b)return v
  const [a,u,l]=frames[i-1],dt=b-a,x=(t-a)/dt
  return u+(v-u)*x*x*(3-2*x)+dt*x*(1-x)*((1-x)*l-x*r)
 }
 return t-.24
}
const spring=(t,r,f,k,d)=>{
 const x=Math.max(t-r,0)
 return S(t,0,r)*cos(f*x)*Math.exp(-k*x)*(1-S(t,.74*d,d))
}
export function force(time,t,rank,passive,reduced){
 const p=motion(time,phase(t),rank,passive,reduced)
 if(reduced)return p
 const q=p.chronos,h=p.hydra
 if(t>0&&t<recover){
  const wind=S(t,0,.12)*(1-S(t,.12,.32))
  const lift=S(t,.14,.39)*(1-S(t,release,.62))
  const thrust=spring(t-release,.071,14,9,.44)
  const lean=-.016*wind+.016*lift-.030*thrust
  const shift=[-1.1*wind+1.6*lift-1.35*thrust,1.6*wind-.4*lift+1.1*thrust]
  const move=x=>add(spin(x,q.base,lean),shift)
  for(const key of ['shoulder','elbow','hand','farElbow','farHand','head','other'])q[key]=move(q[key])
  q.belt=add(q.belt,shift);q.base=add(q.base,shift)
  q.swing+=.093*spring(t-release-.016,.117,17,9,.44)
  q.upper+=lean;q.lower+=lean;q.rear+=lean;q.lean+=lean;q.tilt+=lean*.58
 }
 const impact=d=>spring(t-hit-d,.085,13,7,.54)*(rank===1?1:1.19)
 const offset=[1.14*impact(0),-2.7*impact(0)]
 h.chest=add(h.chest,offset);h.crest=add(h.crest,offset)
 h.heads.forEach((head,i)=>{
  const d=impact([.047,.008,.075][i])
  head.angle+=[-.034,.031,.040][i]*d
  head.dst=add(head.dst,[1.34*d,-1.14*d])
 })
 h.wings=h.wings.map((w,i)=>w+(i?.025:-.03)*impact(i?.087:.066))
 h.tail-=.044*impact(.095)
 return p
}
const point=(a,r)=>[r*cos(a),r*sin(a)]
const mix=(a,b,u)=>[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])]
const path=(g,c,fill,w=0,ink='')=>{
 g.beginPath();g.moveTo(...c[0]);for(let i=1;i<c.length;i++)g.lineTo(...c[i])
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(w){g.lineWidth=w;g.strokeStyle=ink;g.stroke()}
}
const rand=j=>((sin(j*27.63+11.03)*73257)%1+1)%1
const hot='255,43,9',gold='255,128,26'
const pulse=(t,a,b,c,d)=>S(t,a,b)*(1-S(t,c,d))
// Floor illumination sits behind the figures and follows their stance.
export function light(g,p,t,rank){
 const u=pulse(t,.05,.33,.442,.72),d=t-hit
 if(!u&&!(d>=0&&d<.54))return
 g.save();g.globalCompositeOperation='lighter'
 g.translate(820,556);g.scale(1,.208)
 aura(g,[0,0],262,hot,u*.37)
 for(let i=0;i<2;i++){
  const r=136+23*i-38*S(t,.19,.434)
  const f=u*(.7-i*.23)
  if(f>0){
   g.globalAlpha=f
   for(let j=0;j<12;j++){
    const a=tau*j/12+(i===0?1:-1)*t*.72
    path(g,[point(a,r),point(a+.38,r),point(a+.16,r-11)],'#ff400828',2.4,'#ff5222')
    path(g,[point(a,r),point(a+.18,r)],null,3.8,'#ffc347')
   }
  }
 }
 g.restore()
 if(d>=0&&d<.47){
  const v=1-(1-d/.47)**3
  g.save();g.translate(p.hydra.crest[0],380);g.scale(1,.18)
  g.globalCompositeOperation='lighter';g.globalAlpha=.72*(1-S(v,.25,1))
  aura(g,[0,0],240+62*v,hot,.54)
  for(let i=0;i<22;i++){
   const a=tau*i/22,r=52+244*v
   path(g,[point(a,r),point(a+.266,r),point(a+.08,r-24)],'#ff30142d',2.2,i%3?'#ffa23d':'#fff79d')
  }
  g.restore()
 }
}
// A ribbon's two edges share both physical end points. No texture sliding off the hands.
function stream(g,o,m,e,k,w,fire){
 const at=t=>mix(mix(o,m,t),mix(m,e,t),t)
 const pts=Array.from({length:15},(_,j)=>at(j/14))
 const side=j=>{
  const a=pts[Math.max(0,j-1)],b=pts[Math.min(14,j+1)]
  return Math.atan2(b[1]-a[1],b[0]-a[0])+PI/2
 }
 const edge=dir=>pts.map((v,j)=>add(v,point(side(j),dir*w*sin(j*PI/14)*(1+.17*sin(j*2.7-k*27)))))
 const up=edge(1),down=edge(-1)
 g.globalAlpha=fire
 path(g,[...up,...down.slice().reverse()],'#ff210c44')
 for(let j=1;j<14;j+=2){
  path(g,[up[j-1],down[j],up[j+1]],'#ff761658')
  path(g,[down[j-1],up[j],down[j+1]],'#ff27105a')
 }
 path(g,up,null,1.2,'#ff9651');path(g,down,null,1.1,'#ff5016')
 path(g,pts,null,w*.62,'#fe4314');path(g,pts,null,1.9,'#ffef9f')
 for(let j=0;j<5;j++){
  const a=(j/5+k*3)%1
  aura(g,at(a),10+5*sin(PI*a),gold,.68*sin(PI*a))
 }
}
export function charge(g,p,t,rank){
 if(t<.046||t>hit+.245)return
 const s=phase(t),signs=facets(p,s),level=rank===2?1.12:1
 const intensity=pulse(t,.08,.29,.44,.69)
 const flight=S(t,release,hit),focus=signs[0].center
 const apex=mix(focus,p.hydra.crest,flight**2)
 g.save();g.globalCompositeOperation='lighter'
 for(const {hand,dir,barAt,born,squeeze} of signs){
  const locked=S(t,.337,.44),collapse=S(t,.39,.45)
  const end=mix(add(barAt,[0,26*(1-.54*squeeze)]),apex,collapse)
  const strength=born*(.45+.53*locked)*(1-S(t,.535,.675))
  if(strength<=.001)continue
  const elbow=[hand[0]+dir*(18+22*locked)*(1-flight),hand[1]-51-35*locked]
  stream(g,hand,elbow,end,t,level*(3+4.9*locked),strength)
  g.globalAlpha=strength
  aura(g,hand,56,hot,.34)
  for(let i=0;i<24;i++){
   const j=i+(dir<0?27:51),life=(t*(2+rand(j)*1.57)+rand(j+65))%1
   const a=dir*(1.38+rand(j+3)*1.9+.38*life)+PI/2
   const r=(28+rand(j+41)*86)*(1-life)**1.64
   const from=add(hand,point(a,r)),h=2.15*sin(PI*life)
   path(g,[from,add(from,point(a+.38,h*4)),add(from,point(a+1.57,h*1.6))],j%4?'#ff6337':'#ffd491')
  }
 }
 g.globalAlpha=intensity
 const r=97-54*S(t,.337,.444)
 for(let side of [-1,1]){
  const [x,y]=focus
  const size=level*r*1.42
  const o=[x+side*size,y]
  const a=[x+side*44,y]
  const w=(signs[0].squeeze*5+1)*intensity
  path(g,[o,add(a,[0,-w]),add(a,[0,w])],'#ff5426a6')
  for(let i=0;i<8;i++){
   const j=i+(side<0?8:0),z=(rand(j)+t*3)%1
   const dst=add(mix(o,a,z),[0,(rand(j+38)-.5)*86*(1-z)])
   path(g,[dst,add(dst,[side*18,(rand(j+38)-.5)*12]),add(dst,[side*5,1.65])],
    i%2?'#ff7313':'#ffee91')
  }
 }
 g.restore()
}
// A single outward wave with differently oriented fragments and a brief afterimage.
export function rupture(g,p,t,rank){
 const d=t-hit
 if(d<0||d>.64)return
 const v=clamp(d/.46),flame=1-S(d,.05,.23)
 const o=p.hydra.crest
 g.save();g.translate(...o);g.scale(rank===2?1.11:1,rank===2?1.075:1)
 g.globalCompositeOperation='lighter'
 if(flame){
  const r=46+130*(1-(1-clamp(d/.19))**2)
  g.globalAlpha=flame
  for(let i=0;i<10;i++){
   const step=PI*(i/5+.057),length=(.57+rand(i+5)*.49)*r
   const end=point(step,length)
   const left=point(step-.51,21),right=point(step+.51,23)
   path(g,[left,end,right],'#ff341851')
   path(g,[[0,0],point(step-.235,20),end],i%2?'#ff891ea0':'#ffce6190')
  }
 }
 for(let i=0;i<20;i++){
  const j=i+14
  const u=clamp((d-rand(i)*.055)/(.33+rand(j)*.25))
  if(u===0||u===1)continue
  const a=i*2.399+.13,dist=39+(1-(1-u)**3)*(69+110*rand(j+3))
  const x=dist*cos(a),y=dist*.68*sin(a)-22*u+u*u*50
  const size=(.42+rand(j+45)*.84)*sin(PI*u)**.52
  g.save();g.translate(x,y);g.rotate(a+sin(j)*u*3)
  g.scale(size,size)
  g.globalAlpha=1-S(u,.52,1)
  g.globalCompositeOperation='source-over'
  path(g,[[-11,1],[9,-4],[15,0],[-1,5]],i%4?'#d81c24':'#ff780f',1.25,'#ffc780')
  path(g,[[-11,1],[9,-4],[1,1]],'#ffdb80')
  path(g,[[1,1],[15,0],[-1,5]],'#ff493a')
  g.globalCompositeOperation='lighter';aura(g,[1,0],23,hot,.46)
  g.restore()
 }
 g.globalAlpha=.58*(1-S(d,.064,.305))
 const r=30+128*(1-(1-v)**3)
 for(let i=0;i<10;i++){
  const a=i*tau/10-.08,h=r*.68
  const pts=[[cos(a)*r,sin(a)*h],[cos(a+.57)*r,sin(a+.57)*h],[cos(a+.47)*r*.94,sin(a+.47)*h*.94]]
  path(g,pts,'#ff741051',1.1,'#ffad56')
 }
 g.restore()
}
