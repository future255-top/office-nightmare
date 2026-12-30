import {PI,cos,sin,tau,N,S,W,arc,stroke,path,point,glint,add,inter,aura,rgb,zero,linear}
 from '../../../docs/simulations/a37-jewels.mjs'
import {brass} from '../a43/clock.mjs'
import {flight,launch,fade} from './motion.mjs'

const hot='255,57,9',sun='255,183,32'
const bevel=(g,span)=>linear(g,-span,0,2*span,0,'#742b07','#ffbd32','#fff4ba','#b4530b','#e88410','#fffcc9','#9c420e')
const drop=[[0,0],[-13,-11],[-17,-24],[-13,-35],[0,-51],[13,-35],[17,-24],[13,-11]]

// A faceted plumb bob with a lit hourglass in its cage. Local (0,0)
// is the striking tip, so its physical length never changes contact time.
function weight(g,late){
 const shine=late?hot:brass
 const face=bevel(g,24)
 g.save()
 aura(g,[0,-32],69,shine,.49)
 arc(g,0,-66,6,7,'#42180b',5)
 arc(g,0,-66,6,7,face,3)
 path(g,[[0,0],[-24,-27],[-23,-41],[-10,-58],[-9,-62],[9,-62],[10,-58],[23,-41],[24,-27]],face,'#55200a',2.2)
 path(g,drop,late?'#640b17':'#602207','#fff4ac',1.55)
 path(g,[[0,0],[-14,-13],[-17,-24],[0,-11],[17,-24],[13,-11]],'#ffd152')
 path(g,[[0,0],[0,-11],[13,-20]],'#ac4107')
 for(const side of [-1,1]){
  g.save();g.scale(side,1)
  path(g,[[5,-11],[18,-24],[16,-39],[8,-50],[9,-60],[22,-48],[29,-43],[26,-26]],
   face,'#ffec96',1.4)
  path(g,[[13,-51],[31,-59],[26,-35],[21,-25],[21,-43]],late?'#a9160b':'#ac4e0a','#fff2ab',1.27)
  path(g,[[21,-43],[31,-59],[24,-36]],'#ffba38')
  path(g,[[10,-21],[24,-27],[19,-22]],'#fffeeb')
  stroke(g,[[8,-44],[12,-42],[12,-20],[7,-18]],'#ffdc72',1.6)
  g.restore()
 }
 path(g,[[-11,-54],[-9,-61],[9,-61],[11,-54],[7,-49],[-7,-49]],face,'#fff0aa',1)
 for(const side of [-1,1]){
  const y=-31+side*11
  stroke(g,[[-8,y],[8,y]],'#fff9cd',2.1)
  path(g,[[-7,y],[7,y],[0,-31]],late?'#ff8b14':'#ffce37','#fffce4',1.1)
 }
 g.globalCompositeOperation='lighter'
 aura(g,[0,-31],24,shine,.61)
 glint(g,[0,-31],11,shine,.96)
 for(const x of [-1,1])stroke(g,[[x*26,-50],[x*25,-34],[x*8,-11]],rgb(shine,.54),3)
 g.restore()
}

function link(g,edge){
 g.save();g.scale(1,edge?.43:1)
 for(const [w,c] of [[6,'#562106'],[4.3,'#ea7b0b'],[2.2,'#ffdb68']])arc(g,0,0,9.3,5.7,c,w)
 arc(g,0,-.7,9,5.7,'#fffbc4',1.64,.94*PI,1.9*PI)
 arc(g,0,.24,9,5.7,'#fff0a5',1.18,.05*PI,.7*PI)
 g.restore()
}
// Rasterise the four small ornaments only once per recording. A link
// turns with its own tangent. Spacing is measured along the actual curve.
function stamp(make,w,h,x,y,draw){
 const c=make(w*3,h*3),g=c.getContext('2d')
 g.scale(3,3);g.translate(x,y);draw(g)
 return g=>g.drawImage(c,-x,-y,w,h)
}
export function ornaments(make,late){
 return {links:[false,true].map(edge=>stamp(make,27,19,13.5,9.5,g=>link(g,edge))),
  pendant:stamp(make,146,146,73,91,g=>weight(g,late))}
}
export function sample(f){
 const v=[{p:f.path(0),arc:0}]
 const count=Math.ceil(48*f.clasp)
 let length=0
 for(let i=1;i<=count;i++){
  const p=f.path(f.clasp*i/count),[x,y]=v[i-1].p
  length+=Math.hypot(p[0]-x,p[1]-y)
  v.push({p,arc:length})
 }
 return {v,length}
}
function cable(g,f,art,late,d){
 const {v,length}=sample(f)
 if(length<.1)return
 const c=late?hot:brass
 const travel=f.travel
 const w=1-S(d,.005,fade)
 const strength=w*S(travel,0,.1)
 if(!strength)return
 const pts=v.map(x=>x.p)
 g.save()
 g.globalAlpha*=strength
 g.save()
 g.globalCompositeOperation='lighter'
 for(const [width,value] of [[36,.11],[19,.22],[8,.43]])stroke(g,pts,rgb(c,value),width)
 for(const z of [-1,1]){
  const edge=v.map(({p,arc})=>{
   const mix=arc/length
   const gap=(12+6*sin(14*mix-8*travel))*sin(mix*PI)
   return add(p,[z*gap*.44,z*gap])
  })
  stroke(g,edge,rgb(c,.77),1.53)
 }
 g.restore()
 // Links feed from the moving watch. At contact the clasp releases,
 // letting each section fall and turn under gravity.
 let j=v.length-1
 const width=13.8*clampSize(f)
 for(let i=0,dist=length;dist>9;dist-=width,i++){
  while(j>1&&v[j-1].arc>dist)j--
  const lo=v[j-1],hi=v[j]
  const p=inter(lo.p,hi.p,(dist-lo.arc)/(hi.arc-lo.arc))
  const a=Math.atan2(hi.p[1]-lo.p[1],hi.p[0]-lo.p[0])
  const fall=Math.max(0,d-.07*(1-dist/length))
  const power=1-S(fall,.016,.277)
  const scale=clampSize(f)*(.57+.43*power)*S(dist,6,24)
  if(power<=0)continue
  g.save()
  g.globalAlpha*=power
  g.translate(p[0]+(N(i)-.47)*345*fall,p[1]+fall*(1130*fall-137*N(i+27)))
  g.rotate(a+fall*(N(i+35)-.5)*15)
  g.scale(scale,scale*(.86+.16*cos(travel*9+i*.6)))
  art.links[i%2](g)
  if(i%4===0)glint(g,[-4,-3],10+5*cos(31*d+i),c,.87)
  g.restore()
 }
 g.restore()
}
const clampSize=f=>.79+.21*Math.min(f.size,1.18)

function launcher(g,k,d,late){
 const c=late?hot:brass
 const t=d+.72,wind=W(d,-.72,-.534,-.452,-.216)
 const power=W(d,-.72,-.514,-.04,.264)
 if(power<=0)return
 g.save();g.translate(...k.watch)
 g.globalAlpha*=power
 g.globalCompositeOperation='lighter'
 aura(g,zero,65+36*wind,c,.42+.43*wind)
 aura(g,zero,39,c,.4)
 const r=34+wind*13
 g.rotate(t*3.48)
 for(let i=0;i<12;i++){
  const a=i*tau/12
  arc(g,0,0,r,r,rgb(c,.94),4,a-.213,a+.213)
  stroke(g,[point(a,r-3),point(a,r+(i%3?5:13))],'#ffedab',1.8)
  if(!(i%3))glint(g,point(a,r+12),14,c,.84)
 }
 if(wind){
  for(let i=0;i<22;i++){
   const h=i*2.39
   const q=(N(i)+t*5)%1
   const L=31+75*(1-q)
   stroke(g,[point(h,L),point(h+.06,L+10)],rgb(c,wind*sin(q*PI)),2.13)
  }
  glint(g,zero,41*wind,late?hot:sun,.91)
 }
 g.restore()
}
export function volley(g,art,k,routes,d,late,guards){
 if(d<-.72||d>fade)return guards()
 if(d>=launch){
  const flights=routes.map(route=>flight(k,route,d))
  for(const f of flights)cable(g,f,art,late,d)
  guards()
  for(const f of flights){
   if(f.size<.01)continue
   const c=late?hot:brass
   g.save();g.translate(...f.tip);g.rotate(f.angle-PI/2);g.scale(f.size,f.size)
   art.pendant(g)
   const flash=W(d,-.177,-.018,.027,.122)
   glint(g,zero,15+25*flash,c,.94)
   aura(g,[0,-36],51,c,.23*flash)
   for(let j=0;j<14;j++){
    const q=(f.travel*2+N(j))%1
    const s=(21+16*q+6*sin(j*47+q*PI))*(j%2?1:-1)
    const y=-33-63*q
    stroke(g,[[s,y],[s*1.04,y-7-10*q]],rgb(j%3?c:'255,255,190',sin(q*PI)),1.9)
   }
   g.restore()
  }
 }
 launcher(g,routes[0]?.source?{...k,watch:routes[0].source}:k,d,late)
}
