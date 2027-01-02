import test from 'node:test'
import assert from 'node:assert/strict'
import {rooms,meetingLines,p,memory,isolated,start} from './fixtures6.mjs'
import {readCommit,config5,project5,encounter5} from './encounter5.mjs'
test('BD56 · only a confirmed B07 commit can move the speech cursor',()=>{
 const room=rooms()[0],db=memory(room),{team,line}=meetingLines[0]
 const chosen=p.commitKitchen(db,room,['team',team,{}])
 const state=p.confirmMeeting(db,chosen),req={source:'commit',stage:7,state}
 const r=readCommit(p,db,req)
 assert.ok(r)
 assert.equal(readCommit(p,db,{...req,source:'preview'}),null)
 const g=encounter5(config5(r,{run:'test'}))
 const a=g.accept(r)
 assert.ok(a.facts.some(x=>x.type==='announcement'))
 assert.equal(g.accept(r),null)
 const move=line[0],next=p.commitMeeting(db,state,move)
 const step=readCommit(p,db,{...req,prior:state,state:next,move})
 assert.equal(readCommit(p,db,req),null)
 assert.equal(readCommit(p,db,{...req,prior:state,state:next,move:['end']}),null)
 assert.deepEqual(next.run.s,state.run.s)
 assert.ok(g.accept(step).facts.some(f=>f.type==='card'))
 assert.equal(g.accept(step),null)
})
test('BD56 · all three winning lines, no impact from a plan',()=>{
 for(const [i,room] of rooms().entries()){
  const {team,line}=meetingLines[i],rs=isolated(room,start(room,team),line)
  const cfg=config5(rs[0],{run:'t'})
  for(const r of rs){
   const a=project5(cfg,r)
   assert.ok(a)
   assert.equal(a.facts.some(f=>f.type==='response'),!!r.after.last?.result?.strike)
   if(a.facts.some(f=>f.type==='impact'))assert.ok(r.after.last.result.loss.some(Boolean))
   assert.equal(project5(cfg,{...r,source:'ai'}),null)
  }
  assert.equal(rs.at(-1).after.battle.outcome,'win')
 }
})
