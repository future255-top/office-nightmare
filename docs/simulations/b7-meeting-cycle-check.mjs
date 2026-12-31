import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b2-cards.mjs'
import {checkMeeting} from './b7-meeting-entry-check.mjs'
import {choose} from './b7-meeting-cards-check.mjs'
import {meetingBattle,stepMeetingCycle,meetingIntent,replayMeeting,cycleRules} from './b7-meeting.mjs'

export function verifyDeck(s){
 const h=s.heroes,live=h.team.filter(t=>t.hp).map(t=>t.id)
 const keys=s.deck.filter(c=>live.includes(byId.get(c.id).heroId)).map(c=>c.key)
 assert.deepEqual(h.hand.concat(h.pile,s.discard).sort(),keys.sort())
}

export const counters=()=>({runs:0,moves:0,turns:0,normal:0,swapped:0,relief:0,
 full:0,partial:0,phase2:0,replays:0})
export function verifyReply(s,{state:a,result:r},stats){
 const h=s.heroes,o=s.opening,n=a.opening,k=(h.turn-1)%3
 const living=[0,1,2].filter(i=>h.team[i].hp)
 const swap=k===0?o.spoke.length<Math.min(2,living.length):o.swapped
 const move=k&&swap?3-k:k
 const strike=r.strike
 stats.turns++
 assert.deepEqual(strike,r.tick===h.boss?null:meetingIntent(s))
 if(strike){
  const phase=o.before<=76?2:1,bonus=move===2?o.discussionBonus:0
  const base=[14,11,16][move]+(phase===2?2:0)+bonus-(o.weak?(s.weakPower??3):0)
  const highest=living.reduce((i,j)=>o.openingLife[i]>=o.openingLife[j]?i:j)
  const targets=move===1?living:[s.redirect??highest]
  const forces=[0,1,2].map(i=>targets.includes(i)?base-(move===1&&o.spoke.includes(i)?5:0):0)
  assert.equal(strike.name,['Tichý súhlas','Povinná účasť','Zamietnutá námietka'][move])
  assert.deepEqual([strike.phase,strike.target,strike.forces,strike.bonus],[phase,targets,forces,bonus])
  assert.deepEqual(r.blocked,forces.map((f,i)=>Math.min(f,h.team[i].shield)))
  assert.deepEqual(r.loss,forces.map((f,i)=>Math.min(h.team[i].hp,f-r.blocked[i])))
  if(phase===2)stats.phase2++
  if(move===0)stats[swap?'swapped':'normal']++
  if(move===1)stats.relief+=o.spoke.length
  if(move===2)stats[r.fullBlocks?'full':'partial']++
 }
 if(!n){
  assert.deepEqual(a.heroes.hand,[])
  assert.notEqual(a.outcome,'active')
  return
 }
 const next=a.heroes
 const discussion=move===2?(r.fullBlocks?0:Math.min(6,o.discussionBonus+3)):o.discussionBonus
 assert.deepEqual([n.swapped,n.spoke,n.discussionBonus],[k===2?null:swap,[],discussion])
 assert.deepEqual(n.openingLife,next.team.map(t=>t.hp))
 assert.equal(next.turn,h.turn+1)
 assert.equal(next.energy,4-s.loan+h.round.bonusEnergy)
 assert.equal(next.hand.length,Math.min(5,3*r.after.life.filter(Boolean).length))
 assert.equal(n.before,next.boss)
 assert.deepEqual([a.previousDirect,a.previousHero,a.loan],[0,null,0])
}

export function checkMeetingCycle(){
 const stats=counters()
 checkMeeting((entry,record)=>{
  for(const last of [false,true]){
   let s=meetingBattle(entry)
   const moves=[]
   stats.runs++
   while(s.outcome==='active'&&s.heroes.turn<=3){
    const m=choose(s,last)
    const step=stepMeetingCycle(s,m)
    moves.push(m)
    stats.moves++
    if(step.result)verifyReply(s,step,stats)
    s=step.state
    verifyDeck(s)
   }
   if(stats.runs%191===0){
    const log={rules:cycleRules,entry:record,moves}
    assert.deepEqual(replayMeeting(JSON.parse(JSON.stringify(log))).final,s)
    stats.replays++
   }
  }
 })
 assert.ok(stats.full&&stats.partial&&stats.relief&&stats.normal)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkMeetingCycle()))
