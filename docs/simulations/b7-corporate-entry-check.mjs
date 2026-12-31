import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId,cardsForHero} from './b2-cards.mjs'
import {byId as heroes} from './b1-heroes.mjs'
import {hallucinationCampaigns} from './b7-hallucination-entry-check.mjs'
import {prepareHallucination,rules as hallucinationRules} from './b7-hallucination-entry.mjs'
import {stepHallucinationFight,hallucinationBattle} from './b7-hallucination.mjs'
import {choose} from './b7-hallucination-cards-check.mjs'
import {hallucinationLog,finish} from './b7-hallucination-log.mjs'
import {settleHallucination} from './b7-hallucination-retry.mjs'
import {rules as kitchenRules} from './b7-third-kitchen.mjs'
import {prepareCorporate,startCorporate,rules} from './b7-corporate-entry.mjs'

// Fixed physical positions, independent of the card occupying each slot.
const deals={
 47:[[2,5,7,6,8,0,1,4,3],1511786608],
 1028:[[2,1,7,0,4,3,8,5,6],4100185051]
}
const plans=[
 [3,['elixir','aegis','chronos'],{'kind':'II','key':'u'}],
 [4,['aegis','ember','hex'],{'kind':'II','key':'d'}],
 [5,['aegis','ember','hex'],null],
 [6,['chronos','aegis','oracle'],null],
 [7,['aurora','elixir','aegis'],{'kind':'II','key':'d'}],
 [8,['aegis','ember','volt'],{'kind':'II','key':'Volt-1'}],
 [9,['chronos','aegis','hex'],null],
 [10,['aegis','ember','hex'],{'kind':'II','key':'d'}],
 [11,['chronos','aegis','nexus'],{'kind':'II','key':'u'}],
 [12,['chronos','aegis','volt'],{'kind':'II','key':'A'}],
 [13,['aegis','elixir','aurora'],{'kind':'II','key':'t'}],
 [15,['chronos','aegis','ember'],null],
 [16,['chronos','aegis','elixir'],{'kind':'NEW','key':'B','replace':'r'}]
]
export function* corporateCampaigns(){
 yield finish(hallucinationLog(),'win')
 const campaigns=[...hallucinationCampaigns()]
 for(const [index,team,reward] of plans){
  const auditor=campaigns[index],moves=[]
  const start=prepareHallucination(auditor).start(team,reward)
  let s=hallucinationBattle(start)
  while(s.outcome==='active'&&moves.length<1024){
   const action=choose(s,false)
   moves.push(action)
   s=stepHallucinationFight(s,action).state
  }
  assert.equal(s.outcome,'win')
  const entry={rules:hallucinationRules,auditor,team,reward}
  yield {...hallucinationLog(entry),events:[{type:'play',ticket:start.ticket,from:0,moves}]}
 }
}

function deckFromHistory(team,prior,choice){
 const slots=team.flatMap(id=>cardsForHero(id).filter(c=>c.kind==='base')
  .map(({key,id})=>({slot:key,key,id,tier:'I'})))
 for(const win of prior.wins){
  const order=win.boss===9?choice:win.kitchen?.choice??prior.claims.find(c=>c.after===win.boss)?.order
  if(!order?.cardId)continue
  const slot=slots.find(c=>c.id===(order.replace??order.cardId))
  if(slot)Object.assign(slot,{id:order.cardId,key:byId.get(order.cardId).key,tier:order.tier??'II'})
 }
 return slots
}

export function checkCorporate(visit){
 const stats={campaigns:0,entries:0,rest:0,upgrade:0,wounded:0,ties:0,reloads:0}
 const routes=new Set()
 for(const hallucination of corporateCampaigns()){
  routes.add(settleHallucination(hallucination).route[0])
  const prior=settleHallucination(hallucination).economy,stop=prepareCorporate(hallucination)
  stats.campaigns++
  assert.equal(stop.teams.length,120)
  let i=0
  for(const trio of stop.teams)for(const team of [trio,[...trio].reverse()]){
   for(const choice of stop.choices(team)){
    const start=stop.start(team,choice),{ticket,first,deck,announcement:a,attempt}=start
    const record={rules,kitchen:{rules:kitchenRules,hallucination,team,choice}}
    const h=first.heroes,o=first.opening,heal=choice.kind==='heal'
    const seed=prior.wins[8].seed,[order,rng]=deals[seed]
    assert.deepEqual([ticket.campaignNo,ticket.seed,ticket.boss,ticket.attempt],[prior.campaignNo,seed,10,1])
    assert.deepEqual(attempt.economy.claims,prior.claims)
    assert.deepEqual(attempt.economy.wins.slice(0,8),prior.wins.slice(0,8))
    assert.deepEqual(attempt.economy.wins[8].kitchen,{team,choice})
    const slots=deckFromHistory(team,prior,choice)
    assert.deepEqual(deck,slots)
    const keys=order.map(j=>slots[j].key)
    assert.deepEqual([h.hand,h.pile,first.rng],[keys.slice(0,5),keys.slice(5),rng])
    const health=team.map(id=>{
     const max=heroes.get(id).maxHp,p=prior.health[id]
     return [id,heal?max:p.hp,!heal&&p.wound?Math.ceil(max*0.75):max]
    })
    assert.deepEqual(h.team.map(t=>[t.id,t.hp,t.max]),health)
    const life=health.map(t=>t[1]),target=life.indexOf(Math.max(...life))
    assert.deepEqual([h.boss,h.turn,h.energy,h.charge,o.record,o.kpi,o.finalTurn],[192,1,4,0,null,0,null])
    assert.deepEqual([a.name,a.target,a.force,a.record,a.phase],['Ľudská chyba',[target],18,target,1])
    if(life.filter(x=>x===life[target]).length>1)stats.ties++
    if(!heal&&team.some(id=>prior.health[id].wound))stats.wounded++
    stats.entries++
    stats[heal?'rest':'upgrade']++
    if(i++%67===0){
     assert.deepEqual(startCorporate(JSON.parse(JSON.stringify(record))),start)
     stats.reloads++
    }
    visit?.(start,record)
   }
  }
 }
 assert.equal(routes.size,7)
 assert.equal(stats.rest,14*120*2)
 assert.ok(stats.wounded&&stats.ties&&stats.upgrade)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkCorporate()))
