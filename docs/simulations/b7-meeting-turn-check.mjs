import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {isDeepStrictEqual as same} from 'node:util'
import {meetingLog,finish,append} from './b7-meeting-log.mjs'
import {meetingTurn,confirmMeetingMove} from './b7-meeting-turn.mjs'
import {replayMeetingAttempts} from './b7-meeting-retry.mjs'

export function checkTurns(){
 const stats={logs:0,moves:0,choices:0,rejected:0}
 const start=meetingLog()
 for(const log of [finish(start,'win'),finish(start,'draw'),finish(start,'loss'),
  finish(append(finish(start,'loss'),'retry'),'win')]){
  let s=meetingLog(log.entry)
  for(const event of log.events){
   if(event.type!=='play'){
    s.events.push(event)
    continue
   }
   for(const action of event.moves){
    const {cursor,baseline,choices}=meetingTurn(s)
    assert.ok([baseline,...choices.map(c=>c.forecast)].some(f=>same(f.move,action)))
    stats.choices+=choices.length
    const next=confirmMeetingMove(s,cursor,action)
    assert.throws(()=>confirmMeetingMove(next,cursor,action))
    stats.rejected++
    s=next
    stats.moves++
   }
  }
  assert.deepEqual(replayMeetingAttempts(s),replayMeetingAttempts(log))
  stats.logs++
 }
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkTurns()))
