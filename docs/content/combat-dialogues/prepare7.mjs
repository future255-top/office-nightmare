import assert from 'node:assert/strict'
import {p,save,secondRoom,meetingLines,firewallLines,auditorLines} from './fixtures7.mjs'
const i=Number(process.argv[2])
const {room,db}=secondRoom(i)
assert.deepEqual([room.route[0],room.run.seed,room.phase],['Elixir',47,'room2'])
let s=p.commitKitchen(db,room,['team',meetingLines[i].team,{}])
const copies={room}
for(const [stage,name,plan] of [[7,'Meeting',meetingLines[i]],[8,'Firewall',firewallLines[i]],[9,'Auditor',auditorLines[i]]]){
 const base=s
 s=stage===7?p.confirmMeeting(db,s):p['confirm'+name](db,s,plan.team)
 assert.ok(s)
 const opening=s
 for(const m of plan.line){
  s=p['commit'+name](db,s,m)
  assert.ok(s,JSON.stringify(m))
 }
 const win=s
 let pick=null
 if(stage<9){
  const list=p[stage===7?'meetingRewards':'firewallRewards'](s)
  pick=stage===7?list.find(c=>c.branch==='B'&&(i!==1||c.key==='h')):list[0]
  s=p['commit'+name+'Reward'](db,s,pick)
 }
 assert.equal(s.phase,name.toLowerCase()+'Done')
 assert.deepEqual(p.readSave(db),s)
 copies[stage]={base,opening,win,pick,done:s}
 console.log(room.difficulty,stage,plan.team.join(),pick?.key??p.auditorVictory(s).free,plan.line.length)
}
save('base'+i,copies)
