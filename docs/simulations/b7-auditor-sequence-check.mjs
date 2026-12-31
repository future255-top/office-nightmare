import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {checkAuditor} from './b7-auditor-entry-check.mjs'
import {choose} from './b7-auditor-cards-check.mjs'
import {auditorBattle,stepAuditorFight} from './b7-auditor.mjs'
import {previewAuditorSequence as preview,compareAuditorFightOrders as compare} from './b7-auditor-orders.mjs'

const end=['end']
export function checkSequences(){
 let i=0
 const stats={fights:0,turns:0,branches:0,late:0,changedForce:0,changedLife:0,changedSurvival:0,
  blocked:0,stripped:0,win:0,loss:0,draw:0}
 const routes=new Set()
 checkAuditor(entry=>{
  if(i++%47)return
  routes.add(entry.route[0])
  let s=auditorBattle(entry)
  stats.fights++
  while(s.outcome==='active'){
   assert.ok(s.heroes.turn<256)
   const start=s,seq=[]
   while(seq.length<3&&s.outcome==='active'){
    const m=choose(s,false)
    if(m[0]==='end'||(!m[0].startsWith('!')&&!start.heroes.hand.includes(m[0])))break
    s=stepAuditorFight(s,m).state
    seq.push(m)
   }
   const planned=preview(start,seq)
   const results=seq.length<2?[planned]:compare(start,seq).legal
   assert.deepEqual(planned,results[0])
   stats.turns++
   if(start.opening.before<=84)stats.late++
   for(const p of results){
    const paid=p.moves.reduce((a,m)=>stepAuditorFight(a,m).state,start)
    const {state:after,result:r}=paid.outcome==='active'?stepAuditorFight(paid,end):{state:paid}
    assert.deepEqual([p.boss,p.outcome,p.hp,p.energy],[after.heroes.boss,after.outcome,
     after.heroes.team.map(t=>t.hp),paid.heroes.energy])
    assert.deepEqual([p.nextEnergy,p.nextFindings,p.nextRecent],
     [after.opening?after.heroes.energy:null,after.opening?.findings??null,after.opening?.recent??null])
    assert.deepEqual([p.force,p.blocked,p.stripped,p.counter.reflected],
     [r?.strike?.force??null,r?.blocked??[0,0,0],r?.stripped??[0,0,0],r?.reflected??0])
    stats.branches++
   }
   if(results.some(p=>p.force!==planned.force))stats.changedForce++
   if(results.some(p=>p.hp.some((n,k)=>n!==planned.hp[k])))stats.changedLife++
   if(results.some(p=>p.hp.filter(Boolean).length!==planned.hp.filter(Boolean).length))stats.changedSurvival++
   stats.blocked+=planned.blocked.reduce((n,k)=>n+k,0)
   stats.stripped+=planned.stripped.reduce((n,k)=>n+k,0)
   if(s.outcome==='active')s=stepAuditorFight(s,end).state
  }
  stats[s.outcome]++
 })
 assert.equal(routes.size,7)
 assert.ok(stats.stripped&&stats.blocked&&stats.late&&stats.changedLife)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkSequences()))
