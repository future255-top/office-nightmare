import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId as heroes} from './b1-heroes.mjs'
import {byId,cardsForHero} from './b2-cards.mjs'
import {auditorCampaigns} from './b7-auditor-entry-check.mjs'
import {identify,intent} from './b4/hallucination.mjs'
import {rules as auditorRules,prepareAuditor} from './b7-auditor-entry.mjs'
import {auditorBattle,stepAuditorFight} from './b7-auditor.mjs'
import {choose} from './b7-auditor-cards-check.mjs'
import {rules as logRules,settleAuditor} from './b7-auditor-retry.mjs'
import {hallucinationEntry} from './b7-hallucination-fixture.mjs'
import {rules,prepareHallucination,startHallucination} from './b7-hallucination-entry.mjs'

const deals={
 47:[[6,7,8,5,4,2,3,1,0],3006236487],
 1027:[[3,6,8,1,4,5,7,0,2],404482395],
 1028:[[1,4,3,7,2,5,8,6,0],1813031084]
}
const plans=[
 [0,["chronos","aegis","elixir"],{"kind":"II","key":"v"},false],
 [1,["aegis","elixir","aurora"],{"kind":"II","key":"v"},false],
 [2,["chronos","ember","aurora"],{"kind":"II","key":"w"},true],
 [3,["chronos","aegis","nexus"],{"kind":"II","key":"r"},false],
 [4,["chronos","elixir","volt"],{"kind":"II","key":"r"},false],
 [5,["aurora","volt","nox"],null,false],
 [6,["chronos","aegis","nexus"],{"kind":"II","key":"r"},false],
 [7,["chronos","elixir","volt"],{"kind":"II","key":"r"},false],
 [8,["aurora","volt","nox"],null,false],
 [9,["chronos","aegis","nexus"],{"kind":"II","key":"r"},false],
 [10,["chronos","elixir","nox"],{"kind":"II","key":"r"},false],
 [11,["aegis","ember","aurora"],{"kind":"NEW","key":"A","replace":"g"},false],
 [12,["chronos","aegis","elixir"],{"kind":"NEW","key":"B","replace":"r"},false],
 [13,["aegis","elixir","aurora"],{"kind":"II","key":"A"},false],
 [14,["aegis","elixir","aurora"],null,false],
 [15,["chronos","aegis","elixir"],{"kind":"II","key":"a"},false]
]
export function* hallucinationCampaigns(){
 yield hallucinationEntry().auditor
 const inputs=[...auditorCampaigns()]
 for(const [index,team,reward,last] of plans){
  const meeting=inputs[index],entry={rules:auditorRules,meeting,team,reward}
  const start=prepareAuditor(meeting).start(team,reward),moves=[]
  let s=auditorBattle(start)
  while(s.outcome==='active'&&moves.length<512){
   const move=choose(s,last)
   moves.push(move)
   s=stepAuditorFight(s,move).state
  }
  assert.equal(s.outcome,'win')
  yield {rules:logRules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves}]}
 }
}

function expectedDeck(team,prior,reward){
 const slots=team.flatMap(id=>cardsForHero(id).filter(c=>c.kind==='base')
  .map(({key,id})=>({slot:key,key,id,tier:'I'})))
 for(const win of prior.wins){
  const order=win.kitchen?.choice??prior.claims.find(c=>c.after===win.boss)?.order
  if(!order?.cardId)continue
  const slot=slots.find(c=>c.id===(order.replace??order.cardId))
  if(slot)Object.assign(slot,{id:order.cardId,key:byId.get(order.cardId).key,tier:order.tier??'II'})
 }
 if(reward){
  const slot=slots.find(c=>c.key===(reward.replace??reward.key))
  const id=byId.get(slot.id).heroId
  assert.ok(prior.wins[7].participants.includes(id))
  const card=cardsForHero(id).find(c=>c.key===reward.key)
  if(reward.kind==='II'){
   assert.equal(slot.tier,'I')
   slot.tier='II'
  }else{
   assert.equal(card.kind,'additional')
   Object.assign(slot,{key:card.key,id:card.id,tier:'I'})
  }
 }
 return slots
}
export function checkHallucination(visit){
 const stats={campaigns:0,orders:0,II:0,NEW:0,empty:0,maxed:0,wounded:0,restores:0,targets:[0,0,0]}
 const routes=new Set()
 for(const auditor of hallucinationCampaigns()){
  const {economy:prior,route}=settleAuditor(auditor),stop=prepareHallucination(auditor)
  routes.add(route[0])
  stats.campaigns++
  const live=Object.values(prior.health).filter(t=>!t.down).length
  assert.equal(stop.teams.length,live*(live-1)*(live-2)/6)
  const seed=prior.wins[7].seed,[order,rng]=deals[seed]
  for(const trio of stop.teams)for(const team of [trio,[...trio].reverse()]){
   const choices=stop.rewards(team)
   stats.orders++
   for(const reward of choices.length?choices:[null]){
    const record={rules,auditor,team,reward},start=stop.start(team,reward)
    const {ticket,attempt,first,deck,announcement:a}=start
    const h=first.heroes
    assert.deepEqual([ticket.campaignNo,ticket.seed,ticket.boss,ticket.attempt],[prior.campaignNo,seed,9,1])
    assert.deepEqual(attempt.economy.wins,prior.wins)
    assert.deepEqual(attempt.economy.health,prior.health)
    assert.deepEqual(attempt.economy.claims.slice(0,prior.claims.length),prior.claims)
    assert.equal(attempt.economy.claims.length,prior.claims.length+Number(!!reward))
    assert.deepEqual(deck,expectedDeck(team,prior,reward))
    const keys=order.map(i=>deck[i].key)
    assert.deepEqual([h.hand,h.pile,first.rng],[keys.slice(0,5),keys.slice(5),rng])
    const life=team.map(id=>prior.health[id].hp)
    assert.deepEqual(h.team,team.map((id,i)=>{
     const p=prior.health[id],max=heroes.get(id).maxHp
     assert.ok(!p.down)
     return {id,hp:life[i],max:p.wound?Math.ceil(max*.75):max,shield:0}
    }))
    const slot=life.indexOf(Math.max(...life))
    assert.deepEqual([h.boss,h.turn,h.energy,h.charge,first.opening.learned],[176,1,4,0,[]])
    assert.deepEqual([a.name,a.force,a.target,a.pending],['Falošný odraz',21,[slot],true])
    const {cards,copies}=start.puzzle,mark=cards.findIndex(c=>c.clock!==c.reflection)
    assert.deepEqual([cards.length,copies,cards[mark].reflection],[6,1,59])
    const real=cards.filter(c=>c.clock===c.reflection)
    assert.deepEqual(real.map(c=>c.face),h.hand)
    assert.deepEqual(real.map(c=>c.owner),order.slice(0,5).map(i=>Math.floor(i/3)))
    assert.ok(real.some(c=>c.face===cards[mark].face&&c.owner===cards[mark].owner))
    assert.equal(intent(identify(first.opening,[mark]).after).force,16)
    assert.equal(intent(identify(first.opening,[]).after).force,21)
    if(!reward)for(const id of team.filter(id=>prior.wins[7].participants.includes(id))){
     const own=deck.filter(c=>byId.get(c.id).heroId===id)
     assert.ok(own.every(c=>c.tier==='II')&&own.some(c=>c.slot!==c.key))
     stats.maxed++
    }
    stats.targets[slot]++
    stats[reward?.kind??'empty']++
    if(team.some(id=>prior.health[id].wound))stats.wounded++
    if(stats.orders%83===0&&(!reward||reward===choices[0])){
     assert.deepEqual(startHallucination(JSON.parse(JSON.stringify(record))),start)
     stats.restores++
    }
    visit?.(start,record)
   }
  }
 }
 assert.equal(routes.size,7)
 assert.ok(stats.maxed&&stats.II&&stats.NEW&&stats.wounded&&stats.targets.every(Boolean))
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkHallucination()))
