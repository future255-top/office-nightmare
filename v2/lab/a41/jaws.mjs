// Separate the lower jaws at the actual tooth line of the three approved
// neck layers. Each hinge stays in local coordinates inside the A2 neck rig.
import {cast} from '../a2/cast.js'
import {spin} from '../a01/pose.js'
import {path,linear,inter,stroke} from '../../../docs/simulations/a37-jewels.mjs'
import {joints,gape} from './motion.mjs'

const cuts=[
 [[726,176],[724,178],[718,185],[710,188],[701,190],[697,191],[699,207],[711,213],[729,194],[739,187]],
 [[901,140],[905,150],[913,159],[931,151],[934,169],[914,184],[902,162]],
 [[1030,189],[1040,193],[1054,198],[1069,202],[1069,229],[1054,229],[1040,216],[1026,202]]
]
const top=[
 [[726,176],[718,176],[711,183],[701,186]],
 [[899,138],[911,134],[931,136],[939,137]],
 [[1032,189],[1042,189],[1056,192],[1069,196]]
]
const chin=[
 [[704,191],[711,189],[717,185],[725,178]],
 [[925,166],[920,166],[908,157],[900,139]],
 [[1062,212],[1054,209],[1044,202],[1032,189]]
]
function slice(g,points){
 g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath()
}
export function jaw(g,i,draw,opened){
 if(!opened||opened<.001)return draw(g)
 const pivot=joints[i],angle=gape[i]*opened
 const base=chin[i].map(q=>spin(q,pivot,angle))
 const cheek=top[i],mouth=[...cheek,...base]
 const [x,y]=pivot
 path(g,mouth,linear(g,x,y,0,29,'#040820','#012716','#0ab425'))
 const tongue=inter(base[1],pivot,.57)
 path(g,[base[0],base[1],base[2],pivot,tongue],'#4bef2c7a')
 stroke(g,[base[1],tongue,pivot],'#39d02b',1.8)
 // The original lower teeth stay on the mandible throughout the movement.
 g.save();g.translate(x,y);g.rotate(angle);g.translate(-x,-y)
 g.beginPath();slice(g,cuts[i]);g.clip();draw(g);g.restore()
 g.save();g.beginPath();g.rect(0,0,1672,941);slice(g,cuts[i]);g.clip('evenodd');draw(g);g.restore()
 if(i===0&&opened>.19){
  g.save();g.globalAlpha*=Math.min(1,(opened-.19)*2)
  for(const [a,b,h] of [[703,187,6],[708,185,3],[713,182,3.8]]){
   path(g,[[a-1,b],[a+2,b-1],[a+1.6,b+h]],'#fdffa0')
  }
  g.restore()
 }
}
export function articulated(layers){
 const dragon={...layers.dragon}
 let heads
 for(const [i,name] of ['neckL','neckC','neckR'].entries()){
  dragon[name]=g=>jaw(g,i,layers.dragon[name],heads[i].open)
 }
 const player=cast({...layers,dragon})
 return {...player,dragon(g,h,t){
  heads=h.heads
  player.dragon(g,h,t)
 }}
}
