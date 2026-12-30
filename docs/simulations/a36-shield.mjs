// A curved, faceted kite shield. Its rim, gold inlay and gemstone are made of
// the same wedges as the face. Every wedge comes from the right-hand crystal.
import {add,smooth as S,clamp} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {inter,path,stroke,noise,flash,linear,windowAt as W} from './a32-watch.mjs'
import {release,hit} from './a36-action.mjs'
const {cos,sin,PI}=Math
const outer=[[0,-126],[51,-104],[107,-87],[106,-25],[99,16],[78,60],[43,104],[0,145],[-43,104],[-78,60],[-99,16],[-106,-25],[-107,-87],[-51,-104]]
const mid=[0,-26]
const az='15,144,255',cyan='34,225,255',mint='5,246,112'
const rgba=(rgb,a)=>'rgba('+rgb+','+clamp(a)+')'
const mul=(v,s)=>inter(mid,v,s)
const origin=[0,0]
const wedge=outer.map((a,i)=>{
 const b=outer[(i+1)%outer.length],center=mul(inter(a,b,.5),.628)
 return {a,b,i,center,bias:noise(i+17),side:i<7?1:-1}
})

function lens(g,o,r,n=1,tint=cyan){
 g.save();g.globalCompositeOperation='lighter'
 g.globalAlpha*=n
 aura(g,o,r*1.72,tint,.42);aura(g,o,r*.57,tint,.91)
 flash(g,o,r*.31,'#eefeff',2.8)
 g.translate(...o);g.rotate(.26*PI)
 flash(g,origin,r*.23,'#b8ffffdc',1.25)
 g.restore()
}
// Perspective at the recipient. The centre ridge projects forward, side tips
// recede. The shield inclines towards the Hydra from either side of the team.
export function plane({sign,center},t){
 const b=W(t,.295,.441,.441,.557)
 const leave=S(t,.71,.929)
 const s=1+.047*b-.055*leave
 const yaw=sign*.351+(sign===0?.025:0)-sign*.083*b
 const [x,y]=center
 return ([u,v],z=0)=>{
  const d=19*(1-Math.abs(u)/111)+z
  const depth=cos(yaw)*d-sin(yaw)*u
  const k=830/(830-depth)*s
  return [x+k*(cos(yaw)*u+sin(yaw)*d+v*sign*.045),y+5*leave+k*(v-depth*.104)]
 }
}

// Leave later from the hand for nearby destinations. The stamp is at the
// same instant for both ranks and all recipients, including Aegis herself.
export function facetFrame(i,t,geo){
 const m=wedge[i], own=geo.sign===1
 const start=release+m.bias*.051
 const stop=hit-.084+.072*noise(i*3+13)
 const v=clamp((t-start)/(stop-start))
 const q=v*v*(2.88-1.88*v), w=sin(PI*q)
 const dest=plane(geo,t)(m.center)
 const from=geo.source
 const [x,y]=inter(from,dest,q)
 const spread=(m.bias-.5)*2
 const dx=own?m.side*58:spread*32
 const h=own?23:geo.sign<0?137:64
 const c=[x+dx*w,y-w*(h+spread*(own?30:47))]
 const angle=(1-q)*m.side*(1.95+m.bias*1.34), tilt=(1-q)*(1.12+noise(37+i)*.84)
 const enlarge=S(v,.34,1)
 const size=(.038+.128*S(v,0,.32)+.834*enlarge)
 const settled=plane(geo,t)
 const point=(xy,z=0)=>{
  if(t>=stop)return settled(xy,z)
  const [u,v]=xy,du=u-m.center[0],dv=v-m.center[1]
  const ax=du*cos(angle)-dv*sin(angle),ay=du*sin(angle)+dv*cos(angle)
  const k=size*370/(370-(ax*sin(tilt)+z)*size)
  const end=settled(xy,z)
  const r=S(q,.53,1)
  return [c[0]+(1-r)*k*ax*cos(tilt)+r*(end[0]-dest[0]),
          c[1]+(1-r)*k*ay+r*(end[1]-dest[1])]
 }
 return {c,point,visible:v>0,q,stop,start}
}
function panel(g,geo,t,m,rank){
 const {a,b,i,bias}=m,F=facetFrame(i,t,geo),P=F.point
 if(!F.visible)return
 const shine=(.5+.5*cos(i*2.82-t*9))**3
 const k=F.q
 const A=mul(a,.831), B=mul(b,.831)
 const M=mul(inter(A,B,.48),.636+bias*.178)
 const poly=(vs,col,edge='',width=.6)=>path(g,vs.map(v=>P(v)),col,edge,width)
 const l=i===12||i===13||i===2||i===8
 const enamel=linear(g,...P(mid),P(M)[0]-P(mid)[0]+.12,P(M)[1]-P(mid)[1]+.12,
  '#041d5eed',i%2?'#073088e9':'#032166ef',l?'#106ad6ed':'#08429be8')
 g.save()
 g.globalAlpha*=S(k,0,.053)
 poly([mid,A,B],enamel,rgba('38,135,237',.4),.84)
 poly([A,M,mid],rgba('6,147,255',.081+shine*.36))
 poly([A,B,M],l?'#35bfff83':'#1897fc49')
 poly([M,B,mid],i%3===0?'#022566a6':'#05439875')
 poly([M,inter(A,B,.5),A],rgba('132,247,255',.09+shine*.53))
 poly([M,inter(A,B,.5),B],rgba('84,160,255',.16+shine*.21))
 stroke(g,[P(A),P(M),P(B)],rgba('157,240,255',.14+.26*shine),.8)
 // Thick ice side walls, then two bevel cuts and a narrow gold thread.
 path(g,[P(a),P(b),P(b,-13),P(a,-13)],'#053274e8','#45bcff9c',.84)
 const mA=mul(a,.938),mB=mul(b,.938),C=mul(a,.867),D=mul(b,.867)
 poly([a,b,mB,mA],i%2?'#0294ec':'#53ccff','#baf7ff',.8)
 poly([a,b,mA],l?'#e7ffff':i%2?'#8ff5ff':'#54c7ff')
 poly([mA,mB,D,C],i%3?'#1a61c7':'#074399')
 poly([mB,D,C],l?'#7bdeff':'#1585ef')
 poly([C,D,B,A],i%2?'#ffe59c':'#bb731c','#ffe492',.58)
 poly([A,B,D],i%3?'#ffcd54':'#fffccc')
 stroke(g,[P(A),P(B)],'#fff0aff7',1.1)
 stroke(g,[P(a),P(b)],'#e4ffff',2.1)
 if(rank===2){
  const aa=mul(a,1.105),bb=mul(b,1.105)
  poly([aa,bb,b,a],'#078aff24')
  stroke(g,[P(aa),P(bb)],'#1482fe',5.3)
  stroke(g,[P(aa),P(bb)],'#c6ffff',2.1)
 }
 g.restore()
 if(k<.994||t<F.stop+.093)lens(g,P(a),9+18*W(t,F.stop-.067,F.stop,F.stop+.013,F.stop+.091),.92)
}
function jewel(g,P,o,r,gold){
 const [x,y]=o
 const c=P(o,8),edges=[[x,y-r*1.65],[x+r,y],[x,y+r*1.65],[x-r,y]].map(v=>P(v,6))
 const cols=gold?['#ffef9f','#ba6609','#ffd256','#fffde9']:['#efffff','#2098ff','#004fda','#99ffff']
 for(let i=0;i<4;i++)path(g,[edges[i],edges[(i+1)%4],c],cols[i])
 path(g,[...edges,edges[0]],null,gold?'#ffefaf':'#e9ffff',1.15)
}
// Mint-green check. Draw the short stroke, cut the corner, then catch the
// glint as the long arm locks in. Three faces leave a real ridge on the tick.
function stamp(g,P,t){
 if(t<hit)return
 const v=S(t,hit,hit+.094)
 const A=[-47,-44],B=[-14,-11],C=[48,-73]
 const q=clamp(v/.35),z=clamp((v-.35)/.65)
 const E=inter(A,B,q),F=inter(B,C,z)
 const lift=W(t,hit,hit+.073,hit+.086,hit+.191)
 const at=(p,h=0)=>P(p,7+lift*6+h)
 const ink=[at(A),at(E)]
 if(z)ink.push(at(F))
 g.save();g.lineJoin='miter';g.lineCap='butt'
 g.globalCompositeOperation='lighter'
 aura(g,at([0,-40]),76,mint,.38*v)
 for(let w=42;w>=18;w-=3)stroke(g,ink,rgba(mint,.018+.16*((42-w)/24)**2),w)
 g.globalCompositeOperation='source-over'
 g.shadowBlur=9;g.shadowColor='#07ff83'
 stroke(g,ink,'#edfff4',17.6)
 g.shadowBlur=0
 const j=at(A,3),k=at(E,3),l=at(F,3)
 const left=at(add(A,[-5,5])),right=at(add(A,[5,-5]))
 const inCorner=at(add(E,[5*(1-q),-5*(1+q)]))
 const outCorner=at(add(E,[-5*(1-q),5*(1+q)]))
 path(g,[left,outCorner,k,j],'#11d885')
 path(g,[right,inCorner,k,j],'#96ffce')
 path(g,[left,k,j],'#5affe3')
 if(z){
  const top=at(add(F,[-5*z,-10+5*z])),bottom=at(add(F,[5*z,10-5*z]))
  path(g,[inCorner,top,l,k],'#baffd2')
  path(g,[outCorner,bottom,l,k],'#05cf85')
  path(g,[outCorner,bottom,inter(k,l,.74)],'#51f3b4')
  stroke(g,[k,l],'#f4fff8',1.45)
 }
 stroke(g,[j,k],'#f4fff8',1.45)
 g.restore()
 lens(g,at(z?F:E),19+18*lift,W(t,hit,hit+.034,hit+.097,hit+.22),mint)
}
export function shield(g,geo,t,rank){
 if(t<=release||t>=.98)return
 const P=plane(geo,t)
 const lit=W(t,.23,hit,.64,.965),impact=W(t,.36,.427,.43,.587)
 g.save()
 g.lineJoin='round'
 g.globalAlpha*=1-S(t,.72,.95)
 g.save();g.globalCompositeOperation='lighter'
 aura(g,P(mid),206,az,.64*lit)
 aura(g,P([0,-78]),128,cyan,.32*lit)
 if(lit){
  const outline=outer.map(pt=>P(pt));outline.push(outline[0])
  for(const [w,c] of [[33,.09],[15,.18],[6,.28]])stroke(g,outline,rgba(az,c*lit),w)
 }
 g.restore()
 for(const m of wedge)panel(g,geo,t,m,rank)
 const together=S(t,.347,hit)
 if(together>0){
  g.save();g.globalAlpha*=together
  const outline=outer.map(pt=>P(pt));outline.push(outline[0])
  g.save()
  path(g,outline,'#ffffff00')
  g.clip()
  // Specular reflection crossing the facets, clipped to their silhouette.
  const x=geo.center[0]-231+404*S(t,.44,.765)
  const y=geo.center[1]
  g.fillStyle=linear(g,x,y,93,42,'#71faff00','#5edfff15','#cdfbff88','#b1fcff15','#63e4ff00')
  g.fillRect(geo.center[0]-146,y-145,292,310)
  g.restore()
  jewel(g,P,[0,-105],10,true);jewel(g,P,[0,117],10,true)
  if(rank===2)for(const d of [-1,1]){
   jewel(g,P,[d*111,-34],7,true);jewel(g,P,[d*111,-34],4,false)
  }
  g.save();g.globalCompositeOperation='lighter'
  for(const d of [-1,1]){
   const o=P([d*106,-25])
   lens(g,o,21+49*impact,.74)
   g.save();g.translate(...o);g.scale(1,.052)
   aura(g,[0,0],143,cyan,.3+.44*impact)
   g.restore()
  }
  lens(g,P(outer[0]),26+23*impact,.8)
  const v=S(t,.41,.69)
  const q=v*6,index=Math.floor(q)
  if(index<6)for(const d of [-1,1]){
   const pos=inter(outer[index],outer[index+1],q-index)
   lens(g,P([d*pos[0],pos[1]]),24,.97)
  }
  g.restore()
  stamp(g,P,t)
  g.restore()
 }
 g.restore()
}
