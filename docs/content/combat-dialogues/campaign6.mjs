// Paired B11 campaign inputs. Commit both copies independently, observe only one.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {p,rooms,memory,start,simulateMeeting,recipes,meetingLines} from './fixtures6.mjs'
import {config5,readCommit} from './encounter5.mjs'
import {channel6} from './channel6.mjs'
const i=Number(process.argv[2]),all=rooms(),room=all[i],{team,line}=meetingLines[i]
const trace=[],steps={},attempts=[],times=[],json=JSON.stringify
assert.deepEqual([room.phase,room.run.seed,room.route[0],room.pool.length,room.claims.length,p.kitchenTeams(room).length],
 ['room2',47,'Elixir',9,4,84])
function checkpoint(kind,s,result,committed=true){
 const caseId='b07-'+kind,step=steps[kind]=(steps[kind]??0)+1
 trace.push({caseId,seed:47,difficulty:s.difficulty,slot:null,phase:s.phase,attempt:p.currentMeeting(s)?.attempt??null,
   step,committed,owner:'BD',result,campaign:s.campaignNo,origin:room.difficulty})
}
function paired(base,kind,label){
 let db=memory(base),off=memory(structuredClone(base)),s=base,other=structuredClone(base)
 let g,cfg,history,attempt,revision=0
 function commit(op,m){
  const first=op==='confirmMeeting',prior=s
  const args=m?[m]:[]
  other=p[op](off,other,...structuredClone(args))
  s=p[op](db,prior,...args)
  assert.ok(s,label+' '+json(m))
  assert.deepEqual(s,other)
  if(op==='commitKitchen'){checkpoint(kind,s,m[0]);return}
  const x={source:'commit',stage:7,prior,state:s,move:m,recipes}
  const before=json(x),t=performance.now()
  const r=readCommit(p,db,x)
  assert.ok(r,label+' receipt '+json(m))
  if(first||r.reset){
   history=g?.heard()
   cfg=config5(r,{run:'test'+i,seed:47})
   const settings={profile:'one',slot:1,heard:history}
   for(const saved of [null,{},'bad'])assert.equal(channel6(cfg,{...settings,saved}),null)
   g=channel6(cfg,settings)
   attempt={label,number:r.after.attempt,party:cfg.party,rows:[],spoken:[]}
   attempts.push(attempt)
  }
  // This identity is test-host metadata only, not a purported MP66 receipt.
  const h={slot:1,revision:++revision,eventId:label+'-'+revision,campaignId:cfg.campaignId,
    attempt:cfg.engineAttempt,battleId:cfg.battleId,offset:r.offset}
  const a=g.accept(r,h)
  assert.ok(a,label+' seq '+r.offset+' '+g.status().fault)
  const heard=[]
  for(let n=0;n<a.count;n++){
   const item=g.offer(h,a.view)
   assert.ok(item&&g.ack(h,item.token,a.view))
   heard.push(item.line.id)
  }
  times.push(performance.now()-t)
  assert.equal(g.accept(r,h),null)
  assert.equal(json(x),before)
  assert.deepEqual(r.after,p.currentMeeting(other))
  assert.equal(db.getItem(p.checkpoint),off.getItem(p.checkpoint))
  if(r.offset===3){
   const saved=JSON.parse(json(g.save(h)))
   g=channel6(cfg,{profile:'one',slot:1,saved,current:h})
   assert.ok(g)
   assert.equal(g.offer(h,a.view),null)
  }
  const {recipes:ignored,...row}=r
  attempt.rows.push(row)
  attempt.spoken.push(heard)
  const done=r.after.battle.outcome!=='active'
  if(first||r.reset||done||!r.offset||attempt.rows.length===2)
   checkpoint(kind,s,label+' '+(r.reset??(first?'start':done?r.after.battle.outcome:'move')))
  else steps[kind]++
 }
 function fail(m){
  db.fail.add(p.checkpoint)
  assert.equal(p.commitMeeting(db,s,m),null)
  db.fail.clear()
  assert.deepEqual(p.readSave(db),s)
  assert.equal(readCommit(p,db,{source:'commit',stage:7,prior:s,state:s,move:m}),null)
  checkpoint(kind,s,'write failed',false)
 }
 return {get s(){return s},enter(t){
  if(t)commit('commitKitchen',['team',t,{}])
  commit('confirmMeeting')
 },play:m=>commit('commitMeeting',m),fail}
}
const original=paired(room,'win','primary')
original.enter(team)
for(const m of line){
 if(m===line.at(-1))original.fail(m)
 original.play(m)
}
const win=original.s
assert.deepEqual([win.phase,new Set(win.rescued).size,win.pool.length,win.claims.length],['free7',7,10,4])
const offers=p.meetingRewards(win),a=offers.find(c=>c.branch==='A')
const picks=[offers.find(c=>c.tier==='II'),a,offers.find(c=>c.branch==='B'&&c.key===a.key)]
const done=picks.map(choice=>{
 const db=memory(win),s=p.commitMeetingReward(db,win,choice)
 assert.equal(s.phase,'meetingDone')
 assert.equal(s.claims.length,5)
 assert.deepEqual(p.meetingRewards(s),[])
 assert.equal(p.commitMeetingReward(db,s,a),null)
 assert.deepEqual(p.readSave(db),s)
 checkpoint('win',s,'copy '+choice.tier+(choice.branch??''))
 checkpoint('win',s,'duplicate rejected',false)
 return s
})[1]
console.log(i,'primary OK',a.key)
function back(source){
 const db=memory(source),cancel=p.previewKitchenReturn(db)
 assert.ok(!p.confirmKitchenReturn(db,cancel,false))
 assert.deepEqual(p.readSave(db),source)
 checkpoint('return',source,'cancel',false)
 const plan=p.previewKitchenReturn(db),s=p.confirmKitchenReturn(db,plan,true)
 assert.equal(s.phase,'room2')
 assert.deepEqual(s.claims,room.claims)
 assert.deepEqual(s.discoveries,win.discoveries)
 checkpoint('return',s,'from '+source.phase)
 assert.equal(p.confirmKitchenReturn(db,plan,true),null)
 checkpoint('return',s,'stale',false)
 return s
}
const unpaid=back(win),returned=back(done)
const changed=p.commitKitchen(memory(unpaid),unpaid,['contract',all[(i+1)%3].difficulty])
assert.equal(changed.difficulty,all[(i+1)%3].difficulty)
checkpoint('return',changed,'contract')
const fresh=paired(changed,'return','contract')
fresh.enter()
fresh.play(['end'])
const retry=paired(room,'retry','loss')
retry.enter()
assert.notDeepEqual(p.currentMeeting(retry.s).choice.team,team)
for(let n=0;n<(i===1?3:1);n++){
 for(let k=0;k<30&&p.currentMeeting(retry.s).battle.outcome==='active';k++)retry.play(['end'])
 assert.equal(p.currentMeeting(retry.s).battle.outcome,'loss')
 retry.play(['retry',team,{},'energy'])
 const f=p.currentMeeting(retry.s)
 assert.deepEqual([f.attempt,f.choice.team,f.aid],[n+1,team,'energy'])
}
retry.play(['end'])
console.log(i,'retry OK')
const again=paired(returned,'rewin','restore')
again.enter()
for(const m of line)again.play(m)
assert.equal(again.s.phase,'meetingDone')
assert.deepEqual(again.s.claims,done.claims)
assert.deepEqual(p.meetingRewards(again.s),[])
const owner=start(room,team).battle.deck.find(c=>c.key===a.key).owner
const alternatives=[]
for(const t of p.kitchenTeams(returned)){
 if(t.includes(owner))continue
 const game=simulateMeeting(start(returned,t))
 if(game.s.outcome==='win')alternatives.push({team:t,line:game.line})
}
const alt=alternatives.sort((a,b)=>a.line.length-b.line.length)[0]
assert.ok(alt,'missing legal replacement '+owner)
const newTeam=paired(returned,'rewin','different')
newTeam.enter(alt.team)
for(const m of alt.line)newTeam.play(m)
assert.equal(newTeam.s.phase,'free7')
assert.equal(newTeam.s.claims.length,4)
assert.ok(p.meetingRewards(newTeam.s).length&&!p.meetingRewards(newTeam.s).some(c=>c.key===a.key))
console.log(i,'done',times.length)
writeFileSync(process.env.BD_DATA+'/path'+i+'.json',json({trace,attempts,times}))
