// The ruby summation sign and two counter-rotating bands follow the K2.6 illustration.
// Every point on a band has a depth, so the far half disappears behind the stone.
import {add,tau,spin,smooth as S} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {point,stroke,path,flash,windowAt as W,linear,circle,gild} from './a32-watch.mjs'
import {crystal,ruby,honey} from './a33-sum.mjs'
import {release} from './a35-action.mjs'
const {cos,sin,PI}=Math
const glyph=[[-.90,-.92],[.84,-.92],[.89,-.42],[.72,-.44],[.54,-.66],[-.37,-.66],[.29,-.048],[-.38,.644],[.49,.644],[.76,.31],[.92,.31],[.75,.95],[-.91,.95],[-.91,.78],[-.187,.018],[-.90,-.77]]
const face=[[0,1,5],[1,2,4],[2,3,4],[1,4,5],[0,5,15],[15,5,14],[14,5,6],[14,6,7],[7,13,14],[13,7,12],[12,7,11],[11,7,8],[11,8,9],[9,10,11]]
export function jewel(g,o,r,t,angle=0){
 if(r<.1)return
 g.save();g.translate(...o);g.rotate(angle);g.scale(r/50,r/50)
 const P=glyph.map(([x,y])=>[x*50,y*50])
 const Q=P.map(v=>add(v,[2.8,5.3]))
 g.lineJoin='round'
 g.shadowColor='#ff3414';g.shadowBlur=14
 path(g,Q,'#800617','#feb232',1.8);g.shadowBlur=0
 for(let i=0;i<16;i++){
  const j=(i+1)%16
  path(g,[P[i],P[j],Q[j],Q[i]],['#971223','#e54318','#ad2930','#f69927'][i%4])
 }
 path(g,P,'#d91326','#fff8a0',3.3)
 const colors=['#ffaf70','#fff3b9','#ff1636','#ff5547','#ff905d','#ff4c35','#de0225','#ff5f68']
 for(const [i,ids] of face.entries()){
  const pts=ids.map(j=>P[j])
  const m=pts.reduce((a,b)=>add(a,b),[0,0]).map(x=>x/3)
  for(let n=0;n<3;n++)path(g,[pts[n],pts[(n+1)%3],m],colors[(n*3+i*5)%8],'#ffb15665',.46)
 }
 g.save();path(g,P,'#ff111118');g.clip()
 const k=(t*113+66)%230-115
 g.fillStyle=linear(g,k-28,0,56,28,'#ffbb1100','#ffffe9d8','#ffab3500');g.fillRect(-57,-57,114,114)
 g.restore();path(g,[...P,P[0]],null,'#fffada',1.48)
 flash(g,P[0],6+sin(t*12)*2);flash(g,P[11],7)
 g.restore()
}
const marks=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
function bezel(g,t,r){
 g.save();g.scale(r,r)
 const gold=gild(g,91)
 circle(g,99,'#35071bcf',gold,3.8)
 circle(g,94,'#140418ef','#ffb96a',1.3)
 circle(g,73,'#440316','#ff7b32',2.4)
 for(let i=0;i<24;i++){
  const a=i*PI/12
  path(g,[point(a,71),point(a+PI/12,71),point(a+.033,30)],['#910627','#570117','#37021b','#a9151f'][i%4])
 }
 circle(g,62,'#320118a9',gold,1.3)
 for(let j=0;j<2;j++){
  g.save();g.rotate((j?-1:1)*(.33*t+1.12*S(t,.72,1.72)))
  for(let i=0;i<6;i++){
   const a=i*PI/3
   circle(g,j?106:68,null,j?'#ffc968':'#ff3434',j?1.4:2.1,a,a+.79)
   if(j)crystal(g,point(a+.87,106),5.2,a+.87+PI/2,1)
  }
  g.restore()
 }
 g.save()
 const rot=-PI*.68*(1-S(t,.62,1.63))
 g.rotate(rot)
 g.font='bold 14px "Liberation Serif",serif';g.textAlign='center';g.textBaseline='middle'
 for(let i=0;i<60;i++){
  const a=i*tau/60-PI/2,main=i%5===0
  stroke(g,[point(a,main?88.7:91),point(a,94)],main?'#fff4c4':'#f6ae66',main?2:1.04)
  if(main){
   g.save();g.translate(...point(a,82));g.rotate(-rot);g.fillStyle='#ffecac';g.fillText(marks[i/5],0,1);g.restore()
  }
 }
 g.restore()
 // The hands align at twelve before the seal folds.
 for(const d of [1,-1]){
  const u=S(t,.58,1.87)
  g.save();g.rotate(-PI/2+d*(1-u)*(d>0?5.8:3.18))
  const l=d>0?117:99
  path(g,[[6,-2],[l-21,-3],[l-15,-7],[l,0],[l-15,7],[l-21,3],[6,2]],gold,'#fffbd9',.94)
  path(g,[[l-21,0],[l-15,-5],[l-2,0],[l-15,3]],'#eb3020')
  g.restore()
 }
 if(t>1.65){
  g.save();g.globalAlpha*=W(t,1.65,1.86,1.9,2.18)
  flash(g,[0,-112],19,'#fffceb',1.95);g.restore()
 }
 g.restore()
}
function orbit(g,d,t,r,front,clock=t){
 const tilt=d*(.37+.10*cos(3.1*t))
 const project=(a,k=1)=>spin([r*k*cos(a),r*(.224+.022*sin(3*t))*sin(a)],[0,0],tilt)
 const phase=d*(clock*2.7+S(t,1.72,release)*.97)
 for(let i=0;i<48;i++){
  const a=(front?0:PI)+i*PI/48,b=a+PI/48
  const p=project(a),q=project(b)
  const w=.026+.014*sin(a)
  const u=project(a,1-w),v=project(b,1-w)
  const l=project(a,1+w),m=project(b,1+w)
  const k=.5+.5*cos(a*3+phase)
  path(g,[u,v,m,l],k>.88?'#fff69c':k>.46?'#ffba30':'#cd4309')
  path(g,[u,m,l],i%2?'#fffcb998':'#ffa92792')
  stroke(g,[u,v],'#fffbac',1.4)
  stroke(g,[l,m],'#ff8024',1.05)
  if(i%3===0)stroke(g,[project(a,1.07),project(b+.102,1.07)],'#ffa32689',1.3)
 }
 const angle=(phase*1.35+tau*4)%tau
 if((sin(angle)>0)===front){
  const pos=project(angle)
  aura(g,pos,23,honey,.7);flash(g,pos,9,'#ffffe4',1.6)
 }
}
export function flank(g,p,link,size,t){
 if(size<.01)return
 g.save();g.translate(...p);g.scale(size,size)
 const {edge,gem,shadow,light,top,bottom}=link
 g.globalCompositeOperation='lighter'
 aura(g,[0,0],55,gem,.91)
 g.globalCompositeOperation='source-over'
 const P=[[0,-25],[17,-1],[0,25],[-17,-1]]
 path(g,P,shadow,'#ffcf69',4.4)
 path(g,P,null,edge,2.4)
 path(g,[P[0],P[1],[0,5]],light)
 path(g,[P[0],P[3],[0,-3]],top)
 path(g,[P[2],P[3],[0,-3]],bottom)
 path(g,[[0,-18],[6,0],[0,14],[-6,0]],'#fffdb0',edge,1)
 flash(g,[0,-20],6+2*sin(13*t))
 g.restore()
}
export function core(g,o,t,a,size,ang){
 if(size<.005)return
 g.save();g.translate(...o);g.rotate(ang);g.scale(size,size)
 const level=(a.power??a.contributors.length)
 g.globalCompositeOperation='lighter'
 aura(g,[0,0],178+level*11,ruby,.67)
 g.globalCompositeOperation='source-over'
 for(const d of [-1,1])orbit(g,d,t,(145+level*6)*(1-.37*S(t,release,release+.093)),false,a.flow)
 if(a.power){
  const strength=S(t,.8,1.45)*(1-S(t,release,release+.155))
  g.save();g.globalAlpha*=strength;g.rotate(-ang-(a.flow??t)*1.6)
  for(let n=0;n<level;n++){
   const r=125+n*14
   g.strokeStyle=n?"#ffffc8":"#ff9348";g.lineWidth=n?2:3
   g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()
   for(let j=0;j<12;j++){g.rotate(Math.PI/6);path(g,[[r-6,0],[r,4],[r+9+7*n,0],[r,-4]],n?"#fffac9":"#ff6227","#ffec92",1.3)}
  }
  g.restore()
 }
 bezel(g,t,.92+level*.04)
 jewel(g,[0,0],49,a.flow??t,-.2*(1-S(t,.89,1.65)))
 for(const d of [-1,1])orbit(g,d,t,(145+level*6)*(1-.37*S(t,release,release+.093)),true,a.flow)
 for(const link of a.links??[]){
  const left=link.side<0
  const k=S(t,left?1.01:1.22,left?1.24:1.45)*(1-S(t,release-.04,release+.19))
  flank(g,[link.side*123,0],link,k,t)
 }
 g.restore()
}
