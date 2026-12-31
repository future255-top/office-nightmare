// Recompute recovery from the pre-reward HP in the independently checked
// fight batch. Include every winning trace, even when two policies agree.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b1-heroes.mjs'
import {byId as cards} from './b2-cards.mjs'
import {partyOptions} from './b3-parties.mjs'
import {rewardOptions,deckFor,prepareTeam} from './b5/rewards.mjs'
import {rules,settleMeeting} from './b7-meeting-retry.mjs'
import {checkMeetingFight} from './b7-meeting-fight-check.mjs'

export function checkMeetingWins(visit){
 const stats={wins:0,heal:0,II:0,empty:0,offered:0,fallen:[0,0,0],routes:{},recovered:0}
 const batch=checkMeetingFight(({start,entry,moves,final})=>{
  if(final.outcome!=='win')return
  const log={rules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves}]}
  const record=JSON.parse(JSON.stringify(log))
  const {economy,route,rescued,recovery}=settleMeeting(record)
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
  assert.equal(rescued,route[6])
  assert.ok(!Object.hasOwn(expected,rescued))
  expected[rescued]={hp:byId.get(rescued).maxHp,down:false,wound:false}
  assert.deepEqual(economy.health,expected)
  const {entry:paid,transfer,...prior}=before
  const win={campaignNo:prior.campaignNo,boss:7,seed:before.wins[5].seed,
   participants:ids,kind:'ordinary',basis:'assumption',offers:1,points:0}
  assert.deepEqual(economy,{...prior,health:expected,wins:[...prior.wins,win]})
  stats.wins++
  stats[entry.kitchen.choice.kind]++
  assert.equal(Object.keys(economy.health).length,10)
  const teams=partyOptions(route,7,{health:economy.health})
  const standing=changes.filter(t=>t.before).map(t=>t.id)
  assert.equal(teams.length,[56,84,120][standing.length-1])
  const continuing=teams.find(t=>t.members.includes(rescued)&&t.members.includes(standing[0])).members
  const fresh=teams.find(t=>t.members.every(id=>!ids.includes(id))).members
  const empty=rewardOptions(economy,fresh)
  assert.equal(empty.reason,'no-eligible-card')
  const {options,boss}=rewardOptions(economy,continuing)
  assert.equal(boss,7)
  for(const {order} of options){
   const owner=cards.get(order.cardId).heroId
   assert.ok(standing.includes(owner)&&continuing.includes(owner))
   assert.notEqual(owner,rescued)
  }
  stats.offered+=options.length
  if(!options.length){
   // A continuing fighter may already have the fourth card and all II.
   const slots=deckFor(economy,continuing)
   for(const id of continuing.filter(id=>standing.includes(id))){
    const equipped=slots.filter(c=>cards.get(c.id).heroId===id)
    assert.ok(equipped.every(c=>c.tier==='II'))
    assert.ok(equipped.some(c=>cards.get(c.id).kind==='additional'))
   }
   const paid=prepareTeam(economy,{type:'confirm',team:continuing,boss:7,
    roster:'model',campaignNo:economy.campaignNo,orders:[]})
   assert.ok(paid.result)
   assert.deepEqual(paid.state.claims,economy.claims)
   stats.empty++
  }
  stats.fallen[changes.filter(row=>!row.before).length]++
  stats.routes[route[0]]=(stats.routes[route[0]]??0)+1
  visit?.(record,economy,final)
 })
 assert.equal(stats.wins,batch.orders.reduce((n,r)=>n+r.win,0))
 assert.equal(Object.keys(stats.routes).length,7)
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkMeetingWins(),null,2))
