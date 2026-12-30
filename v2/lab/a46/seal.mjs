// Reusable ink, quill and wax. The whole effect takes world-space routes,
// independent of the body whose gesture supplied them.
import {PI,cos,sin,tau,N,S,W,arc,stroke,path,point,glint,line,add,inter,aura,rgb,zero,
 linear,burst,ribbon} from '../../../docs/simulations/a37-jewels.mjs'
import {circle,gild} from '../../../docs/simulations/a32-watch.mjs'
import {launch,begin,write,done,flight,trace} from './stroke.mjs'

const scarlet='255,24,16',gold='255,140,11',cream='255,214,78'
function wax(g,marked,late){
 const metal=gild(g,40)
 const red=marked||late
 const face=linear(g,-25,-31,48,69,...(red?
  ['#640414','#e51119','#83000a','#3e0419','#e72515']:
  ['#803507','#9f4304','#66300a','#42160a','#c5770a']))
 if(marked)for(const step of [1,-1]){
  g.save();g.scale(step,1)
  path(g,[[1,28],[26,18],[42,65],[25,57],[16,74]],'#860016','#ffad35',2.4)
  path(g,[[8,28],[23,28],[34,56],[24,50],[17,61]],'#fb3020')
  path(g,[[12,33],[16,37],[16,53]],'#ffac61')
  g.restore()
 }
 // Alternating facets are part of the wax and stay fixed when the
 // suspended seal turns. The sand runs down its own vertical axis.
 const rim=Array.from({length:48},(_,i)=>point(tau*i/48,
   39.5+3*cos(i*PI/2)+1.2*sin(7*i)+.6*cos(i)))
 path(g,rim,face,'#440913',6.8);path(g,rim,face,metal,2.4)
 for(let i=0;i<48;i++){
  const p=rim[i],q=rim[(i+1)%48]
  path(g,[p,q,point((i+.5)*tau/48,29)],
    red?['#b1091a','#ff7042','#db1425','#790210'][i%4]:
     ['#ae5205','#ffe391','#f09d17','#833806'][i%4])
 }
 circle(g,31,face,'#641403',4.2);circle(g,30,null,metal,2.8)
 circle(g,26,null,'#ffc460',1.22)
 for(let i=0;i<20;i++){
  const a=i*tau/20
  stroke(g,[point(a,i%5?24:21),point(a,26)],'#fff0b0',i%5?1.5:2.6)
 }
 for(const v of [1,-1]){
  g.save();g.scale(1,v)
  path(g,[[-15,-19],[15,-19],[13,-14],[-13,-14]],metal,'#fffada',1.2)
  path(g,[[-11.3,-13],[11.3,-13],[10,-7],[2,1],[-2,1],[-10,-7]],'#65250d',metal,2.3)
  path(g,v===1?[[-8,-10],[8,-10],[0,-1]]:[[-9,-12],[9,-12],[0,-6]],'#fff9a6')
  g.restore()
 }
 stroke(g,[[0,-5],[0,8]],'#fffada',1.6)
}
function feather(g,late){
 // Narrow metal nib, split vanes and an asymmetric rachis.
 const color=late?scarlet:gold
 const edge=linear(g,0,0,104,0,'#ffb432','#fff9bd','#e87e04','#ffcb50','#fffdea')
 path(g,[[0,0],[12,-6],[24,-3],[26,4],[12,7]],edge,'#75441e',1.6)
 stroke(g,[[0,0],[13,0]],'#642000',1.5)
 path(g,[[10,0],[13,-2],[16,0],[13,2]],'#5f1625')
 path(g,[[16,0],[37,-5],[72,-3],[103,-11],[139,-23],[124,-2],[71,16],[39,7]],
   late?'#9c0713':'#ad4704','#ffc845',1.64)
 const quill=u=>[24+u*115,2.3*sin(PI*u)-23*u*u]
 for(const z of [-1,1])for(let i=0;i<14;i++){
  const u=i/14,a=quill(u),b=quill(u+1/14),f=sin(PI*(u+.062))**.61
  const spread=f*(z<0?22:14)
  const l=add(a,[f*22,(z*spread)-5*f])
  const h=add(b,[f*28,z*(spread-2)-9*f])
  const q=inter(l,h,.33)
  const body=z<0?(late?'#ff3d12':'#ffa300'):(late?'#c62219':'#db6615')
  path(g,[a,l,q,h,b],body)
  path(g,[a,l,q],i%4===0?'#fffbd9':z<0?'#ffe570':'#ffb11b')
  stroke(g,[a,l,h],i%2?'#ffffdd':'#ffbb63',1.38)
 }
 const pts=Array.from({length:24},(_,j)=>quill(j/23))
 stroke(g,pts,'#6d2506',4.5);stroke(g,pts,edge,2.6)
 for(let j=0;j<3;j++)stroke(g,[[18+3*j,-4],[18+3*j,4]],'#fffad3',1.6)
 glint(g,[22,0],17,color)
}
export function instruments(make,late){
 // Build once per preview, including enough margin for the ribbon tails.
 function tile(draw){
  const c=make(512,400),g=c.getContext('2d')
  g.scale(2,2);g.translate(86,100);draw(g)
  return (ctx,p,turn,scale,flip=1)=>{
   if(scale<.001)return
   ctx.save();ctx.translate(...p);ctx.scale(flip*scale,scale);ctx.rotate(turn)
   ctx.drawImage(c,-86,-100,256,200);ctx.restore()
  }
 }
 return {big:tile(g=>wax(g,true,late)),small:tile(g=>wax(g,false,late)),
  pen:tile(g=>feather(g,late))}
}
function warning(g,bits,route,time,d){
 const u=1-S(d,begin+.118,write+.192)
 if(!u)return
 const p=add(route.mark,[0,4*sin(5*time)+34*(1-u)])
 const k=.74+.042*cos(6*time)+.112*W(d,begin,-1.15,-.88,-.61)
 g.save();g.globalAlpha*=u
 aura(g,p,82,scarlet,.81)
 for(const j of [0,1]){
  const a=time*2+PI*j
  arc(g,...p,k*54,k*54,'#ff5626',3.3,a,a+2.65)
  arc(g,...p,k*60,k*60,'#ffcb59',1.65,a+.66,a+2.87)
  glint(g,add(p,point(a,k*54)),10,gold)
 }
 bits.big(g,p,.04*sin(time*4),k*u)
 glint(g,add(p,[-23*k,-24*k]),13,cream)
 g.restore()
}
function inscription(g,bits,route,d,late){
 if(d<begin||d>-.215)return
 const {tip,u,ink}=trace(route,d)
 const c=late?scarlet:gold
 const opacity=W(d,begin,begin+.072,launch,-.229)
 g.save();g.globalAlpha*=opacity
 const intensity=S(d,begin,write)
 if(d<write+.086){
  const lift=1-S(d,write-.034,write+.086)
  g.save();g.globalAlpha*=lift
  line(g,[route.source,tip],c,2.5)
  glint(g,route.source,32,c,lift)
  g.restore()
 }
 if(u>0){
  const flash=W(d,done-.056,launch,launch+.016,-.299)
  g.save();g.lineCap='round';g.lineJoin='round'
  stroke(g,ink,'#360300c0',9)
  line(g,ink,c,4+flash*3)
  // Vary thickness with the slope of the nib so the script reads as ink.
  for(let j=1;j<ink.length;j++){
   const p=ink[j-1],q=ink[j]
   if(q[1]>p[1])stroke(g,[p,q],late?'#ffb064':'#ffe462',5.35)
   if(j%7===1){
    const t=u-j/148
    if(t>0&&t<.39){
     const x=add(q,[8*t+3.1*sin(j),-t*(35+65*N(j))])
     glint(g,x,4+N(j)*6,c,1-t/.39)
    }
   }
  }
  g.restore()
 }
 const size=intensity*(1-S(d,done,launch+.018))
 if(size>0){
  const tilt=-.45-.103*sin(18*u)-.122*sin(u*6)
  aura(g,tip,79,c,.34)
  bits.pen(g,tip,tilt,.98*size,route.dir)
  glint(g,tip,26+7*sin(d*30),c)
 }
 g.restore()
 burst(g,route.from,d-launch,103,23,c,.292)
}
function travel(g,bits,route,d,late){
 if(d<launch||d>.113)return
 const {r,path:curve,dir}=route
 const {tip,tilt,size,u}=flight(route,d)
 const c=r.marked?scarlet:late?'255,66,8':gold
 const w=r.marked?18:9
 if(u>0){
  const tail=u+.52*S(d,0,.121)
  ribbon(g,curve,tail,w,c,.484)
  for(const z of [-1,1]){
   const edge=v=>add(curve(v),[10*z*sin(v*PI*2),z*sin(v*PI)*(w+6*sin(14*v))])
   ribbon(g,edge,tail,2.4,gold,.394)
  }
  for(let j=0;j<12;j++){
   const a=u-.35*N(j*3),k=1-S(d,0,.104)
   if(a<=0||!k)continue
   const dis=17*sin(a*PI)
   const q=add(curve(a),[N(j)*11,dis*(N(j+4)*3-1.5)])
   glint(g,q,(4+5*N(j+17))*k,c,k)
  }
 }
 if(!size)return
 g.save()
 aura(g,tip,84*size,c,.77)
 for(const z of [0,PI]){
  const a=dir*5*u+z
  arc(g,...tip,47*size,47*size,rgb(c,.86),3.7,a,a+2.41)
  arc(g,...tip,48*size,48*size,'#ffe7aa',1.4,a+.32,a+2.51)
 }
 ;(r.marked?bits.big:bits.small)(g,tip,tilt,size)
 glint(g,add(tip,[-26*size,-23*size]),size*15,cream,.96)
 g.restore()
}
export function volley(g,bits,routes,time,d,late,guards){
 if(!routes.length)return
 const primary=routes.find(v=>v.r.marked)
 if(primary)warning(g,bits,primary,time,d)
 inscription(g,bits,routes[0],d,late)
 for(const route of routes)if(!route.r.marked)travel(g,bits,route,d,late)
 if(primary)travel(g,bits,primary,d,late)
 guards()
}
export function imprint(g,primary,d){
 if(!primary)return
 if(d<.322){
  const k=W(d,begin+.16,-1.035,-.068,.322)
  const [x,y]=primary.feet
  if(k>0){
   const u=1-S(d,-.31,.11)
   g.save();g.translate(x,y-9);g.scale(1,.153);g.globalAlpha*=k
   for(const [w,c] of [[37,'#e70c1a55'],[16,'#ea0a17'],[4,'#ffd899']])
    arc(g,0,0,138,138,c,w,0,PI)
   for(const z of [-1,1]){
    g.save();g.scale(z,1)
    for(let i=0;i<2;i++){
     const v=158+13*u+i*19
     path(g,[[v-11,0],[v+2,-55],[v+11,-55],[v,0],[v+11,55],[v+2,55]],'#fa1917','#ffc552',2)
    }
    g.restore()
   }
   g.restore()
  }
 }
 if(d<0||d>.485)return
 // The gold spokes and fragments are one stamp, never a second impact.
 const k=W(d,-.012,.025,.089,.415),radius=37+76*S(d,0,.395)
 const p=primary.hit.end
 const glow=primary.r.full?'58,199,255':scarlet
 g.save();g.globalAlpha*=k
 for(const width of [14,3])arc(g,...p,radius,radius,width===3?'#fff4ad':rgb(glow,.76),width)
 for(let j=0;j<12;j++){
  const a=tau*j/12+.26
  const base=add(p,point(a,radius-3)),tip=add(p,point(a,radius+17*k))
  const v=add(p,point(a+.053,radius+5*k))
  path(g,[base,tip,v],'#ff9b17','#ffffd7',1.45)
 }
 g.restore()
}
