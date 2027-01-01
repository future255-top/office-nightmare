import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts,changeDifficulty,encounterScale} from '../live/contracts.mjs'
import {context,dealt,action,retryRun} from '../live/combat.mjs'
import {restoreAnnouncement} from '../live/keeper-phase.mjs'
import {hydraSteps} from '../live/replay.mjs'
const start=name=>p.next(p.next(p.choose(p.next(p.fresh(undefined,name)),'Elixir',47)))
function restore(st){
 const slots=new Map()
 const db={getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)}
 assert.ok(p.writeSave(db,st))
 const saved=p.readSave(db)
 assert.deepEqual(saved,JSON.parse(JSON.stringify(st)))
 return saved
}
function step(st,k){
 const frame=action(context(st.run),st.run.s,k)
 assert.ok(frame,k)
 return restore(p.saveTurn(st,{...st.run,s:frame.after}))
}
for(const [i,name] of contracts.entries()){
 test(name+' · both bosses and protected saves',()=>{
  let st=restore(start(name))
  const hp=[72,80,82][i],keeper=[122,136,140][i]
  assert.equal(st.run.s.boss,hp)
  assert.equal(st.run.s.before,hp)
  const hit=step(st,'end')
  assert.equal(st.run.s.life[0]-hit.run.s.life[0],[11,13,14][i])
  assert.deepEqual(retryRun(hit.run),st.run)
  assert.equal(p.saveTurn(st,{...st.run,difficulty:contracts[(i+1)%3]}),st)
  for(const k of [...hydraSteps,'d']){
   if(st.phase!=='hydra')break
   st=step(st,k)
  }
  assert.equal(st.phase,'03b')
  while(st.phase!=='prize1')st=restore(p.next(st))
  st=restore(p.next(p.commitReward(st,1,{key:'a',kind:'II'})))
  assert.equal(st.phase,'keeper')
  assert.equal(st.run.s.boss,keeper)
  const enemy=context(st.run).a
  const planned=enemy.intent(st.run.s)
  assert.equal(planned.force,[13,15,16][i])
  const next=step(st,'end')
  assert.deepEqual(next.run.s.life,st.run.s.life.map((hp,j)=>Math.max(0,hp-planned.forces[j])))
  assert.deepEqual(retryRun(next.run,st.pool).s,st.run.entry)
  assert.equal(next.lowest,name)
  assert.equal(next.claims.length,1)
  assert.equal(p.ready({...st,difficulty:'unknown'}),false)
  for(const before of [68,69]){
   const s={...next.run.s,before,boss:before}
   const repaired=restoreAnnouncement(s,encounterScale(name))
   assert.equal(repaired.late,before===68)
  }
 })
 test(name+' · absorption follows rounding and fire respects zero',()=>{
  const run=dealt(47,'Elixir',name),ctx=context(run)
  run.s.sh[0]=10
  const hit=action(ctx,run.s,'end')
  assert.equal(hit.after.life[0],48-([11,13,14][i]-10))
  const multi=action(ctx,hit.after,'end')
  assert.deepEqual(multi.intent.forces,Array(3).fill([7,8,8][i]))
  assert.deepEqual(action(ctx,multi.after,'end').intent.forces,[0,0,0])
 })
}
test('legacy deal and default rules unaffected across 100 seeds',()=>{
 for(let seed=1;seed<=100;seed++){
  const a=dealt(seed),b=dealt(seed,null,contracts[1])
  assert.deepEqual(a.s,b.s)
  assert.deepEqual(action(context(a),a.s,'end').after,action(context(b),b.s,'end').after)
  assert(!('difficulty' in a))
 }
})
test('C2 · no change outside idle room, preserve lowest',()=>{
 for(const visit of [1,2,3,4]){
  const st={phase:'room',visit,difficulty:contracts[2],lowest:contracts[2]}
  for(const phase of ['outside','intro','hydra','keeper','loss','retry'])
   assert.throws(()=>changeDifficulty({...st,phase},contracts[0]))
  assert.throws(()=>changeDifficulty({...st,active:'IN-1'},contracts[0]))
  assert.equal(changeDifficulty(st,contracts[2]),st)
  const easier=changeDifficulty(st,contracts[0])
  assert.equal(changeDifficulty(easier,contracts[2]).lowest,contracts[0])
  assert.equal(st.difficulty,contracts[2])
 }
 assert.throws(()=>p.fresh(undefined,'custom'))
})
