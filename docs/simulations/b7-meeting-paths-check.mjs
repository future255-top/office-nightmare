import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {checkMeeting} from './b7-meeting-entry-check.mjs'
import {choose} from './b7-meeting-cards-check.mjs'
import {verifyDeck,verifyReply,counters} from './b7-meeting-cycle-check.mjs'
import {meetingBattle,stepMeetingFight,meetingIntent,meetingMoves,replayMeeting,fightRules} from './b7-meeting.mjs'

export function checkMeetingPaths(visit){
 const stats={...counters(),second:0,cap:0,resets:0,exact:0,solo:0,finishes:{card:0,fire:0,counter:0},
  orders:[{win:0,loss:0,draw:0},{win:0,loss:0,draw:0}]}
 const lengths=[],seen=new Set()
 checkMeeting((start,entry)=>{
  for(const last of [false,true]){
   let s=meetingBattle(start),second=false
   const moves=[]
   while(s.outcome==='active'){
    assert.ok(moves.length<1024,'Fight failed to terminate')
    const phase=meetingIntent(s).phase
    assert.equal(phase,s.opening.before<=76?2:1)
    if(second)assert.equal(phase,2)
    if(phase===2)second=true
    const action=choose(s,last)
    const step=stepMeetingFight(s,action)
    const {state:after,result:r}=step
    moves.push(action)
    if(r){
     verifyReply(s,step,stats)
     if(s.opening.before===76)stats.exact++
     if(s.opening.discussionBonus===6)stats.cap++
     if(s.opening.discussionBonus&&after.opening?.discussionBonus===0)stats.resets++
     if(r.strike?.needed===0&&s.heroes.team.filter(t=>t.hp).length===1)stats.solo++
    }else if(after.opening)assert.equal(after.opening.before,s.opening.before)
    if(!after.heroes.boss)stats.finishes[!r?'card':r.strike?'counter':'fire']++
    verifyDeck(after)
    s=after
   }
   const live=s.heroes.team.some(t=>t.hp)
   if(s.heroes.boss)assert.equal(live,false)
   assert.equal(s.outcome,s.heroes.boss?'loss':live?'win':'draw')
   assert.equal(meetingIntent(s),null)
   assert.deepEqual(meetingMoves(s),[])
   stats.runs++
   stats.moves+=moves.length
   stats.second+=Number(second)
   stats.orders[Number(last)][s.outcome]++
   lengths.push(s.heroes.turn)
   const sig=String(last)+s.outcome
   if(!seen.has(sig)||stats.runs%100===0){
    seen.add(sig)
    const record=JSON.parse(JSON.stringify({rules:fightRules,entry,moves}))
    assert.deepEqual(replayMeeting(record).final,s)
    stats.replays++
   }
   visit?.({start,entry,moves,final:s})
  }
 })
 lengths.sort((a,b)=>a-b)
 stats.longest=lengths.at(-1)
 stats.median=(lengths[lengths.length/2-1]+lengths[lengths.length/2])/2
 assert.equal(stats.runs,11552)
 for(const x of stats.orders)assert.equal(x.win+x.draw+x.loss,5776)
 assert.equal(Object.values(stats.finishes).reduce((a,b)=>a+b),stats.orders.reduce((n,r)=>n+r.win+r.draw,0))
 assert.ok(stats.exact&&stats.solo&&stats.cap&&stats.resets)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkMeetingPaths()))
