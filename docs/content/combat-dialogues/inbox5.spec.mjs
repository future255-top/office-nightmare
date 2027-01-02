import test from 'node:test'
import assert from 'node:assert/strict'
import {common,fork,receipts} from './fixtures5.mjs'
import {dependencies} from './route5.mjs'
import {config5,project5,readCommit} from './encounter5.mjs'
const api=await dependencies(process.env.B11_ROOT)
const runs=common(),duels=runs.map(x=>x.battles[0])
function act(d,i,move){
 const f=fork(api,d,i),prior=f.state
 const empty=readCommit(api.p,f.db,{stage:3,state:prior,source:'preview'})
 assert.equal(empty,null)
 const r=readCommit(api.p,f.db,f.step(move))
 assert.ok(r)
 const cfg=config5({...r,before:null,move:null,offset:0,after:d.frames[0]},{run:'test'})
 const ack=project5(cfg,r)
 assert.ok(ack)
 assert.equal(f.step(['discard',[]]).state,null)
 return ack.facts.map(x=>x.type)
}
test('BD45 · real offer, incident reduction, spam and closing by first card or ultimate',()=>{
 const seen=new Set()
 for(const d of duels)for(const [i,t] of d.frames.entries()){
  if(!t.legal.discard)continue
  const key=t.legal.discard.eligible[0]
  const target=t.announcement.name==='Hlásenie o incidente'?'incidentReduced':'spamReduced'
  if(key&&!seen.has(target)){
   const result=act(d,i,['discard',[key]])
   assert.ok(result.includes(target)&&result.includes('discarded'))
   seen.add(target)
  }
  for(const kind of ['card','ultimate']){
   const move=t.legal.moves.find(([k])=>k!=='end'&&k.startsWith('!')===(kind==='ultimate'))
   if(move&&!seen.has(kind)){
    const result=act(d,i,move)
    assert.ok(result.includes('choiceClosed')&&!result.includes('discarded'))
    seen.add(kind)
   }
  }
 }
 // Hold the original second-turn ultimate for a real turn-five discard decision.
 const f=fork(api,duels[0],0),p=api.p
 const entry=readCommit(p,f.db,{stage:3,state:f.state,source:'commit'})
 for(const move of api.winLines[0].slice(0,15))if(!move[0].startsWith('!'))assert.ok(f.step(move).state)
 const r=readCommit(p,f.db,f.step(['!1']))
 const facts=project5(config5(entry,{run:'test'}),r).facts
 assert.ok(facts.some(x=>x.type==='choiceClosed'&&x.by==='ultimate'))
 assert.equal(f.step(['discard',[]]).state,null)
 seen.add('ultimate')
 assert.equal(seen.size,4)
})
test('BD45 · confirmed shield changes 3a target, no illegal discard',()=>{
 const d=duels[0],i=d.frames.findIndex(t=>t.announcement?.name==='3a')
 const f=fork(api,d,i)
 assert.equal(f.step(['discard',[d.frames[i].battle.heroes.hand[0]]]).state,null)
 const facts=act(d,i,['v',1])
 assert.ok(facts.includes('shieldTarget')&&facts.includes('targetChanged'))
})
test('BD45 · settled spam, replies, incidents and alternate strikes',()=>{
 const types=new Set()
 for(const [i,d] of duels.entries()){
  const a=receipts(runs[i],d),cfg=config5(a[0],{run:'t'})
  for(const r of a)for(const f of project5(cfg,r).facts)types.add(f.type)
 }
 for(const k of ['spam','priorityStrike','replyAll','incident'])assert.ok(types.has(k),k)
})
