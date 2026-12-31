// The v21 campaign is an oracle here. It never supplies the B7 simulator
// with an opening hand, intermediate state, expected target or outcome.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {dealt} from '../../v2/live/combat.mjs'
import {checkTrio} from './b7-trio-check.mjs'
import {fight} from './b4-controls.mjs'
import {loadModels} from './b4-turns.mjs'
import {rules,hydraIntent,replayHydra} from './b7-hydra.mjs'

export function checkHydra(record,model,simulation=replayHydra(record,model)){
 const rescue=rescuable.find(name=>name.toLowerCase()===record.rescue)
 const label='Hydra '+record.seed+' · '+record.rescue
 assert.equal(simulation.rescue,record.rescue,label)
 return checkTrio(dealt(record.seed,rescue),record.moves,simulation,hydraIntent,model,label)
}

export function checkDeals(model,first,count,strategy){
 assert(Number.isSafeInteger(first)&&first>0&&Number.isSafeInteger(count)&&count>0&&first+count-1<=0xffffffff)
 const stats={first,count,strategy,turns:0,decisions:0,ends:0,win:0,loss:0,draw:0,intact:0}
 for(let seed=first;seed<first+count;seed++){
  const name=rescuable[(seed-first)%rescuable.length]
  const {moves}=fight(dealt(seed,name),strategy)
  const record=JSON.parse(JSON.stringify({rules,seed,rescue:name.toLowerCase(),moves}))
  const state=checkHydra(record,model)
  stats[state.outcome]++
  stats.turns+=state.heroes.turn
  stats.decisions+=moves.length
  stats.ends+=moves.filter(([key])=>key==='end').length
  if(state.outcome==='win'&&state.heroes.team.every(h=>h.hp))stats.intact++
 }
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [model]=await loadModels()
 console.log(JSON.stringify([
  checkDeals(model,1,500,'greedy'),
  checkDeals(model,1001,1000,'firstTwo'),
  checkDeals(model,2001,100,'plan')
 ],null,2))
}
