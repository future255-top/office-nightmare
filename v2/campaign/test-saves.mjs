// Q0.2. Only an isolated storage double and synthetic campaigns are used.
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {action,context,retryRun} from '../live/combat.mjs'
import {hydraSteps,keeperSteps,beforeKeeperDraw,testKeeper} from '../live/replay.mjs'

const main=p.checkpoint,copy=main+':backup',safe=p.safeCheckpoint
const json=x=>JSON.parse(JSON.stringify(x))
function memory(){
 const slots=new Map(),fail=new Set(),writes=[]
 return {
  slots,fail,writes,
  getItem:key=>slots.get(key)??null,
  setItem(key,value){
   if(fail.has(key))throw new Error('simulated storage failure')
   writes.push(key)
   slots.set(key,value)
  }
 }
}
const initial=(name='Elixir')=>p.next(p.next(p.choose(p.next(p.fresh()),name,47)))
const point=db=>JSON.parse(db.getItem(safe))
function save(db,state){
 assert(p.writeSave(db,state))
 assert.deepEqual(p.readSave(db),json(state))
 return p.readSave(db)
}
function wreck(db){
 db.slots.set(main,'{broken')
 db.slots.set(copy,'{}')
 return p.readSave(db)
}
function play(st,steps,db){
 const run=structuredClone(st.run),ctx=context(run)
 for(const key of steps){
  const f=action(ctx,run.s,key)
  assert(f,key)
  run.s=f.after
  st=p.saveTurn(st,run)
  if(db)st=save(db,st)
 }
 return st
}
function prize(st,db){
 for(let i=0;i<6&&!st.phase.startsWith('prize');i++){
  st=p.next(st)
  if(db)st=save(db,st)
 }
 assert(st.phase.startsWith('prize'))
 return st
}
const db=memory(),hydra=save(db,initial())
const paid=play(hydra,hydraSteps.slice(0,1),db)
assert.equal(paid.run.s.turn,1)
assert.notDeepEqual(paid.run.s.hand,hydra.run.s.hand)
assert.deepEqual(point(db),hydra)
assert.equal(db.writes.filter(k=>k===safe).length,1)
db.slots.set(main,'{broken')
assert.deepEqual(p.readSave(db),paid) // prefer a valid mid-turn mirror
assert.deepEqual(wreck(db),hydra)
const won=play(hydra,hydraSteps,db)
assert.equal(won.phase,'03b')
assert.deepEqual(wreck(db),won)
const first=prize(won,db)
const upgrade={key:'a',kind:'II'},secondUpgrade={key:'l',kind:'II'}
const locked=json(p.commitReward(first,1,upgrade))
const keeper=p.next(locked)
const last=prize(play(keeper,keeperSteps))
const done=json(p.commitReward(last,1,secondUpgrade))
assert.deepEqual(done.claims.map(c=>c.key),['a','l'])

// Failing the primary leaves the choice pending. If a secondary write
// fails, the other slot already carries the completed claim.
for(const [offer,result,choice] of [[first,locked,upgrade],[last,done,secondUpgrade]]){
 const slots=memory()
 save(slots,offer)
 assert.deepEqual(wreck(slots),json(offer))
 save(slots,offer)
 const before=new Map(slots.slots)
 slots.fail.add(main)
 assert.equal(p.writeSave(slots,result),false)
 assert.deepEqual(slots.slots,before)
 const pending=p.readSave(slots)
 assert.deepEqual(pending,json(offer))
 slots.fail.clear()
 const applied=save(slots,p.commitReward(pending,1,choice))
 assert.deepEqual(applied,result)
 assert.deepEqual(wreck(slots),result)
 assert.equal(p.commitReward(applied,1,choice),applied)
 assert.equal(applied.claims.length,offer.claims.length+1)
 for(const failed of [copy,safe]){
  save(slots,offer)
  slots.fail.add(failed)
  let warnings=0
  assert(p.writeSave(slots,result,()=>warnings++))
  assert.equal(warnings,1)
  assert.deepEqual(p.readSave(slots),result)
  slots.slots.delete(main)
  assert.deepEqual(p.readSave(slots),result)
  slots.fail.clear()
 }
 // Valid JSON with a mismatched phase, missing claim or missing reward.
 save(slots,offer)
 const invalid={...offer,claims:result.claims}
 assert(!p.writeSave(slots,invalid))
 slots.slots.set(main,JSON.stringify(invalid))
 slots.slots.set(copy,JSON.stringify({...result,claims:offer.claims}))
 assert.deepEqual(p.readSave(slots),json(offer))
}
assert(!p.ready({...first,run:{...first.run,reward:null}}))
assert(!p.ready({...locked,claims:[{kind:'II',key:'v'}]}))
assert(!p.ready({...done,claims:[upgrade,upgrade]}))

// A legacy game may first be loaded on the ninth turn. Rebuild the entry
// from the locked roster even with a missing run.entry in an older save.
const original=json(p.next(p.commitReward(first,0,upgrade)))
const ninth=play(original,beforeKeeperDraw)
const old=structuredClone(ninth)
delete old.campaignNo
delete old.run.entry
const legacy=memory()
legacy.slots.set(copy,JSON.stringify(old))
save(legacy,p.readSave(legacy))
const oldEntry=structuredClone(original)
delete oldEntry.campaignNo
assert.deepEqual(point(legacy),oldEntry)
const drawn=play(ninth,['end'],legacy)
assert.equal(drawn.retry,'draw')
assert.deepEqual(wreck(legacy),original)
const v14=memory()
v14.slots.set('office-nightmares:14:campaign',JSON.stringify(testKeeper(1)))
const imported=p.readSave(v14)
save(v14,play(imported,['end']))
assert.deepEqual(wreck(v14),imported)

// A fire kill with one injured ally forces a four-point emergency transfer.
// A loss, recovery and replay cannot charge that transfer or heal again.
const nox=initial('Nox')
const burn={...nox.run.s,boss:4,life:[20,0,5],fire:[4],burn:1}
const injured=prize(play({...nox,run:{...nox.run,s:burn}},['end']))
const team=json(p.next(p.commitReward(injured,0,{key:'v',kind:'II'})))
assert.deepEqual(team.run.s.life,[32,16,15])
assert.equal(team.pool[1].wound,true)
const loss=memory()
let turn=save(loss,team)
for(let i=0;i<20&&turn.run.s.life.some(Boolean);i++)turn=play(turn,['end'],loss)
assert.equal(turn.phase,'keeper')
assert.deepEqual(turn.run.s.life,[0,0,0])
assert.deepEqual(retryRun(turn.run,turn.pool),team.run)
assert.deepEqual(wreck(loss),team)
assert.equal(loss.writes.filter(k=>k===safe).length,1)
const fresh=p.fresh(team)
save(loss,fresh)
assert.deepEqual(wreck(loss),fresh)
for(const bad of [copy,safe]){
 const restart=memory()
 save(restart,team)
 restart.fail.add(bad)
 save(restart,fresh)
 restart.slots.delete(main)
 assert.deepEqual(p.readSave(restart),fresh)
}
assert.equal(p.writeSave({setItem(){},getItem(){return null}},team),false)
assert.equal(p.readSave({getItem(){throw Error('disabled')}}),null)
console.log('PASS Q0.2 · protected entries, both claims, failed writes, damaged saves, v14/v21, injury cost, retry and new game')
