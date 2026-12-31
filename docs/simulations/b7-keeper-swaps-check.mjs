// Paired B7.1d comparison. Keep the rescue, party, HP, shuffle and Keeper
// policy fixed. Compare each replacement to upgrading that same slot.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {afterHydra,fight,upgrades} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
import {loadModels} from './b4-turns.mjs'
import {fightRecord,checkKeeper} from './b7-keeper-fight-check.mjs'

export function compareSwaps(model,first,count,strategy){
 assert(Number.isSafeInteger(first)&&first>0&&Number.isSafeInteger(count)&&count>0&&first+count-1<=0xffffffff)
 assert(['greedy','firstTwo'].includes(strategy))
 const rescue=strategy==='firstTwo'?'Oracle':'Elixir'
 const stats={first,count,strategy,hydraWins:0,fights:0,turns:0,actions:0,win:0,loss:0,draw:0,bySlot:{},byDown:{}}
 for(let seed=first;seed<first+count;seed++){
  const {hydra,reward}=afterHydra(seed,rescue,strategy)
  if(!reward)continue
  stats.hydraWins++
  // rewardEntries also checks all 17 starting positions against one another.
  const {runs}=rewardEntries(reward,0)
  const won=new Set(upgrades.filter(k=>fight(runs['+'+k]).result==='win'))
  const swaps=Object.keys(runs).filter(k=>k[0]==='*')
  assert.equal(swaps.length,8)
  const down=hydra.s.life.filter(hp=>!hp).length
  const group=stats.byDown[down]??={deals:0,wins:0,onlySwap:0,onlyUpgrade:0,neither:0}
  group.deals++
  const before=stats.win
  for(const prize of swaps){
   const run=runs[prize],{moves,result}=fight(run)
   const record=fightRecord(run,hydra.moves,moves)
   const final=checkKeeper(run,record,model)
   assert.equal(final.outcome,result)
   stats.fights++
   stats.turns+=final.heroes.turn
   stats.actions+=moves.length
   stats[result]++
   const {key,replace}=record.entry.reward
   const pair=stats.bySlot[replace]??={key,upgraded:0,swapped:0,gained:0,lost:0}
   const ok=result==='win'
   if(ok)pair.swapped++
   if(won.has(replace))pair.upgraded++
   if(ok&&!won.has(replace))pair.gained++
   if(!ok&&won.has(replace))pair.lost++
  }
  group.wins+=stats.win-before
  if(!won.size&&stats.win>before)group.onlySwap++
  if(won.size&&stats.win===before)group.onlyUpgrade++
  if(!won.size&&stats.win===before)group.neither++
 }
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [,model]=await loadModels()
 console.log(JSON.stringify([
  compareSwaps(model,1,500,'greedy'),
  compareSwaps(model,1001,1000,'firstTwo')
 ],null,2))
}
