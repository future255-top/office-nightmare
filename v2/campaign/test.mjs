import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {order,info,rescuable,card} from './catalog.mjs'
import {context,dealt,action,byKey,finish,outcome,retryRun,over} from '../live/combat.mjs'
import {fallenBossLabel} from '../live/guide.mjs'
import {testKeeper,hydraSteps,keeperSteps,beforeKeeperDraw} from '../live/replay.mjs'
const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
const roundtrip=s=>{assert(p.writeSave(storage,s));let r=p.readSave(storage);assert.equal(r.phase,s.phase);assert.deepEqual(r.rescued,s.rescued);return r}
function play(state,list){
 let run=structuredClone(state.run),ctx=context(run)
 for(let op of list){
  const move=action(ctx,run.s,op)
  assert(move,op);run.s=move.after;state=roundtrip(p.saveTurn(state,run))
 }
 return state
}
for(const h of order){
 const set=info(h);assert(set.trigger&&set.effect&&set.name===h)
 assert.equal(set.deck.length,4)
 assert.equal(set.deck.filter(x=>x.starter).length,3)
 for(let d of set.deck){
  assert(d.name&&d.desc&&d.improved&&d.cost&&d.who)
  if(set.action)for(let k of ['name','cost','value','upgraded','face','rankII','starter'])assert.equal(d[k],byKey.get(d.key)[k])
 }
}
let claims=0
for(const n of rescuable){
 let st=p.next(roundtrip(p.fresh()))
 assert.equal(p.next(st),st)
 st=p.choose(st,n,47)
 assert.equal(st.route.length,7);assert.equal(new Set(st.route).size,7)
 assert.deepEqual(st.route,[n,...rescuable.filter(x=>x!==n)])
 st=roundtrip(p.next(p.next(st)))
 const lost=p.saveTurn(st,{...st.run,s:{...st.run.s,life:[0,0,0]}})
 assert.deepEqual(lost.rescued,[]);assert.equal(lost.phase,'hydra')
 st=play(st,hydraSteps);assert.equal(st.phase,'03b')
 assert.deepEqual(st.rescued,[n]);assert.equal(p.saveTurn(st,st.run),st)
 while(st.phase!=='prize1')st=roundtrip(p.next(st))
 assert.equal(p.teams(st).length,n==='Elixir'?4:1)
 for(let t of p.teams(st))for(let i of p.eligible(st,t)){
  assert(i<3)
  for(const d of p.offers(st,t,i)){
   const replace=d.kind==='NEW'?p.changeable(st,d.key)[0].key:null
   const ck=roundtrip(p.commitReward(st,t,{...d,replace}))
   assert.equal(ck.phase,'04a')
   assert.equal(ck.run.team,t)
   assert.equal(p.commitReward(ck,t,d),ck)
   assert(ck.run.s.life.every(x=>x>0))
   // Older saves can lose the entry snapshot. Never reroll, reassign a
   // hero or spend the first reward again when restoring a locked party.
   const {entry,...older}=ck.run
   assert.deepEqual(retryRun(older,ck.pool),ck.run)
   claims++
  }
 }
 if(n==='Elixir'){
  let k=p.next(p.commitReward(st,1,{key:'a',kind:'II'}));assert.deepEqual(k.run.s,testKeeper().s)
  k=play(k,keeperSteps);assert.deepEqual(k.rescued,['Elixir','Oracle'])
  assert.equal(k.phase,'04b')
  k=roundtrip(p.next(p.next(k)));assert.equal(k.phase,'prize2')
  assert(!p.offers(k,1,1).some(x=>x.key==='a'))
  assert(p.offers(k,1,3).some(x=>x.key==='l'))
  k=roundtrip(p.commitReward(k,1,{key:'l',kind:'II'}))
  assert.equal(k.phase,'done')
  assert.deepEqual(k.claims.map(x=>x.key),['a','l'])
  assert.equal(p.equipment(k,3)[0].rank,2)
  storage.setItem(p.checkpoint,'{broken');assert.equal(p.readSave(storage).phase,'done')
 }
}
assert.equal(p.migrate(dealt(89,'Nobody')),null)
assert.equal(p.migrate(testKeeper()).phase,'keeper')
assert.equal(p.migrate(dealt(47,'Nox')).route[0],'Nox')
console.log('PASS',order.length,'profiles',byKey.size,'live cards',rescuable.length,'routes',claims,'first reward/team variants, full 2-boss replay, second reward and saves')

// Q0.1. Reach the ninth turn through real cards and saves, including
// the same first reward and targeting as the 0/0 report on deal 47.
const hydra=p.next(p.next(p.choose(p.next(p.fresh()),'Elixir',47)))
let first=play(hydra,hydraSteps)
while(first.phase!=='prize1')first=p.next(first)
const keeper=roundtrip(p.next(p.commitReward(first,0,{key:'a',kind:'II'})))
const ninth=play(keeper,beforeKeeperDraw)
const s=ninth.run.s
assert.deepEqual([s.turn,s.life,s.sh,s.boss],[9,[1,0,0],[9,0,0],4])
const last=action(context(ninth.run),s,'end')
assert.deepEqual([last.strike.forces[0],last.strike.reflected],[19,4])
assert.deepEqual([last.after.life,last.after.boss],[[0,0,0],0])

function checkDraw(before,after,start){
 const run=finish({...before.run,s:after})
 assert(over(run.s))
 assert.equal(outcome(run.s),'draw')
 assert.equal(fallenBossLabel(run.s),'REMÍZA')
 assert.equal(run.reward,null)
 assert.equal(action(context(run),run.s,'end'),null)
 const legacy={...before,run},saved=JSON.stringify(legacy)
 const restored={...start,retry:'draw'}
 const again=p.saveTurn(before,run)
 assert.deepEqual(again,restored)
 assert.notEqual(again.run.s,again.run.entry)
 assert.deepEqual(p.saveTurn(again,run),restored) // animation completion
 assert.equal(p.commitReward(again,0,{key:'a',kind:'II'}),again)
 assert.deepEqual(roundtrip(again),restored)
 assert.equal(p.ready(legacy),false)
 assert.equal(p.writeSave(storage,legacy),false)
 for(const key of [p.checkpoint,p.checkpoint+':backup']){
  assert.deepEqual(JSON.parse(store.get(key)),restored)
  store.set(key,saved)
 }
 assert.deepEqual(p.readSave(storage),restored)
 assert.equal(store.get(p.checkpoint),saved) // opening the menu is read-only
 store.set(p.checkpoint,'{bad')
 assert.deepEqual(p.readSave(storage),restored)
 store.clear()
 store.set('office-nightmares:14:campaign',JSON.stringify(run))
 const old=p.readSave(storage)
 assert.equal(old.retry,'draw')
 assert.deepEqual(old.run,start.run)
 const retry=roundtrip(p.saveTurn(again,again.run))
 assert.deepEqual(retry,start)
 assert.equal(outcome(retry.run.s),'active')
 assert.equal(outcome(play(retry,['end']).run.s),'active')
}
checkDraw(ninth,last.after,keeper)
const damaged={...ninth,run:{...ninth.run,s:last.after,entry:null}}
store.set(p.checkpoint,JSON.stringify(damaged))
assert.deepEqual(p.readSave(storage),{...keeper,retry:'draw'})
delete damaged.pool
store.set(p.checkpoint,JSON.stringify(damaged))
store.set(p.checkpoint+':backup',JSON.stringify(keeper))
assert.deepEqual(p.readSave(storage),keeper)

// Controlled last-hit fixtures for both bosses. Burning kills before a
// strike. Reflection only counts as a win when a hero survives the hit.
for(const start of [roundtrip(hydra),keeper]){
 const ctx=context(start.run)
 for(const [hp,shield,fire,expected] of [[1,9,0,'draw'],[1,0,0,'loss'],[12,9,0,'win'],[1,0,4,'win']]){
  const before={...start.run.s,boss:4,life:[hp,0,0],sh:[shield,0,0],reflect:!!shield,fire:fire?[fire]:[],burn:+!!fire}
  const hit=action(ctx,before,'end')
  assert.equal(outcome(hit.after),expected)
  if(expected==='draw'){checkDraw(start,hit.after,start);continue}
  const run=finish({...start.run,s:hit.after})
  const next=roundtrip(p.saveTurn(start,run))
  if(expected==='loss'){
   assert.equal(next.phase,start.phase)
   assert.equal(next.run.reward,null)
   assert.deepEqual(retryRun(next.run,next.pool),start.run)
  }else{
   assert.equal(fallenBossLabel(hit.after),start.run.s.b?'PORAZENÝ':'PORAZENÁ')
   assert.equal(hit.strike.tick,fire)
   assert.equal(hit.strike.reflected,fire?0:4)
   assert.equal(next.phase,start.run.s.b?'04b':'03b')
   assert.equal(next.rescued.length,start.rescued.length+1)
   assert.equal(p.saveTurn(next,run),next)
  }
 }
}
console.log('PASS Q0.1 · deal 47, both bosses, draws, reflection, burning, losses, retries, v14/v21 recovery')
await import('./test-saves.mjs')
