import {tau,smooth as S,clamp,spin,add} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {travel,when,origin,pose} from './a32-action.mjs'
import {circle,noise,point,path,stroke,flash,windowAt as W,linear,wheel,orbit,red,gold,ice} from './a32-watch.mjs'
const {cos,sin,PI}=Math
const bez=(A,B,C,D,t)=>{
 const q=1-t
 return A.map((v,i)=>q*q*q*v+3*q*q*t*B[i]+3*q*t*t*C[i]+t*t*t*D[i])
}
function strand(g,fn,a,b,w,col,segments=32){
 if(a>=b)return
 const near=[],far=[]
 for(let i=0;i<=segments;i++){
  const u=i/segments,t=a+(b-a)*u
  const p=fn(t),q=fn(t+.001)
  const d=Math.atan2(q[1]-p[1],q[0]-p[0])+PI/2
  const width=w*(.018+Math.pow(u,.82))*(.78+.22*sin(PI*u))
  near.push(add(p,point(d,width)))
  far.push(add(p,point(d,-width)))
 }
 path(g,[...near,...far.reverse()],col)
}
function gem(g,x,y,ang,r,blue=false){
 g.save();g.translate(x,y);g.rotate(ang)
 path(g,[[-.38*r,0],[0,-r],[.38*r,0],[0,r]],blue?'#119cec':'#ee3009',blue?'#affbff':'#ffb545',.7)
 path(g,[[0,-r],[0,.5*r],[.36*r,0]],blue?'#edffff':'#fff79f')
 path(g,[[0,r],[0,.1*r],[-.37*r,0]],blue?'#43efff':'#ff8417')
 g.restore()
}
export function shadow(g,p,t,rank){
 const k=W(t,.05,.54,1.02,1.58)
 if(k<=0)return
 g.save()
 const center=origin(p.chronos,t)
 const bg=g.createRadialGradient(...center,15,...center,750)
 bg.addColorStop(0,'rgba(8,3,18,'+(.82*k)+')')
 bg.addColorStop(.51,'rgba(9,3,17,'+(.42*k)+')')
 bg.addColorStop(1,'rgba(2,7,23,'+(.19*k)+')')
 g.fillStyle=bg;g.fillRect(0,79,1672,509)
 g.globalAlpha=k;g.globalCompositeOperation='lighter'
 g.translate(p.chronos.belt[0]+5,560);g.scale(1,.206)
 aura(g,[0,-26],262,red,.54)
 const r=130-18*S(t,.17,.82)+50*S(t,1.05,1.57)
 for(let i=0;i<36;i++){
  const a=PI*i/18-t*.62
  stroke(g,[point(a,r),point(a,r-(i%3?5:13))],i%3?'#ed430f':'#ffb533',i%3?1.7:3)
 }
 for(let i=0;i<6;i++)circle(g,r+3,null,'#ff912a',3,i*PI/3-t*.62,(i+1)*PI/3-.16-t*.62)
 if(rank===2)circle(g,r+12,null,'#ec430f',2)
 g.restore()
}
function thread(g,hand,side,center,t){
 const p=add(center,[side*43,32])
 const open=S(t,.185,.505)
 const knock=S(t,.90,1.27)
 const power=W(t,.105,.36,.91,1.26)
 if(!power)return
 g.save();g.globalCompositeOperation='lighter'
 g.globalAlpha=power
 aura(g,hand,51,red,.9)
 aura(g,hand,24,gold,.82)
 const A=add(hand,[side*(23+10*sin(t*9)), -71])
 const B=add(p,[side*(55+15*cos(t*7)),12])
 const rope=(u,j=0)=>{
  const k=sin(u*PI),q=(u*12-t*16+j*1.57)
  return add(bez(hand,A,B,p,u),[k*(5.6*j*cos(q)),k*6*j*sin(q)])
 }
 const gradient=linear(g,...hand,p[0]-hand[0],p[1]-hand[1],'#ffdc6b','#ff4b11','#f71919','#ff7a0e','#ffdc56')
 for(let j=0;j<3;j++){
  const arc=u=>rope(u,j)
  const line=Array.from({length:31},(_,i)=>arc(knock+(open-knock)*i/30))
  g.globalAlpha=power*(j===0?.37:.25)
  stroke(g,line,'#fa1909',j?5:15)
  g.globalAlpha=power
  stroke(g,line,gradient,j?1.6:4.7)
  if(!j)stroke(g,line,'#ffedb9',1.72)
 }
 for(let i=0;i<15;i++){
  const u=(noise(i*17+side)+t*1.66)%1
  if(u>open||u<knock)continue
  const o=rope(u,1.53+noise(i)*1.32)
  g.globalAlpha=power*sin(u*PI)
  gem(g,...o,u*6+t*3,1.4+3.1*noise(i+71))
  if(i<5)aura(g,o,12,gold,.65)
 }
 g.globalAlpha=power
 flash(g,hand,9+3*sin(t*18),'#ffffc8',1.38)
 g.restore()
}
export function ritual(g,p,t,rank,face){
 const m=p.chronos,o=origin(m,t)
 const end=when(rank,rank)
 const k=W(t,.18,.47,end-.07,end+.33)
 const surge=W(t,.47,.86,end,end+.22)
 const pulse=W(t,.045,.18,.71,1.26)
 if(pulse){
  // The pendant is attached to exactly the same hinge as the actor layer.
  const charm=add(m.base,[19,3]),crest=spin(add(charm,[7,25]),charm,m.swing)
  g.save();g.globalCompositeOperation='lighter'
  aura(g,crest,35,red,pulse*(.44+.18*cos(t*16)))
  if(t<.42)flash(g,crest,10*pulse,'#ffa325',1.56)
  g.restore()
 }
 // Every ignition follows the moving palm, even when the wrist turns in depth.
 thread(g,m.hand,1,o,t)
 if(m.expose>.03)thread(g,m.farHand,-1,o,t)
 if(t<.18||t>end+.59)return
 g.save();g.translate(...o)
 const charge=S(t,.21,.53),drop=S(t,end-.01,end+.28)
 const scale=(.26+.74*charge+.065*sin(PI*charge)+.054*surge)*(1-.89*drop)
 g.save();g.globalCompositeOperation='lighter'
 aura(g,[0,0],182,red,.65*k)
 aura(g,[0,0],133,gold,.40*surge)
 const arc=W(t,.19,.52,end-.05,end+.26)
 for(let i=0;i<(rank===2?3:2);i++){
  const a=i*PI*.32-.43
  const r=(106-9*i)*scale
  const spin=-t*(3+i)+i*2.7
  const ellipse=u=>{
   const angle=u*tau+spin
   const z=sin(angle),s=r/(1+.065*z)
   return [s*(cos(angle)*cos(a)-.36*z*sin(a)),s*(cos(angle)*sin(a)+.36*z*cos(a))]
  }
  g.globalAlpha=arc*.84
  strand(g,ellipse,0,.68,1.35,i===2?'#edf599':'#ff8624')
  const spark=ellipse(.68)
  aura(g,spark,17,gold,.85);flash(g,spark,5.7)
 }
 g.restore()
 g.save();g.globalAlpha=k;g.scale(scale,scale)
 g.rotate(.20*(1-charge)-.19*drop)
 orbit(g,t,rank)
 const y=Math.sin((t-.35)*5.8)
 g.transform(1-.024*y*y,-.026*y,.04*y,1,0,0)
 g.drawImage(face,-83,-83,166,166)
 wheel(g,t,rank,(rank===1?1.05:1.55)*S(t,.29,end+.04)+.06*t)
 g.restore()
 // Fragments coalesce from outside the dial, then a different wave peels off its rim.
 for(let i=0;i<(rank===2?54:39);i++){
  const u=noise(i+1),v=noise(i*5+7),spin=noise(53+i)*tau
  const f=clamp((t-.15-u*.24)/(.38+v*.19))
  const b=clamp((t-end+.12-u*.15)/(.29+.27*v))
  const life=(1-S(t,end+.18,end+.50))*S(t,.20+u*.14,.38+u*.14)
  if(life<=0)continue
  const theta=spin-1.6*f-t*.91+b*.79
  const r=76+(1-f)**2*(41+66*v)+29*v+(.5+.5*sin(t*8+spin))*6+b*(81+56*v)
  const q=point(theta,r)
  if(q[1]>69&&Math.abs(q[0])<50)continue
  g.save();g.globalAlpha=life*(.63+.36*sin(3*theta)**2)
  if(i%4===0){
   g.globalCompositeOperation='lighter'
   aura(g,q,13,gold,.62);flash(g,q,3.8)
  }else gem(g,...q,theta+u*5+t*4,(2.3+4*u)*(1-.6*b),rank===2&&i%7===0)
  g.restore()
 }
 const snap=W(t,end-.094,end+.045,end+.05,end+.27)
 if(snap){
  g.save();g.globalCompositeOperation='lighter'
  aura(g,[0,0],92,ice,.69*snap);aura(g,[0,0],52,gold,.75*snap)
  g.globalAlpha=snap;flash(g,[0,0],30,'#fff1c6',3.3)
  g.restore()
 }
 g.restore()
}
export const terminal=[136,751]
export function route(a,i,startTime=1.4){
 const born=when(i,a.rank)
 const from=origin(pose((a.tempo?.real(born)??born)+startTime,born,a.rank).chronos,born)
 from[0]+=a.shift||0;from[1]+=a.shiftY||0
 const j=i-a.rank*.5
 // One uninterrupted cubic, high over Aegis. Each arc ends on the energy gem.
 const b=[534-75*j,110+55*j],c=[55-50*j,228+96*j]
 return u=>bez(from,b,c,terminal,u)
}
export function bolt(g,o,r){
 g.save();g.translate(...o);g.scale(r/18,r/18)
 const shape=[[-1,-17],[-12,2],[-2,2],[-6,17],[12,-5],[2,-5],[7,-17]]
 path(g,shape,'#0abffb','#dcffff',1.5)
 path(g,[[6,-16],[-6,0],[-10,1],[-1,-16]],'#f6ffff')
 path(g,[[-1,1],[9,-4],[-5,14]],'#d6ffff')
 g.restore()
}
export function streams(g,a,t){
 for(let i=0;i<a.refund;i++){
  const born=when(i,a.rank),s=(t-born)/travel
  if(s<0||s>1.38)continue
  const arc=a.paths[i],u=clamp(s),o=arc(u)
  g.save();g.globalCompositeOperation='lighter'
  g.globalAlpha=1-S(s,1,1.20)
  for(const [w,c,d] of [[15,'#09399070',.36],[8,'#166effa0',.32],[3.6,'#38d8ff',.29],[1.55,'#ffffdf',.21]]){
   strand(g,arc,clamp(s-d),u,w,c)
  }
  for(const j of [-1,1]){
   const twist=x=>add(arc(x),[j*12*sin(x*14-s*8)*sin(PI*x),j*17*cos(x*18-s*7)*sin(PI*x)])
   strand(g,twist,clamp(s-.32),u,1.28,j===1?'#ffc664':'#27c5ff')
  }
  for(let n=0;n<26;n++){
   const h=noise(n*3.1+i)*.3,z=s-h
   if(z<0||z>=1)continue
   const q=add(arc(z),point(n*2.39+z,9+58*h))
   gem(g,...q,z*2.2,1.4+noise(n*19)*3.9,n%4!==0)
  }
  aura(g,o,72,ice,.92);aura(g,o,40,'1,186,255',.73)
  g.restore()
  if(s<1){
   g.save();g.translate(...o);g.rotate(-.16*sin(PI*u))
   const scale=S(s,0,.085)*(1-.43*S(s,.9,1))
   g.scale(scale,scale)
   const facet=[[-21,-11],[0,-26],[21,-11],[21,11],[0,26],[-21,11]]
   path(g,facet,linear(g,-21,-21,34,41,'#77feff','#057fff','#011557','#55faff'),'#bdffff',2.2)
   path(g,[[0,-23],[18,-9],[0,-3],[-18,-9]],'#aaffff55')
   path(g,[[0,24],[18,10],[0,15],[-18,9]],'#00e5ffbd')
   bolt(g,[0,0],17);flash(g,[16,-14],7)
   g.restore()
  }else{
   const z=(s-1)/.38
   g.save();g.translate(...o);g.globalCompositeOperation='lighter'
   g.globalAlpha=(1-z)**2
   circle(g,14+z*46,null,'#5bf5ff',2.6)
   aura(g,[0,0],59,ice,.87)
   flash(g,[0,0],29,'#cbfbff',1.55)
   g.restore()
  }
 }
}
