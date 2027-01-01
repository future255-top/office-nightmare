import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts} from '../live/contracts.mjs'
import {action,context,prize,retryRun} from '../live/combat.mjs'
import {hydraSteps,keeperSteps} from '../live/replay.mjs'
import {rescuable} from './catalog.mjs'
import {openingProgress,poolIds} from './opening-rewards.mjs'
import {inventory} from './progression.mjs'
import {byId} from '../../docs/simulations/b1-heroes.mjs'
const json=x=>JSON.parse(JSON.stringify(x))
function memory(){
 const m=new Map()
 return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}
}
function save(db,st){
 assert.ok(p.writeSave(db,st),st.phase)
 const next=p.readSave(db)
 assert.deepEqual(next,json(st))
 return next
}
function fight(st,moves,db){
 const phase=st.phase
 for(const op of moves){
  if(st.phase!==phase)break
  const f=action(context(st.run),st.run.s,op)
  assert.ok(f,op)
  st=save(db,p.saveTurn(st,{...st.run,s:f.after}))
 }
 assert.ok(['03b','04b'].includes(st.phase))
 while(!st.phase.startsWith('prize'))st=save(db,p.next(st))
 return st
}
function first(name='Pracovný deň',hero='Elixir',db=memory()){
 let s=p.startCampaign(undefined,name)
 s=save(db,save(db,s))
 const st=p.next(p.next(p.choose(p.next(s),hero,47)))
 return fight(st,[...hydraSteps,'d'],db)
}
for(const name of contracts){
 test(name+' · seven routes, every legal team and first upgrade, no free fourth card before two wins',()=>{
  let n=0
  for(const hero of rescuable){
   const st=first(name,hero)
   for(const t of p.teams(st)){
    assert.deepEqual(p.eligible(st,t),[0,1,2])
    assert.deepEqual(p.offers(st,t,3),[])
    const choices=p.eligible(st,t).flatMap(i=>p.offers(st,t,i))
    assert.equal(choices.length,9)
    assert.equal(p.commitReward(st,t,{kind:'NEW',key:'A',replace:'v'}),st)
    assert.equal(p.commitReward(st,t,{kind:'II',key:'t'}),st)
    for(const choice of choices){
     const result=save(memory(),p.commitReward(st,t,choice))
     assert.equal(result.phase,'04a')
     assert.equal(result.pool.length,4)
     assert.equal(result.pool[3].hp,byId.get(hero.toLowerCase()).maxHp)
     const {a}=context(result.run)
     const keys=a.deck.filter(k=>a.up(k))
     assert.deepEqual(keys,a.deck.includes(choice.key)?[choice.key]:[])
     assert.equal(p.equipment(result,prize.owner(choice.key)).find(s=>s.key===choice.key).rank,2)
     assert.equal(openingProgress(result).book.pending,null)
     n++
    }
   }
  }
  assert.equal(n,90)
 })
 test(name+' · both wins, free unlock for winners only, inactive rank, no duplicate after restore',()=>{
  const db=memory()
  const st=first(name,'Elixir',db)
  const pending=p.commitReward(st,1,{key:'a',kind:'II'})
  const start=save(db,p.next(save(db,pending)))
  const keep=p.confirmOpening(db,start,null)
  const second=fight(keep,keeperSteps,db)
  const {book,rewards}=openingProgress(second)
  assert.deepEqual(rewards[1].unlocked,['B','C'])
  assert.deepEqual(book.wins.elixir,1)
  assert.deepEqual(book.wins.aegis,1)
  assert.deepEqual(book.wins.chronos,2)
  assert.deepEqual(p.offers(second,1,0),[])
  assert.ok(p.offers(second,1,2).some(c=>c.key==='C'))
  for(const key of ['v','E','A','a','Oracle-0'])
   assert.equal(p.commitReward(second,1,{kind:'II',key}),second)
  const done=save(db,p.commitReward(second,1,{key:'C',kind:'II'}))
  assert.equal(done.phase,'done')
  assert.deepEqual(poolIds(done),['aegis','chronos','ember','elixir','oracle'])
  assert.equal(done.pool.length,5)
  assert.equal(done.pool[4].hp,30)
  assert.deepEqual(inventory(openingProgress(done).book,'ember').find(c=>c.key==='C'),{key:'C',tier:'II',active:false})
  assert.equal(p.writeSave(db,second),false)
  assert.equal(p.writeSave(db,p.commitReward(second,1,{key:'B',kind:'II'})),false)
  assert.equal(p.commitReward(done,1,{key:'B',kind:'II'}),done)
  db.setItem(p.checkpoint,'!')
  db.setItem(p.checkpoint+':backup','!')
  assert.deepEqual(p.readSave(db),done)
 })
}
test('benched upgrade does not transfer or get lost at retry',()=>{
 const st=first()
 const h=p.next(p.commitReward(st,1,{kind:'II',key:'d'}))
 const lost=p.saveTurn(h,{...h.run,s:{...h.run.s,life:[0,0,0]}})
 const next=save(memory(),p.saveTurn(lost,retryRun(lost.run,lost.pool)))
 const {a}=context(next.run)
 assert.equal(a.deck.some(k=>a.up(k)),false)
 assert.equal(next.run.attempt,1)
 assert.equal(openingProgress(next).book.wins.aegis,1)
 assert.equal(p.equipment(next,0).find(c=>c.key==='d').rank,2)
})
test('unearned rewards, missing rescue and damaged roster rejected',()=>{
 const st=first()
 const h=p.next(p.commitReward(st,1,{kind:'II',key:'d'}))
 for(const key of ['l','A','B']){
  const fake=json(h)
  fake.run.prize='+'+key
  fake.claims[0].key=key
  assert.equal(p.ready(fake),false)
 }
 assert.equal(p.ready({...h,pool:h.pool.slice(0,3)}),false)
 assert.equal(p.ready({...h,mastery:undefined}),false)
 const wrong=json(st)
 delete wrong.run.reward.unlocked
 assert.equal(p.ready(wrong),false)
})
