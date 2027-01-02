import test from 'node:test'
import assert from 'node:assert/strict'
import {rooms,meetingLines,isolated,start,frame,local} from './fixtures6.mjs'
import {config5,project5} from './encounter5.mjs'
const room=rooms()[1],{team,line}=meetingLines[1],initial=start(room,team)
function check(a,moves){
 const rs=isolated(room,a,moves),c=config5(rs[0],{run:'t'})
 return rs.map(r=>project5(c,r))
}
test('BD58 · signatures survive repeated cards, not the number of hits',()=>{
 const rows=check(initial,line.slice(0,6))
 const votes=rows.flatMap(r=>r.facts.filter(f=>f.type==='vote'))
 assert.deepEqual(votes.map(x=>[x.actor,x.count,x.needed]),[['nexus',1,1],['ember',2,0],['chronos',3,0]])
 assert.equal(rows[3].facts.find(f=>f.type==='repeatSpeaker').count,2)
 assert.ok(rows.slice(0,6).every(a=>!a.packet.steps[0].cue))
 assert.equal(rows[6].packet.steps[0].cue,'quorum')
 assert.deepEqual(rows[6].facts.find(f=>f.type==='agenda').order,['Povinná účasť','Zamietnutá námietka'])
 const single=check(initial,[line[0],['end']]).at(-1)
 assert.equal(single.packet.steps[0].cue,'silence')
 assert.deepEqual(single.facts.find(f=>f.type==='agenda').order,['Zamietnutá námietka','Povinná účasť'])
})
test('BD58 · a paid ultimate votes but is absent from ordinary sequence',()=>{
 const trial=structuredClone(initial)
 trial.battle.heroes.charge=6
 const moves=[['!0'],line[0]]
 const rows=check(trial,moves)
 assert.equal(rows[1].facts.find(f=>f.type==='vote').via,'ultimate')
 assert.equal(rows[2].facts.find(f=>f.type==='vote').count,2)
 assert.deepEqual(frame(room,trial,moves).battle.sequence,['Nexus-2'])
})
