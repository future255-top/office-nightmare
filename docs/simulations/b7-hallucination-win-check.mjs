// Recompute recovery from the pre-reward HP in the independently checked
// fight batch. Include every winning trace, even when two policies agree.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b1-heroes.mjs'
import {kitchenStop} from './b7-model-kitchen.mjs'
import {rules,settleHallucination} from './b7-hallucination-retry.mjs'
import {checkHallucinationFight} from './b7-hallucination-fight-check.mjs'

export function checkHallucinationWins(visit){
 const stats={wins:0,II:0,NEW:0,empty:0,fallen:[0,0,0],routes:{},recovered:0}
 const batch=checkHallucinationFight(({start,entry,moves,final})=>{
  if(final.outcome!=='win')return
  const log={rules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves}]}
  const record=JSON.parse(JSON.stringify(log))
  const {economy,route,rescued,recovery}=settleHallucination(record)
  assert.deepEqual(record,log)
  const before=start.attempt.economy
  const expected=structuredClone(before.health)
  const ids=final.heroes.team.map(h=>h.id)
  for(const row of Object.values(expected))row.down=false
  const changes=final.heroes.team.map(({id,hp:life})=>{
   const max=byId.get(id).maxHp,hp=Math.ceil((max+life)/2)
   expected[id]={hp,wound:life===0,down:life===0}
   stats.recovered+=hp-life
   return {id,before:life,hp,restored:hp-life,cap:life?max:Math.ceil(.75*max)}
  })
  assert.deepEqual(recovery,changes)
  assert.deepEqual(route,start.route)
  assert.equal(rescued,undefined)
  assert.equal(Object.keys(economy.health).length,10)
  assert.deepEqual(economy.health,expected)
  const {entry:paid,transfer,...prior}=before
  const win={campaignNo:prior.campaignNo,boss:9,seed:before.wins[7].seed,
   participants:ids,kind:'kitchen',basis:'assumption',offers:0,points:0}
  assert.deepEqual(economy,{...prior,health:expected,wins:[...prior.wins,win]})
  const stop=kitchenStop({economy,route},9)
  assert.equal(stop.teams.length,120)
  assert.deepEqual(economy.wins.filter(w=>w.kind==='kitchen').map(w=>w.boss),[3,6,9])
  assert.equal(economy.wins[8].kitchen,undefined)
  stats.wins++
  stats[entry.reward?.kind??"empty"]++
  stats.fallen[changes.filter(row=>!row.before).length]++
  stats.routes[route[0]]=(stats.routes[route[0]]??0)+1
  visit?.(record,economy,final)
 })
 assert.equal(stats.wins,batch.bySkip.reduce((n,r)=>n+r.win,0))
 assert.equal(Object.keys(stats.routes).length,7)
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkHallucinationWins(),null,2))
