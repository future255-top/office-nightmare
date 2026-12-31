// Recompute recovery from the pre-reward HP in the independently checked
// fight batch. Include every winning trace, even when two policies agree.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b1-heroes.mjs'
import {byId as cards} from './b2-cards.mjs'
import {hallucination} from './b4/hallucination.mjs'
import {prepareChoiceEntry} from './b7-choice-entry.mjs'
import {rules,settleAuditor} from './b7-auditor-retry.mjs'
import {checkAuditorFight} from './b7-auditor-fight-check.mjs'

export function checkAuditorWins(visit){
 const stats={wins:0,offers:0,paid:0,II:0,NEW:0,empty:0,fallen:[0,0,0],routes:{},recovered:0}
 const batch=checkAuditorFight(({start,entry,moves,final})=>{
  if(final.outcome!=='win')return
  const log={rules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves}]}
  const record=JSON.parse(JSON.stringify(log))
  const {economy,route,rescued,recovery}=settleAuditor(record)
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
  const win={campaignNo:prior.campaignNo,boss:8,seed:before.wins[6].seed,
   participants:ids,kind:'ordinary',basis:'assumption',offers:1,points:0}
  assert.deepEqual(economy,{...prior,health:expected,wins:[...prior.wins,win]})
  // Check the paid boundary only. The ninth boss owns its own opening.
  const stop=prepareChoiceEntry({economy,route},8,hallucination.maxHp,()=>({}))
  const standing=changes.filter(t=>t.before).map(t=>t.id)
  assert.equal(stop.teams.length,[56,84,120][standing.length-1])
  const fresh=stop.teams.find(t=>t.every(id=>!ids.includes(id)))
  assert.deepEqual(stop.rewards(fresh),[])
  const next=stop.start(fresh,null)
  assert.equal(next.ticket.boss,9)
  assert.deepEqual(next.attempt.economy.claims,economy.claims)
  const team=stop.teams.find(t=>t.includes(standing[0]))
  const options=stop.rewards(team)
  for(const reward of options){
   const paid=stop.start(team,reward)
   const {order,after}=paid.attempt.economy.claims.at(-1)
   const owner=cards.get(order.cardId).heroId
   assert.equal(after,8)
   assert.ok(standing.includes(owner)&&team.includes(owner))
   assert.equal(paid.ticket.boss,9)
   assert.deepEqual(paid.attempt.economy.wins,economy.wins)
   stats.offers++
  }
  if(options.length)stats.paid++
  stats.wins++
  stats[entry.reward?.kind??"empty"]++
  stats.fallen[changes.filter(row=>!row.before).length]++
  stats.routes[route[0]]=(stats.routes[route[0]]??0)+1
  visit?.(record,economy,final)
 })
 assert.equal(stats.wins,batch.orders.reduce((n,r)=>n+r.win,0))
 assert.equal(Object.keys(stats.routes).length,7)
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkAuditorWins(),null,2))
