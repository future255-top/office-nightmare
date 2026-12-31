import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {isDeepStrictEqual as same} from 'node:util'
import {auditorLog,finish,append} from './b7-auditor-log.mjs'
import {auditorTurn,confirmAuditorMove} from './b7-auditor-turn.mjs'
import {replayAuditorAttempts} from './b7-auditor-retry.mjs'

export function checkTurns(){
 const stats={logs:0,moves:0,choices:0,rejected:0}
 const start=auditorLog()
 for(const log of [finish(start,'win'),finish(start,'draw'),finish(start,'loss'),
  finish(append(finish(start,'loss'),'retry'),'win')]){
  let s=auditorLog(log.entry)
  for(const event of log.events){
   if(event.type!=='play'){
    s.events.push(event)
    continue
   }
   for(const action of event.moves){
    const {cursor,baseline,choices}=auditorTurn(s)
    assert.ok([baseline,...choices.map(c=>c.forecast)].some(f=>same(f.move,action)))
    stats.choices+=choices.length
    const next=confirmAuditorMove(s,cursor,action)
    assert.throws(()=>confirmAuditorMove(next,cursor,action))
    stats.rejected++
    s=next
    stats.moves++
   }
  }
  assert.deepEqual(replayAuditorAttempts(s),replayAuditorAttempts(log))
  stats.logs++
 }
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkTurns()))
