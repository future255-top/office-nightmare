import {source} from './a35-links.mjs'
import {tau,clamp,add,spin,smooth as S} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {point,inter as mix,noise as N,stroke,path,flash,windowAt as W,circle} from './a32-watch.mjs'
import {quad,crystal,trail,ruby,honey} from './a33-sum.mjs'
import {core,flank,jewel} from './a35-seal.mjs'
import {pose,release,hit,rest} from './a35-action.mjs'
const {cos,sin,PI}=Math
export function centre(m,t,a){
 return [(m.hand[0]+m.farHand[0])/2+7-(a?.field?.party||a?.field?.source?0:(a?.shift||0))*S(t,.45,1.46),278+(a?.wide?16:0)-65*S(t,.46,1.27)+4*S(t,1.8,release)]
}
export function sizeAt(a,t){
 const growth=S(t,.625,1.305)*(1+.014*sin(PI*S(t,1.03,1.48)))
 const lock=1-.23*S(t,1.91,2.092)+.25*S(t,2.092,release)
 return growth*lock*(a.wide?1.38:1)*(.79+.058*(a.power??a.contributors.length))
}
export function flight(a,p,t){
 const start=centre(pose(a,release,p.t+release-t).chronos,release,a)
 const end=p.hydra.crest
 return u=>quad(start,add(start,[167,-33]),end,u)
}
export function current(p,o,link,scale){
 const d=link.side,src=source(p,link.id)
 if(!src)return null
 const end=add(o,[d*123*scale,0])
 return u=>quad(src,add(end,[d*157,-68]),end,u)
}
function thread(g,fn,u,width,col,hue=col===ruby?'#ff1624':'#ff7706'){
 if(u<.001||width<.01)return
 g.save();g.globalCompositeOperation='lighter'
 trail(g,fn,0,u,width*2.7,hue+'2d')
 trail(g,fn,0,u,width,hue+'c1')
 trail(g,fn,0,u,width*.29,'#fffddb')
 aura(g,fn(u),width*3,col,.72)
 g.restore()
}
export function shade(g,a,p,t){
 if(t<=0||t>=rest)return
 const hold=W(t,.01,.83,release,hit+.20)
 const contact=W(t,hit-.072,hit+.03,hit+.06,hit+.58)
 const fade=.57*hold+.21*W(t,1.58,2,2.17,hit)+.33*contact
 g.save()
 const cover=g.createRadialGradient(824,261,40,831,295,902)
 cover.addColorStop(0,'rgba(15,0,17,'+fade+')')
 cover.addColorStop(.64,'rgba(12,2,23,'+.78*fade+')')
 cover.addColorStop(1,'rgba(3,6,26,'+.46*fade+')')
 g.fillStyle=cover;g.fillRect(0,79,1672,508)
 g.globalCompositeOperation='lighter'
 g.save();g.translate(...p.hydra.crest);g.scale(1,.32)
 aura(g,[0,417],521,honey,.6*contact)
 g.restore()
 g.translate(812,552);g.scale(1,.27)
 const power=W(t,.05,.59,release,hit+.33)
 aura(g,[0,0],268,ruby,power*.76)
 g.globalAlpha=power
 for(const d of [1,-1]){
  const r=146+23*d+15*sin(t*4.2+d)
  for(let i=0;i<12;i++){
   const h=i*PI/6+t*d*1.14
   circle(g,r,null,d===1?'#ff4829':'#ffbc45',3,h,h+.448)
   stroke(g,[point(h,r-12),point(h,r+11)],'#ffd171',3)
  }
 }
 g.restore()
}
function pull(g,p,a,t,o,size){
 const capture=W(t,.02,.57,1.53,2.095)
 if(!capture)return
 g.save();g.globalCompositeOperation='lighter'
 // Crystal fragments rise from the reflective floor and accelerate into each palm.
 for(const d of [-1,1]){
  const dest=d<0?p.chronos.farHand:p.chronos.hand
  for(let i=0;i<41;i++){
   const j=i+(d===1?138:0),s=(t*(.55+N(j)*.72)+N(j+231))%1
   const x=dest[0]+d*(53+N(j+847)*456),y=411+N(j+333)*155
   const c=[x+d*32,129+N(j+45)*255]
   const f=u=>quad([x,y],c,dest,u)
   const u=s**1.44
   g.globalAlpha=capture*W(s,0,.18,.88,1)*(.3+.59*N(j+716))
   const q=f(u),r=2+N(j+52)*6
   if(i%3===0)trail(g,f,Math.max(0,u-.11),u,1.73,'#ff63088b')
   if(i%7!==2)crystal(g,q,r,i+t*d*4.7,i%2)
   else{
    g.font='bold 19px "DejaVu Serif",serif';g.fillStyle='#ffae70'
    g.fillText(['π','2','7','Σ','4','8'][(i-2)/7],...q)
   }
  }
 }
 g.restore()
 for(const link of a.links??[]){
  const at=link.side<0?.34:.53,u=S(t,at,at+.77),f=current(p,o,link,size)
  if(!f)continue
  const k=W(t,at,at+.21,1.35,1.93)
  if(!k)continue
  const col=link.glow
  g.save();g.globalAlpha=k
  thread(g,f,u,6.1,col,link.trail)
  g.globalCompositeOperation='lighter'
  aura(g,f(0),47,col,.68);flash(g,f(0),11)
  for(let n=0;n<23;n++){
   const v=(n/23+t*.74)%1
   if(v>u)continue
   const q=add(f(v),point(t*8+n,18*sin(PI*v)))
   flash(g,q,2+n%4,link.tip)
  }
  g.restore()
  if(u<1)flank(g,f(u),link,.64*k,t)
 }
}
export function invoke(g,p,a,t){
 if(t<=0||t>=hit+.043)return
 const m=p.chronos,o=centre(m,t,a),size=sizeAt(a,t)
 const hinge=add(m.base,[19,3]),crest=spin(add(hinge,[7,25]),hinge,m.swing)
 const lit=W(t,0,.14,release,release+.29)
 g.save();g.globalCompositeOperation='lighter'
 aura(g,crest,35,ruby,lit*.57)
 if(t<.44){g.globalAlpha=W(t,.01,.08,.14,.44);flash(g,crest,13)}
 g.restore()
 pull(g,p,a,t,o,size)
 const u=S(t,release,hit)
 const line=t<release?null:flight(a,p,t)
 const centreNow=line?line(u):o
 const handPower=W(t,.025,.51,release,hit)
 for(const d of [1,-1]){
  const hand=d<0?m.farHand:m.hand
  const k=handPower*(d<0?S(m.expose,.16,.53):1)
  if(!k)continue
  g.save();g.globalAlpha=k
  const detach=S(t,release,hit-.028)
  const end=add(centreNow,[d*size*55*(1-detach),size*58*(1-detach)])
  const c=[hand[0]+d*(43+12*sin(t*6+d)),end[1]+13]
  const energy=S(t,.24,.8),cable=v=>quad(hand,c,end,v)
  thread(g,cable,energy,5.6+1.3*sin(10*t+d),ruby)
  const other=v=>add(cable(v),[14*sin(v*9+t*8)*sin(PI*v),15*cos(v*5.7+t*6)*sin(PI*v)])
  thread(g,other,energy,1.7,honey)
  g.globalCompositeOperation='lighter'
  aura(g,hand,58,ruby,.84);aura(g,hand,26,honey,.86)
  flash(g,hand,11+2*sin(18*t+d))
  for(let j=0;j<20;j++){
   const angle=j*2.391+t*4*d,r=(j*9+t*53)%41
   g.globalAlpha=k*(1-r/42)
   crystal(g,add(hand,point(angle,r)),1+N(j)*4,angle,j%2)
  }
  g.restore()
 }
 if(line){
  g.save();g.globalCompositeOperation='lighter'
  for(const d of [-1,1]){
   const f=v=>add(line(v),[110*d*sin(PI*v),-34*sin(PI*v)])
   trail(g,f,Math.max(0,u-.72),u,12,'#fc2e263c')
   trail(g,f,Math.max(0,u-.72),u,2,'#ffbc60')
  }
  g.restore()
 }
 const rot=-.56*(1-S(t,.63,1.53))+tau*u
 const scale=size*(1-(a.wide?.37:.67)*u)*(1-S(t,hit-.021,hit+.036))
 core(g,centreNow,t,a,scale,rot)
}
// One radial fracture event anchored to the moving crest. Rendered behind the team.
export function fracture(g,p,a,t){
 const v=t-hit
 if(v<-.068||v>=.72)return
 const o=p.hydra.crest,d=Math.max(0,v),n=(a.power??a.contributors.length)
 const q=(.75+.125*n),blast=W(v,-.055,.031,.072,.325),fade=1-S(v,.19,.72)
 g.save();g.translate(...o);g.scale(q,q)
 g.globalCompositeOperation='lighter'
 if(blast){
  aura(g,[0,0],280,honey,blast*.71)
  g.save();g.globalAlpha=blast
  const w=(8+n*4)*blast
  // Several broken planes of light, brightest only right at contact.
  g.save();g.rotate(.26)
  for(const z of [-1,1]){
   for(let j=0;j<4;j++){
    const length=(124+j*24)*(z>0?.68:1)
    const x=(j-1.6)*11
    path(g,[[0,0],[x+10*j-10,z*length*.67],[x,z*length],[w*.32,0]],j%2?'#ff8b2757':'#ffc85155')
    stroke(g,[[0,0],[x,z*length*.74]],'#fff59987',1.7)
   }
  }
  flash(g,[0,0],162,'#fff6b8',.18)
  g.restore()
  flash(g,[0,0],15,'#ffffe8',20)
  g.restore()
 }
 if(v<0){g.restore();return}
 for(let i=0;i<3;i++){
  const t=d-.043*i
  if(t<0)continue
  const r=28+(258+i*36)*(1-(1-S(t,0,.62))**3)
  g.save();g.scale(1,.51+i*.12);g.rotate(i%2?.28:-.24)
  g.globalAlpha=fade*(1-S(t,.18,.5))
  for(let j=0;j<12;j++){
   const h=j*PI/6+sin(i*3)*.65+t*(i-1)*1.3
   const c=i===1?'#ff3e1a':'#ffb442'
   circle(g,r,null,c,2+i%2,h,h+.468)
   const a=point(h+.10,r),b=point(h+.49,r),e=point(h+.07,r-26)
   path(g,[a,b,e],i===1?'#ff4a2725':'#ff841f28')
   stroke(g,[point(h,r-12),point(h,r+4)],'#ffe485',3.2)
  }
  g.restore()
 }
 // Allied facets break out of the same single impact.
 for(const link of a.links??[]){
  const dir=link.side, span=S(d,0,.37)
  const f=u=>[dir*252*u, -146*Math.sin(u*2.7)+42*u]
  g.save();g.globalAlpha=fade*(1-S(d,.17,.42))
  thread(g,f,span,6,link.glow,link.trail)
  for(let i=0;i<6;i++)flash(g,f(span*i/6),3+i,link.spark)
  flank(g,f(span),link,.57*(1-S(d,.16,.39)),t)
  g.restore()
 }
 const expand=1-(1-S(v,0,.39))**3
 for(let i=0;i<30+10*n;i++){
  const k=i*2.399,rad=(102+N(72+i)*180)*expand
  const pt=(h,r)=>[cos(h)*r,sin(h)*r*.69]
  g.globalAlpha=fade*(1-S(v,.06,.36))*(.4+N(i)*.56)
  const p1=pt(k,rad),p2=pt(k-.067,rad*.25)
  path(g,[p1,p2,pt(k+.139,rad*.31)],i%2?'#ff762a6b':'#ff231e85')
  stroke(g,[p1,p2],i%3?'#ff8b38':'#fff79d',1.64)
 }
 g.globalAlpha=1
 aura(g,[0,0],174,ruby,blast*.72)
 aura(g,[0,0],72,honey,blast*.82)
 g.globalCompositeOperation='source-over'
 for(let i=0;i<37+n*16;i++){
  const j=77+i,l=(N(j)*.4+.25),w=clamp(d/l)
  if(w>=1)continue
  const dir=i*2.4,r=(46+234*N(j+963))*(1-(1-w)**3)
  const pos=[cos(dir)*r,sin(dir)*r*.75+76*w*w]
  g.globalAlpha=(1-S(w,.52,1))*S(d,.042,.137)*.97
  crystal(g,pos,(4+7*N(j+61))*(1-w*.59),dir+.42+w*6,i%2)
  if(i%6===0)flash(g,pos,6)
 }
 g.globalAlpha=1
 // Brief, readable imprint. The fading mark is not another hit.
 const imprint=W(d,.13,.20,.27,.49)
 if(imprint){
  g.save();g.globalAlpha=imprint
  g.scale(.87+.34*S(d,.1,.56),.87+.34*S(d,.1,.56))
  circle(g,60,'#4b021cec','#ffbf3e',2.4)
  for(let i=0;i<12;i++){
   const h=i*PI/6+d
   circle(g,66,null,'#fff8ab',2,h,h+.39)
   stroke(g,[point(h,64),point(h,73)],'#ff724a',3)
  }
  jewel(g,[0,0],43,t);g.restore()
 }
 g.restore()
}
