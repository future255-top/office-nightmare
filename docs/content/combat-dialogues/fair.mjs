import {risks} from './risk.mjs'
const lost=t=>t.out?.some((v,i)=>!v&&t.hp[i])
export function fair(row){
 const alerts={}
 const note=(kind,t,i)=>{alerts[kind]??={turn:t.turn,phase:t.phase,action:t.id,index:i,
  from:t.announcement,to:t.finalTarget,hp:t.hp,force:t.f,loss:t.loss}}
 let streak=[],tracked=0,changed=0
 const risk=risks(row)
 for(const [i,t] of row.actions.entries()){
  if(t.mismatch!==undefined)tracked++
  if(t.mismatch||t.aimMismatch)note('mismatch',t,i)
  if(t.noMove&&lost(t))note('noResponse',t,i)
  if(i===0&&lost(t))note('firstKO',t,i)
  if(t.noMove&&t.loss>0)note('forced',t,i)
  if(t.noGuard&&t.loss>0)note('limited',t,i)
  const target=t.targets?.length===1?t.targets[0]:-1
  if(target>=0&&t.hp.filter(Boolean).length>1&&t.hp[target]*3<=t.max[target]){
   if(streak.at(-1)===target)note('weak',t,i)
   streak.push(target)
  }else streak=[]
  if(t.afterBlock&&t.redirected&&t.loss>0)note('afterBlock',t,i)
  if(t.afterBlock&&t.redirected&&lost(t))note('afterBlockKO',t,i)
  if(t.announcement&&t.f&&t.targets.some(k=>!t.announcement.includes(k))){
   changed++
   note('newTarget',t,i)
   if(t.id!=='3a'&&!t.covered&&t.finalTarget.length===t.announcement.length)note('review',t,i)
  }
  if(i>=8&&risk.loop&&!alerts.loop){
   const start=row.actions[i-8],span=row.actions.slice(i-8,i)
   if(t.phase===start.phase&&start.boss-t.boss<=5&&start.hp.filter(Boolean).length===t.hp.filter(Boolean).length&&
    span.filter(v=>v.blocked>0||v.out?.some((hp,j)=>hp>v.hp[j])).length>=4)note('loop',t,i)
  }
 }
 return {tracked,changed,alerts}
}
