import test from 'node:test'
import assert from 'node:assert/strict'
import {load} from './fixtures7.mjs'
import {colleagues} from './team7.mjs'
import {choose7,fresh7} from './selector7.mjs'
for(const stage of [8,9]){
 test('BD78 · full rules, 3 × 100 unique replays B0'+stage,()=>{
  const data=load('validation7')[stage]
  const all=[0,1,2].flatMap(i=>load('samples'+i).filter(x=>x.stage===stage))
  assert.equal(data.unique,300)
  assert.deepEqual(data.contracts.map(d=>d.runs),[100,100,100])
  assert.equal(new Set(all.map(x=>JSON.stringify([x.i,x.team,x.hand,x.line]))).size,300)
  assert.equal(Object.keys(data.attacks).length,5)
  for(const id of Object.keys(colleagues))assert.ok(data.speakers[id]>0,id)
  for(const r of all){
   assert.ok(r.steps===r.line.length+1&&r.boss<=4&&r.teamLines<=2&&r.pairs<=1)
   assert.equal(r.duplicateMeaning+r.duplicateText,0)
   assert.equal(Object.values(r.reasons).reduce((a,b)=>a+b),r.steps)
  }
  assert.ok(data.groups.normal.both>=data.groups.normal.runs*.8)
  assert.ok(data.all.pairs>0&&data.all.pairs<=30)
  if(stage===9)assert.ok(data.accepted&&data.wonDeclined&&data.meaning.accepted)
 })
 // Independent pass over every original, persisted board. Match the session's output
 // even across interruptions. This does not turn a test projection into a receipt.
 test('BD78 · reproduce every offered line from the silent controls B0'+stage,()=>{
  for(let i=0;i<3;i++){
   const off=load('off'+i),on=load('pair'+i)
   let previous,state,fight
   for(const c of off.filter(c=>c.stage===stage&&c.frame)){
    const after=c.frame,reset=c.args[0]?.[0]==='retry'?'retry':null
    if(!after.last){
     state=fresh7(47+i+after.attempt)
     fight=on.fights.find(f=>f.stage===stage&&f.route===c.route&&f.attempt===after.attempt)
     previous=null
    }
    const r={stage,before:previous,after,move:after.last?.move,reset}
    const z=choose7(state,r,{blocked:after.battle.outcome==='win'})
    const step=JSON.parse(c.raw)[stage===8?'firewallLog':'auditorLog']?.events.length??0
    const saved=fight.log.find(l=>l.step===step)
    assert.deepEqual(z.lines,saved.lines)
    assert.equal(z.reason,saved.reason)
    state=z.state
    previous=after
   }
  }
 })
}
