// Recompute recovery from the pre-reward HP in the independently checked
// fight batch. Include every winning trace, even when two policies agree.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b1-heroes.mjs'
import {rules,settleDashboard} from './b7-dashboard-retry.mjs'
import {checkFight} from './b7-dashboard-fight-check.mjs'

export function checkDashboardWins(visit){
 const stats={wins:0,heal:0,upgrade:0,fallen:[0,0,0],routes:{},recovered:0}
 const batch=checkFight(({start,entry,moves,final})=>{
  const log={rules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves}]}
  const record=JSON.parse(JSON.stringify(log))
  const {economy,route,rescued,recovery}=settleDashboard(record)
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
  assert.equal(rescued,route[3])
  assert.ok(!Object.hasOwn(expected,rescued))
  expected[rescued]={hp:byId.get(rescued).maxHp,down:false,wound:false}
  assert.deepEqual(economy.health,expected)
  const {entry:paid,transfer,...prior}=before
  const win={campaignNo:prior.campaignNo,boss:4,seed:before.wins[2].seed,
   participants:ids,kind:'ordinary',basis:'assumption',offers:1,points:0}
  assert.deepEqual(economy,{...prior,health:expected,wins:[...prior.wins,win]})
  stats.wins++
  stats[entry.kitchen.choice.kind==='heal'?'heal':'upgrade']++
  stats.fallen[changes.filter(row=>!row.before).length]++
  stats.routes[route[0]]=(stats.routes[route[0]]??0)+1
  visit?.(record,economy,final)
 })
 assert.equal(stats.wins,batch.results.reduce((n,r)=>n+r.win,0))
 assert.equal(Object.keys(stats.routes).length,7)
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkDashboardWins(),null,2))
