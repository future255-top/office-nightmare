import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {order,info,rescuable,card} from './catalog.mjs'
import {context,dealt,action,byKey,heroes,finish} from '../live/combat.mjs'
import {testKeeper,hydraSteps,keeperSteps} from '../live/replay.mjs'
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
