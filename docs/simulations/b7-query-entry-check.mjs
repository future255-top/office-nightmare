import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {FIRST_RESCUES} from './b1-routes.mjs'
import {byId,cardsForHero} from './b2-cards.mjs'
import {resolveBossTurn} from './b3-abilities.mjs'
import * as query from './b4/query.mjs'
import {inboxLog,winInbox} from './b7-inbox-fixture.mjs'
import {extraWin} from './b7-dashboard-entry-check.mjs'
import {dashboardLog,finish,play} from './b7-dashboard-log.mjs'
import {replayDashboardAttempts,settleDashboard} from './b7-dashboard-retry.mjs'
import {targets,choose} from './b7-dashboard-cycle-check.mjs'
import {stepDashboardFight} from './b7-dashboard.mjs'
import {rules,prepareQuery,startQuery} from './b7-query-entry.mjs'

const deals={
 47:[[1,6,7,2,4,8,0,3,5],428890919],
 1027:[[8,6,3,0,1,7,5,2,4],1873834555],
 1028:[[4,1,8,5,6,3,2,0,7],2769363404]
}
const reload=x=>JSON.parse(JSON.stringify(x))
function win(inbox,team,cardId,order){
 const log=dashboardLog(),moves=[]
 Object.assign(log.entry.kitchen,{inbox,team,choice:cardId?{kind:'II',cardId}:{kind:'heal'}})
 let s=replayDashboardAttempts(log).attempts[0].initial
 while(s.outcome==='active'&&moves.length<512){
  const m=choose(s,targets[order])
  moves.push(m)
  s=stepDashboardFight(s,m).state
 }
 assert.equal(s.outcome,'win')
 return play(log,moves)
}

export function* queryCampaigns(){
 for(const id of FIRST_RESCUES){
  const log=dashboardLog()
  log.entry.kitchen.inbox=winInbox(inboxLog(id[0].toUpperCase()+id.slice(1)))
  yield finish(log,'win')
 }
 const a=extraWin([47,'Aurora',0,'+g'],['chronos','aegis','aurora'],{kind:'NEW',key:'A',replace:'v'},2)
 const b=extraWin([1027,'Elixir',2,'+v'],['aegis','elixir','oracle'],{kind:'II',key:'d'},0)
 const c=extraWin([1028,'Elixir',3,'*g'],['aegis','ember','elixir'],{kind:'II',key:'v'},1)
 yield win(a,['chronos','ember','aegis'],'chrono-rez',2)
 yield win(b,['aegis','chronos','ember'],'aegis-zaloha',1)
 yield win(c,['chronos','aegis','ember'],null,1)
 yield win(c,['chronos','aegis','oracle'],'aegis-duplicity',0)
}

function verify(entry,team,reward,prior,stats){
 const {first,deck,announcement,ticket,attempt}=entry
 const {heroes:h,opening}=first
 const last=prior.wins[3]
 const [indices,rng]=deals[last.seed]
 assert.deepEqual([ticket.campaignNo,ticket.seed,ticket.boss,ticket.attempt],[prior.campaignNo,last.seed,5,1])
 assert.deepEqual(attempt.economy.wins,prior.wins)
 assert.deepEqual(attempt.economy.health,prior.health)
 assert.deepEqual(attempt.economy.claims.slice(0,prior.claims.length),prior.claims)
 assert.equal(attempt.economy.claims.length,prior.claims.length+Number(!!reward))
 const expected=team.flatMap(id=>cardsForHero(id).filter(c=>c.kind==='base').map(({id,key})=>({id,key,slot:key,tier:'I'})))
 for(const {order} of prior.claims){
  const c=expected.find(c=>c.id===(order.replace??order.cardId))
  if(c)Object.assign(c,{id:order.cardId,key:byId.get(order.cardId).key,tier:order.tier})
 }
 const kitchen=prior.wins[2].kitchen.choice
 const upgraded=expected.find(c=>c.id===kitchen.cardId)
 if(upgraded)upgraded.tier='II'
 if(reward){
  const target=expected.find(c=>c.key===(reward.replace??reward.key))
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
  assert.equal(attempt.economy.claims.at(-1).after,4)
 }else assert.ok(team.every(id=>!last.participants.includes(id)))
 assert.deepEqual(deck,expected)
 assert.deepEqual([h.hand,h.pile,first.rng],[indices.slice(0,5).map(i=>expected[i].key),indices.slice(5).map(i=>expected[i].key),rng])
 const life=team.map(id=>prior.health[id].hp)
 const order=[0,1,2].sort((a,b)=>life[b]-life[a]||a-b)
 const pair=order.slice(0,2)
 assert.deepEqual([h.boss,h.turn,h.energy,h.charge,first.removed,first.actionLoss],[156,1,4,0,null,[]])
 assert.deepEqual(h.team.map(t=>[t.id,t.hp]),team.map((id,i)=>[id,life[i]]))
 assert.deepEqual([announcement.name,announcement.target,announcement.forces],
  ['INNER JOIN',pair,life.map((_,i)=>pair.includes(i)?11:0)])
 const reply=resolveBossTurn(h,query,opening)
 assert.deepEqual(reply.result.strike,announcement)
 assert.deepEqual(reply.result.loss,life.map((n,i)=>pair.includes(i)?Math.min(n,11):0))
 if(new Set(life).size<3)stats.ties++
 stats[reward?.kind??'empty']++
}

export function checkQuery(visit){
 const stats={campaigns:0,orders:0,empty:0,II:0,NEW:0,reloads:0,ties:0}
 for(const dashboard of queryCampaigns()){
  const {economy}=settleDashboard(dashboard)
  const stop=prepareQuery(dashboard)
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
     const record={rules,dashboard,team,reward}
     if(first===trio[0]&&team[1]===trio[1]&&(!reward||reward===choices[0])){
      assert.deepEqual(startQuery(reload(record)),entry)
      stats.reloads++
     }
     visit?.(entry,record)
    }
   }
  }
 }
 assert.equal(stats.campaigns,11)
 assert.ok(stats.II&&stats.NEW&&stats.empty&&stats.ties)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkQuery()))
