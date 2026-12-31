// Fixed alternatives after a real first defeat. A second attempt is a
// separate branch, never a sequence that chooses the best observed result.
import assert from 'node:assert/strict'
import {isDeepStrictEqual as same} from 'node:util'
import {pathToFileURL} from 'node:url'
import {average,defender} from '../b8/strategies.mjs'
import {party} from '../b7-trio.mjs'
import {rules as fightRules} from '../b7-keeper.mjs'
import {rules,replayAttempts} from '../b7-keeper-retry.mjs'
import {samples,opening,select,checked,totals,validateSeeds} from './sample.mjs'

const reward={kind:'II',key:'a'}
const alternatives=[
 ['repeat',average,party,reward],
 ['defend',defender,party,reward],
 ['exchangeA',average,party,{kind:'NEW',replace:'a',key:'B'}],
 ['exchangeG',average,party,{kind:'NEW',replace:'g',key:'A'}],
 ['replaceAegis',average,party.with(0,'elixir'),reward],
 ['replaceEmber',average,party.with(2,'elixir'),reward]
]
const append=(log,event)=>({...log,events:[...log.events,event]})
const read=log=>replayAttempts(JSON.parse(JSON.stringify(log)))
const hp=s=>s.heroes.team.map(t=>t.hp)

// Resume only from the decision log. A victory books the second fight
// once. A draw immediately creates a fresh attempt and never counts as
// a defeat; a lost fight cannot heal, grant a claim or change the order.
function settle(log,opened,row){
 const {ticket,economy,attempts}=opened
 const {outcome,turns,life,actions,boss,record}=row
 if(outcome==='incomplete')throw Error('Nedokončený pokus '+ticket.seed)
 const played=append(log,{type:'play',ticket,from:0,moves:record.moves})
 const done=read(played)
 const {steps,final}=done.attempts[ticket.attempt-1]
 assert.deepEqual([final.outcome,final.heroes.turn,hp(final),steps.length,final.heroes.boss],
  [outcome,turns,life,actions,boss])
 assert.equal(done.phase,{win:'won',loss:'lost',draw:'active'}[outcome])
 assert.equal(done.economy.claims.length,1)
 assert.deepEqual(done.economy.wins.map(w=>w.boss),outcome==='win'?[1,2]:[1])
 if(outcome==='win'){
  assert.deepEqual(done.economy.wins[1].participants,record.entry.team)
  assert.equal(done.ticket,null)
 }else assert.deepEqual(done.economy,economy)
 if(outcome==='draw'){
  assert.equal(done.ticket.attempt,ticket.attempt+1)
  assert.deepEqual(done.attempts.at(-1),attempts.at(-1))
 }
 return {log:played,done}
}

// checked() independently reconstructs both v21 fights, including the
// chosen reward and team. B5 owns retry, revision, costs and recovery.
export function firstAttempt(entry){
 return replayFirst(checked(entry,average))
}
export function replayFirst(row){
 assert.equal(row.record.rules,fightRules)
 const log={rules,campaignNo:1,entry:row.record.entry,events:[]}
 const opened=read(log)
 return {row,opened,...settle(log,opened,row)}
}

function second(first,entry,player,repeat){
 const {team,reward}=entry
 const {log,done:{ticket,economy}}=first
 const revise=!same(team,log.entry.team)||!same(reward,log.entry.reward)
 const change=revise?{type:'revise',ticket,team,reward}:{type:'retry',ticket}
 const next=append(log,change),opened=read(next)
 assert.equal(opened.ticket.attempt,2)
 if(revise){
  const fresh=read({...log,entry,events:[]})
  assert.deepEqual(opened.economy,fresh.economy)
  assert.deepEqual(opened.attempts[1],fresh.attempts[0])
 }else{
  assert.deepEqual(entry,log.entry)
  assert.deepEqual(opened.economy,economy)
  assert.deepEqual(opened.attempts[1],first.opened.attempts[0])
 }
 const row=repeat?first.row:checked(entry,player)
 const completed=settle(next,opened,row)
 if(repeat)assert.deepEqual(completed.done.attempts[1],completed.done.attempts[0])
 return {row,log:completed.log}
}

export function retries(seeds,emit=()=>{}){
 validateSeeds(seeds)
 const firstRows=[],losses=[],branches=alternatives.map(()=>[])
 for(const seed of seeds){
  const {groups}=opening(seed)
  const first=firstAttempt(select(groups,party,reward))
  firstRows.push(first.row)
  const logs={}
  if(first.done.phase==='lost'){
   losses.push(seed)
   for(const [i,[id,player,team,prize]] of alternatives.entries()){
    const entry=select(groups,team,prize)
    const result=second(first,entry,player,id==='repeat')
    branches[i].push(result.row)
    logs[id]=result.log
   }
  }
  emit(structuredClone({seed,first:first.log,branches:logs}))
 }
 const baseline=totals(firstRows)
 const variants=alternatives.map(([id,player,team,prize],i)=>{
  const rows=branches[i],summary=totals(rows)
  assert.equal(summary.fights,baseline.loss)
  return {id,combat:[player.id,player.version],team:[...team],reward:{...prize},...summary,
   wonInTwo:baseline.win+summary.win,recovered:losses.filter((_,k)=>rows[k].outcome==='win')}
 })
 return {format:'B8.2f/1',rules,hydra:[average.id,average.version],rescue:'elixir',
  first:{team:[...party],reward:{...reward},...baseline},seeds:[...seeds],losses,variants}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const all={}
 for(const [sample,seeds] of Object.entries(samples)){
  all[sample]=retries(seeds,process.argv.includes('--records')?
   row=>console.log(JSON.stringify({sample,...row})):undefined)
 }
 console.log(process.argv.includes('--records')?JSON.stringify({report:all}):JSON.stringify(all,null,2))
}
