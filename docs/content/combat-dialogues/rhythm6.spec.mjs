import test from 'node:test'
import assert from 'node:assert/strict'
import {rooms,meetingLines,start,isolated,frame,simulateMeeting} from './fixtures6.mjs'
import {listen} from './rhythm6.mjs'
const room=rooms()[1],{team,line}=meetingLines[1],a=start(room,team)
test('BD62 · three retries, two runs on seed 47, no learned response',()=>{
 const rs=isolated(room,a,line),before=JSON.stringify(rs)
 const first=listen(rs)
 const greetings=new Set()
 let heard=first.heard
 for(let retry=1;retry<=3;retry++){
  const r=structuredClone(rs)
  // Controlled rebinding to the same legal play, not a deal for another attempt.
  for(const item of r)item.after.attempt=retry
  const next=listen(r,{heard})
  greetings.add(next.texts[0])
  heard=next.heard
  assert.equal(next.stats.repeatText,0)
  assert.equal(next.stats.repeatMeaning,0)
 }
 assert.equal(greetings.size,3)
 const again=listen(rs,{run:'two',heard})
 assert.notEqual(again.texts[0],first.texts[0])
 assert.equal(JSON.stringify(rs),before)
 assert.deepEqual(frame(room,a,line),rs.at(-1).after)
})
test('BD62 · fast loss and silence have no closing filler',()=>{
 const moves=[]
 while(frame(room,a,moves).battle.outcome==='active'&&moves.length<30)moves.push(['end'])
 const r=isolated(room,a,moves),x=listen(r)
 assert.equal(x.stats.outcome,'loss')
 assert.deepEqual(x.log.at(-1).lines,[])
 assert.equal(listen(r,{mute:true}).texts.length,0)
 assert.equal(listen(r,{blocked:()=>true}).texts.length,0)
})
test('BD62 · long isolated meeting, independent tuning deal',()=>{
 const e=start(room,['aegis','elixir','oracle'],70003)
 const trial=simulateMeeting(e),rs=isolated(room,e,trial.line)
 const x=listen(rs)
 assert.ok(x.stats.turns>12&&x.stats.minGap>=2)
 assert.equal(x.stats.repeatText+x.stats.repeatMeaning,0)
 assert.deepEqual(trial.s,rs.at(-1).after.battle)
 assert.equal(x.stats.collisions,0)
})
