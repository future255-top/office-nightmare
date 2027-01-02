import test from 'node:test'
import assert from 'node:assert/strict'
import {common,receipts} from './fixtures5.mjs'
import {config5,project5} from './encounter5.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const runs=common(),live=pathToFileURL(resolve(process.env.B11_ROOT,'v2/live')+'/').href
const {queryRules}=await import(live+'query-rules.mjs')
const {sample}=await import(live+'opening-tactics.mjs')
test('BD47 · normal JOIN, blocked and applied DELETE and both ROLLBACK outcomes',()=>{
 const seen=new Set()
 for(const x of runs){
  const rs=receipts(x,x.battles[2]),cfg=config5(rs[0],{run:'t'})
  for(const r of rs)for(const fact of project5(cfg,r).facts){
   seen.add(fact.type)
   if(fact.type==='restoredHP')assert.equal(fact.amount,r.after.last.result.healed)
   if(fact.type==='rollbackDenied')assert.equal(r.after.last.result.healed,0)
   if(fact.type==='setAside'){
    const key=r.after.battle.removed
    assert.ok(!r.after.battle.heroes.hand.includes(key))
    const end=rs.slice(r.offset+1).find(n=>n.move[0]==='end')
    if(end)assert.ok([end.after.battle.heroes.hand,end.after.battle.heroes.pile,end.after.battle.discard].some(a=>a.includes(key)))
   }
  }
 }
 for(const k of ['join','setAside','deleteBlocked','restoredHP','rollbackDenied'])assert.ok(seen.has(k),k)
})
test('BD47 · isolated 5a, deduplicate owner despite two cards, exclude ultimate',()=>{
 let seed=1
 while(sample(seed,1)>.15)seed++
 const m=queryRules(runs[1].contract,seed),rs=receipts(runs[1],runs[1].battles[2])
 const cfg=config5(rs[0],{run:'t'})
 const base=structuredClone(rs[0].after.battle)
 delete base.tactics
 base.heroes.charge=6
 let state=m.announce(base)
 const apply=move=>{
  const announcement=m.intent(state)
  assert.equal(announcement.name,'5a')
  const step=m.step(state,move),next=step.state
  const ack=project5(cfg,{...rs[1],move,before:{attempt:0,announcement,battle:state},
   after:{attempt:0,battle:next,announcement:m.intent(next),last:{announcement,move,result:step.result,earned:[]}}})
  state=next
  return ack.facts.filter(f=>f.type.startsWith('distinct'))
 }
 assert.deepEqual(apply(['!0']),[])
 assert.equal(apply(['u'])[0].count,1)
 assert.deepEqual(apply(['a']),[])
 assert.equal(apply(['end'])[0].owners,1)
})
