// Fixed v21 comparisons, no player saves. Compare each legal party and prize
// before counting a deal. A deal with two fallen heroes has two substitutes.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {teams} from '../../v2/campaign/path.mjs'
import {afterHydra,fight} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
import {loadModels} from './b4-turns.mjs'
import {replayKeeper} from './b7-keeper.mjs'
import {checkKeeper,fightRecord} from './b7-keeper-fight-check.mjs'

// Count only HP actually restored. Isolate a local survival threshold:
// same announced blow, same shields, subtract only this turn's direct heals.
// This is not a forecast of the remaining fight under a different policy.
export function healingImpact(sim){
 let direct=0,passive=0,saves=0,previous=sim.initial
 for(const {state,result} of sim.steps){
  for(const [i,h] of state.heroes.team.entries()){
   if(!result)direct+=h.hp-previous.heroes.team[i].hp
   else{
    const remaining=result.after.life[i]
    passive+=h.hp-remaining
    if(remaining>0&&result.loss[i]>=previous.opening.life[i])saves++
   }
  }
  previous=state
 }
 return {direct,passive,saves}
}

const counters=()=>({fights:0,turns:0,actions:0,win:0,loss:0,draw:0,intact:0,
 originalWins:0,gained:0,lost:0,direct:0,passive:0,saves:0,withSave:0,wonWithSave:0})
function count(row,sim,originalWin){
 const {final,steps}=sim
 const {direct,passive,saves}=healingImpact(sim)
 const win=final.outcome==='win'
 row.fights++
 row.turns+=final.heroes.turn
 row.actions+=steps.length
 row[final.outcome]++
 if(win&&final.heroes.team.every(h=>h.hp))row.intact++
 if(originalWin)row.originalWins++
 if(win&&!originalWin)row.gained++
 if(originalWin&&!win)row.lost++
 row.direct+=direct
 row.passive+=passive
 row.saves+=saves
 if(saves)row.withSave++
 if(win&&saves)row.wonWithSave++
}

export function compareElixir(model,first,countSeeds,strategy){
 assert(Number.isSafeInteger(first)&&first>0&&Number.isSafeInteger(countSeeds)&&countSeeds>0&&first+countSeeds-1<=0xffffffff)
 assert(['greedy','firstTwo'].includes(strategy))
 const stats={first,countSeeds,strategy,hydraWins:0,byDown:{}}
 for(let seed=first;seed<first+countSeeds;seed++){
  const {hydra,reward}=afterHydra(seed,'Elixir',strategy)
  if(!reward)continue
  stats.hydraWins++
  const down=hydra.s.life.filter(hp=>!hp).length
  const group=stats.byDown[down]??={deals:0,both:0,onlyOriginal:0,onlyElixir:0,neither:0,bySlot:{}}
  group.deals++
  // A casualty makes substitution mandatory if Elixir was rescued. Use
  // the Oracle route as in B7.1d for a legal original party in that case.
  const baseline=down?afterHydra(seed,'Oracle',strategy):{hydra,reward}
  assert.deepEqual(baseline.hydra,hydra)
  const original=rewardEntries(baseline.reward,0).runs
  const won=new Set(Object.keys(original).filter(key=>fight(original[key]).result==='win'))
  const allowed=teams(reward).filter(t=>t!==0)
  assert.equal(allowed.length,down||3)
  let any=false
  for(const t of allowed){
   const {runs}=rewardEntries(reward,t)
   assert.equal(Object.keys(runs).length,t===1?12:11)
   const row=group.bySlot[t-1]??=counters()
   for(const [prize,run] of Object.entries(runs)){
    assert.ok(Object.hasOwn(original,prize))
    const {moves,result}=fight(run)
    const record=fightRecord(run,hydra.moves,moves)
    const sim=replayKeeper(record,model)
    assert.equal(record.entry.team.indexOf('elixir'),t-1)
    assert.equal(checkKeeper(run,record,model,sim).outcome,result)
    count(row,sim,won.has(prize))
    if(result==='win')any=true
   }
  }
  // Deal-level coverage uses all legal rewards for each lineup, not just
  // the matched pairs. Never count the same two-return deal twice.
  if(won.size)group[any?'both':'onlyOriginal']++
  else group[any?'onlyElixir':'neither']++
 }
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [,model]=await loadModels()
 const batches={normal:[1,500,'greedy'],stress:[1001,1000,'firstTwo']}
 const names=process.argv.slice(2)
 assert(names.every(name=>Object.hasOwn(batches,name)))
 console.log(JSON.stringify((names.length?names:Object.keys(batches)).map(name=>compareElixir(model,...batches[name])),null,2))
}
