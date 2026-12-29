// A3.3. Polygonal summation sign, two independent inputs, one registered impact.
import {add,clamp,smooth as S,tau,spin} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {point,inter as mix,noise as N,stroke,path,flash,windowAt as W,linear,circle} from './a32-watch.mjs'
import {release,hit,pose} from './a33-action.mjs'
const {cos,sin,PI}=Math
export const ruby='255,12,39',honey='255,125,5',jade='7,255,124'
export const quad=(x,y,z,t)=>mix(mix(x,y,t),mix(y,z,t),t)
const sign=[[-.86,-.94],[.78,-.94],[.88,-.43],[.69,-.43],[.51,-.66],[-.34,-.66],[.28,-.04],[-.39,.65],[.54,.65],[.73,.35],[.91,.35],[.8,.93],[-.89,.93],[-.89,.76],[-.19,.04],[-.86,-.76]]
export function sigma(g,o,r,angle,twist){
 if(r<.1)return
 g.save();g.translate(...o);g.rotate(twist)
 g.lineJoin='round'
 const project=(x,y,z)=>{
  const depth=cos(angle)*z-sin(angle)*x,k=5*r/(5-depth)
  return [k*(cos(angle)*x+sin(angle)*z),k*(y+.17*depth)]
 }
 const front=sign.map(([x,y])=>project(x,y,.10)),back=sign.map(([x,y])=>project(x,y,-.135))
 g.shadowColor='#ff1433';g.shadowBlur=14
 path(g,back,'#8e031a','#ff4321',1.8);g.shadowBlur=0
 for(let i=0;i<front.length;i++){
  const j=(i+1)%front.length
  path(g,[front[i],front[j],back[j],back[i]],['#d41a1a','#650217','#f55b0b','#90051d'][i%4],'#ff6832',.72)
 }
 const face=linear(g,-r,-r,r*1.6,r*2,'#ffb125','#fff8cd','#ff7951','#ffc572','#fffce9','#ffc940','#ff5933')
 path(g,front,face,'#fff8c7',2)
 for(let i of [0,5,7,10,14]){
  const j=(i+1)%front.length
  stroke(g,[front[i],front[j]],'#ffffff',1.45)
 }
 flash(g,front[1],r*.14);flash(g,front[12],r*.12)
 g.restore()
}
export function crystal(g,o,size,angle,b=0){
 g.save();g.translate(...o);g.rotate(angle);g.scale(size,size)
 const [hi,mid,lo]=[['#fff8b6','#ee2732','#9b001c'],['#fffbc1','#ffa91e','#ce3305'],['#e1fff3','#35d67e','#056137']][b]
 path(g,[[0,-1],[.46,-.08],[.1,1.3],[-.52,.17]],lo,hi,.072)
 path(g,[[0,-1],[.46,-.08],[-.52,.17]],mid)
 path(g,[[0,-1],[.46,-.08],[.04,0]],hi)
 path(g,[[.04,0],[.1,1.3],[.46,-.08]],mid)
 g.restore()
}
export function trail(g,fn,lo,hi,width,color){
 if(hi<=lo||width<.01)return
 const l=[],r=[]
 for(let i=0;i<=26;i++){
  const f=i/26,u=lo+(hi-lo)*f,[x,y]=fn(u),[a,b]=fn(u+.0002)
  const n=Math.atan2(b-y,a-x)+PI/2
  const w=width*(.03+.97*sin(f*1.46)**.87)
  l.push(add([x,y],point(n,w)));r.push(add([x,y],point(n,-w)))
 }
 path(g,[...l,...r.reverse()],color)
}
function token(g,o,size,n,t,d){
 g.save();g.translate(...o);g.scale(size,size)
 g.globalCompositeOperation='lighter'
 aura(g,[0,0],64,ruby,.78)
 g.globalCompositeOperation='source-over'
 const pts=Array.from({length:10},(_,i)=>point(i*PI/5-PI/2,24))
 path(g,pts,linear(g,-4,-22,14,42,'#ff5257','#a00923','#380421','#ff203d'),'#ffc468',1.9)
 for(let i=0;i<10;i++)path(g,[pts[i],pts[(i+1)%10],point(i*PI/5-2*PI/5,14)],i%2?'#ff8b382d':'#ffce845c')
 g.font='bold 33px "DejaVu Serif",serif';g.textAlign='center';g.textBaseline='middle'
 g.lineWidth=2;g.strokeStyle='#8c0417';g.strokeText(n,0,1)
 g.fillStyle='#fffdcd';g.fillText(n,0,1)
 for(let i=0;i<3;i++){
  const angle=t*5*d+tau*i/3
  circle(g,27,null,'#ffdf91',1.52,angle,angle+1.55)
  flash(g,point(angle,27),4.6)
 }
 g.restore()
}
export function focus(m,t){
 return [(m.hand[0]+m.farHand[0])*.5+3,235+9*(1-S(t,.3,.53))-10*S(t,.59,release)]
}
export function shotPath(a,p,t){
 const m=pose(a,release,p.t+release-t).chronos,start=focus(m,release)
 const c=p.hydra.crest
 return u=>quad(start,[start[0]+79,start[1]-45],c,u)
}
export function bind(g,p,a,t){
 const m=p.chronos
 if(t<=0||t>=hit+.12)return
 const o=focus(m,t),phase=S(t,.335,.566),channel=W(t,.085,.28,.62,.768)
 const hinge=add(m.base,[19,3]),crest=spin(add(hinge,[7,25]),hinge,m.swing)
 g.save();g.globalCompositeOperation='lighter'
 aura(g,crest,36,ruby,W(t,0,.12,.43,.75)*.61)
 if(t<.29){g.globalAlpha=W(t,.02,.08,.14,.29);flash(g,crest,9)}
 g.restore()
 for(const d of [-1,1]){
  const hand=d<0?m.farHand:m.hand
  if(d<0&&m.expose<.03)continue
  const src=add(hand,[d*13,-47-5*sin(t*9)])
  const flight=u=>quad(src,add(o,[d*111,4]),o,u)
  const orb=flight(phase)
  const thread=(u,j)=>add(quad(hand,add(hand,[d*(20+phase*66),-55-93*phase]),orb,u),
   point(j*2.7+u*7-t*20,(j?9:0)*sin(PI*u)))
  if(channel>0){
   g.save();g.globalCompositeOperation='lighter'
   g.globalAlpha=channel
   aura(g,hand,42,ruby,.78);aura(g,hand,24,honey,.88);flash(g,hand,11)
   for(const [w,col] of [[11,'#cc0b2159'],[4.2,'#ff3510'],[1.9,'#ffdc8d']])
    trail(g,u=>thread(u,0),0,1,w,col)
   for(let j=1;j<=2;j++)trail(g,u=>thread(u,j),0,1,1.35,j===1?'#ffda56':'#ff5155')
   for(let i=0;i<27;i++){
    const u=(N(i+14)+t*(1.9+N(i+38)))%1
    const l=add(thread(u,i%3),point(i*2.1,3+N(i)*16))
    crystal(g,l,1+N(i+111)*3.3,1+u*4,i%2)
   }
   if(phase>0)trail(g,flight,Math.max(0,phase-.85),phase,10,'#ff4a185c')
   g.restore()
  }
  const growth=W(t,.097,.246,.45,.551)
  if(growth)token(g,orb,growth,d<0?String(a.raw-7):'7',t,d)
 }
 const join=W(t,.364,.552,.67,.794)
 if(join){
  g.save();g.translate(...o);g.globalAlpha=join;g.globalCompositeOperation='lighter'
  aura(g,[0,0],161,ruby,.73);aura(g,[0,0],91,'255,59,9',.6)
  const r=(a.rank===1?73:84)*(.88+.12*S(t,.405,.545)-.58*S(t,.612,.763))
  for(let i=0;i<3;i++){
   const j=i*2.39+t*(i===0?2:-2)
   const arc=u=>point(j+u*tau,r+sin(u*8)*3+i*5)
   trail(g,arc,0,.39,1.55,i===1?'#ffac34':'#ff7637')
   flash(g,arc(.39),7)
  }
  for(let i=0;i<36;i++){
   const q=i*tau/36-2*t
   const l=point(q,r)
   stroke(g,[l,point(q,r+(i%3?3:8))],'#ff9174',1.4)
   if(i%6===0)crystal(g,l,7,q+PI/2,1)
  }
  g.restore()
 }
 const size=W(t,.426,.57,hit,hit+.062)
 if(!size)return
 const fly=S(t,release,hit)
 let center=o
 if(t>=release){
  const route=shotPath(a,p,t)
  center=route(fly)
  g.save();g.globalCompositeOperation='lighter'
  for(let j=-1;j<=1;j++){
   const rope=x=>add(route(x),[0,j*45*sin(x*PI)])
   trail(g,rope,Math.max(0,fly-.82),fly,12,'#fc1d1b73')
   trail(g,rope,Math.max(0,fly-.71),fly,2.4,'#ffc177')
  }
  g.restore()
 }
 const r=(a.rank===1?45:50)*size*(1+.14*sin(PI*S(t,.44,.642))-.30*fly)
 g.save();g.globalCompositeOperation='lighter';aura(g,center,r*2.5,ruby,.8);g.restore()
 sigma(g,center,r,.65*(1-size)+.28*sin(t*10),-.25*(1-size)+.065*cos(t*9)-fly*.23)
}
export function echoBeam(g,p,a,t){
 const z=a.echo
 if(!z||t<z-.31||t>z+.17)return
 const k=W(t,z-.31,z-.205,z,z+.135),u=S(t,z-.17,z)
 const hand=p.chronos.hand
 const to=p.hydra.crest
 const line=s=>quad(hand,[hand[0]+81,hand[1]-78],to,s)
 const c=line(u)
 g.save();g.globalAlpha=k;g.globalCompositeOperation='lighter'
 aura(g,hand,36,honey,.87*k)
 trail(g,line,S(t,z-.103,z+.145),u,6.6,'#ff561c')
 trail(g,line,S(t,z-.123,z+.108),u,2,'#ffed7e')
 aura(g,c,37,ruby,.9);aura(g,c,21,honey,.95);flash(g,c,11,1.4)
 g.restore()
 if(t<z)sigma(g,c,13*k,0,0)
}
