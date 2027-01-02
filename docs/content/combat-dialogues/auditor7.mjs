import {audit} from './audit7.mjs'
import {line7} from './firewall7.mjs'
const kind={'Záznam o pochybení':'inspection','Nedostatok dôkazov':'missing','Záverečná správa':'report','9a':'9a','9b':'9b'}
export function available7(frame){
 const s=frame?.battle
 return s?.outcome==='active'&&!s.hexUsed&&!s.tactics?.variant&&frame.announcement?.bonus>0&&
  s.heroes.team.some(h=>h.id==='hex'&&h.hp>0)&&!!frame.legal?.moves.some(m=>m.length===2&&m[0]==='end'&&m[1]==='hex')
}
export function auditor7(r){
 const {before,after,move}=r,s=after.battle
 const a=before?.announcement,b=after.announcement,z=after.last?.result,x=z?.strike
 const out={cue:null,attack:null,turn:(before??after).battle.heroes.turn,phase:b?.phase??a?.phase,
  outcome:s.outcome,objection:s.hexUsed?'spent':available7(after)?'offered':'unused'}
 if(!before)return {...out,cue:r.reset?'retry':'start'}
 if(!move||!a)return null
 if(b&&a.target.join()!==b.target.join()&&before.battle.heroes.turn===s.heroes.turn)out.changed=true
 const end=move[0]==='end',waive=end&&move[1]==='hex'
 if(waive&&(!available7(before)||!s.hexUsed))return null
 if(!waive&&!!s.hexUsed!==!!before.battle.hexUsed)return null
 if(!end&&b){
  if(b.repeats>a.repeats)out.repeated=true
  if(b.findings>a.findings)out.added=b.findings-a.findings
  if(b.distinct>=3&&a.distinct<3&&b.name==='Nedostatok dôkazov')out.third=true
 }
 if(end&&available7(before))out.objection=waive?'accepted':'declined'
 if(x){
  if(!Object.hasOwn(kind,x.name)||x.name!==a.name||waive&&x.bonus!==0)return null
  out.attack=kind[x.name]
  out.impact=z.loss.some(n=>n>0)
  out.stripped=z.stripped?.reduce((a,b)=>a+b,0)??0
  out.findings=x.findings
  if(waive)out.waived=a.bonus
 }else if(z?.tick>0){
  out.cancelled=true
  if(waive)out.objection='cancelled'
 }
 if(s.outcome!=='active')return {...out,cue:s.outcome==='win'?'win':null}
 if(b?.phase>a.phase)out.transition=true
 if(waive&&x)out.cue='accepted'
 else if(out.transition)out.cue='phase'
 else if(out.repeated)out.cue=out.added?'finding':'repeat'
 else if(out.third)out.cue='evidence'
 else if(x){
  if(x.name==='9a'&&x.findings<before.battle.opening.findings)out.cue='cleared'
  else if(out.attack==='missing')out.cue=x.needed===0?'evidence':out.stripped?'stripped':'missing'
  else out.cue=out.attack
 }
 return out
}
export const auditText=(e,n)=>e?.cue?line7(audit,e.cue,n):null
