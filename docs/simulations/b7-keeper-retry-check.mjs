// Independent v21 trace for each failure, retry and revised decision.
// Never pass a reference board, result or HP to the simulator.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {teams,commitReward,next,saveTurn,eligible,offers} from '../../v2/campaign/path.mjs'
import {action,context,names,outcome,retryRun} from '../../v2/live/combat.mjs'
import {afterHydra,fight} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
import {loadModels} from './b4-turns.mjs'
import {checkKeeper,fightRecord} from './b7-keeper-fight-check.mjs'
import {rules,replayAttempts,previewChange} from './b7-keeper-retry.mjs'

const append=(log,event)=>({...log,events:[...log.events,event]})
const play=(log,ticket,moves)=>append(log,{type:'play',ticket,from:0,moves})
const reload=log=>JSON.parse(JSON.stringify(log))

function failure(run,hydra,model){
 const ctx=context(run),moves=[]
 let s=run.s
 while(outcome(s)==='active'&&moves.length<40){
  s=action(ctx,s,'end',0).after
  moves.push(['end',0])
 }
 assert.equal(outcome(s),'loss')
 const record=fightRecord(run,hydra.moves,moves)
 const first={rules,campaignNo:1,entry:record.entry,events:[]}
 const start=replayAttempts(first,model)
 const log=play(first,start.ticket,record.moves)
 const lost=replayAttempts(reload(log),model)
 assert.equal(lost.phase,'lost')
 assert.deepEqual(lost.economy,start.economy)
 checkKeeper(run,record,model,lost.attempts[0])
 const retried=retryRun({...run,s})
 assert.deepEqual(retried.s,run.s)
 return {log,ticket:lost.ticket,retried,economy:start.economy}
}

// v21 calculates recovery only on confirmation of its second reward.
// Compare the shared heroes by ID. An unplayable reserve has no v21 HP.
function checkWin(prize,run,record,ref,economy){
 const t=run.team
 const first=next(commitReward(prize,t,record.entry.reward))
 const second=next(next(saveTurn(first,{...run,s:ref.s})))
 assert.equal(second.phase,'prize2')
 const choice=eligible(second,t).flatMap(i=>offers(second,t,i)).find(c=>c.kind==='II')
 const finished=commitReward(second,t,choice)
 assert.equal(finished.phase,'done')
 assert.deepEqual(economy.wins[1].participants,record.entry.team)
 for(const name of finished.rescued)assert.ok(economy.health[name.toLowerCase()])
 for(const [i,{hp,wound}] of finished.pool.entries()){
  const id=names[i].toLowerCase(),slot=record.entry.team.indexOf(id)
  assert.deepEqual(economy.health[id],{hp,wound,down:slot>=0&&ref.s.life[slot]===0})
 }
}

function compareNext(failed,run,session,model,revise,stats){
 const {log,ticket}=failed
 const ref=fight(run)
 const record=fightRecord(run,session.hydra.moves,ref.moves)
 const {team,reward}=record.entry
 const choice=revise?{type:'revise',ticket,team,reward}:{type:'retry',ticket}
 const next=append(log,choice)
 const opened=replayAttempts(reload(next),model)
 assert.equal(opened.ticket.attempt,2)
 assert.equal(opened.economy.claims.length,1)
 if(revise){
  assert.deepEqual(opened.attempts[1].initial,previewChange(log,choice,model))
  const fresh=replayAttempts({...log,entry:record.entry,events:[]},model)
  assert.deepEqual(opened.economy,fresh.economy)
  stats.revisions++
  if(run.team!==failed.retried.team)stats.changedTeams++
  if(reward.kind==='NEW')stats.swaps++
 }else{
  assert.deepEqual(opened.attempts[1].initial,opened.attempts[0].initial)
  assert.deepEqual(opened.economy,failed.economy)
  stats.retries++
 }
 const done=replayAttempts(reload(play(next,opened.ticket,record.moves)),model)
 const final=checkKeeper(run,record,model,done.attempts[1])
 assert.equal(final.outcome,ref.result)
 assert.equal(done.phase,{win:'won',loss:'lost',draw:'active'}[ref.result])
 assert.equal(done.economy.claims.length,1)
 assert.deepEqual(done.economy.wins.map(w=>w.boss),ref.result==='win'?[1,2]:[1])
 if(ref.result==='win')checkWin(session.reward,run,record,ref,done.economy)
 else assert.deepEqual(done.economy,opened.economy)
 stats[ref.result]++
 stats.actions+=record.moves.length
}

export function compareRetries(model){
 const stats={retries:0,revisions:0,changedTeams:0,swaps:0,win:0,loss:0,draw:0,actions:0}
 for(const seed of [47,1027,1028])for(const rescue of rescuable){
  const session=afterHydra(seed,rescue,seed===47?'greedy':'firstTwo')
  const {hydra,reward}=session
  const groups=teams(reward).map(i=>Object.values(rewardEntries(reward,i).runs))
  for(const group of groups){
   for(const run of group){
    const failed=failure(run,hydra,model)
    compareNext(failed,failed.retried,session,model,false,stats)
    // v21 has no revision screen. Re-select each legal reward from the
    // same Hydra victory, once per starting trio, then replay that battle.
    if(run===group[0])for(const target of groups.flat())
     compareNext(failed,target,session,model,true,stats)
   }
  }
 }
 assert.deepEqual([stats.retries,stats.revisions,stats.changedTeams,stats.swaps],[391,567,176,267])
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [,model]=await loadModels()
 console.log(JSON.stringify(compareRetries(model),null,2))
}
