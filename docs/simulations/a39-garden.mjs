import {liftAt,teamPoint} from '../../v2/live/space.mjs'
import {source,place,target} from './a39-actions.mjs'
import {S,windowAt as W,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,
 zero,rgb,glint,line,arc,curve,ribbon,burst,mint,sea,lime,ice,sun,leaf,pollen,drop,
 shine,pool,stream,cross} from './a39-water.mjs'

const both=[-1,1]
export function garden(g,a,p,t){
 const clock=a.flow??t
 if(t<=0||t>=a.duration)return
 const h=source(p),center=teamPoint(a,[836,214+7*cos(4.21*t)])
 const charge=W(t,.081,.873,1.976,2.526)
 const hold=W(t,.537,1.558,2.022,2.284)
 const expand=S(t,1.817,2.449),r=hold*(80+7*sin(4*t)+22*expand)
 // Draw liquid forward from Elixir's palm. The opposite currents interlace
 // as they climb, one passing behind and one in front of the centre.
 const v=S(t,.344,1.047)
 const base=curve(h,center,v,-28,-111)
 if(charge>0){
  g.save();g.globalAlpha*=charge
  shine(g,h,109,lime,.55)
  for(const j of both){
   const f=z=>add(curve(h,base,z,22,-40),point(z*11+j*PI/2-clock*4.38,34*sin(z*PI)))
   stream(g,f,1+S(t,1.099,1.897),12,j>0?mint:lime,1,7*t)
  }
  drop(g,base,39*W(t,.132,.49,.803,1.21),t)
  pollen(g,add(h,[0,74]),p.t*1.14,24,201,112,W(t,0,.369,.672,1.397))
  g.restore()
 }
 // Arcs orbiting a three-dimensional axis. Depth sorting prevents the two
 // halves of the wreath from cutting through the glass.
 const growth=W(t,.453,1.529,2.09,2.597)
 const width=196+255*S(t,.579,1.776)+239*expand
 const layers=[]
 for(const j of both)for(let band=0;band<2;band++){
  const theta=clock*(band?3.77:-3.86)+j*PI/2+band*.455
  const side=band?1:-1
  const fn=z=>{
   const yaw=theta+(z-1)*3.64*side
   const span=growth*width*(band?.743:1)*(.296+.73*z)
   const x=cos(yaw)*span
   const y=43*band+6*growth+span*(.098*sin(yaw)+.126*cos(yaw)*side)+126*(1-z)**2
   return add(center,[x,y])
  }
  layers.push({fn,z:sin(theta),band,j,theta})
 }
 function ring({fn,z,band,j,theta},opacity){
  if(growth<.01||opacity<.001)return
  g.save();g.globalAlpha*=opacity*growth*(.789+.21*z)
  stream(g,fn,1,band?10:17,band?lime:mint,1,clock*18)
  for(let m=0;m<8;m++){
   const k=1-m*.116,b=fn(k),heading=theta+(k-1)*3.64*(band?1:-1)
   const d=fn(k+.01)
   const angle=Math.atan2(d[1]-b[1],d[0]-b[0])
   const o=add(b,point(angle+(m%2?1.52:-1.6),22+9.3*sin(7*t+m)))
   leaf(g,o,(8+15*k)*growth,angle+.33*j,heading+clock*4,m===3)
   if(m%3===0)glint(g,o,13+7*k,m?lime:sun)
  }
  glint(g,fn(1),32,mint)
  g.restore()
 }
 if(growth>.004){
  g.save();g.globalAlpha*=growth
  shine(g,center,398,sea,.599)
  const u=S(t,.719,1.628)
  for(const j of both){
   const branch=z=>add(center,[j*(4+299*z*u),108*z+125*sin(PI*z)-64*z*z])
   ribbon(g,branch,u+S(t,1.611,2.321),8,lime,.96)
  }
  for(const l of layers)ring(l,1-S(l.z,-.24,.24))
  pollen(g,[839,420],clock*.922,64,317,431)
  pool(g,add(center,[0,94]),176*growth,clock,.93,2)
  g.restore()
 }
 if(hold>0){
  g.save();g.globalAlpha*=hold
  shine(g,center,192,lime,.66)
  for(const side of both)for(let j=0;j<7;j++){
   const f=j/6,angle=side*(.83+f*.789)+PI/2
   const z=add(center,point(angle,71+51*f+4*sin(9*t+j)))
   leaf(g,z,30+17*cos(j*.63+.36),angle+.44*side,clock*2+j*.96,j===3)
  }
  drop(g,center,r,clock,true,.034*sin(clock*4.2),2)
  glint(g,add(center,[-r*.49,-r*.45]),42+9*sin(17*t),mint)
  glint(g,add(center,[0,-1.27*r]),42,lime)
  g.restore()
 }
 for(const l of layers)ring(l,S(l.z,-.24,.24))
 // Front currents occasionally cross the base only. Preserve the white core.
 if(hold>.69){g.save();g.globalAlpha*=S(hold,.69,.97);cross(g,add(center,[0,r*.08]),r*.37);g.restore()}
 burst(g,center,t-2.057,258,55,lime,.649)
 if(t<1.967)return
 const u=S(t,2.039,a.hit),trail=u+S(t,a.hit,2.947)
 for(const i of a.order){
  if(!a.before.life[i])continue
  const d=target(a,p,i),j=a.pos[i]-1

  const fn=z=>curve(center,d,z,j?125*j:-31,j?-104:18)
  if(t<2.949){
   for(const side of both){
    const l=z=>add(fn(z),point(side*PI/2+11*z+5*t,31*sin(PI*z)))
    ribbon(g,l,trail,9,side===1?lime:mint,.981)
   }
   stream(g,fn,trail,j?16:21,mint,.91,t*11)
   const o=fn(u),size=W(t,2.036,2.261,2.417,2.741)
   drop(g,o,size*(47+5*cos(13*t)),t,true,j*u*.139,2)
   glint(g,add(o,[0,43]),32,mint,size)
  }
  const life=W(t,2.387,2.584,2.88,3.682)
  if(life>0){
   const x=place(a,i)
   g.save();g.translate(0,liftAt(a,i));g.globalAlpha*=life
   for(const side of both){
    const flow=z=>[x+side*(64+92*sin(PI*z)),562-z*276]
    stream(g,flow,S(t,2.393,2.872)+S(t,2.872,3.636),13,side===1?mint:lime,.981,t*10)
    for(let n=0;n<6;n++){
     const v=(.155*n+(t-2.487)*.844+5)%1
     leaf(g,flow(v),21*sin(v*PI),-PI/2+side*cos(v*PI),t*6+n,n===4)
    }
   }
   pollen(g,[x,571],clock*1.574,29,346,146,.92)
   g.restore()
  }
 }
}
function shield(g,d,t,k,r){
 g.save();g.translate(...d);g.scale(r/60,r/60);g.globalAlpha*=k
 shine(g,zero,104,ice,.65)
 const v=[[0,-54],[-49,-36],[-41,14],[-25,40],[0,59],[25,40],[41,14],[49,-36],[0,-54]]
 path(g,v,linear(g,-30,-44,60,78,'#087a80','#29e8ad','#01516c','#29c9ef'),'#fff583',3.3)
 path(g,[v[0],v[1],v[2],v[4],zero],'#14498aab','#e9ffff',1.8)
 path(g,[v[4],v[7],v[0],zero],'#79ff7666','#eeffff',1.6)
 stroke(g,v.map(([x,y])=>[.89*x,.89*y]),'#abffb8',1.55)
 drop(g,[0,-4],24,t,true)
 glint(g,v[0],28,sun)
 g.restore()
}
// Actual deltas drive the heal and guard layers independently.
export function receive(g,a,p,t){
 const late=!!a.release&&t>a.release-.225
 const time=late?a.release:(a.mendAt||a.hit),dt=t-time,ult=a.id==='ult'
 if(dt<-.191||dt>(ult?1.468:1.13))return
 for(const i of a.order){
  const n=late?a.next.gains[i]:a.delta[i],guard=late?0:a.guard[i]
  if(!n&&!guard)continue
  const d=target(a,p,i),x=place(a,i),dy=liftAt(a,i)
  const intensity=ult?1.35:late?.806:a.aim===i?1.124:.95
  const k=W(dt,-.119,.092,ult?.489:.204,ult?1.22:.794)
  if(n){
   pool(g,[x,565+dy],(55+86*S(dt,-.11,.217))*intensity,t,k,a.rank)
   burst(g,d,dt,120*intensity,ult?37:16,lime,ult?.623:.442)
   shine(g,d,139*intensity,mint,k*.51)
   pollen(g,[x,547+dy],(a.flow??t)*1.647,ult?23:19,321,103,k)
   const u=S(dt,0,.583)
   for(let j=0;j<3;j++){
    const c=[x+(j-1)*87,489+dy+34*cos(3*j)-u*(139+28*j)]
    if(k>.01){
     g.save();g.globalAlpha*=k
     cross(g,c,(18+6*cos(t*6+j))*intensity)
     g.restore()
    }
   }
  }
  if(guard){
   const dt=t-a.shieldAt,l=W(dt,-.181,.021,ult?.487:.234,ult?1.122:.709)
   const c=add(d,[a.pos[i]===2?-86:84,26-18*S(dt,-.1,.22)])
   burst(g,c,dt,79,11,ice,.317)
   if(l>.001)shield(g,c,t,l,48*l*(1+.167*W(dt,-.07,.04,.063,.193)))
  }
 }
}
