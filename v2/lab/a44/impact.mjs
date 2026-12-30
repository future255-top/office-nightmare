import {PI,cos,sin,tau,N,S,W,arc,stroke,path,point,glint,line,add,inter,aura,rgb,zero,ice,burst}
 from '../../../docs/simulations/a37-jewels.mjs'
import {buckler} from '../../../docs/simulations/a37-combat.mjs'
import {brass} from '../a43/clock.mjs'
const hot='255,63,8',sun='255,198,49'

// Local pool on the target's floor. The side facing the camera passes
// around the shoes, with no change to the actual selection markers.
export function pool(g,x,d,late,front){
 const a=W(d,-.52,-.216,.025,.365)
 if(!a)return
 const size=1-.254*S(d,-.398,0)+.51*S(d,0,.303)
 const hi=late?hot:brass,r=130*size
 g.save();g.translate(x,568);g.scale(1,.17);g.globalCompositeOperation='lighter'
 g.globalAlpha*=a
 const lo=front?0:PI,end=lo+PI
 if(!front)aura(g,zero,r*1.5,hi,.57)
 for(const [w,c] of [[22,rgb(hi,.35)],[7,rgb(hi,.67)],[2.5,'#fff1c1']])arc(g,0,0,r,r,c,w,lo,end)
 for(let i=0;i<60;i++){
  const h=tau*i/60+1.79*d,b=(h+tau)%tau
  if(b<lo||b>end)continue
  stroke(g,[point(h,r+4),point(h,r+(i%5?10:21))],i%5?'#ff8b38':'#fffad1',i%5?1.95:4)
 }
 g.restore()
}
export function guard(g,r,route,d){
 if(!r.stop||d<-.331||d>.485)return
 const c=route.hit.shield
 const v=S(d,-.318,-.146),push=W(d,-.011,.052,.059,.168)
 const size=v*(r.full?58:51)*(1-.185*push)
 const visible=1-S(d,r.full?.146:.01,r.full?.352:.098)
 if(visible>0){
  g.save();g.globalAlpha*=visible
  buckler(g,c,size,(1-r.lane)*.244,route.skew*.046-.072,1,true)
  if(d>=0&&r.broken){
   for(let j=0;j<7;j++){
    const a=2.39*j
    stroke(g,[c,add(c,point(a,18)),add(c,point(a+.3,25)),add(c,point(a,43))],'#e9ffff',2.4)
   }
  }
  g.restore()
 }
 if(d<0)return
 const u=1-(1-d/.485)**2,k=1-u
 glint(g,c,53*W(d,-.01,.026,.057,.185),ice)
 if(r.full){
  // The hand stops at the shield. Blue arcs escape at a tangent.
  g.save();g.translate(...c);g.rotate(route.skew);g.globalAlpha*=k
  for(const z of [-1,1]){
   const h=q=>[-(21+91*q)*q,z*(38+111*q)]
   const pts=Array.from({length:15},(_,j)=>h(j*u/14))
   line(g,pts,ice,4)
   glint(g,h(u),21,ice)
   for(let j=0;j<7;j++){
    const q=.25+.63*N(j),p=h(q*u)
    stroke(g,[p,add(p,[-23*q,-z*18])],'#f6ff87',1.8)
   }
  }
  for(const radius of [59,68])arc(g,0,0,(radius+72*u)*.64,radius+65*u,'#daffff',2.35)
  g.restore()
  burst(g,c,d,116,24,ice,.421)
 }else{
  g.save();g.globalAlpha*=k
  for(let j=0;j<14;j++){
   const h=j*2.399,n=13+N(j)*17
   const dis=20+u*(56+66*N(j))
   const here=add(c,[cos(h)*dis,sin(h)*dis*.77+65*u*u])
   const A=add(here,point(h+u*5,n*k)),B=add(here,point(h+u*5+2,11*k))
   const C=inter(A,here,1.52)
   path(g,[A,B,C],'#0092f4','#c7ffff',1.78);path(g,[A,B,here],'#baffff')
  }
  g.restore()
  if(d<.164){
   const b=inter(c,route.hit.shoulder,S(d,0,.062)),a=inter(c,route.hit.shoulder,S(d,.062,.164))
   line(g,[a,b],brass,7*(1-S(d,.08,.164)))
   glint(g,b,28,brass,1-S(d,.062,.164))
  }
 }
}
// A brief tangential shower from the struck rim, then a short compression
// wave at the shoulder. The latter is absent on a complete block.
export function strike(g,r,route,d,late){
 if(d<0||d>.61)return
 const {end,shoulder}=route.hit
 if(d<.33){
  const u=d/.33,dis=1-(1-u)**3
  g.save();g.translate(...end);g.globalAlpha*=(1-u)**1.4
  g.globalCompositeOperation='lighter';g.rotate(route.skew)
  for(let i=0;i<23;i++){
   const q=i%2?1:-1
   const a=q*(1.39+N(i)*1.47)
   const len=dis*(68+N(i+32)*85)
   const tip=point(a,len)
   const base=point(a,len*(.51+.39*u))
   const corner=add(base,point(a+PI/2,(2+N(i)*4)*(1-u)))
   path(g,[base,corner,tip],i%3?'#ff9907':'#fff9b3')
   stroke(g,[base,tip],'#ffe9a7',1.51)
  }
  g.restore()
 }
 if(!r.loss)return
 const time=d-(r.broken?.062:0)
 if(time<0||time>.534)return
 const u=time/.534,k=(1-u)**1.94,power=r.broken?.68:late?1.14:1
 const spread=1-(1-u)**3
 g.save();g.translate(...shoulder);g.globalAlpha*=k
 g.globalCompositeOperation='lighter'
 aura(g,zero,113*power,hot,.76)
 aura(g,zero,62*power,sun,.89)
 const r0=(24+119*spread)*power
 for(const direction of [-1,1]){
  const a=direction*PI/2+.63*spread
  arc(g,0,0,r0,r0*.67,'#ffa73a',2.26,a-1.42,a+1.42)
  for(let i=0;i<15;i++){
   const h=a+(i-7)*PI/17
   stroke(g,[point(h,r0*.86),point(h,r0*(i%3?.93:1.04))],i%3?'#ff9013':'#fff0ac',i%3?1.48:3)
  }
 }
 g.restore()
 burst(g,shoulder,time,130*power,27,late?hot:brass,.473)
 glint(g,shoulder,49*power*k,brass,.82*k)
}
