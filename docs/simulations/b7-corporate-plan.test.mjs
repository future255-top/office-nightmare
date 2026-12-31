import test from 'node:test'
import assert from 'node:assert/strict'
import {corporateLog,play,finish,append} from './b7-corporate-log.mjs'
import {toTurn29} from './b7-corporate-endings.mjs'
import {doorEntry,toDoor} from './b7-corporate-door-fixture.mjs'
import {corporatePlan as plan} from './b7-corporate-plan.mjs'
import {confirmCorporateMove as confirm} from './b7-corporate-turn.mjs'
import {replayCorporateAttempts as read} from './b7-corporate-retry.mjs'
import {completeCampaign} from './b7-corporate-win.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const log=corporateLog(),door=play(corporateLog(doorEntry()),toDoor)
const end=['end']
test('B7.9e1 · a door preview survives reload but cannot choose, skip or reuse a guard',()=>{
 const view=plan(reload(door)),copy=reload(door)
 assert.equal(view.baseline,null)
 assert.throws(()=>confirm(door,view.cursor,end))
 const shelter=view.door.actions.find(a=>a.move[0]==='Nox-2'&&a.move[1]===1)
 for(const order of ['before','after']){
  const predicted=shelter[order].find(p=>p.choice===1)
  const [first,second]=predicted.moves
  const next=reload(confirm(door,view.cursor,first)),preview=plan(next)
  assert.equal(!!preview.door,order==='before')
  assert.throws(()=>confirm(next,view.cursor,second))
  const ready=confirm(next,preview.cursor,second),now=plan(reload(ready))
  assert.equal(now.door,null)
  assert.deepEqual(now.baseline.team.map(t=>t.hp),predicted.hp)
  now.baseline.team[1].hp=99
  const done=read(confirm(ready,now.cursor,end)).attempts.at(-1).final
  assert.deepEqual(done.heroes.team.map(h=>h.hp),order==='before'?[2,0,17]:[2,3,17])
 }
 assert.deepEqual(door,copy)
})
test('B7.9e1 · the new cycle starts after the door with second-phase numbers',()=>{
 const starts=toTurn29.flatMap((m,i)=>m[0]==='end'?[i+1]:[])
 const turn=n=>plan(play(log,toTurn29.slice(0,starts[n-2])))
 assert.equal(turn(10).signature.current.force,25)
 const risk=turn(11).risk
 assert.deepEqual([risk.baseline.force,risk.baseline.loss],[21,[21,0,0]])
 const protocol=turn(12).protocol
 assert.deepEqual([protocol.baseline.missing,protocol.baseline.ward],[18,14])
 assert.ok(protocol.checked>0)
})
test('B7.9e1 · stale decisions stay invalid across challenges, retries, draws and revisions',()=>{
 const lost=finish(log,'loss'),list=append(lost,'challenges')
 const visit=append(list,'select',{boss:9}),back=append(visit,'resume')
 const won=finish(log,'win')
 for(const record of [lost,list,visit,back,won]){
  const {phase,...preview}=plan(reload(record))
  assert.notEqual(phase,'active')
  assert.deepEqual(preview,{cursor:null,baseline:null,choices:[],actions:[],covers:[],
   door:null,risk:null,signature:null,protocol:null})
 }
 const first=plan(log)
 for(const restart of [append(back,'retry'),finish(log,'draw'),
  append(lost,'revise',{choice:{kind:'heal'},team:['aegis','elixir','oracle']})]){
  const p=plan(reload(restart))
  assert.equal(p.cursor.ticket.attempt,2)
  assert.deepEqual(p.cursor.played,[])
  assert.throws(()=>confirm(restart,first.cursor,end))
  assert.deepEqual(p.baseline.team.map(t=>t.id),read(restart).attempts.at(-1).initial.heroes.team.map(t=>t.id))
 }
 assert.deepEqual(completeCampaign(reload(won)).finalTeam.map(t=>t.hp),[7,0,0])
})
