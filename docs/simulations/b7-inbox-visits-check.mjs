// B7.2e1 · Compare returns from menu and challenges with direct B7.2a entries from the same Keeper
// win. Do not copy a board, final life or an outcome into the replay log.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {teams} from '../../v2/campaign/path.mjs'
import {afterHydra,fight} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {prepareInbox,rules as entryRules} from './b7-inbox-entry.mjs'
import {inboxBattle,inboxIntent,stepInboxFight} from './b7-inbox.mjs'
import {loseInbox} from './b7-inbox-retry-check.mjs'
import {visitRules,replayInboxAttempts,inboxRewardsAfterLoss,previewInboxChange} from './b7-inbox-retry.mjs'

const read=log=>replayInboxAttempts(JSON.parse(JSON.stringify(log)))
const add=(log,event)=>({...log,events:[...log.events,event]})

function compare(keeper,stats){
 const stop=prepareInbox(keeper),team=stop.teams[0],reward=stop.rewards(team)[0]
 const entry={rules:entryRules,keeper,team,reward}
 const start=stop.start(team,reward),initial=inboxBattle(start)
 const paid=start.attempt.economy
 const down=Object.values(paid.health).filter(h=>h.down).length
 stats.casualties[down]++
 let log=loseInbox({rules:visitRules,entry,events:[]})
 const lost=read(log)
 assert.equal(lost.phase,'lost')
 const route=[{type:'menu'},{type:'resume'},{type:'challenges'},
  {type:'select',boss:1+stats.retries%2},{type:'resume'}]
 let current=lost
 for(const event of route){
  log=add(log,{...event,ticket:current.ticket})
  current=read(log)
  assert.deepEqual(current.attempts,lost.attempts)
  assert.deepEqual(current.economy,paid)
  assert.equal(current.ticket.attempt,1)
  if(event.type==='challenges')assert.deepEqual(current.pause.bosses,[1,2])
  if(event.type==='select')assert.deepEqual(current.pause.challenge,{campaignNo:1,boss:event.boss})
 }
 assert.equal(current.phase,'lost')
 const {ticket}=current
 const retry=read(add(log,{type:'retry',ticket}))
 assert.deepEqual(retry.economy,paid)
 assert.deepEqual(retry.attempts[1],{initial,steps:[],final:initial})
 assert.equal(retry.ticket.attempt,2)
 stats.retries++

 for(const trio of stop.teams){
  // Reverse each legal lineup to verify that slot order survives a change.
  const team=trio.toReversed()
  const choices=stop.rewards(team)
  assert.deepEqual(inboxRewardsAfterLoss(log,ticket,team),choices)
  stats.teams++
  stats.offers+=choices.length
  for(const kind of ['II','NEW']){
   const reward=choices.find(c=>c.kind===kind)
   if(!reward)continue
   const decision={type:'revise',ticket,team,reward}
   const direct=stop.start(team,reward),expected=inboxBattle(direct)
   const preview=previewInboxChange(log,decision)
   assert.deepEqual(preview,expected)
   const changed=add(log,decision),next=read(changed)
   assert.equal(next.ticket.attempt,2)
   assert.deepEqual(next.attempts[1],{initial:expected,steps:[],final:expected})
   assert.deepEqual(inboxIntent(next.attempts[1].final),direct.announcement)
   assert.deepEqual(next.economy,direct.attempt.economy)
   assert.deepEqual(next.economy.wins,paid.wins)
   assert.deepEqual(next.economy.health,paid.health)
   assert.deepEqual(next.economy.claims[0],paid.claims[0])
   assert.deepEqual(next.economy.claims.map(c=>c.after),[1,2])
   assert.equal(next.economy.points,paid.points)
   const played=read(add(changed,{type:'play',ticket:next.ticket,from:0,moves:[['end']]}))
   const response=stepInboxFight(expected,['end'])
   assert.deepEqual(played.attempts[1].steps,[response])
   if(direct.announcement.target[0]!==start.announcement.target[0])stats.changedTargetSlot++
   stats[kind]++
  }
 }
}

export function compareInboxVisits(){
 const stats={keepers:0,casualties:[0,0,0],retries:0,teams:0,offers:0,II:0,NEW:0,changedTargetSlot:0}
 for(const seed of [47,1027,1028])for(const rescue of rescuable){
  const {reward}=afterHydra(seed,rescue,seed===47?'greedy':'firstTwo')
  for(const index of teams(reward)){
   const {runs}=rewardEntries(reward,index)
   for(const [prize,run] of Object.entries(runs)){
    stats.keepers++
    if(fight(run).result==='win')compare(keeperLog(seed,rescue,index,prize),stats)
   }
  }
 }
 assert.equal(stats.keepers,391)
 assert.deepEqual(stats.casualties,[15,90,34])
 assert.deepEqual([stats.retries,stats.teams,stats.offers],[139,544,4237])
 assert.deepEqual([stats.II,stats.NEW,stats.changedTargetSlot],[544,497,868])
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(compareInboxVisits(),null,2))
