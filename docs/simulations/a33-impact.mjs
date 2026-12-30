import {add,clamp,tau,smooth as S} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {point,noise as N,stroke,path,flash,windowAt as W,linear,circle} from './a32-watch.mjs'
import {hit,fire,state} from './a33-action.mjs'
import {ruby,honey,jade,quad,trail,crystal} from './a33-sum.mjs'
const {cos,sin,PI}=Math
export function lighting(g,p,a,t){
 const ignite=a.hits.some(k=>k.kind==='fire')
 const charge=W(t,.02,.47,.77,1.14),heat=ignite?W(t,hit,1.305,1.473,2.025):0
 const shock=W(t,.78,hit,hit+.028,1.25)
 if(!charge&&!heat&&!shock)return
 g.save()
 const fog=g.createRadialGradient(840,267,30,840,267,745)
 fog.addColorStop(0,'rgba(8,1,16,'+Math.max(.56*charge,.32*heat)+')')
 fog.addColorStop(1,'rgba(1,2,22,'+.15*Math.max(heat,charge)+')')
 g.fillStyle=fog;g.fillRect(0,79,1672,507)
 g.globalCompositeOperation='lighter'
 g.translate(p.hydra.crest[0],430);g.scale(1,.34)
 aura(g,[0,0],330,a.ward?jade:ruby,.33*shock)
 aura(g,[0,0],366,honey,heat*(.18+.48*W(t,1.405,1.49,1.55,1.84)))
 g.translate(-80,317)
 aura(g,[0,0],185,ruby,charge*.57)
 for(let i=0;i<2;i++){
  const r=130+22*i-42*S(t,.35,.735)
  for(let j=0;j<7;j++){
   const h=t*(i?1.4:-1.45)+j*tau/7
   g.globalAlpha=charge
   circle(g,r,null,i?'#ff3e22':'#ffb342',3,h,h+.63)
   if(!i)crystal(g,point(h,r),9,h,0)
  }
 }
 g.restore()
}
// A curved emerald lattice follows the breathing chest. Only physical hits reach it.
export function guard(g,p,a,t,red=false){
 if(!a.ward)return
 const left=state(a,t).ward
 const shatter=a.hits.find(k=>!k.ward||!k.hp)?.at??Infinity
 const flashAt=red?0:Math.max(0,...a.hits.map(k=>k.block?W(t,k.at-.06,k.at,k.at+.034,k.at+.262):0))
 const visible=red?Number(left>0&&state(a,t).hp>0):shatter===Infinity?1:1-S(t,shatter,shatter+.23)
 if(visible<=0||!Number.isFinite(visible))return
 g.save();g.translate(...p.hydra.crest)
 const r=.925-.044*flashAt+.135*(1-visible)
 g.scale(r,r)
 const v=left>1?.87:.43
 g.globalAlpha=visible
 const pts=[[0,-81],[78,-53],[75,8],[54,48],[0,86],[-54,48],[-75,8],[-78,-53]]
 const glass=g.createRadialGradient(0,-4,12,0,-4,86)
 glass.addColorStop(0,'#024c3514');glass.addColorStop(.72,'#04885148');glass.addColorStop(1,'#31ff909c')
 path(g,pts,glass)
 g.save();g.shadowBlur=12;g.shadowColor='#12fb70'
 path(g,pts,null,'#22ff86',4);g.restore()
 g.globalAlpha=visible*(v+.1)
 for(let i=0;i<8;i++){
  const b=pts[(i+1)%8],inner=q=>q.map(v=>v*.81)
  path(g,[pts[i],b,inner(b)],i%2?'#11f69066':'#8affc89b')
  path(g,[pts[i],inner(b),inner(pts[i])],i%2?'#06735477':'#04986d7a')
  path(g,[inner(pts[i]),inner(b),[0,6]],i%2?'#24db540f':'#4dffa72a','#c8ffbd67',1)
  stroke(g,[inner(pts[i]),inner(b)],'#79ffd5',1.25)
  stroke(g,[pts[i],b],'#c6ffe9',1.25)
  const q=(i*.382+(red?.2:t)*.88+8)%1
  const glint=pts[i].map((x,j)=>x*(1-q)+b[j]*q)
  flash(g,glint,2+Math.sin(PI*q)*3.3,'#ecfff7',1.22)
 }
 for(const i of [0,2,4,6]){
  crystal(g,pts[i],i%4?7:11,i*PI/4,2)
 }
 if(left===1){
  for(let i=0;i<6;i++){
   const angle=i*PI/3+.16
   stroke(g,[[0,0],point(angle,28),point(angle+.31,46),point(angle+.18,66)],'#efffd0',1.24)
  }
 }
 g.globalCompositeOperation='lighter'
 aura(g,[0,0],116,jade,.68*flashAt)
 g.restore()
}
// Fire has a rising hot core, two broken banks of facets and a stream of lifting sparks.
function tongue(g,x,y,h,w,t,seed,bend=0){
 if(h<.2)return
 const sway=.20*sin(t*12+seed)+.12*sin(t*18+seed*3)
 const tip=[x+w*(sway*1.6+bend),y-h]
 const l=[x-w*.98,y-h*.33],r=[x+w*.91,y-h*.41],base=[x,y+h*.09]
 const neck=[x+w*(sway+.09),y-h*.56],heart=[x+w*sway,y-h*.34]
 path(g,[base,l,[x-w*.76,y-h*.68],neck,tip,[x+w*.89,y-h*.64],r],linear(g,0,y,0,-h,'#a50f11','#ff4804','#ff9708','#ffca45'))
 path(g,[l,neck,tip,heart],'#ff8e06')
 path(g,[base,l,heart,[x+w*.67,y-h*.57],r],'#ff9315')
 path(g,[[x-w*.6,y-h*.17],heart,neck,[x+w*.45,y-h*.32],[x+w*.48,y-h*.09],base],'#ffdf40')
 path(g,[[x-w*.22,y],heart,[x+w*.31,y-h*.09],base],'#fffab4')
}
export function brands(g,p,a,t,red=false){
 if(!a.doses.length||t>=fire||!state(a,t).hp)return
 const c=p.hydra.crest
 const u=red?0:S(t,hit+.05,fire)
 const clock=red?.5:t
 for(const [i,n] of a.doses.entries()){
  const d=i%2?1:-1
  const start=add(c,[d*((d<0?268:190)+55*Math.floor(i/2)),17+26*Math.floor(i/2)+3*sin(6*clock+i)])
  const arc=x=>quad(start,add(c,[d*148,-167]),c,x)
  const o=arc(u)
  g.save();g.globalCompositeOperation='lighter'
  if(u>0){
   for(const [w,col] of [[17,'#ff440744'],[8,'#ff610a'],[2,'#ffea73']])
    trail(g,arc,Math.max(0,u-.62),u,w,col)
   const twist=x=>add(arc(x),point(x*13+clock*5,sin(x*PI)*13))
   trail(g,twist,Math.max(0,u-.66),u,1.66,'#ffb022')
  }
  aura(g,o,60+35*u,'255,66,2',.83)
  g.restore()
  g.save();g.translate(...o);g.scale(1+u*.44,1+u*.44)
  for(let j=-1;j<=1;j++){
   const h=46+6*sin(8*clock+i*3+j)+9*cos(15*clock+j*2)
   tongue(g,j*11,3,(j===0?1.12:.7)*h,12,clock,i+j,j*.42)
  }
  const glyph=linear(g,-8,-16,12,36,'#ffaf1d','#a12b04','#5b0713','#ed5825')
  path(g,[[0,-20],[16,-9],[16,8],[0,20],[-16,8],[-16,-9]],glyph,'#fff78e',1.64)
  g.textAlign='center';g.textBaseline='middle';g.font='bold 25px "DejaVu Serif",serif'
  g.fillStyle='#fffdba';g.fillText(n,0,1)
  g.globalCompositeOperation='lighter'
  for(let j=0;j<13;j++){
   const v=(N(j+25)+clock*(.96+N(j)*.82))%1
   const x=(N(j+8)-.5)*54+4*sin(11*v+i),y=-18-48*v
   crystal(g,[x,y],(2+N(j)*2)*sin(v*PI),x*.034,1)
  }
  g.restore()
 }
}
// Draw the eruption behind the three heroes, including all airborne debris.
export function impact(g,p,a,t){
 const center=p.hydra.crest
 for(const k of a.hits){
  const d=t-k.at
  if(d<0||d>.86)continue
  const flame=k.kind==='fire',block=k.block&&!k.lost,small=k.kind==='echo'
  const color=flame?honey:block?jade:ruby
  const tint=flame?'#ff9b0a':block?'#20ff88':'#ff3040'
  const core=flame?'#ffef87':block?'#adffbe':'#ffb372'
  const power=small?.41:flame?1.13:a.rank===2?1.06:.93
  const speed=clamp(d/(flame?.54:.38)),expand=1-(1-speed)**3
  const wave=1-S(speed,.32,1)
  g.save();g.translate(...center);g.scale(power,power)
  g.save();g.globalCompositeOperation='lighter'
  aura(g,[0,0],226,color,.81*(1-S(d,.08,.42)))
  g.globalAlpha=wave
  for(let i=0;i<16;i++){
   const angle=tau*(i+.22)/16+.19*speed,reach=(72+108*N(i+2))*expand+18
   const sp=(v,r)=>[r*cos(v),r*sin(v)*.65]
   const o=sp(angle,reach)
   path(g,[sp(angle-.36,21),o,sp(angle+.18,15)],tint+'60')
   path(g,[sp(angle-.19,46*(1-speed)),o,[0,0]],core+'8a')
   const radius=49+expand*(flame?181:148)
   const l=sp(angle,radius),r=sp(angle+.384,radius),b=sp(angle+.17,radius*(.78+speed*.218))
   path(g,[l,r,b],tint+'64')
   stroke(g,[l,r],core,2.25)
  }
  g.restore()
  if(flame&&d<.59){
   // Fire fans grow out of the impact point, then break into airborne embers.
   const life=W(d,0,.057,.27,.59)
   g.save();g.globalAlpha=life
   for(let j=0;j<22;j++){
    const angle=(j/21-.5)*3.58*(1-.28*S(d,.16,.50))
    const curve=sin(j*3.1+t*10)
    const h=(90+N(3+j)*86+12*curve)*(.16+.84*S(d,0,.115))*(1-.64*S(d,.15,.57))
    const y=-(16+31*expand+5*curve)
    g.save();g.translate(sin(angle)*26*expand,-35*S(d,.135,.54));g.rotate(angle);g.scale(1,(1-.24*Math.abs(cos(angle))))
    tongue(g,0,y,h,12+12*N(9+j),t,j,.19*curve)
    g.restore()
   }
   // Two counter-rotating streams curl back around the detonation.
   for(const side of [-1,1]){
    const radius=70+112*expand
    const coil=u=>{
     const angle=u*3.92-2.95+d*4.97
     return [side*radius*cos(angle)*(1-.32*u),radius*.39*sin(angle)-u*72-31*S(d,.12,.43)]
    }
    const lead=S(d,.005,.253),tail=S(d,.14,.56)
    trail(g,coil,tail,lead,12,'#dc230aa1')
    trail(g,coil,tail,lead,7.2,'#ff9b0a')
    trail(g,coil,tail,lead,3.8,'#ffe453')
    trail(g,coil,tail,lead,1.55,'#fffada')
    const o=coil(lead)
    g.save();g.globalCompositeOperation='lighter'
    aura(g,o,39,honey,.88);flash(g,o,9,1.4)
    g.restore()
   }
   g.restore()
  }
  const count=small?15:flame?87:49
  for(let i=0;i<count;i++){
   const age=clamp((d-.067*N(i+26))/(.305+N(i+13)*(flame?.47:.31)))
   if(age<=0||age>=1)continue
   const a0=i*2.39+.4
   const r=22+(1-(1-age)**2.4)*(55+N(i+38)*(flame?165:130))
   const x=r*cos(a0),y=r*.68*sin(a0)+age*age*(flame?21:76)-age*(flame?85:35)
   const l=(2.4+N(i+4)**2*10)*sin(PI*age)**.54
   g.save();g.globalAlpha=1-S(age,.65,1)
   crystal(g,[x,y],l,a0+age*(2+3*N(i)),block?2:flame||i%4===0?1:0)
   if(i%4===1){g.globalCompositeOperation='lighter';aura(g,[x,y],17,color,.78);flash(g,[x,y],l*.91)}
   g.restore()
  }
  g.globalCompositeOperation='lighter'
  const life=1-S(d,.038,flame?.30:.221)
  g.globalAlpha=life
  aura(g,[0,0],96,color,.96);aura(g,[0,0],65,'255,184,80',.91)
  flash(g,[0,0],43,4.3);g.rotate(-.8);flash(g,[0,0],29,2.6)
  g.restore()
 }
}
