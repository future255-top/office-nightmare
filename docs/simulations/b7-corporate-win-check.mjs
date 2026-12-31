// Recompute recovery from the pre-reward HP in the independently checked
// fight batch. Include every winning trace, even when two policies agree.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b1-heroes.mjs'
import {prepareTeam,rewardOptions} from './b5/rewards.mjs'
import {FIRST_RESCUES,routeFor} from './b1-routes.mjs'
import {completeCampaign} from './b7-corporate-win.mjs'
import {rules,settleCorporate} from './b7-corporate-retry.mjs'
import {checkCorporateFight} from './b7-corporate-fight-check.mjs'

export function checkCorporateWins(visit){
 const stats={wins:0,heal:0,II:0,fallen:[0,0,0],routes:{},recovered:0}
 const batch=checkCorporateFight(({start,entry,moves,final})=>{
  if(final.outcome!=='win')return
  const log={rules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves}]}
  const record=JSON.parse(JSON.stringify(log))
  const {economy,route,rescued,recovery}=settleCorporate(record)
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
  const win={campaignNo:prior.campaignNo,boss:10,seed:before.wins[8].seed,
   participants:ids,kind:'finale',basis:'assumption',offers:0,points:0}
  assert.deepEqual(economy,{...prior,health:expected,wins:[...prior.wins,win]})
  const team=ids
  assert.deepEqual(route,routeFor(route[0]))
  assert.equal(prepareTeam(economy,{type:'confirm',team,boss:10,campaignNo:prior.campaignNo}).reason,'campaign-ended')
  assert.equal(rewardOptions(economy,team).reason,'campaign-ended')
  const summary=completeCampaign(record)
  assert.deepEqual(summary.economy,economy)
  assert.deepEqual(summary.battles.map(b=>b.boss),[1,2,3,4,5,6,7,8,9,10])
  assert.deepEqual(summary.battles.filter(b=>b.kitchen).map(b=>b.boss),[3,6,9])
  assert.deepEqual(summary.battles.filter(b=>b.rescue).map(b=>b.rescue),route)
  assert.deepEqual(summary.finalTeam,final.heroes.team.map(({id,hp})=>({id,hp})))
  assert.deepEqual(record,log)
  stats.wins++
  stats[entry.kitchen.choice.kind]++
  stats.fallen[changes.filter(row=>!row.before).length]++
  stats.routes[route[0]]=(stats.routes[route[0]]??0)+1
  visit?.(record,economy,final)
 })
 assert.equal(stats.wins,batch.orders.reduce((n,r)=>n+r.win,0))
 assert.deepEqual(Object.keys(stats.routes).sort(),[...FIRST_RESCUES].sort())
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkCorporateWins(),null,2))
