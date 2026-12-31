import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {sasCampaigns} from './b7-sas-entry-check.mjs'
import {rules as entryRules,prepareSas} from './b7-sas-entry.mjs'
import {sasBattle,stepSasFight} from './b7-sas.mjs'
import {rules,replaySasAttempts as read,previewSasChange as preview,sasRewardsAfterLoss as rewards} from './b7-sas-retry.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
export function surrender(initial){
 let s=initial
 const moves=[]
 while(s.outcome==='active'){
  assert.ok(moves.length<60)
  moves.push(['end'])
  s=stepSasFight(s,['end']).state
 }
 assert.equal(s.outcome,'loss')
 return moves
}

// Compare a revised attempt to an independently paid entrance after the
// very same fifth victory. Cover each campaign, both directions of travel
// between an earned reward and no reward, and all challenge destinations.
export function checkSasRetries(){
 const stats={campaigns:0,retries:0,visits:[0,0,0,0,0],teams:0,offers:0,II:0,NEW:0,empty:0,changed:0}
 for(const query of sasCampaigns()){
  const stop=prepareSas(query)
  const choices=stop.teams.map(team=>({team,rewards:stop.rewards(team)}))
  const sources=[choices.find(t=>t.rewards.length),choices.find(t=>!t.rewards.length)].filter(Boolean)
  stats.campaigns++
  for(const source of sources){
   const team=source.team,reward=source.rewards[0]??null
   const start=stop.start(team,reward),initial=sasBattle(start)
   const record={rules,entry:{rules:entryRules,query,team,reward},events:[
    {type:'play',from:0,ticket:start.ticket,moves:surrender(initial)}
   ]}
   let view=read(record)
   assert.equal(view.phase,'lost')
   for(const type of ['challenges','select','menu','resume']){
    const event={type,ticket:view.ticket}
    if(type==='select'){
     const boss=stats.retries%5+1
     event.boss=boss
     stats.visits[boss-1]++
    }
    record.events.push(event)
    view=read(reload(record))
    assert.deepEqual(view.economy,start.attempt.economy)
    if(type==='select')assert.equal(view.pause.challenge.boss,event.boss)
   }
   const send=event=>read(reload({...record,events:record.events.concat(event)}))
   const {ticket}=view
   const retry=send({type:'retry',ticket})
   assert.deepEqual(retry.attempts.at(-1).initial,initial)
   assert.deepEqual(retry.economy,start.attempt.economy)
   assert.throws(()=>send({type:'retry',ticket:start.ticket}))
   stats.retries++
   // Rotate the roster deterministically and include a reversed team on
   // every path. Try a tier increase and a replacement independently.
   for(let i=0;i<choices.length;i++){
    if(i%5!==stats.retries%5&&i!==0&&i!==choices.length-1)continue
    const next=[...choices[i].team].reverse()
    const expected=stop.rewards(next)
    const actual=rewards(record,ticket,next)
    assert.deepEqual(actual,expected)
    stats.teams++
    stats.offers+=actual.length
    const picks=actual.length?['II','NEW'].map(kind=>actual.find(r=>r.kind===kind)).filter(Boolean):[null]
    for(const choice of picks){
     const event={type:'revise',ticket,team:next,reward:choice}
     const fresh=stop.start(next,choice)
     const first=sasBattle(fresh),peek=preview(record,event),paid=send(event)
     assert.equal(paid.ticket.attempt,2)
     assert.deepEqual(peek,first)
     assert.deepEqual(paid.attempts.at(-1).initial,first)
     assert.deepEqual(paid.economy,fresh.attempt.economy)
     assert.deepEqual(paid.economy.wins,start.attempt.economy.wins)
     assert.deepEqual(paid.economy.health,start.attempt.economy.health)
     stats[choice?.kind??'empty']++
     if(Boolean(choice)!==Boolean(reward))stats.changed++
    }
   }
  }
 }
 assert.equal(stats.campaigns,14)
 assert.ok(stats.II&&stats.NEW&&stats.empty&&stats.changed&&stats.visits.every(Boolean))
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkSasRetries()))
