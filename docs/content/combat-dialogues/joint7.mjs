// The engine's real storySlots with its content imports directed to the selected checkouts.
import {registerHooks} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {at,external,p,save,meetingLines} from './fixtures7.mjs'
import {meetingInput7} from './meeting-input7.mjs'
const {BD_ROOT,MP_ROOT,KS_ROOT}=process.env
const mp=f=>at(MP_ROOT,'docs/content/meta-progression/'+f+'.mjs')
const bd=f=>at(BD_ROOT,'docs/content/combat-dialogues/'+f+'.mjs')
const hooks=registerHooks({resolve(id,ctx,next){
 const match=id.match(/^\.\.\/\.\.\/(docs\/content\/(meta-progression|kitchen-story)\/.*\.mjs)$/)
 if(!match)return next(id,ctx)
 return {shortCircuit:true,url:pathToFileURL(resolve(match[2]==='meta-progression'?MP_ROOT:KS_ROOT,match[1])).href}
}})
const {storySlots}=await external('v2/campaign/slot-story')
hooks.deregister()
const [BD,Session,{empty,install},{memory},{drain},{hydraSteps},{starters,winLines},
 {dashboardLines},{queryLines},{sasLines},{contracts}]=await Promise.all([
 bd('encounter5'),bd('session5'),mp('campaign'),mp('storage'),mp('delivery'),external('v2/live/replay'),
 ...['inbox-fixtures','dashboard-lines','query-lines','sas-lines'].map(x=>external('v2/campaign/'+x)),
 external('v2/live/contracts')])
const i=Number(process.argv[2]),slot=i+1,run='shared'+i,api=storySlots({BD,Session})
const db=memory(install(empty(),slot,api.create(run,{difficulty:contracts[i],first:'Elixir',seed:47}),api.codecs))
const state=root=>root.slots[slot-1].current
const game=root=>api.restore(state(root),root.revision)
const command=({revision:r})=>({slot,run,id:'j'+r,time:r,expected:r,confirmed:true})
const view=async()=>api.inspect(await db.read(),slot)
async function advance(a){
 await api.advance(db,command(await db.read()),a)
 await drain(db,slot,run)
}
async function fight(list,phase){
 for(const card of list){
  if(game(await db.read()).phase!==phase)break
  await advance({type:'play',op:card.startsWith('v')?'v':card,aim:card.startsWith('v')?Number(card[1]??0):0})
 }
 for(let n=0;n<10&&!game(await db.read()).phase.startsWith('prize');n++)await advance({type:'advance'})
}
let observed=0,native=0,spoken=0,early=0,v,receipt
const sceneIds=new Set()
async function clear(){
 for(let n=0;n<30;n++){
  const {cursor}=await view()
  if(!cursor)return
  sceneIds.add(cursor.id)
  await api.answer(db,command(await db.read()),cursor.status==='available'?'offer':'skip',cursor)
 }
 throw Error('unclosed story')
}
async function step(op,...args){
 await clear()
 const prior=game(await db.read()),cmd=command(await db.read())
 await api.step(db,cmd,[op,...args])
 const root=await db.read(),q=game(root),d=state(root).dialogue
 assert.ok(d?.book)
 if(d.voice&&d.cfg.stage<7)early++
 if(op==='confirmMeeting'||op==='commitMeeting'){
  const item=meetingInput7(p,prior,q,[op,...args])
  assert.ok(item)
  observed++
  if(d.voice&&d.cfg?.stage===7)native++
  if(!v)v=BD.encounter5(BD.config5(item,{run,seed:17}))
  const pending=api.inspect(root,slot).cursor
  const ack=v.accept(item,!!pending||d.book.used===d.book.window)
  assert.ok(ack)
  if(pending)assert.equal(ack.count,0)
  for(let n=0;n<ack.count;n++){assert.ok(v.next(ack.view));spoken++}
  assert.deepEqual(await db.read(),root)
 }
 if(op==='commitMeetingReward'){
  assert.equal(meetingInput7(p,prior,q,[op,...args]),null)
  assert.ok(root.slots[slot-1].receipts.some(r=>r.id===cmd.id))
  assert.equal(q.phase,'meetingDone')
  assert.deepEqual(q.meetingLog.events,meetingLines[i].line)
  receipt={caseId:'meeting-settled',seed:q.run.seed,difficulty:q.difficulty,slot,phase:q.phase,
   attempt:0,step:q.meetingLog.events.length,committed:true,owner:'MP',result:'chosen',
   routeId:'Elixir47-'+i+'-storySlots',revision:root.revision,eventId:cmd.id,
   version:'ceacac8410bd3392b98ac07d5c07d1070250ebfa',stage:7,
   team:meetingLines[i].team,claims:q.claims.slice(4)}
 }
 await drain(db,slot,run)
}
await fight([...hydraSteps,'d'],'hydra')
await advance({type:'reward',stage:1,key:i?'v':'a',team:0})
await advance({type:'advance'})
const keeper=['v d r h w end !2 a end r h v w p end u a end r h p v w end a u',
 'v d r h w end p !0 end v1 w u end p g r d a end u a end g d r p a end w v a end r g d h end a h end',
 'v d r h w end p !0 end v1 w u end p g r d a end u a end g d r p a end w v2 a end r g d h end w u']
await fight(keeper[i].split(' '),'keeper')
await advance({type:'reward',stage:2,key:'C',team:0})
await advance({type:'inbox',team:starters,inactive:{}})
for(const m of winLines[i])await step('commitInbox',m)
await step('commitKitchen',['enter'])
await step('confirmDashboard')
for(const m of dashboardLines[i])await step('commitDashboard',m)
await step('commitDashboardReward',p.dashboardRewards(game(await db.read())).find(c=>c.key==='h'))
await step('confirmQuery',queryLines[i].team,{})
for(const m of queryLines[i].line)await step('commitQuery',m)
await step('commitQueryReward',p.queryRewards(game(await db.read()))[0])
await step('confirmSas',sasLines[i].team,{})
for(const m of sasLines[i].line)await step('commitSas',m)
await step('commitKitchen',['enter'])
const {team,line}=meetingLines[i]
await step('commitKitchen',['team',team,{}])
await step('confirmMeeting')
for(const m of line)await step('commitMeeting',m)
await clear()
const pick=p.meetingRewards(game(await db.read())).find(c=>c.branch==='B'&&(i!==1||c.key==='h'))
await step('commitMeetingReward',pick)
await clear()
assert.ok(['11a','11b','ALL-07'].every(id=>sceneIds.has(id)))
assert.equal(game(await db.read()).phase,'meetingDone')
assert.equal(observed,line.length+1)
assert.ok(early>0&&spoken>0)
const result={i,slot,early,observed,native,spoken,receipt,phase:(await view()).phase}
console.log(result)
save('joint'+i,result)
if(process.argv.includes('--require-native'))assert.ok(native>0,'Host did not retain a B07 voice session')
