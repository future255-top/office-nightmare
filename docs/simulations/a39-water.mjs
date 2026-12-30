// A3.9. Faceted vessels, liquid, auroras and botanical particles.
// Geometry is evaluated in time. No animated frame atlases.
import {S,W,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,
 zero,rgb,glint,line,arc,curve,ribbon,burst} from './a37-jewels.mjs'
export {S,W as windowAt,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,
 zero,rgb,glint,line,arc,curve,ribbon,burst}
export const mint='19,255,140',lime='138,255,23',sun='255,184,39',sea='3,188,140',ice='67,235,255'
export function shine(g,o,r,c=mint,k=.44){
 g.save();g.globalCompositeOperation='lighter';aura(g,o,r,c,k);g.restore()
}
export function cross(g,o,r){
 g.save();g.translate(...o);g.scale(r,r)
 const shape=[]
 for(let j=0;j<4;j++){
  const theta=j*PI/2
  for(const [x,y] of [[-.336,-1],[.336,-1],[.336,-.336]])
   shape.push([x*cos(theta)-y*sin(theta),x*sin(theta)+y*cos(theta)])
 }
 aura(g,zero,1.98,lime,.85)
 path(g,shape,'#ffffe4','#59ff72',.148)
 stroke(g,shape.slice(0,5),'#ffffff',.052)
 g.restore()
}
export function leaf(g,o,r,angle,yaw=0,gold=false){
 if(r<.2)return
 g.save();g.translate(...o);g.rotate(angle);g.scale(r,r*(.27+.73*Math.abs(cos(yaw))))
 const a=[-1,0],b=[1.11,-.21],m=[.23,.019]
 path(g,[a,[-.32,-.49],[.278,-.438],b,m],gold?'#ffbf35':'#5beb1f','#e6ffac',.067)
 path(g,[a,m,b,[.283,.38],[-.37,.327]],gold?'#bf6408':'#038444','#b2ff70',.066)
 path(g,[a,[-.08,-.075],b,m],'#ffffda')
 g.restore()
}
export function pollen(g,o,t,n,rise,extent,k=1){
 g.save();g.globalAlpha*=k
 for(let j=0;j<n;j++){
  const u=(t*(.55+.58*N(j+419))+N(j)+39)%1,mag=Math.sin(u*PI)
  const dx=extent*(2*N(j+84)-1)+sin(t*3+j)*16
  const p=add(o,[dx,-u*rise+13*cos(t*4+j*.34)])
  if(j%5===1)leaf(g,p,mag*(5+N(j+17)*8),t*3+j,j*.56+t*4,j%3===0)
  else if(j%4===0)glint(g,p,(4+12*N(j+17))*mag,j%3?lime:sun,mag)
  else{
   const r=(1.74+3.06*N(j+41))*mag
   arc(g,...p,r,r,'#9bff99',1.25)
   arc(g,...p,r*.79,r*.78,'#ffffff',1.4,3.54,4.87)
  }
 }
 g.restore()
}
// The fill is clipped in vessel space, with two differently phased wavefronts.
function fluid(g,t,height,k=1){
 const y=height*100
 for(let j=0;j<2;j++){
  let wave=Array.from({length:25},(_,i)=>[-104+i*9,y+6*j+7*sin(.51*i+.8*j+t*(j?7:-4))+3*cos(t*13+i)])
  path(g,[...wave,[112,104],[-108,104]],linear(g,0,y,0,Math.max(1,110-y),
   ...(j?['#8efa24dd','#00ba38d9','#00803ecc','#8fff10ef']:['#e3ff7e','#21f769','#009449'])))
  stroke(g,wave,j?'#c7ff60':'#faffd6',j?2:3)
 }
 for(let j=0;j<7;j++){
  const u=(N(j+11)+t*.7+24)%1,bx=(N(j+177)-.5)*103+3*sin(j+t*7),by=95-u*(90-y)
  const r=(2+4*N(j+9))*sin(u*PI)*k
  arc(g,bx,by,r,r,'#aeff8c',1.54)
  arc(g,bx,by,r,r,'#f8fffe',2,3.37,4.67)
 }
}
function glass(g,v,t,height,c=0){
 path(g,v,linear(g,-78,-71,137,123,'#cfffee','#0caa83df','#014339ea','#008455f5','#abff40'))
 g.save();g.clip();fluid(g,t,height)
 path(g,[[-93,-90],[-6,-111],[-38,-27],[-67,77],[-111,91]],'#c0fffd44')
 path(g,[[6,-111],[83,73],[79,-14],[73,-104]],'#f7ffec4d')
 path(g,[[49,-59],[44,56],[-12,110],[77,77]],'#f2ff9562')
 path(g,[[0,-110],[-32,-11],[0,106],[33,-15]],'#004d4229')
 g.restore()
 const rim=linear(g,-49,-88,101,175,'#ffffe6','#6affbb','#efffff','#9dff0e','#faffb8')
 path(g,v,null,rim,4.5);stroke(g,v.slice(0,4),'#fafffa',2.2)
 if(c)cross(g,[0,8],c)
}
export function drop(g,o,r,t,plus=true,tilt=0,grade=1){
 if(r<.45)return
 shine(g,o,r*1.86,mint,.49)
 g.save();g.translate(...o);g.rotate(tilt);g.scale(r*.01,r*.01)
 const v=[[0,-131],[-23,-84],[-56,-32],[-70,11],[-64,46],[-41,77],[0,91],[40,78],[64,48],[71,13],[60,-23],[26,-76],[0,-131]]
 if(grade===2)stroke(g,v,'#ffd658',11)
 glass(g,v,t,plus?-.133:.04,plus?37:0)
 stroke(g,[[-17,-77],[-45,-23],[-53,8],[-46,35]],'#ffffffb3',5)
 path(g,[v[0],[-45,-23],[-8,-52]],'#f6ffff99')
 path(g,[v[0],[8,-66],v[10]],'#39ff8588')
 stroke(g,[v[6],v[7],v[8]],'#ffffeb',4)
 flash(g,[-52,-23],12+4*sin(11*t),'#ffffff',1.2)
 g.restore()
}
export function flask(g,o,r,t,tip,pour,rank){
 if(r<.6)return
 shine(g,o,r*2.15,lime,.54)
 g.save();g.translate(...o);g.rotate(tip);g.scale(r*.01,r*.01)
 const half=[[-24,-104],[-26,-68],[-54,-55],[-79,-30],[-89,8],[-83,41],[-63,67],[-35,86],[0,93]]
 const v=[...half,...half.slice(0,-1).reverse().map(([x,y])=>[-x,y]),half[0]]
 glass(g,v,t,-.2+.95*pour,33)
 const metal=linear(g,-38,-120,73,3,'#90530a','#ffde62','#fffacc','#ee9d21','#764203','#ffe490')
 if(pour<.51){
  g.save();g.globalAlpha*=1-S(pour,.015,.51);g.translate(0,-56*pour)
  path(g,[[-22,-104],[-33,-131],[-11,-145],[13,-143],[32,-131],[21,-104]],metal,'#fffada',3)
  path(g,[[-32,-131],[-5,-144],[1,-116],[23,-125]],'#fff599')
  g.restore()
 }
 for(const y of [-107,-79])path(g,[[-33,y-6],[33,y-6],[34,y+6],[-33,y+6]],metal,'#ffffb2',2.5)
 stroke(g,[[-40,-52],[-69,-23],[-75,6]],'#f4ffff',6)
 if(rank===2)stroke(g,[[-68,68],[-32,93],[0,99],[34,92],[68,67]],'#ffd457',6)
 g.restore()
}
export function cell(g,o,r,t,k,rank){
 if(r<.5)return
 shine(g,o,1.85*r,sea,.68)
 g.save();g.translate(...o);g.scale(r*.01,r*.01)
 const v=[[-63,-72],[0,-95],[63,-72],[63,66],[0,93],[-63,66],[-63,-72]]
 glass(g,v,t,.639-1.11*k,0)
 path(g,[v[0],v[1],v[2],[0,-49]],'#50ffc794','#f1ffdb',2.2)
 stroke(g,[[0,-49],[0,91]],'#c1ffe39b',2)
 stroke(g,[[-54,-52],[-54,53],[-19,70]],'#d3ffffa6',3)
 if(rank===2)stroke(g,[v[3],v[4],v[5]],'#ffe368',5.3)
 cross(g,[0,-6],27+6*k)
 g.restore()
}
export function pool(g,o,r,t,k,grade=1){
 if(k<=0||r<.6)return
 g.save();g.translate(...o);g.globalAlpha*=k;g.globalCompositeOperation='lighter'
 g.scale(1,.17)
 aura(g,zero,r*1.26,mint,.36)
 for(let j=0;j<3;j++){
  const e=1-.17*j+.041*sin(t*8+j)
  arc(g,0,0,r*e,r*e,'#25ff726b',11)
  arc(g,0,0,r*e,r*e,j===1&&grade===2?'#ffbc35':'#aaffb8',2.5)
  const a=t*(j+2)*2
  arc(g,0,0,r*e,r*e,'#ffffdf',4.5,a,a+1.6)
 }
 g.restore()
}
// A tapered, shaded current. Its apparent depth changes with the tangent.
export function stream(g,fn,u,breadth=14,c=mint,span=.66,phase=0){
 if(u<=0||u>=1+span)return
 const lo=Math.max(0,u-span),hi=Math.min(u,1)
 const pts=Array.from({length:27},(_,j)=>fn(lo+(hi-lo)*j/26))
 const n=pts.map((p,j)=>{
  const a=pts[Math.max(0,j-1)],b=pts[Math.min(26,j+1)],v=j/26
  const w=breadth*(.11+.89*sin(PI*v)**.84)*(.88+.12*sin(phase+v*11))
  return point(Math.atan2(b[1]-a[1],b[0]-a[0])+PI/2,w)
 })
 const edge=k=>pts.map((p,j)=>add(p,n[j].map(v=>k*v)))
 path(g,[...edge(1),...edge(-1).reverse()],rgb(sea,.65))
 path(g,[...edge(.65),...edge(-.44).reverse()],rgb(c,.59))
 line(g,edge(.81),c,Math.min(3.2,breadth*.24))
 line(g,edge(-.883),lime,Math.min(2.7,breadth*.19))
 stroke(g,pts,'#e1fffdae',1.87)
}
