import {make} from '../a41/scene.mjs'
import {response} from '../a44/scene.mjs'
import {gesture,tracks} from './motion.mjs'
import {ornaments,volley} from './chain.mjs'

export function stage(art,take){
 const {a,plan,clock}=take
 const routes=tracks(a,plan,clock)
 const bits=take.runtime?.pieces('chain',plan.late,ornaments)??ornaments(make,plan.late)
 return response(art,take,gesture,routes,(g,k,time,d,guards)=>{
  volley(g,bits,k,routes,d,plan.late,guards)
 })
}
