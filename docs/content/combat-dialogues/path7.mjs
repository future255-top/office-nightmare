import assert from 'node:assert/strict'
import {p,load,memory,save,meetingLines,firewallLines,auditorLines} from './fixtures7.mjs'
import {readBattle7} from './receipt7.mjs'
const i=+process.argv[2],enabled=process.argv[3]==='on'
const observer=enabled?(await import('./observer7.mjs')).observer7():null
const source='commit',data=load('base'+i),control=enabled?load('off'+i):[]
let cursor=0
function record(route,stage,op,args,db,prior,state,move){
 assert.ok(state,JSON.stringify([route,stage,op,args]))
 const raw=db.getItem(p.checkpoint)
 assert.equal(raw,JSON.stringify(state))
 const name=stage===8?'Firewall':'Auditor'
 const battle=op==='commit'+name||op==='confirm'+name
 let frame=battle?p['current'+name](state):null
 const point={route,stage,op,args,raw,frame}
 if(observer){
  const r=battle?readBattle7(p,db,{source,stage,state,prior,move}):null
  if(battle){
   assert.ok(r,JSON.stringify([route,stage,op,args,state.phase]))
   assert.deepEqual(frame,r.after)
  }
  observer.commit({route,stage,op,args,state,prior,r,index:cursor})
  assert.equal(JSON.stringify(state),raw)
  assert.equal(db.getItem(p.checkpoint),raw)
  assert.deepEqual(JSON.parse(JSON.stringify(point)),control[cursor])
 }else control.push(point)
 cursor++
 return state
}
function branch(route,initial){
 const db=memory(initial)
 let s=initial
 const call=(stage,op,...args)=>{
  const prior=s,move=op==='commitFirewall'||op==='commitAuditor'?args[0]:undefined
  const next=p[op](db,prior,...args)
  s=record(route,stage,op,args,db,prior,next,move)
  return s
 }
 function run(stage,fail=false){
  const [name,plan]=stage===7?['Meeting',meetingLines[i]]:stage===8?['Firewall',firewallLines[i]]:['Auditor',auditorLines[i]]
  const {team,line}=plan,op='commit'+name
  call(stage,'confirm'+name,...(stage===7?[]:[team]))
  if(fail){
   const start=s
   db.fail.add(p.checkpoint)
   assert.equal(p[op](db,start,line[0]),null)
   assert.deepEqual(p.readSave(db),start)
   observer?.reject({stage,route,state:start,reason:'write-failed',index:cursor})
   db.fail.clear()
   call(stage,op,['end'])
   assert.equal(p[op](db,start,['end']),null)
   assert.deepEqual(p.readSave(db),s)
   observer?.reject({stage,route,state:s,reason:'duplicate',index:cursor})
   for(let j=0;j<55&&p['current'+name](s).battle.outcome==='active';j++)call(stage,op,['end'])
   assert.equal(p['current'+name](s).battle.outcome,'loss')
   const alt=p[name.toLowerCase()+'RetryOptions'](s).find(t=>String(t)!==String(team))
   call(stage,op,['retry',alt,{},'energy'])
   const f=p['current'+name](s)
   assert.equal(f.attempt,1)
   if(stage===9)assert.ok(!f.battle.hexUsed)
   call(stage,op,['end'])
   return
  }
  for(const m of line)call(stage,op,m)
  if(route==='straight'&&stage<9)call(stage,op+'Reward',data[stage].pick)
  assert.equal(s.phase,name.toLowerCase()+'Done')
  assert.deepEqual(s.claims,data[stage].done.claims)
  assert.deepEqual(p.readSave(db),s)
  if(stage===9)assert.deepEqual(p.auditorVictory(s).free,p.auditorVictory(data[9].done).free)
  console.log(route,stage,cursor)
 }
 return {run,back(){
  const ticket=p.previewKitchenReturn(db)
  assert.deepEqual(ticket.lost.victories,[7,8,9])
  const prior=s
  s=record(route,0,'confirmKitchenReturn',[true],db,prior,p.confirmKitchenReturn(db,ticket,true))
  assert.equal(s.phase,'room2')
  return s
 },team(){call(7,'commitKitchen',['team',meetingLines[i].team,{}])}}
}
const direct=branch('straight',data.room)
direct.team()
for(const stage of [7,8,9])direct.run(stage)
const back=direct.back()
for(const stage of [8,9])branch('retry'+stage,data[stage].base).run(stage,true)
const repeat=branch('restore',back)
for(const stage of [7,8,9])repeat.run(stage)
if(observer){
 assert.equal(cursor,control.length)
 save('pair'+i,observer.result(cursor))
}else save('off'+i,control)
console.log(i,cursor,enabled)
