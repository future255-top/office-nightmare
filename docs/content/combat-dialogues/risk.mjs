import {sum} from './cohort.mjs'
const living=t=>t.hp.filter(x=>x>0).length
const dead=t=>t.out&&t.out.some((x,i)=>!x&&t.hp[i]>0)
export function risks(r,previous){
 const a=r.actions
 let streak=0,max=0,last,shield=0,pressure=0,loop=0,forced=0,blind=0,early=0,discrepancy=0,tracked=0
 for(const [i,t] of a.entries()){
  const p=a[i-1]
  if(t.mismatch)discrepancy++
  if(t.mismatch!==undefined)tracked++
  const focus=t.targets?.length===1&&living(t)>1?t.targets[0]:null
  streak=focus==null?0:focus===last?streak+1:1
  last=focus;max=Math.max(max,streak)
  if(t.redirected&&p?.full)shield++
  if(t.loss>0&&t.noMove)forced++
  if(t.loss>0&&t.noGuard)blind++
  if(i<2&&dead(t))early++
  if(p&&p.loss>0&&t.loss>0&&p.loss+t.loss>=.4*sum(p.max,x=>x))pressure++
  if(i>=8){
   const start=a[i-8],span=a.slice(i-8,i)
   if(t.phase===start.phase&&start.boss-t.boss<=5&&living(start)===living(t)&&
     span.filter(v=>v.blocked>0||v.out?.some((hp,j)=>hp>v.hp[j])).length>=4)loop++
  }
 }
 const signature=x=>x.actions.findLast(t=>t.f)?.id
 return {focus:max>=3,early:early>0,afterGuard:shield>0,burst:pressure>0,noMove:forced>0,noGuard:blind>0,
  loop:loop>0,repeat:!!previous&&r.outcome==='loss'&&previous.outcome==='loss'&&
    signature(previous)===signature(r)&&Math.abs(previous.turns-r.turns)<=1,
  mismatch:discrepancy,tracked,maxStreak:max,windows:loop}
}
