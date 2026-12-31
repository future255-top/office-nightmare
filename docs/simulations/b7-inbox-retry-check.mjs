// Compare B5 revisions with a direct B7.2a entry from the same Keeper win.
// Never synthesize a lost state or take HP and cards from the retry result.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {rules as entryRules,prepareInbox} from './b7-inbox-entry.mjs'
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {inboxBattle,inboxIntent,stepInboxFight} from './b7-inbox.mjs'
import {rules,replayInboxAttempts,inboxRewardsAfterLoss,previewInboxChange} from './b7-inbox-retry.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const append=(log,event)=>({...log,events:[...log.events,event]})

export function loseInbox(log){
 const {ticket,attempts}=replayInboxAttempts(log)
 const run=attempts.at(-1),moves=[]
 let state=run.final
 while(state.outcome==='active'&&moves.length<40){
  moves.push(['end'])
  state=stepInboxFight(state,['end']).state
 }
 assert.equal(state.outcome,'loss')
 return append(log,{type:'play',ticket,from:run.steps.length,moves})
}

function* permutations(ids){
 for(const a of ids){
  const [b,c]=ids.filter(id=>id!==a)
  yield [a,b,c]
  yield [a,c,b]
 }
}

export function checkInboxRetries(){
 const stats={campaigns:0,orders:0,withRest:[0,0,0],retries:0,II:0,NEW:0,retargeted:0}
 const cases=[...rescuable.map(id=>[47,id,0,'+g']),[47,'Elixir',1,'+u'],
  [1027,'Elixir',2,'+v'],[1028,'Elixir',3,'*g']]
 for(const args of cases){
  const keeper=keeperLog(...args),stop=prepareInbox(keeper)
  stats.campaigns++
  for(const trio of stop.teams)for(const team of permutations(trio)){
   // Rotate the preceding team, then check every offer for the requested
   // order, including cases with only one legal trio after two injuries.
   const other=stop.teams[(stop.teams.indexOf(trio)+1)%stop.teams.length]
   const before=[team[2],team[0],team[1]].map(id=>other[trio.indexOf(id)])
   const entry={rules:entryRules,keeper,team:before,reward:stop.rewards(before)[0]}
   const lost=loseInbox({rules,entry,events:[]})
   const {phase,economy,ticket,attempts}=replayInboxAttempts(reload(lost))
   assert.equal(phase,'lost')
   const first=attempts[0].initial
   const retry=replayInboxAttempts(reload(append(lost,{type:'retry',ticket})))
   assert.deepEqual(retry.attempts[1].initial,first)
   assert.deepEqual(retry.economy,economy)
   assert.equal(retry.ticket.attempt,2)
   stats.retries++
   stats.withRest[Object.values(economy.health).filter(h=>h.down).length]++
   const offers=inboxRewardsAfterLoss(lost,ticket,team)
   assert.deepEqual(offers,stop.rewards(team))
   stats.orders++
   for(const reward of offers){
    const expected=stop.start(team,reward),decision={type:'revise',ticket,team,reward}
    const preview=previewInboxChange(lost,decision)
    assert.deepEqual(preview,inboxBattle(expected))
    const result=replayInboxAttempts(reload(append(lost,decision)))
    assert.equal(result.phase,'active')
    assert.deepEqual(result.attempts[1].initial,preview)
    assert.deepEqual(result.economy,expected.attempt.economy)
    assert.deepEqual(result.economy.claims[0],economy.claims[0])
    assert.deepEqual(result.economy.claims.map(c=>c.after),[1,2])
    assert.deepEqual(inboxIntent(preview),expected.announcement)
    if(inboxIntent(first).target[0]!==expected.announcement.target[0])stats.retargeted++
    stats[reward.kind]++
   }
  }
 }
 assert.deepEqual(stats.withRest,[420,48,6])
 assert.equal(stats.orders,stats.retries)
 assert.deepEqual([stats.II,stats.NEW,stats.retargeted],[2232,2136,3357])
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkInboxRetries(),null,2))
