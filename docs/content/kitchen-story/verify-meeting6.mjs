import test from 'node:test'
import assert from 'node:assert/strict'
import {stageOf,confirmed} from './source5.mjs'
import {api,path as p,contracts,main} from './reference4.mjs'
test('KS61 · boundary is Path, not the next movie',()=>{
 assert.deepEqual(p.steps.slice(-5).map(stageOf),[6,7,7,7,7])
 assert.equal(stageOf('12.1a'),0)
 for(const op of ['confirmMeeting','currentMeeting','meetingEntry','meetingClaim','meetingVictory','meetingRewards','commitMeetingReward','commitMeeting'])
  assert.equal(typeof p[op],'function')
})
import {departure,inspectRoom} from './room5.mjs'
import {journal,respond,nextText,resume,archive} from './journal5.mjs'
import {project,dispatch} from './flow5.mjs'
const {secondRoom}=await main('v2/campaign/meeting-fixtures.mjs')
const {meetingLines}=await main('v2/campaign/meeting-lines.mjs')
const {memory}=await main('v2/campaign/inbox-fixtures.mjs')
let cached
function initial(){
 const room=cached??=secondRoom(1).room
 const book=Object.assign(journal('ks6'),{phase:'room2',room:inspectRoom(p,room),done:{'IN-2':'read'}})
 return {db:memory(room),s:room,book}
}
function move(c,op,...args){
 const x=confirmed(api,c.db,c.s,()=>p[op](c.db,c.s,...args))
 if(!x)return null
 c.s=x.p
 c.book=project(api,c.book,{...x,seq:c.book.seq+1})
 return x
}
test('KS62 · updated team, inactive card, lowest and failed departure',()=>{
 const c=initial()
 assert.equal(p.kitchenTeams(c.s).length,84)
 assert.equal(c.s.claims.length,4)
 const team=['chronos','ember','nexus']
 assert.ok(move(c,'commitKitchen',['team',team,{ember:'w'}]))
 for(const i of [0,2])assert.ok(move(c,'commitKitchen',['contract',contracts[i]]))
 const a=departure(c.book)
 assert.deepEqual(a.team,team)
 assert.equal(a.inactive.ember,'w')
 assert.equal(a.lowest,contracts[0])
 assert.equal(a.difficulty,contracts[2])
 assert.doesNotMatch(a.text,/nox|nexus|špecializ/iu)
 c.db.fail.add(p.checkpoint)
 assert.equal(move(c,'confirmMeeting'),null)
 assert.equal(c.book.phase,'room2')
 c.db.fail.clear()
 const lock=move(c,'confirmMeeting')
 assert.deepEqual(lock.frame.choice.team,team)
 assert.equal(departure(c.book),null)
})
import {meetingStory} from './meeting6.mjs'
import {skipMissing} from './flow5.mjs'
test('KS63 · one introduction for 84 teams, no film, no tuition',()=>{
 const c=initial()
 c.book.mode='off'
 const x=move(c,'confirmMeeting')
 assert.equal(dispatch(c.book).film,null)
 assert.equal(dispatch(c.book,{films:['11a']}).film,'11a')
 const first=nextText(c.book)
 assert.match(first.lines[0].text,/Za 10, proti 0/)
 assert.doesNotMatch(JSON.stringify(first),/Chronosovu|chybu|väzenie|žiadosť/iu)
 for(const team of p.kitchenTeams(cached)){
  const s=journal('ks')
  meetingStory(s,{event:{...x.event,team}})
  assert.deepEqual(s.pending,[first])
 }
 c.book=skipMissing(c.book)
 assert.equal(dispatch(c.book).owner,'quiet')
 assert.deepEqual(archive(c.book),['11a'])
 assert.deepEqual(c.book.profile.read,[])
 assert.ok(move(c,'commitMeeting',['end']))
 assert.equal(nextText(c.book),null)
})
