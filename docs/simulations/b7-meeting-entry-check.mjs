import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId,cardsForHero} from './b2-cards.mjs'
import {byId as heroes} from './b1-heroes.mjs'
import {sasCampaigns} from './b7-sas-entry-check.mjs'
import {prepareSas,rules as sasRules} from './b7-sas-entry.mjs'
import {stepSasFight,sasBattle} from './b7-sas.mjs'
import {choose} from './b7-sas-cards-check.mjs'
import {sasLog,play,finish} from './b7-sas-log.mjs'
import {settleSas} from './b7-sas-retry.mjs'
import {rules as kitchenRules} from './b7-second-kitchen.mjs'
import {prepareMeeting,startMeeting,rules} from './b7-meeting-entry.mjs'

// Fixed physical positions, independent of the card occupying each slot.
const deals={
 47:[[0,2,1,3,7,5,6,8,4],4125991479],
 1027:[[7,3,6,2,0,8,1,5,4],3080828619],
 1028:[[0,7,8,1,4,2,3,5,6],2772978748]
}
const plans=[
 [['chronos','aegis','elixir'],{kind:'NEW',key:'A',replace:'g'}],
 [['chronos','aegis','oracle'],{kind:'II',key:'v'}],
 [['chronos','oracle','volt'],null],
 [['chronos','aegis','aurora'],{kind:'II',key:'v'}],
 [['chronos','aegis','oracle'],{kind:'II',key:'v'}],
 [['chronos','oracle','volt'],null],
 [['chronos','aegis','aurora'],{kind:'II',key:'v'}],
 [['chronos','aegis','oracle'],{kind:'II',key:'v'}],
 [['chronos','aegis','ember'],{kind:'NEW',key:'C',replace:'p'}],
 [['aegis','elixir','aurora'],{kind:'NEW',key:'E',replace:'t'}],
 [['chronos','aegis','aurora'],{kind:'II',key:'d'}],
 [['chronos','aurora','volt'],null],
 [['aegis','elixir','aurora'],{kind:'II',key:'d'}],
 [['elixir','aurora','volt'],{kind:'NEW',key:'E',replace:'t'}]
]
export function* meetingCampaigns(){
 yield finish(sasLog(),'win')
 let index=0
 for(const query of sasCampaigns()){
  const [team,reward]=plans[index++],moves=[]
  let s=sasBattle(prepareSas(query).start(team,reward))
  while(s.outcome==='active'&&moves.length<1024){
   const action=choose(s,false)
   moves.push(action)
   s=stepSasFight(s,action).state
  }
  assert.equal(s.outcome,'win')
  yield play(sasLog({rules:sasRules,query,team,reward}),moves)
 }
 assert.equal(index,plans.length)
}

function deckFromHistory(team,prior,choice){
 const slots=team.flatMap(id=>cardsForHero(id).filter(c=>c.kind==='base')
  .map(({key,id})=>({slot:key,key,id,tier:'I'})))
 for(const win of prior.wins){
  const order=win.boss===6?choice:win.kitchen?.choice??prior.claims.find(c=>c.after===win.boss)?.order
  if(!order?.cardId)continue
  const slot=slots.find(c=>c.id===(order.replace??order.cardId))
  if(slot)Object.assign(slot,{id:order.cardId,key:byId.get(order.cardId).key,tier:order.tier??'II'})
 }
 return slots
}

export function checkMeeting(visit){
 const stats={campaigns:0,entries:0,rest:0,upgrade:0,wounded:0,ties:0,reloads:0}
 for(const sas of meetingCampaigns()){
  const prior=settleSas(sas).economy,stop=prepareMeeting(sas)
  stats.campaigns++
  assert.equal(stop.teams.length,84)
  let i=0
  for(const trio of stop.teams)for(const team of [trio,[...trio].reverse()]){
   for(const choice of stop.choices(team)){
    const start=stop.start(team,choice),{ticket,first,deck,announcement:a,attempt}=start
    const record={rules,kitchen:{rules:kitchenRules,sas,team,choice}}
    const h=first.heroes,o=first.opening,heal=choice.kind==='heal'
    const seed=prior.wins[5].seed,[order,rng]=deals[seed]
    assert.deepEqual([ticket.campaignNo,ticket.seed,ticket.boss,ticket.attempt],[prior.campaignNo,seed,7,1])
    assert.deepEqual(attempt.economy.claims,prior.claims)
    assert.deepEqual(attempt.economy.wins.slice(0,5),prior.wins.slice(0,5))
    assert.deepEqual(attempt.economy.wins[5].kitchen,{team,choice})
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
    assert.deepEqual([h.boss,h.turn,h.energy,h.charge,o.spoke,o.swapped,o.discussionBonus],[152,1,4,0,[],null,0])
    assert.deepEqual([a.name,a.target,a.force,a.needed,a.swapped,a.upcoming],
     ['Tichý súhlas',[target],14,2,true,['Zamietnutá námietka','Povinná účasť']])
    if(life.filter(x=>x===life[target]).length>1)stats.ties++
    if(!heal&&team.some(id=>prior.health[id].wound))stats.wounded++
    stats.entries++
    stats[heal?'rest':'upgrade']++
    if(i++%67===0){
     assert.deepEqual(startMeeting(JSON.parse(JSON.stringify(record))),start)
     stats.reloads++
    }
    visit?.(start,record)
   }
  }
 }
 assert.equal(stats.rest,15*84*2)
 assert.ok(stats.wounded&&stats.ties&&stats.upgrade)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkMeeting()))
