import test from 'node:test'
import assert from 'node:assert/strict'
import {contracts,encounterScale} from '../live/contracts.mjs'
import {inboxRules} from '../live/inbox-rules.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {memory,through} from './inbox-fixtures.mjs'
import {inboxEntry,confirmInbox,inboxTeams} from './path.mjs'
import {rescuable} from './catalog.mjs'
import {modelMoves} from '../../docs/simulations/b7-model-moves.mjs'
import {inboxIntent} from '../../docs/simulations/b7-inbox.mjs'
import {personality} from '../../docs/simulations/b8-campaign/personality.mjs'

const seed=fightSeed(47,3)
function entry(done,team=['aegis','chronos','ember']){
 return inboxEntry(confirmInbox(memory(done),done,team)).battle
}
function end(m,s){
 const before=structuredClone(s),plan=m.intent(s)
 const x=m.advance(s,m.step(s,['end']))
 assert.deepEqual(s,before)
 if(x.result.strike)assert.deepEqual(x.result.strike,plan)
 else assert.equal(x.result.tick,s.heroes.boss)
 return x.state
}
for(const [i,name] of contracts.entries())test(name+' · first cycle, spam, locked choices and every basic card',()=>{
 const m=inboxRules(name,seed),scale=encounterScale(name)
 const used=new Set(),ultimate=new Set()
 let completed=0
 for(const route of rescuable){
  const done=through(i,route)
  for(const team of inboxTeams(done)){
   let s=entry(done,team)
   for(let turn=1;turn<=3;turn++){
    assert.equal(s.heroes.turn,turn)
    assert.equal(s.outcome,'active')
    if(turn===1)assert.equal(m.intent(s).force,scale.strike(14))
    if(turn===2){
     const plan=m.intent(s)
     assert.equal(plan.force,scale.strike(10))
     assert.equal(s.heroes.round.handLimit,6)
     const [a,b]=plan.hand.eligible
     assert.throws(()=>m.step(s,['discard',[a,b]]))
     const cut=m.step(s,['discard',[a]]).state
     assert.equal(m.intent(cut).force,scale.strike(7))
     assert.equal(cut.heroes.round.handLimit,7)
     assert.throws(()=>m.step(cut,['discard',[]]))
     assert.throws(()=>m.step(cut,[a]))
     end(m,cut)
    }
    for(const move of modelMoves(s)){
     const cast=m.step(s,move).state
     used.add(move[0])
     assert.throws(()=>m.step(cast,['discard',[]]))
     end(m,cast)
    }
    if(turn===1)for(let slot=0;slot<3;slot++){
     const charged=structuredClone(s)
     charged.heroes.charge=6
     const next=m.step(charged,['!'+slot]).state
     ultimate.add(next.heroes.usedBy)
     assert.equal(next.heroes.charge,0)
     end(m,next)
    }
    s=end(m,s)
   }
   assert.equal(s.heroes.turn,4)
   completed++
  }
 }
 assert.equal(completed,70)
 assert.equal(used.size,30)
 assert.equal(ultimate.size,10)
})
test('3a follows shield changes, refuses the ordinary mark and matches the simulated price',()=>{
 const m=inboxRules(contracts[1],seed)
 const s=end(m,end(m,entry(through(1))))
 const plan=m.intent(s)
 assert.equal(plan.name,'3a')
 assert.equal(plan.hand.maxDiscard,0)
 assert.throws(()=>m.step(s,['discard',[s.heroes.hand[0]]]))
 const actor=personality(3,seed,true,true)
 actor.begin(s,inboxIntent(s))
 const n=m.step(s,['v',2]).state
 assert.notDeepEqual(plan.target,m.intent(n).target)
 for(const state of [s,n]){
  const expected=actor.change(state,inboxIntent(state))
  const {name,target,forces}=m.intent(state)
  assert.deepEqual({name,target,forces},{name:expected.name,target:expected.target,forces:expected.forces})
  end(m,state)
 }
})
test('ordinary incident uses original deal, delay is locked and the relief is five',()=>{
 const s=entry(through(1))
 for(let key=1;key<100;key++){
  const m=inboxRules(contracts[1],key),t=end(m,end(m,s)),p=m.intent(t)
  if(p.name==='3a')continue
  assert.equal(p.force,19)
  const cut=m.step(t,['discard',p.hand.eligible.slice(0,1)]).state
  assert.equal(m.intent(cut).force,14)
  assert.equal(m.intent(cut).hand.mark,p.hand.mark)
  assert.deepEqual(m.intent(cut).target,p.target)
  end(m,cut)
  return
 }
 assert.fail()
})
test('phase threshold is fixed for this turn, two spam slots in the second wave, lethal burn cancels it',()=>{
 const m=inboxRules(contracts[2],seed),s=entry(through(2))
 s.heroes.boss=72
 assert.equal(m.intent(s).outgoingSpam,1)
 assert.equal(m.intent(end(m,s)).hand.remainingSpam,1)
 s.opening.before=72
 const reply=end(m,s)
 assert.equal(reply.heroes.round.handLimit,5)
 assert.equal(m.intent(reply).hand.remainingSpam,2)
 const kept=m.step(reply,['discard',reply.heroes.hand.slice(0,2)]).state
 assert.equal(m.intent(kept).hand.cardLimit,7)
 assert.equal(m.intent(kept).force,8)
 s.heroes.fire=[4,5]
 s.heroes.boss=3
 const {result,state}=m.step(s,['end'])
 assert.equal(result.strike,null)
 assert.equal(result.after.spam,0)
 assert.equal(state.outcome,'win')
 assert.equal(m.intent(state),null)
})
