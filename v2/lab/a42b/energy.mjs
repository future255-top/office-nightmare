import {S,W,N,add,inter,path,stroke,linear,cos,sin,PI,aura,rgb,arc,line,glint,burst,clamp,tau} from '../../../docs/simulations/a37-jewels.mjs'
import {rest} from './motion.mjs'

const acid='103,255,37',green='24,244,101',gold='255,152,17',origin=[0,0]
const cracks=[
 [[0,0],[-10,-7],[-8,-19],[-21,-25],[-25,-31],[-42,-35]],
 [[0,0],[4,10],[-3,14],[1,24],[-6,34],[-1,52]],
 [[-8,-19],[1,-26],[-1,-30],[6,-31]],
 [[1,1],[9,-4],[20,-2],[27,-12],[35,-14],[44,-33]],
 [[5,9],[20,12],[23,22],[37,25],[57,8]],
 [[-5,13],[-12,8],[-19,14],[-29,11],[-46,20],[-60,-1]],
 [[-21,-25],[-29,-15],[-38,-15],[-45,-4]]
]
function broken(g,P,v,heat,r){
 const n=v*(P.length-1)
 if(n<=0)return
 const i=Math.floor(n),p=P.slice(0,i+1)
 if(i<P.length-1)p.push(inter(P[i],P[i+1],n-i))
 stroke(g,p,'#011e11',r*3.4)
 stroke(g,p,'#1c5426',r*1.61)
 if(heat>.001){
  g.save();g.globalAlpha*=heat;line(g,p,acid,r)
  if(v<1)glint(g,p.at(-1),r*9,acid,.8)
  g.restore()
 }
}
export function rupture(g,t,c){
 g.save();g.translate(901,278);g.lineJoin='miter'
 const k=W(t,.16,.54,.91,1.31),pulse=k*(.7+.3*sin(24*t))
 const plate=[[-35,-21],[34,-21],[31,12],[0,38],[-30,10]]
 path(g,plate,rgb('3,21,24',.86*S(t,.59,1.18)))
 g.globalCompositeOperation='lighter'
 aura(g,origin,98,green,.14*(1-c.spent)+pulse*.71)
 g.globalCompositeOperation='source-over'
 for(const [i,p] of cracks.entries())broken(g,p,S(t,.226+i*.045,.449+i*.059),k,2.38-i*.121)
 g.globalCompositeOperation='lighter'
 glint(g,origin,76*pulse,acid,.75*k)
 for(const j of [0,1,2]){
  const pos=[[-90,-18],[75,-19],[84,29]][j]
  const u=W(t,.54+j*.033,.69+j*.056,.81+j*.088,1.15+j*.103)
  glint(g,pos,43*u,green,.63)
  g.save();g.globalCompositeOperation='source-over'
  aura(g,pos,32,'0,20,25',.97*S(t,.85+j*.065,1.29+j*.091));g.restore()
 }
 g.restore()
}
function chip(g,p,w,spin,yaw,glow=1,warm=false){
 g.save();g.translate(...p);g.rotate(spin)
 const a=[0,-w],b=[w*(.18+.41*Math.abs(cos(yaw))),-.23*w],d=[-b[0],.17*w],f=[.13*w,.93*w]
 const c=[.32*w*sin(yaw),.15*w*cos(yaw)]
 const colors=warm?['#985a09','#ffc831','#fff589','#fffcc9']:['#014537','#00bd6b','#92ff43','#ebffb7']
 if(glow>.2){
  g.globalCompositeOperation='lighter'
  aura(g,origin,w*2.9,warm?gold:acid,glow*.42)
  g.globalCompositeOperation='source-over'
 }
 path(g,[a,b,f,d],colors[0],colors[2],.7)
 path(g,[a,d,c],colors[2]);path(g,[a,b,c],colors[1]);path(g,[b,f,c],colors[2])
 stroke(g,[d,a,b],colors[3],.93);g.restore()
}
export function shadow(g,c,t){
 g.save();g.translate(846,379);g.scale(1,.125)
 aura(g,origin,393,'0,4,19',.92);g.restore()
 for(const k of c.heads){
  const x=k.eye[0],y=rest[k.i][1]
  g.save();g.translate(x,y+24);g.scale(1,.14)
  aura(g,origin,108,'0,3,14',k.s*.96)
  g.restore()
 }
 g.save();g.globalCompositeOperation='lighter'
 for(const [x,r] of [[563,151],[854,106],[1081,158]]){
  g.save();g.translate(x,394);g.scale(.37,1.1)
  aura(g,origin,r,green,W(t,0,.62,1.83,2.83)*.35);g.restore()
 }
 g.restore()
}
export function slam(g,x,y,dt,scale){
 if(dt<0||dt>.61)return
 const u=dt/.61,w=scale*(1-u)**1.85
 g.save();g.translate(x,y);g.scale(scale,scale);g.globalCompositeOperation='lighter'
 g.save();g.scale(1,.14);aura(g,origin,171,acid,.83*w);g.restore()
 for(const [dx,delay] of [[0,0],[-5,.065]]){
  const r=139*(1-(1-Math.max(0,u-delay))**3)
  arc(g,dx,0,r,r*.132,rgb(green,.57*w),1+2*w)
 }
 for(let i=0;i<32;i++){
  const side=i%2?1:-1,z=N(i+34),dist=side*(21+(28+110*z)*Math.sin(1.48*u))
  const height=Math.max(0,125*N(i*3+.4)*u*(1-u*1.65))
  const py=-height+(N(i+17)-.29)*31
  aura(g,[dist,py],8+19*u,'112,198,174',.21*w)
  if(i%3===0)chip(g,[dist,py],(.65+4.1*z)*w,side*7*z*u,i*41*u,.65)
 }
 g.restore()
}
function scatter(g,t,x,y,width,n,seed,hard){
 if(t<0||t>1.91)return
 for(let j=seed;j<seed+n;j++){
  const dt=t-N(j*2.142)*.27
  if(dt<=0)continue
  const side=j%2?1:-1
  const speed=.7+N(j+22)*.69
  const v=(hard?252:167)*speed,gravity=hard?783:692
  const px=x+(N(j)*2-1)*width,py=y+(N(j+9)-.5)*53
  const floor=392+N(j+81)*45
  const hit=(v+Math.sqrt(v*v+2*gravity*(floor-py)))/gravity
  const h=dt-hit
  if(h>.372)continue
  const toss=h>0?Math.max(0,h*(v*.27-gravity*.5*h)):0
  const X=px+side*(52+N(j*43)*259)*(Math.min(dt,hit)+Math.max(0,h)*.28)
  const Y=h<0?py-v*dt+gravity*.5*dt*dt:floor-toss
  const k=W(dt,0,.074,hit+.055,hit+.364)
  const w=(.95+N(j*2.76)**2*10.4)*k
  if(w<.18)continue
  if(Y>338){
   g.save();g.globalCompositeOperation='lighter';g.translate(X,floor+1);g.scale(1,.26)
   aura(g,origin,w*2.63,green,S(Y,338,409)*.48);g.restore()
  }
  chip(g,[X,Y],w,j*.6+side*dt*(1.9+N(j*1.7)*7.4),dt*8+j,k)
 }
}
export function sparks(g,c,t){
 burst(g,c.crest,t-.804,149,32,green,.55)
 scatter(g,t-.79,895,268,40,27,19,true)
 scatter(g,t-1.56,844,270,131,12,81,false)
 scatter(g,t-2.27,835,286,180,37,181,true)
 for(const [i,w] of c.wings.entries())scatter(g,w.dt+.103,i?1097:586,308,46,16,i?396:167,false)
}
export function embers(g,t){
 if(t<2.38||t>=3.75)return
 const fade=W(t,2.38,2.83,3.43,3.75)
 for(let i=0;i<68;i++){
  const dt=t-2.38-N(i+73)*.51
  if(dt<=0)continue
  const point=[838+(N(i)-.5)*(400+dt*447),362-N(i*1.3+6)*67-dt*(94+N(i*3)*222)]
  const k=fade*S(dt,0,.16)*(.7+.3*sin(dt*12+i))
  chip(g,point,(1.9+4.28*N(i+1))*k,.76+dt*(i%3-1),i+dt*5,k,i%7!==0)
  if(i%3===0)glint(g,point,13*k,gold,k)
 }
}
