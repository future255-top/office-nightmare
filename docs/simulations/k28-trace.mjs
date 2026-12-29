// Observe only accepted moves, never hypothetical branches in policy().
import {fight} from './k16-run.mjs'
import {over} from './k15-rules.mjs'
export function observe(a,b,seed,kind,hp,{turn=()=>{},action=()=>{},finish=()=>{}}){
 let live,initial,moves=[]
 function begin(...args){
  live=a.begin(...args)
  initial=structuredClone(live)
  turn(live)
  return live
 }
 function cast(s,key,aim){
  if(s!==live)return a.cast(s,key,aim)
  const before=structuredClone(s)
  a.cast(s,key,aim)
  moves.push([key,aim])
  action(before,s,key,aim)
  if(over(s))finish(initial,moves,s)
 }
 function end(s){
  const before=structuredClone(s)
  const report=a.end(s)
  finish(initial,moves,s,before,report)
  if(!over(s)){
   initial=structuredClone(s)
   moves=[]
   turn(s)
  }
  return report
 }
 return fight({...a,begin,cast,end},b,seed,kind,hp)
}
