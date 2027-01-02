import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {channel6} from './channel6.mjs'
import {rooms,meetingLines,start,isolated} from './fixtures6.mjs'
import {config5,project5,readCommit} from './encounter5.mjs'
import {position} from './position6.mjs'
const room=rooms()[1],{team,line}=meetingLines[1]
const [r,s]=isolated(room,start(room,team),line.slice(0,1))
const cfg=config5(r,{run:'campaign1'}),options={profile:'one',slot:1}
const h={slot:1,campaignId:cfg.campaignId,battleId:cfg.battleId,attempt:0,offset:0,revision:7,eventId:'open'}
const h2={...h,offset:1,eventId:'card1',revision:8}
const resume=(data,current=h)=>channel6(cfg,{...options,current,saved:JSON.parse(JSON.stringify(data))})
test('BD64 · stage only after commit, interrupt, restore and reject wrong callback',()=>{
 const g=channel6(cfg,options)
 assert.equal(g.accept(r,null),null)
 assert.equal(g.save(h),null)
 const {view}=g.accept(r,h),before=g.save(h)
 const item=g.offer(h,view)
 assert.ok(item)
 assert.equal(g.offer(h,view),null)
 assert.equal(g.ack(h2,item.token,view),false)
 assert.equal(g.heard().used.length,0)
 const interrupted=resume(g.save(h))
 assert.equal(interrupted.offer(h,view),null)
 assert.equal(interrupted.ack(h,item.token,view),false)
 const a=resume(before)
 assert.deepEqual(a.offer(h,view),item)
 assert.ok(a.ack(h,item.token,view))
 const b=resume(a.save(h))
 assert.equal(b.heard().used.length,1)
 assert.equal(b.offer(h,view),null)
 assert.equal(b.accept(r,h),null)
 assert.equal(b.accept(s,{...h2,revision:7}),null)
 assert.equal(b.accept(s,{...h2,eventId:'open'}),null)
 assert.ok(b.accept(s,h2))
 assert.equal(b.ack(h,item.token,view),false)
 assert.equal(b.save(h),null)
})
test('BD64 · wrong slot, campaign, return, same seed, retry and corrupt snapshots',()=>{
 const g=channel6(cfg,options)
 g.accept(r,h)
 const saved=g.save(h)
 for(const change of [{slot:2},{campaignId:'other'},{revision:8},{eventId:'late'},{attempt:1},{offset:2},{battleId:'return'}])
  assert.equal(resume(saved,{...h,...change}),null)
 for(const data of [null,{},[],{...saved,session:null},{...saved,v:0},{...saved,session:{...saved.session,bd:{}}}])
  assert.equal(resume(data),null)
 assert.equal(channel6(cfg,{...options,slot:2,current:h,saved}),null)
 const returned=config5({...r,lineage:'new visit'},{run:'campaign1'})
 assert.equal(channel6(returned,{...options,current:h,saved}),null)
})
test('BD64 · controlled draw in real rules, modeled reset envelope gives no credit',()=>{
 const {s,settle}=position(3,'',[],3)
 s.heroes.charge=6
 s.heroes.hand=[]
 s.opening.life=s.opening.openingLife=[1,0,0]
 s.heroes.team.forEach((hero,i)=>hero.hp=+!i)
 const {a,b}=settle([['!0'],['end']])
 assert.equal(b.battle.outcome,'draw')
 const prior={...room,phase:'meeting',meetingLog:{events:[['!0']]}}
 const state={...prior,meetingLog:{events:[['!0'],['end'],['draw']]}}
 const mock={readSave:()=>state,currentMeeting:x=>x===prior?a:r.after}
 const reset=readCommit(mock,{getItem:()=>JSON.stringify(state)},{stage:7,source:'commit',prior,state,move:['end']})
 const next=config5(reset,{run:'campaign1'})
 assert.notEqual(next.battleId,cfg.battleId)
 assert.equal(next.engineAttempt,0)
 assert.deepEqual(project5(next,reset).facts.map(x=>x.type),['draw','announcement'])
})
test('BD64 · MP66 committed B03–B06 paths, restore and forks',()=>{
 const rows=JSON.parse(readFileSync(process.env.BD_DATA+'/mp.json'))
 assert.equal(rows.length,15)
 for(const c of rooms()){
  const a=rows.filter(x=>x.difficulty===c.difficulty)
  assert.deepEqual(a.map(x=>x.phase),['inboxOpening','free3','free6','room','room2'])
  assert.ok(a.every(x=>x.slot===1&&x.seed===47&&x.revision>0))
 }
})
