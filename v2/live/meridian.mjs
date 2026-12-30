// The dial is a single seal. Twelve counter-rotating hour marks lock,
// fold into the shot and fracture at the boss, even with zero allies.
import {S,W,add,point,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,
 glint,line,arc,curve,ribbon} from '../../docs/simulations/a37-jewels.mjs'
import {centre} from '../../docs/simulations/a35-spell.mjs'
import {release,hit} from '../../docs/simulations/a35-action.mjs'
const ruby='255,24,46',amber='255,138,21',gold='255,192,60'
function needle(g,o,h,r,bright){
 g.save();g.translate(...o);g.rotate(h)
 const p=[r,0],a=[-r*.41,-r*.216],b=[-r*.72,0],c=[a[0],-a[1]]
 path(g,[p,a,b,c,p],bright?'#ffcd54':'#f53124','#ffed95',1.45)
 path(g,[p,b,c],bright?'#e6530e':'#8c0016')
 stroke(g,[b,p],'#ffffd3',1.45)
 g.restore()
}
export function zodiac(g,p,a,t){
 const k=W(t,.205,1.214,2.184,hit+.035)
 if(k<=0)return
 const c=centre(p.chronos,t,a),dest=p.hydra.crest,u=S(t,release,hit)
 const o=curve(c,dest,u,69,-32)
 const stop=S(t,1.19,1.983),snap=W(t,1.79,2.066,2.106,2.237)
 const r=(262+211*S(t,.241,1.47)+18*a.power)*(1-.19*snap)*(1-u)
 if(r<.1)return
 g.save();g.globalAlpha*=k
 for(const d of [-1,1]){
  const h=d*(t*2.35*(1-stop)+stop*PI*2)
  const proj=q=>add(o,[r*cos(q),r*(.205*sin(q)+d*.154*cos(q))])
  const color=d>0?amber:ruby
  const loop=Array.from({length:61},(_,j)=>proj(j*tau/60))
  line(g,loop,color,2.7)
  const band=Array.from({length:61},(_,j)=>{
   const [x,y]=loop[j];return [o[0]+(x-o[0])*.94,o[1]+(y-o[1])*.94]})
  stroke(g,band,'#ffb44a',1.7)
  for(let i=0;i<30;i++){
   const q=h+i*tau/30,pt=proj(q)
   const f=i%5===0
   if(Math.abs(pt[0]-o[0])<121*(1-u))continue
   const theta=Math.atan2(pt[1]-o[1],pt[0]-o[0])
   stroke(g,[pt,add(pt,point(theta,f?30:10))],f?'#fff5b4':'#ffb455',f?4:2)
   if(f){
    const l=add(pt,point(theta,36*(1-u)))
    needle(g,l,theta+PI*(1-snap),32*(1-u),d===1)
    glint(g,l,21+snap*10,color,.76)
   }
  }
  for(const side of [0,PI]){
   const f=z=>proj(h+side+d*1.6*(z-1))
   ribbon(g,f,1,7+2*a.power,color,1)
   glint(g,f(1),36,color)
  }
 }
 if(snap>0){
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=snap
  aura(g,o,184,ruby,.42);flash(g,o,8,'#fffbc1',62);g.restore()
 }
 g.restore()
}
export function toll(g,p,a,t){
 const dt=t-hit
 if(dt<0||dt>=.712)return
 const o=p.hydra.crest,k=1-S(dt,.149,.691),v=1-(1-dt/.712)**3
 g.save();g.globalAlpha*=k
 for(const d of [-1,1]){
  const r=(83+v*(492+29*a.power))*(d>0?1:.87)
  g.save();g.translate(...o);g.rotate(.108*d);g.scale(1,.27)
  for(const [color,w] of [['#f529254a',24],['#ffb938bf',8],['#fff6b8',3]])
   arc(g,0,0,r,r,color,w)
  g.restore()
  for(let j=0;j<12;j++){
   const h=(j+.37)*PI/6+dt*.56*d
   const q=add(o,[r*cos(h),r*(.273*sin(h)+d*.114*cos(h))])
   needle(g,q,h+dt*6,24*k,d>0)
  }
 }
 g.restore()
}
