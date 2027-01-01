// Read-only cross-branch smoke test. Pass the main checkout simulations dir.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {bossIds,createFragments} from './fragments.mjs'
import {createChallenges,settleChallenges} from './challenges.mjs'
import {identifyBattle,projectAttempt,afterFinal} from './bridge.mjs'
import {initialLoadout} from './slots.mjs'
const load=n=>import(pathToFileURL(resolve(process.argv[2]??'docs/simulations',n+'.mjs')))
const expected=[
 ['hydra-team','hydra-error','hydra-defense'],[],['inbox-clean'],['dashboard-offline'],
 ['query-delete','query-commit'],['sas-once','sas-filled'],[],['auditor-change'],
 ['hallucination-clock','hallucination-change','hallucination-price'],['corporate-sign','corporate-door']
]
const {winInbox}=await load('b7-inbox-fixture')
const inbox=winInbox(), keeper=inbox.entry.keeper, hydra=keeper.entry.hydra
for(const [i,bossId] of bossIds.entries()){
 let attempt,moves,ticket,record,view
 const title=bossId[0].toUpperCase()+bossId.slice(1)
 if(i===0){
  attempt=(await load('b7-hydra')).replayHydra(hydra)
  moves=hydra.moves
  // Hydra has no retry ticket. Use the external session identity.
  ticket={campaignNo:1,boss:1,attempt:1,seed:hydra.seed,check:0}
 }else{
  const replay=await load('b7-'+bossId+'-retry')
  if(i===1)record=keeper
  else if(i===2)record=inbox
  else{
   const log=await load('b7-'+bossId+'-log')
   record=log.finish(log[bossId+'Log'](),'win')
  }
  view=replay[i===1?'replayAttempts':'replay'+title+'Attempts'](record)
  attempt=view.attempts.at(-1)
  assert.equal(record.events.length,1)
  ;({moves,ticket}=record.events[0])
 }
 const id=identifyBattle('demo',ticket)
 assert.equal(id.bossId,bossId)
 const ledger={...createFragments(id.campaignId),owned:bossIds.slice(0,i)}
 const setup={...id,ledger,capacity:1}
 setup.loadout=initialLoadout(setup)
 const steps=projectAttempt(setup,attempt,moves)
 const result=settleChallenges(setup,createChallenges(ledger),JSON.parse(JSON.stringify(steps)),true)
 assert.equal(result.fragment,bossId)
 assert.deepEqual(result.completed,expected[i])
 assert.deepEqual(result.challenges.claimed,[])
 const again=settleChallenges({...setup,ledger:result.ledger},result.challenges,steps,true)
 assert.equal(again.fragment,null)
 assert.deepEqual(again.completed,[])
 if(i===9){
  const final=(await load('b7-corporate-win')).completeCampaign(record)
  assert.equal(final.economy.wins.length,result.ledger.owned.length)
  assert.equal(afterFinal(result.ledger,1,1).bossId,'hydra')
 }
 console.log(bossId,moves.length,steps.length,result.completed.join(',')||'-')
}

// A B5 challenge visit preserves the failed attempt exactly.
const {inboxLog,send,toFinalTurn}=await load('b7-inbox-fixture')
const {visitRules,replayInboxAttempts:read}=await load('b7-inbox-retry')
const lost=send(inboxLog('Elixir',visitRules),'play',{from:0,moves:[...toFinalTurn,['end']]})
const visit=send(send(lost,'challenges'),'select',{boss:1})
const chosen=read(visit)
const back=identifyBattle('demo',chosen.ticket,chosen.pause.challenge)
assert.equal(back.encounter.bossId,'hydra')
assert.equal(chosen.ticket.boss,3)
const resumed=read(send(visit,'resume'))
assert.equal(resumed.phase,'lost')
assert.deepEqual(resumed.attempts,read(lost).attempts)
assert.deepEqual(resumed.economy,read(lost).economy)
assert.notDeepEqual(resumed.ticket,chosen.ticket)
console.log('B5 visit',back.battleId,'resume',resumed.phase)
for(const bossId of bossIds.slice(3)){
 const title=bossId[0].toUpperCase()+bossId.slice(1)
 const log=await load('b7-'+bossId+'-log')
 const replay=(await load('b7-'+bossId+'-retry'))['replay'+title+'Attempts']
 for(const outcome of ['loss','draw']){
  const record=log.finish(log[bossId+'Log'](),outcome)
  const {moves,ticket}=record.events[0]
  const attempt=replay(record).attempts[0]
  noReward(ticket,attempt,moves,outcome)
 }
}

function noReward(ticket,attempt,moves,expected){
 const id=identifyBattle('demo',ticket)
 const ledger={campaignId:id.campaignId,owned:bossIds.slice(0,ticket.boss-1)}
 const setup={...id,ledger,capacity:1}
 setup.loadout=initialLoadout(setup)
 const result=settleChallenges(setup,createChallenges(ledger),projectAttempt(setup,attempt,moves),true)
 assert.equal(result.outcome,expected)
 assert.equal(result.fragment,null)
 assert.deepEqual(result.completed,[])
 assert.deepEqual(result.ledger,ledger)
 console.log(id.bossId,expected)
}
const movesForLoss=n=>Array.from({length:n},()=>['end'])
const {replayHydra}=await load('b7-hydra')
const loss=movesForLoss(10)
noReward({campaignNo:1,boss:1,attempt:1,seed:1,check:0},replayHydra({...hydra,seed:1,moves:loss}),loss,'loss')
const {beforeKeeperDraw,hydraSteps}=await load('../../v2/live/replay')
const {replayAttempts}=await load('b7-keeper-retry')
const start={...keeper,events:[],entry:{...keeper.entry,hydra:{...hydra,moves:hydraSteps.map(k=>[k])},reward:{kind:'II',key:'a'}}}
const {ticket}=replayAttempts(start)
for(const [expected,moves] of [['loss',movesForLoss(6)],['draw',[...beforeKeeperDraw,'end'].map(k=>[k])]]){
 const event={type:'play',from:0,ticket,moves}
 noReward(ticket,replayAttempts({...start,events:[event]}).attempts[0],moves,expected)
}
for(const [expected,extra] of [['loss',[]],['draw',[['!0']]]]){
 const moves=[...toFinalTurn,...extra,['end']]
 const record=send(inboxLog(),'play',{from:0,moves})
 noReward(record.events[0].ticket,read(record).attempts[0],moves,expected)
}
