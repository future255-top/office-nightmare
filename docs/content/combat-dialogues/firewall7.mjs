import {gate} from './gate7.mjs'
const ids=new Set(['one','area','8a','8b','8c'])
// Protocol and attack are independent. Treat a plan as a plan until an actual strike.
export function firewall7(r){
 const {before,after,move}=r
 const s=after.battle,z=after.last?.result,x=z?.strike
 const a=before?.announcement,b=after.announcement
 const out={cue:null,attack:null,protocol:b?.protocol,phase:b?.phase??a?.phase,
  outcome:s.outcome,turn:(before??after).battle.heroes.turn}
 if(!before)return {...out,cue:r.reset?'retry':'start'}
 if(!move||!a)return null
 if(b&&a.target.join()!==b.target.join()&&before.battle.heroes.turn===s.heroes.turn)out.changed=true
 if(x){
  const key=x.name==='Firewall'?(x.spread?'area':'one'):x.name
  if(!ids.has(key)||x.name!==a.name||x.protocol!==a.protocol)return null
  out.attack=key
  out.impact=z.loss.some(n=>n>0)
  out.block=!out.impact&&z.blocked.some(n=>n>0)
  if(x.protocol==='repair'&&typeof z.interrupted==='boolean'){
   out.repair=z.interrupted?'interrupted':z.healed>0?'fixed':null
   out.healed=z.healed
   out.tick=z.tick
  }
 }
 if(!x&&z?.tick>0)out.cancelled=true
 if(s.outcome!=='active')return {...out,cue:s.outcome==='win'?'win':null}
 if(b?.phase>a.phase)out.transition=true
 if(x)out.cue=out.repair??(out.transition?'phase':out.block?'block':out.attack)
 if(x&&b?.protocol!==a.protocol)out.next=b?.protocol
 return out
}
export function line7(pool,id,n){
 const list=Object.hasOwn(pool,id)?pool[id]:null
 if(!list||!Number.isSafeInteger(n)||n<0)return null
 return list[n%list.length]??null
}
export const gateText=(e,n)=>e?.cue?line7(gate,e.cue,n):null
