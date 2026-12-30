import {liftAt,teamPoint} from '../../v2/live/space.mjs'
import {source,boss,place,target} from './a39-actions.mjs'
import {S,windowAt as W,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,
 zero,rgb,glint,line,arc,curve,ribbon,burst,mint,sea,lime,ice,sun,leaf,pollen,drop,cell,flask,
 shine,pool,stream,cross} from './a39-water.mjs'

const both=[-1,1]
export function palm(g,p,a,t,red){
 const o=source(p),v=red?0:p.t
 const amp=red?0:a.id==='ult'?W(t,0,.485,1.187,2.079):W(t,0,.107,.166,.329)
 const gap=red?0:W(t,.132,.308,a.hit+.092,a.hit+.491)
 const r=14.1+1.4*sin(v*4)+amp*11-gap*8.7
 shine(g,o,r*3.48,lime,.55)
 drop(g,o,r,v,false,.109*sin(v*2.7))
 if(red)return
 for(let j=0;j<2;j++){
  const h=v*3.86+j*PI
  leaf(g,add(o,[r*1.52*cos(h),3+r*.526*sin(h)]),6.1+amp*4,h+1.3,v*4+j*2)
 }
 glint(g,add(o,[r*.42,-r*.27]),11+amp*19,mint)
}
// Primary flask. The neck and pour share the same rotating pivot.
export function transfer(g,a,p,t){
 if(t<=0||t>.973)return
 const d=target(a,p,a.aim),h=source(p),v=S(t,.052,.372)
 const o=curve(h,add(d,[a.caster===a.aim?-102:111,-75]),v,5,-103)
 const turn=(a.caster===a.aim?1:-1)*S(t,.198,.427)*2.204
 const k=W(t,0,.164,.465,.713),r=k*(a.rank===2?54:48)
 const origin=add(o,point(turn-PI/2,r*1.091))
 const u=S(t,.317,a.hit)
 const f=z=>curve(origin,d,z,a.caster===a.aim?17:-17,6)
 g.save();g.globalAlpha*=W(t,0,.064,.589,.723)
 if(t<.548){
  const sign=a.caster===a.aim?-1:1
  for(const j of both){
   const fn=z=>curve(h,o,z,j*32*sign,-24+j*32)
   ribbon(g,fn,1,7*k,j===1?lime:mint,.97)
  }
 }
 stream(g,f,u+S(t,a.hit,.589),15,a.rank===2?lime:mint,1)
 if(u>0&&u<1)drop(g,f(u),17,t,false)
 flask(g,o,r,t,turn,S(t,.284,.536),a.rank)
 pollen(g,add(o,[0,43]),t*1.64,14,113,80,k)
 g.restore()
}
// Three distinct measuring cells. An individual smaller branch reaches each
// living ally, and only the selected branch carries the larger final portion.
export function share(g,a,p,t){
 if(t<=0||t>1.3)return
 const h=source(p),v=S(t,.023,.24)
 const hub=teamPoint(a,[838,203]),root=curve(h,hub,v,-15,-67)
 const k=W(t,0,.114,.231,.361)
 ribbon(g,z=>curve(h,root,z,36,-32),1+S(t,.213,.351),9,mint,1)
 drop(g,root,k*42,t,true,0,a.rank)
 burst(g,hub,t-.224,114,19,mint,.36)
 for(const i of a.order){
  if(!a.before.life[i])continue
  const d=target(a,p,i),main=i===a.aim,side=a.pos[i]-1
  const u=S(t,.206,a.hit),o=curve(root,d,u,side*27+(side?0:70),side?-96:-34)
  const fn=z=>curve(root,d,z,side*27+(side?0:70),side?-96:-34)
  stream(g,fn,u+S(t,a.hit,.731),main?13:7,main?lime:mint,.84,8*t)
  const visible=W(t,.2,.377,.727,1.092)
  const r=visible*(main?81:53)*(1+.126*W(t,.436,.527,.539,.694))
  const pos=add(o,[0,-S(t,.557,1.17)*47])
  pool(g,add(pos,[0,.86*r]),1.06*r,p.t,visible*.78,a.rank)
  cell(g,pos,r,t,S(t,.282,.59),a.rank)
  if(main)pollen(g,add(pos,[0,61]),t,13,134,87,visible)
 }
}
function dart(g,o,r,h,t,rank){
 if(r<1)return
 g.save();g.translate(...o);g.rotate(h)
 const poles=[[-1.21,0],[1.06,0]],v=[]
 for(let j=0;j<5;j++){
  const a=t*16+j*tau/5
  v.push([-.127+.059*cos(a),sin(a)*.361,cos(a)])
 }
 const faces=v.map((p,j)=>[p,v[(j+1)%5]]).sort((a,b)=>a[0][2]+a[1][2]-b[0][2]-b[1][2])
 g.scale(r,r)
 for(const [a,b] of faces){
  const front=(a[2]+b[2])*.5
  path(g,[poles[0],a,b],front>.41?'#3efa3f':'#035046','#ccff88',.023)
  path(g,[poles[1],a,b],front>.15?'#006843':'#6dff34','#bdffe6',.024)
  path(g,[inter(a,b,.537),a,poles[1]],front>.3?'#57ff96':'#dbffa6')
 }
 if(rank===2){
  stroke(g,[[-.44,-.391],[-.17,0],[-.44,.391]],'#ffdb52',.057)
  stroke(g,[[-.65,-.32],[-.41,0],[-.65,.32]],'#ffffeb',.034)
 }
 g.restore()
 glint(g,add(o,point(h,.97*r)),r*.39,lime)
}
export function serum(g,a,p,t){
 const h=source(p),b=boss(p),v=S(t,.086,a.hit)
 const u=v+S(t,a.hit,.524),fn=z=>curve(h,b,z,-18,-9)
 if(a.burning){
  const k=W(t,-1,-.82,1.309,1.461)*.87
  g.save();g.globalAlpha*=k
  for(const j of both){
   const angle=p.t*1.957+j*PI*.5
   arc(g,...b,103,103,'#ff7603',4.2,angle,angle+2.25)
   const z=add(b,point(angle+2.25,103))
   glint(g,z,30,sun)
   for(let i=0;i<5;i++){
    const u=(p.t*.937+N(i+12)+10)%1
    const l=add(z,[j*15*sin(i+8*u),-u*56])
    flash(g,l,6*sin(u*PI),'#ffb11a',.51)
   }
  }
  g.restore()
 }
 if(t<0||t>1.262)return
 const k=W(t,0,.125,.344,.403),o=fn(v)
 for(const j of both){
  const trail=z=>add(fn(z),point(z*7.54+j*PI*.5,42*sin(z*PI)))
  ribbon(g,trail,u,a.rank===2?9:6,j===1?lime:mint,.83)
 }
 ribbon(g,fn,u,13,mint,.83)
 shine(g,o,94*k,mint,.58)
 dart(g,o,k*(a.rank===2?63:53),Math.atan2(b[1]-h[1],b[0]-h[0]),t,a.rank)
 const dt=t-a.hit
 if(dt<0)return
 burst(g,b,dt,a.burning?179:121,a.burning?39:19,a.burning?sun:mint,.49)
 const heat=W(dt,0,.061,.16,.568)
 if(a.burning&&heat>0){
  g.save();g.globalAlpha*=heat
  shine(g,b,188,'255,91,5',.57)
  for(let n=0;n<6;n++){
   const h=n*PI/3+dt*2.1,d=49+77*S(dt,0,.391)
   const f=z=>add(b,point(h+.844*z,d*(.32+z)))
   ribbon(g,f,1,14,n%2?'255,100,6':lime,1)
   const [x,y]=f(.93)
   leaf(g,[x,y],(19+16*N(n))*heat,h+1.3,1.16+4*t*n,n%2)
   glint(g,[x,y],22,n%2?sun:lime)
  }
  g.restore()
 }else if(!a.burning&&a.patient>=0){
  const d=target(a,p,a.patient),v=S(t,a.hit,a.mendAt)
  const travel=z=>curve(b,d,z,-67,-61)
  stream(g,travel,v+S(t,a.mendAt,.864),10,mint,.95)
  drop(g,travel(v),W(t,a.hit,.467,.66,.824)*35,t)
 }
}
// A suspended bead near the recipient holds the delayed heal. If both effects
// mature together, the clock and the passive orbit the same marker.
export const reserve=(a,i)=>[place(a,i)+(a.pos[i]===2?-134:132),493+liftAt(a,i)]
function dial(g,c,r,t,done,thin){
 if(r<1)return
 shine(g,c,r*1.7,sea,.56)
 g.save();g.translate(...c)
 const h=-PI*.5+tau*done
 for(let j=0;j<12;j++){
  const a=j*PI/6
  stroke(g,[point(a,r*(j%3?.77:.67)),point(a,r*.882)],'#ffe06f',r*.045)
 }
 arc(g,0,0,r,r,'#007554',r*.136)
 arc(g,0,0,r,r,'#86ffa4',r*.043)
 const v=z=>point(h-5.265*(1-z),r)
 ribbon(g,v,1,r*.103,thin?ice:mint,1)
 const tip=point(h,r)
 path(g,[add(tip,point(h+PI/2,.27*r)),add(tip,point(h-.61,.241*r)),add(tip,point(h+PI+.61,.241*r))],
  '#78ff6c','#fcffd4',r*.029)
 glint(g,tip,r*.263,thin?ice:lime)
 g.restore()
}
export function renewal(g,a,p,t){
 if(t<0||t>.91)return
 const h=source(p),d=target(a,p,a.aim),u=S(t,.066,a.hit)
 const v=z=>curve(h,d,z,0,-103)
 stream(g,v,u+S(t,a.hit,.59),13,mint,.73)
 const o=v(u),r=W(t,.035,.231,.479,.776)
 dial(g,o,73*r,t,.82*u+.67*t,false)
 drop(g,add(o,[-10*r,6*r]),34*r,t,true,-.075,a.rank)
 const trail=z=>curve(h,add(d,[36,-26]),z,28,-95)
 ribbon(g,trail,u+S(t,a.hit,.63),9,lime,.63)
 const w=S(t,.419,.901)
 const z=curve(trail(u),reserve(a,a.aim),w,88,0)
 drop(g,z,21*W(t,.114,.287,.804,.92),t,false)
}
export function pending(g,a,p,t,red){
 if(a.patient<0||t<a.hit||a.mendAt&&t<a.mendAt)return
 const i=a.patient,hasClock=a.id==='E',due=a.release??(a.duration+2)
 const start=hasClock?.847:(a.mendAt||a.hit)+.224
 if(t>due+.242||t<start)return
 const h=reserve(a,i),d=target(a,p,i)
 const u=red?0:S(t,due-.401,due),fn=z=>curve(h,d,z,a.pos[i]===2?-46:46,-23)
 const c=add(fn(u),[0,red?0:4.6*sin(t*5)]),k=red?+(t<due):W(t,start,start+.129,due,due+.159)
 g.save();g.globalAlpha*=k
 if(!red&&a.release)ribbon(g,fn,u+S(t,due,due+.2),7,lime,.83)
 const r=hasClock?42:27
 if(hasClock)dial(g,c,r+19*u,p.t,.25+(red?0:(t-start)/(due-start)),false)
 else if(!red){
  for(const j of both){
   const angle=t*5+j*PI/2
   leaf(g,add(c,point(angle,r)),10,angle+1.4,t)
  }
 }
 drop(g,c,hasClock?20+15*u:15+18*u,red?1.6:t,true)
 if(hasClock)drop(g,add(c,[25,-19]),10,red?1.6:t,false)
 g.restore()
}
export function response(g,a,p,t){
 if(!a.strike)return
 const dt=t-a.impact
 if(dt<-.536||dt>.531)return
 const h=boss(p),col='191,89,255'
 const k=W(dt,-.529,-.286,-.191,.046)
 shine(g,h,172,col,k*.61)
 for(const i of a.order){
  if(!a.loss[i])continue
  const to=target(a,p,i),v=S(dt,-.333,0)
  const f=z=>curve(h,to,z,8,-54)
  for(const j of both)ribbon(g,z=>add(f(z),point(j*PI/2+z*13,sin(z*PI)*18)),v+S(dt,0,.155),12,col,.74)
  glint(g,f(v),54*W(dt,-.411,-.192,.02,.15),col)
  burst(g,to,dt,119,23,col,.395)
 }
}
