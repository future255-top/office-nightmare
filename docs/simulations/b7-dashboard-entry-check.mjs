import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {byId as heroes} from './b1-heroes.mjs'
import {byId,cardsForHero} from './b2-cards.mjs'
import {resolveBossTurn} from './b3-abilities.mjs'
import * as model from './b4/dashboard.mjs'
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {rules as entryRules} from './b7-inbox-entry.mjs'
import {inboxIntent,stepInboxFight} from './b7-inbox.mjs'
import {decision} from './b7-inbox-fight-check.mjs'
import {inboxLog,winInbox} from './b7-inbox-fixture.mjs'
import {visitRules,replayInboxAttempts,settleInbox} from './b7-inbox-retry.mjs'
import {rules as kitchenRules} from './b7-kitchen.mjs'
import {rules,prepareDashboard,startDashboard} from './b7-dashboard-entry.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
// Freeze the K1.4 positions, independently of any card or lineup change.
const deals={
 47:[[6,7,3,4,1,5,8,2,0],3558666912],
 1027:[[7,4,5,3,8,0,6,1,2],1778818124],
 1028:[[2,5,7,8,6,1,4,0,3],3652763179]
}

// Reproduce the extra campaigns without injecting a win, party HP or a deck.
export function extraWin(args,team,reward,limit){
 const entry={rules:entryRules,keeper:keeperLog(...args),team,reward}
 const log={rules:visitRules,entry,events:[]}
 const {ticket,attempts}=replayInboxAttempts(log)
 const moves=[]
 let s=attempts[0].initial
 while(s.outcome==='active'&&moves.length<256){
  const move=decision(s,inboxIntent(s),limit)
  moves.push(move)
  s=stepInboxFight(s,move).state
 }
 assert.equal(s.outcome,'win')
 log.events.push({type:'play',ticket,from:0,moves})
 return log
}

function expectedDeck(team,claims,choice){
 const slots=team.flatMap(id=>cardsForHero(id).filter(c=>c.kind==='base')
  .map(({key,id})=>({slot:key,id,key,tier:'I'})))
 for(const {order} of claims){
  const card=slots.find(c=>c.id===(order.replace??order.cardId))
  if(card)Object.assign(card,{id:order.cardId,key:byId.get(order.cardId).key,tier:order.tier})
 }
 if(choice.kind==='II')slots.find(c=>c.id===choice.cardId).tier='II'
 return slots
}

function verify(entry,prior,team,choice,stats){
 const {first,announcement,deck,ticket,attempt}=entry
 const {heroes:h,opening}=first
 const seed=prior.wins[2].seed,[positions,rng]=deals[seed]
 const expected=expectedDeck(team,prior.claims,choice)
 assert.deepEqual(deck,expected)
 assert.deepEqual([ticket.campaignNo,ticket.seed,ticket.boss,ticket.attempt],[prior.campaignNo,seed,4,1])
 assert.deepEqual(attempt.economy.wins[2].kitchen,{team,choice})
 assert.deepEqual(attempt.economy.claims,prior.claims)
 assert.deepEqual([...attempt.entry.board.hand,...attempt.entry.board.pile],positions.map(i=>expected[i].slot))
 assert.deepEqual([h.hand,h.pile,first.rng],[positions.slice(0,5).map(i=>expected[i].key),
  positions.slice(5).map(i=>expected[i].key),rng])
 const rest=choice.kind==='heal'
 const vitals=team.map(id=>{
  const {wound,hp,down}=prior.health[id],max=heroes.get(id).maxHp
  assert.ok(rest||!down)
  return {id,hp:rest?max:hp,max:!rest&&wound?Math.ceil(3*max/4):max,shield:0}
 })
 assert.deepEqual(h.team,vitals)
 const life=vitals.map(h=>h.hp)
 assert.deepEqual([h.boss,h.maxBoss,h.ward,h.turn,h.energy,h.charge,first.discard],[150,150,4,1,4,0,[]])
 assert.deepEqual([opening.crystals,opening.ward,opening.openingLife],[{filter:8,dax:8},4,life])
 const target=life.indexOf(Math.max(...life))
 assert.deepEqual([announcement.name,announcement.force,announcement.target,announcement.playerTargets],
  ['Filter ohrozených',20,[target],['boss','filter','dax']])
 const reply=resolveBossTurn(h,model,opening)
 assert.deepEqual(reply.result.strike,announcement)
 assert.deepEqual(reply.heroes.team.map(h=>h.hp),life.map((n,i)=>i===target?Math.max(0,n-20):n))
 assert.deepEqual([reply.heroes.ward,reply.opening.turn,reply.opening.crystals],[4,2,{filter:8,dax:8}])
 if(life.filter(n=>n===life[target]).length>1)stats.ties++
 if(expected.some(c=>c.slot!==c.key))stats.swaps++
 if(rest)stats.heal++
 else stats.upgrades++
 stats.targets[target]++
}

export function checkDashboard(visit){
 const stats={campaigns:0,orders:0,heal:0,upgrades:0,swaps:0,ties:0,targets:[0,0,0],reloads:0}
 const logs=[
  ...rescuable.map(id=>winInbox(inboxLog(id))),
  extraWin([47,'Aurora',0,'+g'],['chronos','aegis','aurora'],{kind:'NEW',key:'A',replace:'v'},2),
  extraWin([47,'Elixir',0,'+g'],['chronos','aegis','elixir'],{kind:'NEW',key:'A',replace:'g'},1),
  extraWin([1027,'Elixir',2,'+v'],['aegis','elixir','oracle'],{kind:'II',key:'d'},0),
  extraWin([1028,'Elixir',3,'*g'],['aegis','ember','elixir'],{kind:'II',key:'v'},1)
 ]
 for(const inbox of logs){
  const {economy}=settleInbox(inbox),stop=prepareDashboard(inbox)
  stats.campaigns++
  for(const trio of stop.teams)for(const first of trio){
   const [b,c]=trio.filter(id=>id!==first)
   for(const team of [[first,b,c],[first,c,b]]){
    stats.orders++
    const options=stop.choices(team)
    for(const choice of options){
     const result=stop.start(team,choice)
     verify(result,economy,team,choice,stats)
     visit?.(result,{rules,kitchen:{rules:kitchenRules,inbox,team,choice}})
     if(first===trio[0]&&team[1]===trio[1]&&options.indexOf(choice)<2){
      const record={rules,kitchen:{rules:kitchenRules,inbox,team,choice}}
      assert.deepEqual(startDashboard(reload(record)),result)
      stats.reloads++
     }
    }
   }
  }
 }
 assert.equal(stats.orders,120*logs.length)
 assert.equal(stats.heal,stats.orders)
 assert.deepEqual([stats.upgrades,stats.swaps,stats.ties,stats.reloads],[1002,642,78,275])
 assert.deepEqual(stats.targets,[800,774,748])
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkDashboard(),null,2))
