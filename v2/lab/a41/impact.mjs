import {S,W,N,add,point,inter,path,stroke,aura,sin,zero,
 glint,line,arc,burst,ice} from '../../../docs/simulations/a37-jewels.mjs'
import {buckler} from '../../../docs/simulations/a37-combat.mjs'
import {destination} from './motion.mjs'

const acid='162,255,36',fire='255,81,12'
export function deflect(g,p,r,d){
 if(!r.stop||d<-.25||d>.475)return
 const {shield:c,shoulder}=destination(p,r)
 const rise=S(d,-.237,-.064),kick=W(d,-.008,.051,.056,.177)
 const size=rise*(r.full?62:54)*(1-.19*kick)
 const k=1-S(d,r.broken?.009:.154,r.broken?.114:.444)
 if(k>0){
  g.save();g.globalAlpha*=k
  buckler(g,c,size,(1-r.lane)*.281,r.lane*.036-.036,1,true)
  if(d>=0&&r.broken){
   for(let j=0;j<7;j++){
    const a=2.39*j
    stroke(g,[c,add(c,point(a,18)),add(c,point(a+.3,25)),add(c,point(a,43))],'#e9ffff',2.4)
   }
  }
  g.restore()
 }
 if(d<0)return
 const u=S(d,0,.389),v=1-u
 glint(g,c,59*W(d,-.015,.034,.05,.195),ice)
 if(r.full){
  const jaw=p.group.field?.source??p.hydra.heads[r.lane].jaw
  const A=Math.atan2(c[1]-jaw[1],c[0]-jaw[0])
  g.save();g.translate(...c);g.rotate(A);g.globalAlpha*=v
  for(const z of [-1,1]){
   const h=q=>[-(21+91*q)*q,z*(38+111*q)]
   const pts=Array.from({length:15},(_,j)=>h(j*u/14))
   line(g,pts,ice,4)
   glint(g,h(u),21,ice)
   for(let j=0;j<7;j++){
    const q=.25+.63*N(j),r=h(q*u)
    stroke(g,[r,add(r,[-23*q,-z*18])],'#f6ff87',1.8)
   }
  }
  for(const radius of [59,68])arc(g,0,0,(radius+72*u)*.64,radius+65*u,'#daffff',2.35)
  g.restore()
  burst(g,c,d,116,24,ice,.421)
 }else{
  // Broken tiles move sideways. Only the excess continues under the guard.
  g.save();g.globalAlpha*=v
  for(let j=0;j<13;j++){
   const h=j*2.399,n=13+N(j)*17
   const dis=20+u*(56+66*N(j))
   const here=add(c,[Math.cos(h)*dis,sin(h)*dis*.77+65*u*u])
   const A=add(here,point(h+u*5,n*v)),B=add(here,point(h+u*5+2,11*v))
   const C=inter(A,here,1.52)
   path(g,[A,B,C],'#0092f4','#c7ffff',1.78);path(g,[A,B,here],'#baffff')
  }
  g.restore()
  if(d<.201){
   const b=inter(c,shoulder,S(d,0,.065)),a=inter(c,shoulder,S(d,.066,.201))
   line(g,[a,b],acid,7*(1-S(d,.08,.2)))
   glint(g,b,28,acid,1-S(d,.077,.19))
  }
 }
}
export function flashHit(g,p,r,d){
 if(!r.loss)return
 d-=r.broken?.065:0
 if(d<0||d>.543)return
 const {shoulder:c}=destination(p,r)
 const u=d/.543,k=(1-u)**1.99,force=r.broken?.72:1
 g.save();g.translate(...c)
 g.globalAlpha*=k
 g.globalCompositeOperation='lighter'
 aura(g,zero,112*force,fire,.61);aura(g,zero,71*force,acid,.67)
 for(let j=0;j<11;j++){
  const a=j*2.399+.73*N(j)
  const len=force*(32+102*N(j+77))*(.46+.76*S(d,0,.218))
  const tip=point(a,len)
  const foot=point(a,len*.77*u)
  path(g,[foot,point(a-.2,len*.415),tip,point(a+.061,len*.51)],j%2?'#ff3e08':'#ffa733')
  stroke(g,[foot,tip],'#fff499',2.1)
 }
 glint(g,zero,37*force,fire)
 const range=(35+117*(1-(1-u)**3))*force
 arc(g,0,0,range,range*.72,'#ffb040',2.4)
 g.restore()
 burst(g,c,d,146*force,23,fire,.49)
}
export function numeral(g,x,y,d,text,tone=0){
 if(d<0||d>=.736)return
 const large=tone===1||tone===2
 const colors=['#dfffff','#fff7db','#f5ffd0','#ffebac']
 const rim=['#033476','#7a0a11','#003b2b','#682000']
 const size=1+.168*W(d,0,.052,.086,.173)
 g.save();g.globalAlpha*=W(d,0,.038,.46,.736)
 g.translate(x,y-38*(1-(1-d/.736)**3));g.scale(size,size)
 g.textAlign='center';g.textBaseline='middle'
 g.font='bold '+(large?46:32)+'px "DejaVu Serif",serif'
 g.lineJoin='round';g.lineWidth=7.6;g.strokeStyle=rim[tone]
 g.shadowColor=rim[tone];g.shadowBlur=9;g.strokeText(text,0,0)
 g.shadowBlur=0;g.fillStyle=colors[tone];g.fillText(text,0,0);g.restore()
}
