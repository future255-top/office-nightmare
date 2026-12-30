import {S,W,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,zero,
  blue,ice,gold,rgb,glint,line,arc,gem,curve,ribbon,burst,floor,dome} from './a37-jewels.mjs'
import {source,feet,targets} from './a37-actions.mjs'

// A shield seen edge-on as the arm accelerates, then in perspective as it hits.
export function buckler(g,o,size,yaw,roll,rank=1,charge=false){
 if(size<.2)return
 const b=[[0,-1],[.46,-.81],[.84,-.74],[.826,-.21],[.717,.242],[.414,.724],[0,1.05],[-.414,.724],[-.717,.242],[-.826,-.21],[-.84,-.74],[-.46,-.81]]
 g.save();g.translate(...o);g.rotate(roll)
 const proj=([x,y],z=0)=>{
  const d=cos(yaw)*z-sin(yaw)*x
  const k=size/(1-.19*d)
  return [k*(x*cos(yaw)+sin(yaw)*z),k*(y+.057*d)]
 }
 const rim=(s,z)=>b.map(([x,y])=>proj([x*s,y*s],z))
 const O=rim(1,.05),rear=rim(1,-.16),star=rim(.91,.097),inside=rim(.812,.115),crest=proj(zero,.348)
 g.lineJoin='round'
 aura(g,zero,size*1.6,blue,.58)
 path(g,rear,'#14346b','#038fff',size*.06)
 for(let i=0;i<12;i++){
  const j=(i+1)%12
  path(g,[O[i],O[j],rear[j],rear[i]],['#013b78','#248cd2','#14479a'][i%3],'#52dfff',1.2)
 }
 for(let i=0;i<12;i++){
  const j=(i+1)%12
  const [a,c]=[O[i],O[j]],u=inside[i],v=inside[j]
  path(g,[a,c,v,u],i%3===0?'#229dde':'#0a71d0')
  path(g,[a,c,star[j],star[i]],i%2?'#8feeff':'#eeffff')
  path(g,[a,star[i],c],i%3?'#3ce0ff':'#1486fa')
  path(g,[u,v,crest],['#044486','#052d76','#0088de','#0357b7','#0495e2','#062674'][i%6],'#46d8ff88',1)
  path(g,[u,inter(crest,v,.38),v],i%3?'#5fedff44':'#e0ffff66')
 }
 const closed=p=>[...p,p[0]]
 stroke(g,closed(star),charge?'#ffd069':'#aaeaff',size*.042)
 stroke(g,closed(inside),'#f1ffff',size*.017)
 if(rank===2)stroke(g,closed(rim(1.083,0)),'#88faff',2.45)
 for(const i of [0,2,6,10]){
  const p=star[i]
  gem(g,p,size*(i%6===0?.105:.084),.24,0,true)
 }
 gem(g,crest,size*.453,.435+yaw*2,-.06)
 glint(g,O[10],size*.34);glint(g,O[3],size*.24)
 g.restore()
}
export function bash(g,p,a,t){
 const o=source(p),b=p.points?.boss??(a.before.b?add(p.hydra.crest,[0,-38]):p.hydra.crest)
 const light=W(t,0,.168,.323,.535),powered=a.before.sh[a.owner??0]>0
 const v=S(t,.23,a.at),tang=Math.atan2(b[1]-o[1],b[0]-o[0])
 const F=q=>curve(o,b,q,0,-66)
 if(t<.64){
  const pos=F(v),r=(powered?66:51)*W(t,.015,.209,.548,.635)
  for(const d of [-1,1]){
   const angle=PI*(t*2.35+d*.5)
   const f=q=>add(F(q),[sin(angle)*16*sin(q*PI),d*(39+6*cos(angle))*sin(q*PI)])
   if(v>0&&v<1)ribbon(g,f,v,5,ice,.457)
   if(powered)arc(g,...o,51*light,53*light,'#ffe19ace',2.8,angle,angle+2.34)
  }
  ribbon(g,F,v+S(t,a.at,.65)*.54,16,blue,.52)
  buckler(g,pos,r,-.09-.91*S(t,.17,.354)+.59*S(t,.365,.556),-.26+v*.49,a.rank,powered)
  glint(g,pos,51*W(t,.16,.246,.25,.334))
  if(powered)for(const d of [-1,1]){
   const z=t*7+d
   const c=add(pos,[sin(z)*r*.77,d*r*.805])
   if(t>.206&&t<.583)gem(g,c,r*.179,z,-.11,true)
  }
 }
 const dt=t-a.at
 if(dt>=0&&dt<.592){
  const u=1-(1-dt/.592)**3,k=(1-u)**.64,r=41+161*u
  g.save();g.translate(...b);g.rotate(tang);g.globalAlpha*=k
  for(const i of [0,1,2]){
   arc(g,i*19,0,r*.39,r*(1-i*.125),['#cffbff','#16baff','#ffd472'][i],i?2.36:5)
  }
  for(let i=0;i<11;i++){
   const h=i*2.39
   const q=point(h,r*(.71+.21*N(i)))
   const q1=point(h+.081,r*.29),q2=point(h-.09,r*.57)
   stroke(g,[zero,q1,q2,q],i%3?'#5cdeff':'#fff4af',2.4)
  }
  g.restore()
  burst(g,b,dt,powered?176:131,powered?47:32,ice)
 }
}
export function copies(g,p,a,t){
 const o=source(p),G=targets(p)
 for(const [i,dest] of G.entries()){
  if(!a.gain[i])continue
  const start=.141+i*.016,u=S(t,start,.49+i*.023),j=i-1
  const [x0,fy]=p.points?.feet[i]??[feet[i],572]
  const lx=x0-(p.points&&i?2:0)
  const k=W(t,.388,.598,.956,1.355)
  const F=q=>curve(o,dest,q,[63,0,0][i],-[30,76,108][i])
  const h=F(u)
  if(k>0){
   const f=1-(1-S(t,.39,.69))**3,w=(i?156:148)*f,cap=fy-8-dest[1]
   if(w>12)dome(g,[lx,fy-8],w,cap*(.78+.22*f),t,k,a.rank)
   floor(g,lx,fy-9,w,k,t*.37,a.rank)
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=k
   for(let j=0;j<20;j++){
    const step=(N(j+22)+t*.91)%1
    const x=lx+cos(j*2.4)*w*.9,y=fy-18-step*cap*.74
    flash(g,[x,y],(.85+N(j)*3.1)*sin(step*PI),'#d0ffff')
   }
   g.restore()
  }
  if(u>0&&t<.703)ribbon(g,F,u+.46*S(t,.526,.7),7,blue,.44)
  const visible=W(t,start,start+.11,.98,1.344)
  if(visible>0){
   const radius=(24+9*u+3*(a.rank-1))*visible
   g.save();g.globalAlpha*=visible
   aura(g,h,77,blue,.88)
   gem(g,h,radius,4*t+i*.943,j*(1-u)*.55)
   glint(g,add(h,[0,-radius]),21)
   g.restore()
  }
  burst(g,dest,t-.56,67,13,ice,.446)
 }
}
export const wardPoint=(p,t)=>add(p.points?.base??[433,572],[118-23*W(t,1.72,1.795,1.825,2.1),-201])
export function intercept(g,p,a,t){
 const o=source(p),keeper=p.points?.boss??add(p.hydra.crest,[0,-38]),origin=targets(p)[a.intent.target[0]]
 const id=a.intent.target[0],diverts=a.intent.target.length===1&&id!==(p.points?.owner??0)
 const lock=S(t,.233,.519),ward=wardPoint(p,t)
 const impact=W(t,a.last-.019,a.last+.052,a.last+.081,a.last+.334)
 const tilt=.197+.319*S(t,.112,.513)+.073*W(t,1.26,1.603,1.681,1.974)-.218*impact
 const k=W(t,.079,.497,1.906,2.207)
 const fold=S(t,.078,.469),at=inter(o,ward,fold)
 const aim=diverts?curve(origin,ward,lock,0,-66):ward
 if(t<a.last){
  g.save();g.globalAlpha*=W(t,-.465,-.171,1.14,1.448)
  const end=diverts?aim:at
  const r=diverts?1-lock:0
  stroke(g,[keeper,end],rgb(gold,.84),2.6)
  g.setLineDash([6,7]);g.lineDashOffset=-t*63
  stroke(g,[keeper,end],'#fff9b2',1.51);g.setLineDash([])
  for(let j=0;j<4;j++){
   const b=j*PI*.5+t*1.7
   arc(g,...end,23,23,'#ffe774',2.98,b,b+1.031)
  }
  if(r>0)glint(g,end,27,gold,r)
  g.restore()
 }
 if(k<=0)return
 const [gx,gy]=p.points?.base??[feet[0],572]
 floor(g,gx,gy-13,147,k,t*.41,a.rank)
 if(diverts&&t<.691)ribbon(g,q=>curve(origin,ward,q,0,-66),lock+.47*S(t,.516,.694),4.6,gold)
 const pulse=1+impact*.06
 const size=140*k*pulse
 // The diamond of the reward illustration tilts into the line of fire.
 g.save();g.translate(...at);g.rotate(tilt);g.scale(.67*size,size)
 const top=[0,-1],R=[.81,-.175],base=[0,1.04],L=[-.723,-.193],ridge=[.21,-.087]
 const outline=[top,R,base,L,top]
 g.lineJoin='round'
 g.globalAlpha*=k
 aura(g,zero,1.63,blue,.55)
 for(let i=0;i<4;i++){
  const [a,b]=outline.slice(i,i+2)
  const d=inter(a,b,.72)
  path(g,[a,b,ridge],['#b9fcff','#0c85e4','#0242ab','#054d97'][i],'#9de9ff',.009)
  path(g,[a,d,ridge],['#36d9ff','#12358c','#0daffe','#0886e5'][i])
  path(g,[a,b,inter(d,ridge,.53)],'#bdf9ff40')
 }
 stroke(g,outline,'#0e64c8',.122);stroke(g,outline,'#7beeff',.083);stroke(g,outline,'#f7ffff',.029)
 stroke(g,outline.map(x=>inter(zero,x,.884)),'#fdd47c',.024)
 if(a.rank===2)stroke(g,outline.map(x=>inter(zero,x,1.13)),'#fff1a4',.023)
 stroke(g,[top,ridge,base],'#edffff',.028)
 g.restore()
 if(k>.3){
  for(const side of [-1,1]){
   const a=add(at,point(tilt+side*PI/2,size))
   glint(g,a,29*k)
  }
  gem(g,at,19*k,t*5,tilt,true)
 }
 const u=S(t,a.last-.398,a.last)
 if(t>a.last-.44&&t<a.last){
  const F=v=>inter(keeper,ward,v),P=F(u)
  ribbon(g,F,u,12,gold,.57)
  gem(g,P,24,t*12,1.17,true);glint(g,P,36,gold)
 }
 const dt=t-a.last
 if(dt>=0&&dt<.433){
  const f=u=>curve(ward,add(keeper,[-137,-127]),u,13,32)
  ribbon(g,f,dt*3.86,7,gold,.476)
  burst(g,ward,dt,137,28,gold,.403)
 }
}
