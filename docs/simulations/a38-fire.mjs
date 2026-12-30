// Ember's fire has an opaque, faceted body with a separate additive corona.
// Positions are in R2.1 units, and every particle is a function of its age.
import {S,W,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,
  zero,rgb,glint,line,arc,curve} from './a37-jewels.mjs'
export {S,W,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,
  zero,rgb,glint,line,arc,curve}
import {economical,hotRing} from '../../v2/live/ambient.mjs'
import {tongue,ash} from '../../v2/live/fire-plates.mjs'
export const red='255,29,2',flame='255,81,1',gold='255,164,9',sun='255,222,107'
export function shine(g,p,r,k=1){
 if(r<.1||k<.002)return
 g.save();g.globalCompositeOperation='lighter'
 aura(g,p,1.56*r,red,.68*k);aura(g,p,r,flame,.58*k);aura(g,p,.51*r,gold,.52*k)
 g.restore()
}
export function sparkle(g,p,r,aspect=1){
 if(r<.125)return
 g.save();g.globalCompositeOperation='lighter'
 aura(g,p,1.33*r,flame,.84);flash(g,p,r,'#ffd13c',aspect)
 g.translate(...p);g.rotate(PI/4)
 flash(g,zero,r*.57,'#ffb53d',1.25)
 flash(g,zero,r*.267,'#ffffff')
 g.restore()
}
export function fire(g,o,r,t,grade=1,tilt=0,sheet=null,baking=false){
 if(r<.36)return
 const hot=grade===2
 g.save();g.translate(...o);g.rotate(tilt);g.scale(r,r)
 g.lineJoin='round'
 if(!baking)shine(g,[0,-.6],1.68)
 if(sheet){tongue(g,sheet,t,hot);g.restore();return}
 // Curved fronts with sharp tips. The back tongues lead the illuminated fold.
 for(const j of [0,1,2,3,4]){
  const side=[-1,1,1,-1,1][j],h=[1.43,1.68,2.4,1.61,1.88][j]
  const u=t*6.7+j*2.39,x=[-.46,.48,-.035,-.33,.16][j]
  const lean=.17*sin(u*(baking?2/3:.71))+side*(j===2?-.21:.26)
  const width=[.42,.47,.59,.409,.362][j]
  const c=[x*.265,.64],P=[x+lean,-h-.209*sin(u)]
  const q=(dx,y)=>[x*.78+side*dx,y]
  const b=q(-width,.17),d=q(-width*.78,-.29),e=q(.091+.132*cos(u),-.866)
  const f=q(-width*.86+.137*sin(u),-h*.682),b2=q(width*.951,.023)
  const m=q(width,-.418),l=q(width*.46+.106*sin(u+.54),-.844)
  const n=q(.14,-h*.67),z=q(.019,-.153)
  path(g,[c,b,d,e,f,P,n,l,m,b2],linear(g,0,.7,0,-h-.74,'#ffcf25','#ff7500','#f33103','#9d1112'),j<3?'#ff8b1e':'#ffb323',.027)
  path(g,[c,b,d,e,z],j<2?'#ff6304':'#ffac07')
  path(g,[c,n,l,m,b2],j<2?'#f74005':'#ff7b05')
  path(g,[c,z,l,b2],hot?'#fff9a4':'#ffdf23')
  path(g,[c,d,e,z],j===2?'#fffbc9':'#ffe236')
  path(g,[e,f,P,n],j<2?'#ff6005':'#ff970e')
  path(g,[e,P,n],j===4?'#ffe327':'#ffcc11')
  stroke(g,[c,b2,m,l,n,P],j===2?'#fff7a4':'#ffbd23',.022)
 }
 path(g,[[-.55,.29],[-.16,-.05],[-.237,-.684],[.108,-1.272],[.088,-.625],[.426,-.203],[.36,.38],[0,.68]],hot?'#fffae9':'#fffd91')
 path(g,[[0,.643],[-.278,.139],[.05,-.602],[.257,.05]],'#ffffff')
 g.globalCompositeOperation='lighter'
 aura(g,[0,.28],.942,hot?'181,213,255':gold,.835)
 if(hot)flash(g,[0,.148],.55,'#ffffff')
 g.restore()
}
export function flicker(g,o,w,h,t,n=19,speed=1,sheet=null,baking=false){
 if(w<.24||h<1)return
 if(sheet){ash(g,sheet,o,w,h,t,speed,n);return}
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<n;i++){
  const a=((N(i+21)+t*speed*(baking?1:.67+N(31+i)*.86))%1+1)%1
  const p=[o[0]+w*((2*N(i+34)-1)*(.51+a*.66)+.144*sin(i+6*a)),o[1]-h*a]
  const size=(1.34+N(17+i)*3.54)*sin(PI*a)
  const q=add(p,[size*sin(i),-size*2.5])
  stroke(g,[p,q],i%4?'#ff7e0f':'#ffda56',size*.84)
  if(i%4===0)flash(g,p,size*1.67,'#ffca21')
  aura(g,p,3.8*size,flame,.6)
 }
 g.restore()
}
// A trail has 25 samples regardless of the caster. Its five nested colours
// share the same centreline and normals. Never retain the current origin.
const trail=new Float64Array(25*4)
const widths=[2.24,1.32,.82,.428,.14]
const tints=['#ae14023d','#e72902a4','#f95804e8','#ffba18f3','#ffe675']
export function strip(g,F,progress,width,t,span=.43,white=false){
 const lo=Math.max(0,progress-span),hi=Math.min(1,progress)
 if(lo>=hi||width<=0)return
 const pairs=trail
 for(let i=0;i<=24;i++){
  const f=i/24,u=lo+(hi-lo)*f,p=F(u)
  const [x,y]=F(u-.001),[a,b]=F(u+.001)
  const n=Math.atan2(b-y,a-x)+PI/2
  const ramp=Math.max(.006,Math.sin(f*1.69)**1.89)
  const flick=.86+.091*sin(u*55-t*23)+.071*sin(u*31-t*33)
  const j=i*4,r=ramp*width*flick
  pairs[j]=p[0];pairs[j+1]=p[1]
  pairs[j+2]=cos(n)*r;pairs[j+3]=sin(n)*r
 }
 g.save();g.globalCompositeOperation='lighter'
 for(let layer=0;layer<5;layer++){
  const w=widths[layer]
  g.beginPath()
  g.moveTo(pairs[0]+pairs[2]*w,pairs[1]+pairs[3]*w)
  for(let j=4;j<=96;j+=4)g.lineTo(pairs[j]+pairs[j+2]*w,pairs[j+1]+pairs[j+3]*w)
  for(let j=96;j>=0;j-=4)g.lineTo(pairs[j]-pairs[j+2]*w,pairs[j+1]-pairs[j+3]*w)
  g.closePath();g.fillStyle=layer===4&&white?'#fffad9':tints[layer];g.fill()
 }
 g.restore()
}
export function arrow(g,o,r,d,wide=false){
 if(r<.3)return
 g.save();g.translate(...o);g.rotate(d);g.scale(r,r*(wide?1.26:1))
 const point=[1.524,0],up=[-.64,-.52],down=[-.64,.52],c=[-.21,0],back=[-1.6,0]
 shine(g,[0,0],1.14)
 path(g,[point,up,c,down], '#ff5700','#ffb737',.06)
 path(g,[point,up,c],'#ffb009')
 path(g,[point,c,down],'#e53600')
 path(g,[point,[.007,-.19],c,[.007,.19]],'#fff9a6')
 path(g,[back,[-.11,-.109],[.69,0],[-.11,.109]],'#fff4b1')
 stroke(g,[up,point,down],'#fffabf',.03)
 g.restore()
}
const fragmentSeeds=[],debris=[]
function seed(i){
 const f=N(i+617),d=2.4*i+N(i+34)*.341
 return {f,d,x:cos(d),y:sin(d),radius:.343+.841*N(i+70)}
}
export function spurt(g,o,dt,r,count=31,span=.52){
 if(dt<0||dt>span)return
 if(economical(g)&&count>18)count=Math.ceil(count*.61)
 const v=dt/span,k=(1-v)**1.21
 if(k<.0005)return
 g.save();g.translate(...o);g.globalAlpha*=k
 shine(g,zero,r*(.42+.5*k),k)
 // Keep all individual trajectories, with one filled path per colour.
 const scale=r*(1-(1-v)**3),fall=r*.365*v*v,len=1.17+k*4.9
 for(let i=0;i<count;i++){
  const z=fragmentSeeds[i]??=seed(i),part=debris[i]??={}
  const distance=scale*z.radius,rotation=z.d+v*(z.f-.5)*2
  const size=Math.max(1,r*.029)*(.4+z.f*1.44)
  part.x=distance*z.x;part.y=distance*z.y*.899+fall
  part.dx=size*cos(rotation);part.dy=size*sin(rotation)
 }
 for(let layer=0;layer<4;layer++){
  g.beginPath()
  for(let i=0;i<count;i++){
   if(layer<2?i%2!==layer:2+Number(i%4===0)!==layer)continue
   const {x,y,dx,dy}=debris[i]
   const back=layer<2?len:len*.648
   g.moveTo(x+len*.65*dx,y+len*.65*dy)
   g.lineTo(x-dy,y+dx)
   g.lineTo(x-back*dx,y-back*dy)
   if(layer<2)g.lineTo(x+.24*dx+dy,y+.24*dy-dx)
   g.closePath()
  }
  g.fillStyle=['#ffb30c','#ff7504','#ffe361','#ffffff'][layer]
  g.fill()
 }
 g.globalCompositeOperation='lighter'
 aura(g,zero,r*.651,gold,.784*k)
 const lineLength=r*1.23*k
 flash(g,zero,lineLength*.21,'#ffd775',6.82)
 g.restore()
 sparkle(g,o,r*.66*k*k,1.37)
}
export function emberRing(g,x,y,w,k,t){
 if(w<.4||k<.001)return
 g.save();g.globalAlpha*=k;g.translate(x,y);g.scale(1,.129)
 g.globalCompositeOperation='lighter'
 if(hotRing(g,w,t)){g.restore();return}
 aura(g,zero,w*1.42,red,.75)
 for(let i=0;i<5;i++){
  const theta=1.2566*i+t*.9
  arc(g,0,0,w,w,'#ff5109',10,theta,theta+1.151)
  arc(g,0,0,w*.931,w*.931,'#fef270',4.2,theta-.213,theta+.81)
  for(let n=0;n<3;n++){
   const h=theta+(.08+n*.371)
   const z=point(h,w)
   path(g,[point(h,w*.74),point(h-.064,w),point(h,w*1.141),point(h+.064,w)],n===0?'#ffcd59':'#ff6616')
   aura(g,z,.182*w,flame,.86)
  }
 }
 g.restore()
}
