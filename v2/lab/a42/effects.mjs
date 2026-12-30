import {S,W,N,add,point,path,stroke,aura,sin,cos,PI,zero,
 glint,line,arc,burst,gem,ice,rgb,curve,ribbon} from '../../../docs/simulations/a37-jewels.mjs'
import {drop,leaf} from '../../../docs/simulations/a39-water.mjs'
import {fire,spurt} from '../../../docs/simulations/a38-fire.mjs'
import {destination} from '../a41/motion.mjs'
import {land} from './descent.mjs'

export const hue=['43,202,255','255,62,47','255,135,18','67,255,158']
const hot='255,93,9'
// Split the two return paths even when both passives trigger together.
// Both arrive at the sole damage cue, never at the preceding block.
export function paths(a,plan){
 const list=[]
 for(const r of plan.rays){
  if(r.full&&a.strike.echo)list.push({r,ember:true})
  if(r.stop&&a.strike.reflected)list.push({r,ember:false})
 }
 return list
}
export function returns(g,a,p,plan,t,contact){
 const d=t-a.back
 if(!(a.strike.echo||a.strike.reflected)||t<a.impact||d>.59)return
 const target=contact?.core??p.hydra.crest
 for(const {r,ember} of paths(a,plan)){
  const from=contact?.shields?.[r.slot]??contact?.shield??destination(p,r).shield
  const u=S(t,a.impact+.065,a.back)
  const k=W(t,a.impact,a.impact+.12,a.back-.018,a.back+.08)
  const side=r.lane-1
  const fn=q=>curve(from,target,q,side*33+(ember?-39:16),ember?-129:-82)
  const c=fn(u),color=ember?hot:ice
  const dd=u+S(d,0,.196)*.62
  const dir=Math.atan2(c[1]-fn(u-.006)[1],c[0]-fn(u-.006)[0])
  if(ember){
   for(const j of [-1,0,1]){
    ribbon(g,q=>add(fn(q),[0,j*15*sin(q*PI)*sin(11*q+t*7)]),dd,j?4:14,j?'255,187,26':hot,.53)
   }
   if(k>.001)fire(g,c,24*k,t,1,dir+1.57)
  }else{
   ribbon(g,fn,dd,10,'16,140,255',.5)
   for(const j of [-1,1]){
    const rail=q=>add(fn(q),point(dir+1.571,j*17*sin(q*PI)))
    ribbon(g,rail,dd,2.4,ice,.32)
   }
   gem(g,c,27*k,t*10,dir+1.571)
  }
  glint(g,c,27*k,color,k)
 }
 if(a.strike.echo)spurt(g,target,d,131,25,.489)
 if(a.strike.reflected)burst(g,target,d,147,32,ice,.48)
 if(d>=0&&d<=.374){
  g.save();g.globalCompositeOperation='lighter'
  const k=1-S(d,.012,.347),c=a.strike.echo?hot:ice
  for(const z of [-1,1]){
   const r=(1-k)*96+25
   arc(g,...target,r,r*.75,rgb(c,k),2.7,z*1.57-.65,z*1.57+.56)
  }
  aura(g,target,136,c,.49*k);g.restore()
 }
}
// A brief trail stays at the position of the original spell on impact.
// It never follows a falling hand or flies to another actor as a new cast.
export function fragments(g,id,c,d){
 if(d<0||d>.72)return
 const color=hue[id],v=1-S(d,.018,.287)
 g.save();g.translate(...c)
 if(v){
  aura(g,zero,64,color,.69*v)
  if(id===0)gem(g,zero,28*v,14*d,-.36*d)
  if(id===1){
   for(let j=0;j<8;j++){
    const a=PI*j/4+.63*d
    arc(g,0,0,25*v+38*d,25*v+38*d,rgb(color,v),3,a,a+.63*v)
   }
  }
  if(id===2)fire(g,zero,23*v,d,1,.14)
  if(id===3)drop(g,zero,15*v,d,true)
 }
 for(let j=0;j<(id===1?10:17);j++){
  const t=d-.089*N(j+113)
  if(t<=0)continue
  const u=Math.min(1,t/(.38+N(j+4)*.249)),k=1-S(u,.318,1)
  if(!k)continue
  const a=2.399*j+N(j+9)*.3,m=(1-(1-u)**2)*(.54+N(j)*.67)
  const [x,y]=point(a,63*m+6)
  const loc=[x,y*.68+([93,81,-136,89][id])*u*u-17*m]
  g.save();g.translate(...loc);g.globalAlpha*=k
  aura(g,zero,18,color,.41)
  if(id===0){
   g.rotate(a+5*u)
   path(g,[[-5,4],[0,-13],[6,0],[-1,8]],'#008eff','#b8faff',1.31)
   path(g,[[0,-13],[6,0],[-1,8]],'#77f9ff')
  }else if(id===1){
   g.rotate(.63*sin(a)*u)
   g.font='bold 17px "DejaVu Serif",serif';g.textAlign='center'
   g.strokeStyle='#9f1621';g.lineWidth=3.5;g.fillStyle='#ffe9c9'
   const c='Σπ02+71Δ09'[j];g.strokeText(c,0,0);g.fillText(c,0,0)
  }else if(id===2){
   g.rotate(.38*sin(7*u+j))
   path(g,[[0,5],[4,0],[0,-15],[-3,0]],j%2?'#ff7641':'#ffe076')
   stroke(g,[[0,2],[0,-5]],'#fff9cd',1.8)
  }else if(j%3)drop(g,zero,4+4*N(j),u,false)
  else leaf(g,zero,9,a+u*5,t)
  g.restore()
 }
 g.restore()
}
export function settle(g,x,id,t){
 if(t<land||t>land+.55)return
 const u=(t-land)/.55,k=(1-u)**1.85
 const dx=[-24,-25,-14,22][id],color=hue[id]
 g.save();g.translate(x+dx,564)
 g.globalAlpha*=k;g.globalCompositeOperation='lighter'
 for(let i=0;i<19;i++){
  const r=(42+N(i)*86)*(1-(1-u)**3)
  const y=-(16+49*N(i+42))*4*u*(1-u)
  const pos=[(i%2?1:-1)*r,y]
  const end=add(pos,[i%2?-6:6,2-5*u])
  stroke(g,[end,pos],i%3?'#ffeecc':rgb(color,1),2.68)
  if(i%3===0)glint(g,pos,11,color)
 }
 g.scale(1,.129)
 const radius=29+123*(1-(1-u)**2)
 arc(g,0,0,radius,radius,rgb(color,.66),5.5)
 arc(g,0,0,radius*.9,radius*.9,'#ffecdb',2.45)
 aura(g,zero,radius*1.4,color,.7)
 g.restore()
}
