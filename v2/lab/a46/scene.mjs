import {make} from '../a41/scene.mjs'
import {response} from '../a44/scene.mjs'
import {gesture,tracks} from './motion.mjs'
import {instruments,volley,imprint} from './seal.mjs'

export function stage(art,take){
 const {a,plan,clock}=take
 const routes=tracks(a,plan,clock)
 const main=routes.find(v=>v.r.marked)
 const bits=take.runtime?.pieces('seal',plan.late,instruments)??instruments(make,plan.late)
 return response(art,take,gesture,routes,(g,k,time,d,guards)=>{
  volley(g,bits,routes,time,d,plan.late,guards)
 },(g,d)=>imprint(g,main,d))
}
