import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {queryTurn,confirmQueryMove as confirm} from './b7-query-turn.mjs'
import {queryLog,append,finish} from './b7-query-log.mjs'
import {sasCampaigns} from './b7-sas-entry-check.mjs'
import {replayQueryAttempts,settleQuery} from './b7-query-retry.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
export function checkTurns(){
 const stats={logs:0,moves:0,ends:0,ultimates:0,rejected:0,wins:0,draws:0,losses:0}
 const start=queryLog(),lost=finish(start,'loss')
 const paused=append(append(append(append(lost,'challenges'),'select',{boss:2}),'menu'),'resume')
 const retry=append(paused,'retry')
 const revised=append(paused,'revise',{team:['oracle','hex','aurora'],reward:null})
 function verify(log){
  let replay=queryLog(log.entry)
  for(const event of log.events){
   if(event.type!=='play'){
    replay.events.push(event)
    continue
   }
   for(const action of event.moves){
    const view=queryTurn(reload(replay))
    assert.equal(view.phase,'active')
    if(action[0]==='end')stats.ends++
    else{
     assert.ok(view.choices.some(c=>JSON.stringify(c.forecast.move)===JSON.stringify(action)))
     if(action[0].startsWith('!'))stats.ultimates++
    }
    const before=JSON.stringify(replay),original=replay
    replay=confirm(replay,reload(view.cursor),action)
    assert.equal(JSON.stringify(original),before)
    assert.throws(()=>confirm(replay,view.cursor,action))
    stats.rejected++
    stats.moves++
   }
  }
  const expected=replayQueryAttempts(log)
  assert.deepEqual(replayQueryAttempts(reload(replay)),expected)
  const outcome=expected.attempts.at(-1).final.outcome
  if(outcome==='win'){
   assert.deepEqual(settleQuery(replay),settleQuery(log))
   stats.wins++
  }
  if(outcome==='loss')stats.losses++
  stats.draws+=expected.attempts.filter(a=>a.final.outcome==='draw').length
  stats.logs++
 }
 for(const campaign of sasCampaigns())verify(campaign)
 verify(lost)
 verify(finish(retry,'win'))
 verify(finish(finish(start,'draw'),'win'))
 verify(revised)
 assert.deepEqual([stats.logs,stats.wins,stats.draws,stats.losses],[18,16,1,1])
 assert.equal(stats.moves,stats.rejected)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkTurns()))
