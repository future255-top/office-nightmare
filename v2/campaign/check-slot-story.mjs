// Run separately from fast combat tests. Rebuild the entire slot without external branches.
import assert from 'node:assert/strict'
import {storySlots} from './slot-story.mjs'
import {empty,install} from '../../docs/content/meta-progression/campaign.mjs'
import {memory} from '../../docs/content/meta-progression/storage.mjs'
import {drain} from '../../docs/content/meta-progression/delivery.mjs'
import {pack,unpack} from '../../docs/content/meta-progression/transfer.mjs'
import {hydraSteps} from '../live/replay.mjs'
import {starters,winLines} from './inbox-fixtures.mjs'
import {dashboardLines} from './dashboard-lines.mjs'
import {queryLines} from './query-lines.mjs'
import {sasLines} from './sas-lines.mjs'
import {meetingLines} from './meeting-lines.mjs'
import * as P from './path.mjs'

const run='story7',slot=2,cmd=({revision:r})=>({run,slot,id:'c'+r,time:r,expected:r,confirmed:true})
const speech=process.argv.includes('--speech')
const modules=speech?{
 BD:await import('../../docs/content/combat-dialogues/encounter5.mjs'),
 Session:await import('../../docs/content/combat-dialogues/session5.mjs')
}:{}
let api=storySlots(modules),db=memory(install(empty(),slot,api.create(run,{difficulty:'Home Office',first:'Elixir',seed:47}),api.codecs))
const state=r=>r.slots[slot-1].current
const game=async()=>api.restore(state(await db.read()))
const view=async()=>api.inspect(await db.read(),slot)
async function advance(a){
 await api.advance(db,cmd(await db.read()),a)
 await drain(db,slot,run)
}
async function fight(list,phase){
 for(const op of list){
  if((await game()).phase!==phase)break
  await advance({type:'play',op,aim:0})
 }
 for(let i=0;i<8&&!(await game()).phase.startsWith('prize');i++)await advance({type:'advance'})
}
async function text(op,cursor){
 return api.answer(db,cmd(await db.read()),op,cursor)
}
async function clear(){
 const ids=[]
 for(let i=0;i<20;i++){
  const {cursor}=await view()
  if(!cursor)return ids
  ids.push(cursor.id)
  if(cursor.status==='available')await text('offer',cursor)
  await text('skip',(await view()).cursor)
 }
 throw Error('Text loop')
}
async function step(...a){
 await clear()
 await api.step(db,cmd(await db.read()),a)
 await drain(db,slot,run)
}
await fight([...hydraSteps,'d'],'hydra')
await advance({type:'reward',stage:1,key:'a',team:0})
await advance({type:'advance'})
await fight('v d r h w end !2 a end r h v w p end u a end r h p v w end a u'.split(' '),'keeper')
await advance({type:'reward',stage:2,key:'C',team:0})
await advance({type:'inbox',team:starters,inactive:{}})
assert.equal((await view()).cursor.id,'05a')
for(const m of winLines[0])await step('commitInbox',m)
await step('commitKitchen',['enter'])
await step('confirmDashboard')
for(const m of dashboardLines[0])await step('commitDashboard',m)
await step('commitDashboardReward',P.dashboardRewards(await game()).find(x=>x.key==='h'))
await step('confirmQuery',queryLines[0].team,{})
for(const m of queryLines[0].line)await step('commitQuery',m)
await step('commitQueryReward',P.queryRewards(await game())[0])
await step('confirmSas',sasLines[0].team,{})
for(const m of sasLines[0].line)await step('commitSas',m)
await step('commitKitchen',['enter'])
assert.ok((await clear()).includes('IN-2'))
const {team,line}=meetingLines[0]
if(P.kitchenState(await game()).team.join()!==team.join())await step('commitKitchen',['team',team,{}])
await step('confirmMeeting')
assert.equal((await view()).cursor.id,'11a')
let heard=0
async function meetingStep(m){
 await step('commitMeeting',m)
 if(!speech)return
 const d=state(await db.read()).dialogue
 assert.equal(d.cfg?.stage,7)
 assert.ok(d.voice)
 const v=await view()
 if(v.cursor||v.phase!=='meeting'||d.voice.view.scene)return
 const {output}=await text('take')
 if(!output)return
 const snapshot=await db.read()
 await assert.rejects(text('ack','wrong-token'),/EXPIRED/)
 assert.deepEqual(await db.read(),snapshot)
 await text('ack',output.token)
 heard++
}
if(speech){
 const root=await db.read()
 assert.equal(state(root).dialogue.voice.view.scene,true)
 await assert.rejects(text('take'),/BUSY/)
 db.failOnce('staged')
 await assert.rejects(text('offer',(await view()).cursor),/FAULT_staged/)
 assert.deepEqual(await db.read(),root)
}
for(const m of line)await meetingStep(m)
if(speech){
 assert.ok(heard>0)
 assert.equal(state(await db.read()).dialogue.voice.view.scene,true)
}
for(const id of ['11b','FREE-nox']){
 const {cursor,rewards}=await view()
 assert.equal(cursor.id,id)
 assert.deepEqual(rewards,[])
 await text('offer',cursor)
 await text('skip',(await view()).cursor)
}
const {cursor}=await view()
assert.equal(cursor.id,'ALL-07')
await text('offer',cursor)
const old=(await view()).cursor,before=await db.read()
db.failOnce('staged')
await assert.rejects(text('next',old),/FAULT_staged/)
assert.deepEqual(await db.read(),before)
await text('next',old)
api=storySlots(modules)
db=memory(JSON.parse(JSON.stringify(await db.read())))
assert.equal((await view()).cursor.at,1)
await assert.rejects(text('next',old),/STALE_CURSOR/)
const choice=P.meetingRewards(await game()).find(c=>c.branch==='B')
await assert.rejects(api.step(db,cmd(await db.read()),['commitMeetingReward',choice]),/TEXT_PENDING/)
await clear()
assert.ok((await view()).rewards.some(x=>x.choice.key===choice.key&&x.choice.branch==='B'))
await step('commitMeetingReward',choice)
assert.equal((await view()).next.id,'12.1a')
const saved=await db.read()
const copy=unpack(empty(),pack(saved),api.codecs)
assert.deepEqual(state(copy),state(saved))
await api.confirm(db,cmd(saved),await api.preview(db,slot),true)
assert.equal((await view()).phase,'room2')
assert.equal(state(await db.read()).claims.filter(x=>x==='stage7').length,1)
assert.equal(state(await db.read()).dialogue.book.epoch,1)
console.log('PASS KS72 + MP79 · B01–B07, ALL-07, III-B, export, room2')

if(speech){
 assert.equal(state(await db.read()).dialogue.voice,null)
 await clear()
 if(P.kitchenState(await game()).team.join()!==team.join())await step('commitKitchen',['team',team,{}])
 await step('confirmMeeting')
 for(const m of line)await meetingStep(m)
 assert.equal((await view()).phase,'meetingDone')
 assert.equal(state(await db.read()).dialogue.voice.view.scene,true)
 assert.equal(state(await db.read()).claims.filter(x=>x==='stage7').length,1)
 console.log('PASS BD67 · B07, automatic reward, confirmed lines',heard)
}
