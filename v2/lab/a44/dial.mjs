// The attacking clock is a projection. Never change the time on either
// of the physical clocks, or rotate the hand held by the character.
import {PI,cos,sin,tau,N,S,W,arc,stroke,linear,path,point,glint,line,add,inter,aura,rgb,zero}
 from '../../../docs/simulations/a37-jewels.mjs'
import {brass} from '../a43/clock.mjs'
import {fly,drive,launch,lock} from './motion.mjs'

const hot='255,72,5',red='253,29,12',ivory='#fff6cd'
const romans=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
const gold=g=>linear(g,-73,-77,137,156,'#ffd670','#fffbb4','#e76505','#fff4bd','#ffc034','#a74303','#ffe78e')
function disk(g,o,r,c){
 g.beginPath();g.arc(...o,r,0,tau);g.fillStyle=c;g.fill()
}
function wedge(g,a,b,r,R,col){
 g.beginPath();g.arc(0,0,R,a,b);g.arc(0,0,r,b,a,true);g.closePath();g.fillStyle=col;g.fill()
}
// Twisting light rails follow the centre of the released dial. Use its
// launch history, so a moving wrist cannot pull the trail off-course.
function contrail(g,route,d,late){
 if(d<launch||d>-.018)return
 const u=S(d,launch,lock),v=S(d,launch+.141,-.03)
 const env=W(d,launch,launch+.056,lock,-.041)
 if(u<=v||!env)return
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=env
 for(const sign of [-1,0,1]){
  const at=z=>{
   const q=v+z*(u-v),c=route.path(q)
   const theta=q*8-5*d
   return add(c,[sign*17*sin(theta),sign*(28+23*q)*cos(theta)])
  }
  const pts=Array.from({length:26},(_,j)=>at(j/25))
  const L=[],R=[]
  for(let j=0;j<pts.length;j++){
   const h=pts[j],angle=Math.atan2(at(j/25+.004)[1]-h[1],at(j/25+.004)[0]-h[0])+PI/2
   const w=(sign?4:18)*(j/25)**1.17
   L.push(add(h,point(angle,w)));R.push(add(h,point(angle,-w)))
  }
  path(g,[...L,...R.reverse()],sign?'#ffb03d81':late?'#ff260577':'#ff751751')
  line(g,pts,late?hot:brass,sign?1.38:3.47)
  for(let n=0;n<10;n++){
   const i=n+sign*40,z=N(i),a=at(z)
   const dx=(N(i+14)-.5)*61*(1-z),dy=(N(i+22)-.5)*119*(1-z)
   const loc=add(a,[dx,dy])
   stroke(g,[loc,add(at(z+.043),[dx,dy])],rgb(brass,.46+z*.51),1.2+2*N(i+2))
  }
 }
 g.restore()
}
// The narrow outer lip, bevel and enamel are split at the same hour.
function hour(g,j,b,phase,metal,late){
 const mid=-PI/2+j*PI/6
 const lo=mid-PI/12+.009,hi=mid+PI/12-.009
 const side=j%2?-1:1
 g.save()
 if(b){
  const k=b*(19+N(j+1)*45)
  const offset=point(mid+side*.36,k)
  g.translate(offset[0],offset[1]+35*b*b)
  const pivot=point(mid,72)
  g.translate(...pivot);g.rotate(b*side*(.35+N(j+5)*.8));g.translate(-pivot[0],-pivot[1])
  g.globalAlpha*=1-b*b
 }
 wedge(g,lo,hi,55,83,late?'#6c090bee':'#4e1704ed')
 wedge(g,lo,hi,74,81,metal)
 arc(g,0,0,82,82,ivory,1.8,lo,hi)
 arc(g,0,0,77,77,'#944008',1.8,lo,hi)
 arc(g,0,0,72,72,late?'#ff622a':'#ffc138',1.25,lo,hi)
 arc(g,0,0,54,54,'#ffc347',1.8,lo,hi)
 const main=!(j%3)
 for(let m=-2;m<=2;m++){
  const a=mid+m*PI/30
  stroke(g,[point(a,m?48:43),point(a,52)],m?'#fdaa54':'#fffad2',m?1.17:2.56)
 }
 if(main){
  const a=mid+.066
  path(g,[point(mid-.071,81),point(mid,91),point(a,81),point(mid,76)],'#be5109','#fff1ad',1.4)
  path(g,[point(mid-.071,81),point(mid,91),point(mid,76)],ivory)
  glint(g,point(mid,85),9+4*sin(phase+j),brass,.89)
 }
 g.rotate(j*PI/6)
 g.fillStyle=main?ivory:'#ffd375'
 g.font='bold '+(main?19:14)+'px "Liberation Serif",serif'
 g.textAlign='center';g.textBaseline='middle'
 g.fillText(romans[j],0,-63,28)
 g.restore()
}
function face(g,flight,d,route,late){
 const {c,charge,radius,transit,stretch}=flight
 const k=S(d,-.72,-.587),b=S(d,.005,.319)
 const tilt=.34+.29*charge+.33*transit-.07*stretch
 const yaw=-.25*(1-transit)
 const rate=charge*.77+transit*2.7+stretch*.44
 const color=late?hot:brass
 g.save();g.globalAlpha*=k
 g.translate(...c);g.rotate(yaw);g.scale(radius/83,tilt*radius/83)
 const metal=gold(g)
 aura(g,zero,142,color,.69*(1-b))
 if(b<1){
  g.save();g.globalAlpha*=1-S(d,.008,.135)
  const back=g.createRadialGradient(0,0,5,0,0,70)
  back.addColorStop(0,'#ffb432c0')
  back.addColorStop(.39,late?'#ae1824b9':'#b5400bca')
  back.addColorStop(.88,'#281017e9')
  disk(g,zero,78,back)
  const sweep=route.skew-.13-(1-S(d,-.59,drive))*tau
  wedge(g,sweep-1.4,sweep,9,47,'#ff742686')
  for(let j=0;j<8;j++){
   const a=j*PI/4-rate*.39
   const knots=Array.from({length:4},(_,i)=>point(a+i*PI/2,36))
   stroke(g,[...knots,knots[0]],'#ffba4b72',.83)
  }
  arc(g,0,0,33,33,'#f8ce74b0',1.1)
  g.rotate(sweep)
  path(g,[[-12,-2],[31,-4],[43,0],[31,4],[-12,2]],late?'#ff6926':'#ffcb36',ivory,1.6)
  g.restore()
 }
 g.save();g.rotate((transit-1)*1.12-.29*(1-charge))
 for(let i=0;i<12;i++)hour(g,i,b,rate,metal,late)
 g.restore()
 g.globalAlpha*=1-b
 g.globalCompositeOperation='lighter'
 for(let i=0;i<(late?4:3);i++){
  const a=rate+i*tau/(late?4:3),r=90+i%2*4
  const stop=a+(late?1.15:1.55)
  arc(g,0,0,r,r,rgb(late?red:brass,.43),8,a,stop)
  arc(g,0,0,r,r,late?'#ff7340':'#ffed82',1.8,a,stop)
  glint(g,point(stop,r),11,brass,.96)
 }
 g.restore()
}
// A single faceted minute hand extends along its own axis. Its tip and
// the contact use the identical world point on the impact frame.
function needle(g,f,d,late){
 const {c,tip,radius,stretch}=f
 const k=W(d,-.59,-.309,.008,.14)
 if(!k)return
 const length=Math.hypot(tip[0]-c[0],tip[1]-c[1])
 const theta=Math.atan2(tip[1]-c[1],tip[0]-c[0])
 const size=radius/79*(late?1.16:1),color=late?red:brass
 g.save();g.globalAlpha*=k;g.translate(...c);g.rotate(theta)
 const w=12*size+4*stretch,len=length,blade=len-.24*len
 if(stretch>.001){
  const extent=Math.max(0,1-S(d,.016,.105))*stretch
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=extent
  for(const z of [-1,1]){
   const a=z*(late?27:18)
   const end=[len*.91,a*.9]
   path(g,[[6,0],[len*.55,a*1.7],[len,0]],rgb(color,.42))
   line(g,[[len*.29,.9*a],[len*.66,1.27*a],end],late?hot:brass,2.38)
  }
  g.restore()
 }
 const outline=[[-23*size,0],[-13*size,-7*size],[5,-3*size],[blade,-w*.49],[blade*.94,-w],[len,0],
  [blade*.94,w],[blade,w*.49],[5,3*size],[-13*size,7*size]]
 g.save();g.shadowBlur=14;g.shadowColor=late?'#ff2100':'#ff8300'
 path(g,outline,late?'#f73305':'#eb6809','#fff299',2);g.restore()
 path(g,[[0,0],[blade,-w*.49],[blade*.94,-w],[len,0]],'#ffffeb')
 path(g,[[0,0],[blade,w*.49],[blade*.94,w],[len,0]],late?'#fc3f13':'#ffb019')
 path(g,[[blade*.72,0],[blade,-w*.44],[len*.896,0],[blade,w*.44]],'#8f2d13','#fff5a9',1.35)
 line(g,[[6,0],[len,0]],color,2.28+stretch)
 disk(g,zero,10*size,gold(g));disk(g,zero,6*size,'#a33905')
 glint(g,zero,15+19*stretch,color,.9);glint(g,[len,0],13+14*stretch,brass,k)
 g.restore()
}
export function pressureDial(g,k,time,route,d,late){
 if(d<-.72||d>.324)return
 const f=fly(k,time,route,d,late)
 const hi=late?hot:brass
 const glow=W(d,-.72,launch-.04,launch+.01,launch+.2)
 if(glow){
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=glow
  aura(g,k.palm,67,hi,.72)
  aura(g,k.core,65,hi,.42)
  for(let i=0;i<20;i++){
   const w=(d*3.47+N(i+57)+4)%1
   const p=add(route.source??k.palm,[sin(5*w+i)*(w*48+4),15-86*w+N(i)*31])
   stroke(g,[p,add(p,[4*sin(w+i),-7])],rgb(hi,sin(w*PI)),2.35)
  }
  g.restore()
 }
 contrail(g,route,d,late)
 face(g,f,d,route,late)
 needle(g,f,d,late)
}
