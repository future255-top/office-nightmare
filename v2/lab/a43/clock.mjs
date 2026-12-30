// Both dials display the same local animation time, unrelated to turn length.
import {PI,cos,sin,tau,point,path,stroke,linear,arc,aura,glint,S} from '../../../docs/simulations/a37-jewels.mjs'
import {circle} from '../../../docs/simulations/a32-watch.mjs'
const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
const rgbHot=k=>'rgba(248,17,3,'+k+')'
export const brass='255,134,12'
const gold=(g,r)=>linear(g,-r,-r,r*1.6,r*2,'#95420c','#fca337','#fff6bf','#e3730c','#894315','#ffd25a','#fffce2','#743407')
export function hands(t){
 const s=42+Math.floor(t)+S(t%1,0,.065)
 const min=(10+s/60)/60
 return [(10+min)*tau/12,min*tau,s*tau/60]
}
function plate(make,cream){
 const c=make(256,256),g=c.getContext('2d')
 g.translate(128,128);g.scale(1.25,1.25)
 const back=g.createRadialGradient(-12,-7,4,0,0,100)
 const colors=cream?['#fff9d8','#ffedc5','#f3d9b3','#e5bb83','#916331']:['#843310','#511d06','#311500','#28140c','#712e08']
 colors.forEach((v,i)=>back.addColorStop([0,.31,.74,.92,1][i],v))
 circle(g,100,back,cream?'#6c3610':'#ffb02c',3)
 for(let i=0;i<60;i++){
  const a=i/60*tau,major=!(i%5)
  stroke(g,[point(a,major?84:90),point(a,96)],cream?'#331704':major?'#fff598':'#cd781e',major?4:1.55)
 }
 const shade=cream?'#331708':'#ffdf67'
 g.textBaseline='middle';g.textAlign='center'
 for(const [i,n] of hours.entries()){
  g.save();g.rotate(i*tau/12)
  g.fillStyle=shade;g.font='bold 23px "Liberation Serif",serif'
  g.fillText(n,0,-69,31);g.restore()
 }
 circle(g,50,null,cream?'#c29861':'#9a430e',1.45)
 circle(g,46,null,cream?'#fffade':'#c96e1d',.94)
 path(g,[[-95,-19],[-79,-53],[-41,-86],[1,-97],[42,-89],[-77,38]],'#fffcda17')
 return c
}
export function instruments(make){
 const base=[plate(make,false),plate(make,true)]
 return function dial(g,t,pocket,fx){
  const cream=!!pocket
  g.save()
  if(pocket){g.translate(139.5,815);g.rotate(.052);g.scale(.923,.979)}
  else{g.translate(706.5,388);g.rotate(.037);g.scale(.889,.905)}
  g.drawImage(base[Number(cream)],-102.4,-102.4,204.8,204.8)
  const heat=fx?.heat||0,spin=(fx?.spin||0)*tau
  if(heat){
   circle(g,96,rgbHot(.46*heat))
   arc(g,0,0,99,99,rgbHot(.97*heat),7)
  }
  const [h,m,s]=hands(t).map((v,i)=>v+spin*[1,3,7][i])
  for(const [angle,r,w] of [[h,60,8],[m,81,6.1]]){
   g.save();g.rotate(angle);g.scale(w,r)
   path(g,[[-.52,.11],[-.35,-.64],[-1,-.72],[0,-1],[1,-.72],[.35,-.64],[.52,.11]],cream?'#26110b':'#ffbf04')
   path(g,[[0,.11],[0,-1],[1,-.72],[.35,-.64],[.52,.11]],cream?'#55341b':'#fffad3')
   g.restore()
  }
  g.save();g.rotate(s)
  stroke(g,[[0,24],[0,-90]],cream?'#b3280c':'#ff6c11',2.1)
  g.translate(0,23);circle(g,4,cream?'#a42200':'#ff951c')
  g.restore()
  circle(g,12,gold(g,13),cream?'#3e1900':'#da5a07',2)
  circle(g,6,cream?'#73411e':'#ffef9a')
  if(!cream){
   g.globalCompositeOperation='lighter'
   aura(g,[0,0],106,brass,.162)
   for(const a of [h,m])aura(g,[sin(a)*58,-cos(a)*58],34,brass,.45)
  }
  g.restore()
 }
}
// A bevel catches the overhead lights as the bronze gears turn.
// The front and rear profiles project to different positions.
function wheel(g,r,n,angle,yaw,roll){
 const wid=tau/n
 g.save();g.rotate(roll);g.scale(r/100,r/100)
 const xScale=cos(yaw),dx=31*sin(yaw)
 const rim=Array.from({length:n},(_,i)=>[[0,78],[.18,78],[.29,99],[.68,99],[.77,78]].map(([k,a])=>{
  const [x,y]=point((i+k)*wid+angle,a)
  return [x*xScale,y]
 })).flat()
 const copper=linear(g,-60,-96,87,182,'#d87b28','#fff8bd','#ac5012','#ffb749','#ffd76c','#672906')
 const at=(x,r1,r2,s)=>{
  g.save();g.translate(x,0);g.scale(xScale,1)
  arc(g,0,0,r1,r1,s,r2)
  g.restore()
 }
 at(-dx,70,19,'#552113')
 for(let j=0;j<rim.length;j++){
  const a=rim[j],b=rim[(j+1)%rim.length]
  if((b[1]-a[1])*dx>0)continue
  const side=[a,b,[b[0]-dx,b[1]],[a[0]-dx,a[1]]]
  path(g,side,b[0]<a[0]?'#522512':'#ab4b09','#612306',.9)
 }
 for(let i=0;i<6;i++){
  const a=i*PI/3+angle,arm=[[-10,9],[-8,67],[7,67],[11,9]].map(([x,y])=>[(x*cos(a)-y*sin(a))*xScale,x*sin(a)+y*cos(a)])
  path(g,arm.map(([x,y])=>[x-dx*.58,y]),'#6c2a0a')
  path(g,arm,copper,'#762d09',2.4)
 }
 g.beginPath()
 g.moveTo(...rim[0]);for(const pt of rim.slice(1))g.lineTo(...pt)
 g.closePath()
 g.moveTo(57*xScale,0);g.ellipse(0,0,57*xScale,57,0,0,tau)
 g.fillStyle=copper;g.fill('evenodd');g.strokeStyle='#7a2c08';g.lineWidth=2;g.stroke()
 at(0,72,5,'#873708');at(0,74.5,2,'#ffec9c');at(0,59,2,'#ffdc61')
 at(0,20,19,copper);at(0,12,3,'#56230d')
 for(let j=0;j<n;j++){
  const i=j*5
  stroke(g,[rim[i+2],rim[i+3]],rim[i+2][1]>30?'#ffb451':'#fffbc8',4.2)
 }
 g.restore()
}
const pieces=[[-105,-97],[-94,-69],[-67,-41],[-36,-19],[14,20],[45,65],[68,80],[83,100]]
const split=[1.6,-1.7,.32,1.8,-1.4,.51,-1,1]
export function orrery(g,t){
 g.save();g.translate(877,269)
 const p=t*tau/12
 const dark=g.createRadialGradient(0,-29,46,0,0,252)
 dark.addColorStop(0,'#1c0c14c9');dark.addColorStop(.71,'#230f13d9');dark.addColorStop(1,'#29121600')
 g.fillStyle=dark;g.fillRect(-255,-225,510,429)
 // Offset from the dial so the rim and hour marks stay legible.
 for(const [x,y,r,n,a,yaw,tilt] of [[-234,-132,23,14,p*2,.68,-.44],[160,27,33,14,-2*p,-.57,.35],[180,-28,13,10,p*3,-.84,.17]]){
  g.save();g.translate(x,y+3.1*sin(3*p+x))
  aura(g,[0,0],r*1.7,brass,.163)
  wheel(g,r,n,a,yaw+.16*sin(2*p+x),tilt);g.restore()
 }
 g.scale(1,.65)
 g.rotate(.015*sin(2*p))
 const rad=PI/180
 for(const [i,[a,b]] of pieces.entries()){
  const hi=b*rad-PI/2,lo=a*rad-PI/2
  const zz=sin(i*1.91+3*p),r=262+split[i]*5+zz*2.7
  g.save()
  g.translate(3*zz,3*cos(i+3*p));g.rotate(.011*zz)
  const metal=linear(g,-141,-281,106,389,'#9b410d','#ffd978','#c9610b','#ffca59','#fff7a4','#ac440b','#ffd25f','#ffe79c')
  g.beginPath();g.arc(0,0,r-2,lo,hi);g.arc(0,0,r-42,hi-.019,lo+.018,true);g.closePath()
  g.fillStyle='#280c0585';g.fill()
  g.shadowColor='#ff6a08';g.shadowBlur=10
  arc(g,0,1,r+1,r+1,'#b75a0a',9,lo,hi)
  g.shadowBlur=0
  arc(g,0,5,r,r,'#74300a',10.5,lo,hi)
  arc(g,0,2,r,r,'#c6620b',9.5,lo,hi)
  path(g,[point(lo,r+4),point(lo,r-4),point(lo-.012,r-6),point(lo-.019,r+1)],'#ffb72b')
  arc(g,0,0,r,r,metal,7,lo,hi)
  arc(g,0,0,r+3,r+3,'#fff6b8',1.66,lo,hi)
  arc(g,0,0,r-7,r-7,'#ffb62e',1.2,lo,hi)
  arc(g,0,0,r-42,r-42,metal,2.1,lo+.018,hi-.019)
  for(let d=Math.ceil(a/3)*3;d<b;d+=3){
   if(d<=a+.58||d>=b-.48)continue
   const q=d*rad-PI/2
   stroke(g,[point(q,r-8),point(q,r-(d%15?13:18))],d%15?'#fcba50':'#fff9bf',d%15?1.13:2.56)
  }
  for(const d of [-90,-60,-30,60,90])if(d>a-3&&d<b+3){
   g.save();g.rotate(d*rad);g.font='bold 23px "Liberation Serif",serif'
   g.translate(0,-r+29);g.textAlign='center';g.textBaseline='middle'
   g.fillStyle='#71320c';g.fillText(hours[(d/30+12)%12],1,2,36)
   g.fillStyle='#ffdc82';g.fillText(hours[(d/30+12)%12],0,0,36)
   g.restore()
  }
  glint(g,point(i%2?hi:lo,r),8.2+4.4*cos(6*p+i),brass,.72)
  g.restore()
 }
 g.restore()
}
// A small floating dial marks the free hand. It is not a cast or a target.
export function palmDial(g,palm,t,heat=0){
 const p=t*tau/12
 const [x,y]=palm
 g.save();g.translate(x+6,y-31+2.4*sin(3*p));g.rotate(-.25+.06*cos(3*p))
 g.globalCompositeOperation='lighter'
 if(heat)aura(g,[0,0],72,'255,12,5',.57*heat)
 aura(g,[0,0],42,brass,.4);aura(g,[0,11],25,brass,.38)
 g.save();g.scale(1,.34)
 for(let i=0;i<2;i++){
  const r=i?32:42,a=p*(i?3:-2)
  arc(g,0,0,r,r,'#ff850b42',12,a,a+tau-.53)
  arc(g,0,0,r,r,heat>.5?'#ff1a04':'#ff950c',3,a,a+tau-.53)
  arc(g,0,0,r,r,'#fffccc',1.84,a,a+tau-.53)
  for(let j=0;j<20;j++){
   const k=a+j*tau/22
   stroke(g,[point(k,r-2),point(k,r+(j%3?2:6))],'#ffdd61',1.7)
  }
 }
 g.restore()
 for(let j=0;j<7;j++){
  const a=3*p+.894*j
  const px=49*cos(a),py=19*sin(a)
  path(g,[[px-2,py-2],[px-1,py+4],[px+3,py]],j%3?'#ffa530':'#fff694')
 }
 glint(g,[0,0],11+2*sin(12*p),brass)
 g.restore()
}
