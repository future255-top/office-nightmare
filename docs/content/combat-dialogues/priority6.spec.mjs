import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rooms,meetingLines,start,isolated} from './fixtures6.mjs'
import {config5,encounter5} from './encounter5.mjs'
import {routeVoice} from './priority6.mjs'
test('BD63 · actual KS60 jobs cover all three branches and resume at the next line',()=>{
 const rows=JSON.parse(readFileSync(process.env.BD_DATA+'/ks.json'))
 for(const r of rooms()){
  const x=rows.filter(t=>t.difficulty===r.difficulty)
  assert.deepEqual(x.map(t=>t.result),['05a','offered','resumed:1','late','cancel','room2','return'])
  assert.deepEqual(x.filter(t=>!t.committed).map(t=>t.result),['late','cancel'])
 }
})
test('BD63 · optional host decisions on 7, no KS dependency or queued stale reply',()=>{
 const room=rooms()[1],{team,line}=meetingLines[1],rs=isolated(room,start(room,team),line.slice(0,4))
 const cfg=config5(rs[0],{run:'t'})
 for(const lock of ['rescue','mandatory','film','resumed','paused']){
  const v=encounter5(cfg)
  const c={confirmed:true,window:'t/1',revision:1,owner:'quiet'}
  const x=routeVoice(v,rs[0],{...c,[lock]:true})
  assert.equal(x.a.count,0)
  assert.equal(routeVoice(v,rs[1],c,x.lock),null)
  const y=routeVoice(v,rs[1],{...c,revision:2},x.lock)
  assert.equal(y.lock.owner,x.lock.owner)
  assert.equal(y.a.count,0)
  assert.equal(v.next(x.a.view),null)
  assert.deepEqual(v.memory().texts,[])
 }
})
