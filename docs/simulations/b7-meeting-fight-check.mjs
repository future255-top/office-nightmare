import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {checkMeeting} from './b7-meeting-entry-check.mjs'
import {choose} from './b7-meeting-cards-check.mjs'
import {meetingBattle,meetingIntent,stepMeetingFight,replayMeeting,fightRules} from './b7-meeting.mjs'
import {byId} from './b2-cards.mjs'

export function checkMeetingFight(visit){
 const stats={runs:0,moves:0,turns:0,phase2:0,blocked:0,cap:0,cycles:0,reloads:0,
  orders:[{win:0,draw:0,loss:0},{win:0,draw:0,loss:0}]}
 let i=0
 const routes=new Set()
 checkMeeting((start,entry)=>{
  // Systematic paired sample of the paid starts, keeping all seven rescue routes.
  if(i++%5)return
  routes.add(start.route[0])
  for(const last of [false,true]){
   let s=meetingBattle(start),bonus=0,second=false
   const moves=[]
   while(s.outcome==='active'){
    assert.ok(moves.length<1024)
    const m=choose(s,last)
    const {state:a,result:r}=stepMeetingFight(s,m)
    moves.push(m)
    if(r){
     stats.turns++
     const preview=meetingIntent(s)
     assert.deepEqual(r.strike,r.tick===s.heroes.boss?null:preview)
     const phase=s.opening.before<=76?2:1
     if(second)assert.equal(phase,2)
     second=phase===2
     assert.equal(preview.phase,phase)
     const debate=preview.name==='Zamietnutá námietka'
     const force=(debate?16+bonus:preview.spread?11:14)+(phase===2?2:0)
     assert.equal(preview.force,force-(s.opening.weak?(s.weakPower??3):0))
     if(debate&&a.opening){
      if(bonus===6)stats.cap++
      const blocked=r.blocked[preview.target[0]]===preview.force
      if(blocked)stats.blocked++
      bonus=blocked?0:Math.min(6,bonus+3)
      assert.equal(r.interrupted,blocked)
     }
     if(a.opening){
      assert.deepEqual(a.opening.spoke,[])
      assert.equal(a.opening.discussionBonus,bonus)
      assert.equal(a.heroes.energy,4-s.loan+s.heroes.round.bonusEnergy)
      if(s.heroes.turn%3===0){
       assert.equal(a.opening.swapped,null)
       stats.cycles++
      }
     }
     const h=a.heroes,alive=h.team.filter(t=>t.hp).map(t=>t.id)
     const keys=a.deck.filter(c=>alive.includes(byId.get(c.id).heroId)).map(c=>c.key)
     assert.deepEqual(h.hand.concat(h.pile,a.discard).sort(),keys.sort())
    }
    s=a
   }
   const live=s.heroes.team.some(t=>t.hp)
   if(s.heroes.boss)assert.ok(!live)
   assert.equal(s.outcome,s.heroes.boss?'loss':live?'win':'draw')
   assert.equal(meetingIntent(s),null)
   if(stats.runs%47===0){
    const record=JSON.parse(JSON.stringify({rules:fightRules,entry,moves}))
    assert.deepEqual(replayMeeting(record).final,s)
    stats.reloads++
   }
   stats.runs++
   stats.moves+=moves.length
   if(second)stats.phase2++
   stats.orders[Number(last)][s.outcome]++
   visit?.({entry,start,final:s,moves})
  }
 })
 assert.equal(routes.size,7)
 assert.ok(stats.phase2&&stats.blocked&&stats.cap)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkMeetingFight()))
