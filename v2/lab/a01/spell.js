// Dual Σ: two independently projected sources, one contact on the chest plate.
import {softLight} from '../../live/ambient.mjs'
import {add,clamp,smooth as S,tau,contact} from './pose.js'
const {cos,sin,PI}=Math
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const noise=i=>(Math.sin(i*37.184+2.3)*43758.54%1+1)%1
const unit=(a,r)=>[r*cos(a),r*sin(a)]
const rgba=(rgb,a)=>'rgba('+rgb+','+clamp(a)+')'
const red='255,35,20',gold='255,156,56',light='255,235,174'
export function aura(c,[x,y],r,rgb,k=1){
 if(k<=0||r<.2||softLight(c,x,y,r,rgb,k))return
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,rgba(rgb,k));g.addColorStop(.24,rgba(rgb,k*.64));g.addColorStop(.62,rgba(rgb,k*.18));g.addColorStop(1,rgba(rgb,0))
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function path(c,pts,ink,w=1,solid=null){
 c.beginPath();c.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
 if(solid){c.closePath();c.fillStyle=solid;c.fill()}
 if(ink){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}
}
function arc(c,x,y,r,a,b,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
}
function glint(c,x,y,r,k=1){
 const v=r*.145
 path(c,[[x-r,y],[x-v,y-v],[x,y-r*.8],[x+v,y-v],[x+r,y],[x+v,y+v],[x,y+r*.8],[x-v,y+v]],null,0,rgba(light,k))
}
function type(c,v,x,y,n,color){
 c.font='bold '+n+'px Georgia, "DejaVu Serif", serif';c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=color;c.fillText(v,x,y)
}
function sigma(c,x,y,r,k){
 // Outlined glyph avoids font metrics differences and survives phone scale.
 c.save();c.translate(x,y);c.scale(r,r)
 const pts=[[-.86,-.87],[.79,-.87],[.84,-.43],[.67,-.43],[.55,-.67],[-.37,-.67],[.29,-.01],[-.38,.63],[.55,.63],[.72,.35],[.90,.35],[.82,.86],[-.86,.86],[-.86,.7],[-.12,.02],[-.86,-.71]]
 path(c,pts,rgba(gold,k*.85),.08,rgba('255,246,207',k));c.restore()
}
function crystal(c,x,y,r,t,k){
 // Rotating octahedron. Depth-sorted facets alternate ruby and hot orange.
 const proj=([u,v,w])=>{
   const dx=u*cos(t)+w*sin(t),dz=w*cos(t)-u*sin(t),a=.51+.23*cos(t)
   const dy=v*cos(a)+dz*sin(a),d=dz*cos(a)-v*sin(a)
   const h=r*4/(4-d)
   return [x+dx*h,y+dy*h,d]
 }
 const pts=[[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,1.22,0],[0,-1.22,0]].map(proj)
 const faces=[]
 for(let i=0;i<4;i++)for(let j of [4,5]){
   let f=[pts[i],pts[(i+1)%4],pts[j]]
   faces.push({z:f.reduce((a,p)=>a+p[2],0),f,i:i+j})
 }
 for(const {z,f,i} of faces.sort((a,b)=>a.z-b.z)){
   path(c,f,rgba(z>0?light:red,k*(z>0?.94:.43)),z>0?1.35:.7,rgba(i%2?red:gold,k*(.09+.18*Math.abs(sin(i+z)))))
 }
}
function seal(c,o,r,t,k,power,dir){
 if(r<1||k<.01)return
 const [x,y]=o
 aura(c,o,r*2.35,red,.9*k);aura(c,o,r*1.35,red,k)
 c.save();c.globalAlpha=k
 arc(c,x,y,r*.79,0,tau,'#ff5538',3)
 arc(c,x,y,r*.79,0,tau,'#ffecd3',1.45)
 for(let i=0;i<8;i++){
   let a=t*.95*dir+i*PI/4
   arc(c,x,y,r,a,a+.48,'#ff8663',1.9)
   arc(c,x,y,r*1.023,a,a+.23,'#fff6d8',1.1)
   let [u,v]=add(o,unit(a,r))
   glint(c,u,v,i%2?2:4)
 }
 if(power>0){
   crystal(c,x,y,r*1.12,t*1.8*dir,power)
   for(let i=0;i<24;i++){
     let a=t*dir*-.32+i*PI/12
     path(c,[add(o,unit(a,r*1.14)),add(o,unit(a,r*(i%3?1.20:1.32)))],rgba(gold,power),i%3?.8:2)
   }
 }
 c.globalCompositeOperation='source-over'
 arc(c,x,y,r*.56,0,tau,rgba('122,4,10',.58*power),r*.27)
 c.beginPath();c.arc(x,y,.58*r,0,tau);c.fillStyle=rgba('177,16,10',.8*power);c.fill()
 c.globalCompositeOperation='lighter'
 sigma(c,x,y,r*.49,1);c.restore()
}
export function sources(p){
 const {t,hand,farHand,lift,open}=p
 const surge=S(t,1.25,2.7)*(1-S(t,3.8,4.22))
 return [
  {hand:farHand,o:add(farHand,[-8-13*lift,-27-8*open]),k:S(t,2,2.45)*(1-S(t,3.95,4.34)),r:33*surge,dir:-1},
  {hand,o:add(hand,[2+6*open+41*lift,-32-9*open+10*lift]),k:1-S(t,4,4.34)+S(t,5.1,5.85),r:26+13*surge,dir:1}
 ]
}
function gather(c,s,t){
 const {o,dir,k,r}=s
 // Seeds remain fixed in world space so the ribbons do not jump on replay.
 for(let i=0;i<45;i++){
   const j=i+(dir+1)*40
   const age=(t-(dir===1?1.01:1.74)-noise(j)*1.46)/(.58+noise(j+99)*.72)
   if(age<=0||age>=1)continue
   const a=PI*.5+dir*(noise(j+21)*PI-1.42)
   const at=f=>add(o,unit(a+dir*f*.84,(80+noise(j+33)*141)*(1-f*f)+6))
   const b=at(age),bright=sin(PI*age)*k
   path(c,[at(age-.045),b],rgba(i%3?red:gold,bright),1.2)
   aura(c,b,6,red,bright*.65);glint(c,...b,1+3*noise(j+3),bright)
 }
 for(let i=0;i<7;i++){
   const a=t*1.36*dir+i*tau/7, radius=r+13+9*cos(t*3+i)
   const x=o[0]+radius*cos(a),y=o[1]+radius*sin(a)
   const f=S(t,1.5,2.35)*(1-S(t,3.22,3.79))*k
   if(f<.01)continue
   c.save();c.translate(x,y);c.rotate(.28*sin(a))
   const e=7+2*sin(a),q=[0,1,2,3].map(n=>unit(n*PI/2+PI/4,e*1.42))
   c.globalCompositeOperation='source-over';path(c,q,rgba(gold,.9*f),.9,rgba('142,7,9',.9*f))
   c.globalCompositeOperation='lighter';aura(c,[0,0],16,red,.56*f)
   type(c,['7','2','+','5','×','4','3'][i],0,.4,12,rgba(light,f))
   c.restore()
 }
}
function ray(c,s,p){
 const {t,crest}=p
 const speed=(t-3.78)/(contact-3.78)
 if(speed<=0||t>contact+.38)return
 const bright=1-S(t,contact+.055,contact+.38)
 const tail=S(t,contact+.015,contact+.33),head=clamp(speed)
 const {o,dir}=s
 const mid=dir<0?[o[0]-5,crest[1]-59]:[o[0]+63,crest[1]-17]
 const point=(v,off=0)=>{
   const [x,y]=lerp(lerp(o,mid,v),lerp(mid,crest,v),v)
   const a=Math.atan2((mid[1]-o[1])*(1-v)+(crest[1]-mid[1])*v,(mid[0]-o[0])*(1-v)+(crest[0]-mid[0])*v)
   return [x-sin(a)*off,y+cos(a)*off]
 }
 const line=(n,f)=>Array.from({length:n+1},(_,i)=>{let v=tail+(head-tail)*i/n;return point(v,f(v))})
 const core=line(26,()=>0)
 for(let [w,rgb,k] of [[43,red,.09],[24,red,.29],[13,red,.6],[7,gold,.92],[3,light,1]])path(c,core,rgba(rgb,k*bright),w*bright+.01)
 for(let i=0;i<3;i++){
   const side=i%2?-1:1
   const braid=v=>side*sin(v*PI)*((i+1)*5+4*sin(27*v-t*24))
   const a=line(13,braid)
   path(c,a,rgba(i===2?red:gold,bright),1.2)
   for(let j=1;j<13;j+=2){
    path(c,[a[j-1],core[j*2],a[j+1]],rgba(red,bright*.8),.9,rgba(red,.26*bright))
   }
 }
 const tip=point(head)
 aura(c,tip,54,red,bright);aura(c,tip,23,gold,bright);glint(c,...tip,16,bright)
 for(let i=0;i<20;i++){
   let v=(noise(i+9)+t*2.5)%1
   if(v>head||v<tail)continue
   let x=point(v,(noise(i+19)-.5)*53*sin(v*PI))
   glint(c,...x,4*noise(i+22),bright)
 }
}
function shatter(c,p){
 const {impact:d,crest:o}=p
 if(d<0||d>1.45)return
 const flash=1-S(d,.02,.28),k=1-S(d,.01,.68)
 aura(c,o,228,red,flash*.88);aura(c,o,89,gold,k);aura(c,o,40,light,k)
 for(let i=0;i<12;i++){
   const a=PI*i/6+.13,r=(i%3?63:126)*k
   path(c,[add(o,unit(a-.65,13)),add(o,unit(a,r)),add(o,unit(a+.65,13))],null,0,rgba(i%3?gold:light,k*.8))
 }
 for(let j=0;j<2;j++){
   let r=(1-(1-clamp((d-j*.065)/.53))**3)*154
   if(r<1)continue
   c.save();c.translate(...o);c.scale(1,.79)
   for(let i=0;i<12;i++){
     const a=PI*i/6+d*.66+k*.16
     path(c,[unit(a,r),unit(a+.49,r)],rgba(j?gold:light,k*.73),1+2*k)
   }
   c.restore()
 }
 // Residual mathematical mark on the struck breastplate.
 const echo=S(d,.18,.28)*(1-S(d,.33,.72))
 if(echo>0){
   const radius=26+13*d
   c.save();c.globalAlpha=echo*.89;c.globalCompositeOperation='source-over'
   c.beginPath();c.arc(...o,radius,0,tau);c.fillStyle='#bd1b12';c.fill()
   c.globalCompositeOperation='lighter'
   arc(c,...o,radius,0,tau,'#ffe19f',2)
   sigma(c,...o,radius*.7,1);c.restore()
 }
 for(let i=0;i<80;i++){
   const a=noise(i+7)*tau,z=clamp(d/(.38+noise(i+177)*1.07))
   if(z===1)continue
   const r=(.26+.74*noise(i+67))*262*(1-(1-z)**3)
   const [x,y]=add(o,unit(a,r)),h=y+z*z*106
   const w=(1-z)*(2+noise(i+70)*10),spin=a+d*noise(i+14)*9
   c.save();c.translate(x,h);c.rotate(spin)
   const color=i%4===0?'106,255,124':(i%2?gold:red)
   if(i%3===0)glint(c,0,0,w*.7,1-z)
   else{
     path(c,[[-w,0],[0,-.3*w],[w*.73,0],[-w*.4,w*.51]],rgba(light,.55*(1-z)),.7,rgba(color,.84*(1-z)))
     path(c,[[-w,0],[0,-.3*w],[w*.73,0]],null,0,rgba(light,.65*(1-z)))
   }
   c.restore()
 }
}
export function backlight(c,p){
 const {t,impact}=p,sw=S(t,1.03,2.94)*(1-S(t,4.23,5.57)),flash=impact>=0?1-S(impact,0,.4):0
 c.save()
 const vignette=c.createRadialGradient(847,329,75,847,329,740)
 vignette.addColorStop(0,rgba('5,4,21',.04*sw));vignette.addColorStop(1,rgba('4,2,22',.45*sw))
 c.fillStyle=vignette;c.fillRect(0,79,1672,510)
 c.globalCompositeOperation='lighter'
 for(let {o,k} of sources(p)){
  c.save();c.translate(o[0],543);c.scale(.38,1.2);aura(c,[0,0],147,red,k*(.1+.63*sw));c.restore()
 }
 c.save();c.translate(819,561);c.scale(1,.16)
 aura(c,[0,0],219,red,.46*sw)
 for(let j=0;j<6;j++){
   let a=t*.55+j*PI/3
   arc(c,0,0,136,a,a+.86,rgba(gold,sw),5)
   arc(c,0,0,143,a,a+.63,rgba(red,sw),3)
 }
 c.restore()
 aura(c,p.crest,330,gold,flash*.5)
 c.restore()
}
export function magic(c,p){
 const {t}=p
 c.save();c.globalCompositeOperation='lighter'
 for(const s of sources(p)){
   const charge=S(t,1.28,2.64)*(1-S(t,3.86,4.35))
   gather(c,s,t)
   // Light cord runs from the actual palm into the conjugate seals.
   aura(c,s.hand,55,red,.4*s.k)
   path(c,[s.hand,s.o],rgba(gold,s.k*.87),2.3)
   if(charge>0){
     const u=s.o[0]-s.hand[0],v=s.o[1]-s.hand[1]
     const from=f=>add(s.hand,[u*f,v*f])
     const n=[-v*.09,u*.09]
     path(c,[s.hand,add(from(.45),n),s.o],rgba(red,s.k*.95),1.6)
     aura(c,from(.24),15,gold,s.k*.55)
   }
   glint(c,...s.hand,5,s.k)
   seal(c,s.o,s.r,tau*t/3,s.k,charge,s.dir)
   ray(c,s,p)
 }
 shatter(c,p)
 c.restore()
}
