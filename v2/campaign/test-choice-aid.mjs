import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {memory} from './inbox-fixtures.mjs'
import {action,context,outcome} from '../live/combat.mjs'
import {contracts,contract} from '../live/contracts.mjs'
import {hydraSteps} from '../live/replay.mjs'
const json=x=>JSON.parse(JSON.stringify(x))
function step(s,k){
 const frame=action(context(s.run),s.run.s,k)
 assert.ok(frame)
 return p.saveTurn(s,{...s.run,s:frame.after})
}
function start(name,keeper){
 let s=p.next(p.next(p.choose(p.next(p.startCampaign(undefined,name)),'Elixir',47)))
 if(keeper){
  for(const k of [...hydraSteps,'d']){
   if(s.phase!=='hydra')break
   s=step(s,k)
  }
  while(s.phase!=='prize1')s=p.next(s)
  s=p.next(p.commitReward(s,1,{key:'a',kind:'II'}))
 }
 return s
}
function lose(s){
 for(let i=0;i<20&&outcome(s.run.s)==='active';i++)s=step(s,'end')
 assert.equal(outcome(s.run.s),'loss')
 return s
}
for(const name of contracts)for(const keeper of [false,true])test(name+' · '+(keeper?'Keeper':'Hydra')+' · all 12 assistance decisions, restore and decline next attempt',()=>{
 const first=start(name,keeper),lost=lose(first)
 assert.equal(p.retryChoices(first),null)
 const options=p.retryChoices(lost)
 assert.equal(options.length,12)
 for(const choice of options){
  const db=memory(lost)
  const s=p.confirmRetry(db,lost,choice)
  assert.ok(s,JSON.stringify(choice))
  assert.equal(p.confirmRetry(db,lost,choice),null)
  assert.equal(p.confirmRetry(db,s,choice),null)
  assert.deepEqual(p.readSave(db),json(s))
  assert.deepEqual(s.run.help,choice)
  assert.equal(s.run.attempt,1)
  assert.equal(s.run.s.e,choice==='energy'?5:4)
  assert.deepEqual(s.run.s.life,first.run.entry.life.map((hp,i)=>
   Math.min(s.run.max[i],hp+(choice==='hp'?contract(name).aid:0))))
  if(Array.isArray(choice))assert.ok(s.run.s.hand.includes(choice[1]))
  assert.equal(new Set([...s.run.s.hand,...s.run.s.pile]).size,9)
  assert.equal(p.openingHand(s),null)
  const second=step(p.readSave(db),'end')
  assert.equal(second.run.s.e,choice==='energy'?5:4)
  assert.equal(step(second,'end').run.s.e,4)
  const again=lose(second)
  assert.ok(p.writeSave(db,again))
  const plain=p.confirmRetry(db,again,'none')
  assert.equal(plain.run.s.e,4)
  assert.deepEqual(plain.run.s.life,first.run.entry.life)
  assert.equal(plain.run.attempt,2)
  assert.equal(p.writeSave(db,again),false)
 }
})
test('unavailable card, failed primary, tampering and stale choices',()=>{
 const lost=lose(start(contracts[1],true)),db=memory(lost)
 for(const choice of [undefined,null,['card','v'],['card','A'],'card',['energy','hp']])
  assert.equal(p.confirmRetry(db,lost,choice),null)
 db.fail.add(p.checkpoint)
 assert.equal(p.confirmRetry(db,lost,'energy'),null)
 assert.deepEqual(p.readSave(db),json(lost))
 db.fail.clear()
 const s=p.confirmRetry(db,lost,['card','l'])
 const bad=json(s)
 bad.run.entry.e=7
 assert.equal(p.ready(bad),false)
 assert.equal(p.writeSave(db,bad),false)
 assert.equal(p.confirmRetry(db,lost,'energy'),null)
})
