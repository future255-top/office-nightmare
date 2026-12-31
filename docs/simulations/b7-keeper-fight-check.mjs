// Inputs are decisions only. The campaign supplies a separate trace for
// comparison, never a hand, HP vector or attack target for the simulator.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {commitReward,next} from '../../v2/campaign/path.mjs'
import {context,names} from '../../v2/live/combat.mjs'
import {afterHydra,fight,upgrades} from './b4-controls.mjs'
import {loadModels} from './b4-turns.mjs'
import {rules as hydraRules} from './b7-hydra.mjs'
import {rules as entryRules} from './b7-keeper-entry.mjs'
import {checkTrio} from './b7-trio-check.mjs'
import {keeperIntent,replayKeeper,rules} from './b7-keeper.mjs'

export function fightRecord(run,hydraMoves,moves){
 const hydra={rules:hydraRules,seed:run.seed,rescue:run.rescue.toLowerCase(),moves:hydraMoves}
 const {a}=context(run)
 const team=a.slots.map(i=>names[i].toLowerCase())
 assert.match(run.prize,/^[+*].$/)
 const slot=run.prize[1]
 const swap=run.prize[0]==='*'
 const reward=swap?{kind:'NEW',replace:slot,key:a.active(slot)}:{kind:'II',key:slot}
 // v21 plays the original slot. B7 replays only the active key in hand.
 if(swap)moves=moves.map(([k,...args])=>[k===slot?reward.key:k,...args])
 return {rules,entry:{rules:entryRules,hydra,team,reward},moves}
}

export function checkKeeper(run,record,model,simulation=replayKeeper(record,model)){
 const label=['Keeper',run.seed,run.rescue,run.prize,run.team].join(' · ')
 const {a}=context(run)
 assert.deepEqual(simulation.initial.heroes.team.map(h=>h.id),a.slots.map(i=>names[i].toLowerCase()),label)
 const {swap,upgrade}=simulation.initial
 let moves=record.moves
 if(swap){
  assert.equal(upgrade,null,label)
  assert.equal('*'+swap.replace,run.prize,label)
  assert.equal(swap.key,a.active(swap.replace),label)
  moves=moves.map(([k,...args])=>[k===swap.key?swap.replace:k,...args])
 }else assert.equal('+'+upgrade,run.prize,label)
 assert.deepEqual(simulation.initial.heroes.team.map(h=>h.max),run.max,label)
 return checkTrio(run,moves,simulation,keeperIntent,model,label)
}

export function compareKeeper(model,first,count,strategy){
 assert(Number.isSafeInteger(first)&&first>0&&Number.isSafeInteger(count)&&count>0&&first+count-1<=0xffffffff)
 assert(['greedy','firstTwo'].includes(strategy))
 // On the stress route Oracle stays in reserve. The original trio is
 // therefore legal even with one or two injuries. The Keeper policy is fixed.
 const rescue=strategy==='firstTwo'?'Oracle':'Elixir'
 const stats={first,count,strategy,hydraWins:0,fights:0,turns:0,actions:0,win:0,loss:0,draw:0,byDown:{}}
 for(let seed=first;seed<first+count;seed++){
  const {hydra,reward}=afterHydra(seed,rescue,strategy)
  if(!reward)continue
  stats.hydraWins++
  const down=hydra.s.life.filter(hp=>!hp).length
  const group=stats.byDown[down]??={deals:0,wins:0,dealsWithoutWin:0}
  group.deals++
  const before=stats.win
  for(const key of upgrades){
   const game=next(commitReward(reward,0,{kind:'II',key}))
   assert.equal(game.phase,'keeper')
   const run=game.run,{moves,result}=fight(run)
   const record=fightRecord(run,hydra.moves,moves)
   const final=checkKeeper(run,record,model)
   assert.equal(final.outcome,result)
   stats.fights++
   stats.turns+=final.heroes.turn
   stats.actions+=moves.length
   stats[result]++
  }
  // No win across these nine replays does not imply an unwinnable deal.
  group.wins+=stats.win-before
  if(stats.win===before)group.dealsWithoutWin++
 }
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [,model]=await loadModels()
 console.log(JSON.stringify([
  compareKeeper(model,1,500,'greedy'),
  compareKeeper(model,1001,1000,'firstTwo')
 ],null,2))
}
