import {S,W,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,
  zero,glint,line,arc,curve,flame,gold,red,sun,shine,sparkle,fire,flicker,strip,arrow,spurt,emberRing} from './a38-fire.mjs'
import {source,focus,sockets,shoulders,footX} from './a38-actions.mjs'

// A beveled, breakable gold bar. Two cut halves keep their facets when ejected.
function bar(g,x,y,w,h,ang=0,broken=false){
 g.save();g.translate(x,y);g.rotate(ang);g.scale(w,h)
 const R=broken?[[.482,.5],[.42,.022],[.51,-.103],[.433,-.5]]:[[.5,.5],[.5,-.5]]
 const A=[-.5,-.5],B=[-.5,.5],C=[-.39,0],D=[.338,0]
 path(g,[A,B,...R],linear(g,0,-.5,0,1,'#ffee64','#ef5606','#97090a'),'#fff3a0',.016)
 path(g,[A,C,D,R.at(-1)],'#ffb20a')
 path(g,[B,C,D,R[0]],'#ff6c02')
 path(g,[A,C,B],'#ffdf23')
 path(g,[A,C,[.032,-.5]],'#ffe31f')
 path(g,[D,...R],'#ffb00a')
 stroke(g,[A,C,D,R.at(-1)],'#fffeb8',.029)
 g.restore()
}
export function fracture(g,p,a,t){
 const o=source(p),b=focus(a,p),k=W(t,.083,.32,.704,1.139)
 const grade=a.rank
 const t0=a.hit,dt=t-t0
 if(k>0){
  const u=S(t,.081,.303),cut=S(t,.309,t0),crash=S(t,t0,.816),blast=S(t,.712,1.14)
  const center=curve(o,b,u,27,-68)
  shine(g,center,169*k,.71)
  g.save();g.globalAlpha*=k
  for(const s of [-1,1]){
   const F=v=>add(curve(o,b,v,27,-68),[0,s*(33*v+22*sin(v*PI))])
   if(t<.409)strip(g,F,u+.58*S(t,.302,.409),13,t,.6)
   const z=.125+.875*u
   const c=add(F(u),[0,-s*3*crash])
   for(const d of [-1,1]){
    const v=c[1]+d*s*(crash*9+blast*54)+64*blast*blast
    const x=c[0]+d*(48*z+19*crash+72*blast)
    g.save();g.translate(x,v);g.rotate((1-u)*-.34+d*s*(crash*.152+blast*.58))
    g.scale(-d,1)
    bar(g,0,0,94*z,31*z,0,dt>=0)
    g.restore()
   }
  }
  if(cut>0){
   const h=1-S(t,.726,1.081)
   const c=add(b,[-71*(1-cut),92*(1-cut)])
   bar(g,...c,257*cut,33*h+.02,-.947)
   if(t<.517)sparkle(g,add(c,[72*cut,-96*cut]),36)
   if(dt>=0)for(let i=0;i<grade;i++){
    const d=i?-1:1,pts=[[-80,-72],[-45,-56],[-48,-35],[-33,-18],[-38,-4],[-28,15],[-38,42],[-24,69]]
    line(g,pts.map(([x,y])=>add(b,[x*d*(1+crash*.34),y])),flame,2.4)
   }
  }
  g.restore()
 }
 spurt(g,b,dt,119,23,.44)
}
function chip(g,o,z,t){
 if(z<.025)return
 g.save();g.translate(...o);g.scale(z,z);g.rotate(.052*sin(5*t))
 const pt=(x,y)=>[(x-y)*.68,(x+y)*.354]
 const v=[pt(-64,-64),pt(64,-64),pt(64,64),pt(-64,64)]
 const low=v.map(p=>add(p,[0,16]))
 shine(g,zero,142)
 for(const i of [1,2]){
  path(g,[v[i],v[i+1],low[i+1],low[i]],i===1?'#7a2109':'#471018','#ffaf16',1.8)
  for(let j=0;j<7;j++){
   const x=inter(v[i],v[i+1],(j+.52)/7)
   const d=i===1?1:-1
   const c=add(x,[d*13,12])
   path(g,[add(x,[-4,3]),add(x,[4,3]),add(c,[4,0]),add(c,[4,11]),add(c,[-4,10]),add(c,[-4,0])], '#ff9300','#fff585',1.4)
   if(j%2===0)stroke(g,[add(c,[0,9]),add(c,[d*18,17]),add(c,[d*23,33]),add(c,[d*49,42])],'#ff7b05',2)
  }
 }
 path(g,v,linear(g,0,-48,0,99,'#f97507','#5c2111','#ffc50d'),'#fff5b0',3.3)
 path(g,v.map(([x,y])=>[x*.803,y*.803]),'#451119','#ff9d02',2.2)
 for(let j=0;j<4;j++)for(const d of [-1,1]){
  const h=-23+j*14
  stroke(g,[pt(h,0),pt(h,d*23),pt(h+d*9,d*34),pt(h+d*9,47*d)],'#ff9d10',1.71)
 }
 path(g,v.map(([x,y])=>[x*.336,y*.336]),'#ff7505','#fff966',2)
 sparkle(g,zero,24)
 g.restore()
}
export function overheat(g,p,a,t){
 const o=source(p),u=add(o,[-46,-29]),k=W(t,.023,.274,.427,.721)
 if(k>0){
  const z=S(t,.023,.23)
  g.save();g.globalAlpha*=k
  chip(g,inter(o,u,z),z*(.84+.16*k),t)
  g.restore()
 }
 for(let i=0;i<a.burn.length;i++){
  const d=i?1:-1,start=.241+i*.103,end=i?a.finish:a.hit
  const to=sockets(p,a)[a.before.fire.length+i]
  const origin=add(u,[d*33,-5]),q=S(t,start,end)
  const F=v=>curve(origin,to,v,d*21,-99+13*d)
  const r=31*W(t,.057+i*.041,.247,end-.019,end+.024)
  if(t>start&&t<end+.172)strip(g,F,q+.544*S(t,end,end+.174),11,t,.52,a.rank===2)
  if(r>0)fire(g,F(q),r,t+i,a.rank,(q-.58)*.661)
  spurt(g,to,t-end,63,13,.367)
 }
}
export function plate(g,o,z,t,grade,tilt=0){
 if(z<.018)return
 g.save();g.translate(...o);g.rotate(tilt);g.scale(z,z)
 const b=[[0,-1],[.48,-.78],[.82,-.68],[.762,-.184],[.657,.27],[.391,.714],[0,1.11],[-.391,.714],[-.657,.27],[-.762,-.184],[-.82,-.68],[-.48,-.78]]
 const rim=k=>b.map(([x,y])=>[k*x,k*y])
 const inside=rim(.838),core=[.109*sin(t*4),-.287]
 shine(g,zero,1.66)
 path(g,b,linear(g,.25,-1.02,-.61,2.2,'#fff37c','#ffa90a','#f42d04','#ffc301','#fffebb'),'#ffffad',.045)
 for(let i=0;i<b.length;i++){
  const j=(i+1)%b.length
  path(g,[b[i],b[j],inside[j]],i%2?'#ffcd0b':'#ffe77a')
  path(g,[inside[i],inside[j],core],['#ff9810','#ae180a','#ed4f07','#ffbc16','#cc2605','#e23d05'][i%6],'#ffaf11',.019)
  path(g,[inside[i],inter(inside[j],core,.38),core],i%3?'#ffc71564':'#ffffff53')
 }
 stroke(g,[...inside,inside[0]],'#fff599',.026)
 if(grade===2)stroke(g,rim(1.102).concat([[0,-1.102]]),'#fff4c6',.018)
 g.restore()
 fire(g,add(o,[0,.064*z]),.25*z,t,grade)
}
export function fuse(g,p,a,t){
 const b=focus(a,p),o=source(p),u=S(t,.1,a.hit),dt=t-a.hit
 if(t<.536){
  const F=v=>curve(o,b,v,0,-35)
  const h=F(u),k=W(t,.05,.16,.28,.36)
  const z=Math.atan2(b[1]-o[1],b[0]-o[0])
  strip(g,F,u+.704*S(t,a.hit,.525),a.rank===1?14:22,t,.7)
  arrow(g,h,(a.rank===1?39:45)*k,z,a.rank===2)
 }
 spurt(g,b,dt,a.rank===2?149:114,24)
 if(!a.counter)return
 const c=t-a.impact,back=t-a.counter
 const points=shoulders(p)
 // The return originates only at a completely absorbed hit. No allied spell layers.
 for(const i of a.strike.target){
  const x=points[i],d=i-1
  const full=a.block[i]>0&&a.block[i]===a.strike.forces[i]
  const start=p.hydra.heads[i].jaw
  const v=S(c,-.344,0),cut=S(c,.01,.198),f=q=>curve(start,x,q,17*d,9)
  if(!a.strike.quiet&&c>-.55&&c<.198){
   g.save();g.globalAlpha*=W(c,-.55,-.31,.043,.198)
   if(v>cut){
    const u=f(v)
    for(let j=0;j<3;j++){
     const phase=j*2.09+16*t
     const F=q=>add(f(q),point(phase+9*q,10*sin(PI*q)))
     const pts=Array.from({length:15},(_,l)=>F(cut+(v-cut)*l/14))
     line(g,pts,'78,255,4',3.21)
    }
    glint(g,u,39,'155,255,31')
   }
   glint(g,start,33+8*cos(t*25),'69,255,5')
   g.restore()
  }
  if(!full)continue
  const k=W(c,-.267,-.088,.058,.298)
  plate(g,x,k*63,t,1,d*.162)
  spurt(g,x,c,92,16,.468)
  const w=S(c,.036,.485)
  const F=q=>curve(x,b,q,22*d,d?41:-83)
  if(c>0&&back<.224){
   const z=F(w),r=28*W(c,0,.112,.469,.553)
   const ahead=F(w+.019)
   strip(g,F,w+.53*S(back,0,.23),8.9,t,.531)
   arrow(g,z,r,Math.atan2(ahead[1]-z[1],ahead[0]-z[0]))
  }
 }
 spurt(g,b,back,178,42,.588)
}
export function cover(g,p,a,t){
 const b=sockets(p,a)[a.before.fire.length],o=source(p)
 const u=S(t,.102,a.hit)
 if(a.burn.length&&t<.688){
  const F=q=>curve(o,b,q,-56,-135)
  const h=F(u),r=W(t,.044,.185,.451,.542)
  strip(g,F,u+.602*S(t,a.hit,.691),14.9,t,.573)
  g.save();g.translate(...h);g.rotate(t*7.61)
  sparkle(g,zero,43*r,1.25)
  g.restore()
  spurt(g,b,t-a.hit,83,14,.32)
 }
 const i=a.extra.findIndex(v=>v>0)
 if(i<0)return
 const dest=shoulders(p)[i]
 const d=i-1,q=S(t,.194,a.finish)
 const F=v=>curve(o,dest,v,i===2?-137:0,i===2?-16:-139)
 const y=F(q),k=W(t,.212,.336,.629,.76)
 if(t<.928&&t>.194){
  strip(g,F,q+.531*S(t,a.finish,.93),10.7,t,.52)
  fire(g,y,22*k,t,a.rank,.49)
 }
 const size=W(t,.517,.703,1.101,1.473)
 const pointOfContact=inter(y,dest,size)
 plate(g,pointOfContact,91*size,t,a.rank,.216*d)
 const [fx,fy]=p.points?.feet[i]??[footX[i],572]
 emberRing(g,fx,fy-10,143,size*.83,t)
 spurt(g,dest,t-a.finish,77,19,.436)
}
