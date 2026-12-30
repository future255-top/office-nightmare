// Three server racks assembled from projected, separable drive bays.
import {S,W,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,
  zero,line,arc,curve,flame,gold,red,sun,shine,sparkle,fire,flicker,strip,spurt,emberRing} from './a38-fire.mjs'
import {source,focus,sockets} from './a38-actions.mjs'

import {drive} from '../../v2/live/fire-plates.mjs'
export function bay(g,p,width,h,turn,roll,heat,seq,t){
 g.save();g.translate(...p);g.rotate(roll)
 const c=cos(turn),s=sin(turn),side=s>0?-1:1
 const V=(x,y,d)=>{
  const z=(d*c-x*s)*.108
  return [(x*c+d*s)*width*(1+z*.48),h*y+(x*s-d*c)*width*.36]
 }
 const plate=(x,y,X,Y,z,ink,outline,lw)=>path(g,[V(x,y,z),V(X,y,z),V(X,Y,z),V(x,Y,z)],ink,outline,lw)
 const edge=V(.51*side,-.51,.432),op=V(.51*side,-.51,-.432),low=V(.51*side,.5,-.432),edge2=V(.51*side,.5,.432)
 const top=[V(-.51,-.522,-.432),V(.51,-.522,-.432),V(.51,-.522,.432),V(-.51,-.522,.432)]
 const burn=heat>.34
 const hot=heat>.64
 const border=hot?'#ff9b0a':burn?'#db5310':'#a35c35'
 path(g,[edge,op,low,edge2],linear(g,0,-h/2,0,h,'#612518','#120e19','#3f1c1e'),border,1.58)
 for(let i=0;i<4;i++){
  const z=-.34+i*.124
  stroke(g,[V(.512*side,-.255,z),V(.512*side,.322,z)],hot?'#ff6006':'#090a14',2.52)
 }
 path(g,top,linear(g,0,-h,0,h,'#2c2740','#735041','#1a1820'),hot?'#fff092':'#bc7053',1.8)
 plate(-.51,-.52,.51,.51,.432,linear(g,0,-h*.6,0,h,'#985137','#2a2734','#110d1b','#762d11'),border,2)
 plate(-.443,-.375,.443,.311,.444,'#090817','#ba4023',1)
 plate(-.41,-.239,.153,.045,.45,hot?'#ff5c07':'#34151a')
 for(let j=0;j<12;j++){
  const x=-.394+j*.044
  const on=(j+seq)%5<=2||heat>.26
  plate(x,-.176,x+.026,.021,.452,on?hot?'#ffff95':'#ffa013':'#5f341f')
 }
 for(let j=0;j<3;j++){
  const x=.21+j*.072,lit=(8*seq+j+Math.floor(t*5))%3>0
  plate(x,-.17,x+.046,.059,.451,lit||hot?'#fff795':'#fe4601')
 }
 const lamp=V(.28,-.056,.46)
 aura(g,lamp,19,flame,.52)
 stroke(g,[V(-.47,.427,.448),V(.47,.427,.448)],hot?'#ffec72':'#e25215',1.82)
 for(const x of [-.465,.465])stroke(g,[V(x,-.415,.45),V(x,.381,.45)],hot?'#ffbd16':'#ca7845',2.06)
 // Cracks travel up through successive drives before the case comes apart.
 if(heat>.14){
  const sign=seq%2?1:-1
  const points=[V(-.14*sign,-.56,.46),V(.024*sign,-.069,.46),V(-.017*sign,.14,.46),V(.14*sign,.56,.46)]
  g.save();g.globalAlpha*=S(heat,.14,.86)
  line(g,points,red,2.77);line(g,[points[2],V(.331*sign,.04,.45),V(.491*sign,-.338,.454)],flame,1.45)
  g.restore()
 }
 g.restore()
}
export function tower(g,i,t,b,sheet,flow=t){
 const d=i-1,seq=[5,6,5][i],s=S(t,.779+.117*Math.abs(d),1.645+Math.abs(d)*.16)
 const dt=t-2.48,k=W(t,.74,1.196,2.64,3.126)
 if(k<.004)return
 const x=b[0]-49+d*(201-64*S(t,1.801,2.47)),y=b[1]+103+Math.abs(d)*12
 const z=1-Math.pow(1-s,2.76)
 const width=i===1?101:86,step=i===1?34:31
 const glow=W(t,1.16,2.214,2.485,2.956)
 const shake=glow*(1-S(t,2.52,2.82))*sin(flow*84+i*3)
 g.save();g.globalAlpha*=k
 emberRing(g,x,y,122,k,flow)
 g.save();g.translate(x,y);g.scale(.831,1.76)
 aura(g,[0,-46],151,red,.42+glow*.52)
 aura(g,[0,16],61,flame,.619)
 g.restore()
 for(let n=0;n<seq;n++){
  const lag=.016*(seq-1-n)
  const u=Math.max(0,dt-lag),spin=N(i*13+n+62),wind=N(i*13+n+22)
  const q=1-(1-S(t,.777+lag+Math.abs(d)*.13,1.576+lag+Math.abs(d)*.18))**2
  const eject=(d||((n%2)?1:-1))*(176+wind*263)
  const dx=eject*u*1.52,dy=-(54+spin*226)*u+458*u*u
  const px=x+d*22*z*n/seq+dx+shake*2.7
  const py=y-(step*(n+.54))*q+dy
  const heat=S(t,1.283+n*.094,2.065+n*.056)
  const turn=-.54-d*.112+.151*sin(i*3+t*2)+u*(wind-.48)*3
  const roll=d*(.117+.066*glow)+u*(spin-.5)*10+shake*.027
  const scale=(.57+.43*q)*(1-S(dt,.165+spin*.081,.53+spin*.11))
  if(scale<.044||q<.007)continue
  if(sheet)drive(g,sheet,[px,py],width*scale,step*scale,turn,roll,heat)
  else bay(g,[px,py],width*scale,step*scale,turn,roll,heat,seq-n,t)
 }
 if(glow>0){
  g.save();g.globalAlpha*=glow
  for(const sign of [-1,1]){
   const h=38+25*glow
   fire(g,[x+sign*64,y-9],h*.59,flow+sign*i,1,sign*.138,sheet)
   flicker(g,[x+sign*58,y],39,268,flow+i+.19*sign,24,1.03,sheet)
  }
  g.restore()
 }
 g.restore()
}
// All segments on one circuit have the same pen. Stroke the entire
// circuit once per glow layer instead of restarting four strokes per edge.
function circuits(g,paths,colour,width){
 if(!paths.length)return
 g.save();g.globalCompositeOperation='lighter'
 g.beginPath()
 for(const path of paths){
  g.moveTo(...path[0])
  for(let j=1;j<path.length;j++)g.lineTo(...path[j])
 }
 for(const [scale,k] of [[6,.095],[2.25,.25],[1,.77],[.47,0]]){
  g.strokeStyle=k?'rgba('+colour+','+k+')':'#faffffdd'
  g.lineWidth=width*scale
  g.stroke()
 }
 g.restore()
}
function grid(g,o,b,t,[x0,y0]=[1232,572]){
 const show=W(t,.17,.876,2.394,2.781)
 if(!show)return
 const k=S(t,.151,1.161),q=add(b,[-49,106])
 g.save();g.globalAlpha*=show
 // A trace grows out of the hand to the hub. Three lanes per tower,
 // projected onto the floor, fade separately from the blast.
 const root=[x0-69,y0-77]
 const F=u=>curve(o,root,u,31,0)
 const fall=S(t,.158,.51)
 strip(g,F,fall+.43*S(t,.41,.822),6.2,t,.63)
 const lanes=[[],[]]
 for(const d of [-1,0,1])for(let n=0;n<3;n++){
  const lane=(n-1)*11
  const stop=q[0]+d*201+lane*2
  const y=y0-58+15*d+lane*.655,start=root[0]+lane
  const pts=[[start,root[1]],[start-77,y],[stop+126,y],[stop+66,y-25],[stop+27,y-25],[stop,q[1]+17]]
  const u=clamp(1.47*k-.038*(d+1)-n*.049)
  for(let i=0;i<5;i++){
   const h=clamp(u*5-i)
   if(h<=0)continue
   const c=inter(pts[i],pts[i+1],h)
   lanes[+(n===1)].push([pts[i],c])
   if(h<1)sparkle(g,c,9,1.548)
  }
  if(u===1){
   for(const pos of [pts[3],pts[5]]){
    arc(g,...pos,6,3,'#ffb116',1.8);aura(g,pos,14,flame,.715)
   }
  }
 }
 circuits(g,lanes[0],red,.737);circuits(g,lanes[1],red,1.31)
 for(const sign of [-1,1])for(let j=0;j<4;j++){
  const x=q[0]+sign*(223+20*j),y=463+12*j
  const P=[[x,q[1]+7],[x+36*sign,y-27],[x+132*sign,y-27],[x+217*sign,y],[x+281*sign,y]]
  g.save();g.globalAlpha*=S(k,.461+j*.078,.993)
  if(!g.globalAlpha){g.restore();continue}
  line(g,P,red,1.04)
  arc(g,...P[4],6,3,'#ffc429',1.87)
  sparkle(g,P[4],6+3*sin(j+9*t),2)
  g.restore()
 }
 emberRing(g,x0-2,y0-10,164,1,t)
 g.restore()
}
const fissures=Array.from({length:17},(_,j)=>{
 const dir=j*2.4
 return {radius:142+343*N(j+77),tip:point(dir-1,22),
  nodes:Array.from({length:8},(_,m)=>point(dir+N(j*16+m)*.177,m/7))}
})
function collapse(g,b,t,dt,sheet,flow){
 if(dt<0||dt>.78)return
 const k=1-S(dt,.058,.614),u=1-(1-clamp(dt/.711))**3
 const down=add(b,[-4,76])
 g.save();g.globalAlpha*=k
 const cracks=[],edges=[]
 // Fractures propagate along the ground plane, away from the contact.
 if(k>.001)for(let j=0;j<17;j++){
  const {radius,nodes,tip}=fissures[j],r=radius*u
  const P=nodes.map(([x,y])=>[down[0]+x*r,down[1]+.255*y*r])
  cracks.push(P)
  for(const i of [2,5])edges.push([P[i],add(P[i],tip)])
 }
 circuits(g,cracks,red,4.24);circuits(g,edges,flame,1.421)
 emberRing(g,down[0],down[1],662*u,k,t)
 if(k>.001)for(let i=0;i<18;i++){
  const idx=2.4*i+N(i+33)*.424
  const r=(83+N(i+24)*209)*(.43+.71*u)
  const p=point(idx,r)
  const q=point(idx+.109,r*.3)
  path(g,[b,add(b,q),add(b,[p[0],p[1]*.769]),add(b,point(idx-.07,r*.53))],i%3?'#ff6d03cb':'#ffce17e8')
  path(g,[b,add(b,q),add(b,[p[0],p[1]*.769])],i%3?'#ffcf1ce3':'#ffffa0ee')
 }
 for(let j=0;j<9;j++){
  const x=b[0]+(j-4)*87*u,y=b[1]+63+cos(3*j)*27
  fire(g,[x,y],(19+31*sin(j*4)**2)*k,flow+j*.39,1,(j-4)*.165,sheet)
 }
 g.restore()
 g.save();g.globalAlpha*=.73
 spurt(g,b,dt,329,72,.731)
 spurt(g,down,dt-.044,215,42,.641)
 g.restore()
 if(dt<.191){
  g.save();g.globalAlpha*=1-S(dt,0,.183)
  shine(g,b,244)
  flash(g,b,194,'#fffada',2.119)
  g.restore()
 }
}
export function meltdown(g,p,a,t){
 const o=source(p),b=focus(a,p),dt=t-a.hit
 const {sheet,flow=t}=a
 if(t>3.64)return
 grid(g,o,b,t,p.points?.base)
 const v=S(t,1.248,2.423),drag=W(t,.783,1.611,2.388,2.739)
 const orbit=(sign,u)=>{
  const theta=u*4.53+sign*PI/2+flow*3.71
  const r=(465-121*v)*(1-S(t,2.111,2.478))
  return add(b,[r*cos(theta),r*(.257*sin(theta)+.25*sign*cos(theta))])
 }
 if(drag){
  g.save();g.globalAlpha*=drag
  for(const d of [-1,1])strip(g,q=>orbit(d,q),1,9.3,t,.789)
  g.restore()
 }
 for(const i of [0,2,1])tower(g,i,t,b,sheet,flow)
 const hold=W(t,.012,.67,2.38,2.525)
 if(hold>0){
  const u=S(t,1.968,a.hit),r=(21+23*S(t,.285,1.64)+18*S(t,1.964,2.306))*hold
  const F=q=>curve(o,b,q,-9,-64),c=F(u)
  if(u>0&&u<1)strip(g,F,u,28,t,.689,true)
  const age=flow*6
  for(let i=0;i<4;i++){
   const theta=i*PI/2+age
   const G=q=>add(c,point(theta+(q-1)*3,r*(1.07+.497*(1-q))))
   strip(g,G,1,6.52*hold,t,.861)
   sparkle(g,G(1),15*hold)
  }
  fire(g,c,r,flow,2,-.33*u,sheet)
  sparkle(g,c,.662*r)
  flicker(g,c,r*1.44,123,flow,21,1.54,sheet)
 }
 collapse(g,b,t,dt,sheet,flow)
 for(const [i,n] of a.burn.entries()){
  const end=i===0?2.676:2.842,from=2.497
  const dest=sockets(p,a)[a.before.fire.length+i]
  const z=S(t,from,end)
  const F=q=>curve(b,dest,q,(i?1:-1)*85,-91)
  if(t>from&&t<end+.165){
   strip(g,F,z+.49*S(t,end,end+.168),10,t,.471)
   fire(g,F(z),27*(1-z*.79),flow+i,1,0,sheet)
  }
 }
}
