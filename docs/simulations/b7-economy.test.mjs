// Cross-check the B5 ledger with B7 decisions. Only the v21 reference
// board uses the original (pre-swap) draw keys expected by beginAttempt.
import test from 'node:test'
import assert from 'node:assert/strict'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {teams,partyFor} from '../../v2/campaign/path.mjs'
import {dealt} from '../../v2/live/combat.mjs'
import {byId} from './b2-cards.mjs'
import {afterHydra} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
import {createRewards,withHealth,prepareTeam,rewardOptions} from './b5/rewards.mjs'
import {beginAttempt,stepAttempt} from './b5/retry.mjs'
import {rules,replayHydra} from './b7-hydra.mjs'
import {prepareKeeper} from './b7-keeper-entry.mjs'

const core=['aegis','chronos','ember']
const json=x=>JSON.parse(JSON.stringify(x))
function stop(seed,name,mode='choice'){
 const {hydra,reward}=afterHydra(seed,name,seed===47?'greedy':'firstTwo')
 const record={rules,seed,rescue:name.toLowerCase(),moves:hydra.moves}
 const {final,rescue}=replayHydra(record)
 assert.equal(final.outcome,'win')
 const first=beginAttempt(withHealth(createRewards(1,mode)),
  {campaignNo:1,boss:1,seed,team:core},dealt(seed,name).s)
 const won=stepAttempt(json(first.state),{type:final.outcome,ticket:first.result.ticket},
  {life:final.heroes.team.map(h=>h.hp),rescued:rescue})
 assert.equal(won.reason,'first-win')
 return {economy:won.state.economy,expected:prepareKeeper(record),reward}
}

test('B5/B7 · reject impossible v21 slot orders before charging, retain free order in the full model',()=>{
 const {economy,expected}=stop(47,'Elixir')
 const before=json(economy)
 const ids=[...core,'elixir']
 let accepted=0,rejected=0
 for(const a of ids)for(const b of ids)for(const c of ids){
  const team=[a,b,c]
  if(new Set(team).size!==3)continue
  const {order}=rewardOptions(economy,team).options[0]
  const request={campaignNo:1,boss:1,team,orders:[order],type:'confirm',roster:'v21'}
  assert.equal(prepareTeam(economy,{...request,roster:'model'}).reason,'team-confirmed')
  if(expected.options.some(o=>o.team.every((id,i)=>team[i]===id))){
   assert.equal(prepareTeam(economy,request).reason,'team-confirmed')
   accepted++
  }else{
   for(const type of ['preview','confirm']){
    const result=prepareTeam(economy,{...request,type})
    assert.deepEqual(result,{state:before,result:null,reason:'unavailable-team'},team.join('/'))
   }
   rejected++
  }
 }
 assert.deepEqual([accepted,rejected],[4,20])
 assert.deepEqual(economy,before)
})

test('B5/B7 · a rejected order on 1028 preserves saved points and the full pre-transfer HP',()=>{
 const {economy}=stop(1028,'Oracle','points')
 const request={type:'confirm',campaignNo:1,boss:1,roster:'v21',team:['chronos','aegis','ember']}
 const rejected=prepareTeam(economy,request)
 assert.equal(rejected.reason,'unavailable-team')
 assert.equal(rejected.state.health.chronos.hp,17)
 assert.equal(rejected.state.points,2)
 const paid=prepareTeam(json(rejected.state),{...request,team:core})
 assert.equal(paid.reason,'team-confirmed')
 assert.equal(paid.state.health.chronos.hp,9)
 assert.equal(paid.state.points,2)
 assert.equal(prepareTeam(paid.state,{...request,team:core}).reason,'team-locked')
})

test('B5/B7 · all offers on deals 47, 1027 and 1028 match vitals, original slots and equipped cards',()=>{
 let starts=0,swaps=0
 for(const seed of [47,1027,1028])for(const name of rescuable){
  const {economy,expected,reward}=stop(seed,name)
  for(const t of teams(reward)){
   const team=partyFor(reward,t).map(id=>id.toLowerCase())
   const {runs}=rewardEntries(reward,t)
   const offers=rewardOptions(economy,team).options
   assert.equal(offers.length,Object.keys(runs).length)
   for(const {order} of offers){
    const key=byId.get(order.cardId).key
    const replace=order.replace&&byId.get(order.replace).key
    const decision=replace?{kind:'NEW',key,replace}:{kind:'II',key}
    const {first,deck,transfers,announcement}=expected.start(team,decision)
    const paid=prepareTeam(economy,{type:'confirm',campaignNo:1,boss:1,team,roster:'v21',orders:[order]})
    assert.equal(paid.reason,'team-confirmed')
    assert.equal(paid.state.claims.length,1)
    const board=runs[replace?'*'+replace:'+'+key].s
    const next=beginAttempt(json(paid.state),{campaignNo:1,boss:2,seed,team},board)
    assert.equal(next.reason,'started')
    const entry=next.result
    assert.deepEqual(entry.board.life,first.heroes.team.map(h=>h.hp))
    assert.deepEqual(entry.max,first.heroes.team.map(h=>h.max))
    assert.deepEqual(entry.board.target,announcement.target)
    assert.equal(entry.board.rng,first.rng)
    assert.deepEqual(paid.state.transfer.map(({id,give,receive})=>({id,give,receive})),
     team.map(id=>transfers.find(r=>r.id===id)))
    const slots=new Map(entry.deck.map(c=>[c.slot,c]))
    for(const {slot,id,tier} of deck)assert.deepEqual(slots.get(slot),{slot,id,tier})
    for(const pile of ['hand','pile']){
     assert.deepEqual(entry.board[pile].map(slot=>byId.get(slots.get(slot).id).key),first.heroes[pile])
    }
    if(replace)swaps++
    starts++
   }
  }
 }
 assert.deepEqual([starts,swaps],[391,184])
})
