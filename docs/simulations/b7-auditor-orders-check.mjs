import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {auditorBattle,stepAuditorCycle} from './b7-auditor.mjs'
import {checkAuditor} from './b7-auditor-entry-check.mjs'
import {choose} from './b7-auditor-cards-check.mjs'
import {compareAuditorOrders} from './b7-auditor-orders.mjs'

const end=['end']
export function checkOrders(){
 let index=0
 const stats={starts:0,turns:0,legal:0,unavailable:0,differentForce:0,differentLife:0,differentSurvival:0}
 checkAuditor(entry=>{
  if(index++%23)return
  let s=auditorBattle(entry)
  stats.starts++
  for(let turn=1;turn<=3&&s.outcome==='active';turn++){
   const before=s,seq=[]
   while(seq.length<3&&s.outcome==='active'){
    const m=choose(s,false)
    if(m[0]==='end'||(!m[0].startsWith('!')&&!before.heroes.hand.includes(m[0])))break
    seq.push(m)
    s=stepAuditorCycle(s,m).state
   }
   if(seq.length>=2){
    stats.turns++
    const {legal,unavailable}=compareAuditorOrders(before,seq)
    assert.deepEqual(legal[0].moves,seq)
    assert.equal(legal.length+unavailable,seq.length===2?2:6)
    stats.legal+=legal.length
    stats.unavailable+=unavailable
    for(const trial of legal){
     const ready=trial.moves.reduce((a,m)=>stepAuditorCycle(a,m).state,before)
     const after=ready.outcome==='active'?stepAuditorCycle(ready,end).state:ready
     assert.deepEqual([trial.outcome,trial.boss,trial.hp,trial.energy],
      [after.outcome,after.heroes.boss,after.heroes.team.map(h=>h.hp),ready.heroes.energy])
    }
    const different=fn=>new Set(legal.map(fn)).size>1
    if(different(t=>t.force))stats.differentForce++
    if(different(t=>t.hp.join(',')))stats.differentLife++
    if(different(t=>t.hp.filter(Boolean).length))stats.differentSurvival++
   }
   if(s.outcome==='active')s=stepAuditorCycle(s,end).state
  }
 })
 assert.equal(stats.starts,Math.ceil(8472/23))
 assert.ok(stats.legal>=stats.turns&&stats.turns>0)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkOrders()))
