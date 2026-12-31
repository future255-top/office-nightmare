import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {isDeepStrictEqual as same} from 'node:util'
import {auditorLog,finish,append} from './b7-auditor-log.mjs'
import {auditorPlan,auditorTurn,confirmAuditorMove} from './b7-auditor-turn.mjs'
import {replayAuditorAttempts as read} from './b7-auditor-retry.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
export function checkPlans(){
 const stats={logs:0,actions:0,choices:0,rejected:0,nonactive:0}
 const start=auditorLog(),lost=finish(start,'loss')
 const paused=append(append(append(lost,'challenges'),'select',{boss:7}),'resume')
 for(const record of [finish(start,'win'),finish(start,'draw'),finish(start,'loss'),
  finish(append(paused,'retry'),'win')]){
  let s=auditorLog(record.entry)
  for(const event of record.events){
   if(event.type!=='play'){
    const view=auditorPlan(s)
    assert.deepEqual([view.cursor,view.history,view.choices],[null,null,[]])
    stats.nonactive++
    s.events.push(event)
    continue
   }
   for(const action of event.moves){
    const legacy=auditorTurn(s),end=action[0]==='end'
    const plan=auditorPlan(reload(s),end?[]:[action])
    assert.deepEqual(plan.cursor,legacy.cursor)
    assert.deepEqual(plan.history.options.map(x=>x.move),legacy.choices.map(c=>c.forecast.move))
    const result=end?plan.baseline:plan.choices[0]
    const f=end?legacy.baseline:legacy.choices.find(t=>same(t.forecast.move,action)).forecast
    assert.deepEqual([result.outcome,result.hp,result.boss,result.stripped,result.counter],
     [f.outcome,f.team.map(t=>t.hp),f.boss,f.stripped,f.counter])
    stats.choices+=plan.history.options.length
    const next=confirmAuditorMove(s,plan.cursor,action)
    assert.throws(()=>confirmAuditorMove(next,plan.cursor,action))
    stats.actions++
    stats.rejected++
    s=next
   }
  }
  assert.deepEqual(read(reload(s)),read(record))
  stats.logs++
 }
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkPlans()))
