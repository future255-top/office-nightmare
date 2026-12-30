import {joints} from '../../live/space.mjs'
// Triple breath expands towards each target. Formula Error drills through
// one lane. Both sample the moving socket, never the first index in a list.
import {S,W,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,sin,cos,PI,zero,
 glint,line,arc,rgb,ice} from '../../../docs/simulations/a37-jewels.mjs'
import {destination} from './motion.mjs'

const acid='134,255,8',mint='4,247,133'
export function flight(d,r){
 const delay=r.spread?r.lane*.017:0
 const u=clamp(1+d/(r.spread?.294-delay:.262))
 return {start:S(d,.064,r.spread?.27:.22),front:u*(.62+.38*u),
  charge:W(d,-.66+delay,-.321,.008,.18),shine:W(d,-.34+delay,-.204,.044,.229)}
}
export function darken(g,d,k){
 const dim=W(d,-.683,-.219,.14,.583)
 if(dim<=0)return
 g.save()
 const bg=g.createRadialGradient(844,244,125,844,235,817)
 bg.addColorStop(0,'#00081a24');bg.addColorStop(1,'#010518a3')
 g.globalAlpha*=dim*(k?.77:1)
 g.fillStyle=bg;g.fillRect(0,79,1672,507)
 g.restore()
}
export function reflection(g,p,r,d){
 const {shine}=flight(d,r)
 const {head:[x],feet:[,y]}=joints(p,p.group,r.slot),k=W(d,-.134,.014,.126,.42)
 if(!k&&!shine)return
 g.save();g.globalCompositeOperation='lighter'
 g.translate(x,y-43);g.scale(1,.31)
 const c=r.full?ice:acid
 aura(g,zero,212,c,k*.59)
 for(let j=0;j<20;j++){
  const y=(-1+2*N(j+23))*155
  const w=(62+47*sin(j+14*d))*(1-Math.abs(y/170))
  stroke(g,[[-w,y],[w,y]],rgb(c,.216*k*N(j)),5.4)
 }
 g.restore()
}
function grid(g,jaw,end,d){
 const k=W(d,-.65,-.42,-.19,.079)
 if(!k)return
 // A triangle assembles around the moving error spark, then collapses
 // into its three luminous fins. The aim point is always the current unit.
 const o=inter(jaw,end,.211),r=34*k
 g.save();g.translate(...o);g.rotate(-.11+.13*sin(d*11));g.globalAlpha*=k
 const corners=[[0,-r],[.883*r,.531*r],[-.883*r,.531*r],[0,-r]]
 path(g,corners,'#522307dd')
 line(g,corners,'255,162,20',2.4)
 path(g,[[-.081*r,-.448*r],[.081*r,-.448*r],[.054*r,.046*r],[-.054*r,.046*r]],'#fffdb4')
 g.fillStyle='#fffdba';g.fillRect(-.069*r,.177*r,.138*r,.15*r)
 for(let j=0;j<3;j++)glint(g,corners[j],12,acid)
 for(let i=0;i<9;i++){
  const q=(N(i)+d*2.35+4)%1,t=i*2.396+q*.56
  const [x,y]=point(t,r*.79+54*q)
  const size=2+5*(1-q)
  g.fillStyle=i%2?'#e1ff65':'#3aff80'
  g.fillRect(x-size*.5,y-size*.5,size,size)
 }
 g.restore()
}
function inhale(g,h,d,r){
 const k=W(d,-.694,-.415,-.224,.038)
 if(!k)return
 g.save()
 g.globalAlpha*=k;g.globalCompositeOperation='lighter'
 // The light travels outwards under the overlapping throat scales.
 const bend=add(inter(h.dst,h.jaw,.51),[r.lane===1?-55:13*(r.lane-1),-33])
 const throat=q=>inter(inter(h.dst,bend,q),inter(bend,h.jaw,q),q)
 const v=S(d,-.673,-.337)
 for(let j=0;j<8;j++){
  const u=v-.074*j
  if(u>0)aura(g,throat(u),31-j,acid,.36-.04*j)
 }
 glint(g,h.eye,13+k*7,acid,k)
 aura(g,h.jaw,84,acid,k*.35)
 for(let j=0;j<10;j++){
  const q=(j*.436+(d+1)*1.953)%1,a=j*2.399+q
  const c=add(h.jaw,point(a,9+q*65))
  const b=add(h.jaw,point(a+.104,13+q*72))
  stroke(g,[b,c],rgb(mint,1-q),3)
  flash(g,c,2.6*(1-q),'#f8ff66')
 }
 g.restore()
}
function drill(g,l,a,b,d){
 const mid=(b+a)/2,range=b-a
 const pts=k=>[a,mid,k,b].map((x,i)=>[x*l,[0,1,.62,0][i]])
 for(const [w,col] of [[20,'#017b3bd5'],[13,'#43fd1e'],[7,'#e1ff44'],[3.7,'#fffff8']]){
  const top=pts(.78*b+.22*a).map(([x,y])=>[x,y*w])
  path(g,[...top,[mid*l,-w],[(a+.14*range)*l,-w*.72]],col)
 }
 g.save();g.globalCompositeOperation='lighter'
 for(const [w,c] of [[47,'#59ff1d22'],[27,'#70fa280e'],[8,'#fffebe']])
  stroke(g,[[a*l,0],[b*l,0]],c,w)
 for(let j=0;j<2;j++){
  const u=j*.5+9*d
  const P=Array.from({length:16},(_,i)=>{
   const q=a+range*i/15,z=q*14-d*29+PI*j
   return [l*q,18*sin(z)*sin(i*PI/15)+4*cos(41*q+u)]
  })
  stroke(g,P,j?'#d4ff4c':'#76ffce',2)
 }
 for(let j=0;j<4;j++){
  const u=(j*.25+3.16*(d+1))%1,q=a+range*u
  const r=31*sin(PI*u)**.43
  arc(g,q*l,0,r*.294,r,'#65ff46a1',3)
  arc(g,q*l,0,r*.328,r,'#f1ffb9',1.8,-1.47,.868)
 }
 g.restore()
}
function plume(g,l,a,b,d,index){
 const phase=d*29+index*2.49
 const width=u=>(5+39*u)*(.81+.12*cos(phase-13*u)+.069*sin(35*u-phase*3.1))
 const at=(u,side)=>[l*u,side*width(u)]
 // Spiral sheets in perspective, seam highlights and individual flame tips.
 for(const side of [-1,1]){
  const edge=[],inner=[]
  for(let j=0;j<=16;j++){
   const u=a+(b-a)*j/16
   edge.push(at(u,side*(1+(j%3===0?.12:-.09))))
   inner.push(at(u,side*.37))
  }
  path(g,[[a*l,0],...edge,[b*l,0]],linear(g,0,0,l,0,'#35fc9e','#007448','#11e130','#aefd14'))
  path(g,[[a*l,0],...inner,[b*l,0]],'#d6ff31')
  for(let j=0;j<14;j++){
   const age=(N(j+index*17)+d*3.52+3)%1,u=a+(b-a)*age
   const c=Math.max(a,u-(.037+N(j+4)*.26))
   const h=side*(.56+.86*N(j+5)),r=side*(.41+.36*N(j+61))
   const tip=at(u,h),tail=at(c,r*.57),fold=at(c*.29+u*.71,r)
   path(g,[tail,tip,fold],j%3?'#9bff24d5':'#eaff85')
   stroke(g,[tip,tail],j%2?'#dcff9e':'#55ffb4',1.55)
  }
 }
 const edge=[...Array(15)].map((_,j)=>{
  const u=a+(b-a)*j/14
  return at(u,.068+.13*(1+sin(28*u-phase*2)))
 })
 path(g,[...edge,...edge.reverse().map(([x,y])=>[x,-y])],'#ffffe9')
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<3;i++){
  const edge=Array.from({length:16},(_,j)=>{
   const u=a+(b-a)*j/15
   return at(u,1.132*sin(10*u-phase*.8+i*tau/3))
  })
  stroke(g,edge,i?'#aaff5679':'#7bfffabe',2.45)
 }
 g.restore()
}
export function breath(g,p,r,d){
 const mouth=p.hydra.heads[r.lane],{end}=destination(p,r)
 const h=p.group.field?.source?{...mouth,jaw:p.group.field.source}:mouth
 const {charge,shine,start:a,front:b}=flight(d,r)
 if(!charge&&!(b>a)&&d>0)return
 inhale(g,h,d,r)
 if(!r.spread)grid(g,h.jaw,end,d)
 g.save()
 const o=h.jaw,l=Math.hypot(end[0]-o[0],end[1]-o[1])
 g.translate(...o);g.rotate(Math.atan2(end[1]-o[1],end[0]-o[0]))
 g.save();g.globalCompositeOperation='lighter'
 aura(g,zero,80,acid,.46*charge)
 aura(g,zero,24,mint,.91*charge)
 g.restore()
 if(charge)glint(g,zero,(r.spread?17:24)*charge,acid)
 if(b>a){
  g.save();g.globalAlpha*=shine
  g.save();g.globalCompositeOperation='lighter'
  for(let i=0;i<8;i++){
   const u=a+(b-a)*i/7
   aura(g,[l*u,0],(r.spread?88:60)*(.77+u*.49),i%2?acid:mint,.27)
  }
  g.restore()
  if(r.spread)plume(g,l,a,b,d,r.lane)
  else drill(g,l,a,b,d)
  // Glowing fragments travel with the physical leading edge.
  for(let j=0;j<(r.spread?17:13);j++){
   const u=(j*.549+(d+.5)*3.1)%1,x=l*(a+(b-a)*u)
   const z=(j%2?-1:1)*(r.spread?18+37*u:14+14*u)*(1+N(j)*.51)
   const k=sin(u*PI)
   path(g,[[x,z],[x-8*k,z-1.6],[x-(16+15*N(j))*k,z*.68],[x-8*k,z+1.6]],j%3?'#b9ff45':'#e3ffde')
  }
  glint(g,[b*l,0],r.spread?49:41,acid,1-S(d,.008,.138))
  g.restore()
 }
 g.restore()
}
