import test from 'node:test'
import assert from 'node:assert/strict'
import {corporateLog,append,finish,play} from './b7-corporate-log.mjs'
import {replayCorporateAttempts as read} from './b7-corporate-retry.mjs'
import {completeCampaign} from './b7-corporate-win.mjs'
import {rewardOptions,prepareTeam,applyBattle} from './b5/rewards.mjs'
import {surrender} from './b7-corporate-retry-check.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const log=corporateLog(),won=finish(log,'win'),result=completeCampaign(won)
test('B7.9f · ten wins, seven rescues and three kitchens after a real counter win',()=>{
 const pending=read(won)
 assert.equal(pending.phase,'victory-pending')
 assert.equal(pending.economy.wins.length,9)
 assert.deepEqual(result.economy.wins.slice(0,9),pending.economy.wins)
 assert.deepEqual(result.battles.map(b=>b.boss),[1,2,3,4,5,6,7,8,9,10])
 assert.deepEqual(result.battles.map(b=>b.rescue),[...result.route,null,null,null])
 assert.equal(new Set(result.route).size,7)
 assert.deepEqual(result.battles.filter(b=>b.kitchen).map(b=>b.boss),[3,6,9])
 assert.deepEqual(result.finalTeam,[{id:'aegis',hp:7},{id:'chronos',hp:0},{id:'ember',hp:0}])
 assert.equal(result.economy.health.aegis.hp,28)
 assert.deepEqual(completeCampaign(reload(won)),result)
})
test('B7.9f · no next reward, second payment or eleventh fight',()=>{
 const {economy:e,campaignNo}=result
 const {participants:team,seed}=e.wins.at(-1)
 assert.equal(rewardOptions(e,team).reason,'campaign-ended')
 assert.equal(prepareTeam(e,{campaignNo,boss:10,type:'confirm',team}).reason,'campaign-ended')
 const again=applyBattle(e,{type:'confirm',campaignNo,boss:10,seed,participants:team,outcome:'win'})
 assert.equal(again.reason,'repeat-win')
 assert.deepEqual(again.state,e)
})
test('B7.9f · win after retry, draw or a changed lineup pays exactly once',()=>{
 const lost=finish(log,'loss')
 for(const restart of [append(lost,'retry'),finish(log,'draw')])
  assert.deepEqual(completeCampaign(finish(restart,'win')),result)
 const change=team=>({team,choice:{kind:'heal'}})
 const revised=append(lost,'revise',change(['hex','nox','oracle']))
 const again=play(revised,surrender(read(revised).attempts.at(-1).initial))
 const back=append(again,'revise',change(log.entry.kitchen.team))
 assert.deepEqual(completeCampaign(finish(back,'win')),result)
})
test('B7.9f · unfinished, forged and repeated endings are rejected',()=>{
 for(const bad of [log,finish(log,'loss'),finish(log,'draw'),append(won,'retry'),{...won,finalTeam:[]}])
  assert.throws(()=>completeCampaign(bad))
 const forged=reload(won)
 forged.events.at(-1).life=[48,32,28]
 assert.throws(()=>completeCampaign(forged))
 const modified=reload(won)
 modified.entry.kitchen.hallucination.events.length=0
 assert.throws(()=>completeCampaign(modified))
})
