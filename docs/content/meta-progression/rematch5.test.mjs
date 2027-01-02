import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,state,path,frame,memory,at,act,fight,command,actions} from './exercise5.mjs'
import {engine} from './sources5.mjs'
const {simulateQuery}=await engine('campaign/query-fixtures')
const {simulateDashboard}=await engine('campaign/dashboard-fixtures')
const {fightSeed}=await engine('live/opening-tactics')
async function back(db){
 const t=await api.preview(db,1)
 await api.confirm(db,command(await db.read()),t,true)
 const after=await db.read()
 assert.equal(P.kitchenState(path(after)).book.stage,3)
 assert.equal(path(after).claims.length,2)
 assert.equal(state(after).claims.length,4)
 return memory(JSON.parse(JSON.stringify(after)))
}
function protectedState(initial,final){
 assert.deepEqual(final.profile,initial.profile)
 assert.deepEqual(final.profile.achievements,initial.profile.achievements)
 assert.deepEqual(final.profile.rewards,initial.profile.rewards)
 assert.ok(path(initial).discoveries.every(id=>path(final).discoveries.includes(id)))
 assert.deepEqual(state(final).claims,state(initial).claims)
 assert.deepEqual(final.slots[0].receipts.filter(x=>x.claim).map(r=>r.claim),['stage1','stage2','stage4','stage5'])
}
test('MP60 same party automatically restores only earned tiers at win 4 then 5',async()=>{
 const original=await at('free6').read()
 let db=await back(memory(original))
 for(const stage of [4,5]){
   const [start,...moves]=actions(1,stage)
   const startState=await act(db,start)
   const claim=stage===4?P.dashboardClaim:P.queryClaim
   assert.equal(claim(startState).confirmed,null)
   const key=path(original).claims[stage-2].key
   assert.equal(claim(startState).previous,key)
   for(const a of moves.slice(0,-1))await act(db,a)
   assert.equal(claim(path(await db.read())).confirmed,null)
   const win=await act(db,moves.at(-1))
   assert.equal(claim(win).confirmed,key)
   assert.equal(win.claims.length,stage-1)
   protectedState(original,await db.read())
 }
 assert.deepEqual(path(await db.read()).claims,path(original).claims)
 db=await back(db)
 protectedState(original,await db.read())
 api.restore(state(await db.read()))
})
test('MP60 different winners, two new local choices, no new entitlement',async()=>{
 const original=await at('free6',0).read()
 let db=await back(memory(original))
 const team=['elixir','chronos','aegis']
 await act(db,['commitKitchen',['team',team,{}]])
 let p=await act(db,['confirmDashboard'])
 const input=(entry,n)=>({...entry,difficulty:p.difficulty,seed:fightSeed(47,n)})
 // Policy proposes moves only. Every one goes through Path.
 const a=simulateDashboard(input(P.dashboardEntry(p),4),true,'experienced')
 p=await fight(db,'Dashboard',a.line)
 assert.equal(p.phase,'free4')
 assert.ok(!P.dashboardRewards(p).some(c=>c.key==='h'))
 const replace=P.dashboardRewards(p).find(c=>c.key==='x')
 p=await act(db,['commitDashboardReward',replace])
 assert.deepEqual(P.dashboardClaim(p),{stage:4,previous:'h',confirmed:'x'})
 assert.equal(P.dashboardInventory(p,'ember').find(c=>c.key==='h').tier,'I')
 p=await act(db,['confirmQuery',['aegis','ember','elixir'],{}])
 const b=simulateQuery(input(P.queryEntry(p),5),'experienced')
 p=await fight(db,'Query',b.line)
 assert.equal(p.phase,'free5')
 const offered=P.queryRewards(p)
 assert.ok(offered.length&&!offered.some(c=>c.key==='r'))
 await assert.rejects(act(db,['commitQueryReward',{key:'r',tier:'II'}]))
 p=await act(db,['commitQueryReward',offered[0]])
 assert.deepEqual(P.queryClaim(p),{stage:5,previous:'r',confirmed:offered[0].key})
 assert.deepEqual(state(await db.read()).team,['aegis','ember','elixir'])
 protectedState(original,await db.read())
 db=await back(db)
 const restored=api.restore(state(await db.read()))
 assert.deepEqual(restored.kitchen.events.at(-1),['return','x',offered[0].key])
 protectedState(original,await db.read())
})
