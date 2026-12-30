// Inlay geometry follows A3.3's existing emerald lattice. Each of the
// three travelling pieces owns a disjoint fan of faces. They meet at z=0.
import {S,W,N,add,point,inter,path,stroke,linear,flash,aura,tau,sin,cos,PI,
 glint,line,arc,curve,ribbon,burst} from '../../../docs/simulations/a37-jewels.mjs'
import {guard} from '../../../docs/simulations/a33-impact.mjs'
const mint='2,255,140',lime='156,255,69'
const rim=[[0,-81],[78,-53],[75,8],[54,48],[0,86],[-54,48],[-75,8],[-78,-53]].map(([x,y])=>[.925*x,.925*y])
const hub=[0,5.55]
const fans=[[4,5,6,7],[7,0,1],[1,2,3,4]]
const centers=[[-41,14],[0,-39],[41,14]]
const spread=[[-214,-8],[0,-98],[205,8]]
export function plateFrame(h,i,d,broken){
 const j=h.heads[i].jaw,center=add(h.crest,centers[i]),origin=add(h.crest,spread[i])
 const born=S(d,-.656+i*.035,-.388+i*.017)
 const close=S(d,-.398+i*.024,.0)
 const c=add(inter(origin,center,close),[(i-1)*23*sin(PI*close),-21*sin(PI*close)])
 const o=inter(j,c,born)
 const scale=born*(1+.537*sin(close*PI))
 const yaw=[-1.09,.57,1.15][i]*(1-close)+.37*sin(born*PI)
 const roll=[-.57,.25,.57][i]*(1-close)
 const gap=broken?17*S(d,-.171,-.062):0
 const kick=broken?S(d,0,.16):0
 const project=([x,y])=>{
  x-=centers[i][0];y-=centers[i][1]
  const z=sin(yaw)*x
  const w=scale*354/(354+z)
  return [o[0]+(i-1)*(gap+42*kick)+w*(x*cos(yaw)*cos(roll)-y*sin(roll)),
   o[1]+(i===1?-1:.32)*(gap+21*kick)+w*(x*cos(yaw)*sin(roll)+y*cos(roll)-.085*z)]
 }
 return {o,born,close,tiles:fans[i].map(j=>project(rim[j])),hub:project(hub)}
}
function plate(g,h,i,d,broken){
 const {o,born,close,tiles:P,hub:C}=plateFrame(h,i,d,broken)
 if(!born)return
 const k=born*(1-S(d,broken?0:-.005,broken?.11:.165))
 if(!k)return
 g.save();g.globalAlpha*=k
 const eye=h.heads[i].eye,j=h.heads[i].jaw
 const light=1-S(d,-.267,-.077)
 glint(g,j,19,mint,light);glint(g,eye,12,lime,light*.87)
 const B=q=>curve(j,o,q,(i-1)*33,23)
 if(light){
  line(g,[j,B(.32),B(.59),B(.79),o],mint,1.65)
  ribbon(g,B,(d+1.01)*2.1-.58,6,lime,.55)
 }
 const shade=linear(g,o[0]-29,o[1]-59,71,109,'#9bff83','#11e380','#086c4e','#042c3d')
 aura(g,o,122,mint,.44)
 path(g,[C,...P,C],shade,'#065238',5)
 for(let n=0;n<P.length-1;n++){
  const u=P[n],v=P[n+1],m=inter(u,v,.46)
  path(g,[u,m,C],n%2?'#003c68ad':'#019462a3')
  path(g,[v,m,inter(C,u,.32)],n%2?'#70fff46e':'#c6ffe87a')
  path(g,[u,v,inter(v,C,.13),inter(u,C,.13)],'#7affa6')
  stroke(g,[u,C],'#ceffcfb3',1.33)
  const dot=inter(u,v,(close*2.7+n*.2)%1)
  flash(g,dot,4.5,'#fcfff0',1.5)
 }
 stroke(g,[C,...P,C],'#44ff85',4.72)
 stroke(g,[C,...P,C],'#d5ffc4',1.8)
 glint(g,C,21,mint);glint(g,P[1],19,lime)
 if(broken){
  const fracture=S(d,-.226,-.025)
  for(const [n,q] of P.entries()){
   const m=inter(C,q,.41)
   const R=[C,add(inter(C,m,.6),[5,-4]),m,add(inter(m,q,.41),[-5,4]),q]
   g.save();g.globalAlpha*=fracture
   stroke(g,R,'#073120',4);stroke(g,R,n%2?'#faffab':'#ffd765',2);g.restore()
  }
 }
 g.restore()
}
function splinters(g,c,d){
 if(d<0||d>=.691)return
 const u=d/.691
 g.save();g.globalAlpha*=(1-u*u)**1.92
 for(let j=0;j<39;j++){
  const seed=N(j+4),z=N(j+13),phase=j*2.399
  const initial=point(phase,25+56*seed)
  const radius=(.59+.54*z)*(193+68*seed)*(1-(1-u)**3)
  const flight=point(phase+.04*seed,radius)
  const here=add(c,add(initial,[flight[0],flight[1]*.638+128*u*u]))
  const angle=phase+u*7.8*(j%3===0?1:-1)
  const size=(j<11?29:9)*(.74+z*.91)*(1-.59*u)
  const vec=point(angle,size),wing=point(angle+PI*.5,size*(.136+.41*Math.abs(cos(u*7+phase))))
  const a=add(here,vec),b=add(here,wing),m=inter(a,here,1.74),n=inter(b,here,1.54)
  path(g,[a,b,m,n],j%2?'#1fe77d':'#009470','#bdff9b',1.36)
  path(g,[a,here,n],'#f0ffb3');path(g,[b,here,m],'#025941')
  if(j<9)glint(g,a,14*(1-u),mint)
 }
 g.restore()
}
export function lattice(g,h,d,broken){
 if(d<-.72||d>.723)return
 const c=h.crest,k=W(d,-.66,-.274,.011,.351)
 if(k>0){
  g.save();g.translate(...c);g.globalAlpha*=k
  const r=195-83*S(d,-.415,0)+(broken?117:47)*S(d,0,.318)
  const tilt=.79
  for(let j=0;j<3;j++){
   const a=d*2.7+j*tau/3
   arc(g,0,0,r,r*tilt,'#169a47',6,a,a+1.81)
   arc(g,0,0,r,r*tilt,'#eaff9b',1.83,a,a+1.81)
   arc(g,0,0,r+7,r*tilt+6,'#50ff9f',1.8,a+.07,a+1.31)
   for(let z=0;z<6;z++){
    const u=a+z*.075
    const v=(x,y)=>[(r+x)*cos(y),(r*tilt+x)*sin(y)]
    path(g,[v(-5,u),v(4,u),v(4,u+.038),v(-5,u+.038)],'#d6ff94')
   }
   glint(g,[r*cos(a),r*tilt*sin(a)],19,lime)
  }
  g.restore()
 }
 for(let i=0;i<3;i++)plate(g,h,i,d,broken)
 const shock=W(d,-.045,.019,.04,.268)
 if(shock){
  g.save();g.globalCompositeOperation='lighter'
  aura(g,c,164,broken?'255,142,24':mint,.78*shock)
  glint(g,c,60*shock,broken?'255,192,42':lime)
  g.restore()
 }
 if(broken){
  splinters(g,c,d);burst(g,c,d,174,25,'255,184,30',.386)
 }else if(d>=0&&d<.54)burst(g,c,d,115,22,mint,.485)
}
export function shield(g,p,a,plan,t,state){
 const d=t-a.impact
 if(state.ward){
  const fresh=plan.fortify&&!plan.interrupted&&d>=0&&a.before.ward!==state.ward
  g.save()
  if(fresh&&!a.before.ward)g.globalAlpha*=S(d,0,.096)
  guard(g,p,{ward:state.ward,hp:state.boss,hits:[]},t)
  g.restore()
 }
 if(plan.fortify)lattice(g,p.hydra,d,plan.interrupted)
}
