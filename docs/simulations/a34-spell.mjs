import {tau,clamp,add,spin,smooth as S} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {point,inter as mix,noise as N,stroke,path,flash,windowAt as W,circle} from './a32-watch.mjs'
import {quad,crystal,trail,ruby,jade} from './a33-sum.mjs'
import {glass,peach,pink,violet} from './a34-glass.mjs'
import {release,hit,pose} from './a34-action.mjs'
const {cos,sin,PI}=Math
export const focus=(m,t)=>[(m.hand[0]+m.farHand[0])/2+7,229+34*(1-S(t,.17,.5))-5*S(t,.59,release)]
export function route(a,p,t,side){
 const start=focus(pose(a,release,p.t+release-t).chronos,release)
 const end=p.hydra.crest
 // Two delayed reflections collapse onto the same living point as the primary glass.
 const src=add(start,[side*135,side?9:0])
 const control=add(start,[61+side*196,side?-103:-68])
 return u=>quad(src,control,end,u)
}
export function darken(g,p,a,t){
 const wind=W(t,0,.435,release,hit+.18)
 const bright=W(t,hit-.072,hit+.062,hit+.09,hit+.57)
 if(!wind&&!bright)return
 g.save()
 const bg=g.createRadialGradient(844,255,37,844,270,813)
 bg.addColorStop(0,'rgba(9,0,20,'+.67*wind+')');bg.addColorStop(1,'rgba(1,3,18,'+.17*wind+')')
 g.fillStyle=bg;g.fillRect(0,79,1672,507)
 g.globalCompositeOperation='lighter'
 g.translate(p.chronos.belt[0],550)
 g.scale(1,.202)
 aura(g,[0,-60],291,a.bonus?violet:ruby,.48*wind)
 aura(g,[92,-291],358,pink,bright*.4)
 const r=152-45*S(t,.33,release)+40*S(t,release,hit)
 g.globalAlpha=wind
 for(let j=0;j<12;j++){
  const h=tau*j/12-t*1.94
  circle(g,r,null,j%2?'#ff8b6a':'#ff2a42',3,h,h+.45)
  const x=point(h+.42,r)
  stroke(g,[point(h+.22,r-8),x,point(h+.27,r+11)],'#ffb228',1.9)
 }
 g.restore()
}
function ribbon(g,hand,link,dir,t,bonus){
 const active=W(t,.105,.36,.78,.994)
 if(!active)return
 const full=S(t,.13,.423)
 const retract=S(t,release,.99)
 if(retract>=full)return
 const b=add(hand,[dir*(44+14*cos(10*t)), -109])
 const strand=(s,n)=>add(quad(hand,b,link,s),point(n*2.39+14*t-9*s,n?12*sin(PI*s):0))
 g.save();g.globalCompositeOperation='lighter'
 g.globalAlpha=active
 aura(g,hand,50,ruby,.92);aura(g,hand,28,peach,.87);flash(g,hand,10,undefined,1.51)
 for(const [w,col] of [[15,'#ed113f42'],[5.6,'#ff371ec2'],[2.2,'#ffca73']])trail(g,u=>strand(u,0),retract,full,w,col)
 for(const j of [1,2])trail(g,u=>strand(u,j),retract,full,1.45,j===1&&bonus?'#b878ff':'#ff8233')
 for(let j=0;j<27;j++){
  const q=(N(j+10)+t*(1.55+N(j)))%1
  if(q<retract||q>full)continue
  const o=add(strand(q,j%3),point(j*1.9,4+N(j+47)*14))
  crystal(g,o,1.55+N(j+24)*2.59,q*5.5,j%2)
  if(j%6===1)aura(g,o,11,peach,.77)
 }
 g.restore()
}
function halo(g,a,t,c){
 const charge=W(t,.218,.534,.752,.957)
 if(!charge)return
 g.save();g.translate(...c);g.globalAlpha=charge
 g.globalCompositeOperation='lighter'
 aura(g,[0,0],168,ruby,.69)
 if(a.bonus)aura(g,[0,0],105,violet,.43)
 const span=(.47+.53*S(t,.225,.5))*(1-.66*S(t,.748,.964))
 g.scale(span,span)
 for(const d of [-1,1]){
  const phi=(d>0?0:PI)+.086*sin(t*9)
  for(let i=0;i<2;i++){
   const h=i?.74:.93,r=i?89:83
   const curve=u=>point(phi-h+u*2*h,r)
   trail(g,curve,0,.96,i?1.69:3,i?'#ff6d23':'#ffadaa')
   const q=curve(.96)
   flash(g,q,6)
  }
  for(let i=0;i<6;i++){
   const u=(t*2.1+(i/6))%1
   const l=115-49*u,v=27+4*sin(PI*u)
   g.globalAlpha=charge*sin(PI*u)
   path(g,[[d*l,-v],[d*(l-18),0],[d*l,v],[d*(l-11),0]],i%2?'#ff4f47':'#ffa742')
  }
  g.globalAlpha=charge
 }
 // Five cells mirror the current K2.12d cap. Empty sockets remain dark.
 for(let i=0;i<5;i++){
  const angle=(i-2)*.247-PI/2
  const o=point(angle,87),lit=i<a.bonus&&t>=.32+i*.052
  const power=lit?S(t,.32+i*.052,.4+i*.052):0
  g.save();g.translate(...o);g.rotate(angle+PI/2)
  if(lit)aura(g,[0,0],22,pink,power*.76)
  g.globalCompositeOperation='source-over'
  path(g,[[0,-10],[7.2,0],[0,10],[-7.2,0]],lit?'#bb0b44':'#241224','#ffd47d',1.42)
  if(lit){
   path(g,[[0,-8],[5.3,0],[0,8],[-5.3,0]],'#ffac33')
   path(g,[[0,-6],[5,0],[0,4],[-5,0]],'#fffcd5')
   flash(g,[0,0],6+sin(PI*power)*10)
  }
  g.restore()
 }
 g.restore()
}
export function castEcho(g,p,a,t){
 if(t<=0||t>=hit+.043)return
 const m=p.chronos
 const origin=focus(m,t)
 const hinge=add(m.base,[19,3]),crest=spin(add(hinge,[7,25]),hinge,m.swing)
 g.save();g.globalCompositeOperation='lighter'
 const glow=W(t,0,.143,.59,.79)
 aura(g,crest,38,ruby,glow*.52)
 if(t<.4){g.globalAlpha=W(t,.02,.08,.19,.4);flash(g,crest,9)}
 g.restore()
 const size=(a.rank===2?1.085:1)*S(t,.16,.47)*(1+.082*sin(PI*S(t,.26,.56)))
 const turn=-.17+.28*S(t,.17,.63)+PI*S(t,.713,.997)
 const progress=S(t,release,hit)
 const paths=t<release?null:[-1,0,1].map(d=>route(a,p,t,d))
 const line=paths?paths[1]:null,c=line?line(progress):origin
 const grip=t<release?origin:line(progress*.32)
 for(const d of [-1,1]){
  const o=d===1?m.hand:m.farHand
  if(d<0&&m.expose<.03)continue
  ribbon(g,o,spin(add(grip,[d*33*size,38*size]),grip,.13),d,t,a.bonus)
 }
 halo(g,a,t,origin)
 if(a.bonus){
  const window=W(t,.357,.615,.907,hit)
  const spread=S(t,.364,.708)*(1+.07*sin(PI*S(t,.44,.72)))
  for(const d of [-1,1]){
   const line=paths?paths[d+1]:null
   const o=line?line(progress):add(origin,[d*135*spread,9*spread])
   g.save();g.globalAlpha=window*(.61+.07*a.bonus)
   if(window>0){
    g.globalCompositeOperation='lighter'
    aura(g,o,82,violet,.38)
    const phi=turn*.64+d*.21
    glass(g,o,.71*size,t,0,phi,.53,a.rank,true)
    for(let i=0;i<3;i++){
     const x=38+13*i
     stroke(g,[add(o,[x*d,-27]),add(o,[(x+14)*d,0]),add(o,[x*d,27])],i===0?'#ffc3ea':'#db4b92',2.4)
    }
   }
   g.restore()
  }
 }
 if(paths){
  g.save();g.globalCompositeOperation='lighter'
  for(const d of a.bonus?[-1,0,1]:[0]){
   const f=paths[d+1]
   const from=S(t,release+.09,hit+.04)
   const behind=Math.max(from,progress-.72)
   const color=d?'#bf35cc':'#ff3427'
   trail(g,f,behind,progress,d?12:21,color+'65')
   trail(g,f,behind,progress,d?4:8,color+'d1')
   trail(g,f,behind,progress,d?1.9:3.3,d?'#f7bcff':'#ffce77')
   for(let i=0;i<17;i++){
    const u=progress-.59*N(i+12)
    if(u<behind)continue
    crystal(g,add(f(u),point(i*2.4,6+19*N(i+50))),2.1+3.6*N(i),u*2,i%2)
   }
  }
  g.restore()
 }
 const z=size*(1-.43*progress)*(1-S(t,hit-.015,hit+.042))
 glass(g,c,z,t, -1.32-.46*S(t,.29,.8)+2.23*progress,turn,S(t,.22,.829),a.rank)
}
export function rupture(g,p,a,t){
 const c=p.hydra.crest
 for(const k of a.hits){
  const d=t-k.at
  if(d<0||d>.86)continue
  const small=k.kind==='echo',blocked=k.block&&!k.lost
  const col=blocked?jade:small?peach:ruby
  const hot=blocked?'#c6ffe5':small?'#fff5b4':'#ffdfb4'
  const main=blocked?'#34ffad':small?'#ffcf47':'#ff3e59'
  const factor=small?.365:.91+a.bonus*.031+(a.rank-1)*.063
  g.save();g.translate(...c);g.scale(factor,factor)
  g.save();g.globalCompositeOperation='lighter'
  aura(g,[0,0],212,col,.81*(1-S(d,.08,.36)))
  const snap=1-S(d,.018,.245)
  g.globalAlpha=snap
  for(let i=0;i<15;i++){
   const angle=i*2.399+1.6
   const z=(58+112*N(i+12))*S(d,-.01,.135)
   path(g,[point(angle-.38,20),point(angle,z),point(angle+.37,22)],i%2?main+'92':hot+'8e')
  }
  g.restore()
  // Temporally repeated, contracting apertures are optical recurrences, not extra hits.
  const echoes=a.bonus&&!small?3:1
  for(let j=0;j<echoes;j++){
   const l=clamp((d-j*.078)/(j===0?.45:.426))
   if(l===0||l===1)continue
   const r=29+(1-(1-l)**3)*(158-j*29)
   g.save();g.rotate(-.16+j*.17);g.scale(1,.70)
   g.globalAlpha=(1-S(l,.29,1))*(1-.14*j)
   g.globalCompositeOperation='lighter'
   const edge=j?'#fb75eb':main
   for(let i=0;i<12;i++){
    const ang=i*PI/6+.08-l*.6
    const a=point(ang,r),b=point(ang+.495,r),inset=point(ang+.41,r-21*(1-l))
    path(g,[a,b,inset],edge+'89')
    stroke(g,[a,b],hot,j?1.62:2.55)
    if(i%4===0)flash(g,a,8)
   }
   g.restore()
  }
  for(let i=0;i<(small?15:55+a.bonus*4);i++){
   const u=clamp((d-.047*N(i+50))/(.33+N(i+26)*.48))
   if(u===0||u===1)continue
   const ang=2.39*i+.46,r=19+(1-(1-u)**2.71)*(66+N(i+82)*139)
   const q=[r*cos(ang),r*.68*sin(ang)-47*u+98*u*u]
   g.save();g.globalAlpha=1-S(u,.52,1)
   const w=(3+N(i+21)**2*11)*sin(PI*u)**.45
   crystal(g,q,w,ang+.46+u*5,blocked?2:i%3===0?1:0)
   if(i%3===0){
    g.globalCompositeOperation='lighter';aura(g,q,w*2.5,col,.8);flash(g,q,4)
   }
   g.restore()
  }
  g.globalCompositeOperation='lighter'
  g.globalAlpha=snap
  aura(g,[0,0],103,col,1);aura(g,[0,0],58,peach,.91)
  flash(g,[0,0],41,hot,5.1);g.rotate(.8);flash(g,[0,0],30,hot,2.4)
  g.restore()
 }
}
