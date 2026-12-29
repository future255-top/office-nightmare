// Faceted ruby pillars and a single lateral cut. Identical noise at every sampling rate.
import {add,smooth as S,clamp,tau} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {launch,contact,echo} from './a31-motion.mjs'
const {sin,cos,PI}=Math
const n=i=>((Math.sin(i*37.18+11.72)*43577)%1+1)%1
const unit=(a,r)=>[cos(a)*r,sin(a)*r]
const mix=([x,y],[a,b],u)=>[x+(a-x)*u,y+(b-y)*u]
const curve=(a,b,c,u)=>mix(mix(a,b,u),mix(b,c,u),u)
function polygon(g,pts,col,line,w=1){
 g.beginPath();g.moveTo(...pts[0])
 for(const p of pts.slice(1))g.lineTo(...p)
 if(col){g.closePath();g.fillStyle=col;g.fill()}
 if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}
}
function star(g,o,r,k=1){
 g.save();g.translate(...o);g.scale(r,r*k)
 polygon(g,[[-1,0],[-.12,-.076],[0,-.72],[.111,-.07],[1,0],[.12,.08],[0,.72],[-.11,.075]],'#fffcd8')
 g.restore()
}
const red='255,18,8',gold='255,139,14'
function bar(g,x,y,h,w,a,t,amber=false){
 g.save();g.translate(x,y);g.rotate(a)
 const top=[w,-h],bot=[-w,h],l=[-w,-h*.64],r=[w,h*.64],c=[Math.sin(11*t)*w*.67,-h*.14]
 const hot=amber?'#ffdd5b':'#ff3436',shade=amber?'#e35209':'#a80024'
 aura(g,[0,0],h*1.72,amber?gold:red,.88)
 g.shadowColor=amber?'#ff7b00':'#ff102b';g.shadowBlur=10
 polygon(g,[top,r,bot,l],shade,'#ffb37c',2.2);g.shadowBlur=0
 polygon(g,[top,l,c],hot)
 polygon(g,[top,c,r],amber?'#fff39a':'#ff9086')
 polygon(g,[l,bot,c],shade);polygon(g,[c,bot,r],hot)
 polygon(g,[top,l,bot,r,top],null,'#fff6bc',1.8)
 polygon(g,[top,c,bot],null,'#fffce6',1.35)
 polygon(g,[l,c,r],null,'#ffe9a8',.8)
 star(g,top,w*1.3);star(g,bot,w*.98)
 g.restore()
}
function ribbon(g,start,b,end,r,bright){
 const chain=Array.from({length:9},(_,i)=>curve(start,b,end,i/8))
 const norm=([x,y],[a,b])=>Math.atan2(b-y,a-x)+PI/2
 const side=k=>chain.map((p,i)=>add(p,unit(norm(chain[Math.max(i-1,0)],chain[Math.min(i+1,8)]),k*r*(i?sin(i*PI/8):0))))
 polygon(g,[...side(1),...side(-1).reverse()],bright?'#ffb11888':'#ff251d90')
 polygon(g,chain,null,bright?'#ffcc6d':'#ff5b29',r*.44)
 polygon(g,chain,null,'#fffbd8',r*.18)
}
export function facets(p,t){
 const m=p.chronos
 const center=[817+S(t,.23,launch)*7,274+3*S(t,.19,launch)]
 return [-1,1].map((dir,j)=>{
  const hand=j?m.hand:m.farHand
  const born=S(t,j?.056:.084,.164)
  const pin=S(t,.14,.245)
  const squeeze=S(t,.247,.302)
  const barAt=curve(add(hand,[dir*4,-38*born]),[hand[0]+dir*15,center[1]-2],
    add(center,[dir*(44-33*squeeze),0]),pin)
  return {dir,hand,barAt,center,born,pin,squeeze}
 })
}
function gather(g,p,t,rank){
 if(t<=0||t>=.48)return
 const strong=rank===2,all=facets(p,t)
 const hold=S(t,.145,.22)*(1-S(t,.25,.3))
 for(const o of all){
  const {dir,hand,barAt:[x,y],born,squeeze,pin}=o
  const k=born*(1-S(t,.284,.339))
  if(!k)continue
  g.save();g.globalAlpha=k
  g.globalCompositeOperation='lighter'
  aura(g,hand,49,red,.7)
  const dst=add([x,y],[0,29*born*(1-.66*squeeze)])
  const ctl=[hand[0]+dir*6,hand[1]-53*pin]
  ribbon(g,hand,ctl,dst,4,0)
  star(g,hand,11)
  for(let i=0;i<13;i++){
   const j=i+(dir===1?73:9)
   const f=(t*5+n(j))%1
   const pt=curve(hand,[ctl[0]+dir*n(j+22)*32,ctl[1]-n(j+40)*22],dst,f)
   const r=(1+n(j+12)*3)*sin(PI*f)
   polygon(g,[add(pt,[-r,-r]),add(pt,[r*.9,-r]),add(pt,[r*.1,r*2])],i%2?'#ffcf6a':'#fb3127')
  }
  g.restore()
 }
 const [cx,cy]=all[0].center
 if(hold>0){
   g.save();g.globalAlpha=hold
   aura(g,[cx,cy],110,'160,0,15',.83)
   g.translate(cx,cy);g.scale(1-.65*all[0].squeeze,1)
   g.shadowBlur=9;g.shadowColor='#ff2809'
   polygon(g,[[-29,-2],[-9,-2],[-11,3],[-31,3]],'#fff6cd')
   // Calligraphic x from the approved |−x| card, shaped without a font.
   g.beginPath();g.moveTo(-2,-6);g.bezierCurveTo(13,-28,11,30,27,8)
   g.moveTo(27,-12);g.bezierCurveTo(21,-22,11,20,-2,12)
   g.lineWidth=4.8;g.lineCap='round';g.strokeStyle='#fffbda';g.stroke()
   star(g,[27,-12],5)
   g.restore()
 }
 for(const {barAt:[x,y],dir,born,pin,squeeze} of all){
  const k=born*(1-S(t,.291,.332))
  if(k<=0)continue
  const a=dir*(1-pin)*.28
  g.save();g.globalAlpha=k
  const h=born*(32+pin*4)*(1-squeeze*.64)
  if(strong)bar(g,x+dir*22*(1-.73*squeeze),y,h*.78,5.3*born,a+dir*.025,t,true)
  bar(g,x,y,h,(strong?8.2:7)*born,a,t)
  g.restore()
 }
}
// Slivers have their own launch time, travel speed, spin and depth.
function burst(g,O,age,plus,rank){
 if(age<0||age>.58)return
 const strong=rank===2&&!plus
 const count=plus?15:strong?46:32
 const flash=1-S(age,0,.172)
 const q=plus?.49:strong?1.12:.94
 g.save();g.translate(...O);g.scale(q,q)
 g.globalCompositeOperation='lighter'
 aura(g,[0,0],148,plus?gold:red,.85*flash)
 aura(g,[0,0],71,'255,138,41',.92*flash)
 if(age<.235){
  g.save()
  const u=age/.235,r=16+89*(1-(1-u)**2)
  g.globalAlpha=.83*(1-S(u,.05,1));g.scale(1,.79)
  for(let i=0;i<12;i++){
   const a=tau*i/12+age*.87
   const v1=unit(a,r),v2=unit(a+.495,r),v3=unit(a+.26,r*(.77+.22*u))
   polygon(g,[v1,v2,v3],i%3===0?'#ffa20a66':'#ff301a5d',null)
   polygon(g,[v1,v2],null,plus?'#ffc42d':'#ff5c2c',3)
   polygon(g,[v1,v2],null,'#ffe5b1',1)
  }
  g.restore()
 }
 for(let i=0;i<count;i++){
  const j=i+(plus?19:0),a=i*2.39996+.15*n(j),dt=age-n(j+11)*.047
  if(dt<=0)continue
  const u=dt/(.22+n(j+44)*.288)
  if(u>=1)continue
  const r=(41+n(j+127)*132)*(1-(1-u)**3)
  const x=r*cos(a),y=r*sin(a)*.69+156*dt*dt-16*dt
  const h=(.6+n(j+95)*2.8)*(1-u*u)
  g.save();g.translate(x,y);g.rotate(a+dt*(n(j+8)-.5)*7)
  const w=(5+n(j+24)*26)*(1-u)**2+h*1.8
  const col=plus||i%4===0?'#ffab18':'#ff3022'
  g.globalAlpha=1-S(u,.5,1)
  if(i%3===0)aura(g,[0,0],h*5,plus?gold:red,.64)
  polygon(g,[[-w,0],[0,-h],[h*2,0],[0,h]],col)
  polygon(g,[[-w*.78,0],[h*1.9,0],[0,h]],'#ffefbf')
  if(i%7===1)star(g,[0,0],h*2.25)
  g.restore()
 }
 if(flash>0){
  g.globalAlpha=flash
  star(g,[0,0],50*flash+27,.91)
  star(g,[0,0],161*flash,.09)
 }
 g.restore()
}
export function spell(g,p,t,a,reduced){
 if(reduced||t<0||t>1.18)return
 gather(g,p,t,a.rank)
 const dest=p.hydra.crest
 if(t>launch-.012&&t<contact+.14){
  const u=clamp((t-launch)/(contact-launch)),fade=1-S(t,contact,contact+.131)
  const origin=[824,277],tip=mix(origin,dest,u*u)
  g.save();g.globalAlpha=fade;g.globalCompositeOperation='lighter'
  for(const [x,y] of [origin,tip])aura(g,[x,y],76,red,.75)
  const [x,y]=tip
  const spread=9+9*sin(PI*u)
  for(const d of [-1,1]){
   const y0=origin[1]+d*spread
   const color=a.rank===2?'#ffcd61':'#ff2a19'
   polygon(g,[[origin[0],y0],[x,y],[origin[0]-5,origin[1]+d*2]],color+'77')
   polygon(g,[[origin[0],y0],[x,y]],null,color,1.8)
  }
  const len=(x-origin[0]+8)*(1-S(t,contact,contact+.13))
  g.globalAlpha*=S(t,launch-.012,launch+.016)
  polygon(g,[[x-len,y],[x-11,y-13],[x+5,y],[x-11,y+12]],'#fa180fad')
  polygon(g,[[x-len,y],[x-17,y-5],[x+2,y],[x-17,y+5]],'#ffb443')
  polygon(g,[[x-len,y],[x-12,y-2.7],[x+5,y],[x-12,y+2.7]],'#fffde5')
  star(g,tip,33)
  for(let i=0;i<(a.rank===2?14:7);i++){
   const off=(n(i+93)-.5)*65,lead=(u+n(i)*.45)%1
   const xx=x-len*lead,tail=(xx-x+len)*.6
   polygon(g,[[xx-tail,y+off*1.1],[xx,y+off],[xx-tail*.36,y+off-1.6]],i%2?'#ff562a':'#ffd656')
  }
  g.restore()
 }
 burst(g,dest,t-contact,false,a.rank)
 if(!a.passive)return
 if(t>.4&&t<echo){
  const h=p.chronos.hand
  const q=S(t,.458,echo)
  const from=add(h,[0,-S(t,.402,.457)*19])
  const b=curve(from,[957,314],dest,q)
  g.save();g.globalCompositeOperation='lighter'
  g.globalAlpha=S(t,.4,.46)
  ribbon(g,from,[from[0]+23*q,from[1]-q*54],b,2.1,1)
  aura(g,b,36,gold,.97)
  polygon(g,[[b[0],b[1]-10],[b[0]+6,b[1]],[b[0],b[1]+9],[b[0]-6,b[1]]],'#ffbc31','#fffdcf',1.7)
  star(g,b,12);g.restore()
 }
 burst(g,dest,t-echo,true,a.rank)
}
