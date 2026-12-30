import {teamPoint} from '../../v2/live/space.mjs'
import {S,W,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,zero,
  blue,ice,gold,lime,rgb,glint,line,arc,gem,curve,ribbon,burst,floor,dome} from './a37-jewels.mjs'
import {source,feet,targets} from './a37-actions.mjs'
import {buckler} from './a37-combat.mjs'

// A pair of articulated fans with nine separate metal-backed glass feathers
// per side. First the short inner feathers, then the blue flight feathers.
function wing(g,side,T,t){
 g.save();g.scale(side,1)
 for(let i=8;i>=0;i--){
  const v=i/8,s=S(T,.049*i,.56+.045*i)
  if(!s)continue
  const pulse=sin(t*4.3-.47*i)
  const root=[40+v*18,-19+v*63]
  const tip=[281-123*v, -127+232*v-10*sin(PI*v)+6*pulse]
  const len=Math.hypot(tip[0]-root[0],tip[1]-root[1])
  const angle=Math.atan2(tip[1]-root[1],tip[0]-root[0])
  g.save();g.translate(...root);g.rotate(angle+(1-s)*1.31)
  g.scale(s,.23+.77*s)
  const h=27-v*11
  const p=[[0,0],[len*.27,-h*.67],[len*.65,-h*.48],[len,0],[len*.746,h*.75],[len*.37,h],[0,h*.84]]
  const m=[len*.4,h*.37],n=[len*.73,h*.23]
  path(g,p,linear(g,0,0,len,0,'#042466','#043aab','#008fff','#80ecff'),'#a9eeff',1.55)
  path(g,[p[0],p[1],m],'#3eaeff')
  path(g,[m,p[1],p[2],n],linear(g,0,0,len,0,'#012260','#0756d6','#25f1ff'))
  path(g,[m,n,p[5]],'#0353b9');path(g,[p[3],n,p[2]],'#6bd9ff')
  path(g,[p[3],n,p[4]],'#b2f6ff');path(g,[m,p[4],p[5]],'#0c7ce7af')
  path(g,[p[5],m,p[6]],'#001c68')
  stroke(g,[p[6],p[5],p[4],p[3]],i%4?'#71e6ff':'#fff3ae',1.97)
  stroke(g,[p[0],m,n,p[3]],'#eeffffaa',1)
  if(i<2){
   stroke(g,p.slice(0,4),'#d78b2b',5.51-i*2.88)
   stroke(g,p.slice(0,4),'#fff4af',2.45-i)
  }
  g.save();g.globalCompositeOperation='lighter'
  aura(g,[len*(.6+.38*sin(4*t-i*.45)),0],h*1.23,ice,.51);g.restore()
  glint(g,p[3],9+7*(.5+.5*pulse),ice,.77)
  g.restore()
 }
 // Gilt shoulder joint and two blue facets where the feathers meet the crest.
 const spine=[[27,28],[69,53],[97,36],[120,-8],[147,-59],[102,-33],[63,-25],[43,-48]]
 path(g,spine,linear(g,74,-61,32,115,'#fffada','#dfa749','#80410f','#fff2ab','#a35c14'),'#fff3cb',2.2)
 path(g,[[50,19],[91,18],[139,-51],[102,-29],[60,-17]],'#ffd477')
 path(g,[[58,31],[95,20],[133,-45],[94,1],[68,6]],'#4e2f26')
 path(g,[[53,31],[90,35],[114,-11],[89,13],[68,18]],'#ffba3c')
 gem(g,[94,-11],14,.8, .33)
 g.restore()
}
export function archiveCrest(g,o,s,T,t){
 if(s<.01)return
 g.save();g.translate(...o);g.scale(s,s)
 g.globalAlpha*=Math.min(1,s*2)
 aura(g,zero,236,blue,.78)
 if(T>0)for(const d of [-1,1]){
  g.save();g.globalAlpha*=S(T,0,.306)
  wing(g,d,T,t);g.restore()
 }
 g.save()
 g.lineJoin='round'
 const crest=[[0,-99],[33,-83],[84,-72],[80,11],[61,54],[0,105],[-61,54],[-80,11],[-84,-72],[-33,-83],[0,-99]]
 const inner=crest.map(x=>inter(zero,x,.855))
 path(g,crest,linear(g,-70,-102,108,205,'#fdf1ae','#ffd96c','#b4771f','#ffe08c','#ab5a17','#fff5a8'),'#fffce2',2)
 for(let j=0;j<10;j++){
  const a=crest[j],b=crest[j+1],u=inner[j],v=inner[j+1]
  path(g,[a,b,v],j%2?'#ffcd6c':'#ffeda1')
  path(g,[a,u,v],j%2?'#7b411d':'#d48216')
  path(g,[u,v,zero],['#0379d8','#086fef','#021c66','#062f9c','#0742b9'][j%5],'#6bceff',.6)
  path(g,[u,v,inter(v,zero,.64)],j%2?'#1f91ed96':'#0051d976')
 }
 stroke(g,inner,'#fffbd9',2.35)
 stroke(g,crest.map(v=>inter(zero,v,.78)),'#08d1ff',1.6)
 gem(g,[0,-1],63,t*1.7)
 gem(g,[0,-90],13,t,0,true)
 for(const i of [-1,1])glint(g,[i*81,-70],28)
 glint(g,[0,101],37)
 g.restore();g.restore()
}
function pull(g,o,t,[x,y]=[feet[0],572],flow=t){
 const v=W(t,0,.472,.982,1.52)
 if(!v)return
 g.save();g.globalAlpha*=v
 floor(g,x,y-10,153,v,flow*1.25,2)
 // Accretion from the floor and the outer room, not from either other hero.
 for(let i=0;i<62;i++){
  const f=(flow*(.86+.56*N(i+2))+N(i+26))%1
  const side=i%2?-1:1
  const origin=i%3?[o[0]+side*(102+345*N(i+43)),520+43*N(i)]:[o[0]+side*(182+141*N(i)),112+131*N(i+230)]
  const F=q=>curve(origin,o,q,side*52,side*44)
  const x=F(f),a=sin(PI*f)
  if(i%5===0){
   ribbon(g,F,f,1.9,blue,.38)
   gem(g,x,6.7*a,flow*5,i*.74,i%4===0)
  }else{
   stroke(g,[F(Math.max(0,f-.078)),x],rgb(ice,a*.797),1.37)
   flash(g,x,a*(2+3*N(3*i)),'#e0ffff')
  }
 }
 for(let i=0;i<3;i++){
  g.save();g.translate(...o);g.rotate(.75*i-.91+flow*.85)
  const r=(102-10*i)*(1-.32*S(t,.5,1.08)),a=i*2.31+flow*6
  arc(g,0,0,r,r*.44,'#33b4ff9b',2.1)
  arc(g,0,0,r,r*.44,'#e2ffff',2.34,a,a+1.36)
  glint(g,[r*cos(a),r*.44*sin(a)],17)
  g.restore()
 }
 g.restore()
}
export function inscription(g,p,a,t){
 const o=source(p),center=teamPoint(a,[817,239+6*sin(3*t)])
 pull(g,o,t,p.points?.base,a.flow)
 const v=S(t,.71,1.548),up=q=>curve(o,center,q,-24,-74),z=up(v)
 if(t>.71&&t<1.78)ribbon(g,up,v+.51*S(t,1.548,1.78),20,blue,.49)
 const ready=S(t,.977,1.731),unfold=S(t,1.15,2.067)
 const swell=.086*W(t,1.74,2.01,2.095,2.326)
 const cast=S(t,2.098,a.at)
 const contacts=targets(p)
 const alive=a.gain.map((n,i)=>n?i:-1).filter(i=>i>=0)
 // The winged crest releases one diamond per living target.
 const cover=W(t,2.083,a.at,4.234,4.678)
 if(cover>0){
  const u=1-(1-S(t,2.083,2.561))**2
  g.save();g.translate(...(a.centre??[0,0]))
  const x=828,h=440,rx=567
  const wy=151+413*u
  dome(g,[x,wy],rx*Math.max(.062,u),h*Math.max(.097,u),t,cover*.88,2,true)
  floor(g,x,562,rx,cover*u,t*.21,2)
  g.save();g.globalAlpha*=u*cover
  for(const d of [-1,1])for(let i=0;i<4;i++){
   const x0=x+d*(rx-42*i),size=69+18*i+25*sin(5*t+i)
   const light=linear(g,0,562,0,-size,'#a5ffffc9','#06bcff6a','#089bff00')
   path(g,[[x0-13,564],[x0-2,565-size],[x0+2,565-size],[x0+13,564]],light)
   glint(g,[x0,558],21)
  }
  g.restore();g.restore()
 }
 const hold=W(t,.518,.837,2.912,3.54)
 if(hold>0){
  g.save();g.globalAlpha*=hold
  if(!ready||ready<1)gem(g,z,(12+49*S(t,.5,1.08))*(1-ready),4*t)
  archiveCrest(g,z,(.918+swell+.058*cast)*ready,unfold,a.flow??t)
  g.restore()
 }
 const scatter=W(t,1.47,1.936,2.73,3.157)
 if(scatter>0){
  g.save();g.globalAlpha*=scatter
  for(const i of alive){
   const start=add(center,[(i-1)*108,i===1?-118:-88])
   const to=contacts[i],d=i-1
   const F=q=>curve(start,to,q,d*67, d?-71:-17)
   const m=F(cast)
   if(t>2.101&&t<2.71)ribbon(g,F,cast+S(t,2.48,2.71)*.441,10,blue,.44)
   aura(g,m,52,blue,.7)
   gem(g,m,21+6*(i===1)+5*cast,(a.flow??t)*3+i*1.12)
   glint(g,add(m,[0,-23]),17)
  }
  g.restore()
 }
 for(const i of alive){
  const k=W(t,2.23,2.51,4.24,4.71)
  const [x,y]=p.points?.feet[i]??[feet[i],572]
  floor(g,x-(p.points&&i?2:0),y-9,135,k*.82,t*.27)
  burst(g,contacts[i],t-a.at,82,16,ice,.556)
 }
 const ripple=S(t,2.162,2.692)
 if(t>2.162&&t<2.692){
  g.save();g.globalAlpha*=sin(ripple*PI)
  arc(g,center[0],center[1],577*ripple,317*ripple,'#aeffff',3.3)
  g.restore()
 }
}
function breath(g,head,end,t,dt,idx){
 const lit=W(dt,-.654,-.325,.022,.251)
 if(!lit)return
 g.save();g.globalAlpha*=lit
 const u=S(dt,-.369,0),cut=S(dt,.012,.227)
 const sign=idx-1
 const F=q=>curve(head,end,q,sign*19,12)
 const x=F(u)
 glint(g,head,31+14*sin(23*t+2*idx),lime)
 if(u>0){
  for(let i=0;i<4;i++){
   const start=i*1.43+21*t
   const G=q=>add(F(q),point(start+q*7,11*sin(PI*q)))
   ribbon(g,G,u,5.88,lime,u-cut)
  }
  stroke(g,[F(cut),x],'#e8ffca',4)
  glint(g,x,36,lime)
 }
 g.restore()
}
export function returnFire(g,p,a,t){
 const dt=t-a.last,points=targets(p)
 if(dt<-.689||t>a.back+.654)return
 const center=add(p.hydra.crest,[-80,-26])
 for(const i of a.strike.target){
  const head=p.hydra.heads[i].jaw
  const dest=add(points[i],[(1-i)*43,11])
  breath(g,head,dest,t,dt,i)
  if(!a.stop[i])continue
  const k=W(dt,-.222,-.082,.103,.371)
  if(k){
   g.save();g.globalAlpha*=k
   buckler(g,dest,63*k,(i-1)*-.407,0,1,true)
   g.restore()
  }
  burst(g,dest,dt,117,25,ice,.41)
  if(a.strike.reflected&&dt>=0&&dt<.519){
   const u=S(dt,.074,.334),F=q=>curve(dest,center,q,(i-1)*-27,87)
   ribbon(g,F,u+.55*S(dt,.334,.51),10,blue,.53)
   gem(g,F(u),17*W(dt,.042,.109,.285,.368),t*11)
  }
 }
 if(!a.strike.reflected)return
 const u=S(dt,.29,.566)
 const F=q=>curve(center,p.hydra.crest,q,83,-113)
 if(dt>=.21&&t<a.back+.201){
  ribbon(g,F,u+S(t,a.back,a.back+.201)*.58,20,ice,.58)
  gem(g,F(u),38*W(dt,.243,.329,.559,.618),t*13,.39)
 }
 burst(g,p.hydra.crest,t-a.back,196,55,ice,.587)
}
