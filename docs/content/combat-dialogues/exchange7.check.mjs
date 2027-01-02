import test from 'node:test'
import assert from 'node:assert/strict'
import {p,load} from './fixtures7.mjs'
import {readBattle7} from './receipt7.mjs'
import {session7} from './session7.mjs'
test('BD78 · a real exchange, one speaker at a time, no replay after interruption or casualty',()=>{
 const cfg={stage:9,run:'exchange',slot:1,seed:11}
 const list=load('off0').filter(r=>r.route==='straight')
 const first=list.findIndex(r=>r.op==='confirmAuditor')
 const [v,w,u]=Array.from({length:3},()=>session7(cfg))
 for(let i=first;i<list.length;i++){
  const {raw,frame}=list[i],before=JSON.parse(list[i-1].raw)
  const db={getItem:k=>k===p.checkpoint?raw:null}
  const r=readBattle7(p,db,{source:'commit',stage:9,prior:before,state:JSON.parse(raw),move:frame.last?.move})
  const m={...cfg,owner:'free',revision:i,eventId:'pair/'+i,index:0,
   alive:frame.battle.heroes.team.filter(t=>t.hp>0).map(t=>t.id)}
  const a=v.accept(r,m)
  assert.deepEqual(w.accept(r,m),a)
  assert.deepEqual(u.accept(r,m),a)
  if(a.count!==2)continue
  const head=v.next(m)
  assert.equal(head.speaker,'hex')
  assert.deepEqual(w.next(m),head)
  assert.deepEqual(u.next(m),head)
  const saved=JSON.parse(JSON.stringify(v.save()))
  const second={...m,index:1},tail=v.next(second)
  assert.ok(tail?.text&&tail.speaker!==head.speaker)
  assert.equal(v.next(second),null)
  assert.equal(session7({...cfg,saved,current:m}).next(second),null)
  assert.equal(w.next({...second,alive:m.alive.filter(h=>h!==tail.speaker)}),null)
  assert.equal(w.next(second),null)
  assert.equal(u.next({...second,confession:true}),null)
  assert.equal(u.next(second),null)
  return
 }
 assert.fail('No two-person turn')
})
