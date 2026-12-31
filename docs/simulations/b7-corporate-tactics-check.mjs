import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {corporateBattle,stepCorporateCycle as step} from './b7-corporate.mjs'
import {checkCorporate} from './b7-corporate-entry-check.mjs'
import {choose} from './b7-corporate-cards-check.mjs'
import {compareRisk,protocolOptions} from './b7-corporate-tactics.mjs'

const end=['end']
export function checkTactics(){
 const stats={starts:0,choices:0,area:0,protocols:0,checked:0,single:0,pairOnly:0,neither:0}
 let i=0
 checkCorporate(entry=>{
  if(i++%19)return
  let s=corporateBattle(entry)
  stats.starts++
  for(let n=0;n<40&&s.outcome==='active'&&s.heroes.turn<3;n++){
   const risk=compareRisk(s)
   if(risk){
    for(const c of risk.choices){
     const paid=step(s,c.moves[0]).state
     const {state:after,result}=step(paid,end)
     assert.equal(c.energy,paid.heroes.energy)
     assert.equal(c.spread,c.energy===0)
     assert.deepEqual(c.loss,result.loss)
     assert.deepEqual(c.hp,after.heroes.team.map(t=>t.hp))
     assert.equal(c.nextKpi,after.opening?.kpi??null)
     if(c.changesToArea)stats.area++
     stats.choices++
    }
   }
   s=step(s,choose(s)).state
  }
  if(s.outcome!=='active')return
  assert.equal(s.heroes.turn,3)
  const before=structuredClone(s)
  const {interruptions,checked}=protocolOptions(s)
  assert.deepEqual(s,before)
  stats.protocols++
  stats.checked+=checked
  const shortest=interruptions.some(p=>p.moves.length===1)?'single':interruptions.length?'pairOnly':'neither'
  stats[shortest]++
  for(const p of interruptions){
   const ready=p.moves.reduce((a,m)=>step(a,m).state,s)
   const {state:after,result:r}=step(ready,end)
   assert.ok(s.opening.before-after.heroes.boss>=18)
   assert.deepEqual([p.boss,p.tick,p.nextKpi,p.ward],[after.heroes.boss,r.tick,0,after.heroes.ward])
   assert.equal(r.interrupted,true)
  }
 })
 assert.ok(stats.area&&stats.single&&stats.pairOnly&&stats.neither)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkTactics()))
