import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId,cardsForHero} from './b2-cards.mjs'
import {byId as heroes} from './b1-heroes.mjs'
import {resolveBossTurn} from './b3-abilities.mjs'
import * as model from './b4/sas.mjs'
import {queryCampaigns} from './b7-query-entry-check.mjs'
import {rules as queryRules} from './b7-query-entry.mjs'
import {queryLog,play,finish} from './b7-query-log.mjs'
import {settleQuery,replayQueryAttempts} from './b7-query-retry.mjs'
import {stepQueryFight} from './b7-query.mjs'
import {choose} from './b7-query-cards-check.mjs'
import {rules,prepareSas,startSas} from './b7-sas-entry.mjs'

const deals={
 47:[[6,4,1,2,3,8,5,7,0],2781536912],
 1027:[[5,7,8,3,4,1,2,0,6],1386903228],
 1028:[[1,7,0,8,2,4,3,5,6],614139067]
}
const reload=x=>JSON.parse(JSON.stringify(x))
function win(dashboard,team,reward,reverse=false){
 const log=queryLog({rules:queryRules,dashboard,team,reward})
 let s=replayQueryAttempts(log).attempts[0].initial
 const moves=[]
 while(s.outcome==='active'&&moves.length<768){
  const m=choose(s,reverse)
  s=stepQueryFight(s,m).state
  moves.push(m)
 }
 assert.equal(s.outcome,'win')
 return play(log,moves)
}

export function* sasCampaigns(){
 yield finish(queryLog(),'win')
 const routes=[...queryCampaigns()]
 const swap={kind:'NEW',key:'A',replace:'g'}
 for(const dashboard of routes.slice(0,7))yield win(dashboard,['aegis','ember','elixir'],swap)
 yield win(routes[0],['aurora','ember','aegis'],swap)
 yield win(routes[4],['volt','hex','elixir'],null)
 yield win(routes[7],['aegis','elixir','oracle'],{kind:'II',key:'A'})
 yield win(routes[8],['aegis','elixir','oracle'],{kind:'NEW',key:'A',replace:'v'})
 yield win(routes[9],['chronos','aegis','ember'],{kind:'NEW',key:'B',replace:'a'},true)
 yield win(routes[10],['aegis','ember','elixir'],{kind:'II',key:'A'},true)
}

// Rebuild physical slots in acquisition order, including the kitchen
// before a fourth reward that might replace its upgraded card.
function expectedDeck(prior,team,reward){
 const slots=team.flatMap(id=>cardsForHero(id).filter(c=>c.kind==='base').map(({id,key})=>({id,key,slot:key,tier:'I'})))
 for(const win of prior.wins){
  const order=win.kitchen?.choice??prior.claims.find(c=>c.after===win.boss)?.order
  if(!order?.cardId)continue
  const c=slots.find(c=>c.id===(order.replace??order.cardId))
  if(c)Object.assign(c,{id:order.cardId,key:byId.get(order.cardId).key,tier:order.tier??'II'})
 }
 const last=prior.wins.at(-1)
 if(reward){
  const target=slots.find(c=>c.key===(reward.replace??reward.key))
  const id=byId.get(target.id).heroId
  assert.ok(last.participants.includes(id))
  const card=cardsForHero(id).find(c=>c.key===reward.key)
  if(reward.kind==='II'){
   assert.equal(target.tier,'I')
   target.tier='II'
  }else{
   assert.equal(card.kind,'additional')
   Object.assign(target,{id:card.id,key:card.key,tier:'I'})
  }
 }else assert.ok(team.every(id=>!last.participants.includes(id)))
 return slots
}

function verify(entry,team,reward,prior,stats){
 const {first,deck,announcement,ticket,attempt}=entry
 const {heroes:h,opening}=first
 const last=prior.wins[4],[indices,rng]=deals[last.seed]
 assert.deepEqual([ticket.campaignNo,ticket.seed,ticket.boss,ticket.attempt],[prior.campaignNo,last.seed,6,1])
 assert.deepEqual(attempt.economy.wins,prior.wins)
 assert.deepEqual(attempt.economy.health,prior.health)
 assert.deepEqual(attempt.economy.claims.slice(0,prior.claims.length),prior.claims)
 assert.equal(attempt.economy.claims.length,prior.claims.length+Number(!!reward))
 if(reward)assert.equal(attempt.economy.claims.at(-1).after,5)
 const expected=expectedDeck(prior,team,reward)
 assert.deepEqual(deck,expected)
 assert.deepEqual([h.hand,h.pile,first.rng],[indices.slice(0,5).map(i=>expected[i].key),indices.slice(5).map(i=>expected[i].key),rng])
 const life=team.map(id=>prior.health[id].hp)
 const primary=life.indexOf(Math.max(...life))
 assert.deepEqual([h.boss,h.turn,h.energy,h.charge,opening.minions],[160,1,4,0,[0,0]])
 assert.deepEqual([opening.macro,opening.overflow,opening.merged,opening.fatal],[null,null,null,null])
 assert.deepEqual(h.team.map(t=>[t.id,t.hp,t.max]),team.map((id,i)=>[id,life[i],
  Math.ceil(heroes.get(id).maxHp*(prior.health[id].wound ? 0.75 : 1))]))
 assert.deepEqual([announcement.name,announcement.target,announcement.force,announcement.playerTargets],
  ['Opakovaný výpočet',[primary],13,['boss']])
 const reply=resolveBossTurn(h,model,opening)
 assert.deepEqual(reply.result.strike,announcement)
 assert.deepEqual(reply.result.loss,life.map((n,i)=>i===primary?Math.min(n,13):0))
 if(team.some(id=>prior.health[id].wound))stats.wounded++
 if(life.filter(n=>n===life[primary]).length>1)stats.ties++
 stats[reward?.kind??'empty']++
}

export function checkSas(visit){
 const stats={campaigns:0,orders:0,empty:0,II:0,NEW:0,reloads:0,ties:0,wounded:0}
 for(const query of sasCampaigns()){
  const {economy}=settleQuery(query)
  const stop=prepareSas(query)
  const alive=Object.values(economy.health).filter(h=>!h.down).length
  assert.equal(stop.teams.length,alive*(alive-1)*(alive-2)/6)
  stats.campaigns++
  for(const trio of stop.teams)for(const first of trio){
   const [b,c]=trio.filter(id=>id!==first)
   for(const team of [[first,b,c],[first,c,b]]){
    assert.ok(team.every(id=>!economy.health[id].down))
    const choices=stop.rewards(team)
    stats.orders++
    for(const reward of choices.length?choices:[null]){
     const entry=stop.start(team,reward)
     verify(entry,team,reward,economy,stats)
     const record={rules,query,team,reward}
     if(first===trio[0]&&team[1]===trio[1]&&(!reward||reward===choices[0])){
      assert.deepEqual(startSas(reload(record)),entry)
      stats.reloads++
     }
     visit?.(entry,record)
    }
   }
  }
 }
 assert.equal(stats.campaigns,14)
 assert.ok(stats.II&&stats.NEW&&stats.empty&&stats.ties&&stats.wounded)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkSas()))
