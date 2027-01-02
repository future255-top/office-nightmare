import assert from 'node:assert/strict'
import {api,P,act,begin,cloneJSON,contracts,load,memory,path,pick,play,save,state,meetingLines} from './meeting6.mjs'
import {buffer} from './sources5.mjs'
import {digest} from './transfer.mjs'

const run=async i=>{
 const root=load('room2'+i),room=path(root)
 assert.equal(room.route[0],'Elixir')
 assert.equal(room.run.seed,47)
 assert.equal(P.kitchenTeams(room).length,84)
 assert.equal(room.pool.length,9)
 assert.equal(room.claims.length,4)
 const {team,line}=meetingLines[i]
 const ref=buffer(room),rows=[],hits=[],phases=new Set(),variants=new Set(),combos=new Set()
 let direct=P.confirmMeeting(ref,P.commitKitchen(ref,room,['team',team,{}]))
 let db=await begin(i)
 save('locked'+i,await db.read())
 for(let j=0;j<=line.length;j++){
   if(j){
     if(j===line.length)save('last'+i,await db.read())
     direct=P.commitMeeting(ref,direct,line[j-1])
     assert.ok(direct)
     await act(db,play(line[j-1]))
   }
   const r=cloneJSON(await db.read()),s=state(r)
   const restored=api.restore(s)
   assert.deepEqual(restored,cloneJSON(direct))
   const f=P.currentMeeting(restored)
   assert.deepEqual(f,P.currentMeeting(direct))
   if(f.announcement)phases.add(f.announcement.phase)
   if(f.battle.tactics?.variant)variants.add(f.battle.tactics.variant)
   if(f.last?.result?.strike)hits.push(f.last.result.strike.name)
   for(const id of f.found)combos.add(id)
   rows.push({phase:restored.phase,step:j+1,attempt:f.attempt,revision:r.revision,eventId:s.path5.log.at(-1).id,
    digest:digest(JSON.stringify(restored)),result:f.battle.outcome})
   db=memory(r)
   if(j===4)save('mid'+i,r)
 }
 assert.equal(direct.phase,'free7')
 assert.deepEqual([...phases].sort(),[1,2])
 assert.ok(hits.length)
 save('free7'+i,await db.read())
 const choice=P.meetingRewards(direct).find(x=>[x.branch==='A',x.branch==='B',x.tier==='II'][i])
 assert.ok(choice)
 await act(db,pick(choice))
 const done=await db.read()
 assert.deepEqual(api.restore(state(done)),cloneJSON(P.commitMeetingReward(ref,direct,choice)))
 save('meetingDone'+i,done)
 save('b07trace'+i,rows)
 console.log(JSON.stringify({contract:contracts[i],steps:rows.length,hits:hits.length,variants:[...variants],combos:[...combos],choice:direct.phase,offers:P.meetingRewards(direct).length}))
}
for(const i of process.argv.length>2?process.argv.slice(2).map(Number):[0,1,2])await run(i)
