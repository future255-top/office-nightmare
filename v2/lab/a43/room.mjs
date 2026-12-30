import {brass} from './clock.mjs'
import {N,arc,stroke,rgb,aura,glint,PI,cos,sin,tau,path} from '../../../docs/simulations/a37-jewels.mjs'
// Glass positions and colour do not change with the clock.
const drops=Array.from({length:197},(_,j)=>({
 x:N(j+757)*355+(j%2?-8:1314),offset:N(j+10),speed:(5+j%6)/12,
 height:7+N(j)*19,ink:rgb('128,198,255',.08+.31*N(j+2))
}))
export function roomLight(g,t,live=false){
 const p=t*tau/12
 // Glass only. Drops stop above the furniture, inside each pane.
 g.save()
 g.beginPath()
 for(const c of [[0,70,113,193],[123,68,61,243],[195,72,61,240],[266,75,47,251],[1319,78,61,201],[1393,78,78,224],[1483,77,59,213],[1552,76,58,224],[1621,73,51,183]])g.rect(...c)
 g.clip()
 for(let j=0;j<197;j+=live?3:1){
  const {x,offset,speed,height,ink}=drops[j],y=53+306*((offset+speed*t)%1)
  g.beginPath();g.moveTo(x,y);g.lineTo(x-.74,y+height)
  g.strokeStyle=ink;g.lineWidth=.78;g.stroke()
 }
 g.restore()
 g.save();g.globalCompositeOperation='lighter'
 for(const [x,y] of [[350,171],[615,224],[1167,223],[1455,166]]){
  aura(g,[x,y],72,brass,.116+.025*cos(2*p+x))
 }
 // A separate pool of light follows the brass inlay on the floor.
 g.save();g.translate(875,411);g.scale(1,.154)
 const ring=(r,k,w)=>arc(g,0,0,r,r,rgb(brass,k),w)
 ring(307,.27,20);ring(307,.46,7)
 for(let i=0;i<2;i++){
  const a=p+i*PI
  arc(g,0,0,308,308,'#ffd04c',6,a-.21,a+.21)
  glint(g,[308*cos(a),308*sin(a)],32,brass,.74)
 }
 g.restore()
 for(let j=0;j<28;j++){
  const x=576+N(72+j)*604+9*sin(2*p+j)
  const u=(N(62+j)+t*(1+j%2)/12)%1,y=369-u*256
  const k=sin(u*PI)*(.51+.28*sin(7*p+j*5.2))
  const r=1+2.7*N(j+3)
  path(g,[[x,y-r],[x+.61*r,y+.45*r],[x-.78*r,y+r]],rgb('255,166,43',k))
  if(j%4===0)glint(g,[x,y],6,brass,k)
 }
 g.restore()
}
