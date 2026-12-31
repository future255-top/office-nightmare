import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId as heroes} from './b1-heroes.mjs'
import {byId,cardsForHero} from './b2-cards.mjs'
import {sasCampaigns} from './b7-sas-entry-check.mjs'
import {rules as sasRules,startSas} from './b7-sas-entry.mjs'
import {sasBattle,stepSasFight} from './b7-sas.mjs'
import {choose} from './b7-sas-cards-check.mjs'
import {rules as logRules,settleSas} from './b7-sas-retry.mjs'
import {rules as kitchenRules} from './b7-second-kitchen.mjs'
import {meetingEntry} from './b7-meeting-fixture.mjs'
import {rules,prepareMeeting,startMeeting} from './b7-meeting-entry.mjs'

const deals={
 47:[[0,2,1,3,7,5,6,8,4],4125991479],
 1027:[[7,3,6,2,0,8,1,5,4],3080828619],
 1028:[[0,7,8,1,4,2,3,5,6],2772978748]
}
export function* meetingCampaigns(){
 yield meetingEntry().kitchen.sas
 const queries=[...sasCampaigns()]
 const extra=[[11,['chronos','aegis','hex'],{kind:'II',key:'A'}],
  [12,['aegis','elixir','oracle'],{kind:'II',key:'A'}],
  [13,['chronos','elixir','aurora'],{kind:'NEW',key:'E',replace:'t'}]]
 for(const [index,team,reward] of [...Array.from({length:7},(_,i)=>
  [i+1,['chronos','aegis','oracle'],{kind:'II',key:'v'}]),...extra]){
  const entry={rules:sasRules,query:queries[index],team,reward}
  const start=startSas(entry),moves=[]
  let s=sasBattle(start)
  while(s.outcome==='active'&&moves.length<512){
   const m=choose(s,false)
   moves.push(m)
   s=stepSasFight(s,m).state
  }
  assert.equal(s.outcome,'win')
  yield {rules:logRules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves}]}
 }
}

function expectedDeck(prior,team,choice){
 const slots=team.flatMap(id=>cardsForHero(id).filter(c=>c.kind==='base')
  .map(({id,key})=>({id,key,slot:key,tier:'I'})))
 for(const win of prior.wins){
  const order=win.boss===6?choice:win.kitchen?.choice??prior.claims.find(c=>c.after===win.boss)?.order
  if(!order?.cardId)continue
  const c=slots.find(c=>c.id===(order.replace??order.cardId))
  if(c)Object.assign(c,{id:order.cardId,key:byId.get(order.cardId).key,tier:order.tier??'II'})
 }
 return slots
}
export function checkMeeting(visit){
 const stats={campaigns:0,teams:0,heal:0,II:0,wounded:0,changed:0,restores:0,targets:[0,0,0]}
 const routes=new Set()
 for(const sas of meetingCampaigns()){
  const stop=prepareMeeting(sas),prior=settleSas(sas).economy
  const seed=prior.wins[5].seed,[positions,rng]=deals[seed]
  stats.campaigns++
  assert.equal(stop.teams.length,84)
  for(const trio of stop.teams)for(const first of trio){
   const [b,c]=trio.filter(id=>id!==first)
   for(const team of [[first,b,c],[first,c,b]]){
    stats.teams++
    for(const choice of stop.choices(team)){
     const start=stop.start(team,choice),{ticket,attempt,announcement:a,deck}=start
     const {heroes:h,opening:o}=start.first
     const record={rules,kitchen:{rules:kitchenRules,sas,team,choice}}
     routes.add(start.route[0])
     assert.deepEqual([ticket.seed,ticket.boss,ticket.attempt],[seed,7,1])
     assert.deepEqual(attempt.economy.claims,prior.claims)
     assert.deepEqual(attempt.economy.wins.slice(0,5),prior.wins.slice(0,5))
     assert.deepEqual(attempt.economy.wins[5].kitchen,{team,choice})
     assert.deepEqual(deck,expectedDeck(prior,team,choice))
     assert.deepEqual([h.hand,h.pile,start.first.rng],[positions.slice(0,5).map(i=>deck[i].key),
      positions.slice(5).map(i=>deck[i].key),rng])
     const rest=choice.kind==='heal'
     assert.deepEqual(h.team,team.map(id=>{
      const max=heroes.get(id).maxHp,p=prior.health[id]
      assert.ok(rest||!p.down)
      return {id,shield:0,hp:rest?max:p.hp,max:!rest&&p.wound?Math.ceil(max*.75):max}
     }))
     const life=h.team.map(t=>t.hp),target=life.indexOf(Math.max(...life))
     assert.deepEqual([h.energy,h.charge,h.boss,o.spoke,o.swapped,o.discussionBonus],[4,0,152,[],null,0])
     assert.deepEqual([a.name,a.force,a.target,a.needed,a.upcoming],
      ['Tichý súhlas',14,[target],2,['Zamietnutá námietka','Povinná účasť']])
     stats.targets[target]++
     stats[choice.kind]++
     if(deck.some(c=>c.key!==c.slot))stats.changed++
     if(!rest&&team.some(id=>prior.health[id].wound))stats.wounded++
     if(stats.teams%53===1){
      assert.deepEqual(startMeeting(JSON.parse(JSON.stringify(record))),start)
      stats.restores++
     }
     visit?.(start,record,team.every((id,i)=>trio[i]===id))
    }
   }
  }
 }
 assert.equal(routes.size,7)
 assert.ok(stats.wounded&&stats.changed&&stats.targets.every(Boolean))
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkMeeting()))
