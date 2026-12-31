import test from 'node:test'
import assert from 'node:assert/strict'
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {rules as entryRules,prepareInbox} from './b7-inbox-entry.mjs'
import {fightRules,inboxIntent,replayInbox,stepInboxFight} from './b7-inbox.mjs'
import {rules,replayInboxAttempts,inboxRewardsAfterLoss,previewInboxChange} from './b7-inbox-retry.mjs'
import {loseInbox} from './b7-inbox-retry-check.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const read=log=>replayInboxAttempts(reload(log))
const base=['aegis','chronos','ember']
const ii=key=>({kind:'II',key})
const swap={kind:'NEW',key:'B',replace:'r'}
const initial=(args=[47,'Elixir',0,'+g'],team=base,reward=ii('a'))=>({
 rules,entry:{rules:entryRules,keeper:keeperLog(...args),team,reward},events:[]
})
const append=(log,event)=>({...log,events:[...log.events,event]})
const retry=log=>append(log,{type:'retry',ticket:read(log).ticket})
const choose=(log,team,reward)=>({type:'revise',ticket:read(log).ticket,team,reward})
const party=s=>s.heroes.team.map(h=>[h.id,h.hp,h.max])

test('B7.2e · two defeats, a preview and two retries keep earlier wounds and both paid rewards',()=>{
 let log=initial([1028,'Elixir',3,'*g'],['aegis','ember','oracle'],ii('A'))
 const start=read(log),first=start.attempts[0]
 assert.deepEqual(party(first.initial),[['aegis',35,48],['ember',14,21],['oracle',30,30]])
 assert.equal(first.initial.deck.find(c=>c.slot==='g').key,'A')
 for(const n of [2,3]){
  const failed=loseInbox(log),lost=read(failed)
  assert.equal(lost.phase,'lost')
  assert.equal(lost.attempts.at(-1).final.outcome,'loss')
  assert.deepEqual(lost.economy,start.economy)
  assert.deepEqual(lost.economy.health.chronos,{hp:16,wound:true,down:true})
  const team=['elixir','ember','oracle']
  const preview=previewInboxChange(failed,choose(failed,team,ii('x')))
  assert.deepEqual(party(preview),[['elixir',22,34],['ember',14,21],['oracle',30,30]])
  assert.deepEqual(inboxIntent(preview).target,[2])
  preview.heroes.team[0].hp=0
  assert.deepEqual(read(failed),lost)
  log=retry(failed)
  const next=read(log)
  assert.equal(next.ticket.attempt,n)
  assert.deepEqual(next.attempts.at(-1),first)
  assert.deepEqual(next.economy,start.economy)
  assert.deepEqual(next.economy.claims.map(c=>c.after),[1,2])
 }
})

test('B7.2e · after two casualties neither a locked hero nor a resting one can displace the survivors',()=>{
 const team=['elixir','aegis','oracle']
 const log=loseInbox(initial([47,'Elixir',1,'+u'],team,ii('l')))
 const {ticket,economy}=read(log)
 assert.deepEqual(Object.keys(economy.health).filter(id=>economy.health[id].down),['chronos','ember'])
 for(const id of ['chronos','ember','hex','elixir']){
  const invalid=team.with(2,id)
  assert.throws(()=>inboxRewardsAfterLoss(log,ticket,invalid))
  assert.throws(()=>read(append(log,choose(log,invalid,ii('l')))))
 }
 const reversed=team.toReversed()
 assert.deepEqual(inboxRewardsAfterLoss(log,ticket,reversed),prepareInbox(log.entry.keeper).rewards(reversed))
 const revised=read(append(log,choose(log,reversed,ii('t'))))
 assert.deepEqual(revised.economy.health,economy.health)
 assert.deepEqual(revised.attempts[1].initial.heroes.team.map(t=>t.hp),[30,40,21])
})

test('B7.2e · swap, bench, restore and retry always derive from the same Keeper ending',()=>{
 const original=initial(),start=read(original)
 let log=original
 const cases=[
  [['ember','aegis','chronos'],swap,1],
  [['oracle','ember','elixir'],ii('w'),2],
  [base,ii('a'),0]
 ]
 for(const [team,reward,target] of cases){
  const lost=loseInbox(log),before=reload(lost)
  const event=choose(lost,team,reward)
  const preview=previewInboxChange(lost,event)
  assert.deepEqual(lost,before)
  log=append(lost,event)
  const result=read(log)
  const fresh=read({...original,entry:{...original.entry,team,reward}})
  assert.deepEqual(result.economy,fresh.economy)
  assert.deepEqual(result.economy.claims[0],start.economy.claims[0])
  assert.deepEqual(result.attempts.at(-1),fresh.attempts[0])
  assert.deepEqual(result.attempts.at(-1).initial,preview)
  assert.deepEqual(inboxIntent(preview).target,[target])
  assert.equal(preview.rng,366178839)
  if(reward===swap){
   assert.deepEqual(preview.heroes.hand,['B','u','w','d','a'])
   assert.deepEqual(preview.opening.openingHand.map(c=>c.owner),[2,2,0,1,2])
   assert.equal(preview.deck.find(c=>c.key==='g').tier,'II')
   const again=retry(loseInbox(log))
   assert.deepEqual(read(again).attempts.at(-1).initial,preview)
   log=again
  }
 }
 assert.deepEqual(read(log).economy,start.economy)
 assert.deepEqual(read(log).attempts.at(-1),start.attempts[0])
})

test('B7.2e · a resumed retry keeps the action offset and the exact hand after a spam discard',()=>{
 const log=retry(loseInbox(initial())),{ticket}=read(log)
 const moves=[['h'],['r'],['p'],['v',0],['w'],['end'],['discard',['g']],['a'],['!1'],['end']]
 const expected=replayInbox({rules:fightRules,entry:log.entry,moves})
 const play=(from,moves)=>({type:'play',ticket,from,moves})
 const whole=read(append(log,play(0,moves)))
 assert.deepEqual(whole.attempts[1],expected)
 for(let n=0;n<=moves.length;n++){
  const saved=n?append(log,play(0,moves.slice(0,n))):log
  const restored=read(saved).attempts[1].final
  assert.deepEqual(restored,n?expected.steps[n-1].state:expected.initial)
  const finish=moves.slice(n).reduce((s,m)=>stepInboxFight(s,m).state,restored)
  assert.deepEqual(finish,expected.final)
  if(n<moves.length)assert.deepEqual(read(append(saved,play(n,moves.slice(n)))),whole)
 }
})

test('B7.2e · reject injected results, stale tickets, duplicate moves and cross-campaign commands',()=>{
 const start=initial(),active=read(start),ticket=active.ticket
 const played={type:'play',ticket,from:0,moves:[['h']]}
 const lost=loseInbox(start),paused=read(lost)
 const decision=choose(lost,base,ii('a'))
 const revised=append(lost,decision)
 const before=reload(lost)
 for(const event of [decision,{type:'retry',ticket},{type:'win',ticket},{type:'loss',ticket},
  {...played,from:1},{...played,moves:[]},{...played,outcome:'win'},
  {...played,ticket:{...ticket,campaignNo:2}},{...played,ticket:start.entry.keeper.events[0].ticket}]){
  assert.throws(()=>read(append(start,event)))
 }
 assert.throws(()=>read(append(append(start,played),played)))
 assert.throws(()=>read(append(revised,played)))
 assert.throws(()=>read(append(revised,decision)))
 assert.throws(()=>read(append(lost,{...played,ticket:paused.ticket})))
 assert.throws(()=>read(append(lost,{type:'retry',ticket})))
 assert.throws(()=>read(append(lost,{type:'retry',ticket:paused.ticket,board:{}})))
 assert.throws(()=>inboxRewardsAfterLoss(start,ticket,base))
 assert.throws(()=>inboxRewardsAfterLoss(lost,ticket,base))
 assert.throws(()=>read({...lost,rules:fightRules}))
 for(const key of ['health','state','economy','team','ticket','wins','moves'])
  assert.throws(()=>read({...lost,[key]:{}}))
 assert.deepEqual(lost,before)
})

test('B7.2e · only the last reward is editable and it must be earned by the proposed trio',()=>{
 const lost=loseInbox(initial()),decision=choose(lost,base,ii('a'))
 const team=['oracle','ember','elixir']
 for(const invalid of [{...decision,team},{...decision,team,reward:ii('Oracle-0')},
  {...decision,reward:ii('g')},{...decision,reward:null},{...decision,reward:{...swap,replace:'v'}},
  {...decision,order:{}},{...decision,reward:{...ii('a'),cost:0}},{...decision,type:'preview'}]){
  assert.throws(()=>previewInboxChange(lost,invalid))
  assert.throws(()=>read(append(lost,invalid)))
 }
 const original=read(lost)
 const next=read(append(lost,{...decision,team,reward:ii('w')}))
 assert.deepEqual(next.economy.claims[0],original.economy.claims[0])
 assert.deepEqual(next.economy.wins,original.economy.wins)
 assert.equal(next.economy.claims.length,2)
 assert.equal(next.economy.points,original.economy.points)
})
