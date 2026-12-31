import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {sasBattle,stepSasFight as step} from './b7-sas.mjs'
import {sasMoves,compareSas,sasTurn,confirmSasMove} from './b7-sas-turn.mjs'
import {sasLog,finish} from './b7-sas-log.mjs'
import {checkSas} from './b7-sas-entry-check.mjs'
import {choose} from './b7-sas-cards-check.mjs'
import {replaySasAttempts} from './b7-sas-retry.mjs'
import {isDeepStrictEqual as same} from 'node:util'

const end=['end']
export function checkSasTurns(){
 const stats={starts:0,turns:0,choices:0,targeted:0,removed:0,marked:0,ultimates:0,confirmed:0}
 let index=0
 checkSas(entry=>{
  if(index++%12)return
  stats.starts++
  let s=sasBattle(entry)
  while(s.outcome==='active'&&s.heroes.turn<=5){
   const before=structuredClone(s),{choices,baseline}=compareSas(s)
   const plain=step(s,end).state
   assert.deepEqual(s,before)
   assert.equal(baseline.boss,plain.heroes.boss)
   if(s.opening.overflow!==null)stats.marked++
   for(const c of choices){
    const f=c.forecast,a=step(s,f.move)
    const b=a.state.outcome==='active'?step(a.state,end):a
    const h=b.state.heroes
    assert.deepEqual(f.hits,a.hits)
    assert.equal(c.cost,a.price)
    assert.equal(f.energyAfterAction,a.state.heroes.energy)
    assert.equal(f.boss,h.boss)
    assert.deepEqual(f.warning,b.result?.warning??null)
    assert.deepEqual(f.strike,b.result?.strike??null)
    assert.deepEqual(c.hpDelta,h.team.map((t,i)=>t.hp-plain.heroes.team[i].hp))
    if(f.move[0][0]==='!')stats.ultimates++
    if(['batch1','batch2'].includes(f.move[1])){
     stats.targeted++
     if(a.state.opening&&!a.state.opening.minions[f.move[1]==='batch1'?0:1])stats.removed++
    }
    stats.choices++
   }
   const m=choose(s,true)
   assert.ok(m[0]==='end'||sasMoves(s).some(x=>same(x,m)))
   stats.turns++
   s=step(s,m).state
  }
 })
 for(const outcome of ['win','loss','draw']){
  const log=finish(sasLog(),outcome)
  let live=sasLog(log.entry)
  for(const move of log.events[0].moves){
   const {cursor,choices}=sasTurn(live)
   assert.ok(move[0]==='end'||choices.some(c=>same(c.forecast.move,move)))
   live=confirmSasMove(live,cursor,move)
   stats.confirmed++
  }
  assert.deepEqual(replaySasAttempts(live),replaySasAttempts(log))
 }
 assert.ok(stats.ultimates&&stats.removed&&stats.marked)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkSasTurns()))
