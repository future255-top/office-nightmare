import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {meetingCampaigns} from './b7-meeting-entry-check.mjs'
import {prepareMeeting,rules as entryRules} from './b7-meeting-entry.mjs'
import {rules as kitchenRules} from './b7-second-kitchen.mjs'
import {meetingBattle} from './b7-meeting.mjs'
import {surrender} from './b7-meeting-retry-check.mjs'
import {rules,replayMeetingAttempts as read,meetingChoicesAfterLoss as choices,
 previewMeetingChange as preview} from './b7-meeting-retry.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
// Compare A -> loss -> visit -> B -> loss -> A with fresh purchases of A and B.
// Rebuild each event from JSON. Never read a saved balance or prepared hand.
export function roundTrip(sas,stop,original,replacement,boss){
 const {team,choice}=original
 const start=stop.start(team,choice)
 const log={rules,entry:{rules:entryRules,kitchen:{rules:kitchenRules,sas,team,choice}},events:[]}
 let current=read(log)
 function send(type,extra={}){
  log.events.push({type,ticket:current.ticket,...extra})
  current=read(reload(log))
 }
 function lose(){
  send('play',{from:0,moves:surrender(current.attempts.at(-1).initial)})
  assert.equal(current.phase,'lost')
 }
 function revise(order,expected){
  const before=reload(log),ticket=current.ticket
  const allowed=stop.choices(order.team).filter(c=>c.kind===choice.kind)
  assert.deepEqual(choices(log,ticket,order.team),allowed)
  const projected=preview(log,{type:'revise',ticket,...order})
  assert.deepEqual(projected,meetingBattle(expected))
  assert.deepEqual(log,before)
  send('revise',order)
  assert.deepEqual(current.attempts.at(-1).initial,projected)
  const paid=structuredClone(expected.attempt.economy)
  // B5 remembers pre-payment HP for the original trio only. After a
  // locked rest incoming reserves enter the revision already healed.
  if(choice.kind==='heal')for(const row of paid.transfer){
   if(!team.includes(row.id))row.before=start.attempt.economy.health[row.id].hp
  }
  assert.deepEqual(current.economy,paid)
  assert.throws(()=>choices(log,ticket,team),/stale-attempt/)
 }
 lose()
 send('challenges')
 send('select',{boss})
 assert.equal(current.pause.challenge.boss,boss)
 send('menu')
 send('resume')
 assert.equal(current.phase,'lost')
 assert.deepEqual(current.economy,start.attempt.economy)
 revise(replacement,stop.start(replacement.team,replacement.choice))
 lose()
 revise(original,start)
 assert.equal(current.ticket.attempt,3)
 assert.deepEqual(current.attempts.map(t=>t.final.outcome),['loss','loss','active'])
 assert.deepEqual(current.attempts[2].final,current.attempts[0].initial)
}

export function checkRevisions(){
 const stats={campaigns:0,rest:0,upgrade:0,changedCard:0,visits:[0,0,0,0,0,0]}
 for(const sas of meetingCampaigns()){
  const stop=prepareMeeting(sas)
  stats.campaigns++
  const orders=stop.teams.flatMap(team=>stop.choices(team).map(choice=>({team,choice})))
  for(const kind of ['heal','II']){
   const list=orders.filter(t=>t.choice.kind===kind)
   if(!list.length)continue
   const first=list[0]
   const others=list.filter(t=>t.team.every(h=>!first.team.includes(h)))
   const newTeam=others.at(-1)??list.find(t=>t.team.some(h=>!first.team.includes(h)))
   assert.ok(newTeam)
   const boss=(stats.rest+stats.upgrade)%6+1
   roundTrip(sas,stop,first,newTeam,boss)
   stats[kind==='heal'?'rest':'upgrade']++
   if(first.choice.cardId!==newTeam.choice.cardId)stats.changedCard++
   stats.visits[boss-1]++
  }
 }
 assert.equal(stats.rest,15)
 assert.ok(stats.changedCard&&stats.visits.every(Boolean))
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkRevisions()))
