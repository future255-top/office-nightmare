import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId as heroes} from './b1-heroes.mjs'
import {byId,cardsForHero} from './b2-cards.mjs'
import {meetingCampaigns} from './b7-meeting-entry-check.mjs'
import {rules as kitchenRules} from './b7-second-kitchen.mjs'
import {rules as meetingRules,prepareMeeting} from './b7-meeting-entry.mjs'
import {meetingBattle,stepMeetingFight} from './b7-meeting.mjs'
import {choose} from './b7-meeting-cards-check.mjs'
import {rules as logRules,settleMeeting} from './b7-meeting-retry.mjs'
import {auditorEntry} from './b7-auditor-fixture.mjs'
import {rules,prepareAuditor,startAuditor} from './b7-auditor-entry.mjs'

const deals={
 47:[[6,4,3,5,7,8,1,2,0],1041585280],
 1027:[[4,1,6,8,7,2,5,0,3],2965996332],
 1028:[[7,6,3,8,4,0,1,2,5],3331717451]
}
export function* auditorCampaigns(){
 yield auditorEntry().meeting
 let i=0
 for(const sas of meetingCampaigns()){
  const team=['chronos','aegis',i===10?'elixir':'ember']
  const choice=[4,7,13].includes(i)?{kind:'II',cardId:'aegis-sklad'}:
   i===10?{kind:'II',cardId:'elixir-korekcia'}:{kind:'heal'}
  const start=prepareMeeting(sas).start(team,choice)
  const entry={rules:meetingRules,kitchen:{rules:kitchenRules,sas,team,choice}},moves=[]
  let s=meetingBattle(start)
  while(s.outcome==='active'&&moves.length<512){
   const move=choose(s,false)
   moves.push(move)
   s=stepMeetingFight(s,move).state
  }
  assert.equal(s.outcome,'win')
  yield {rules:logRules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves}]}
  i++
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
  assert.ok(prior.wins[6].participants.includes(id))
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
export function checkAuditor(visit){
 const stats={campaigns:0,orders:0,II:0,NEW:0,empty:0,maxed:0,wounded:0,restores:0,targets:[0,0,0]}
 const routes=new Set()
 for(const meeting of auditorCampaigns()){
  const {economy:prior,route}=settleMeeting(meeting),stop=prepareAuditor(meeting)
  routes.add(route[0])
  stats.campaigns++
  const live=Object.values(prior.health).filter(t=>!t.down).length
  assert.equal(stop.teams.length,live*(live-1)*(live-2)/6)
  const seed=prior.wins[6].seed,[order,rng]=deals[seed]
  for(const trio of stop.teams)for(const team of [trio,[...trio].reverse()]){
   const choices=stop.rewards(team)
   stats.orders++
   for(const reward of choices.length?choices:[null]){
    const record={rules,meeting,team,reward},start=stop.start(team,reward)
    const {ticket,attempt,first,deck,announcement:a}=start
    const h=first.heroes
    assert.deepEqual([ticket.campaignNo,ticket.seed,ticket.boss,ticket.attempt],[prior.campaignNo,seed,8,1])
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
    assert.deepEqual([h.boss,h.turn,h.energy,h.charge,first.opening.recent,first.opening.findings],[168,1,4,0,[],0])
    assert.deepEqual([a.name,a.force,a.target,a.repeats],['Záznam o pochybení',16,[slot],0])
    if(!reward)for(const id of team.filter(id=>prior.wins[6].participants.includes(id))){
     const own=deck.filter(c=>byId.get(c.id).heroId===id)
     assert.ok(own.every(c=>c.tier==='II')&&own.some(c=>c.slot!==c.key))
     stats.maxed++
    }
    stats.targets[slot]++
    stats[reward?.kind??'empty']++
    if(team.some(id=>prior.health[id].wound))stats.wounded++
    if(stats.orders%83===0&&(!reward||reward===choices[0])){
     assert.deepEqual(startAuditor(JSON.parse(JSON.stringify(record))),start)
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
 console.log(JSON.stringify(checkAuditor()))
