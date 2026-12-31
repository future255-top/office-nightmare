import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {queryBattle,stepQueryFight as step} from './b7-query.mjs'
import {samples} from './b7-query-cards-check.mjs'
import {compareQuery} from './b7-query-options.mjs'

const end=['end']
const code=move=>JSON.stringify(move)
// Probe the action validator directly, independently of the move generator.
function accepted(s){
 const candidates=[['!0'],['!1'],['!2']]
 for(const key of s.heroes.hand){
  candidates.push([key],[key,0],[key,1],[key,2])
  if(key==='Oracle-3')for(const other of s.heroes.hand)candidates.push([key,other])
 }
 return candidates.filter(move=>{
  try{step(s,move);return true}
  catch(e){
   if(!/Neplatn|nie je dostupná|Vyber|vyžaduje|nemožno/.test(e.message))throw e
   return false
  }
 }).map(code).sort()
}

export function checkOptions(){
 const stats={starts:0,turns:0,choices:0,probes:0,saves:0,redraws:0}
 const keys=new Set()
 samples(entry=>{
  let s=queryBattle(entry)
  stats.starts++
  for(let turn=1;turn<=3;turn++){
   const before=structuredClone(s)
   const {choices,baseline}=compareQuery(s),next=step(s,end).state
   assert.deepEqual(s,before)
   assert.equal(baseline.boss,next.heroes.boss)
   const ids=choices.map(c=>code(c.forecast.move))
   assert.equal(ids.length,new Set(ids).size)
   if(stats.starts%10===0||stats.starts>5904){
    assert.deepEqual(ids.sort(),accepted(s))
    stats.probes++
   }
   for(const c of choices){
    const {move}=c.forecast
    const action=step(s,move).state
    const after=action.outcome==='active'?step(action,end).state:action
    assert.deepEqual(c.hpDelta,after.heroes.team.map((t,i)=>t.hp-next.heroes.team[i].hp))
    assert.equal(c.bossDamageDelta,next.heroes.boss-after.heroes.boss)
    const active=next.outcome==='active'&&after.outcome==='active'
    assert.equal(c.handDelta,active?after.heroes.hand.length-next.heroes.hand.length:null)
    assert.equal(c.energyDelta,active?after.heroes.energy-next.heroes.energy:null)
    assert.ok(c.cost<=s.heroes.energy)
    if(c.handDelta>0)stats.saves++
    if(move[0]==='Oracle-3')stats.redraws++
    keys.add(move[0])
    stats.choices++
   }
   stats.turns++
   s=next
  }
 })
 assert.deepEqual([stats.starts,stats.turns,stats.probes],[5912,17736,1794])
 assert.ok(stats.redraws&&stats.saves)
 return {...stats,keys:keys.size}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkOptions()))
