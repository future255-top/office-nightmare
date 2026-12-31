import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b2-cards.mjs'
import {checkMeeting} from './b7-meeting-entry-check.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {meetingBattle,meetingMoves,meetingIntent,stepMeetingCycle} from './b7-meeting.mjs'

const end=['end']
export function owner(s,[key]){
 if(key.startsWith('!'))return Number(key[1])
 const id=byId.get(s.deck.find(c=>c.key===key).id).heroId
 return s.heroes.team.findIndex(h=>h.id===id)
}
import {choose as chooseAgenda} from './b7-meeting-cards-check.mjs'
export function checkAgenda(){
 const stats={starts:0,turns:0,actions:0,swapped:0,restricted:0,relief:0,ultimate:0}
 checkMeeting(start=>{
  stats.starts++
  for(const skip of [false,true]){
   let s=meetingBattle(start)
   const order=['Tichý súhlas']
   for(let i=0;i<3;i++){
    const speakers=new Set()
    while(!(skip&&i===0)){
     const all=modelMoves(s),fresh=all.filter(m=>!speakers.has(owner(s,m)))
     const waiting=order[i]==='Povinná účasť'&&fresh.length
     assert.deepEqual(meetingMoves(s),waiting?fresh:all)
     if(waiting&&fresh.length<all.length)stats.restricted++
     const m=chooseAgenda(s)
     if(m[0]==='end')break
     speakers.add(owner(s,m))
     if(m[0][0]==='!')stats.ultimate++
     const next=stepMeetingCycle(s,m).state
     assert.deepEqual(next.opening.spoke,[...speakers].sort())
     s=next
     stats.actions++
    }
    const a=meetingIntent(s)
    assert.equal(a.name,order[i])
    if(i===0){
     assert.equal(a.swapped,speakers.size<2)
     if(a.swapped)stats.swapped++
     order.push(...(a.swapped?['Zamietnutá námietka','Povinná účasť']:['Povinná účasť','Zamietnutá námietka']))
    }
    if(a.spread)for(const slot of a.target){
     assert.equal(a.forces[slot],a.force-(speakers.has(slot)?5:0))
     if(speakers.has(slot))stats.relief++
    }
    const {state,result}=stepMeetingCycle(s,end)
    assert.deepEqual(result.strike,a)
    assert.deepEqual(state.opening.spoke,[])
    s=state
    stats.turns++
   }
   assert.equal(s.opening.swapped,null)
   assert.throws(()=>stepMeetingCycle(s,end))
  }
 })
 assert.ok(stats.restricted&&stats.ultimate&&stats.swapped)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkAgenda()))
